"""In-process smoke and feature tests for the upgraded Streamlit workflow."""

from __future__ import annotations

import json
from pathlib import Path

from streamlit.testing.v1 import AppTest


def test_guided_dashboard_and_attack_buttons(tmp_path, monkeypatch):
    app_path = Path(__file__).resolve().parents[1] / "app.py"
    monkeypatch.setenv("CHRONOPROOF_DB", str(tmp_path / "app.db"))
    app = AppTest.from_file(str(app_path), default_timeout=45).run()

    assert not app.exception
    assert [item.value for item in app.title] == ["ChronoProof-Lite"]
    labels = [button.label for button in app.button]
    assert "Add gradual model drift" in labels
    assert "Edit one saved snapshot" in labels
    assert "Simulate silent hash rewrite" in labels
    assert "Simulate tail deletion" in labels
    assert "Load selected sample" in labels

    app.slider[0].set_value(12).run()
    assert not app.exception
    for scenario in ("Gradual coordinated change", "One-time unusual spike", "Gradual change plus spike"):
        next(selectbox for selectbox in app.selectbox if selectbox.label == "Example to load").set_value(scenario)
        next(button for button in app.button if button.label == "Load selected sample").click().run()
        assert not app.exception
        assert next(metric for metric in app.metric if metric.label == "History check").value == "Pass"

    for label in ("Add gradual model drift", "Edit one saved snapshot", "Restore a clean normal sample"):
        next(button for button in app.button if button.label == label).click().run()
        assert not app.exception

    history = next(metric for metric in app.metric if metric.label == "History check")
    assert history.value == "Pass"


def test_new_attack_vectors_disposition_and_upload_flows(tmp_path, monkeypatch):
    app_path = Path(__file__).resolve().parents[1] / "app.py"
    monkeypatch.setenv("CHRONOPROOF_DB", str(tmp_path / "app-extended.db"))
    app = AppTest.from_file(str(app_path), default_timeout=45).run()
    assert not app.exception

    # Silent rewrite triggers mismatch
    next(b for b in app.button if b.label == "Simulate silent hash rewrite").click().run()
    assert not app.exception
    assert next(m for m in app.metric if m.label == "History check").value == "Mismatch"

    # Restore clean
    next(b for b in app.button if b.label == "Restore a clean normal sample").click().run()
    assert not app.exception
    assert next(m for m in app.metric if m.label == "History check").value == "Pass"

    # Tail deletion caught by external witness -> History check shows Mismatch
    next(b for b in app.button if b.label == "Simulate tail deletion").click().run()
    assert not app.exception
    assert next(m for m in app.metric if m.label == "History check").value == "Mismatch"

    # Restore clean and log an analyst disposition
    next(b for b in app.button if b.label == "Restore a clean normal sample").click().run()
    next(b for b in app.button if b.label == "Open forensic side drawer").click().run()
    assert not app.exception

    app.text_input[0].set_value("Prof. Reviewer")
    next(b for b in app.form_submit_button if b.label == "Record disposition").click().run()
    assert not app.exception

    # Upload custom CSV telemetry and offline portable bundle verification
    csv_bytes = (
        b"model_id,step,weight_0,weight_1,weight_2,signal,turnover,residual\n"
        b"alpha-momentum,500,0.13,-0.07,0.04,0.01,0.18,0.001\n"
    )
    app.file_uploader(key="custom_telemetry_upload").upload("custom.csv", csv_bytes).run()
    assert not app.exception
    next(b for b in app.button if b.label == "Ingest uploaded checkpoints").click().run()
    assert not app.exception
    assert int(next(m for m in app.metric if m.label == "Saved snapshots").value) == 181

    pipe = app.session_state["pipe"]
    bundle = json.dumps(pipe.export_record_bundle(1)).encode("utf-8")
    app.file_uploader(key="offline_bundle_upload").upload("bundle.json", bundle).run()
    assert not app.exception
    assert any("Bundle verified independently" in s.value for s in app.success)
