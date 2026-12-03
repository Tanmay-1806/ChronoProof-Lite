# ChronoProof-Lite: professor and deployment guide

**Purpose:** explain what the running demo does, how to operate it, what its calculations mean, what it does not prove, and how an organization could plan a production version.

**Current scope:** offline educational prototype. There is no market feed, broker connection, Bitcoin transaction, real zero-knowledge proof, production key service, or legal certification in this repository.

## 1. The problem in one minute

A trading firm has two different integrity questions:

1. **Was a stored model snapshot or its history changed after it was recorded?**
2. **Did a model's behaviour move in a suspicious direction, even though every change was recorded correctly?**

A normal database answers neither question strongly if a privileged operator can change both the data and its logs. ChronoProof-Lite joins linked record checksums, batch roots, a local receipt simulation, model-behaviour signals, and checkpoint commitments into one classroom workflow.

The central distinction is:

> **A valid history does not mean the model behaved safely. An unusual model score does not prove someone tampered with it.**

## 2. Run and reset

```bash
cd /Users/tanmay/Desktop/ChronoProof-Lite
source .venv/bin/activate
streamlit run app.py
```

Open the local URL printed by Streamlit. For a clean presentation, select **Normal sample** in the sidebar and click **Load selected sample**. This replaces the local demo records with a fresh synthetic example. Nothing is sent outside the computer.

To check the software before the presentation:

```bash
pytest -q
```

The app stores its normal demonstration database in `data/demo.db`. On startup, old-format supplemental attestations are refreshed only if the saved record chain and local receipts both verify; the snapshot rows are preserved. The automated UI test uses a separate temporary database.

## 3. Live demo: click-by-click

### Step A — Establish the baseline

On the first screen, explain the four summary cards:

- **Saved snapshots:** number of model records in the local ledger. The normal sample has 60 time steps and 3 model records per step, for 180 rows.
- **History check:** whether the current record bytes agree with the stored checksum chain and batch roots.
- **Behaviour check:** whether any detector found a point or change pattern above its configured threshold. “Review” is an investigation cue, not an accusation.
- **Saved receipts:** number of simulated local receipts for completed groups.

Go to **Saved records**, select a record, and show:

- **Values match saved checksum:** recompute the entry hash from its stored fields.
- **Included in a sealed group:** whether its sequence is included in a completed group of `K` entries.
- **Group membership check:** recompute the short Merkle path from the selected entry to that group's stored root.

If the entry is in the open partial group, it can have a valid local checksum while waiting for a group receipt.

### Step B — Show recorded but suspicious change

Go to **Try scenarios** and click **Add gradual model drift**.

The pipeline appends 20 additional time steps across 3 models (60 entries). Several values move together. It computes valid hashes and attestations for those new rows. The history can remain intact while the behaviour chart flags a shift.

Say:

> “The change is in the record, so this is not a broken-history event. The behaviour checks notice that the new values have moved from the synthetic reference pattern.”

### Step C — Show an edited saved record

Click **Edit one saved snapshot**.

The app changes a stored row but leaves its old checksum, batch leaf, and attestation commitment. The history audit should show a mismatch, the selected record's saved-value check should fail, and its attestation should no longer open.

Say:

> “This is an intentionally privileged database edit. The demo shows whether a change is detectable after the fact; it does not prevent a database owner from disabling the demo's SQLite guards.”

Important: the button is **not** a source-code exfiltration simulation. It only edits a checkpoint row.

### Step D — Reset and inspect receipts

Click **Restore a clean normal sample**. Open **Evidence and receipts**. Show the 32-byte root receipt and the wait/cost chart. Make clear that receipt IDs and block numbers are deterministic local examples, not Bitcoin records.

For an optional final example, select **One-time unusual spike** from the sidebar and click **Load selected sample**. That is a generated one-step metric spike. The separate edit button creates the broken-history example.

## 4. Glossary in plain language

