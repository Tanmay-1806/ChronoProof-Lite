"""ChronoProof-Lite: immersive model integrity and behaviour command center.

Distinguishes two independent questions throughout:
1. History integrity: did any stored model snapshot, hash link, Merkle root,
   local receipt, or external witness head change after recording?
2. Model behaviour: did model values diverge from their clean reference stream?
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

import pandas as pd
import streamlit as st
from chronoproof_ui import (
    ambient_backdrop,
    architecture_flow,
    crypto_proof_explorer,
    fingerprint_resonance_view,
    integrity_pulse_stage,
)

ROOT = Path(__file__).resolve().parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.anchor import ASSUMED_ANCHOR_VBYTES, op_return_script
from src.detector import FEATURE_COLS
from src.ledger import chain_hash
from src.pipeline import ChronoProofPipeline
from src.runtime_cache import get_shared_detector
from src.verifier import verify_portable_bundle
from ui import charts as ui_charts
from ui.drawers import card_header, record_forensic_drawer

SCENARIO_CHOICES = {
    "Normal sample": "Normal operations",
    "Gradual coordinated change": "Jian Wu drift",
    "One-time unusual spike": "Ho spike",
    "Gradual change plus spike": "Combined drift and spike",
}
MODEL_NAMES = {
    "alpha-momentum": "Momentum model",
    "alpha-reversion": "Reversal model",
    "alpha-micro": "Short-horizon model",
}
CUSTOM_CSV_TEMPLATE = (
    "model_id,step,weight_0,weight_1,weight_2,signal,turnover,residual\n"
    "alpha-momentum,100,0.14,-0.07,0.04,0.01,0.18,0.002\n"
    "alpha-reversion,100,0.21,-0.04,0.05,-0.01,0.19,-0.003\n"
    "alpha-micro,100,0.28,-0.01,0.04,0.02,0.17,0.001\n"
)


def _resolve_db_path() -> Path:
    return Path(os.environ.get("CHRONOPROOF_DB", str(ROOT / "data" / "demo.db")))


def get_pipeline() -> ChronoProofPipeline:
    db_path = _resolve_db_path()
    existing: ChronoProofPipeline | None = st.session_state.get("pipe")
    if existing is None or existing.db_path != db_path:
        pipe = ChronoProofPipeline(db_path, k=8, quantile=0.99, detector=get_shared_detector())
        if pipe.ledger.count() == 0:
            pipe.seed_scenario("Normal operations")
        else:
            pipe.load_meta()
            pipe.migrate_legacy_attestations()
            pipe.sync_witness_if_clean()
        st.session_state.pipe = pipe
    return st.session_state.pipe


def short(value: str | None, size: int = 14) -> str:
    if not value:
        return "—"
    return value if len(value) <= size else f"{value[:size]}…"


def display_scenario(value: str) -> str:
    return {
        "normal": "Normal sample",
        "jian_wu": "Gradual parameter change",
        "ho_spike": "One-time unusual spike",
        "ho_tamper": "Edited saved record",
        "silent_rewrite": "Silent local-hash rewrite",
    }.get(value, value.replace("_", " ").capitalize())


def _sync_selected_seq_from_explorer() -> None:
    state = st.session_state.get("crypto_explorer")
    if isinstance(state, dict) and state.get("selected_seq") is not None:
        st.session_state["record_to_check"] = int(state["selected_seq"])


def _handle_pipeline_action() -> None:
    state = st.session_state.get("pipeline_stage")
    if isinstance(state, dict) and state.get("action"):
        raw = str(state["action"]).split(":")[0]
        if raw == "verify_sweep":
            st.session_state["pipeline_toast"] = "Cryptographic chain, witness head, and behaviour ensemble swept."
        elif raw.startswith("focus"):
            target = raw.split("focus", 1)[-1].lstrip(":")
            labels = {
                "records": "Open the Saved records tab below to inspect rows and Merkle paths.",
                "behaviour": "Open the Behaviour checks tab below to inspect drift and attribution charts.",
                "evidence": "Open the Evidence and receipts tab below to verify proofs and receipts.",
            }
            st.session_state["pipeline_toast"] = labels.get(target, "")


def main() -> None:
    st.set_page_config(
        page_title="ChronoProof-Lite | Model integrity command center",
        page_icon=":material/verified_user:",
        layout="wide",
        initial_sidebar_state="expanded",
    )

    pipe = get_pipeline()

    if "dt_seconds" not in st.session_state:
        st.session_state["dt_seconds"] = int(round(pipe.dt_seconds))
    pipe.dt_seconds = float(st.session_state["dt_seconds"])

    with st.sidebar:
        st.header("Demo controls", anchor=False)
        selected_label = st.selectbox(
            "Example to load",
            list(SCENARIO_CHOICES),
            help="Loading an example replaces the current demo records with a fresh synthetic sample.",
        )
        k = st.slider(
            "Snapshots grouped per receipt",
            min_value=4,
            max_value=32,
            value=int(pipe.k),
            step=2,
            help=(
                "This is K in the technical notes. Smaller groups create receipts more often and "
                "leave fewer records waiting for a receipt."
            ),
        )
        quantile = st.slider(
            "Alert sensitivity",
            min_value=0.95,
            max_value=0.995,
            value=float(pipe.quantile),
            step=0.005,
            format="%.3f",
            help=(
                "The threshold is calibrated on a separate clean synthetic stream. "
                "A higher value usually means fewer alerts and may miss weaker changes."
            ),
        )
        if st.button(
            "Load selected sample",
            type="primary",
            icon=":material/refresh:",
            width="stretch",
        ):
            pipe.k = int(k)
            pipe.seed_scenario(SCENARIO_CHOICES[selected_label])
            pipe.set_quantile(float(quantile))
            st.session_state.demo_notice = f"Loaded a fresh sample: {selected_label.lower()}."
            st.rerun()
        st.caption("This button resets the current sample. No network or trading account is used.")

        if pipe.anchors_frozen:
            st.warning(
                "New receipts are paused because the saved history or witness has a mismatch. "
                "Restore a clean sample before changing receipt settings.",
                icon=":material/pause_circle:",
            )

        with st.container(border=True):
            st.markdown("**Real-time stream mode**")
            live_stream = st.toggle(
                "Stream live normal ticks",
                value=False,
                key="live_stream_toggle",
                help="Appends one clean multi-model step every 2 seconds inside an isolated fragment.",
            )
            if live_stream and pipe.anchors_frozen:
                st.caption("Live stream pauses while integrity errors are active.")

    if int(k) != int(pipe.k):
        pipe.set_anchor_interval(int(k))
    pipe.set_quantile(float(quantile))

    overview = pipe.overview()
    audit = overview["audit"]
    witness_audit = overview["witness_audit"]
    attest = overview["attestations"]
    analysis = overview["analysis"]
    exposure = overview["exposure"]
    anchor_audit = overview["anchor_audit"]

    history_all_ok = bool(audit["ok"]) and bool(witness_audit["ok"]) and bool(anchor_audit["ok"]) and attest["fail_count"] == 0
    ambient_status = "danger" if not history_all_ok else ("warn" if analysis["alert"] else "ok")
    ambient_backdrop(status=ambient_status, entries=int(audit["length"]))

    with st.container(horizontal=True, vertical_alignment="center"):
        with st.container(gap=None):
            st.title("ChronoProof-Lite", anchor=False)
            st.caption(
                "Cryptographic snapshot ledger, external witness guard, and adaptive behaviour forensics. "
                "Market streams, OP_RETURN receipts, and Groth16 shapes are local simulations."
            )
        with st.container(horizontal=True, horizontal_alignment="right", width="content", gap="small"):
            st.badge(
                "History verified" if history_all_ok else "Integrity alert",
                icon=":material/verified:" if history_all_ok else ":material/gpp_bad:",
                color="green" if history_all_ok else "red",
            )
            st.badge(
                "Behaviour flag" if analysis["alert"] else "Behaviour quiet",
                icon=":material/troubleshoot:" if analysis["alert"] else ":material/check:",
                color="orange" if analysis["alert"] else "blue",
            )
            st.download_button(
                "Export audit JSON",
                data=json.dumps(pipe.export_audit_report(), indent=2),
                file_name="chronoproof_audit_report.json",
                mime="application/json",
                icon=":material/download:",
                on_click="ignore",
            )

    if "demo_notice" in st.session_state:
        st.success(st.session_state.pop("demo_notice"), icon=":material/check_circle:")
    if st.session_state.get("pipeline_toast"):
        msg = st.session_state.pop("pipeline_toast")
        if msg:
            st.toast(msg, icon=":material/verified:")

    if st.session_state.get("live_stream_toggle") and not pipe.anchors_frozen:
        _render_live_stream_tick(pipe)

    st.markdown("#### Current sample")
    per_step = analysis.get("per_step") or []
    monitor_spark = [round(float(r["monitor"]), 4) for r in per_step[-24:]]
    score_spark = [round(float(r["combined"]), 4) for r in per_step[-24:]]

    cards = st.columns(4)
    cards[0].metric(
        "Saved snapshots",
        audit["length"],
        delta=f"{len(per_step)} time steps",
        delta_color="off",
        chart_data=monitor_spark or None,
        chart_type="area",
        border=True,
        height="stretch",
        help="One row is one saved model snapshot.",
    )
    cards[1].metric(
        "History check",
        "Pass" if (audit["ok"] and witness_audit["ok"]) else "Mismatch",
        delta="Chain + witness OK" if (audit["ok"] and witness_audit["ok"]) else f"{len(audit['tampered_seqs']) or 1} issue(s)",
        delta_color="normal" if (audit["ok"] and witness_audit["ok"]) else "inverse",
        border=True,
        height="stretch",
        help="Checks that saved rows match linked checksums, batch roots, and the external HMAC witness.",
    )
    cards[2].metric(
        "Behaviour check",
        "Review" if analysis["alert"] else "Within reference",
        delta=f"{analysis['anomaly_count']} flagged step(s)",
        delta_color="inverse" if analysis["alert"] else "normal",
        chart_data=score_spark or None,
        chart_type="line",
        border=True,
        height="stretch",
        help="Looks for unusual patterns. A flag is a reason to investigate, not proof of misconduct.",
    )
    cards[3].metric(
        "Saved receipts",
        int(exposure["anchors"]),
        delta=f"{int(exposure['open_entries'])}/{int(exposure['k'])} open",
        delta_color="off",
        border=True,
        height="stretch",
        help="Local simulated receipts for sealed groups of snapshots.",
    )

    if not history_all_ok:
        st.error(overview["narrative"], icon=":material/error:")
    elif analysis["alert"]:
        st.warning(overview["narrative"], icon=":material/troubleshoot:")
    else:
        st.success(overview["narrative"], icon=":material/check_circle:")

    witness_info = witness_audit.get("witness") or {}
    integrity_pulse_stage(
        {
            "entries": int(audit["length"]),
            "sealedEntries": int(exposure["sealed_entries"]),
            "openEntries": int(exposure["open_entries"]),
            "k": int(exposure["k"]),
            "anchors": int(exposure["anchors"]),
            "historyOk": bool(audit["ok"]),
            "witnessOk": bool(witness_audit["ok"]),
            "witnessSeq": int(witness_info.get("last_seq", audit["length"])),
            "anchorAuditOk": bool(anchor_audit["ok"]),
            "attestOkCount": int(attest["ok_count"]),
            "attestTotal": int(attest["checked"]),
            "anomalyAlert": bool(analysis["alert"]),
            "anomalyCount": int(analysis["anomaly_count"]),
            "headShort": short(audit.get("head"), 12),
            "activeScenario": pipe.active_scenario,
        },
        key="pipeline_stage",
        on_action_change=_handle_pipeline_action,
    )

    tabs = st.tabs(
        [
            ":material/explore: Start here",
            ":material/receipt_long: Saved records",
            ":material/science: Try scenarios",
            ":material/monitoring: Behaviour checks",
            ":material/verified: Evidence and receipts",
        ]
    )
    with tabs[0]:
        render_start(pipe, overview, exposure)
    with tabs[1]:
        render_records(pipe, audit, witness_audit)
    with tabs[2]:
        render_scenarios(pipe, overview, selected_label)
    with tabs[3]:
        render_behaviour(pipe, analysis)
    with tabs[4]:
        render_evidence(pipe, exposure, anchor_audit, witness_audit)


@st.fragment(run_every="2s")
def _render_live_stream_tick(pipe: ChronoProofPipeline) -> None:
    if not st.session_state.get("live_stream_toggle") or pipe.anchors_frozen:
        return
    added = pipe.ingest_normal_steps(n_steps=1)
    st.caption(f":green-badge[:material/sensors: Live stream] Appended {added} checkpoints at step {pipe.next_step() - 1}.")


def _presenter_talking_point(overview: dict[str, Any]) -> tuple[str, str]:
    audit_ok = bool(overview["audit"]["ok"])
    witness_ok = bool(overview["witness_audit"]["ok"])
    alert = bool(overview["analysis"]["alert"])
    if not witness_ok:
        return (
            "Act 4 · Witness Guard Caught Rollback",
            "Point out that SQLite row-by-row hashes still verify internally on remaining records, "
            "yet the out-of-band HMAC witness head immediately exposed missing trailing entries.",
        )
    if not audit_ok:
        seqs = ", ".join(map(str, overview["audit"].get("tampered_seqs", []))) or "affected rows"
        return (
            "Act 3 · Cryptographic Tamper Pinpointed",
            f"Record(s) {seqs} fail recomputed SHA-256 chain binding and frozen Merkle leaf verification. "
            "Anchoring automatically froze to prevent sealing corrupted history.",
        )
    if alert:
        return (
            "Act 2 · Honest History, Divergent Behaviour",
            f"History check is PASS ({overview['audit']['length']} records intact), yet the ensemble raised "
            f"{overview['analysis']['anomaly_count']} behaviour flag(s). Proves audit integrity != model safety.",
        )
    return (
        "Act 1 · Clean Baseline Established",
        f"{overview['audit']['length']} snapshots pass SHA-256 chain, witness, and Merkle root checks "
        f"while staying within the reference POT/GPD tail limit.",
    )


def render_start(pipe: ChronoProofPipeline, overview: dict[str, Any], exposure: dict[str, Any]) -> None:
    st.subheader("Live demo presenter & guided workflow", anchor=False)
    st.info(
        "**Keep these checks separate:** the history check asks whether a saved record was changed or truncated. "
        "The behaviour check asks whether model values look unusual. A model can behave differently "
        "while its history remains perfectly intact.",
        icon=":material/compare_arrows:",
    )

    first, second, third = st.columns(3)
    with first:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/fact_check: 1 · Check the record**")
            st.write("Open **Saved records** to inspect individual hashes, Merkle folding steps, and snapshot diffs.")
            st.space("stretch")
            st.badge("History & Merkle layer", color="green")
    with second:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/trending_up: 2 · Change model behaviour**")
            st.write("Inject gradual drift. History stays intact while PELT, CUSUM, and POT/GPD raise a review flag.")
            st.space("stretch")
            st.badge("Statistical watch layer", color="orange")
    with third:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/gpp_maybe: 3 · Test attack vectors**")
            st.write("Test payload edits, silent local-hash rewrites, or tail deletion caught by the HMAC witness.")
            st.space("stretch")
            st.badge("Tamper & witness layer", color="red")

    st.subheader("System architecture & live state", anchor=False)
    audit = overview["audit"]
    witness_audit = overview["witness_audit"]
    witness_info = witness_audit.get("witness") or {}
    analysis = overview["analysis"]

    arch_col, side_col = st.columns([3, 2], vertical_alignment="top")
    with arch_col:
        architecture_flow(
            {
                "entries": int(audit["length"]),
                "k": int(exposure["k"]),
                "anchors": int(exposure["anchors"]),
                "witnessSeq": int(witness_info.get("last_seq", audit["length"])),
                "witnessOk": bool(witness_audit["ok"]),
                "historyOk": bool(audit["ok"]),
                "anomalyAlert": bool(analysis["alert"]),
                "threshold": float(analysis["threshold"]),
                "thresholdMethod": str(analysis["threshold_method"]),
                "headShort": short(audit.get("head"), 12),
            },
            key="architecture_flow",
        )

    with side_col:
        with st.container(border=True):
            act_title, act_body = _presenter_talking_point(overview)
            st.markdown(f"**:material/campaign: {act_title}**")
            st.write(act_body)
            with st.container(horizontal=True, gap="small"):
                if st.button("Step 1: Baseline", key="pres_baseline", width="stretch"):
                    pipe.seed_scenario("Normal operations")
                    st.rerun()
                if st.button("Step 2: Drift", key="pres_drift", width="stretch"):
                    pipe.inject_jian_wu()
                    st.rerun()
            with st.container(horizontal=True, gap="small"):
                if st.button("Step 3: Tamper", key="pres_tamper", width="stretch"):
                    pipe.inject_ho_tamper()
                    st.rerun()
                if st.button("Step 4: Witness", key="pres_witness", width="stretch"):
                    pipe.inject_tail_truncation(count=6)
                    st.rerun()

        with st.container(border=True):
            st.markdown("**Real-world readiness matrix**")
            st.table(
                {
                    "SQLite WAL + triggers": ":green-badge[Hardened]",
                    "Out-of-band HMAC witness": ":green-badge[Hardened]",
                    "Portable bundle verifier": ":green-badge[Hardened]",
                    "ASGI REST API (asgi_app)": ":green-badge[Ready]",
                    "OP_RETURN Bitcoin receipts": ":orange-badge[Simulated]",
                    "Groth16 / Pedersen proofs": ":orange-badge[Simulated]",
                },
                border="horizontal",
                alt="Readiness status of ChronoProof-Lite modules comparing hardened controls against simulated teaching modules",
            )

    with st.expander("Glossary & core cryptographic equations", icon=":material/menu_book:"):
        g1, g2 = st.columns(2)
        with g1:
            st.markdown(
                "- **Snapshot:** a canonical JSON set of model values at one step.\n"
                "- **Hash chain:** links every record checksum to the prior record.\n"
                "- **External witness:** out-of-band HMAC-signed head catching tail deletion.\n"
                "- **Batch receipt:** one 32-byte Merkle root compressing `K` records."
            )
        with g2:
            st.latex(r"\text{entry\_hash}_t = \mathrm{SHA256}\!\left(\text{prev\_hash}_{t-1} \,\|\, \text{'|'} \,\|\, \text{canonical}_t\right)")
            st.latex(r"\text{proof\_steps}(K) = \lceil \log_2 K \rceil \quad \text{vs.} \quad O(K) \text{ naive scan}")


def render_records(pipe: ChronoProofPipeline, audit: dict[str, Any], witness_audit: dict[str, Any]) -> None:
    controls = card_header(
        "Saved model records",
        "Inspect individual snapshots, open the side forensic drawer, or trace the Merkle path.",
    )
    view_mode = controls.segmented_control(
        "Rows",
        ["Recent 36", "All", "Flagged only"],
        default="Recent 36",
        required=True,
        key="records_view_mode",
        label_visibility="collapsed",
    )

    entries = pipe.ledger.fetch_all()
    if not entries:
        st.info("No snapshots have been saved yet.")
        return

    batch_of = {seq: int(batch["batch_id"]) for seq, batch in pipe.ledger.batch_map().items()}
    tampered_set = set(audit.get("tampered_seqs", []))
    all_seqs = [e.seq for e in entries]

    if view_mode == "Recent 36":
        display_entries = entries[-36:]
    elif view_mode == "Flagged only":
        display_entries = [e for e in entries if e.seq in tampered_set]
        if not display_entries:
            display_entries = entries[-12:]
    else:
        display_entries = entries

    rows = []
    for entry in display_entries:
        payload, payload_valid = entry.safe_payload()
        binding = bool(payload_valid and entry.entry_hash == chain_hash(entry.prev_hash, entry.canonical()))
        status_tags = ["Valid"] if (binding and entry.seq not in tampered_set) else ["Tampered"]
        status_tags.append("Sealed" if entry.seq in batch_of else "Open")
        rows.append(
            {
                "Inspect": ":material/policy: View",
                "Record": entry.seq,
                "Time step": int(payload["step"]) if isinstance(payload.get("step"), (int, float)) else None,
                "Model": MODEL_NAMES.get(entry.model_id, entry.model_id),
                "Example": display_scenario(str(payload.get("scenario", "normal"))),
                "Status": status_tags,
                "Receipt group": str(batch_of.get(entry.seq, "Waiting")),
                "Saved values match?": "Yes" if binding else "NO — changed",
                "Previous link": short(entry.prev_hash),
                "Record checksum": short(entry.entry_hash),
            }
        )

    table_df = pd.DataFrame(rows)
    st.dataframe(
        table_df,
        column_config={
            "Inspect": st.column_config.ButtonColumn(
                "Inspect",
                type="tertiary",
                pinned=True,
                key="record_drawer_btn",
                help="Open slide-over forensic inspector",
            ),
            "Record": st.column_config.NumberColumn("Record", format="%d", pinned=True),
            "Status": st.column_config.MultiselectColumn(
                "Status",
                options=["Valid", "Tampered", "Sealed", "Open"],
                color="auto",
            ),
        },
        hide_index=True,
        key="records_dataframe",
        alt=f"Ledger table showing {len(table_df)} snapshots and their hash-chain verification statuses",
    )

    click = st.session_state.get("record_drawer_btn")
    if click is not None and 0 <= click.row < len(table_df):
        clicked_seq = int(table_df.iloc[click.row]["Record"])
        record_forensic_drawer(pipe, clicked_seq)

    st.caption(
        f"Overall history check: {'PASS' if audit['ok'] else 'MISMATCH FOUND'}. "
        "Click any View button to open its full cryptographic side drawer."
    )

    if audit["issues"] or audit["merkle_issues"] or not witness_audit.get("ok", True):
        readable = []
        for issue in audit["issues"]:
            readable.append(
                {
                    "Area": "Record history",
                    "Record": str(issue.get("suspect_seq", issue.get("seq", "—"))),
                    "What was found": str(issue.get("detail", "A record did not match.")),
                }
            )
        for issue in audit["merkle_issues"]:
            readable.append(
                {
                    "Area": "Batch receipt",
                    "Record": str(", ".join(map(str, issue.get("seqs", []))) or issue.get("batch_id", "—")),
                    "What was found": str(issue.get("detail", "A batch did not match.")),
                }
            )
        for issue in witness_audit.get("issues", []):
            readable.append(
                {
                    "Area": "External witness",
                    "Record": str(issue.get("expected_seq", issue.get("batch_id", "—"))),
                    "What was found": str(issue.get("detail", "Witness mismatch.")),
                }
            )
        st.dataframe(
            pd.DataFrame(readable),
            hide_index=True,
            alt="Detailed ledger, Merkle batch, and witness integrity mismatches",
        )

    st.subheader("Check one saved record", anchor=False)
    default_seq = all_seqs[min(4, len(all_seqs) - 1)]
    if st.session_state.get("record_to_check") not in all_seqs:
        st.session_state["record_to_check"] = default_seq

    with st.container(horizontal=True, vertical_alignment="bottom"):
        seq = st.selectbox(
            "Choose a record",
            all_seqs,
            key="record_to_check",
            help="Choose any row or click a block in the visualizer below to trace its checksum and Merkle proof.",
        )
        if st.button("Open forensic side drawer", icon=":material/policy:", key="open_selected_drawer"):
            record_forensic_drawer(pipe, int(seq))

    proof = pipe.ledger.prove(int(seq))
    p1, p2, p3, p4 = st.columns(4)
    p1.metric("Values match saved checksum", "Yes" if proof["binding_ok"] else "No", border=True, height="stretch")
    p2.metric("Previous link intact", "Yes" if proof.get("link_ok") else "No", border=True, height="stretch")
    p3.metric("Included in a sealed group", "Yes" if proof["anchored"] else "Waiting", border=True, height="stretch")
    p4.metric(
        "Group membership check",
        "—" if proof["inclusion_ok"] is None else ("Pass" if proof["inclusion_ok"] else "Mismatch"),
        border=True,
        height="stretch",
    )

    neighborhood = pipe.chain_neighborhood(int(seq), radius=2)
    op_script = op_return_script(proof["merkle_root"]) if proof.get("merkle_root") else None
    crypto_proof_explorer(
        {
            "selectedSeq": int(seq),
            "neighborhood": neighborhood,
            "anchored": bool(proof["anchored"]),
            "batchId": proof.get("batch_id"),
            "bindingOk": bool(proof["binding_ok"]),
            "linkOk": bool(proof.get("link_ok")),
            "inclusionOk": proof["inclusion_ok"],
            "intact": bool(proof["intact"]),
            "leafHash": proof.get("leaf", ""),
            "merkleRoot": proof.get("merkle_root"),
            "opReturnScript": op_script,
            "proofSteps": proof.get("proof", []),
            "detail": proof["detail"],
        },
        key="crypto_explorer",
        on_selected_seq_change=_sync_selected_seq_from_explorer,
    )

    # Balanced side-by-side Live Cryptographic Formulations + Snapshot Comparator
    trace = pipe.merkle_trace(int(seq))
    math_col, diff_col = st.columns(2)
    with math_col.container(border=True, height="stretch"):
        st.markdown("**:material/functions: Live Merkle folding & compression math**")
        st.latex(r"\text{Savings} = \frac{K - \lceil \log_2 K \rceil}{K} \times 100\%")
        m1, m2, m3 = st.columns(3)
        m1.metric("Batch leaves (K)", trace["group_size"], border=True, height="stretch")
        m2.metric("Proof payload", f"{trace['proof_bytes']} B", border=True, height="stretch")
        m3.metric("Space saved", f"{trace['savings_pct']}%", border=True, height="stretch")
        if trace["trace"]:
            st.dataframe(
                pd.DataFrame(trace["trace"])[["level", "side", "operation", "output"]],
                hide_index=True,
                alt=f"Step-by-step SHA-256 folding trace from leaf to Merkle root for record {seq}",
            )
        else:
            st.caption("Snapshot is currently in the open exposure window (not yet sealed into a Merkle batch).")

    with diff_col.container(border=True, height="stretch"):
        st.markdown("**:material/compare: Snapshot comparator & SHA-256 avalanche check**")
        st.latex(r"J(A,B) = \frac{|W_A \cap W_B|}{|W_A \cup W_B|}, \qquad \text{Avalanche} = \frac{d_H(h_A, h_B)}{256}")
        cmp_default_b = all_seqs[min(len(all_seqs) - 1, all_seqs.index(int(seq)) + 1)] if len(all_seqs) > 1 else all_seqs[0]
        if st.session_state.get("cmp_seq_b") not in all_seqs:
            st.session_state["cmp_seq_b"] = cmp_default_b
        seq_b = st.selectbox(
            "Compare selected record against",
            all_seqs,
            key="cmp_seq_b",
        )
        comp = pipe.compare_snapshots(int(seq), int(seq_b))
        c1, c2, c3 = st.columns(3)
        c1.metric("Winnowing overlap", f"{comp['jaccard'] * 100:.1f}%", border=True, height="stretch")
        c2.metric("SHA-256 bit flip", f"{comp['hash_avalanche_pct']}%", border=True, height="stretch")
        c3.metric("Hamming bits", f"{comp['hash_hamming_bits']}/256", border=True, height="stretch")
        delta_df = pd.DataFrame(comp["deltas"]).rename(
            columns={"feature": "Feature", "seq_a": f"Seq {comp['seq_a']}", "seq_b": f"Seq {comp['seq_b']}", "delta": "Delta"}
        )
        st.dataframe(
            delta_df.round(5),
            hide_index=True,
            alt=f"Parameter differences between record {comp['seq_a']} and record {comp['seq_b']}",
        )


def render_scenarios(pipe: ChronoProofPipeline, overview: dict[str, Any], selected_label: str) -> None:
    st.subheader("Try a controlled example", anchor=False)
    st.caption(
        "These buttons trigger deterministic synthetic changes or simulated attacks so you can watch how the "
        "hash chain, Merkle batches, external witness, and behaviour detectors respond."
    )

    row1_left, row1_right = st.columns(2)
    with row1_left:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/trending_up: Gradual parameter drift**")
            st.write(
                "Appends 20 time steps where model weights shift together. "
                "Records are hashed normally, so history passes while behaviour checks flag the ramp."
            )
            st.space("stretch")
            if st.button("Add gradual model drift", type="primary", icon=":material/trending_up:", width="stretch"):
                pipe.inject_jian_wu()
                st.rerun()

    with row1_right:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/edit: Edit a saved record (payload tamper)**")
            st.write(
                "Rewrites one stored snapshot payload in place while leaving its checksum and receipt untouched. "
                "Caught immediately by entry hash, attestation, and forensic checks."
            )
            st.space("stretch")
            if st.button("Edit one saved snapshot", icon=":material/edit:", width="stretch"):
                pipe.inject_ho_tamper()
                st.rerun()

    row2_left, row2_right = st.columns(2)
    with row2_left:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/link_off: Silent local-hash rewrite**")
            st.write(
                "Rewrites a payload AND recomputes its own entry checksum without rebuilding downstream links "
                "or sealed Merkle leaves. Caught by downstream link mismatch and frozen leaves."
            )
            st.space("stretch")
            if st.button("Simulate silent hash rewrite", icon=":material/link_off:", width="stretch"):
                pipe.inject_silent_rewrite()
                st.rerun()

    with row2_right:
        with st.container(border=True, height="stretch"):
            st.markdown("**:material/delete_sweep: Unanchored tail deletion**")
            st.write(
                "Deletes the trailing rows directly from SQLite bypassing triggers. "
                "Local chain checks miss deleted tail entries, but the out-of-band HMAC witness catches the rollback."
            )
            st.space("stretch")
            if st.button("Simulate tail deletion", icon=":material/delete_sweep:", width="stretch"):
                pipe.inject_tail_truncation(count=6)
                st.rerun()

    with st.container(horizontal=True, vertical_alignment="center"):
        if st.button("Restore a clean normal sample", icon=":material/restart_alt:"):
            pipe.seed_scenario("Normal operations")
            st.session_state.demo_notice = "Restored a clean normal sample."
            st.rerun()
        if st.button("Append 5 normal steps", icon=":material/add_circle:"):
            added = pipe.ingest_normal_steps(n_steps=5)
            st.session_state.demo_notice = f"Appended {added} clean snapshots."
            st.rerun()

    c1, c2, c3 = st.columns(3)
    c1.metric("Saved history", "Pass" if overview["audit"]["ok"] else "Mismatch", border=True, height="stretch")
    c2.metric("External witness", "Verified" if overview["witness_audit"]["ok"] else "Rollback alert", border=True, height="stretch")
    c3.metric(
        "Behaviour review",
        "Flag raised" if overview["analysis"]["alert"] else "No flag raised",
        border=True,
        height="stretch",
    )

    up_col, preview_col = st.columns([3, 2])
    with up_col.container(border=True, height="stretch"):
        st.markdown("**:material/upload_file: Ingest real-world CSV / JSON telemetry**")
        st.write(
            "Upload your own CSV or JSON checkpoint stream with `model_id`, `weight_0`, `weight_1`, "
            "`weight_2`, `signal`, `turnover`, and `residual`."
        )
        uploaded = st.file_uploader(
            "Upload telemetry CSV or JSON",
            type=["csv", "json"],
            key="custom_telemetry_upload",
        )
        if uploaded is not None:
            if st.button("Ingest uploaded checkpoints", type="primary", icon=":material/publish:"):
                try:
                    if uploaded.name.lower().endswith(".json"):
                        raw = json.loads(uploaded.getvalue().decode("utf-8"))
                        df = pd.DataFrame(raw)
                    else:
                        df = pd.read_csv(uploaded)
                    summary = pipe.ingest_custom_dataframe(df, source_label="custom_upload")
                    st.session_state.demo_notice = (
                        f"Ingested {summary['ingested']} custom checkpoint(s) into the hash chain."
                    )
                    st.rerun()
                except Exception as exc:
                    st.error(f"Could not ingest uploaded file: {exc}", icon=":material/error:")
    with preview_col.container(border=True, height="stretch"):
        st.markdown("**:material/schema: Required telemetry schema**")
        st.caption(f"Current sidebar choice: **{selected_label}**")
        st.code(CUSTOM_CSV_TEMPLATE.strip(), language="csv")
        st.download_button(
            "Download sample CSV template",
            data=CUSTOM_CSV_TEMPLATE,
            file_name="chronoproof_sample_telemetry.csv",
            mime="text/csv",
            icon=":material/download:",
            width="stretch",
            on_click="ignore",
        )

    with st.expander("Why the examples use these case-study labels", icon=":material/info:"):
        st.markdown(
            "- **Gradual drift** is inspired by allegations in the SEC's Jian Wu complaint about unauthorized changes to model behaviour.\n"
            "- **Saved-record editing** is an integrity demonstration. The separate Ho case concerns alleged trade-secret/source-code theft; this button does **not** reproduce source-code exfiltration.\n"
            "These labels describe inspiration for classroom scenarios, not a finding about a real person."
        )


def render_behaviour(pipe: ChronoProofPipeline, analysis: dict[str, Any]) -> None:
    st.subheader("Did model behaviour change?", anchor=False)
    st.caption(
        "Interactive Apache ECharts telemetry comparing checkpoints against a clean synthetic reference. "
        "Drag the bottom zoom sliders or hover for exact step metrics."
    )
    if not analysis["per_step"]:
        st.info("No snapshots are available to analyse yet.")
        return

    steps = pd.DataFrame(analysis["per_step"])
    long_rows = analysis.get("long_rows") or []

    k1, k2, k3, k4 = st.columns(4)
    k1.metric(
        "Steps above POT limit",
        analysis["anomaly_count"],
        border=True,
        height="stretch",
        help="Adaptive tail limit estimated from rare scores on a separate clean calibration sample.",
    )
    k2.metric(
        "PELT regime splits",
        len(analysis.get("pelt_points", [])),
        border=True,
        height="stretch",
    )
    k3.metric(
        "CUSUM alarms",
        len(analysis.get("cusum_points", [])),
        border=True,
        height="stretch",
    )
    k4.metric(
        "Peak CUSUM statistic",
        f"{analysis.get('max_cusum', 0.0):.2f}",
        delta=f"Limit {analysis['cusum_threshold']:.1f}",
        delta_color="off",
        border=True,
        height="stretch",
    )

    if long_rows:
        weights = pd.DataFrame(long_rows)
        with st.container(border=True):
            controls = card_header(
                "Per-model parameter trajectories",
                "Inspect individual model channels so opposing drifts cannot cancel out in cross-model averages.",
            )
            selected_feature = controls.segmented_control(
                "Feature",
                ["weight_0", "weight_1", "signal", "residual"],
                default="weight_0",
                required=True,
                key="trajectory_feature",
                label_visibility="collapsed",
            )
            st.echarts_chart(
                ui_charts.model_trajectories_spec(weights, MODEL_NAMES, feature=selected_feature),
                height=300,
                key="trajectories_chart",
                alt=f"Time series of {selected_feature} across the three models",
            )

    c_left, c_right = st.columns(2)
    with c_left.container(border=True, height="stretch"):
        st.markdown("**Watch signal & Page CUSUM path**")
        st.caption("Red dashed lines indicate PELT regime shifts; orange lines indicate CUSUM crossings.")
        st.echarts_chart(
            ui_charts.watch_and_cusum_spec(
                steps,
                analysis.get("pelt_points", []),
                analysis.get("cusum_points", []),
                analysis["cusum_threshold"],
            ),
            height=300,
            key="watch_cusum_chart",
            alt="Combined watch signal and Page CUSUM accumulation path with change-point markers",
        )
    with c_right.container(border=True, height="stretch"):
        st.markdown("**Combined unusualness score**")
        st.caption(
            f"POT/GPD tail cutoff ({analysis['threshold']:.3f}, method: {analysis['threshold_method']})."
        )
        st.echarts_chart(
            ui_charts.anomaly_score_spec(steps, analysis["threshold"]),
            height=300,
            key="anomaly_score_chart",
            alt="Combined Isolation Forest and autoencoder unusualness rank compared to the POT threshold",
        )

    attr_col, model_col = st.columns([3, 2])
    with attr_col.container(border=True, height="stretch"):
        st.markdown("**Explainable feature attribution**")
        st.caption("Absolute z-score deviation against clean calibration reference.")
        attribution = analysis.get("feature_attribution") or []
        if attribution:
            st.echarts_chart(
                ui_charts.feature_attribution_spec(attribution),
                height=260,
                key="attribution_chart",
                alt="Bar chart ranking model telemetry features by standardized z-score deviation",
            )
    with model_col.container(border=True, height="stretch"):
        st.markdown("**Per-model divergence summary**")
        per_model = analysis.get("per_model_summary") or []
        if per_model:
            pm_df = pd.DataFrame(per_model)
            pm_df["Model"] = pm_df["model_id"].map(MODEL_NAMES).fillna(pm_df["model_id"])
            st.dataframe(
                pm_df[["Model", "anomaly_steps", "peak_score", "peak_abs_z"]].rename(
                    columns={
                        "anomaly_steps": "Flagged steps",
                        "peak_score": "Peak rank",
                        "peak_abs_z": "Peak |z|",
                    }
                ),
                column_config={
                    "Peak rank": st.column_config.ProgressColumn(
                        "Peak rank",
                        min_value=0.0,
                        max_value=1.0,
                        format="%.2f",
                    ),
                    "Peak |z|": st.column_config.NumberColumn("Peak |z|", format="%.2f"),
                },
                hide_index=True,
                alt="Per-model anomaly counts, peak ensemble scores, and peak standardized deviations",
            )

    # Live Statistical Formulations & Calibration Breakdown
    pot = analysis.get("pot_details") or {}
    f_left, f_right = st.columns(2)
    with f_left.container(border=True, height="stretch"):
        st.markdown("**:material/functions: Page CUSUM & ensemble rank equations**")
        st.latex(r"z_t = \frac{m_t - \mu_{\text{ref}}}{\sigma_{\text{ref}}}, \qquad S_t^+ = \max\!\left(0,\, S_{t-1}^+ + z_t - a\right)")
        st.latex(r"R_t = \frac{1}{2}\left(\hat{F}_{\text{IF}}(s_t^{\text{IF}}) + \hat{F}_{\text{AE}}(s_t^{\text{AE}})\right)")
        st.table(
            {
                "Reference median baseline (μ)": f"{analysis.get('monitor_baseline', 0.0):.5f}",
                "Reference scale (σ)": f"{analysis.get('monitor_sigma', 0.0):.5f}",
                "CUSUM allowance (a) / limit (h)": f"{analysis.get('cusum_allowance', 0.5):.2f} / {analysis['cusum_threshold']:.2f}",
                "Observed peak CUSUM (max S_t)": f"{analysis.get('max_cusum', 0.0):.2f}",
            },
            border="horizontal",
            alt="Live CUSUM baseline, scale, allowance, limit, and peak statistic",
        )
    with f_right.container(border=True, height="stretch"):
        st.markdown("**:material/analytics: POT / Generalized Pareto tail cutoff**")
        st.latex(r"\hat{q}_p = u + \frac{\hat{\sigma}}{\hat{\xi}}\left[\left(\frac{N_u / N_{\text{ref}}}{1 - p}\right)^{\hat{\xi}} - 1\right]")
        xi_str = f"{pot['shape_xi']:.4f}" if pot.get("shape_xi") is not None else "fallback"
        sig_str = f"{pot['scale_sigma']:.4f}" if pot.get("scale_sigma") is not None else "fallback"
        st.table(
            {
                "Sensitivity quantile (p)": f"{pot.get('quantile', 0.99):.3f}",
                "Exceedance floor (u)": f"{pot.get('floor_u', 0.0):.4f} (N_u = {pot.get('n_excesses', 0)}/{pot.get('n_reference', 0)})",
                "Fitted GPD (ξ̂, σ̂)": f"ξ̂ = {xi_str},  σ̂ = {sig_str}",
                "Active threshold (q̂_p)": f"{pot.get('threshold', analysis['threshold']):.4f} ({pot.get('method', 'pot-gpd')})",
            },
            border="horizontal",
            alt="Live POT Generalized Pareto tail threshold parameters",
        )

    with st.expander("Analyst incident disposition log", icon=":material/assignment_turned_in:"):
        with st.form("disposition_form", border=False):
            f1, f2, f3 = st.columns([1, 1, 2])
            analyst = f1.text_input("Analyst", value="Lead Reviewer")
            status = f2.selectbox(
                "Disposition",
                ["Investigating", "Confirmed Drift", "Tamper Escalated", "False Positive"],
            )
            note = f3.text_input("Findings / escalation note", placeholder="e.g., Coordinated ramp verified in step 36+")
            if st.form_submit_button("Record disposition", type="primary", icon=":material/save:"):
                pipe.record_disposition(
                    analyst=analyst,
                    scope=f"{pipe.active_scenario} ({analysis['anomaly_count']} flagged)",
                    status=status,
                    note=note,
                )
                st.toast("Disposition logged to SQLite audit table.", icon=":material/check_circle:")
                st.rerun()

        dispositions = pipe.fetch_dispositions()
        if dispositions:
            st.dataframe(
                pd.DataFrame(dispositions)[["created_ts", "analyst", "status", "scope", "note"]],
                hide_index=True,
                alt="Recorded analyst triage dispositions linked to ledger heads",
            )


def render_evidence(
    pipe: ChronoProofPipeline,
    exposure: dict[str, Any],
    anchor_audit: dict[str, Any],
    witness_audit: dict[str, Any],
) -> None:
    st.subheader("Evidence, witness guard, and simulated receipts", anchor=False)
    st.warning(
        "**Important privacy limit:** the Groth16-shaped proof shown here is simulated, not a real zero-knowledge proof. "
        "The local database stores raw snapshots and opening salts together. Do not put proprietary or personal data into it.",
        icon=":material/visibility:",
    )

    if witness_audit["ok"]:
        st.success(witness_audit["detail"], icon=":material/verified_user:")
    else:
        st.error(witness_audit["detail"], icon=":material/gpp_bad:")

    entries = pipe.ledger.fetch_all()
    if not entries:
        st.info("No saved snapshots are available yet.")
        return

    all_seqs = [e.seq for e in entries]
    if st.session_state.get("attest_seq") not in all_seqs:
        st.session_state["attest_seq"] = all_seqs[min(4, len(all_seqs) - 1)]

    seq = st.selectbox(
        "Choose a snapshot to inspect",
        all_seqs,
        key="attest_seq",
    )
    report = pipe.inspect_attestation(int(seq))
    if report["ok"]:
        st.success("This snapshot matches its saved demo evidence.", icon=":material/check_circle:")
    else:
        st.error("This snapshot no longer matches its saved demo evidence. Check the history audit.", icon=":material/error:")

    proof = report.get("proof") or {}
    public = proof.get("public") or {}

    fingerprint_resonance_view(
        {
            "seq": int(seq),
            "ok": bool(report["ok"]),
            "commitment": str(report.get("commitment") or ""),
            "fingerprints": report.get("fingerprint") or [],
            "hidden": report.get("hidden") or ["raw model weights", "winnowing preimage", "blinding salt"],
            "attested": report.get("attested") or ["payload commitment", "entry hash", "Merkle root"],
            "jaccard": float(report.get("fingerprint_jaccard", 0.0)),
        },
        key="fingerprint_view",
    )

    evidence_rows = [
        {"Evidence item": "Snapshot commitment", "Meaning": "Salted SHA-256 commitment", "Value": short(report.get("commitment"), 24)},
        {"Evidence item": "Record checksum", "Meaning": "Linked SHA-256 entry hash", "Value": short(public.get("entry_hash"), 24)},
        {"Evidence item": "Batch receipt root", "Meaning": "32-byte Merkle root or UNANCHORED", "Value": short(public.get("merkle_root"), 24)},
        {"Evidence item": "Proof implementation", "Meaning": "Educational simulator; no pairing math", "Value": "SIMULATED"},
        {"Evidence item": "Evidence check", "Meaning": "Does the stored record still match?", "Value": "PASS" if report["ok"] else "MISMATCH"},
    ]
    st.dataframe(
        pd.DataFrame(evidence_rows),
        hide_index=True,
        alt=f"Attestation evidence summary for snapshot {seq}",
    )

    with st.expander("Technical proof details & portable bundle export", icon=":material/code:"):
        st.write(
            f"Proof format: {proof.get('protocol', '—')} · simulated: {proof.get('simulated', False)} · "
            f"Public batch root: {public.get('merkle_root', '—')}"
        )
        points = proof.get("proof") or {}
        st.code(
            "\n".join(f"{name}: {value}" for name, value in points.items()) or "No proof points available",
            language="text",
        )
        bundle = pipe.export_record_bundle(int(seq))
        st.download_button(
            "Download portable record verification bundle (.json)",
            data=json.dumps(bundle, indent=2),
            file_name=f"chronoproof_record_{seq}_bundle.json",
            mime="application/json",
            icon=":material/download:",
            on_click="ignore",
        )
        st.caption(report.get("production_note", ""))

    st.subheader("Receipt timing, formulations & cost economics", anchor=False)
    st.write(
        f"**{int(exposure['open_entries'])} snapshots** are waiting in the open window "
        f"(about {exposure['current_exposure_seconds']:.0f} s current exposure). "
        f"With {int(exposure['k'])} snapshots per receipt, worst-case wait is "
        f"{exposure['worst_case_exposure_seconds']:.0f} s."
    )
    if not anchor_audit["ok"]:
        st.error("A saved receipt does not match its batch. See the receipt audit details below.")
    else:
        st.success(f"All {anchor_audit['receipts_checked']} local receipt(s) match their stored batch roots.")

    receipts = pipe.anchors.fetch_all()
    if receipts:
        receipt_view = pd.DataFrame(receipts)[
            ["id", "batch_id", "block_height", "k_interval", "payload_bytes", "assumed_fee_sats"]
        ].rename(
            columns={
                "id": "Receipt",
                "batch_id": "Snapshot group",
                "block_height": "Demo block number",
                "k_interval": "Snapshots per group",
                "payload_bytes": "Root size (bytes)",
                "assumed_fee_sats": "Illustrative fee (satoshis)",
            }
        )
        st.dataframe(
            receipt_view,
            hide_index=True,
            alt=f"Table of {len(receipt_view)} simulated local OP_RETURN receipts",
        )
        with st.expander("Show raw simulated receipt fields & anchor manifest export", icon=":material/receipt:"):
            raw_view = pd.DataFrame(receipts)[["merkle_root", "op_return_script", "tx_hash", "created_ts"]]
            st.dataframe(
                raw_view,
                hide_index=True,
                alt="Raw Merkle roots, OP_RETURN scripts, and simulated transaction IDs",
            )
            st.download_button(
                "Export OpenTimestamps / RFC-3161 root manifest",
                data=json.dumps(pipe.anchors.export_manifest(), indent=2),
                file_name="chronoproof_anchor_manifest.json",
                mime="application/json",
                icon=":material/download:",
                on_click="ignore",
            )
    else:
        st.info("No group has reached the selected receipt size yet. Add more snapshots or choose a smaller group size.")

    controls = st.columns(3)
    dt = controls[0].number_input(
        "Assumed seconds between snapshots",
        min_value=1,
        max_value=3600,
        key="dt_seconds",
        help="A scenario assumption used to turn snapshot counts into seconds; it is not measured from a live feed.",
    )
    feerate = controls[1].slider(
        "Illustrative network fee per data size",
        min_value=1,
        max_value=80,
        value=15,
        help="The demo assumes a fixed-size transaction and this fee rate.",
    )
    btc = controls[2].number_input(
        "Illustrative bitcoin price in USD",
        min_value=1000,
        max_value=500000,
        value=60000,
        help="A manual example value only. The app does not fetch a live market price.",
    )
    pipe.dt_seconds = float(dt)
    table = pd.DataFrame(pipe.tradeoff(feerate_sat_vb=float(feerate), btc_usd=float(btc)))

    # Live Economics Formulas + Table
    active_row = table[table["k"] == int(pipe.k)].iloc[0] if not table[table["k"] == int(pipe.k)].empty else table.iloc[0]
    eq_col, tbl_col = st.columns([2, 3])
    with eq_col.container(border=True, height="stretch"):
        st.markdown("**:material/calculate: Live anchoring formulas**")
        st.latex(r"A(N,K) = \left\lceil \frac{N}{K} \right\rceil, \qquad W_{\max} = K \cdot \Delta t")
        st.latex(r"\text{Fee}_{\text{USD}} = \frac{A(N,K) \cdot v \cdot f}{10^8} \cdot P_{\text{BTC}}")
        st.table(
            {
                "Current N / K / Δt": f"{int(exposure['entries'])} / {int(pipe.k)} / {int(dt)}s",
                "Assumed tx size (v) × rate (f)": f"{ASSUMED_ANCHOR_VBYTES} vB × {int(feerate)} sat/vB",
                "Projected receipts A(N,K)": f"{int(active_row['anchors'])}",
                "Max / Mean exposure wait": f"{active_row['worst_case_exposure_seconds']:.0f}s / {active_row['mean_exposure_seconds']:.0f}s",
                "Illustrative total cost": f"{int(active_row['illustrative_fee_sats']):,} sats (\\${active_row['illustrative_fee_usd']:.2f})",
            },
            border="horizontal",
            alt="Live anchoring exposure and cost calculation summary for current parameters",
        )

    with tbl_col.container(border=True, height="stretch"):
        st.markdown("**Tradeoff schedule across K**")
        friendly = table.rename(
            columns={
                "k": "Snapshots per group",
                "anchors": "Estimated receipts",
                "worst_case_exposure_seconds": "Worst-case wait (seconds)",
                "mean_exposure_seconds": "Average wait (seconds)",
                "illustrative_fee_sats": "Estimated total fee (satoshis)",
                "illustrative_fee_usd": "Estimated total fee (USD)",
            }
        )[
            [
                "Snapshots per group",
                "Estimated receipts",
                "Worst-case wait (seconds)",
                "Average wait (seconds)",
                "Estimated total fee (satoshis)",
                "Estimated total fee (USD)",
            ]
        ]
        st.dataframe(
            friendly.round(3),
            hide_index=True,
            alt="Comparison table of receipt interval K against exposure wait time and illustrative anchoring fee",
        )

    chart_left, chart_right = st.columns(2)
    with chart_left.container(border=True, height="stretch"):
        st.markdown("**Exposure window vs K**")
        st.echarts_chart(
            ui_charts.tradeoff_exposure_spec(table),
            height=250,
            key="tradeoff_exposure_chart",
            alt="Worst-case and average exposure wait time rising with snapshot group size K",
        )
    with chart_right.container(border=True, height="stretch"):
        st.markdown("**Illustrative fee vs K**")
        st.echarts_chart(
            ui_charts.tradeoff_fee_spec(table),
            height=250,
            key="tradeoff_fee_chart",
            alt="Illustrative total fee in USD decreasing as snapshot group size K grows",
        )

    st.subheader("Independent offline bundle verifier", anchor=False)
    with st.container(border=True):
        st.caption(
            "Verify any exported record bundle independently of the local SQLite database."
        )
        uploaded_bundle = st.file_uploader(
            "Upload portable verification bundle (.json)",
            type=["json"],
            key="offline_bundle_upload",
        )
        if uploaded_bundle is not None:
            try:
                parsed = json.loads(uploaded_bundle.getvalue().decode("utf-8"))
                verdict = verify_portable_bundle(parsed)
                if verdict["ok"]:
                    st.success(
                        f"Bundle verified independently for Seq #{verdict['seq']} ({verdict['model_id']}).",
                        icon=":material/verified:",
                    )
                else:
                    st.error(
                        "Independent bundle verification failed: " + "; ".join(verdict["errors"]),
                        icon=":material/gpp_bad:",
                    )
                st.json(verdict)
            except Exception as exc:
                st.error(f"Invalid JSON bundle: {exc}", icon=":material/error:")

    if anchor_audit["issues"]:
        with st.expander("Show receipt audit details"):
            st.dataframe(
                pd.DataFrame(anchor_audit["issues"]),
                hide_index=True,
                alt="Receipt audit mismatches",
            )


main()
