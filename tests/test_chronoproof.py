"""Unit tests for the hash chain, anchors, detectors, and attestations."""

from __future__ import annotations

import hashlib
import sqlite3

import pytest

from src.anchor import op_return_script, tradeoff_table
from src.attestation import attest_entry, check_attestation, jaccard, verify_proof_structure, winnow
from src.detector import AnomalyDetector, generate_checkpoints, records_to_frame
from src.ledger import (
    IntegrityLedger,
    leaf_hash,
    merkle_proof,
    merkle_root,
    verify_merkle_proof,
)
from src.pipeline import ChronoProofPipeline


def test_merkle_proofs_accept_members_and_reject_outsiders():
    for count in (1, 2, 3, 5, 7):
        leaves = [hashlib.sha256(f"leaf-{i}".encode()).digest() for i in range(count)]
        root = merkle_root(leaves)
        assert len(root) == 32
        for index in range(count):
            proof = merkle_proof(leaves, index)
            assert verify_merkle_proof(leaves[index], proof, root)
        outsider = hashlib.sha256(b"outsider").digest()
        assert not verify_merkle_proof(outsider, merkle_proof(leaves, 0), root)


def test_hash_chain_pinpoints_payload_tamper(tmp_path):
    ledger = IntegrityLedger(tmp_path / "chain.db")
    for i in range(10):
        ledger.append("alpha-momentum", "checkpoint", {"i": i, "weight_0": 0.1 * i}, ts=f"t{i:02d}")
    assert ledger.audit()["ok"]
    ledger.seal_batch(list(range(1, 9)), "seal")
    proof = ledger.prove(4)
    assert proof["intact"]
    assert proof["proof_steps"] >= 1

    ledger.debug_tamper_payload(4, {"i": 4, "weight_0": 999})
    audit = ledger.audit()
    assert not audit["ok"]
    assert audit["tampered_seqs"] == [4]
    assert {issue["seq"] for issue in audit["issues"] if issue["type"] == "hash_mismatch"} == {4}
    after = ledger.prove(4)
    assert after["binding_ok"] is False
    assert after["proof_ok"] is True
    assert after["intact"] is False


def test_rewrite_is_caught_by_link_and_frozen_leaf(tmp_path):
    ledger = IntegrityLedger(tmp_path / "rewrite.db")
    for i in range(6):
        ledger.append("alpha-micro", "checkpoint", {"i": i}, ts=f"t{i}")
    ledger.seal_batch([1, 2, 3, 4], "seal")
    ledger.debug_rewrite_entry(2, {"i": 2, "hacked": True})
    audit = ledger.audit()
    assert not audit["ok"]
    assert 2 in audit["tampered_seqs"]
    assert any(issue["type"] == "link_mismatch" and issue["suspect_seq"] == 2 for issue in audit["issues"])
    assert any(issue["type"] == "leaf_rewritten" and 2 in issue["seqs"] for issue in audit["merkle_issues"])
    assert ledger.prove(2)["frozen_hash_ok"] is False


def test_anchor_script_and_exposure_tradeoff(tmp_path):
    ledger = IntegrityLedger(tmp_path / "anchor.db")
    pipe = ChronoProofPipeline(ledger.db_path, k=4, seed=3)
    pipe.seed_scenario("Normal operations")
    receipts = pipe.anchors.fetch_all()
    assert receipts
    for receipt in receipts:
        script = receipt["op_return_script"]
        assert script.startswith("6a20")
        assert bytes.fromhex(script[4:]) == bytes.fromhex(receipt["merkle_root"])
        assert len(bytes.fromhex(receipt["merkle_root"])) == 32
        assert op_return_script(receipt["merkle_root"]) == script
        assert receipt["simulated"] == 1
    exposure = pipe.anchors.exposure_snapshot(4, 60)
    assert exposure["open_entries"] < 4
    rows = tradeoff_table(100, [1, 5, 10, 20], dt_seconds=60)
    assert rows[0]["worst_case_exposure_seconds"] < rows[-1]["worst_case_exposure_seconds"]
    assert rows[0]["illustrative_fee_sats"] > rows[-1]["illustrative_fee_sats"]
    assert rows[0]["anchors"] == 100
    assert rows[-1]["anchors"] == 5


