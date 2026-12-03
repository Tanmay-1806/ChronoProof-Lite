import { FC, useEffect } from "react";

export type AmbientBackdropData = {
  status: "ok" | "warn" | "danger";
  entries: number;
};

type Props = {
  payload: AmbientBackdropData;
  hostElement?: Element | null;
};

const PALETTES: Record<AmbientBackdropData["status"], { r: number; g: number; b: number }> = {
  ok: { r: 15, g: 158, b: 144 },
  warn: { r: 234, g: 88, b: 12 },
  danger: { r: 220, g: 38, b: 38 },
};

const AmbientBackdrop: FC<Props> = ({ payload, hostElement }) => {
  useEffect(() => {
    if (hostElement instanceof HTMLElement) {
      hostElement.style.height = "0px";
      hostElement.style.minHeight = "0px";
      hostElement.style.margin = "0px";
      hostElement.style.padding = "0px";
      hostElement.style.overflow = "hidden";
      const parentBlock = hostElement.closest('[data-testid="stElementContainer"]') as HTMLElement | null;
      if (parentBlock) {
        parentBlock.style.margin = "0px";
        parentBlock.style.height = "0px";
      }
    }
  }, [hostElement]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const appContainer =
      (document.querySelector('[data-testid="stAppViewContainer"]') as HTMLElement | null) ??
      document.body;

    // Ensure foreground Streamlit layers sit above z-index 0 canvas
    for (const sel of ['[data-testid="stMain"]', '[data-testid="stHeader"]', '[data-testid="stSidebar"]']) {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (el && getComputedStyle(el).position === "static") {
        el.style.position = "relative";
      }
      if (el) {
        el.style.zIndex = "1";
      }
    }

    let canvas = document.getElementById("cp-ambient-bg-canvas") as HTMLCanvasElement | null;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "cp-ambient-bg-canvas";
      canvas.setAttribute("aria-hidden", "true");
      Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: "0",
        opacity: "0.7",
      });
      appContainer.prepend(canvas);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const mouse = { x: width * 0.5, y: height * 0.35 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const count = Math.min(48, Math.max(26, Math.floor((width * height) / 36000)));
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: ((i * 197) % 1000) / 1000 * width,
      y: ((i * 313) % 1000) / 1000 * height,
      vx: (((i % 7) - 3) || 1) * 0.14,
      vy: ((((i * 3) % 7) - 3) || -1) * 0.12,
      r: 1.4 + (i % 3) * 0.7,
      phase: i * 0.6,
    }));

    const color = PALETTES[payload.status] ?? PALETTES.ok;
    let rafId = 0;
    let tick = 0;

    const draw = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Soft corner ambient glow orbs
      const g1 = ctx.createRadialGradient(
        width * 0.14 + Math.sin(tick * 0.7) * 28,
        height * 0.16 + Math.cos(tick * 0.5) * 20,
        20,
        width * 0.14,
        height * 0.16,
        Math.max(width, height) * 0.45,
      );
      g1.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.11)`);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.88 + Math.cos(tick * 0.6) * 24,
        height * 0.78 + Math.sin(tick * 0.4) * 24,
        20,
        width * 0.88,
        height * 0.78,
        Math.max(width, height) * 0.4,
      );
      g2.addColorStop(0, `rgba(79, 70, 229, 0.085)`);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Update & draw cryptographic constellation lattice
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
        const alpha = 0.24 + 0.12 * Math.sin(tick * 2 + n.phase);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      const maxDist = 165;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const lineAlpha = (1 - d / maxDist) * 0.16;
            ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
        // Subtle link toward cursor
        const md = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
        if (md < 180) {
          ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${((1 - md / 180) * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, [payload.status, payload.entries]);

  return null;
};

export default AmbientBackdrop;
