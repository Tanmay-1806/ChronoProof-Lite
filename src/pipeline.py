"""End-to-end ChronoProof-Lite orchestrator.

Ingest writes checkpoints into an append-only SQLite hash chain, fingerprints
them, commits them, and updates an external HMAC-signed witness head. Every K
new entries, the Merkle root is frozen into a simulated OP_RETURN receipt and
the attestation statement is refreshed to name that root.
"""

from __future__ import annotations

import hashlib
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd

from .anchor import AnchorStore, tradeoff_table
from .attestation import AttestationStore, attest_entry, check_attestation, jaccard, winnow
from .detector import (
    FEATURE_COLS,
    MODEL_IDS,
    AnomalyDetector,
    generate_checkpoints,
    records_to_frame,
)
from .ledger import GENESIS, IntegrityLedger, chain_hash, parent_hash
from .verifier import build_portable_record_bundle
from .witness import WitnessStore

SCENARIO_PRESETS: dict[str, dict[str, Any]] = {
    "Normal operations": {"scenario": "normal", "n_steps": 60},
    "Jian Wu drift": {
        "scenario": "jian_wu",
        "n_steps": 72,
        "drift_start": 36,
        "drift_slope": 0.028,
    },
    "Ho spike": {
        "scenario": "ho_spike",
        "n_steps": 64,
        "spike_at": 40,
        "spike_magnitude": 6.0,
    },
    "Combined drift and spike": {
        "scenario": "both",
        "n_steps": 80,
        "drift_start": 28,
        "drift_slope": 0.022,
        "spike_at": 58,
        "spike_magnitude": 5.0,
    },
}


def _utcnow() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