@pytest.fixture(scope="module")
def detector():
    return AnomalyDetector()


def test_normal_stream_stays_mostly_quiet(detector):
    frame = records_to_frame(generate_checkpoints(n_steps=60, scenario="normal", seed=7))
    result = detector.analyze(frame, quantile=0.99)
    assert result["anomaly_count"] <= 3
    assert result["pelt_points"] == []
    assert result["cusum_points"] == []


def test_jian_wu_drift_is_detected(detector):
    frame = records_to_frame(
        generate_checkpoints(
            n_steps=72,
            scenario="jian_wu",
            seed=7,
            drift_start=36,
            drift_slope=0.028,
        )
    )
    result = detector.analyze(frame, quantile=0.99)
    change = result["pelt_points"] + result["cusum_points"]
    near_ramp = [point for point in change if 28 <= point <= 55]
    late = [row for row in result["per_step"] if row["step"] >= 50 and row["anomaly"]]
    assert near_ramp or len(late) >= 5
    assert result["alert"]


def test_ho_spike_exceeds_tail_threshold(detector):
    frame = records_to_frame(
        generate_checkpoints(
            n_steps=64,
            scenario="ho_spike",
            seed=7,
            spike_at=40,
            spike_magnitude=6.0,
        )
    )
    result = detector.analyze(frame, quantile=0.99)
    spiked = [row for row in result["per_step"] if row["step"] == 40]
    assert spiked and spiked[0]["anomaly"]
    assert spiked[0]["combined"] > result["threshold"]


def test_winnowing_and_attestation_roundtrip():
    payload = '{"model":"alpha-momentum","weight_0":0.25,"weight_1":-0.1}'
    first = winnow(payload)
    assert first == winnow(payload)
    assert jaccard(first, winnow(payload[:-2] + "9}")) < 1.0
    bundle = attest_entry("ab" * 32, payload, "cd" * 32)
    second_bundle = attest_entry("ab" * 32, payload, "cd" * 32)
    assert bundle["blinding"] != second_bundle["blinding"]
    assert bundle["commitment"] != second_bundle["commitment"]
    assert bundle["proof"]["simulated"] is True
    assert "weight_0" not in str(bundle["proof"]["proof"])
    verdict = check_attestation(bundle, payload, "ab" * 32, "cd" * 32)
    assert verdict["ok"]
    forged = dict(bundle["proof"])
    forged["proof"] = dict(bundle["proof"]["proof"])
    forged["proof"]["pi_a"] = "0" * 64
    bundle["proof"] = forged
    assert verify_proof_structure(bundle["proof"]) is False


def test_pipeline_drift_keeps_chain_and_raises_alert(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "drift.db", k=8, seed=7)
    pipe.seed_scenario("Normal operations")
    before = pipe.overview()
    assert before["audit"]["ok"]
    assert before["attestations"]["fail_count"] == 0
    pipe.inject_jian_wu()
    after = pipe.overview()
    assert after["audit"]["ok"]
    assert after["attestations"]["fail_count"] == 0
    assert after["analysis"]["alert"]
    sample = pipe.inspect_attestation(1)
    assert sample["ok"]
    assert sample["proof"]["simulated"] is True


def test_pipeline_ho_breaks_chain_and_attestation(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "ho.db", k=8, seed=7)
    pipe.seed_scenario("Normal operations")
    hit = pipe.inject_ho_tamper()
    overview = pipe.overview()
    assert not overview["audit"]["ok"]
    assert hit["seq"] in overview["audit"]["tampered_seqs"]
    inspected = pipe.inspect_attestation(hit["seq"])
    assert inspected["ok"] is False
    assert inspected["opening_ok"] is False
    proof = pipe.ledger.prove(hit["seq"])
    assert proof["binding_ok"] is False
    # The stored entry hash was not rebuilt, so the old leaf is still in the tree.
    assert proof["proof_ok"] is True


