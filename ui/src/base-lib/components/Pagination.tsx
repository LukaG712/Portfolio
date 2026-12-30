import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../cn";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function buildPageList(page: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (page > 3) pages.push("ellipsis");
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (page < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className
}: PaginationProps) {
  const items = buildPageList(page, Math.max(1, totalPages));

  return (
    <nav aria-label="Pagination" className={cn("inline-flex items-center gap-1", className)}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        aria-label="Previous page"
        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface text-foreground hover:border-border-strong disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {items.map((item, idx) =>
        item === "ellipsis" ? (
          <span
            key={`e-${idx}`}
            aria-hidden="true"
            className="px-1.5 font-mono text-xs text-dim-foreground"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              "inline-flex h-8 min-w-8 items-center justify-center rounded-sm border px-2 font-mono text-xs tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-ring",
              item === page
                ? "border-accent bg-accent text-accent-foreground font-semibold"
                : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground"
            )}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        aria-label="Next page"
        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface text-foreground hover:border-border-strong disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </nav>
  );
}