class ChronoProofPipeline:
    def __init__(
        self,
        db_path: str | Path,
        k: int = 8,
        quantile: float = 0.99,
        seed: int = 7,
        dt_seconds: float = 60.0,
        detector: AnomalyDetector | None = None,
    ):
        self.db_path = Path(db_path)
        self.ledger = IntegrityLedger(self.db_path)
        self.anchors = AnchorStore(self.ledger)
        self.attestations = AttestationStore(self.db_path)
        self.witness = WitnessStore(self.db_path)
        self.detector = detector if detector is not None else AnomalyDetector()
        self.k = int(k)
        self.quantile = float(quantile)
        self.seed = int(seed)
        self.dt_seconds = float(dt_seconds)
        self.anchors_frozen = False
        self.active_scenario = "Normal operations"
        self._analytics_key: str | None = None
        self._analytics: dict[str, Any] | None = None
        self._init_meta_tables()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def _init_meta_tables(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS ledger_meta (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS dispositions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    created_ts TEXT NOT NULL,
                    analyst TEXT NOT NULL,
                    scope TEXT NOT NULL,
                    status TEXT NOT NULL,
                    note TEXT NOT NULL,
                    ledger_head TEXT NOT NULL
                )
                """
            )

    def save_meta(self) -> None:
        items = [
            ("k", str(self.k)),
            ("quantile", f"{self.quantile:.6f}"),
            ("dt_seconds", f"{self.dt_seconds:.3f}"),
            ("active_scenario", self.active_scenario),
            ("anchors_frozen", "1" if self.anchors_frozen else "0"),
        ]
        with self._connect() as conn:
            conn.executemany(
                """
                INSERT INTO ledger_meta (key, value) VALUES (?, ?)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value
                """,
                items,
            )

    def load_meta(self) -> None:
        with self._connect() as conn:
            rows = conn.execute("SELECT key, value FROM ledger_meta").fetchall()
        meta = {str(r["key"]): str(r["value"]) for r in rows}
        if "k" in meta:
            try:
                self.k = max(1, int(meta["k"]))
            except ValueError:
                pass
        if "quantile" in meta:
            try:
                self.quantile = float(meta["quantile"])
            except ValueError:
                pass
        if "dt_seconds" in meta:
            try:
                self.dt_seconds = max(1.0, float(meta["dt_seconds"]))
            except ValueError:
                pass
        if "active_scenario" in meta:
            self.active_scenario = meta["active_scenario"]
        if "anchors_frozen" in meta:
            self.anchors_frozen = meta["anchors_frozen"] == "1"

    def clear(self) -> None:
        self.ledger.reset()
        self.anchors.clear()
        self.attestations.clear()
        self.witness.reset(reason="pipeline_clear")
        self.anchors_frozen = False
        self._analytics_key = None
        self._analytics = None
        self.save_meta()

    def migrate_legacy_attestations(self) -> int:
        """Refresh pre-v2 demo attestations only when saved history and receipts verify."""
        if not self.ledger.audit()["ok"] or not self.anchors.audit()["ok"]:
            return 0
        roots = self.ledger.root_map()
        att_map = self.attestations.get_all_map()
        updates: list[tuple[int, str, dict[str, Any]]] = []
        for entry in self.ledger.fetch_all():
            stored = att_map.get(entry.seq)
            if stored is None or stored["bundle"].get("commitment_scheme") == "salted-sha256-demo-v2":
                continue
            bundle = attest_entry(entry.entry_hash, entry.payload_json, roots.get(entry.seq))
            updates.append((entry.seq, entry.entry_hash, bundle))
        if updates:
            self.attestations.save_many(updates)
        return len(updates)

    def sync_witness_if_clean(self) -> bool:
        """Initialize the external witness baseline on first run if the DB is clean."""
        if self.witness.load() is not None:
            return False
        if self.ledger.count() == 0:
            return False
        if not self.ledger.audit()["ok"] or not self.anchors.audit()["ok"]:
            return False
        self._update_witness(reason="baseline_init", reset=True)
        return True

    def seed_scenario(self, name: str) -> dict[str, Any]:
        preset = SCENARIO_PRESETS.get(name)
        if preset is None:
            raise KeyError(f"unknown scenario {name}")
        self.clear()
        self.active_scenario = name
        records = generate_checkpoints(seed=self.seed, start_step=0, **preset)
        self._append_records(records, reset_witness=True)
        self.save_meta()
        return {"scenario": name, "entries": self.ledger.count(), "anchors": len(self.anchors.fetch_all())}

    def ingest_normal_steps(self, n_steps: int = 1) -> int:
        start = self.next_step()
        records = generate_checkpoints(
            n_steps=n_steps,
            scenario="normal",
            seed=self.seed,
            start_step=start,
        )
        self._append_records(records)
        self.save_meta()
        return n_steps * len(MODEL_IDS)

    def ingest_custom_dataframe(self, df: pd.DataFrame, source_label: str = "custom_upload") -> dict[str, Any]:
        """Validate and append external CSV/JSON model telemetry checkpoints."""
        if df.empty:
            raise ValueError("Uploaded dataset has zero rows.")
        missing_cols = [col for col in ("model_id", *FEATURE_COLS) if col not in df.columns]
        if missing_cols:
            raise ValueError(f"Missing required column(s): {', '.join(missing_cols)}")

        work = df.copy()
        for col in FEATURE_COLS:
            work[col] = pd.to_numeric(work[col], errors="coerce")
        if work[FEATURE_COLS].isna().any().any():
            raise ValueError("One or more numeric feature columns contain non-numeric or missing values.")

        base_step = self.next_step()
        records: list[dict[str, Any]] = []
        now = _utcnow()
        for idx, row in enumerate(work.itertuples(index=False)):
            row_dict = row._asdict()
            model_id = str(row_dict["model_id"]).strip() or "custom-model"
            step_val = row_dict.get("step")
            if step_val is not None and pd.notna(step_val):
                try:
                    step = int(float(step_val))
                except (TypeError, ValueError) as exc:
                    raise ValueError(f"Invalid step value '{step_val}' at row {idx}.") from exc
            else:
                step = base_step + idx
            ts_val = row_dict.get("ts")
            ts = str(ts_val).strip() if ts_val is not None and pd.notna(ts_val) and str(ts_val).strip() else now
            scenario_val = str(row_dict.get("scenario") or source_label)
            payload = {
                "step": step,
                "scenario": scenario_val,
                **{col: round(float(row_dict[col]), 6) for col in FEATURE_COLS},
            }
            records.append({"model_id": model_id, "ts": ts, "payload": payload})

        self._append_records(records)
        self.save_meta()
        return {"ingested": len(records), "anchors": len(self.anchors.fetch_all())}

    def inject_jian_wu(self, n_steps: int = 20, drift_slope: float = 0.03) -> dict[str, Any]:
        """Append an honestly logged coordinated ramp. The chain stays valid."""
        start = self.next_step()
        records = generate_checkpoints(
            n_steps=n_steps,
            scenario="jian_wu",
            seed=self.seed,
            start_step=start,
            drift_start=start,
            drift_slope=drift_slope,
        )
        self._append_records(records)
        self.save_meta()
        return {"start_step": start, "steps": n_steps, "entries": n_steps * len(MODEL_IDS)}

    def inject_ho_tamper(self, target_seq: int | None = None) -> dict[str, Any]:
        """Rewrite one sealed payload in place and leave hashes and receipts alone."""
        target = self._pick_target_seq(target_seq)
        entry = self.ledger.fetch_one(target)
        if entry is None:
            raise RuntimeError(f"missing seq {target}")
        payload, _ = entry.safe_payload()
        payload["weight_0"] = 9.875
        payload["residual"] = 12.5
        payload["scenario"] = "ho_tamper"
        payload["note"] = "unauthorized parameter rewrite"
        self.ledger.debug_tamper_payload(target, payload)
        self.anchors_frozen = True
        self._analytics_key = None
        self.save_meta()
        return {"seq": target, "model_id": entry.model_id, "step": payload.get("step")}

    def inject_silent_rewrite(self, target_seq: int | None = None) -> dict[str, Any]:
        """Rewrite payload AND its own entry_hash without updating downstream links or Merkle leaves."""
        target = self._pick_target_seq(target_seq)
        entry = self.ledger.fetch_one(target)
        if entry is None:
            raise RuntimeError(f"missing seq {target}")
        payload, _ = entry.safe_payload()
        payload["weight_0"] = 4.321
        payload["signal"] = 3.210
        payload["scenario"] = "silent_rewrite"
        payload["note"] = "local-hash rewrite bypassing downstream chain"
        self.ledger.debug_rewrite_entry(target, payload)
        self.anchors_frozen = True
        self._analytics_key = None
        self.save_meta()
        return {"seq": target, "model_id": entry.model_id, "step": payload.get("step")}

    def inject_tail_truncation(self, count: int = 6) -> dict[str, Any]:
        """Delete trailing unanchored/tail rows bypassing SQLite guards without updating the witness."""
        deleted = self.ledger.debug_delete_tail(count)
        if not deleted:
            raise RuntimeError("ledger is empty")
        self.anchors_frozen = True
        self._analytics_key = None
        self.save_meta()
        return {"deleted_seqs": deleted, "count": len(deleted)}

    def _pick_target_seq(self, target_seq: int | None) -> int:
        if target_seq is not None:
            return int(target_seq)
        sealed = sorted(self.ledger.covered_seqs())
        if not sealed:
            entries = self.ledger.fetch_all()
            if not entries:
                raise RuntimeError("ledger is empty")
            return entries[len(entries) // 2].seq
        return sealed[len(sealed) // 2]

    def set_anchor_interval(self, k: int) -> dict[str, Any]:
        """Apply a new K. Sealed roots are rebuilt only while the chain and witness verify."""
        k = int(k)
        if k < 1:
            raise ValueError("entries per receipt must be at least one")
        self.k = k
        audit = self.ledger.audit()
        witness_audit = self.witness.audit(self.ledger.fetch_all(), self.ledger.fetch_batches())
        if not audit["ok"] or not witness_audit["ok"]:
            self.anchors_frozen = True
            self.save_meta()
            return {"frozen": True, "k": self.k}
        self.anchors_frozen = False
        receipts = self.anchors.rebuild(self.k)
        self._sync_proofs()
        self._update_witness(reason="rebatch_k")
        self.save_meta()
        return {"frozen": False, "k": self.k, "anchors": len(receipts)}

    def set_quantile(self, quantile: float) -> None:
        if abs(float(quantile) - self.quantile) > 1e-12:
            self.quantile = float(quantile)
            self._analytics_key = None
            self.save_meta()

    def next_step(self) -> int:
        highest = -1
        for entry in self.ledger.fetch_all():
            if entry.kind != "checkpoint":
                continue
            payload, ok = entry.safe_payload()
            if ok:
                highest = max(highest, int(payload.get("step", -1)))
        return highest + 1

    def root_for(self, seq: int) -> str | None:
        return self.ledger.root_map().get(int(seq))

    def analytics(self) -> dict[str, Any]:
        signature = self._signature()
        if self._analytics_key == signature and self._analytics is not None:
            return self._analytics
        frame_rows = []
        for entry in self.ledger.fetch_all():
            if entry.kind != "checkpoint":
                continue
            payload, ok = entry.safe_payload()
            if not ok or not all(col in payload for col in FEATURE_COLS):
                continue
            frame_rows.append(
                {
                    "model_id": entry.model_id,
                    "ts": entry.ts,
                    "payload": payload,
                }
            )
        frame = records_to_frame(frame_rows)
        result = self.detector.analyze(frame, quantile=self.quantile)
        result["long_rows"] = frame.to_dict(orient="records")
        self._analytics = result
        self._analytics_key = signature
        return result

    def attestation_report(self) -> dict[str, Any]:
        entries = self.ledger.fetch_all()
        att_map = self.attestations.get_all_map()
        roots = self.ledger.root_map()
        ok_count = 0
        failures: list[dict[str, Any]] = []
        checked = 0
        for entry in entries:
            stored = att_map.get(entry.seq)
            checked += 1
            if stored is None:
                failures.append({"seq": entry.seq, "ok": False, "detail": "missing attestation"})
                continue
            verdict = check_attestation(
                stored["bundle"],
                entry.payload_json,
                entry.entry_hash,
                roots.get(entry.seq),
            )
            if verdict["ok"]:
                ok_count += 1
            else:
                failures.append({"seq": entry.seq, "model_id": entry.model_id, **verdict})
        return {
            "checked": checked,
            "ok_count": ok_count,
            "fail_count": len(failures),
            "failures": failures,
        }

    def inspect_attestation(self, seq: int) -> dict[str, Any]:
        entry = self.ledger.fetch_one(seq)
        if entry is None:
            raise KeyError(seq)
        stored = self.attestations.get(seq)
        if stored is None:
            return {"seq": seq, "ok": False, "detail": "missing attestation"}
        verdict = check_attestation(
            stored["bundle"],
            entry.payload_json,
            entry.entry_hash,
            self.root_for(seq),
        )
        bundle = stored["bundle"]
        return {
            "seq": seq,
            "model_id": entry.model_id,
            "entry_hash": entry.entry_hash,
            "commitment": bundle.get("commitment"),
            "fingerprint": bundle.get("fingerprint", []),
            "proof": bundle.get("proof", {}),
            **verdict,
        }

    def merkle_trace(self, seq: int) -> dict[str, Any]:
        """Compute step-by-step iterative SHA-256 Merkle folding and byte-compression metrics."""
        proof = self.ledger.prove(seq)
        batch_seqs = proof.get("batch_seqs") or []
        group_size = len(batch_seqs) if batch_seqs else self.k
        steps_count = int(proof.get("proof_steps", 0))
        naive_bytes = group_size * 32
        proof_bytes = steps_count * 32
        savings_pct = ((naive_bytes - proof_bytes) / naive_bytes * 100.0) if naive_bytes > 0 else 0.0
        trace: list[dict[str, str]] = []
        leaf_hex = str(proof.get("leaf") or "")
        if proof.get("anchored") and leaf_hex:
            try:
                cur = bytes.fromhex(leaf_hex)
                for idx, step in enumerate(proof.get("proof") or [], start=1):
                    sib = bytes.fromhex(step["sibling"])
                    if step["side"] == "left":
                        nxt = parent_hash(sib, cur)
                        formula = f"H(0x01 || {step['sibling'][:8]}… || {cur.hex()[:8]}…)"
                    else:
                        nxt = parent_hash(cur, sib)
                        formula = f"H(0x01 || {cur.hex()[:8]}… || {step['sibling'][:8]}…)"
                    trace.append(
                        {
                            "level": f"Level {idx}",
                            "side": str(step["side"]),
                            "sibling": str(step["sibling"]),
                            "operation": formula,
                            "output": nxt.hex(),
                        }
                    )
                    cur = nxt
            except ValueError:
                pass
        return {
            "seq": int(seq),
            "anchored": bool(proof.get("anchored")),
            "group_size": int(group_size),
            "proof_steps": steps_count,
            "naive_bytes": naive_bytes,
            "proof_bytes": proof_bytes,
            "savings_pct": round(savings_pct, 1),
            "leaf": leaf_hex,
            "merkle_root": proof.get("merkle_root"),
            "trace": trace,
        }

    def compare_snapshots(self, seq_a: int, seq_b: int) -> dict[str, Any]:
        """Compare two snapshots: parameter deltas, Winnowing Jaccard overlap, and SHA-256 avalanche distance."""
        a = self.ledger.fetch_one(int(seq_a))
        b = self.ledger.fetch_one(int(seq_b))
        if a is None or b is None:
            raise KeyError("snapshot not found")
        pa, ok_a = a.safe_payload()
        pb, ok_b = b.safe_payload()
        fp_a = winnow(a.payload_json)
        fp_b = winnow(b.payload_json)
        jac = jaccard(fp_a, fp_b)
        set_a = {item["hash"] for item in fp_a}
        set_b = {item["hash"] for item in fp_b}
        hamming_bits = 0
        try:
            hamming_bits = (int(a.entry_hash, 16) ^ int(b.entry_hash, 16)).bit_count()
        except ValueError:
            hamming_bits = 0
        deltas = []
        for col in FEATURE_COLS:
            va = float(pa.get(col, 0.0)) if ok_a and col in pa else 0.0
            vb = float(pb.get(col, 0.0)) if ok_b and col in pb else 0.0
            deltas.append({"feature": col, "seq_a": va, "seq_b": vb, "delta": vb - va})
        return {
            "seq_a": a.seq,
            "seq_b": b.seq,
            "model_a": a.model_id,
            "model_b": b.model_id,
            "jaccard": float(jac),
            "shared_kgrams": len(set_a & set_b),
            "union_kgrams": len(set_a | set_b),
            "hash_hamming_bits": int(hamming_bits),
            "hash_avalanche_pct": round((hamming_bits / 256.0) * 100.0, 1),
            "deltas": deltas,
        }

    def chain_neighborhood(self, seq: int, radius: int = 2) -> list[dict[str, Any]]:
        """Return a local window around ``seq`` with link and hash verification flags."""
        entries = self.ledger.fetch_all()
        if not entries:
            return []
        by_seq = {e.seq: e for e in entries}
        if seq not in by_seq:
            return []
        idx = next(i for i, e in enumerate(entries) if e.seq == seq)
        lo = max(0, idx - radius)
        hi = min(len(entries), idx + radius + 1)
        window = entries[lo:hi]
        out: list[dict[str, Any]] = []
        for entry in window:
            payload, payload_ok = entry.safe_payload()
            expected_hash = chain_hash(entry.prev_hash, entry.canonical())
            binding_ok = bool(payload_ok and expected_hash == entry.entry_hash)
            if entry.seq == 1:
                expected_prev = GENESIS
            else:
                prev = by_seq.get(entry.seq - 1)
                expected_prev = prev.entry_hash if prev is not None else ""
            link_ok = bool(expected_prev) and entry.prev_hash == expected_prev
            out.append(
                {
                    "seq": entry.seq,
                    "step": payload.get("step"),
                    "model_id": entry.model_id,
                    "ts": entry.ts,
                    "scenario": str(payload.get("scenario", "normal")),
                    "prev_hash": entry.prev_hash,
                    "entry_hash": entry.entry_hash,
                    "expected_hash": expected_hash,
                    "binding_ok": binding_ok,
                    "link_ok": link_ok,
                    "selected": entry.seq == seq,
                }
            )
        return out

    def export_record_bundle(self, seq: int) -> dict[str, Any]:
        entry = self.ledger.fetch_one(seq)
        if entry is None:
            raise KeyError(seq)
        proof_info = self.ledger.prove(seq)
        receipt = None
        if proof_info.get("anchored"):
            batch_id = int(proof_info["batch_id"])
            for item in self.anchors.fetch_all():
                if int(item["batch_id"]) == batch_id:
                    receipt = item
                    break
        attestation = self.attestations.get(seq)
        return build_portable_record_bundle(
            entry={
                "seq": entry.seq,
                "ts": entry.ts,
                "model_id": entry.model_id,
                "kind": entry.kind,
                "payload_json": entry.payload_json,
                "prev_hash": entry.prev_hash,
                "entry_hash": entry.entry_hash,
            },
            proof_info=proof_info,
            receipt=receipt,
            attestation=attestation,
            witness=self.witness.load(),
        )

    def record_disposition(self, *, analyst: str, scope: str, status: str, note: str) -> dict[str, Any]:
        clean_analyst = analyst.strip() or "Demo Reviewer"
        clean_note = note.strip() or "No notes recorded."
        ts = _utcnow()
        head = self.ledger.head()
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO dispositions (created_ts, analyst, scope, status, note, ledger_head)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (ts, clean_analyst, scope, status, clean_note, head),
            )
            row_id = int(cur.lastrowid)
        return {
            "id": row_id,
            "created_ts": ts,
            "analyst": clean_analyst,
            "scope": scope,
            "status": status,
            "note": clean_note,
            "ledger_head": head,
        }

    def fetch_dispositions(self) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM dispositions ORDER BY id DESC LIMIT 100").fetchall()
        return [dict(r) for r in rows]

    def export_audit_report(self) -> dict[str, Any]:
        ov = self.overview()
        return {
            "schema": "chronoproof-audit-report-v1",
            "generated_ts": _utcnow(),
            "k": self.k,
            "quantile": self.quantile,
            "narrative": ov["narrative"],
            "ledger_audit": ov["audit"],
            "witness_audit": ov["witness_audit"],
            "anchor_audit": ov["anchor_audit"],
            "attestation_summary": {
                "checked": ov["attestations"]["checked"],
                "ok_count": ov["attestations"]["ok_count"],
                "fail_count": ov["attestations"]["fail_count"],
                "failures": ov["attestations"]["failures"][:25],
            },
            "behaviour_summary": {
                "n_steps": ov["analysis"]["n_steps"],
                "anomaly_count": ov["analysis"]["anomaly_count"],
                "alert": ov["analysis"]["alert"],
                "threshold": ov["analysis"]["threshold"],
                "threshold_method": ov["analysis"]["threshold_method"],
                "pelt_points": ov["analysis"]["pelt_points"],
                "cusum_points": ov["analysis"]["cusum_points"],
                "per_model_summary": ov["analysis"].get("per_model_summary", []),
                "feature_attribution": ov["analysis"].get("feature_attribution", []),
            },
            "anchor_manifest": self.anchors.export_manifest(),
            "dispositions": self.fetch_dispositions(),
        }

    def tradeoff(self, k_values: list[int] | None = None, feerate_sat_vb: float = 15.0, btc_usd: float = 60_000.0):
        values = k_values or [1, 2, 4, 8, 16, 32]
        if self.k not in values:
            values = sorted(set(values) | {self.k})
        return tradeoff_table(
            n_entries=self.ledger.count(),
            k_values=values,
            dt_seconds=self.dt_seconds,
            feerate_sat_vb=feerate_sat_vb,
            illustrative_btc_usd=btc_usd,
        )

    def overview(self) -> dict[str, Any]:
        entries = self.ledger.fetch_all()
        batches = self.ledger.fetch_batches()
        audit = self.ledger.audit()
        witness_audit = self.witness.audit(entries, batches)
        attest = self.attestation_report()
        analysis = self.analytics()
        exposure = self.anchors.exposure_snapshot(self.k, self.dt_seconds)
        anchor_audit = self.anchors.audit()
        return {
            "audit": audit,
            "witness_audit": witness_audit,
            "attestations": attest,
            "analysis": analysis,
            "exposure": exposure,
            "anchor_audit": anchor_audit,
            "narrative": narrate(audit, analysis, attest, anchor_audit, witness_audit),
            "anchors_frozen": self.anchors_frozen,
        }

    def _append_records(self, records: list[dict[str, Any]], *, reset_witness: bool = False) -> None:
        if not records:
            return
        items = [(r["model_id"], "checkpoint", r["payload"], r["ts"]) for r in records]
        created = self.ledger.append_many(items)
        att_items = [
            (entry.seq, entry.entry_hash, attest_entry(entry.entry_hash, entry.payload_json, None))
            for entry in created
        ]
        self.attestations.save_many(att_items)
        if self.ledger.audit()["ok"]:
            self.anchors.anchor_pending(self.k)
            self._sync_proofs()
            self.anchors_frozen = False
            self._update_witness(reason="append_records", reset=reset_witness)
        else:
            self.anchors_frozen = True
        self._analytics_key = None

    def _update_witness(self, *, reason: str, reset: bool = False) -> None:
        entries = self.ledger.fetch_all()
        batches = self.ledger.fetch_batches()
        last_seq = entries[-1].seq if entries else 0
        last_hash = entries[-1].entry_hash if entries else ""
        last_batch_id = int(batches[-1]["batch_id"]) if batches else 0
        last_root = str(batches[-1]["merkle_root"]) if batches else ""
        if reset:
            self.witness.reset(
                last_seq=last_seq,
                last_entry_hash=last_hash,
                last_batch_id=last_batch_id,
                last_merkle_root=last_root,
                reason=reason,
            )
        else:
            self.witness.record(
                last_seq=last_seq,
                last_entry_hash=last_hash,
                last_batch_id=last_batch_id,
                last_merkle_root=last_root,
                reason=reason,
            )

    def _sync_proofs(self) -> None:
        """Refresh statements with the sealed root. Never re-prove a dirty row."""
        entries = self.ledger.fetch_all()
        batches = self.ledger.fetch_batches()
        roots = {int(s): str(b["merkle_root"]) for b in batches for s in b["seqs"]}
        frozen_map: dict[int, str] = {}
        for batch in batches:
            for leaf in batch.get("leaf_hashes", []):
                if isinstance(leaf, dict) and "seq" in leaf and "entry_hash" in leaf:
                    frozen_map[int(leaf["seq"])] = str(leaf["entry_hash"])
        att_map = self.attestations.get_all_map()

        previous_hash = None
        updates: list[tuple[int, str, dict[str, Any]]] = []
        for index, entry in enumerate(entries):
            expected_prev = GENESIS if index == 0 else previous_hash
            binding_ok = chain_hash(entry.prev_hash, entry.canonical()) == entry.entry_hash
            link_ok = entry.prev_hash == expected_prev
            previous_hash = entry.entry_hash
            if not binding_ok or not link_ok:
                continue
            root = roots.get(entry.seq)
            frozen = frozen_map.get(entry.seq)
            if frozen is not None and frozen != entry.entry_hash:
                continue
            current = att_map.get(entry.seq)
            label = root or "UNANCHORED"
            if current is not None:
                public = (current["bundle"].get("proof") or {}).get("public") or {}
                if public.get("merkle_root") == label and public.get("entry_hash") == entry.entry_hash:
                    continue
            bundle = attest_entry(entry.entry_hash, entry.payload_json, root)
            updates.append((entry.seq, entry.entry_hash, bundle))
        if updates:
            self.attestations.save_many(updates)

    def _signature(self) -> str:
        digest = hashlib.sha256()
        for entry in self.ledger.fetch_all():
            digest.update(str(entry.seq).encode())
            digest.update(entry.payload_json.encode())
            digest.update(entry.entry_hash.encode())
        digest.update(f"{self.quantile:.6f}".encode())
        return digest.hexdigest()


def _frozen_hash(batches: list[dict[str, Any]], seq: int) -> str | None:
    for batch in batches:
        if seq not in batch["seqs"]:
            continue
        for leaf in batch["leaf_hashes"]:
            if int(leaf["seq"]) == seq:
                return str(leaf["entry_hash"])
    return None


def narrate(
    audit: dict[str, Any],
    analysis: dict[str, Any],
    attest: dict[str, Any],
    anchors: dict[str, Any] | None = None,
    witness: dict[str, Any] | None = None,
) -> str:
    """Explain the independent history and behavior checks without alleging a cause."""
    integrity = bool(audit["ok"]) and attest["fail_count"] == 0
    alert = bool(analysis.get("alert"))
    if witness is not None and not witness.get("ok", True):
        return (
            f"External witness check failed: {witness.get('detail', 'ledger diverged from witnessed head.')} "
            "Review the witness audit immediately."
        )
    if anchors is not None and not anchors.get("ok", False):
        return "A local receipt does not match its batch. Review the receipt audit before relying on this sample."
    if not audit["ok"] or attest["fail_count"]:
        if audit["ok"]:
            return (
                "The saved record chain passes, but one or more supplemental evidence checks need review. "
                "That can happen when an older demo proof format is loaded; it does not by itself show that a record changed."
            )
        seqs = ", ".join(str(s) for s in audit["tampered_seqs"]) or "the affected records"
        return (
            f"History check failed for record {seqs}. At least one saved snapshot no longer "
            "matches its original checksum or saved evidence. Review the audit details below."
        )
    if alert:
        return (
            "History check passed, but one or more behaviour checks raised a flag. "
            "That can indicate drift or a rare unusual point; it is a prompt for review, "
            "not proof of manipulation."
        )
    if integrity:
        return (
            "History check passed and the behaviour checks found no points above the current "
            "alert threshold. This describes the demo data only; it is not a safety guarantee."
        )
    return "The demo has not yet collected enough records to report both checks."
