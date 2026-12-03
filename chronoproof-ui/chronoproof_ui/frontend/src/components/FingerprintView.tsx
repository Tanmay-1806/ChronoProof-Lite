import gsap from "gsap";
import { EyeOff, Fingerprint, Lock, ShieldCheck } from "lucide-react";
import { FC, useEffect, useRef } from "react";

export type FingerprintItem = {
  hash: string;
  pos: number;
  k: number;
};

export type FingerprintViewData = {
  seq: number;
  ok: boolean;
  commitment: string;
  fingerprints: FingerprintItem[];
  hidden: string[];
  attested: string[];
  jaccard: number;
};

type Props = {
  payload: FingerprintViewData;
};

const FingerprintView: FC<Props> = ({ payload }) => {
  const rootRef = useRef<HTMLDivElement>(null);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReduced) return;
      gsap.fromTo(
        ".cp-gram-chip",
        { scale: 0.9, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          stagger: 0.025,
          ease: "back.out(1.4)",
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [payload.seq, prefersReduced]);

  return (
    <div ref={rootRef} className="cp-root">
      <section className="cp-card" aria-label="Winnowing fingerprint and privacy boundary">
        <div className="cp-header-row">
          <div className="cp-title-group">
            <span className={`cp-pill ${payload.ok ? "cp-pill-ok" : "cp-pill-danger"}`}>
              <Fingerprint size={13} />
              Jaccard {(payload.jaccard * 100).toFixed(0)}%
            </span>
            <div>
              <h3 className="cp-title">
                Winnowing k-gram spectrum &amp; simulated privacy boundary (Seq #{payload.seq})
              </h3>
              <p className="cp-subtitle">
                Salted commitment: <span className="cp-mono">{payload.commitment.slice(0, 24)}…</span>
              </p>
            </div>
          </div>
          <span className="cp-pill cp-pill-info">GROTH16 SIMULATOR · NOT REAL ZK</span>
        </div>

        <div className="cp-spectrum" aria-label="Selected k-gram rolling hashes">
          {payload.fingerprints.slice(0, 20).map((item, idx) => (
            <span
              key={`${item.hash}-${item.pos}-${idx}`}
              className="cp-gram-chip"
              title={`Byte position ${item.pos}, k=${item.k}`}
            >
              @{item.pos}: <strong>{item.hash}</strong>
            </span>
          ))}
        </div>

        <div className="cp-privacy-split">
          <div className="cp-privacy-box">
            <h4>
              <EyeOff size={14} color="var(--st-primary-color, #0f766e)" />
              Excluded from public proof object
            </h4>
            <ul>
              {payload.hidden.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="cp-privacy-box">
            <h4>
              <ShieldCheck size={14} color="var(--st-green-color, #16a34a)" />
              Publicly attested commitments
            </h4>
            <ul>
              {payload.attested.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="cp-footer-bar">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Lock size={12} /> Demo reminder: local SQLite still stores opening salts alongside raw payloads.
          </span>
          <span className="cp-mono">{payload.fingerprints.length} fingerprints total</span>
        </div>
      </section>
    </div>
  );
};

export default FingerprintView;