| Term | Meaning here |
|---|---|
| Model snapshot / checkpoint | A saved set of example model values at one generated time step. |
| Hash / checksum | A short result calculated from record contents. Changing the contents changes the result with overwhelming probability. It does not encrypt the contents. |
| Hash chain | Each row's checksum includes the previous row's checksum, so a lone change can break the downstream links. |
| Merkle tree / batch root | A way to combine many row checksums into one group fingerprint. |
| Inclusion proof | A small list of sibling hashes showing that one row belongs to a particular group root. It uses logarithmically many hashes as the group grows. |
| Anchor / receipt | A record of the batch root intended to be kept somewhere independent. Here it is only stored locally and simulated. |
| Drift / change point | A change in the distribution or level of a model stream over time. |
| CUSUM | A cumulative-sum check that adds small shifts over time. |
| PELT | A segmentation method that searches for boundaries between regimes. The library `ruptures` supplies this method; CUSUM is implemented directly in this project. |
| Isolation Forest | A model that scores observations which are easier to separate from the reference observations. |
| Reconstruction error | Difference between the input checkpoint and the output of a small model trained to reconstruct reference checkpoints. |
| POT/GPD tail limit | A high alert level estimated from the upper tail of reference scores; it falls back to an empirical quantile when a tail fit is unstable or too small. |
| Winnowing | Selects a repeatable minimum rolling hash from overlapping short text fragments. Useful for similarity screening; not proof of authorship. |
| Commitment | A fingerprint of a message combined with a secret opening salt. It should bind to one message while making guesses harder until the salt is revealed. |
| Zero-knowledge proof (ZK proof) | A real cryptographic proof that establishes a defined statement without disclosing its private witness. The proof in this app is a shape-only simulator. |
| Atoms and Alphas | Case-study shorthand: code/deployment building blocks and predictive signals or model components. This codebase stores checkpoint fields; it does not fingerprint a production repository or deployment artifact. |

## 5. What each implementation layer does

### Layer 1 — Record history and batch roots

A record has sequence, timestamp, model identifier, event kind, and canonical JSON payload. JSON keys are sorted and separators are compact so the same record has one stable representation.

The entry checksum is:

```text
entry_hash = SHA256(previous_hash || "|" || canonical_record)
```

The first record uses a 64-character zero string as the previous value. SQLite triggers block ordinary updates and deletes. The deliberate attack hook temporarily removes the update guard so the demo can edit a row and then reinstates it.

A batch leaf is `SHA256(0x00 || entry_hash_bytes)`. An internal node is `SHA256(0x01 || left || right)`. Different prefixes separate leaves from internal nodes. When a level has an odd number of nodes, the final node is paired with itself. An inclusion proof needs about `ceil(log2(K))` sibling hashes for a group of `K` leaves.

A full audit recomputes the local chain and each stored batch root. It reports hash mismatches, broken links, missing rows, malformed ranges, overlapping groups, rewritten leaves, and root mismatches. Additional local receipt checks compare a receipt's root/script/identifier with its batch.

**Trust boundary:** SQLite triggers stop routine application mistakes; they are not an immutable storage system. An administrator who can write the database file can disable triggers and alter tables. An unanchored final suffix can also be deleted without an independent last-seen head. Production needs separate permissions and an independently controlled witness.

### Layer 2 — Model behaviour

The detector starts with a generated clean reference of 160 time steps across 3 synthetic models. It scales six numeric features and fits:

- Isolation Forest with 120 trees;
- a small one-hidden-layer MLP reconstruction model;
- PELT using an RBF cost with a demonstration penalty of 12 and minimum segment length 8;
- a two-sided Page CUSUM whose reference baseline is the normal monitor series and whose alarm level is derived from the maximum clean reference path, with a floor of 8.

For each aggregated time step, it calculates an Isolation Forest anomaly score and reconstruction error. The implementation converts each detector's raw score to its empirical percentile rank among the clean reference scores, then averages those two ranks:

```text
combined_score = (isolation_forest_reference_rank + reconstruction_error_reference_rank) / 2
```

The alert threshold uses a requested quantile, normally 0.99. The POT/GPD method estimates the tail beyond a reference threshold; for small/degenerate data it uses an empirical quantile. Raising the selected quantile generally reduces alerts while also reducing sensitivity.

