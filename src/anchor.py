"""Catena-style Bitcoin OP_RETURN anchor simulator.

Catena (Tomescu and Devadas, CCS 2017) pins a digest of an append-only log
inside a Bitcoin transaction so a later, conflicting history is publicly
visible. This module never contacts the network. It freezes a 32-byte
SHA-256 Merkle root into a local receipt shaped like an ``OP_RETURN`` output,
and it prices the exposure window of anchoring every K entries.

A 32-byte root also fit the historical 80-byte datacarrier standard, so the
design does not depend on the larger ``OP_RETURN`` policy in Bitcoin Core 30.
"""

from __future__ import annotations

import hashlib
import math
import sqlite3
from datetime import datetime, timezone
from typing import Any

from .ledger import IntegrityLedger

# P2WPKH-style transaction plus a 34-byte OP_RETURN script, as a teaching
# approximation of virtual size. It is not a mempool quote.
ASSUMED_ANCHOR_VBYTES = 180
SIM_GENESIS_HEIGHT = 900_000
DEFAULT_FEERATE_SAT_VB = 15.0


def op_return_script(root_hex: str) -> str:
    """``OP_RETURN PUSH32 <32-byte root>`` as hex. Payload is exactly 32 bytes."""
    raw = bytes.fromhex(root_hex)
    if len(raw) != 32:
        raise ValueError(f"Merkle root must be 32 bytes, got {len(raw)}")
    return "6a20" + root_hex


def simulated_txid(batch_id: int, block_height: int, root_hex: str) -> str:
    """Deterministic stand-in for a transaction id. Not a Bitcoin txid."""
    material = f"sim-anchor|v1|{batch_id}|{block_height}|{root_hex}".encode()
    return hashlib.sha256(material).hexdigest()


def tradeoff_table(
    n_entries: int,
    k_values: list[int],
    dt_seconds: float = 60.0,
    feerate_sat_vb: float = DEFAULT_FEERATE_SAT_VB,
    vbytes: int = ASSUMED_ANCHOR_VBYTES,
    illustrative_btc_usd: float = 60_000.0,
) -> list[dict[str, float]]:
    """Exposure grows with K. Anchor count, and therefore fee, falls with K.

    Worst-case exposure is the entire unsealed batch: an edit that lands just
    after an anchor is not witnessed on the simulated chain until K further
    entries have been sealed. Mean exposure is half of that, for a uniform
    arrival inside the interval.
    """
    if n_entries < 0:
        raise ValueError("n_entries must be non-negative")
    if dt_seconds < 0 or feerate_sat_vb < 0 or vbytes <= 0 or illustrative_btc_usd < 0:
        raise ValueError("time, fee rate, and illustrative price must be non-negative; vbytes must be positive")
    rows: list[dict[str, float]] = []
    for k in k_values:
        if k < 1:
            raise ValueError("anchor interval K must be >= 1")
        anchors = math.ceil(n_entries / k) if n_entries else 0
        fee_sats = anchors * vbytes * feerate_sat_vb
        rows.append(
            {
                "k": int(k),
                "anchors": int(anchors),
                "worst_case_exposure_entries": int(k),
                "mean_exposure_entries": k / 2.0,
                "worst_case_exposure_seconds": k * dt_seconds,
                "mean_exposure_seconds": (k / 2.0) * dt_seconds,
                "illustrative_fee_sats": fee_sats,
                "illustrative_fee_usd": (fee_sats / 1e8) * illustrative_btc_usd,
            }
        )
    return rows


def _utcnow() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


