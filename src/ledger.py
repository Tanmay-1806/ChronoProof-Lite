"""Append-only SQLite hash chain and SHA-256 Merkle inclusion proofs.

Each checkpoint is bound by

    entry_hash = SHA256(prev_hash || "|" || canonical_body)

where ``canonical_body`` is a sorted-key JSON document of the stored columns.
Batches of entry hashes become a Merkle tree. An auditor recomputes both
structures and names the sequence numbers that no longer match.
"""

from __future__ import annotations

import hashlib
import json
from collections import Counter
import sqlite3
from dataclasses import dataclass
from pathlib import Path
from typing import Any

GENESIS = "0" * 64


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _is_hex_32(value: Any) -> bool:
    if not isinstance(value, str) or len(value) != 64:
        return False
    try:
        bytes.fromhex(value)
        return True
    except ValueError:
        return False


def dump_payload(payload: dict[str, Any]) -> str:
    """Canonical JSON for a checkpoint body. Keys are sorted, separators tight."""
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)


def canonical_body(seq: int, ts: str, model_id: str, kind: str, payload_json: str) -> str:
    return json.dumps(
        {
            "seq": seq,
            "ts": ts,
            "model_id": model_id,
            "kind": kind,
            "payload_json": payload_json,
        },
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=True,
    )


def chain_hash(prev_hash: str, canonical: str) -> str:
    """H(prev_hash || canonical_entry), with an explicit separator."""
    return sha256_hex(f"{prev_hash}|{canonical}".encode())


def leaf_hash(entry_hash_hex: str) -> bytes:
    """Domain-separated leaf: SHA256(0x00 || entry_hash_bytes)."""
    return hashlib.sha256(b"\x00" + bytes.fromhex(entry_hash_hex)).digest()


def parent_hash(left: bytes, right: bytes) -> bytes:
    """Domain-separated internal node: SHA256(0x01 || left || right)."""
    return hashlib.sha256(b"\x01" + left + right).digest()


def _pad(level: list[bytes]) -> list[bytes]:
    nodes = list(level)
    if len(nodes) % 2 == 1:
        nodes.append(nodes[-1])
    return nodes


def merkle_root(leaves: list[bytes]) -> bytes:
    """Bitcoin-style binary Merkle root. Odd levels duplicate the last node."""
    if not leaves:
        return hashlib.sha256(b"chronoproof-empty").digest()
    level = list(leaves)
    while len(level) > 1:
        nodes = _pad(level)
        level = [parent_hash(nodes[i], nodes[i + 1]) for i in range(0, len(nodes), 2)]
    return level[0]


def merkle_proof(leaves: list[bytes], index: int) -> list[dict[str, str]]:
    """O(log n) inclusion proof. ``side`` is where the sibling sits."""
    if not leaves:
        raise ValueError("cannot prove membership in an empty tree")
    if index < 0 or index >= len(leaves):
        raise IndexError(f"leaf index {index} out of range")
    proof: list[dict[str, str]] = []
    idx = index
    level = list(leaves)
    while len(level) > 1:
        nodes = _pad(level)
        sibling = idx ^ 1
        proof.append(
            {
                "sibling": nodes[sibling].hex(),
                "side": "right" if idx % 2 == 0 else "left",
            }
        )
        idx //= 2
        level = [parent_hash(nodes[i], nodes[i + 1]) for i in range(0, len(nodes), 2)]
    return proof


def verify_merkle_proof(leaf: bytes, proof: list[dict[str, str]], root: bytes) -> bool:
    current = leaf
    for step in proof:
        sibling = bytes.fromhex(step["sibling"])
        if step["side"] == "left":
            current = parent_hash(sibling, current)
        elif step["side"] == "right":
            current = parent_hash(current, sibling)
        else:
            return False
    return current == root