**Limits:** the training and calibration streams are generated, not empirical market data; PELT penalty and the CUSUM policy are prototype settings; the MLP's fit is not a validated production autoencoder; aggregation averages models together; and an anomaly score cannot identify a person, motive, or cause. A clean generated sample can still produce rare scores above the threshold. Do not present “no alert” as proof of safety.

The Isolation Forest and MLP are fit on one generated normal stream. Their tail threshold is calibrated on a second independently seeded normal stream to avoid measuring the cutoff on the same rows used to fit the models. This is sounder demo practice, but it is not a substitute for held-out historical regimes, labeled attack data, or independent statistical validation.

### Layer 3 — Fingerprints, commitments, and proof simulation

The fingerprint uses 5-byte rolling k-grams, a polynomial rolling hash modulo 1,000,000,007, and a window of 4 hashes. The minimum per window becomes a selected fingerprint. These compact values support simple overlap comparisons but can collide and can leak similarity information.

The commitment is a salted SHA-256 teaching construction with a fresh 32-byte random opening salt. It is not a Pedersen group commitment. The salt and raw payload remain in the local SQLite attestation database so the demo can reopen and check the record. Keep confidential inputs out of the app.

The proof fields are generated deterministically from public JSON. The “verifier” recomputes those fields; it does not perform elliptic-curve pairings, prove a circuit relation, or provide zero knowledge. A production Groth16 system needs a specified circuit, audited proving and verification keys, a real curve implementation, secure witness handling, and a key ceremony. Per-event proving may be expensive; production can batch checkpoints and evaluate recursive/folding systems such as Nova, Halo2, or PLONK after security review.

## 6. Inputs, outputs, and calculations

### Sidebar controls

- **Example to load:** chooses one of four deterministic generated scenarios. Loading replaces all current demo rows.
- **Snapshots grouped per receipt:** `K`, constrained in the UI to 4–32, step 2. Smaller `K` means more frequent roots and less pending data.
- **Alert sensitivity:** quantile from 0.950 to 0.995. It changes the adaptive upper-tail cutoff. Higher quantile usually means fewer alerts, not better detection in every case.
- **Assumed seconds between snapshots:** default 60, used only for exposure arithmetic. It is not sampled from a live feed.
- **Illustrative fee rate:** default 15 satoshis per virtual byte, user-adjustable. No node or exchange is queried.
- **Illustrative Bitcoin price:** default USD 60,000, user-adjustable. No price API is queried.

### Generated scenarios

| Scenario | Time steps | Entries | Pattern |
|---|---:|---:|---|
| Normal sample | 60 | 180 | Small deterministic oscillations and seeded noise. |
| Gradual coordinated change | 72 | 216 | Drift begins at step 36; the scenario selector adds a coordinated ramp across model values. |
| One-time unusual spike | 64 | 192 | Step 40 adds a large residual, turnover, and signal change for each model. |
| Gradual change plus spike | 80 | 240 | Drift starts at step 28 and spike at step 58. |

The attack button **Add gradual model drift** appends 20 new steps (60 rows) beginning at the next step. **Edit one saved snapshot** changes a previously sealed payload and leaves its earlier hash and receipt untouched.

### Receipt and exposure math

Let `N` be the total number of rows, `K` the group size, `Δt` the assumed seconds between rows, `v` the assumed transaction size (180 virtual bytes), `f` the fee rate in sat/vB, and `P` the manual BTC/USD example price.

The display estimates:

```text
estimated_receipts = ceil(N / K)                    # assumes final partial group is later sealed
worst_case_wait_seconds = K * Δt
average_wait_seconds = (K / 2) * Δt                 # uniform arrival approximation
estimated_fee_sats = estimated_receipts * v * f
estimated_fee_USD = estimated_fee_sats / 100,000,000 * P
```

The live pipeline seals complete groups only and leaves the partial group open. For the normal sample (`N=180`, `K=8`), there are 22 completed groups and 4 open rows; the cost comparison estimates 23 receipts because it assumes a final close. At `Δt=60`, it displays 480 seconds as the worst-case group window and 240 seconds as the current count-based approximation for 4 open rows. These are scenario calculations, not measured event ages or confirmations.

