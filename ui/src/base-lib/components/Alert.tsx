import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "../cn";

export type AlertTone = "info" | "success" | "warning" | "danger";

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  children?: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<AlertTone, { wrap: string; icon: ReactNode }> = {
  info: {
    wrap: "border-border-strong bg-surface text-foreground",
    icon: <Info className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  },
  success: {
    wrap: "border-success/45 bg-surface text-foreground",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
  },
  warning: {
    wrap: "border-warning/45 bg-surface text-foreground",
    icon: <TriangleAlert className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
  },
  danger: {
    wrap: "border-danger/55 bg-surface text-foreground",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
  }
};

export function Alert({
  tone = "info",
  title,
  description,
  action,
  onDismiss,
  children,
  className
}: AlertProps) {
  const meta = TONE_CLASSES[tone];
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={cn(
        "flex items-start justify-between gap-3 rounded-md border px-3.5 py-3",
        meta.wrap,
        className
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="mt-0.5">{meta.icon}</div>
        <div className="min-w-0 text-xs leading-relaxed">
          {title && <div className="font-semibold text-foreground">{title}</div>}
          {description && <div className="mt-0.5 text-muted-foreground">{description}</div>}
          {children && <div className="mt-1 text-muted-foreground">{children}</div>}
        </div>
      </div>

      {(action || onDismiss) && (
        <div className="flex items-center gap-2 shrink-0">
          {action}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss alert"
              className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
