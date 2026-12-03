"""Comprehensive tests for witness guard, corruption resilience, verifier, and ASGI API."""

from __future__ import annotations

import asyncio
import json
import sqlite3
from pathlib import Path

import pandas as pd
import pytest

from src.detector import AnomalyDetector, generate_checkpoints, records_to_frame
from src.ledger import IntegrityLedger
from src.pipeline import ChronoProofPipeline
from src.verifier import verify_portable_bundle


def test_witness_catches_tail_truncation_and_signature_tamper(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "witness.db", k=8, seed=7)
    pipe.seed_scenario("Normal operations")
    before = pipe.overview()
    assert before["witness_audit"]["ok"]
    assert before["audit"]["ok"]

    # Delete trailing unanchored rows bypassing SQLite triggers
    trunc = pipe.inject_tail_truncation(count=4)
    assert trunc["count"] == 4
    after = pipe.overview()
    assert not after["witness_audit"]["ok"]
    assert any(issue["type"] == "tail_truncation" for issue in after["witness_audit"]["issues"])
    assert "External witness check failed" in after["narrative"]

    # Tampering with witness file itself is caught by HMAC verification
    pipe.seed_scenario("Normal operations")
    witness_data = json.loads(pipe.witness.witness_path.read_text(encoding="utf-8"))
    witness_data["last_seq"] = 999
    pipe.witness.witness_path.write_text(json.dumps(witness_data), encoding="utf-8")
    tampered_witness = pipe.overview()["witness_audit"]
    assert not tampered_witness["ok"]
    assert any(issue["type"] == "witness_signature_invalid" for issue in tampered_witness["issues"])


def test_ledger_handles_corrupt_json_missing_leaf_and_seq_gaps_without_crashing(tmp_path):
    ledger = IntegrityLedger(tmp_path / "corrupt.db")
    for i in range(6):
        ledger.append("alpha-momentum", "checkpoint", {"step": i, "weight_0": 0.1}, ts=f"t{i}")
    ledger.seal_batch([1, 2, 3, 4], "seal")

    # Corrupt payload_json to invalid JSON and delete seq 2 via SQLite trigger bypass
    with sqlite3.connect(ledger.db_path) as conn:
        conn.execute("DROP TRIGGER IF EXISTS entries_block_update")
        conn.execute("DROP TRIGGER IF EXISTS entries_block_delete")
        conn.execute("UPDATE entries SET payload_json = '{not-json' WHERE seq = 1")
        conn.execute("DELETE FROM entries WHERE seq = 2")
        ledger._restore_entry_guards(conn)

    audit = ledger.audit()
    assert not audit["ok"]
    assert any(i["type"] == "corrupt_payload" for i in audit["issues"])
    assert any(i["type"] == "seq_gap" for i in audit["issues"])
    assert any(i["type"] == "missing_leaf" for i in audit["merkle_issues"])

    # prove() must degrade gracefully instead of crashing with KeyError/JSONDecodeError
    proof_missing = ledger.prove(3)
    assert proof_missing["intact"] is False
    assert proof_missing["inclusion_ok"] is False


def test_portable_bundle_roundtrip_and_tamper_rejection(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "bundle.db", k=4, seed=5)
    pipe.seed_scenario("Normal operations")

    bundle = pipe.export_record_bundle(2)
    verdict = verify_portable_bundle(bundle)
    assert verdict["ok"] is True
    assert verdict["checks"]["binding_ok"] is True
    assert verdict["checks"]["inclusion_ok"] is True
    assert verdict["checks"]["receipt_ok"] is True
    assert verdict["checks"]["attestation_ok"] is True

    # Mutate entry payload inside the exported bundle
    forged = json.loads(json.dumps(bundle))
    forged["entry"]["payload_json"] = '{"hacked":true}'
    failed = verify_portable_bundle(forged)
    assert failed["ok"] is False
    assert failed["checks"]["binding_ok"] is False


def test_silent_rewrite_and_custom_csv_ingestion(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "custom.db", k=4, seed=7)
    pipe.seed_scenario("Normal operations")

    df = pd.DataFrame(
        [
            {
                "model_id": "alpha-momentum",
                "step": 200,
                "weight_0": 0.15,
                "weight_1": -0.05,
                "weight_2": 0.04,
                "signal": 0.01,
                "turnover": 0.18,
                "residual": 0.0,
            }
            for _ in range(4)
        ]
    )
    res = pipe.ingest_custom_dataframe(df, source_label="unit_test_csv")
    assert res["ingested"] == 4
    assert pipe.overview()["audit"]["ok"]

    # Reject invalid schemas cleanly
    with pytest.raises(ValueError, match="Missing required column"):
        pipe.ingest_custom_dataframe(pd.DataFrame([{"model_id": "a"}]))
    with pytest.raises(ValueError, match="Invalid step"):
        bad_step = df.copy()
        bad_step["step"] = "not-a-number"
        pipe.ingest_custom_dataframe(bad_step)

    # Silent rewrite triggers downstream link mismatch + frozen leaf mismatch
    hit = pipe.inject_silent_rewrite()
    audit = pipe.ledger.audit()
    assert not audit["ok"]
    assert hit["seq"] in audit["tampered_seqs"]