The transaction size and fee inputs are deliberately rough. Real cost depends on transaction construction, network conditions, wallet policy, relay/miner fee market, anchor service, and confirmation target. The app's local receipt ID and block number are placeholders.

## 7. Why this approach, and what traditional controls still do better

| Existing control | What it does well | What this prototype adds or does not replace |
|---|---|---|
| Git/code review/CI | Source versioning, approvals, diffs, tests, deployment history. | This prototype focuses on checkpoint rows and runtime behaviour. It does not yet fingerprint a repository tree or deployment artifact. Keep Git and CI. |
| Database audit logs | Query and operator history when configured and protected. | A hash link makes local row rewrites easier to detect; it does not make the database immutable. Keep DB permissions and external logs. |
| Signed artifacts | Connect a software build to a signing identity if signing keys and build provenance are controlled. | ChronoProof currently has no user identity signature, build attestation, or key lifecycle. Add signing rather than relying on anonymous hashes. |
| WORM/object-lock storage | Strong retention controls and administrator separation. | Better foundation for production append-only evidence. It can complement a chain and external root witness. |
| SIEM/monitoring | Central alerting, access monitoring, operational incident workflows. | The detector provides a teaching behavior signal only. Integrate production alerts into SIEM and case-management workflows. |
| Independent timestamp/root service | Can witness a digest outside the application/database trust boundary. | A local “Bitcoin” row is not independent. Production can consider a trusted timestamp service or public anchor after metadata/privacy/legal review. |

The best production design is defense in depth: least privilege, signed model artifacts, approval workflow, immutable/versioned storage, external root witness, independent telemetry, drift review, and tested recovery. This prototype is a teaching join between those ideas, not a replacement for them.

## 8. How close is this to real time?

The UI feels interactive because the datasets are small and all work is local. It is **not a real-time trading simulator**:

- there is no market-data or order API;
- generated timestamps describe artificial minute-like steps and are not live wall-clock arrivals;
- normal loading creates 180 rows; drift appends 60 rows; behavior analysis scores the available history after a button interaction;
- the model reference is trained once when the pipeline is created;
- anchoring is triggered by completing `K` records, not a wall-clock timer or block confirmation;
- the interface never places, blocks, or changes a trade.

A single local timing sample in the current environment measured approximately 0.11 s for detector initialization, 0.53 s to load 180 rows, 0.11 s for a normal overview, 0.32 s to append 60 drift rows, 0.18 s to analyze drift, and 0.001 s for the database edit. These are prototype measurements from one run, not reproducible performance claims or deployment SLAs. A production readiness test must measure p50/p95/p99 at expected event rates and under concurrent load.

## 9. Business use cases

1. **Quant firm model release control:** bind each approved model version and parameter snapshot to a deployment ID; alert if runtime values diverge from the approved release. External receipts can help show which root was witnessed when.
2. **Investment adviser / broker control evidence:** connect model version changes, approvals, parameters, orders, and trades to records maintained under the firm's actual regulatory obligations. This app does not currently capture orders or trades.
3. **Bank credit or fraud model governance:** record model and threshold changes and flag coordinated shifts across versions. Keep personal data out of public anchors and set retention/access policies.
4. **Insurance pricing model release:** compare deployed model artifacts and parameter snapshots with approved actuarial versions; alerts route to model risk owners.
5. **Industrial or medical AI change control:** preserve approved model/runtime versions and investigate a shift in outputs after a software or calibration change. Sector safety/privacy duties remain separate.

The business value is strongest when a precise chain of custody and independent verification matter. It is weaker when ordinary version control and internal logs already meet the risk, or when inputs are not trustworthy and the system cannot authenticate who supplied them.

## 10. Security review: current risks and future mitigations

### Current prototype risks

- The user who owns the local SQLite file can drop its triggers, rewrite all rows, or replace the whole database. A lone payload edit is detected; coordinated replacement can evade local-only evidence.
- The unanchored tail is not independently witnessed. Removing the last open rows may leave no cryptographic trace in a locally rewritten DB.
- Batches, anchors, and attestation bundles share the same SQLite trust boundary. Their local audits detect many mismatches but do not prevent a privileged coordinated rewrite.
- The UI attack hook is intentionally privileged and temporarily drops an entry trigger.
- The demo stores raw snapshots, fingerprints, proof metadata, and opening salts together. A real zero-knowledge proof and a secret manager are absent.
- The small rolling fingerprint is for similarity only; a short rolling hash is not an identity or secrecy mechanism.
- A valid chain proves consistency with stored hashes, not that the original checkpoint was truthful, approved, tied to a particular person, or complete.
- A CUSUM/PELT/ML alert is subject to false positives, false negatives, concept drift, data poisoning, and adversarial evasion.

