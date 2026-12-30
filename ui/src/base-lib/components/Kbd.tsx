import type { ReactNode } from "react";
import { cn } from "../cn";

export interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] border border-border-strong bg-surface-elevated px-1.5 font-mono text-[10px] font-medium text-foreground",
        className
      )}
    >
      {children}
    </kbd>
  );
}

export interface KbdShortcutProps {
  keys: readonly string[];
  className?: string;
}

export function KbdShortcut({ keys, className }: KbdShortcutProps) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {keys.map((k, idx) => (
        <Kbd key={`${k}-${idx}`}>{k}</Kbd>
      ))}
    </span>
  );
}
