import { useEffect, useId, useRef } from "react";

export interface CheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}

export function Checkbox({
  checked,
  indeterminate = false,
  onCheckedChange,
  label,
  description,
  disabled = false,
  id
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descId = `${inputId}-desc`;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      htmlFor={inputId}
      className={`gui-checkbox-row ${disabled ? "gui-checkbox-row--disabled" : ""}`}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-describedby={description ? descId : undefined}
        className="gui-checkbox-input"
        onChange={(e) => onCheckedChange(e.target.checked)}
      />
      <span
        className={`gui-checkbox-box ${
          indeterminate ? "gui-checkbox-box--indeterminate" : ""
        }`}
        aria-hidden="true"
      >
        {indeterminate ? "−" : checked ? "✓" : ""}
      </span>
      <span className="gui-switch-text">
        <span className="gui-switch-label">{label}</span>
        {description && (
          <span id={descId} className="gui-switch-desc">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
