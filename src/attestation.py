"""Winnowing fingerprints, hash commitments, and a Groth16 proof simulator.

The fingerprint is Schleimer's winnowing: rolling k-gram hashes, then the
minimum hash in each window (rightmost on ties). The commitment is a salted SHA-256 teaching stand-in for a Pedersen
commitment ``C = g^m h^r``. The demo creates a fresh random opening salt and
keeps it in the local SQLite attestation record so the snapshot can be checked.
This is not a Pedersen commitment and the accompanying proof is still a
simulator, not a zero-knowledge proof.

The Groth16 object is not a pairing proof. A real verifier checks

    e(πA, πB) = e(α, β) · e(L(public), γ) · e(πC, δ)

on a curve such as BN254. Doing that for every checkpoint is what makes
per-event proving a poor fit for a trading log, and why a production design
checkpoints the witness and folds proofs (Nova, Halo 2, or PLONK accumulation)
instead of proving each row from scratch.
"""

from __future__ import annotations

import hashlib
import json
import secrets
import sqlite3
from pathlib import Path
from typing import Any

ROLL_BASE = 257
ROLL_MOD = 1_000_000_007
DEFAULT_KGRAM = 5
DEFAULT_WINDOW = 4


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def rolling_kgram_hashes(data: bytes, k: int = DEFAULT_KGRAM) -> list[int]:
    """Polynomial rolling hash of every k-gram. Empty if the text is shorter than k."""
    if k < 1 or len(data) < k:
        return []
    value = 0
    for byte in data[:k]:
        value = (value * ROLL_BASE + byte) % ROLL_MOD
    hashes = [value]
    high = pow(ROLL_BASE, k - 1, ROLL_MOD)
    for index in range(k, len(data)):
        value = (value - data[index - k] * high) % ROLL_MOD
        value = (value * ROLL_BASE + data[index]) % ROLL_MOD
        hashes.append(value)
    return hashes


def winnow(text: str, k: int = DEFAULT_KGRAM, window: int = DEFAULT_WINDOW) -> list[dict[str, Any]]:
    """Select the minimum k-gram hash in each window of length ``window``."""
    data = text.encode()
    hashes = rolling_kgram_hashes(data, k)
    if not hashes:
        digest = hashlib.sha256(data).digest()[:4]
        return [{"hash": digest.hex(), "pos": 0, "k": k}]
    width = max(1, min(window, len(hashes)))
    selected: list[dict[str, Any]] = []
    previous: int | None = None
    for start in range(0, len(hashes) - width + 1):
        chunk = hashes[start : start + width]
        minimum = min(chunk)
        offset = len(chunk) - 1 - chunk[::-1].index(minimum)
        position = start + offset
        if position == previous:
            continue
        selected.append({"hash": f"{minimum:08x}", "pos": position, "k": k})
        previous = position
    return selected


def jaccard(left: list[dict[str, Any]], right: list[dict[str, Any]]) -> float:
    a = {item["hash"] for item in left}
    b = {item["hash"] for item in right}
    if not a and not b:
        return 1.0
    union = a | b
    if not union:
        return 1.0
    return len(a & b) / len(union)


def derive_blinding(entry_hash: str = "", domain: str = "payload") -> str:
    """Return a fresh 256-bit opening salt; production keys belong in an HSM/KMS.

    The context arguments remain for API clarity, but are not inputs to the
    random salt. Reusing a checkpoint hash as its own salt would make a
    low-entropy payload guessable from its public commitment.
    """
    del entry_hash, domain
    return secrets.token_hex(32)


def commit(canonical_text: str, blinding: str) -> str:
    """Salted SHA-256 commitment used as a teaching stand-in for Pedersen."""
    return sha256_hex(f"salted-sha256-commitment-demo|v2|{blinding}|{canonical_text}".encode())


def _canonical_statement(statement: dict[str, Any]) -> str:
    return json.dumps(statement, sort_keys=True, separators=(",", ":"), ensure_ascii=True)


def build_statement(
    entry_hash: str,
    payload_commitment: str,
    fingerprint_commitment: str,
    merkle_root: str | None,
) -> dict[str, str]:
    return {
        "protocol": "groth16-sim-v1",
        "curve": "BN254-simulated",
        "entry_hash": entry_hash,
        "payload_commitment": payload_commitment,
        "fingerprint_commitment": fingerprint_commitment,
        "merkle_root": merkle_root or "UNANCHORED",
    }


def prove_statement(statement: dict[str, Any]) -> dict[str, Any]:
    """Deterministic Groth16-shaped proof. ``simulated`` is always true."""
    canonical = _canonical_statement(statement)
    binding = sha256_hex(f"groth16-sim|prove|{canonical}".encode())
    return {
        "protocol": "groth16-sim-v1",
        "simulated": True,
        "curve": "BN254-simulated",
        "public": statement,
        "proof": {
            "pi_a": sha256_hex(f"pi_a|{binding}".encode()),
            "pi_b": sha256_hex(f"pi_b|{binding}".encode()),
            "pi_c": sha256_hex(f"pi_c|{binding}".encode()),
        },
        "binding": binding,
        "privacy": {
            "hidden": [
                "raw model weights and checkpoint payload",
                "winnowing preimage",
                "commitment blinding factor",
            ],
            "attested": [
                "payload commitment",
                "winnowing-fingerprint commitment",
                "ledger entry hash",
                "Merkle root once the batch is sealed, otherwise the explicit unanchored state",
            ],
            "production_note": (
                "This is a structured simulator, not a BN254 pairing check. "
                "Real Groth16 proving time tracks circuit size, which is why a production "
                "trading log would prove checkpoints and fold them with Nova, Halo 2, or PLONK "
                "instead of running a full proof on every tick."
            ),
        },
    }


