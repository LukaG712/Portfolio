import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "../cn";

export interface AgentLogEntry {
  id: string;
  step: string;
  detail?: string;
  status: "running" | "done" | "error";
  timestamp?: string;
}

export interface AgentLogProps {
  entries: readonly AgentLogEntry[];
  title?: string;
  className?: string;
}

export function AgentLog({ entries, title = "Agent execution log", className }: AgentLogProps) {
  return (
    <div className={cn("rounded-md border border-border bg-surface overflow-hidden", className)}>
      <div className="flex items-center justify-between border-b border-border bg-surface-elevated/60 px-3 py-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
          {title}
        </span>
        <span className="font-mono text-[10px] text-dim-foreground tabular-nums">
          {entries.length} steps
        </span>
      </div>

      <ol className="m-0 list-none space-y-2 p-3">
        {entries.map((entry, idx) => (
          <li key={entry.id} className="relative flex items-start gap-2.5 pl-4">
            {idx < entries.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-[6px] top-4 bottom-[-8px] w-px bg-border"
              />
            )}
            <span className="absolute left-0 top-0.5 bg-surface">
              {entry.status === "running" && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-signal motion-reduce:animate-none" aria-hidden="true" />
              )}
              {entry.status === "done" && (
                <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              )}
              {entry.status === "error" && (
                <AlertCircle className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs text-foreground">{entry.step}</span>
                {entry.timestamp && (
                  <time className="font-mono text-[10px] text-dim-foreground tabular-nums shrink-0">
                    {entry.timestamp}
                  </time>
                )}
              </div>
              {entry.detail && (
                <p className="m-0 mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {entry.detail}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
