"""React + GSAP interactive cryptographic components for ChronoProof-Lite."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import streamlit as st

_COMPONENT = st.components.v2.component(
    "chronoproof-ui.chronoproof_ui",
    js="index-*.js",
    css="index-*.css",
    html='<div class="react-root"></div>',
)


def _noop() -> None:
    pass


def ambient_backdrop(
    *,
    status: str = "ok",
    entries: int = 0,
    key: str = "ambient_backdrop",
):
    """Mount the 60fps ambient animated cryptographic constellation canvas behind the app."""
    return _COMPONENT(
        key=key,
        data={"mode": "ambient_backdrop", "payload": {"status": status, "entries": int(entries)}},
        width="stretch",
    )


def architecture_flow(
    payload: dict[str, Any],
    *,
    key: str = "architecture_flow",
):
    """Render the interactive GSAP-animated data & verification architecture flow."""
    return _COMPONENT(
        key=key,
        data={"mode": "architecture_flow", "payload": payload},
        width="stretch",
    )


def integrity_pulse_stage(
    payload: dict[str, Any],
    *,
    key: str = "pipeline_stage",
    on_action_change: Callable[[], None] | None = None,
):
    """Render the interactive GSAP-animated 5-stage pipeline status banner."""
    return _COMPONENT(
        key=key,
        data={"mode": "pipeline_stage", "payload": payload},
        on_action_change=on_action_change or _noop,
        width="stretch",
    )


def crypto_proof_explorer(
    payload: dict[str, Any],
    *,
    key: str = "crypto_explorer",
    on_selected_seq_change: Callable[[], None] | None = None,
):
    """Render the interactive GSAP-animated hash-chain and Merkle proof explorer."""
    return _COMPONENT(
        key=key,
        data={"mode": "crypto_explorer", "payload": payload},
        default={"selected_seq": None},
        on_selected_seq_change=on_selected_seq_change or _noop,
        width="stretch",
    )


def fingerprint_resonance_view(
    payload: dict[str, Any],
    *,
    key: str = "fingerprint_view",
):
    """Render the GSAP-animated winnowing k-gram spectrum and privacy boundary."""
    return _COMPONENT(
        key=key,
        data={"mode": "fingerprint_view", "payload": payload},
        width="stretch",
    )