### Production deployment sequence

**Phase 0 — Scope and governance**

- Decide jurisdictions, regulated role (broker, adviser, vendor, internal technology), records to capture, data classifications, retention periods, and legal-hold process.
- Define threat actors and trust boundaries: model author, deployment service, database admin, cloud admin, reviewer, external timestamp provider.
- Complete privacy, trade-secret, employment-monitoring, vendor, and records-retention reviews before ingesting real information.

**Phase 1 — Shadow-mode capture**

- Add read-only ingestion of signed model artifacts, configuration, deployment identity, approvals, runtime parameter versions, and source-control commit IDs.
- Do not block or change trades. Run in shadow mode against replay and paper-trading data.
- Validate schema, clocks, missing rows, idempotency, duplicate delivery, partial writes, failover, and who can correct a record.

**Phase 2 — Independent evidence plane**

- Replace local SQLite with a transactional, authenticated service and an append-only or retention-locked evidence store. Separate read, write, admin, and auditor permissions.
- Sign records with service keys held in an HSM/KMS; record key ID, rotation, revocation, signer identity, and verified deployment provenance.
- Publish batch roots to a genuinely independent witness (for example, a trusted timestamp service or reviewed public anchor) and retain signed receipts outside the primary database. Anchor cadence must be an explicit risk/cost policy.
- Monitor root continuity and alert on a missing/late root. Maintain independent backups, restore tests, legal holds, and incident export procedures.
- Avoid putting source code, payloads, employee identifiers, customer data, or low-entropy unsalted hashes on public networks. Review timing and linkability metadata too.

**Phase 3 — Real privacy and detector validation**

- Replace the salted-hash demonstration with a reviewed Pedersen commitment or another protocol with documented binding/hiding properties and managed randomness.
- Specify the statement the proof must establish. Implement and independently audit actual circuits/verification keys; benchmark proving and verification. Use batching/folding only after proof soundness and circuit semantics are reviewed.
- Fingerprint source/build artifacts in a controlled repository and verify provenance; do not rely on winnowing alone to establish copying or authorship.
- Calibrate alert models per model family and regime using historical/replay data, labels, controlled red-team changes, and independent statistical review. Measure recall, precision, false alert rate, detection delay, and sensitivity to coordinated/adversarial changes.
- Version detector/reference data and thresholds; log every alert, analyst disposition, override, and model update.

**Phase 4 — Controlled pilot**

- Start with a small model set in paper/shadow mode. Establish p95 write/verify and alert latency, availability, recovery point/time objectives, false-alert budget, and maximum anchor delay.
- Require independent code/security review, penetration tests, privacy assessment, key ceremony, disaster recovery exercise, and compliance sign-off.
- Introduce policy enforcement only later, with approvals, safe fallback, rollback, and human escalation. ChronoProof itself currently has no kill switch or safe trading control.

## 11. Legal and evidentiary position

This section is a deployment map, **not legal advice**. Obtain qualified counsel for the firm's location, product role, client contracts, and data types. The cases inspire scenarios; they do not establish that this prototype meets a legal obligation.

### United States case-study framing