class AnchorStore:
    """Persists simulated OP_RETURN receipts next to the ledger they witness."""

    def __init__(self, ledger: IntegrityLedger):
        self.ledger = ledger
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.ledger.db_path, timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS anchors (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    batch_id INTEGER NOT NULL,
                    merkle_root TEXT NOT NULL,
                    op_return_script TEXT NOT NULL,
                    payload_bytes INTEGER NOT NULL,
                    tx_hash TEXT NOT NULL,
                    block_height INTEGER NOT NULL,
                    k_interval INTEGER NOT NULL,
                    exposure_entries INTEGER NOT NULL,
                    assumed_vbytes INTEGER NOT NULL,
                    assumed_fee_sats INTEGER NOT NULL,
                    created_ts TEXT NOT NULL,
                    simulated INTEGER NOT NULL
                )
                """
            )

    def clear(self) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM anchors")

    def fetch_all(self) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM anchors ORDER BY id ASC").fetchall()
        return [dict(row) for row in rows]

    def anchor_pending(
        self,
        k: int,
        created_ts: str | None = None,
        feerate_sat_vb: float = DEFAULT_FEERATE_SAT_VB,
    ) -> list[dict[str, Any]]:
        """Seal every full group of K entries that does not yet have a receipt."""
        if k < 1:
            raise ValueError("anchor interval K must be >= 1")
        if not self.ledger.audit()["ok"]:
            raise RuntimeError("cannot anchor a ledger that fails its integrity audit")
        created_ts = created_ts or _utcnow()
        covered = self.ledger.covered_seqs()
        pending = [e.seq for e in self.ledger.fetch_all() if e.seq not in covered]
        receipts: list[dict[str, Any]] = []
        while len(pending) >= k:
            chunk = pending[:k]
            pending = pending[k:]
            batch = self.ledger.seal_batch(chunk, created_ts)
            receipts.append(self._write_receipt(batch, k, feerate_sat_vb, created_ts))
        return receipts

    def rebuild(self, k: int, feerate_sat_vb: float = DEFAULT_FEERATE_SAT_VB) -> list[dict[str, Any]]:
        """Drop local receipts and re-seal. Callers must refuse this if the chain is dirty."""
        self.ledger.delete_batches()
        self.clear()
        return self.anchor_pending(k, feerate_sat_vb=feerate_sat_vb)

    def audit(self) -> dict[str, Any]:
        """Check local anchor receipts against their frozen Merkle batches."""
        batches = {batch["batch_id"]: batch for batch in self.ledger.fetch_batches()}
        receipts = self.fetch_all()
        issues: list[dict[str, Any]] = []
        seen_batches: set[int] = set()
        for receipt in receipts:
            batch_id = int(receipt["batch_id"])
            if batch_id in seen_batches:
                issues.append({"batch_id": batch_id, "detail": "duplicate anchor receipt for the same batch"})
                continue
            batch = batches.get(batch_id)
            if batch is None:
                issues.append({"batch_id": batch_id, "detail": "receipt references a missing batch"})
                continue
            seen_batches.add(batch_id)
            root = str(batch["merkle_root"])
            try:
                expected_txid = simulated_txid(batch_id, int(receipt["block_height"]), root)
            except (ValueError, TypeError):
                expected_txid = ""
            try:
                script_ok = op_return_script(str(receipt["merkle_root"])) == receipt["op_return_script"]
            except (ValueError, TypeError):
                script_ok = False
            if str(receipt["merkle_root"]) != root:
                issues.append({"batch_id": batch_id, "detail": "receipt root differs from its sealed batch root"})
            if not script_ok or int(receipt["payload_bytes"]) != 32:
                issues.append({"batch_id": batch_id, "detail": "receipt does not encode exactly one 32-byte root"})
            if str(receipt["tx_hash"]) != expected_txid:
                issues.append({"batch_id": batch_id, "detail": "simulated receipt ID does not match its batch and root"})
        missing = sorted(set(batches) - seen_batches)
        for batch_id in missing:
            issues.append({"batch_id": batch_id, "detail": "sealed batch has no local anchor receipt"})
        return {"ok": not issues, "receipts_checked": len(receipts), "issues": issues}

    def exposure_snapshot(self, k: int, dt_seconds: float) -> dict[str, float]:
        n = self.ledger.count()
        sealed = len(self.ledger.covered_seqs())
        open_entries = n - sealed
        return {
            "entries": n,
            "sealed_entries": sealed,
            "open_entries": open_entries,
            "k": k,
            "worst_case_entries": k,
            "current_exposure_seconds": open_entries * dt_seconds,
            "worst_case_exposure_seconds": k * dt_seconds,
            "next_batch_progress": (open_entries / k) if k > 0 else 0.0,
            "anchors": len(self.fetch_all()),
        }

    def export_manifest(self) -> dict[str, Any]:
        """Export OpenTimestamps / RFC-3161 ready 32-byte Merkle root commitments."""
        batches = {b["batch_id"]: b for b in self.ledger.fetch_batches()}
        items = []
        for r in self.fetch_all():
            batch = batches.get(int(r["batch_id"]), {})
            items.append(
                {
                    "receipt_id": int(r["id"]),
                    "batch_id": int(r["batch_id"]),
                    "start_seq": batch.get("start_seq"),
                    "end_seq": batch.get("end_seq"),
                    "merkle_root_sha256": str(r["merkle_root"]),
                    "op_return_script_hex": str(r["op_return_script"]),
                    "rfc3161_imprint_algorithm": "SHA-256",
                    "simulated_tx_hash": str(r["tx_hash"]),
                    "simulated_block_height": int(r["block_height"]),
                    "simulated": bool(r["simulated"]),
                    "created_ts": str(r["created_ts"]),
                }
            )
        return {
            "schema": "chronoproof-anchor-manifest-v1",
            "production_warning": "Local simulated receipts only; submit merkle_root_sha256 to an independent TSA or public anchor for production custody.",
            "receipt_count": len(items),
            "receipts": items,
        }

    def _write_receipt(
        self,
        batch: dict[str, Any],
        k: int,
        feerate_sat_vb: float,
        created_ts: str,
    ) -> dict[str, Any]:
        root = str(batch["merkle_root"])
        script = op_return_script(root)
        with self._connect() as conn:
            existing = int(conn.execute("SELECT COUNT(*) FROM anchors").fetchone()[0])
            height = SIM_GENESIS_HEIGHT + existing + 1
            tx_hash = simulated_txid(int(batch["batch_id"]), height, root)
            fee = int(round(ASSUMED_ANCHOR_VBYTES * feerate_sat_vb))
            cur = conn.execute(
                """
                INSERT INTO anchors (
                    batch_id, merkle_root, op_return_script, payload_bytes,
                    tx_hash, block_height, k_interval, exposure_entries,
                    assumed_vbytes, assumed_fee_sats, created_ts, simulated
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                (
                    int(batch["batch_id"]),
                    root,
                    script,
                    32,
                    tx_hash,
                    height,
                    int(k),
                    int(k),
                    ASSUMED_ANCHOR_VBYTES,
                    fee,
                    created_ts,
                ),
            )
            anchor_id = int(cur.lastrowid)
        return {
            "anchor_id": anchor_id,
            "batch_id": int(batch["batch_id"]),
            "merkle_root": root,
            "op_return_script": script,
            "payload_bytes": 32,
            "tx_hash": tx_hash,
            "block_height": height,
            "k_interval": int(k),
            "exposure_entries": int(k),
            "assumed_vbytes": ASSUMED_ANCHOR_VBYTES,
            "assumed_fee_sats": fee,
            "created_ts": created_ts,
            "simulated": 1,
            "start_seq": batch["start_seq"],
            "end_seq": batch["end_seq"],
        }
