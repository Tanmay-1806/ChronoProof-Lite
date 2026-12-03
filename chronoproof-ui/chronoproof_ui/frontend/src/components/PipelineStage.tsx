import gsap from "gsap";
import {
  Activity,
  AlertTriangle,
  Anchor,
  CheckCircle2,
  Database,
  GitCommitHorizontal,
  Play,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { FC, useCallback, useEffect, useRef, useState } from "react";

export type PipelineStageData = {
  entries: number;
  sealedEntries: number;
  openEntries: number;
  k: number;
  anchors: number;
  historyOk: boolean;
  witnessOk: boolean;
  witnessSeq: number;
  anchorAuditOk: boolean;
  attestOkCount: number;
  attestTotal: number;
  anomalyAlert: boolean;
  anomalyCount: number;
  headShort: string;
  activeScenario: string;
};

type Props = {
  payload: PipelineStageData;
  onTriggerAction: (action: string) => void;
};

const PipelineStage: FC<Props> = ({ payload, onTriggerAction }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);
  const [sweeping, setSweeping] = useState(false);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReduced) return;
      gsap.fromTo(
        ".cp-stage-node",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
      if (pulseRef.current) {
        gsap.fromTo(
          pulseRef.current,
          { xPercent: -100 },
          {
            xPercent: 520,
            duration: 2.4,
            repeat: -1,
            ease: "sine.inOut",
          },
        );
      }
    }, rootRef);
    return () => ctx.revert();
  }, [prefersReduced, payload.entries, payload.historyOk, payload.anomalyAlert]);

  const runVerificationSweep = useCallback(() => {
    setSweeping(true);
    const nodes = rootRef.current?.querySelectorAll(".cp-stage-node");
    if (nodes && !prefersReduced) {
      const tl = gsap.timeline({
        onComplete: () => {
          setSweeping(false);
          onTriggerAction("verify_sweep");
        },
      });
      tl.to(nodes, {
        scale: 1.03,
        duration: 0.14,
        stagger: 0.08,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
      });
    } else {
      setSweeping(false);
      onTriggerAction("verify_sweep");
    }
  }, [onTriggerAction, prefersReduced]);

  const integrityOk =
    payload.historyOk &&
    payload.witnessOk &&
    payload.anchorAuditOk &&
    payload.attestOkCount === payload.attestTotal;

  const progressPct =
    payload.k > 0 ? Math.min(100, Math.round((payload.openEntries / payload.k) * 100)) : 0;

  const stages = [
    {
      id: "ingest",
      step: "01 · INGEST",
      label: "Model Checkpoints",
      metric: `${payload.entries} rows`,
      sub: `${payload.activeScenario}`,
      status: payload.entries > 0 ? "ok" : "info",
      icon: <Database size={16} />,
      action: "focus:records",
    },
    {
      id: "chain",
      step: "02 · LEDGER",
      label: "SHA-256 Hash Chain",
      metric: payload.historyOk ? "Chain Valid" : "Tamper Detected",
      sub: `Head ${payload.headShort}`,
      status: payload.historyOk ? "ok" : "danger",
      icon: <GitCommitHorizontal size={16} />,
      action: "focus:records",
    },
    {
      id: "witness",
      step: "03 · WITNESS",
      label: "Out-of-Band Guard",
      metric: payload.witnessOk ? `Seq #${payload.witnessSeq}` : "Head Mismatch",
      sub: payload.witnessOk ? "HMAC-SHA256 verified" : "Tail truncation / rollback",
      status: payload.witnessOk ? "ok" : "danger",
      icon: payload.witnessOk ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />,
      action: "focus:evidence",
    },
    {
      id: "merkle",
      step: "04 · RECEIPTS",
      label: `Merkle K=${payload.k}`,
      metric: `${payload.anchors} receipts`,
      sub: `${payload.openEntries}/${payload.k} in open window`,
      status: payload.anchorAuditOk ? "ok" : "danger",
      icon: <Anchor size={16} />,
      action: "focus:evidence",
    },
    {
      id: "behaviour",
      step: "05 · BEHAVIOUR",
      label: "Drift & Anomaly Watch",
      metric: payload.anomalyAlert ? `${payload.anomalyCount} flagged` : "Within baseline",
      sub: "PELT · CUSUM · IF · MLP · POT",
      status: payload.anomalyAlert ? "warn" : "ok",
      icon: payload.anomalyAlert ? <AlertTriangle size={16} /> : <Activity size={16} />,
      action: "focus:behaviour",
    },
  ];

  return (
    <div ref={rootRef} className="cp-root">
      <section className="cp-card" aria-label="Cryptographic integrity pipeline status">
        <div className="cp-header-row">
          <div className="cp-title-group">
            <span
              className={`cp-pill ${
                !integrityOk ? "cp-pill-danger" : payload.anomalyAlert ? "cp-pill-warn" : "cp-pill-ok"
              }`}
            >
              {!integrityOk ? (
                <>
                  <ShieldAlert size={13} /> INTEGRITY MISMATCH
                </>
              ) : payload.anomalyAlert ? (
                <>
                  <AlertTriangle size={13} /> BEHAVIOUR REVIEW
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} /> ALL CHECKS PASS
                </>
              )}
            </span>
            <div>
              <h3 className="cp-title">Live cryptographic &amp; behaviour telemetry pipeline</h3>
              <p className="cp-subtitle">
                Click any pipeline stage to inspect or trigger a live cryptographic sweep across{" "}
                {payload.entries} records.
              </p>
            </div>
          </div>
          <div className="cp-actions">
            <button
              type="button"
              className="cp-btn cp-btn-primary"
              onClick={runVerificationSweep}
              disabled={sweeping}
              aria-label="Run full verification pulse"
            >
              <Play size={13} />
              {sweeping ? "Verifying..." : "Verify pipeline"}
            </button>
          </div>
        </div>

        <div className="cp-stage-grid">
          {stages.map((st) => (
            <button
              key={st.id}
              type="button"
              className="cp-stage-node"
              data-status={st.status}
              onClick={() => onTriggerAction(st.action)}
              aria-label={`${st.label}: ${st.metric}`}
            >
              <div className="cp-node-top">
                <span className="cp-node-icon">{st.icon}</span>
                <span className="cp-node-step">{st.step}</span>
              </div>
              <div>
                <div className="cp-node-label">{st.label}</div>
                <div className="cp-node-metric">{st.metric}</div>
              </div>
              <div className="cp-node-sub">{st.sub}</div>
            </button>
          ))}
        </div>

        <div className="cp-beam-track" aria-hidden="true">
          <div className="cp-beam-fill" style={{ width: `${Math.max(8, progressPct)}%` }} />
          <div ref={pulseRef} className="cp-beam-pulse" />
        </div>

        <div className="cp-footer-bar">
          <span>
            Next Merkle batch fill:{" "}
            <strong className="cp-mono">
              {payload.openEntries}/{payload.k}
            </strong>{" "}
            snapshots ({payload.sealedEntries} sealed)
          </span>
          <span>
            Attestations:{" "}
            <strong className="cp-mono">
              {payload.attestOkCount}/{payload.attestTotal}
            </strong>{" "}
            verified
          </span>
        </div>
      </section>
    </div>
  );
};

export default PipelineStage;
