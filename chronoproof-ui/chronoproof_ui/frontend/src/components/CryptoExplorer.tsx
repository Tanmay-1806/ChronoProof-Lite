import gsap from "gsap";
import {
  ArrowRight,
  CheckCircle2,
  Link2Off,
  Play,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { FC, useCallback, useEffect, useRef, useState } from "react";

export type ChainBlockItem = {
  seq: number;
  step: number | null;
  model_id: string;
  ts: string;
  scenario: string;
  prev_hash: string;
  entry_hash: string;
  binding_ok: boolean;
  link_ok: boolean;
  selected: boolean;
};

export type ProofStepItem = {
  sibling: string;
  side: "left" | "right";
};

export type CryptoExplorerData = {
  selectedSeq: number;
  neighborhood: ChainBlockItem[];
  anchored: boolean;
  batchId?: number | null;
  bindingOk: boolean;
  linkOk: boolean;
  inclusionOk: boolean | null;
  intact: boolean;
  leafHash: string;
  merkleRoot: string | null;
  opReturnScript: string | null;
  proofSteps: ProofStepItem[];
  detail: string;
};

type Props = {
  payload: CryptoExplorerData;
  onSelectSeq: (seq: number) => void;
};

const shortHex = (hex: string | null | undefined, n = 12): string => {
  if (!hex) return "—";
  return hex.length <= n ? hex : `${hex.slice(0, n)}…`;
};

const CryptoExplorer: FC<Props> = ({ payload, onSelectSeq }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [animPhase, setAnimPhase] = useState<"idle" | "running" | "done">("idle");

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    setAnimPhase("idle");
    const ctx = gsap.context(() => {
      if (prefersReduced) return;
      gsap.fromTo(
        ".cp-chain-item",
        { opacity: 0, x: -12 },
        { opacity: 1, x: 0, duration: 0.36, stagger: 0.05, ease: "power2.out" },
      );
      gsap.fromTo(
        ".cp-merkle-node",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.36, stagger: 0.06, ease: "power2.out" },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [payload.selectedSeq, payload.anchored, prefersReduced]);

  const animateProof = useCallback(() => {
    setAnimPhase("running");
    const nodes = rootRef.current?.querySelectorAll(".cp-merkle-node");
    if (nodes && !prefersReduced) {
      const tl = gsap.timeline({
        onComplete: () => setAnimPhase("done"),
      });
      tl.fromTo(
        nodes,
        { scale: 0.97, opacity: 0.55 },
        {
          scale: 1.02,
          opacity: 1,
          duration: 0.22,
          stagger: 0.14,
          ease: "power2.out",
        },
      ).to(nodes, { scale: 1, duration: 0.18 });
    } else {
      setAnimPhase("done");
    }
  }, [prefersReduced]);

  const showStatus = animPhase === "done" || payload.intact === false;

  return (
    <div ref={rootRef} className="cp-root">
      <section className="cp-card" aria-label="Hash chain and Merkle proof explorer">
        <div className="cp-header-row">
          <div className="cp-title-group">
            <span className={`cp-pill ${payload.intact ? "cp-pill-ok" : "cp-pill-danger"}`}>
              {payload.intact ? (
                <>
                  <ShieldCheck size={13} /> SEQ #{payload.selectedSeq} INTACT
                </>
              ) : (
                <>
                  <ShieldAlert size={13} /> SEQ #{payload.selectedSeq} BROKEN
                </>
              )}
            </span>
            <div>
              <h3 className="cp-title">Interactive hash-chain &amp; Merkle inclusion explorer</h3>
              <p className="cp-subtitle">{payload.detail}</p>
            </div>
          </div>
          <div className="cp-actions">
            {payload.anchored && (
              <button
                type="button"
                className="cp-btn cp-btn-primary"
                onClick={animateProof}
                aria-label="Animate Merkle proof verification"
              >
                <Play size={13} />
                {animPhase === "running" ? "Tracing path..." : "Animate proof path"}
              </button>
            )}
          </div>
        </div>

        <div className="cp-chain-ribbon" role="list" aria-label="Adjacent hash chain records">
          {payload.neighborhood.map((item, idx) => {
            const broken = !item.binding_ok || !item.link_ok;
            return (
              <div key={item.seq} className="cp-chain-item" role="listitem">
                <button
                  type="button"
                  className="cp-block"
                  data-selected={item.selected}
                  data-broken={broken}
                  onClick={() => onSelectSeq(item.seq)}
                  aria-label={`Select record ${item.seq}, model ${item.model_id}`}
                >
                  <div className="cp-block-seq">
                    <span>SEQ #{item.seq}</span>
                    {broken ? (
                      <ShieldAlert size={13} color="var(--st-red-color, #dc2626)" />
                    ) : (
                      <CheckCircle2 size={13} color="var(--st-green-color, #16a34a)" />
                    )}
                  </div>
                  <div className="cp-block-model">{item.model_id}</div>
                  <div className="cp-block-hash">prev: {shortHex(item.prev_hash, 10)}</div>
                  <div className="cp-block-hash">hash: {shortHex(item.entry_hash, 10)}</div>
                </button>
                {idx < payload.neighborhood.length - 1 && (
                  <div
                    className="cp-link-arrow"
                    data-broken={!payload.neighborhood[idx + 1]?.link_ok}
                    title={
                      payload.neighborhood[idx + 1]?.link_ok
                        ? "Linked checksum matches"
                        : "Broken link mismatch"
                    }
                  >
                    {payload.neighborhood[idx + 1]?.link_ok ? (
                      <ArrowRight size={16} />
                    ) : (
                      <Link2Off size={16} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="cp-merkle-flow" aria-label="Merkle inclusion verification path">
          <div
            className="cp-merkle-node"
            data-verified={showStatus ? String(payload.bindingOk) : undefined}
          >
            <div className="cp-merkle-tag">Leaf 0x00 || entry_hash</div>
            <div className="cp-merkle-val">{shortHex(payload.leafHash, 24)}</div>
          </div>

          {payload.anchored ? (
            <>
              {payload.proofSteps.map((step, i) => (
                <div
                  key={`${step.side}-${i}`}
                  className="cp-merkle-node"
                  data-verified={showStatus ? String(Boolean(payload.inclusionOk)) : undefined}
                >
                  <div className="cp-merkle-tag">
                    Step {i + 1} · combine {step.side} sibling
                  </div>
                  <div className="cp-merkle-val">{shortHex(step.sibling, 24)}</div>
                </div>
              ))}
              <div
                className="cp-merkle-node"
                data-verified={showStatus ? String(Boolean(payload.inclusionOk)) : undefined}
              >
                <div className="cp-merkle-tag">Batch #{payload.batchId} Root</div>
                <div className="cp-merkle-val">{shortHex(payload.merkleRoot, 24)}</div>
              </div>
              {payload.opReturnScript && (
                <div
                  className="cp-merkle-node"
                  data-verified={showStatus ? String(Boolean(payload.inclusionOk)) : undefined}
                >
                  <div className="cp-merkle-tag">Simulated OP_RETURN 6a20</div>
                  <div className="cp-merkle-val">{shortHex(payload.opReturnScript, 26)}</div>
                </div>
              )}
            </>
          ) : (
            <div className="cp-merkle-node">
              <div className="cp-merkle-tag">Open exposure window</div>
              <div className="cp-merkle-val">
                Awaiting K-group seal before a Merkle root &amp; OP_RETURN receipt are created.
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default CryptoExplorer;
