import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "../cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  description?: string;
  error?: string;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    description,
    error,
    showCount = false,
    maxLength,
    value,
    className,
    id,
    ...props
  },
  ref
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const descId = `${fieldId}-desc`;
  const errorId = `${fieldId}-err`;
  const count = typeof value === "string" ? value.length : 0;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={fieldId} className="font-mono text-xs font-medium text-foreground">
            {label}
          </label>
          {showCount && (
            <span className="font-mono text-[10px] text-dim-foreground tabular-nums">
              {count}
              {maxLength ? ` / ${maxLength}` : ""}
            </span>
          )}
        </div>
      )}

      <textarea
        ref={ref}
        id={fieldId}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={
          [description ? descId : null, error ? errorId : null].filter(Boolean).join(" ") ||
          undefined
        }
        className={cn(
          "min-h-24 w-full rounded-sm border bg-surface px-3 py-2 text-sm text-foreground",
          "placeholder:text-dim-foreground focus:outline-none focus:ring-1 focus:ring-ring",
          error ? "border-danger" : "border-border-strong",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />

      {description && !error && (
        <p id={descId} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} className="font-mono text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
});