@dataclass
class LedgerEntry:
    seq: int
    ts: str
    model_id: str
    kind: str
    payload_json: str
    prev_hash: str
    entry_hash: str

    def payload(self) -> dict[str, Any]:
        return json.loads(self.payload_json)

    def safe_payload(self) -> tuple[dict[str, Any], bool]:
        try:
            data = json.loads(self.payload_json)
            if isinstance(data, dict):
                return data, True
        except (json.JSONDecodeError, TypeError):
            pass
        return {}, False

    def canonical(self) -> str:
        return canonical_body(self.seq, self.ts, self.model_id, self.kind, self.payload_json)


class IntegrityLedger:
    """SQLite-backed hash chain. Connections are opened per call (Streamlit-safe)."""

    def __init__(self, db_path: str | Path):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS entries (
                    seq INTEGER PRIMARY KEY,
                    ts TEXT NOT NULL,
                    model_id TEXT NOT NULL,
                    kind TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    prev_hash TEXT NOT NULL,
                    entry_hash TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS batches (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    start_seq INTEGER NOT NULL,
                    end_seq INTEGER NOT NULL,
                    seqs_json TEXT NOT NULL,
                    leaf_hashes_json TEXT NOT NULL,
                    leaf_count INTEGER NOT NULL,
                    merkle_root TEXT NOT NULL,
                    created_ts TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TRIGGER IF NOT EXISTS entries_block_update
                BEFORE UPDATE ON entries
                BEGIN SELECT RAISE(ABORT, 'ledger entries are append-only'); END
                """
            )
            conn.execute(
                """
                CREATE TRIGGER IF NOT EXISTS entries_block_delete
                BEFORE DELETE ON entries
                BEGIN SELECT RAISE(ABORT, 'ledger entries are append-only'); END
                """
            )

    def count(self) -> int:
        with self._connect() as conn:
            return int(conn.execute("SELECT COUNT(*) FROM entries").fetchone()[0])

    def append(
        self,
        model_id: str,
        kind: str,
        payload: dict[str, Any],
        ts: str,
    ) -> LedgerEntry:
        payload_json = dump_payload(payload)
        with self._connect() as conn:
            row = conn.execute("SELECT seq, entry_hash FROM entries ORDER BY seq DESC LIMIT 1").fetchone()
            if row is None:
                seq = 1
                prev = GENESIS
            else:
                seq = int(row["seq"]) + 1
                prev = str(row["entry_hash"])
            canonical = canonical_body(seq, ts, model_id, kind, payload_json)
            entry_hash = chain_hash(prev, canonical)
            conn.execute(
                """
                INSERT INTO entries (seq, ts, model_id, kind, payload_json, prev_hash, entry_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (seq, ts, model_id, kind, payload_json, prev, entry_hash),
            )
        return LedgerEntry(seq, ts, model_id, kind, payload_json, prev, entry_hash)

    def append_many(self, items: list[tuple[str, str, dict[str, Any], str]]) -> list[LedgerEntry]:
        """Append multiple checkpoint entries in a single atomic SQLite transaction."""
        if not items:
            return []
        created: list[LedgerEntry] = []
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            row = conn.execute("SELECT seq, entry_hash FROM entries ORDER BY seq DESC LIMIT 1").fetchone()
            if row is None:
                seq = 0
                prev = GENESIS
            else:
                seq = int(row["seq"])
                prev = str(row["entry_hash"])
            rows_to_insert = []
            for model_id, kind, payload, ts in items:
                seq += 1
                payload_json = dump_payload(payload)
                canonical = canonical_body(seq, ts, model_id, kind, payload_json)
                entry_hash = chain_hash(prev, canonical)
                rows_to_insert.append((seq, ts, model_id, kind, payload_json, prev, entry_hash))
                created.append(LedgerEntry(seq, ts, model_id, kind, payload_json, prev, entry_hash))
                prev = entry_hash
            conn.executemany(
                """
                INSERT INTO entries (seq, ts, model_id, kind, payload_json, prev_hash, entry_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                rows_to_insert,
            )
        return created

    def debug_delete_tail(self, count: int = 6) -> list[int]:
        """Attack hook: delete the trailing ``count`` rows bypassing SQLite guards."""
        if count < 1:
            return []
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT seq FROM entries ORDER BY seq DESC LIMIT ?",
                (int(count),),
            ).fetchall()
            seqs = sorted(int(r["seq"]) for r in rows)
            if not seqs:
                return []
            conn.execute("BEGIN IMMEDIATE")
            conn.execute("DROP TRIGGER IF EXISTS entries_block_delete")
            try:
                placeholders = ",".join("?" for _ in seqs)
                conn.execute(f"DELETE FROM entries WHERE seq IN ({placeholders})", seqs)
            finally:
                self._restore_entry_guards(conn)
        return seqs

    def root_map(self) -> dict[int, str]:
        """Map every sealed sequence number to its frozen Merkle root."""
        mapping: dict[int, str] = {}
        for batch in self.fetch_batches():
            root = str(batch["merkle_root"])
            for s in batch["seqs"]:
                mapping[int(s)] = root
        return mapping

    def batch_map(self) -> dict[int, dict[str, Any]]:
        """Map every sealed sequence number to its batch summary."""
        mapping: dict[int, dict[str, Any]] = {}
        for batch in self.fetch_batches():
            for s in batch["seqs"]:
                mapping[int(s)] = batch
        return mapping

    def fetch_all(self) -> list[LedgerEntry]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM entries ORDER BY seq ASC").fetchall()
        return [self._row_to_entry(r) for r in rows]

    def fetch_one(self, seq: int) -> LedgerEntry | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM entries WHERE seq = ?", (seq,)).fetchone()
        return None if row is None else self._row_to_entry(row)

    def head(self) -> str:
        with self._connect() as conn:
            row = conn.execute("SELECT entry_hash FROM entries ORDER BY seq DESC LIMIT 1").fetchone()
        return GENESIS if row is None else str(row["entry_hash"])

    def reset(self) -> None:
        """Clear the classroom demo ledger, temporarily bypassing its SQL guards."""
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            conn.execute("DROP TRIGGER IF EXISTS entries_block_update")
            conn.execute("DROP TRIGGER IF EXISTS entries_block_delete")
            conn.execute("DELETE FROM entries")
            conn.execute("DELETE FROM batches")
            self._restore_entry_guards(conn)

    @staticmethod
    def _restore_entry_guards(conn: sqlite3.Connection) -> None:
        conn.execute(
            "CREATE TRIGGER IF NOT EXISTS entries_block_update BEFORE UPDATE ON entries "
            "BEGIN SELECT RAISE(ABORT, 'ledger entries are append-only'); END"
        )
        conn.execute(
            "CREATE TRIGGER IF NOT EXISTS entries_block_delete BEFORE DELETE ON entries "
            "BEGIN SELECT RAISE(ABORT, 'ledger entries are append-only'); END"
        )

    def debug_tamper_payload(self, seq: int, new_payload: dict[str, Any]) -> None:
        """Attack hook: rewrite a payload and leave the hash chain untouched.

        Production SQLite would reject this with an append-only trigger. The
        lab leaves the statement available so an out-of-band edit is visible.
        """
        payload_json = dump_payload(new_payload)
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            conn.execute("DROP TRIGGER IF EXISTS entries_block_update")
            try:
                cur = conn.execute(
                    "UPDATE entries SET payload_json = ? WHERE seq = ?",
                    (payload_json, seq),
                )
                if cur.rowcount != 1:
                    raise KeyError(f"no entry with seq {seq}")
            finally:
                self._restore_entry_guards(conn)

    def debug_rewrite_entry(self, seq: int, new_payload: dict[str, Any]) -> None:
        """Rewrite one payload and its own entry hash, but not later links or batches.

        Local binding still holds. The next link and the frozen Merkle leaves do not.
        """
        entry = self.fetch_one(seq)
        if entry is None:
            raise KeyError(f"no entry with seq {seq}")
        payload_json = dump_payload(new_payload)
        canonical = canonical_body(seq, entry.ts, entry.model_id, entry.kind, payload_json)
        new_hash = chain_hash(entry.prev_hash, canonical)
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            conn.execute("DROP TRIGGER IF EXISTS entries_block_update")
            try:
                conn.execute(
                    "UPDATE entries SET payload_json = ?, entry_hash = ? WHERE seq = ?",
                    (payload_json, new_hash, seq),
                )
            finally:
                self._restore_entry_guards(conn)

    def seal_batch(self, seqs: list[int], created_ts: str) -> dict[str, Any]:
        if not seqs:
            raise ValueError("cannot seal an empty batch")
        if len(set(seqs)) != len(seqs):
            raise ValueError("a Merkle batch cannot contain duplicate sequence numbers")
        if seqs != sorted(seqs) or seqs != list(range(seqs[0], seqs[-1] + 1)):
            raise ValueError("a Merkle batch must contain contiguous entries in ascending order")
        if set(seqs) & self.covered_seqs():
            raise ValueError("an entry cannot be sealed into more than one Merkle batch")
        entries = []
        for seq in seqs:
            entry = self.fetch_one(seq)
            if entry is None:
                raise KeyError(f"no entry with seq {seq}")
            entries.append(entry)
        leaves_meta = [{"seq": e.seq, "entry_hash": e.entry_hash} for e in entries]
        leaves = [leaf_hash(e.entry_hash) for e in entries]
        root = merkle_root(leaves).hex()
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO batches (
                    start_seq, end_seq, seqs_json, leaf_hashes_json,
                    leaf_count, merkle_root, created_ts
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    entries[0].seq,
                    entries[-1].seq,
                    json.dumps([e.seq for e in entries]),
                    json.dumps(leaves_meta),
                    len(entries),
                    root,
                    created_ts,
                ),
            )
            batch_id = int(cur.lastrowid)
        return {
            "batch_id": batch_id,
            "start_seq": entries[0].seq,
            "end_seq": entries[-1].seq,
            "seqs": [e.seq for e in entries],
            "leaf_hashes": leaves_meta,
            "merkle_root": root,
            "created_ts": created_ts,
        }

    def fetch_batches(self) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM batches ORDER BY id ASC").fetchall()
        out = []
        for row in rows:
            try:
                seqs = json.loads(row["seqs_json"])
            except (json.JSONDecodeError, TypeError):
                seqs = []
            try:
                leaf_hashes = json.loads(row["leaf_hashes_json"])
            except (json.JSONDecodeError, TypeError):
                leaf_hashes = []
            out.append(
                {
                    "batch_id": int(row["id"]),
                    "start_seq": int(row["start_seq"]),
                    "end_seq": int(row["end_seq"]),
                    "seqs": seqs if isinstance(seqs, list) else [],
                    "leaf_hashes": leaf_hashes if isinstance(leaf_hashes, list) else [],
                    "leaf_count": int(row["leaf_count"]),
                    "merkle_root": str(row["merkle_root"]),
                    "created_ts": str(row["created_ts"]),
                }
            )
        return out

    def delete_batches(self) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM batches")

    def covered_seqs(self) -> set[int]:
        covered: set[int] = set()
        for batch in self.fetch_batches():
            covered.update(int(s) for s in batch["seqs"])
        return covered

    def prove(self, seq: int) -> dict[str, Any]:
        """Build an inclusion proof against the batch that sealed this entry, if any."""
        entry = self.fetch_one(seq)
        if entry is None:
            raise KeyError(f"no entry with seq {seq}")
        expected_entry_hash = chain_hash(entry.prev_hash, entry.canonical())
        binding_ok = expected_entry_hash == entry.entry_hash
        if entry.seq == 1:
            expected_prev = GENESIS
        else:
            prev_entry = self.fetch_one(entry.seq - 1)
            expected_prev = prev_entry.entry_hash if prev_entry is not None else ""
        link_ok = bool(expected_prev) and entry.prev_hash == expected_prev
        _, payload_valid = entry.safe_payload()
        binding_ok = bool(binding_ok and payload_valid)

        batch = None
        for candidate in self.fetch_batches():
            if seq in candidate["seqs"]:
                batch = candidate
                break
        if batch is None:
            detail = (
                "Entry is inside the open exposure window and has no sealed root yet."
                if (binding_ok and link_ok)
                else (
                    "Entry payload does not hash to its stored checksum."
                    if not binding_ok
                    else "Entry link to the previous record checksum is broken."
                )
            )
            return {
                "seq": seq,
                "anchored": False,
                "binding_ok": binding_ok,
                "link_ok": link_ok,
                "expected_prev_hash": expected_prev,
                "actual_prev_hash": entry.prev_hash,
                "expected_entry_hash": expected_entry_hash,
                "actual_entry_hash": entry.entry_hash,
                "frozen_hash_ok": None,
                "proof_ok": None,
                "inclusion_ok": None,
                "intact": bool(binding_ok and link_ok),
                "merkle_root": None,
                "batch_seqs": [],
                "proof": [],
                "proof_steps": 0,
                "leaf": leaf_hash(entry.entry_hash).hex() if _is_hex_32(entry.entry_hash) else "",
                "detail": detail,
            }

        current_by_seq = {e.seq: e for e in self.fetch_all()}
        batch_seqs = [int(s) for s in batch["seqs"]]
        missing = [s for s in batch_seqs if s not in current_by_seq]
        if missing or not _is_hex_32(batch.get("merkle_root", "")):
            return {
                "seq": seq,
                "anchored": True,
                "batch_id": batch["batch_id"],
                "binding_ok": binding_ok,
                "link_ok": link_ok,
                "expected_prev_hash": expected_prev,
                "actual_prev_hash": entry.prev_hash,
                "expected_entry_hash": expected_entry_hash,
                "actual_entry_hash": entry.entry_hash,
                "frozen_hash_ok": False,
                "proof_ok": False,
                "roots_match": False,
                "inclusion_ok": False,
                "intact": False,
                "stored_root": str(batch.get("merkle_root", "")),
                "recomputed_root": "",
                "merkle_root": str(batch.get("merkle_root", "")),
                "batch_seqs": batch_seqs,
                "proof": [],
                "proof_steps": 0,
                "leaf": "",
                "detail": f"Sealed batch {batch['batch_id']} references missing leaves {missing} or has a corrupt root.",
            }
        leaves = [leaf_hash(current_by_seq[s].entry_hash) for s in batch_seqs]
        index = batch_seqs.index(seq)
        proof = merkle_proof(leaves, index)
        recomputed = merkle_root(leaves).hex()
        stored_root = bytes.fromhex(batch["merkle_root"])
        frozen = {
            int(item["seq"]): item["entry_hash"]
            for item in batch["leaf_hashes"]
            if isinstance(item, dict) and "seq" in item and "entry_hash" in item
        }
        proof_ok = verify_merkle_proof(leaves[index], proof, stored_root)
        frozen_hash_ok = frozen.get(seq) == entry.entry_hash
        roots_match = recomputed == batch["merkle_root"]
        inclusion_ok = bool(proof_ok and frozen_hash_ok and roots_match)
        if not binding_ok and inclusion_ok:
            detail = (
                "The sealed tree still contains this entry hash, but the payload no longer "
                "hashes to it. The edit did not rebuild the chain."
            )
        elif not link_ok and binding_ok:
            detail = "The entry hashes to its own prev_hash, but the link to its predecessor is broken."
        elif not inclusion_ok:
            detail = "The current entry hash is not the leaf that was frozen into the sealed root."
        else:
            detail = "Payload, previous link, entry hash, frozen leaf, and sealed Merkle root all agree."
        return {
            "seq": seq,
            "anchored": True,
            "batch_id": batch["batch_id"],
            "binding_ok": binding_ok,
            "link_ok": link_ok,
            "expected_prev_hash": expected_prev,
            "actual_prev_hash": entry.prev_hash,
            "expected_entry_hash": expected_entry_hash,
            "actual_entry_hash": entry.entry_hash,
            "frozen_hash_ok": frozen_hash_ok,
            "proof_ok": proof_ok,
            "roots_match": roots_match,
            "inclusion_ok": inclusion_ok,
            "intact": bool(binding_ok and link_ok and inclusion_ok),
            "stored_root": batch["merkle_root"],
            "recomputed_root": recomputed,
            "merkle_root": batch["merkle_root"],
            "batch_seqs": batch_seqs,
            "proof": proof,
            "proof_steps": len(proof),
            "leaf": leaves[index].hex(),
            "detail": detail,
        }

    def audit(self) -> dict[str, Any]:
        """Recompute the chain and every sealed tree. Name the broken sequence numbers."""
        entries = self.fetch_all()
        issues: list[dict[str, Any]] = []
        recorded_prev = GENESIS
        expected_seq = 1
        for entry in entries:
            if entry.seq != expected_seq:
                issues.append(
                    {
                        "seq": entry.seq,
                        "suspect_seq": expected_seq,
                        "type": "seq_gap",
                        "detail": f"Expected seq {expected_seq} next, but found seq {entry.seq} (missing record(s)).",
                    }
                )
            expected_seq = entry.seq + 1
            _, payload_valid = entry.safe_payload()
            if not payload_valid:
                issues.append(
                    {
                        "seq": entry.seq,
                        "suspect_seq": entry.seq,
                        "type": "corrupt_payload",
                        "detail": f"seq {entry.seq} ({entry.model_id}) contains invalid JSON payload.",
                    }
                )
            expected = chain_hash(entry.prev_hash, entry.canonical())
            if entry.prev_hash != recorded_prev:
                issues.append(
                    {
                        "seq": entry.seq,
                        "suspect_seq": entry.seq - 1 if entry.seq > 1 else entry.seq,
                        "type": "link_mismatch",
                        "detail": (
                            f"seq {entry.seq} points at {entry.prev_hash[:12]}… but "
                            f"seq {entry.seq - 1} now ends in {recorded_prev[:12]}…"
                        ),
                    }
                )
            if entry.entry_hash != expected:
                issues.append(
                    {
                        "seq": entry.seq,
                        "suspect_seq": entry.seq,
                        "type": "hash_mismatch",
                        "detail": (
                            f"seq {entry.seq} ({entry.model_id}) payload does not hash to the stored entry_hash. "
                            f"expected {expected[:12]}… stored {entry.entry_hash[:12]}…"
                        ),
                    }
                )
            recorded_prev = entry.entry_hash

        by_seq = {e.seq: e for e in entries}
        batches = self.fetch_batches()
        merkle_issues: list[dict[str, Any]] = []
        for batch in batches:
            try:
                seqs = [int(s) for s in batch["seqs"]]
            except (TypeError, ValueError):
                seqs = []
            shape_errors = []
            if not seqs or seqs != list(range(seqs[0], seqs[-1] + 1)):
                shape_errors.append("sequence list is empty, unordered, duplicated, or non-contiguous")
            if batch["leaf_count"] != len(seqs):
                shape_errors.append("stored leaf count does not match the sequence list")
            if seqs and (batch["start_seq"] != seqs[0] or batch["end_seq"] != seqs[-1]):
                shape_errors.append("stored batch range does not match the sequence list")
            if not _is_hex_32(batch.get("merkle_root", "")):
                shape_errors.append("stored merkle_root is not a valid 32-byte hex digest")
            if shape_errors:
                merkle_issues.append(
                    {
                        "batch_id": batch["batch_id"],
                        "type": "batch_metadata_mismatch",
                        "seqs": seqs,
                        "detail": f"batch {batch['batch_id']} metadata mismatch: {'; '.join(shape_errors)}",
                    }
                )
                continue
            missing = [s for s in seqs if s not in by_seq]
            if missing:
                merkle_issues.append(
                    {
                        "batch_id": batch["batch_id"],
                        "type": "missing_leaf",
                        "seqs": missing,
                        "detail": f"batch {batch['batch_id']} references deleted seqs {missing}",
                    }
                )
                continue
            if any(not _is_hex_32(by_seq[s].entry_hash) for s in seqs):
                merkle_issues.append(
                    {
                        "batch_id": batch["batch_id"],
                        "type": "corrupt_leaf_hash",
                        "seqs": [s for s in seqs if not _is_hex_32(by_seq[s].entry_hash)],
                        "detail": f"batch {batch['batch_id']} contains a malformed non-hex entry hash",
                    }
                )
                continue
            leaves = [leaf_hash(by_seq[s].entry_hash) for s in seqs]
            recomputed = merkle_root(leaves).hex()
            raw_frozen = batch.get("leaf_hashes")
            if not isinstance(raw_frozen, list) or any(
                not isinstance(item, dict) or "seq" not in item or "entry_hash" not in item for item in raw_frozen
            ):
                merkle_issues.append(
                    {
                        "batch_id": batch["batch_id"],
                        "type": "batch_metadata_mismatch",
                        "seqs": seqs,
                        "detail": f"batch {batch['batch_id']} leaf_hashes metadata is malformed",
                    }
                )
                continue
            frozen = {int(item["seq"]): item["entry_hash"] for item in raw_frozen}
            rewritten = [s for s in seqs if frozen.get(int(s)) != by_seq[int(s)].entry_hash]
            if rewritten:
                merkle_issues.append(
                    {
                        "batch_id": batch["batch_id"],
                        "type": "leaf_rewritten",
                        "seqs": rewritten,
                        "detail": f"batch {batch['batch_id']} froze different entry hashes for seqs {rewritten}",
                    }
                )
            if recomputed != batch["merkle_root"]:
                merkle_issues.append(
                    {
                        "batch_id": batch["batch_id"],
                        "type": "root_mismatch",
                        "seqs": list(seqs),
                        "stored_root": batch["merkle_root"],
                        "recomputed_root": recomputed,
                        "detail": (
                            f"batch {batch['batch_id']} stored root {batch['merkle_root'][:12]}… "
                            f"but current leaves recompute to {recomputed[:12]}…"
                        ),
                    }
                )

        all_covered = [int(seq) for batch in batches for seq in batch.get("seqs", [])]
        duplicates = sorted(seq for seq, count in Counter(all_covered).items() if count > 1)
        if duplicates:
            merkle_issues.append(
                {
                    "type": "overlapping_batches",
                    "seqs": duplicates,
                    "detail": f"entries appear in more than one batch: {duplicates}",
                }
            )

        tampered = sorted(
            {
                int(issue["suspect_seq"])
                for issue in issues
                if issue["type"] in {"hash_mismatch", "link_mismatch", "corrupt_payload", "seq_gap"}
            }
            | {int(s) for issue in merkle_issues for s in issue.get("seqs", []) if issue["type"] == "leaf_rewritten"}
            | {int(issue["seq"]) for issue in issues if issue["type"] in {"hash_mismatch", "corrupt_payload"}}
        )
        return {
            "ok": not issues and not merkle_issues,
            "length": len(entries),
            "head": entries[-1].entry_hash if entries else GENESIS,
            "issues": issues,
            "merkle_issues": merkle_issues,
            "tampered_seqs": tampered,
            "batches": len(batches),
        }

    @staticmethod
    def _row_to_entry(row: sqlite3.Row) -> LedgerEntry:
        return LedgerEntry(
            seq=int(row["seq"]),
            ts=str(row["ts"]),
            model_id=str(row["model_id"]),
            kind=str(row["kind"]),
            payload_json=str(row["payload_json"]),
            prev_hash=str(row["prev_hash"]),
            entry_hash=str(row["entry_hash"]),
        )
