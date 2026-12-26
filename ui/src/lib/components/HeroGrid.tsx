import { useRef, type PointerEvent, type ReactNode } from "react";
import { Badge } from "./Badge";

export interface HeroGridProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  className?: string;
}

export function HeroGrid({
  eyebrow,
  title,
  subtitle,
  actions,
  className = ""
}: HeroGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <section
      ref={rootRef}
      className={`gui-hero-grid ${className}`.trim()}
      onPointerMove={handlePointerMove}
    >
      <div className="gui-hero-grid-glow" aria-hidden="true" />
      <div className="gui-hero-grid-inner">
        {eyebrow && (
          <Badge tone="neutral" size="sm" dot>
            {eyebrow}
          </Badge>
        )}
        <h2 className="gui-hero-grid-title">{title}</h2>
        <p className="gui-hero-grid-sub">{subtitle}</p>
        {actions && <div className="gui-hero-grid-actions">{actions}</div>}
      </div>
    </section>
  );
}
