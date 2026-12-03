"""Production ASGI wrapper for ChronoProof-Lite using Streamlit 1.68 st.App.

Run with:
    streamlit run asgi_app.py
or:
    uvicorn asgi_app:app --host 0.0.0.0 --port 8501

Exposes:
- Full Streamlit UI at /
- Security headers middleware across HTTP responses
- REST API endpoints at /api/v1/* for health, audit, proof lookup, and telemetry ingestion
"""

from __future__ import annotations

import hmac
import math
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import pandas as pd
import streamlit as st
from starlette.middleware import Middleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import Route

from src.detector import FEATURE_COLS
from src.pipeline import ChronoProofPipeline

ROOT = Path(__file__).resolve().parent


def _resolve_db_path() -> Path:
    return Path(os.environ.get("CHRONOPROOF_DB", str(ROOT / "data" / "demo.db")))


def _open_pipeline() -> ChronoProofPipeline:
    from src.runtime_cache import get_shared_detector

    pipe = ChronoProofPipeline(_resolve_db_path(), detector=get_shared_detector())
    if pipe.ledger.count() > 0:
        pipe.load_meta()
        pipe.sync_witness_if_clean()
    return pipe


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach standard browser hardening headers to HTTP responses."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response


def _check_api_auth(request: Request) -> JSONResponse | None:
    expected = os.environ.get("CHRONOPROOF_API_TOKEN", "").strip()
    if not expected:
        return None
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.removeprefix("Bearer ").strip() if auth_header.startswith("Bearer ") else ""
    if not token or not hmac.compare_digest(token, expected):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    return None


async def api_health(request: Request) -> JSONResponse:
    del request
    pipe = _open_pipeline()
    return JSONResponse(
        {
            "status": "ok",
            "service": "chronoproof-lite",
            "entries": pipe.ledger.count(),
            "k": pipe.k,
        }
    )


async def api_overview(request: Request) -> JSONResponse:
    del request
    pipe = _open_pipeline()
    report = pipe.export_audit_report()
    return JSONResponse(report)


async def api_proof(request: Request) -> JSONResponse:
    raw_seq = request.path_params.get("seq", "")
    try:
        seq = int(raw_seq)
    except (TypeError, ValueError):
        return JSONResponse({"error": "seq must be an integer"}, status_code=400)
    pipe = _open_pipeline()
    try:
        bundle = pipe.export_record_bundle(seq)
    except KeyError:
        return JSONResponse({"error": f"record {seq} not found"}, status_code=404)
    return JSONResponse(bundle)


async def api_ingest_checkpoints(request: Request) -> JSONResponse:
    auth_error = _check_api_auth(request)
    if auth_error is not None:
        return auth_error
    try:
        body: Any = await request.json()
    except Exception:
        return JSONResponse({"error": "request body must be valid JSON"}, status_code=400)

    items = body.get("checkpoints") if isinstance(body, dict) and "checkpoints" in body else body
    if isinstance(items, dict):
        items = [items]
    if not isinstance(items, list) or not items:
        return JSONResponse({"error": "provide a checkpoint object or non-empty list"}, status_code=400)
    if len(items) > 500:
        return JSONResponse({"error": "maximum 500 checkpoints per request"}, status_code=413)

    for idx, item in enumerate(items):
        if not isinstance(item, dict):
            return JSONResponse({"error": f"item {idx} must be an object"}, status_code=400)
        if not str(item.get("model_id", "")).strip():
            return JSONResponse({"error": f"item {idx} missing non-empty model_id"}, status_code=400)
        for col in FEATURE_COLS:
            val = item.get(col)
            try:
                num = float(val)
            except (TypeError, ValueError):
                return JSONResponse({"error": f"item {idx} has invalid {col}"}, status_code=400)
            if not math.isfinite(num):
                return JSONResponse({"error": f"item {idx} has non-finite {col}"}, status_code=400)

    pipe = _open_pipeline()
    if pipe.anchors_frozen or not pipe.ledger.audit()["ok"]:
        return JSONResponse(
            {"error": "ledger integrity audit is currently failing; resolve before ingesting"},
            status_code=409,
        )
    summary = pipe.ingest_custom_dataframe(pd.DataFrame(items), source_label="api_ingest")
    return JSONResponse({"status": "ingested", **summary}, status_code=201)


@asynccontextmanager
async def lifespan(app_instance: Any):
    del app_instance
    from src.runtime_cache import get_shared_detector

    get_shared_detector()
    yield {"ready": True}


app = st.App(
    str(ROOT / "app.py"),
    routes=[
        Route("/api/v1/health", api_health, methods=["GET"]),
        Route("/api/v1/overview", api_overview, methods=["GET"]),
        Route("/api/v1/proof/{seq}", api_proof, methods=["GET"]),
        Route("/api/v1/checkpoints", api_ingest_checkpoints, methods=["POST"]),
    ],
    middleware=[Middleware(SecurityHeadersMiddleware)],
    lifespan=lifespan,
)

if __name__ == "__main__":
    app.run()
