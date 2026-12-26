export type AlertTone = "info" | "success" | "warning" | "danger";

export interface AlertProps {
  tone?: AlertTone;
  title: string;
  description?: string;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({
  tone = "info",
  title,
  description,
  onDismiss,
  className = ""
}: AlertProps) {
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";

  return (
    <div role={role} className={`gui-alert gui-alert--${tone} ${className}`.trim()}>
      <div>
        <div className="gui-alert-title">{title}</div>
        {description && <div className="gui-alert-desc">{description}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="gui-toast-close"
          aria-label={`Dismiss ${title}`}
          onClick={onDismiss}
        >
          ✕
        </button>
      )}
    </div>
  );
}
