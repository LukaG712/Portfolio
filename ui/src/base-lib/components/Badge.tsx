import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

export const badgeVariants = cva(
  "inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider leading-none whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "border-border bg-surface-elevated text-muted-foreground",
        accent: "border-accent bg-accent text-accent-foreground",
        signal: "border-signal/60 bg-surface-elevated text-signal",
        success: "border-success/50 bg-surface text-success",
        warning: "border-warning/50 bg-surface text-warning",
        danger: "border-danger/55 bg-surface text-danger"
      }
    },
    defaultVariants: {
      tone: "neutral"
    }
  }
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)}>{children}</span>;
}
