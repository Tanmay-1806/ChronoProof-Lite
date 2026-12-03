"""Independent offline verifier for portable ChronoProof verification bundles.

Auditors can export a self-contained JSON bundle for any record or full ledger
and verify its canonical entry checksum, Merkle inclusion path, simulated
OP_RETURN receipt binding, and attestation opening offline without reading the
local SQLite database.
"""

from __future__ import annotations

import json
from typing import Any

from .anchor import op_return_script, simulated_txid
from .attestation import check_attestation
from .ledger import canonical_body, chain_hash, leaf_hash, verify_merkle_proof


def build_portable_record_bundle(
    *,
    entry: dict[str, Any],
    proof_info: dict[str, Any],
    receipt: dict[str, Any] | None,
    attestation: dict[str, Any] | None,
    witness: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Assemble a self-contained JSON verification bundle for one snapshot."""
    return {
        "schema": "chronoproof-portable-bundle-v1",
        "entry": {
            "seq": int(entry["seq"]),
            "ts": str(entry["ts"]),
            "model_id": str(entry["model_id"]),
            "kind": str(entry["kind"]),
            "payload_json": str(entry["payload_json"]),
            "prev_hash": str(entry["prev_hash"]),
            "entry_hash": str(entry["entry_hash"]),
        },
        "merkle": {
            "anchored": bool(proof_info.get("anchored")),
            "batch_id": proof_info.get("batch_id"),
            "merkle_root": proof_info.get("merkle_root"),
            "leaf": proof_info.get("leaf"),
            "proof": proof_info.get("proof") or [],
        },
        "receipt": receipt,
        "attestation": attestation,
        "witness_head": witness,
    }


def verify_portable_bundle(bundle: dict[str, Any]) -> dict[str, Any]:
    """Independently verify a portable verification bundle without DB access."""
    if not isinstance(bundle, dict) or bundle.get("schema") != "chronoproof-portable-bundle-v1":
        return {
            "ok": False,
            "checks": {},
            "errors": ["Unsupported or missing schema (expected chronoproof-portable-bundle-v1)."],
        }

    entry = bundle.get("entry")
    if not isinstance(entry, dict):
        return {"ok": False, "checks": {}, "errors": ["Bundle is missing the entry object."]}

    errors: list[str] = []
    checks: dict[str, bool | None] = {}

    try:
        seq = int(entry["seq"])
        ts = str(entry["ts"])
        model_id = str(entry["model_id"])
        kind = str(entry["kind"])
        payload_json = str(entry["payload_json"])
        prev_hash = str(entry["prev_hash"])
        entry_hash = str(entry["entry_hash"])
        json.loads(payload_json)
        canonical = canonical_body(seq, ts, model_id, kind, payload_json)
        expected_entry_hash = chain_hash(prev_hash, canonical)
        binding_ok = expected_entry_hash == entry_hash
    except (KeyError, ValueError, TypeError, json.JSONDecodeError) as exc:
        return {"ok": False, "checks": {"binding_ok": False}, "errors": [f"Malformed entry: {exc}"]}

    checks["binding_ok"] = binding_ok
    if not binding_ok:
        errors.append("Entry payload/metadata does not hash to the stored entry_hash.")

    merkle = bundle.get("merkle") or {}
    anchored = bool(merkle.get("anchored"))
    root_hex = merkle.get("merkle_root")
    if anchored:
        try:
            computed_leaf = leaf_hash(entry_hash)
            leaf_matches = (merkle.get("leaf") == computed_leaf.hex()) if merkle.get("leaf") else True
            root_bytes = bytes.fromhex(str(root_hex))
            if len(root_bytes) != 32:
                raise ValueError("Merkle root must be 32 bytes")
            inclusion_ok = bool(
                leaf_matches and verify_merkle_proof(computed_leaf, list(merkle.get("proof") or []), root_bytes)
            )
        except (ValueError, TypeError, KeyError) as exc:
            inclusion_ok = False
            errors.append(f"Invalid Merkle proof structure: {exc}")
        checks["inclusion_ok"] = inclusion_ok
        if not inclusion_ok:
            errors.append("Merkle inclusion proof failed against the stated batch root.")
    else:
        checks["inclusion_ok"] = None

    receipt = bundle.get("receipt")
    if receipt is not None:
        try:
            r_root = str(receipt["merkle_root"])
            r_batch = int(receipt["batch_id"])
            r_height = int(receipt["block_height"])
            script_ok = op_return_script(r_root) == receipt.get("op_return_script")
            tx_ok = simulated_txid(r_batch, r_height, r_root) == receipt.get("tx_hash")
            root_match = (r_root == root_hex) if anchored else False
            receipt_ok = bool(script_ok and tx_ok and root_match and int(receipt.get("payload_bytes", 0)) == 32)
        except (KeyError, ValueError, TypeError):
            receipt_ok = False
        checks["receipt_ok"] = receipt_ok
        if not receipt_ok:
            errors.append("Local OP_RETURN receipt does not match the batch Merkle root.")
    else:
        checks["receipt_ok"] = None

    att = bundle.get("attestation")
    if att is not None:
        att_bundle = att.get("bundle") if isinstance(att, dict) and "bundle" in att else att
        if isinstance(att_bundle, dict):
            verdict = check_attestation(att_bundle, payload_json, entry_hash, root_hex if anchored else None)
            checks["attestation_ok"] = bool(verdict["ok"])
            if not verdict["ok"]:
                errors.append("Attestation commitment/fingerprint/proof check failed.")
        else:
            checks["attestation_ok"] = False
            errors.append("Malformed attestation bundle.")
    else:
        checks["attestation_ok"] = None

    overall = bool(
        checks.get("binding_ok")
        and (checks.get("inclusion_ok") in (True, None))
        and (checks.get("receipt_ok") in (True, None))
        and (checks.get("attestation_ok") in (True, None))
    )
    return {
        "ok": overall,
        "seq": seq,
        "model_id": model_id,
        "checks": checks,
        "errors": errors,
    }
