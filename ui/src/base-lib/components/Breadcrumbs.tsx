import { Fragment, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  separator?: ReactNode;
  className?: string;
}

export function Breadcrumbs({ items, separator, className }: BreadcrumbsProps) {
  const sep = separator ?? (
    <ChevronRight className="h-3.5 w-3.5 text-dim-foreground" aria-hidden="true" />
  );

  return (
    <nav aria-label="Breadcrumb" className={cn("font-mono text-xs", className)}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={`${item.label}-${idx}`}>
              <li className="inline-flex items-center">
                {isLast ? (
                  <span aria-current="page" className="font-medium text-foreground">
                    {item.label}
                  </span>
                ) : item.href ? (
                  <a
                    href={item.href}
                    onClick={item.onClick}
                    className="no-underline text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-ring rounded-sm"
                  >
                    {item.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-ring rounded-sm cursor-pointer"
                  >
                    {item.label}
                  </button>
                )}
              </li>
              {!isLast && <li aria-hidden="true" className="inline-flex items-center">{sep}</li>}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
