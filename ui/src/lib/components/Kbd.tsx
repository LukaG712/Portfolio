import type { ReactNode } from "react";

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="gui-kbd">{children}</kbd>;
}

export interface BannerProps {
  tone?: "accent" | "neutral" | "warning";
  message: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
}

export function Banner({
  tone = "neutral",
  message,
  action,
  onDismiss
}: BannerProps) {
  return (
    <div role="region" aria-label="Announcement" className={`gui-banner gui-banner--${tone}`}>
      <span>{message}</span>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        {action}
        {onDismiss && (
          <button
            type="button"
            className="gui-toast-close"
            style={{ color: "inherit" }}
            aria-label="Dismiss announcement"
            onClick={onDismiss}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
