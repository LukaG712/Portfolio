export interface ProgressProps {
  value?: number;
  max?: number;
  label?: string;
  indeterminate?: boolean;
  className?: string;
}

export function Progress({
  value = 0,
  max = 100,
  label,
  indeterminate = false,
  className = ""
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(max, value));
  const percent = max > 0 ? Math.round((clamped / max) * 100) : 0;

  return (
    <div className={`gui-progress-wrap ${className}`.trim()}>
      {label && (
        <div className="gui-progress-head">
          <span>{label}</span>
          {!indeterminate && <span>{percent}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : clamped}
        className="gui-progress-track"
      >
        <div
          className={`gui-progress-bar ${
            indeterminate ? "gui-progress-bar--indeterminate" : ""
          }`.trim()}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  circle?: boolean;
  className?: string;
}

export function Skeleton({
  width = "100%",
  height = 14,
  circle = false,
  className = ""
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`gui-skeleton ${circle ? "gui-skeleton--circle" : ""} ${className}`.trim()}
      style={{ width, height }}
    />
  );
}
