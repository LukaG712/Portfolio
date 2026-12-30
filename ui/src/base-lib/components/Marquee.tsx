import type { ReactNode } from "react";
import { cn } from "../cn";

export interface MarqueeProps {
  items: readonly ReactNode[];
  speedSec?: number;
  pauseOnHover?: boolean;
  reverse?: boolean;
  className?: string;
}

export function Marquee({
  items,
  speedSec = 24,
  pauseOnHover = true,
  reverse = false,
  className
}: MarqueeProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border border-border bg-surface py-2.5",
        pauseOnHover && "group",
        className
      )}
    >
      <style>{`
        @keyframes bui-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
      <div
        className={cn(
          "flex w-max items-center gap-6 px-3 motion-reduce:!animate-none motion-reduce:flex-wrap motion-reduce:w-full",
          pauseOnHover && "group-hover:[animation-play-state:paused]"
        )}
        style={{
          animation: `bui-marquee ${speedSec}s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal"
        }}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1 || undefined}
            className="flex shrink-0 items-center gap-6"
          >
            {items.map((item, idx) => (
              <span
                key={`${dup}-${idx}`}
                className="font-mono text-xs text-muted-foreground whitespace-nowrap"
              >
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
