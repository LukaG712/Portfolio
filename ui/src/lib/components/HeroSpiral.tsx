import { useEffect, useRef, useState, type ReactNode } from "react";

export interface HeroSpiralProps {
  phrase?: string;
  ringCount?: number;
  height?: number;
  showHoldControl?: boolean;
  badge?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function HeroSpiral({
  phrase = "GOSSEYE UI ",
  ringCount = 18,
  height = 360,
  showHoldControl = true,
  badge,
  ariaLabel = "Interactive concentric kinetic typography spiral",
  className = ""
}: HeroSpiralProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [holding, setHolding] = useState(false);
  const holdingRef = useRef(false);

  useEffect(() => {
    holdingRef.current = holding;
  }, [holding]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const normalizedPhrase = phrase.length > 0 ? phrase : "GOSSEYE UI ";
    let width = Math.max(container.clientWidth || 520, 200);
    let stageHeight = Math.max(container.clientHeight || height, 180);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let mouseX = -9999;
    let mouseY = -9999;
    let charge = 0;
    let rippleStart = -10;
    let simTime = prefersReduced ? 1.8 : 0;
    let lastTs = performance.now();
    let rafId = 0;

    const resize = () => {
      width = Math.max(container.clientWidth || 520, 200);
      stageHeight = Math.max(container.clientHeight || height, 180);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(stageHeight * dpr);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!prefersReduced) {
        simTime += dt;
        const targetCharge = holdingRef.current ? 1 : 0;
        charge += (targetCharge - charge) * Math.min(1, dt * 6);
      }

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const fgColor = isLight ? "#0A0A0A" : "#FAFAFA";
      const accentColor = isLight ? "#0058A3" : "#FFDA1A";

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, stageHeight);

      const cx = width * 0.5;
      const cy = stageHeight * 0.5;
      const maxRadius = Math.min(width, stageHeight) * 0.46;
      const minRadius = maxRadius * 0.16;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const rippleAge = simTime - rippleStart;
      const rippleActive = !prefersReduced && rippleAge >= 0 && rippleAge < 1.35;
      const rippleRadius = (rippleAge / 1.35) * maxRadius * 1.2;

      for (let r = 0; r < ringCount; r += 1) {
        const t = ringCount > 1 ? r / (ringCount - 1) : 0;
        let radius = minRadius + t * (maxRadius - minRadius);
        radius *= 1 - charge * 0.14 * (1 - t * 0.4);

        const speed = (r % 2 === 0 ? 1 : -1) * (0.18 + (1 - t) * 0.28);
        const baseAngle = simTime * speed + r * 0.35;

        const fontSize = Math.max(8, Math.round(9 + t * 5));
        ctx.font = `500 ${fontSize}px "GeistMono", ui-monospace, monospace`;

        const charCount = Math.max(12, Math.floor((2 * Math.PI * radius) / (fontSize * 0.85)));
        for (let c = 0; c < charCount; c += 1) {
          const ch = normalizedPhrase[c % normalizedPhrase.length];
          if (ch === " ") continue;

          const angle = baseAngle + (c / charCount) * Math.PI * 2;
          let x = cx + Math.cos(angle) * radius;
          let y = cy + Math.sin(angle) * radius;

          const dx = x - mouseX;
          const dy = y - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < 72 && dist > 0.01) {
            const push = (1 - dist / 72) * 14;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }

          let highlight = false;
          if (rippleActive) {
            const rDist = Math.abs(radius - rippleRadius);
            if (rDist < 26) {
              const boost = (1 - rDist / 26) * 8;
              x += Math.cos(angle) * boost;
              y += Math.sin(angle) * boost;
              highlight = true;
            }
          }

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle + Math.PI / 2);
          ctx.globalAlpha = 0.28 + t * 0.68;
          ctx.fillStyle = highlight || (charge > 0.55 && (c + r) % 7 === 0) ? accentColor : fgColor;
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        }
      }

      ctx.restore();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame(performance.now());

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);
    }

    const themeObserver = new MutationObserver(() => {
      if (prefersReduced) drawFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = event.clientX - rect.left;
      mouseY = event.clientY - rect.top;
    };
    const handlePointerLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };
    const handlePointerDown = () => {
      setHolding(true);
    };
    const handlePointerUp = () => {
      if (holdingRef.current) {
        rippleStart = simTime;
      }
      setHolding(false);
    };

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [phrase, ringCount, height]);

  return (
    <div
      ref={containerRef}
      className={`gui-hero-spiral ${className}`.trim()}
      style={{ height }}
    >
      <canvas
        ref={canvasRef}
        className="gui-hero-spiral-canvas"
        role="img"
        aria-label={ariaLabel}
      />
      {showHoldControl && (
        <div className="gui-spiral-hud-tl">
          <button
            type="button"
            className="gui-spiral-hold-pill"
            aria-pressed={holding}
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                setHolding((prev) => !prev);
              }
            }}
          >
            <span className="gui-spiral-led" aria-hidden="true" />
            <span>{holding ? "CHARGING..." : "CLICK & HOLD"}</span>
          </button>
        </div>
      )}
      {badge && <div className="gui-spiral-badge">{badge}</div>}
    </div>
  );
}
