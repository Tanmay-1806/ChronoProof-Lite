"""Out-of-band HMAC-signed witness head store.

SQLite triggers and local hash chains cannot detect tail truncation or full
database rollback when an attacker holds filesystem access to the SQLite file.
This module keeps an external, HMAC-SHA256-authenticated high-water mark
(sequence number, head hash, and sealed Merkle root) outside the SQLite tables
so missing tail rows or database rollbacks are surfaced during audits.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def _utcnow() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _canonical_state(state: dict[str, Any]) -> bytes:
    payload = {
        "epoch": int(state.get("epoch", 1)),
        "last_seq": int(state.get("last_seq", 0)),
        "last_entry_hash": str(state.get("last_entry_hash", "")),
        "last_batch_id": int(state.get("last_batch_id", 0)),
        "last_merkle_root": str(state.get("last_merkle_root", "")),
        "updated_ts": str(state.get("updated_ts", "")),
        "reason": str(state.get("reason", "")),
    }
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode("utf-8")


class WitnessStore:
    """External signed checkpoint witness for a ChronoProof ledger."""

    def __init__(self, db_path: str | Path, witness_dir: str | Path | None = None):
        self.db_path = Path(db_path)
        self.witness_dir = Path(witness_dir) if witness_dir else self.db_path.parent / ".witness"
        self.witness_dir.mkdir(parents=True, exist_ok=True)
        self.witness_path = self.witness_dir / f"{self.db_path.stem}.witness.json"
        self.key_path = self.witness_dir / f"{self.db_path.stem}.key"

    def _get_key(self) -> bytes:
        env_key = os.environ.get("CHRONOPROOF_WITNESS_KEY")
        if env_key:
            return hashlib.sha256(env_key.encode("utf-8")).digest()
        if self.key_path.exists():
            raw = self.key_path.read_text(encoding="utf-8").strip()
            if raw:
                return bytes.fromhex(raw) if len(raw) == 64 else hashlib.sha256(raw.encode("utf-8")).digest()
        new_key = secrets.token_hex(32)
        self.key_path.write_text(new_key, encoding="utf-8")
        try:
            os.chmod(self.key_path, 0o600)
        except OSError:
            pass
        return bytes.fromhex(new_key)

    def _sign(self, state: dict[str, Any]) -> str:
        return hmac.new(self._get_key(), _canonical_state(state), hashlib.sha256).hexdigest()

    def load(self) -> dict[str, Any] | None:
        if not self.witness_path.exists():
            return None
        try:
            data = json.loads(self.witness_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return {"corrupt": True}
        return data if isinstance(data, dict) else {"corrupt": True}

    def _write(self, state: dict[str, Any]) -> dict[str, Any]:
        record = {
            "epoch": int(state["epoch"]),
            "last_seq": int(state["last_seq"]),
            "last_entry_hash": str(state["last_entry_hash"]),
            "last_batch_id": int(state["last_batch_id"]),
            "last_merkle_root": str(state["last_merkle_root"]),
            "updated_ts": str(state["updated_ts"]),
            "reason": str(state["reason"]),
        }
        record["hmac_sha256"] = self._sign(record)
        tmp = self.witness_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(record, indent=2, sort_keys=True), encoding="utf-8")
        tmp.replace(self.witness_path)
        return record

    def reset(
        self,
        *,
        last_seq: int = 0,
        last_entry_hash: str = "",
        last_batch_id: int = 0,
        last_merkle_root: str = "",
        reason: str = "authorized_reset",
    ) -> dict[str, Any]:
        existing = self.load()
        next_epoch = 1
        if existing and not existing.get("corrupt"):
            next_epoch = int(existing.get("epoch", 0)) + 1
        return self._write(
            {
                "epoch": next_epoch,
                "last_seq": int(last_seq),
                "last_entry_hash": last_entry_hash,
                "last_batch_id": int(last_batch_id),
                "last_merkle_root": last_merkle_root,
                "updated_ts": _utcnow(),
                "reason": reason,
            }
        )

    def record(
        self,
        *,
        last_seq: int,
        last_entry_hash: str,
        last_batch_id: int = 0,
        last_merkle_root: str = "",
        reason: str = "checkpoint_append",
    ) -> dict[str, Any]:
        existing = self.load()
        epoch = 1
        if existing and not existing.get("corrupt"):
            epoch = int(existing.get("epoch", 1))
            prev_seq = int(existing.get("last_seq", 0))
            if last_seq < prev_seq:
                # Refuse silently downgrading the high-water mark unless reset() is called.
                return existing
        return self._write(
            {
                "epoch": epoch,
                "last_seq": int(last_seq),
                "last_entry_hash": last_entry_hash,
                "last_batch_id": int(last_batch_id),
                "last_merkle_root": last_merkle_root,
                "updated_ts": _utcnow(),
                "reason": reason,
            }
        )

    def audit(self, ledger_entries: list[Any], batches: list[dict[str, Any]]) -> dict[str, Any]:
        """Compare the live SQLite ledger against the signed out-of-band witness head."""
        stored = self.load()
        if stored is None:
            return {
                "ok": True,
                "configured": False,
                "issues": [],
                "witness": None,
                "detail": "Witness not initialized yet.",
            }
        if stored.get("corrupt"):
            return {
                "ok": False,
                "configured": True,
                "issues": [{"type": "witness_corrupt", "detail": "External witness file is malformed JSON."}],
                "witness": None,
                "detail": "External witness file could not be parsed.",
            }
        expected_sig = self._sign(stored)
        provided_sig = str(stored.get("hmac_sha256", ""))
        sig_ok = hmac.compare_digest(expected_sig, provided_sig)
        issues: list[dict[str, Any]] = []
        if not sig_ok:
            issues.append(
                {
                    "type": "witness_signature_invalid",
                    "detail": "External witness HMAC-SHA256 signature failed verification.",
                }
            )

        expected_seq = int(stored.get("last_seq", 0))
        expected_hash = str(stored.get("last_entry_hash", ""))
        expected_root = str(stored.get("last_merkle_root", ""))
        expected_batch_id = int(stored.get("last_batch_id", 0))

        by_seq = {int(e.seq): e for e in ledger_entries}
        highest_seq = max(by_seq) if by_seq else 0

        if expected_seq > 0:
            if highest_seq < expected_seq:
                missing_count = expected_seq - highest_seq
                issues.append(
                    {
                        "type": "tail_truncation",
                        "expected_seq": expected_seq,
                        "actual_seq": highest_seq,
                        "missing_count": missing_count,
                        "detail": (
                            f"Witness high-water mark expected seq {expected_seq}, but ledger ends at "
                            f"seq {highest_seq} ({missing_count} trailing record(s) deleted or rolled back)."
                        ),
                    }
                )
            elif expected_seq not in by_seq:
                issues.append(
                    {
                        "type": "witness_seq_missing",
                        "expected_seq": expected_seq,
                        "detail": f"Witnessed checkpoint seq {expected_seq} is missing from the ledger.",
                    }
                )
            elif by_seq[expected_seq].entry_hash != expected_hash:
                issues.append(
                    {
                        "type": "head_divergence",
                        "expected_seq": expected_seq,
                        "detail": (
                            f"Ledger checksum at witnessed seq {expected_seq} ({by_seq[expected_seq].entry_hash[:12]}…) "
                            f"diverged from external witness ({expected_hash[:12]}…)."
                        ),
                    }
                )

        if expected_batch_id > 0 and expected_root:
            batch_by_id = {int(b["batch_id"]): b for b in batches}
            batch = batch_by_id.get(expected_batch_id)
            if batch is None:
                issues.append(
                    {
                        "type": "witness_batch_missing",
                        "batch_id": expected_batch_id,
                        "detail": f"Witnessed sealed batch {expected_batch_id} is missing from SQLite.",
                    }
                )
            elif str(batch.get("merkle_root", "")) != expected_root:
                issues.append(
                    {
                        "type": "witness_root_divergence",
                        "batch_id": expected_batch_id,
                        "detail": f"Sealed batch {expected_batch_id} root diverged from the external witness.",
                    }
                )

        return {
            "ok": not issues,
            "configured": True,
            "signature_ok": sig_ok,
            "issues": issues,
            "witness": stored,
            "detail": (
                f"External witness verified at seq {expected_seq} (epoch {stored.get('epoch', 1)})."
                if not issues
                else issues[0]["detail"]
            ),
        }