def test_detector_attribution_and_quantile_isolation():
    detector = AnomalyDetector()
    frame = records_to_frame(generate_checkpoints(n_steps=64, scenario="ho_spike", seed=7, spike_at=40, spike_magnitude=6.0))
    res_hi = detector.analyze(frame, quantile=0.995)
    res_lo = detector.analyze(frame, quantile=0.95)
    assert res_hi["threshold"] >= res_lo["threshold"]
    assert res_hi["feature_attribution"]
    assert res_hi["feature_attribution"][0]["feature"] == "residual"
    assert len(res_hi["per_model_summary"]) == 3
    assert "pot_details" in res_hi
    assert res_hi["pot_details"]["n_reference"] == 160
    assert res_hi["max_cusum"] > 0.0


def test_merkle_trace_and_snapshot_comparator(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "math.db", k=8, seed=7)
    pipe.seed_scenario("Normal operations")
    trace = pipe.merkle_trace(1)
    assert trace["anchored"] is True
    assert trace["group_size"] == 8
    assert trace["proof_steps"] == 3
    assert trace["savings_pct"] == 62.5
    assert trace["trace"][-1]["output"] == trace["merkle_root"]

    comp_same = pipe.compare_snapshots(1, 1)
    assert comp_same["jaccard"] == 1.0
    assert comp_same["hash_hamming_bits"] == 0

    comp_diff = pipe.compare_snapshots(1, 2)
    assert 0.0 <= comp_diff["jaccard"] < 1.0
    assert comp_diff["hash_hamming_bits"] > 60


async def _call_asgi(app, method: str, path: str, body: bytes = b"", headers: list[tuple[bytes, bytes]] | None = None):
    sent = False

    async def receive():
        nonlocal sent
        if not sent:
            sent = True
            return {"type": "http.request", "body": body, "more_body": False}
        return {"type": "http.disconnect"}

    status_code = 500
    resp_headers: dict[str, str] = {}
    chunks: list[bytes] = []

    async def send(message):
        nonlocal status_code
        if message["type"] == "http.response.start":
            status_code = int(message["status"])
            for k, v in message.get("headers", []):
                resp_headers[k.decode("latin1").lower()] = v.decode("latin1")
        elif message["type"] == "http.response.body":
            chunks.append(message.get("body", b""))

    scope = {
        "type": "http",
        "asgi": {"version": "3.0"},
        "http_version": "1.1",
        "method": method,
        "scheme": "http",
        "path": path,
        "raw_path": path.encode("ascii"),
        "query_string": b"",
        "headers": headers or [],
        "client": ("127.0.0.1", 12345),
        "server": ("127.0.0.1", 8501),
    }
    await app(scope, receive, send)
    return status_code, resp_headers, b"".join(chunks)


def test_asgi_api_endpoints_and_security_headers(tmp_path, monkeypatch):
    db_file = tmp_path / "asgi.db"
    monkeypatch.setenv("CHRONOPROOF_DB", str(db_file))
    monkeypatch.setenv("CHRONOPROOF_API_TOKEN", "secret-demo-token")

    pipe = ChronoProofPipeline(db_file, k=4, seed=7)
    pipe.seed_scenario("Normal operations")

    import asgi_app

    status, headers, body = asyncio.run(_call_asgi(asgi_app.app, "GET", "/api/v1/health"))
    assert status == 200
    assert headers["x-content-type-options"] == "nosniff"
    assert headers["x-frame-options"] == "SAMEORIGIN"
    assert json.loads(body)["entries"] == 180

    # Proof endpoint
    status_p, _, body_p = asyncio.run(_call_asgi(asgi_app.app, "GET", "/api/v1/proof/1"))
    assert status_p == 200
    assert verify_portable_bundle(json.loads(body_p))["ok"]

    status_404, _, _ = asyncio.run(_call_asgi(asgi_app.app, "GET", "/api/v1/proof/9999"))
    assert status_404 == 404

    # Checkpoint POST rejects unauthenticated requests when token is configured
    payload = json.dumps(
        {
            "model_id": "alpha-momentum",
            "weight_0": 0.12,
            "weight_1": -0.08,
            "weight_2": 0.04,
            "signal": 0.01,
            "turnover": 0.18,
            "residual": 0.0,
        }
    ).encode("utf-8")
    status_unauth, _, _ = asyncio.run(
        _call_asgi(
            asgi_app.app,
            "POST",
            "/api/v1/checkpoints",
            body=payload,
            headers=[(b"content-type", b"application/json")],
        )
    )
    assert status_unauth == 401

    status_ok, _, body_ok = asyncio.run(
        _call_asgi(
            asgi_app.app,
            "POST",
            "/api/v1/checkpoints",
            body=payload,
            headers=[
                (b"content-type", b"application/json"),
                (b"authorization", b"Bearer secret-demo-token"),
            ],
        )
    )
    assert status_ok == 201
    assert json.loads(body_ok)["ingested"] == 1
