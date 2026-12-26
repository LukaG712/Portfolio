import type { CSSProperties, ReactNode } from "react";

export interface MarqueeProps {
  items: ReactNode[];
  speedSeconds?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  className?: string;
}

export function Marquee({
  items,
  speedSeconds = 22,
  reverse = false,
  pauseOnHover = true,
  className = ""
}: MarqueeProps) {
  const style = { "--marquee-speed": `${speedSeconds}s` } as CSSProperties;

  return (
    <div
      className={`gui-marquee ${reverse ? "gui-marquee--reverse" : ""} ${
        pauseOnHover ? "gui-marquee--pause" : ""
      } ${className}`.trim()}
      style={style}
    >
      <div className="gui-marquee-track">
        {items.map((item, idx) => (
          <span key={`a-${idx}`} className="gui-marquee-item">
            {item}
          </span>
        ))}
        {items.map((item, idx) => (
          <span
            key={`b-${idx}`}
            className="gui-marquee-item"
            aria-hidden="true"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
