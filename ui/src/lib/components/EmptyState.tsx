import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action
}: EmptyStateProps) {
  return (
    <div className="gui-empty">
      {icon && (
        <span style={{ fontSize: 22 }} aria-hidden="true">
          {icon}
        </span>
      )}
      <h3 className="gui-empty-title">{title}</h3>
      <p className="gui-empty-desc">{description}</p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}