- The U.S. Department of Justice indictment in **United States v. Cheuk Fung Richard Ho**, No. 1:25-cr-00003, alleges theft/attempted theft of trade secrets involving source code at a quantitative trading firm. An indictment is an accusation, not a conviction. The current dashboard's “edit a saved snapshot” button does not model the alleged source-code copying. Read the [official DOJ indictment](https://www.justice.gov/d9/2025-01/u.s._v._ho_indictment.pdf).
- The SEC filed **SEC v. Jian Wu**, No. 1:25-cv-07573, on September 11, 2025; its complaint alleges unauthorized model changes that made models behave like others and affected client trading. The Department of Justice also announced criminal charges the same day. The complaint and indictment are allegations; check the live court docket before describing later procedural status. See the [SEC litigation release](https://www.sec.gov/enforcement-litigation/litigation-releases/lr-26398), the [SEC complaint](https://www.sec.gov/files/litigation/briefs/2025/comp26398.pdf), and the [DOJ indictment](https://www.justice.gov/usao-sdny/media/1413936/dl).
- U.S. trade-secret claims may involve the Defend Trade Secrets Act, including a civil action under [18 U.S.C. § 1836](https://uscode.house.gov/us/usc/119-118/t18/s1836/) and the statutory definition in § 1839. The existence of a hash log does not establish trade-secret status, ownership, reasonable secrecy measures, access, use, intent, or damages.
- For securities-related allegations, the SEC complaint cites securities antifraud provisions, including Exchange Act Section 10(b) and Rule 10b-5. The legal analysis depends on facts and regulated roles; ChronoProof is not a compliance determination.
- Evidence still needs authentication and context. [Federal Rule of Evidence 901](https://www.uscourts.gov/forms-rules/current-rules-practice-procedure/federal-rules-evidence) asks for evidence sufficient to support a finding that an item is what its proponent claims. A local hash is one technical fact; witnesses, system design, trustworthy clocking, access records, completeness, preservation, and expert explanation may still matter.

### India considerations for a deployment based in India

- The [Bharatiya Sakshya Adhiniyam, 2023](https://www.indiacode.nic.in/indiacode/bitstream/123456789/20063/1/aa202347.pdf) governs electronic-record evidence; Sections 61–63 address electronic records and Section 63 includes conditions and a certificate schedule. A checksum can help show whether bytes changed; it does not by itself satisfy every evidentiary requirement.
- The [Digital Personal Data Protection Act, 2023](https://www.indiacode.nic.in/indiacode/handle/123456789/22037?view_type=browse) and the [Digital Personal Data Protection Rules, 2025](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025) have staged commencement. As of 3 December 2026, the one-year provisions (including Rule 4) have reached their stated commencement date of 13 November 2026; the bulk of operational rules and core processing provisions are scheduled for 13 May 2027. Confirm the exact provision, later amendments, processing purpose, and deployment date with counsel. Employee access logs may contain personal data even if model weights do not. See the [official commencement notifications and timeline](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025).
- SEBI's [February 4, 2025 circular on safer participation in retail algorithmic trading](https://www.sebi.gov.in/legal/circulars/feb-2025/safer-participation-of-retail-investors-in-algorithmic-trading_91614.html) and subsequent implementation timelines apply to specific stock-broker/retail-algo contexts. The SEBI circular states that the framework becomes applicable for all stock brokers from April 1, 2026. A tool provider or internal model-risk system should not assume either that it is automatically in scope or automatically exempt; have counsel and the relevant exchange assess the actual role and current standards. ChronoProof does not capture all broker obligations, orders, trades, approvals, or audit records.

### Practical conclusion

A future deployment could become a useful integrity control and an evidence-generation aid. This version is **not deployment-ready evidence**, does not guarantee admissibility or compliance, and should not be represented to a court, regulator, client, or employee as a production ZK or blockchain system. Legal readiness requires system controls, authenticated identities, documented operating procedures, preservation, independent timestamps, and jurisdiction-specific review in addition to cryptographic hashes.

## 12. Test evidence and what remains unproven

The automated suite covers hash-chain edits, ordinary SQL update/delete guards, Merkle inclusion checks, malformed/overlapping batch controls, local receipt mismatches, synthetic drift/spike detection, commitment openings, simulated-proof tampering, old-format attestation migration, and Streamlit sample/attack/reset flows. At the time of this revision, `pytest -q` passes 16 tests.

This does not prove that no defects exist. It does not include property-based fuzzing, concurrency/chaos tests, a real blockchain, a production ZK circuit, a cryptographic audit, legal validation, live financial data, or independently labeled detector benchmarks. “Zero loopholes” is not a testable promise; the deployment plan is designed to reduce and continuously assess residual risk.
