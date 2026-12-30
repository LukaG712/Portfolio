import { useState, type ReactNode } from "react";
import { PanelLeft } from "lucide-react";
import { cn } from "../cn";

export interface AppShellNavItem {
  id: string;
  label: string;
  badge?: string;
}

export interface AppShellProps {
  brand: ReactNode;
  navItems: readonly AppShellNavItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  topbarRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppShell({
  brand,
  navItems,
  activeId,
  onSelect,
  topbarRight,
  children,
  className
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-md border border-border bg-surface",
        className
      )}
    >
      <header className="flex h-11 items-center justify-between gap-3 border-b border-border bg-surface-elevated/50 px-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-border bg-surface text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <div className="font-mono text-xs font-semibold text-foreground truncate">{brand}</div>
        </div>
        {topbarRight && <div className="flex items-center gap-2">{topbarRight}</div>}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)]">
        {!collapsed && (
          <nav
            aria-label="Workspace navigation"
            className="w-full md:w-48 border-b md:border-b-0 md:border-r border-border bg-surface-elevated/30 p-2"
          >
            <ul className="m-0 list-none space-y-0.5 p-0">
              {navItems.map((item) => {
                const active = item.id === activeId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect?.(item.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left font-mono text-xs transition-colors cursor-pointer",
                        active
                          ? "bg-accent text-accent-foreground font-medium"
                          : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
                      )}
                    >
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="ml-2 text-[10px] opacity-75 tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <main className="min-w-0 p-4">{children}</main>
      </div>
    </div>
  );
}
