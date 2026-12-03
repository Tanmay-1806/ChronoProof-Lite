"""Reusable card headers and slide-over forensic drawers for ChronoProof-Lite."""

from __future__ import annotations

import json
from typing import TYPE_CHECKING

import pandas as pd
import streamlit as st

from src.pipeline import ChronoProofPipeline

if TYPE_CHECKING:
    from streamlit.delta_generator import DeltaGenerator


def card_header(title: str, caption: str | None = None, *, badge: str | None = None) -> DeltaGenerator:
    """Render a clean card header row and return a right-aligned slot for controls."""
    with st.container(horizontal=True, vertical_alignment="center", gap="small"):
        with st.container(gap=None):
            st.markdown(f"**{title}** {badge}" if badge else f"**{title}**")
            if caption:
                st.caption(caption)
        controls = st.container(
            horizontal=True,
            horizontal_alignment="right",
            vertical_alignment="center",
            width="content",
        )
    return controls


@st.dialog("Record forensic inspector", position="right", width=560, icon=":material/policy:")
def record_forensic_drawer(pipe: ChronoProofPipeline, seq: int) -> None:
    """Slide-over drawer showing full cryptographic checks and portable bundle download."""
    entry = pipe.ledger.fetch_one(int(seq))
    if entry is None:
        st.error(f"Record {seq} no longer exists in the ledger.", icon=":material/error:")
        return
    proof = pipe.ledger.prove(int(seq))
    att = pipe.inspect_attestation(int(seq))
    payload, payload_valid = entry.safe_payload()

    st.markdown(f"**Snapshot #{entry.seq} · {entry.model_id}**")
    with st.container(horizontal=True, gap="small"):
        if proof["intact"] and att.get("ok"):
            st.badge("Cryptographically intact", icon=":material/verified:", color="green")
        else:
            st.badge("Integrity mismatch", icon=":material/gpp_bad:", color="red")
        if proof["anchored"]:
            st.badge(f"Batch #{proof['batch_id']}", icon=":material/inventory_2:", color="blue")
        else:
            st.badge("Open window", icon=":material/hourglass_top:", color="orange")
        st.badge(f"Step {payload.get('step', '—')}", icon=":material/schedule:", color="gray")

    c1, c2, c3 = st.columns(3)
    c1.metric("Payload hash", "Pass" if proof["binding_ok"] else "Mismatch", border=True, height="stretch")
    c2.metric("Chain link", "Pass" if proof.get("link_ok") else "Broken", border=True, height="stretch")
    c3.metric(
        "Merkle inclusion",
        "—" if proof["inclusion_ok"] is None else ("Pass" if proof["inclusion_ok"] else "Mismatch"),
        border=True,
        height="stretch",
    )

    st.caption(proof["detail"])

    st.markdown("**Hash-chain binding**")
    st.table(
        {
            "Timestamp": entry.ts,
            "Stored prev_hash": entry.prev_hash,
            "Stored entry_hash": entry.entry_hash,
            "Recomputed entry_hash": proof.get("expected_entry_hash", "—"),
            "Attestation opening": "Pass" if att.get("opening_ok") else "Mismatch",
        },
        border="horizontal",
        alt=f"Hash chain binding details for record {entry.seq}",
    )

    st.markdown("**Canonical payload**")
    if payload_valid:
        st.json(payload)
    else:
        st.error("Stored payload JSON is malformed.")
        st.code(entry.payload_json, language="text")

    if proof["proof"]:
        st.markdown(f"**Merkle inclusion path ({proof['proof_steps']} sibling steps)**")
        st.dataframe(
            pd.DataFrame(proof["proof"]),
            hide_index=True,
            alt=f"Merkle inclusion proof siblings for record {entry.seq}",
        )

    bundle = pipe.export_record_bundle(int(seq))
    st.download_button(
        "Download portable verification bundle",
        data=json.dumps(bundle, indent=2),
        file_name=f"chronoproof_record_{entry.seq}_bundle.json",
        mime="application/json",
        icon=":material/download:",
        type="primary",
        width="stretch",
        key=f"drawer_dl_{entry.seq}",
    )
