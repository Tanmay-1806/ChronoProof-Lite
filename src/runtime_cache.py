"""Shared Streamlit runtime-cached resources used by both UI and ASGI routes."""

from __future__ import annotations

import streamlit as st

from .detector import AnomalyDetector


@st.cache_resource(show_spinner="Initializing reference anomaly detector...")
def get_shared_detector() -> AnomalyDetector:
    """Fit the clean reference ensemble once per server process."""
    return AnomalyDetector()
