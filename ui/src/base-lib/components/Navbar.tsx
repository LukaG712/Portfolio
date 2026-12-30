import { useState, type ReactNode } from "react";
import { Menu as MenuIcon, X } from "lucide-react";
import { cn } from "../cn";

export interface NavbarLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavbarProps {
  brand: ReactNode;
  links: readonly NavbarLink[];
  actions?: ReactNode;
  sticky?: boolean;
  className?: string;
}

export function Navbar({
  brand,
  links,
  actions,
  sticky = true,
  className
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={cn(
        "border-b border-border bg-surface",
        sticky && "sticky top-0 z-40",
        className
      )}
    >
      <div className="flex h-12 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6 min-w-0">
          <div className="font-mono text-xs font-semibold text-foreground shrink-0">
            {brand}
          </div>
          <nav aria-label="Primary" className="hidden md:flex items-center gap-4">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={cn(
                  "font-mono text-xs no-underline transition-colors",
                  link.active
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2">{actions}</div>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-foreground md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <MenuIcon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="border-t border-border px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={cn(
                  "font-mono text-xs py-1 no-underline",
                  link.active ? "text-foreground font-medium" : "text-muted-foreground"
                )}
              >
                {link.label}
              </a>
            ))}
            {actions && <div className="pt-2 border-t border-border">{actions}</div>}
          </div>
        </nav>
      )}
    </header>
  );
}
