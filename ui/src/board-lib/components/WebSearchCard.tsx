import { ExternalLink, Globe } from "lucide-react";
import { cn } from "../cn";

export interface WebSearchResult {
  title: string;
  domain: string;
  snippet: string;
  href?: string;
}

export interface WebSearchCardProps {
  query: string;
  results: readonly WebSearchResult[];
  className?: string;
}

export function WebSearchCard({ query, results, className }: WebSearchCardProps) {
  return (
    <div className={cn("rounded-md border border-border bg-surface overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-elevated/60 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Globe className="h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
          <span className="font-mono text-xs text-foreground truncate">{query}</span>
        </div>
        <span className="font-mono text-[10px] text-dim-foreground shrink-0">
          {results.length} sources
        </span>
      </div>

      <ul className="m-0 list-none divide-y divide-border p-0">
        {results.map((r, idx) => (
          <li key={`${r.domain}-${idx}`} className="px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
                {r.domain}
              </span>
              {r.href && (
                <a
                  href={r.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${r.title}`}
                  className="text-muted-foreground hover:text-foreground no-underline"
                >
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
            <div className="mt-0.5 text-xs font-medium text-foreground">{r.title}</div>
            <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{r.snippet}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
