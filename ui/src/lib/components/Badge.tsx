import type { HTMLAttributes } from "react";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  dot?: boolean;
}

export function Badge({
  tone = "neutral",
  size = "md",
  dot = false,
  className = "",
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={`gui-badge gui-badge--${tone} gui-badge--${size} ${className}`.trim()}
      {...rest}
    >
      {dot && <span className="gui-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
