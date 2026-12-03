import gsap from "gsap";
import {
  Activity,
  Anchor,
  Cpu,
  Fingerprint,
  GitCommitHorizontal,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { FC, useEffect, useRef, useState } from "react";

export type ArchitectureFlowData = {
  entries: number;
  k: number;
  anchors: number;
  witnessSeq: number;
  witnessOk: boolean;
  historyOk: boolean;
  anomalyAlert: boolean;
  threshold: number;
  thresholdMethod: string;
  headShort: string;
};

type Props = {
  payload: ArchitectureFlowData;
};

const ArchitectureFlow: FC<Props> = ({ payload }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string>("chain");

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReduced) return;
      gsap.fromTo(
        ".cp-arch-node",
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.045, ease: "power2.out" },
      );
      gsap.to(".cp-arch-orb", {
        x: "100%",
        duration: 1.9,
        repeat: -1,
        ease: "none",
        stagger: 0.35,
      });
    }, rootRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReduced) return;
      gsap.fromTo(
        ".cp-arch-inspector",
        { y: 6, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [selectedId, prefersReduced]);

  const nodes = [
    {
      id: "telemetry",
      track: "Integrity",
      title: "1. Model Telemetry",
      stat: `${payload.entries} rows`,
      status: "ok",
      icon: <Cpu size={15} />,
      formula: "canonical_body = sort_keys({seq, ts, model_id, kind, payload_json})",
      explanation:
        "Deterministic JSON serialization removes whitespace and key-order ambiguity before hashing.",
      prod: "Production upgrade: sign telemetry payloads at model-runner egress via HSM/KMS key IDs.",
    },
    {
      id: "chain",
      track: "Integrity",
      title: "2. SHA-256 Hash Chain",
      stat: payload.historyOk ? `Head ${payload.headShort}` : "Chain mismatch",
      status: payload.historyOk ? "ok" : "danger",
      icon: <GitCommitHorizontal size={15} />,
      formula: "h_t = SHA256(h_{t-1} || '|' || canonical_body_t),  h_0 = '0'*64",
      explanation:
        "Each snapshot checksum commits to every preceding snapshot; editing one byte breaks downstream links.",
      prod: "Hardened: SQLite WAL + append-only triggers + sequence-gap & JSON corruption checks.",
    },
    {
      id: "witness",
      track: "Integrity",
      title: "3. HMAC Witness",
      stat: payload.witnessOk ? `Seq #${payload.witnessSeq}` : "Rollback alert",
      status: payload.witnessOk ? "ok" : "danger",
      icon: <ShieldCheck size={15} />,
      formula: "sig = HMAC-SHA256(K_witness, {epoch, last_seq, last_hash, root})",
      explanation:
        "Out-of-band signed high-water mark stored outside SQLite tables to catch unanchored tail deletions.",
      prod: "Production upgrade: replicate signed heads to WORM / S3 Object Lock or external TSA.",
    },
    {
      id: "merkle",
      track: "Integrity",
      title: `4. Merkle Batch (K=${payload.k})`,
      stat: `${payload.anchors} sealed`,
      status: "ok",
      icon: <Layers size={15} />,
      formula: "leaf = H(0x00 || h_i),  node = H(0x01 || L || R),  depth = ceil(log2 K)",
      explanation:
        "Domain-separated binary tree compresses K records into one 32-byte root with O(log K) inclusion proofs.",
      prod: "Compression active: reduces per-record verification payload logarithmically.",
    },
    {
      id: "anchor",
      track: "Anchor",
      title: "5. OP_RETURN Receipt",
      stat: `${payload.anchors} local`,
      status: "info",
      icon: <Anchor size={15} />,
      formula: "script = 0x6a || 0x20 || merkle_root_32B   (Exposure = K * delta_t)",
      explanation:
        "Deterministic local simulation of a 34-byte Bitcoin OP_RETURN output plus RFC-3161 manifest export.",
      prod: "Prototype boundary: local simulator; submit exported 32-byte root to live Bitcoin / TSA.",
    },
    {
      id: "detector",
      track: "Behaviour",
      title: "6. Anomaly Ensemble",
      stat: payload.anomalyAlert ? "Flag raised" : `Limit ${payload.threshold.toFixed(3)}`,
      status: payload.anomalyAlert ? "warn" : "ok",
      icon: <Activity size={15} />,
      formula: "R_t = 0.5*(F_IF(s_t) + F_AE(s_t)) > q_POT(p),  S_t = max(0, S_{t-1} + z_t - 0.5)",
      explanation:
        "Combines Isolation Forest, MLP autoencoder, PELT regime splits, Page CUSUM, and POT/GPD tail calibration.",
      prod: "Per-model breakdown prevents opposing drifts from canceling in cross-model averages.",
    },
    {
      id: "attest",
      track: "Evidence",
      title: "7. Winnowing + Commit",
      stat: "SHA256 + Sim ZK",
      status: "info",
      icon: <Fingerprint size={15} />,
      formula: "C = SHA256('v2' || salt_256b || payload),  J(A,B) = |A ∩ B| / |A ∪ B|",
      explanation:
        "Rolling 5-gram winnowing fingerprints paired with salted commitments and Groth16-shaped structure checks.",
      prod: "Prototype boundary: educational simulator; production requires real Pedersen + audited ZK circuits.",
    },
  ];

  const active = nodes.find((n) => n.id === selectedId) ?? nodes[1];

  return (
    <div ref={rootRef} className="cp-root">
      <section className="cp-card" aria-label="Interactive data and verification architecture">
        <div className="cp-header-row">
          <div className="cp-title-group">
            <div>
              <h3 className="cp-title">Interactive data &amp; verification flow</h3>
              <p className="cp-subtitle">
                Click any architectural stage to inspect its live state, mathematical formula, and deployment status.
              </p>
            </div>
          </div>
          <span className="cp-pill cp-pill-info">{active.track.toUpperCase()} LAYER</span>
        </div>

        <div className="cp-arch-grid">
          {nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              className="cp-arch-node"
              data-selected={node.id === active.id}
              data-status={node.status}
              onClick={() => setSelectedId(node.id)}
              aria-label={`Inspect ${node.title}`}
            >
              <div className="cp-arch-top">
                <span className="cp-node-icon">{node.icon}</span>
                <span className="cp-arch-stat cp-mono">{node.stat}</span>
              </div>
              <div className="cp-arch-title">{node.title}</div>
              <div className="cp-arch-flow-line" aria-hidden="true">
                <span className="cp-arch-orb" />
              </div>
            </button>
          ))}
        </div>

        <div className="cp-arch-inspector" aria-live="polite">
          <div className="cp-arch-inspector-head">
            <strong>{active.title}</strong>
            <span className="cp-pill cp-pill-ok">{active.stat}</span>
          </div>
          <div className="cp-arch-formula cp-mono">{active.formula}</div>
          <p className="cp-arch-desc">{active.explanation}</p>
          <p className="cp-arch-prod">{active.prod}</p>
        </div>
      </section>
    </div>
  );
};

export default ArchitectureFlow;
