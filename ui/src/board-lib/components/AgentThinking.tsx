import { Loader2 } from "lucide-react";
import { cn } from "../cn";

export type AgentThinkingVariant = "wave" | "spin" | "bars" | "pulse";

export interface AgentThinkingProps {
  label?: string;
  variant?: AgentThinkingVariant;
  className?: string;
}

export function AgentThinking({
  label = "Thinking",
  variant = "wave",
  className
}: AgentThinkingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-muted-foreground",
        className
      )}
    >
      {variant === "spin" && (
        <Loader2 className="h-3.5 w-3.5 animate-spin text-signal motion-reduce:animate-none" aria-hidden="true" />
      )}

      {variant === "pulse" && (
        <span className="h-2 w-2 rounded-[1px] bg-signal animate-pulse motion-reduce:animate-none" aria-hidden="true" />
      )}

      {(variant === "wave" || variant === "bars") && (
        <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "w-0.5 bg-signal rounded-[1px] animate-pulse motion-reduce:animate-none",
                variant === "bars" ? (i === 1 ? "h-3" : "h-2") : "h-2"
              )}
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </span>
      )}

      <span>{label}</span>
    </div>
  );
}