def verify_proof_structure(proof: dict[str, Any]) -> bool:
    """Recompute πA, πB, πC from the public statement inside the proof."""
    statement = proof.get("public")
    if not isinstance(statement, dict) or proof.get("simulated") is not True:
        return False
    expected = prove_statement(statement)
    points = proof.get("proof") or {}
    return (
        points.get("pi_a") == expected["proof"]["pi_a"]
        and points.get("pi_b") == expected["proof"]["pi_b"]
        and points.get("pi_c") == expected["proof"]["pi_c"]
        and proof.get("binding") == expected["binding"]
    )


def attest_entry(entry_hash: str, payload_json: str, merkle_root: str | None) -> dict[str, Any]:
    """Fingerprint and commit a sealed payload, then wrap the public inputs."""
    blinding = derive_blinding(entry_hash, "payload")
    fingerprint = winnow(payload_json)
    fingerprint_text = json.dumps(fingerprint, sort_keys=True, separators=(",", ":"))
    fingerprint_blinding = derive_blinding(entry_hash, "fingerprint")
    payload_commitment = commit(payload_json, blinding)
    fingerprint_commitment = commit(fingerprint_text, fingerprint_blinding)
    statement = build_statement(entry_hash, payload_commitment, fingerprint_commitment, merkle_root)
    return {
        "commitment_scheme": "salted-sha256-demo-v2",
        "commitment": payload_commitment,
        "blinding": blinding,
        "fingerprint": fingerprint,
        "fingerprint_commitment": fingerprint_commitment,
        "proof": prove_statement(statement),
    }


def check_attestation(
    bundle: dict[str, Any],
    payload_json: str,
    entry_hash: str,
    merkle_root: str | None,
) -> dict[str, Any]:
    """Open the stored commitment against the current payload and check the simulated proof.

    Verification uses the stored proof. It does not mint a fresh proof of the
    current bytes, so a rewritten payload cannot satisfy its old commitment.
    """
    structural_ok = verify_proof_structure(bundle.get("proof", {}))
    scheme_ok = bundle.get("commitment_scheme") == "salted-sha256-demo-v2"
    opening_ok = commit(payload_json, bundle.get("blinding", "")) == bundle.get("commitment")
    public = (bundle.get("proof") or {}).get("public") or {}
    hash_bound = public.get("entry_hash") == entry_hash
    root_bound = public.get("merkle_root") == (merkle_root or "UNANCHORED")
    current_fp = winnow(payload_json)
    similarity = jaccard(bundle.get("fingerprint") or [], current_fp)
    ok = bool(scheme_ok and structural_ok and opening_ok and hash_bound and root_bound and similarity == 1.0)
    return {
        "ok": ok,
        "commitment_scheme_ok": scheme_ok,
        "structural_ok": structural_ok,
        "opening_ok": opening_ok,
        "hash_bound": hash_bound,
        "root_bound": root_bound,
        "fingerprint_jaccard": similarity,
        "hidden": (bundle.get("proof") or {}).get("privacy", {}).get("hidden", []),
        "attested": (bundle.get("proof") or {}).get("privacy", {}).get("attested", []),
        "production_note": (bundle.get("proof") or {}).get("privacy", {}).get("production_note", ""),
    }


class AttestationStore:
    """SQLite store of attestation bundles, one per ledger sequence number."""

    def __init__(self, db_path: str | Path):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS attestations (
                    seq INTEGER PRIMARY KEY,
                    entry_hash TEXT NOT NULL,
                    bundle_json TEXT NOT NULL
                )
                """
            )

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def save(self, seq: int, entry_hash: str, bundle: dict[str, Any]) -> None:
        payload = json.dumps(bundle, sort_keys=True)
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO attestations (seq, entry_hash, bundle_json)
                VALUES (?, ?, ?)
                ON CONFLICT(seq) DO UPDATE SET
                    entry_hash = excluded.entry_hash,
                    bundle_json = excluded.bundle_json
                """,
                (seq, entry_hash, payload),
            )

    def save_many(self, items: list[tuple[int, str, dict[str, Any]]]) -> None:
        """Upsert multiple attestation bundles in a single transaction."""
        if not items:
            return
        rows = [(int(seq), str(eh), json.dumps(bundle, sort_keys=True)) for seq, eh, bundle in items]
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            conn.executemany(
                """
                INSERT INTO attestations (seq, entry_hash, bundle_json)
                VALUES (?, ?, ?)
                ON CONFLICT(seq) DO UPDATE SET
                    entry_hash = excluded.entry_hash,
                    bundle_json = excluded.bundle_json
                """,
                rows,
            )

    def get(self, seq: int) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM attestations WHERE seq = ?", (seq,)).fetchone()
        if row is None:
            return None
        try:
            bundle = json.loads(row["bundle_json"])
        except (json.JSONDecodeError, TypeError):
            bundle = {}
        return {
            "seq": int(row["seq"]),
            "entry_hash": str(row["entry_hash"]),
            "bundle": bundle if isinstance(bundle, dict) else {},
        }

    def get_all_map(self) -> dict[int, dict[str, Any]]:
        """Fetch all attestation bundles keyed by sequence number in one query."""
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM attestations ORDER BY seq ASC").fetchall()
        out: dict[int, dict[str, Any]] = {}
        for row in rows:
            seq = int(row["seq"])
            try:
                bundle = json.loads(row["bundle_json"])
            except (json.JSONDecodeError, TypeError):
                bundle = {}
            out[seq] = {
                "seq": seq,
                "entry_hash": str(row["entry_hash"]),
                "bundle": bundle if isinstance(bundle, dict) else {},
            }
        return out

    def clear(self) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM attestations")
