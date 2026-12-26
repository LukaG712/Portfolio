import type { MouseEvent } from "react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: string;
  className?: string;
}

export function Breadcrumbs({
  items,
  separator = "/",
  className = ""
}: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="gui-breadcrumbs-list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="gui-breadcrumbs-item">
              {isLast || !item.href ? (
                <span
                  className="gui-breadcrumbs-current"
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="gui-breadcrumbs-link"
                  onClick={item.onClick}
                >
                  {item.label}
                </a>
              )}
              {!isLast && (
                <span className="gui-breadcrumbs-sep" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