def test_legacy_attestations_refresh_only_when_ledger_and_receipts_are_clean(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "legacy-attestation.db", k=8, seed=11)
    pipe.seed_scenario("Normal operations")
    entry = pipe.ledger.fetch_one(1)
    stored = pipe.attestations.get(1)
    legacy_bundle = dict(stored["bundle"])
    legacy_bundle.pop("commitment_scheme")
    pipe.attestations.save(1, entry.entry_hash, legacy_bundle)

    assert pipe.migrate_legacy_attestations() == 1
    assert pipe.attestations.get(1)["bundle"]["commitment_scheme"] == "salted-sha256-demo-v2"
    assert pipe.inspect_attestation(1)["ok"]

    pipe.attestations.save(1, entry.entry_hash, legacy_bundle)
    pipe.ledger.debug_tamper_payload(1, {"step": -1, "weight_0": 100.0})
    assert pipe.migrate_legacy_attestations() == 0
    assert pipe.attestations.get(1)["bundle"].get("commitment_scheme") is None


def test_sqlite_entry_guards_block_ordinary_edits_but_attack_hook_is_audited(tmp_path):
    ledger = IntegrityLedger(tmp_path / "guarded.db")
    entry = ledger.append("alpha-momentum", "checkpoint", {"weight_0": 0.2}, ts="t0")
    with sqlite3.connect(ledger.db_path) as conn:
        with pytest.raises(sqlite3.IntegrityError, match="append-only"):
            conn.execute("UPDATE entries SET payload_json = '{}' WHERE seq = ?", (entry.seq,))
        with pytest.raises(sqlite3.IntegrityError, match="append-only"):
            conn.execute("DELETE FROM entries WHERE seq = ?", (entry.seq,))
    ledger.debug_tamper_payload(entry.seq, {"weight_0": 8.0})
    assert ledger.audit()["tampered_seqs"] == [entry.seq]


def test_batch_rejects_duplicate_out_of_order_and_overlapping_entries(tmp_path):
    ledger = IntegrityLedger(tmp_path / "batch-constraints.db")
    for i in range(5):
        ledger.append("alpha-momentum", "checkpoint", {"i": i}, ts=f"t{i}")
    with pytest.raises(ValueError, match="duplicate"):
        ledger.seal_batch([1, 2, 2], "seal")
    with pytest.raises(ValueError, match="contiguous"):
        ledger.seal_batch([1, 3], "seal")
    ledger.seal_batch([1, 2], "seal")
    with pytest.raises(ValueError, match="more than one"):
        ledger.seal_batch([2, 3], "seal")


def test_anchor_audit_detects_receipt_rewrite_and_refuses_dirty_log(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "anchor-audit.db", k=4, seed=5)
    pipe.seed_scenario("Normal operations")
    assert pipe.anchors.audit()["ok"]
    receipt = pipe.anchors.fetch_all()[0]
    with sqlite3.connect(pipe.db_path) as conn:
        conn.execute("UPDATE anchors SET merkle_root = ? WHERE id = ?", ("00" * 32, receipt["id"]))
    result = pipe.anchors.audit()
    assert not result["ok"]
    assert any("root" in issue["detail"] for issue in result["issues"])

    ledger = IntegrityLedger(tmp_path / "dirty-before-anchor.db")
    ledger.append("alpha", "checkpoint", {"i": 1}, ts="t1")
    ledger.debug_tamper_payload(1, {"i": 2})
    with pytest.raises(RuntimeError, match="integrity audit"):
        from src.anchor import AnchorStore
        AnchorStore(ledger).anchor_pending(1)


def test_malformed_batch_metadata_is_reported_without_mislabeling_attack(tmp_path):
    pipe = ChronoProofPipeline(tmp_path / "metadata-audit.db", k=8, seed=9)
    pipe.seed_scenario("Normal operations")
    batch = pipe.ledger.fetch_batches()[0]
    with sqlite3.connect(pipe.db_path) as conn:
        conn.execute("UPDATE batches SET start_seq = start_seq + 1 WHERE id = ?", (batch["batch_id"],))
    audit = pipe.ledger.audit()
    assert not audit["ok"]
    assert any(issue["type"] == "batch_metadata_mismatch" for issue in audit["merkle_issues"])

    # A normal-data tail flag must remain a generic review prompt, never an accusation.
    normal = pipe.overview()
    assert "not proof" not in normal["narrative"] or "not a safety guarantee" in normal["narrative"]
    assert "Jian Wu pattern" not in normal["narrative"]
