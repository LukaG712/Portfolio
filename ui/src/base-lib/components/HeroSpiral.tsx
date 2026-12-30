import { useEffect, useRef } from "react";
import { cn } from "../cn";

export interface HeroSpiralProps {
  text?: string;
  rings?: number;
  size?: number;
  className?: string;
}

export function HeroSpiral({
  text = "GOSSEYE // BASE UI // ARCHITECTURE // ",
  rings = 5,
  size = 220,
  className
}: HeroSpiralProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let angle = 0;

    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const style = getComputedStyle(canvas);
      const ink = style.color || "#fafafa";
      ctx.fillStyle = ink;
      ctx.font = "500 10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cx = size / 2;
      const cy = size / 2;

      for (let r = 0; r < rings; r += 1) {
        const radius = 26 + r * ((size * 0.42 - 26) / Math.max(1, rings - 1));
        const count = Math.max(8, Math.floor((2 * Math.PI * radius) / 14));
        const dir = r % 2 === 0 ? 1 : -1;
        for (let i = 0; i < count; i += 1) {
          const ch = text[(i + r * 3) % text.length];
          const theta = (i / count) * Math.PI * 2 + angle * dir * (0.4 + r * 0.08);
          const x = cx + Math.cos(theta) * radius;
          const y = cy + Math.sin(theta) * radius;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(theta + Math.PI / 2);
          ctx.globalAlpha = 0.35 + (r / Math.max(1, rings)) * 0.55;
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        }
      }
    };

    const tick = () => {
      if (!document.hidden) {
        angle += 0.008;
        draw();
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    draw();
    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [text, rings, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      aria-label="Concentric kinetic typography spiral"
      className={cn("block text-foreground", className)}
      style={{ width: size, height: size }}
    />
  );
}
