import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor?: string;
  children: (inputProps: {
    id: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
    required?: boolean;
  }) => ReactNode;
}

export function Field({
  label,
  hint,
  error,
  required,
  htmlFor,
  children
}: FieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="gui-field">
      <label className="gui-field-label" htmlFor={id}>
        {label}
        {required && (
          <span className="gui-field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        required
      })}

      {hint && !error && (
        <span className="gui-field-hint" id={hintId}>
          {hint}
        </span>
      )}
      {error && (
        <span className="gui-field-error" id={errorId} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  invalid?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, prefix, suffix, className = "", ...rest },
  ref
) {
  const isInvalid = invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";

  return (
    <div
      className={`gui-input-wrap ${isInvalid ? "gui-input-wrap--invalid" : ""} ${className}`.trim()}
    >
      {prefix && <span className="gui-input-affix">{prefix}</span>}
      <input ref={ref} className="gui-input" {...rest} />
      {suffix && <span className="gui-input-affix">{suffix}</span>}
    </div>
  );
});
