# ChronoProof-Lite

An interactive, deployment-hardened prototype for recording trading-model checkpoints into an append-only hash chain, detecting out-of-band tail truncation with an external HMAC witness, batching Merkle roots into simulated `OP_RETURN` receipts, and flagging unusual model behaviour.

> **Prototype boundary:** simulated scenarios use synthetic data, simulated Bitcoin receipts are local-only (`simulated = 1`), and the Groth16-shaped proof is a structural simulator rather than a real zero-knowledge pairing proof.

## Start the app

From the project folder:

```bash
python3 -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
streamlit run app.py
```

Or run the production-ready ASGI entrypoint (with REST endpoints and security headers middleware):

```bash
streamlit run asgi_app.py
```

### Optional ASGI API endpoints (`asgi_app.py`)

- `GET /api/v1/health` — liveness, entry count, and batch interval `K`
- `GET /api/v1/overview` — full JSON compliance audit report
- `GET /api/v1/proof/{seq}` — portable verification bundle for sequence `seq`
- `POST /api/v1/checkpoints` — ingest custom telemetry JSON checkpoints (`CHRONOPROOF_API_TOKEN` enables bearer auth)

Run the test suite:

```bash
pytest -q
```

## Architecture & capabilities

1. **Append-only hash chain (`src/ledger.py`):** SQLite WAL-mode ledger with `BEFORE UPDATE`/`DELETE` triggers, sequence-gap detection, corrupt-JSON/hex resilience, and `O(log K)` SHA-256 Merkle inclusion proofs.
2. **External HMAC witness (`src/witness.py`):** stores an out-of-band HMAC-SHA256-signed high-water mark (`data/.witness/`) outside SQLite tables to catch unanchored tail truncation and database rollback.
3. **Receipts & anchor manifest (`src/anchor.py`):** seals groups of `K` entries into 32-byte `OP_RETURN PUSH32` receipts (`6a20<root>`) and exports OpenTimestamps / RFC-3161-ready root manifests.
4. **Behaviour forensics (`src/detector.py`):** reference-calibrated Isolation Forest, MLP reconstruction error, PELT (`ruptures`), two-sided Page CUSUM, POT/GPD tail cutoff, explainable feature attribution (`|z|` breakdown), and per-model divergence metrics.
5. **Portable offline verifier (`src/verifier.py`) & attestations (`src/attestation.py`):** Winnowing k-gram fingerprints, salted SHA-256 commitments, Groth16-shaped simulator, and self-contained `.json` record bundles verifiable offline without database access.
6. **Immersive UI (`app.py`, `ui/`, `chronoproof-ui/`):** dual light/dark theme, Apache ECharts 6.1 visualizations (`st.echarts_chart`), slide-over forensic drawers (`@st.dialog`), isolated real-time streaming (`@st.fragment`), custom CSV/JSON ingestion, analyst disposition log, and packaged **React + TypeScript + GSAP** Custom Components v2 (`chronoproof_ui`).

## Reset and demo workflow

1. **Baseline:** Open the dashboard (`data/demo.db` seeds a normal sample on first start). Watch the animated 5-stage telemetry pipeline and KPI sparklines.
2. **Saved records:** Click **View** on any row to open its slide-over forensic inspector, or click blocks in the React+GSAP **Hash-Chain & Merkle Explorer** and trigger **Animate proof path**.
3. **Try scenarios:**
   - **Add gradual model drift:** appends 20 honestly hashed steps; history passes while behaviour checks flag the ramp.
   - **Edit one saved snapshot / Simulate silent hash rewrite:** breaks payload checksums, links, or frozen Merkle leaves.
   - **Simulate tail deletion:** drops trailing rows directly in SQLite; caught by the external HMAC witness guard.
   - **Custom upload:** upload CSV or JSON checkpoints directly into the ledger.
   - **Restore a clean normal sample:** resets the ledger and advances the witness epoch cleanly.
4. **Evidence and receipts:** inspect Winnowing k-gram spectra, download portable verification bundles or audit reports, verify bundles offline, and explore `K` exposure/fee tradeoffs.

## Detailed guide & honest limitations

See [Professor's guide](PROFESSOR_GUIDE.md) for the glossary, formulas, legal/regulatory framing, and staged production deployment plan.

- SQLite triggers deter accidental writes; a privileged host administrator still controls the local filesystem, which is why the out-of-band witness (and, in production, remote WORM/HSM/TSA custody) is required.
- Simulated `OP_RETURN` receipts and Groth16-shaped proofs are educational stand-ins; do not deploy them as real blockchain anchoring or zero-knowledge confidentiality boundaries.
- Anomaly flags are statistical review prompts, not proof of intent or misconduct.
