import { useId } from "react";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label: string;
  options: RadioOption[];
  value: string;
  onValueChange: (value: string) => void;
  orientation?: "vertical" | "horizontal";
}

export function RadioGroup({
  label,
  options,
  value,
  onValueChange,
  orientation = "vertical"
}: RadioGroupProps) {
  const groupName = useId();

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`gui-radio-group ${
        orientation === "horizontal" ? "gui-radio-group--horizontal" : ""
      }`.trim()}
    >
      {options.map((opt) => (
        <label
          key={opt.value}
          className={`gui-radio-option ${opt.disabled ? "gui-radio-option--disabled" : ""}`}
        >
          <input
            type="radio"
            name={groupName}
            value={opt.value}
            checked={value === opt.value}
            disabled={opt.disabled}
            className="gui-checkbox-input gui-radio-input"
            onChange={() => onValueChange(opt.value)}
          />
          <span className="gui-radio-dot" aria-hidden="true" />
          <span className="gui-switch-text">
            <span className="gui-switch-label">{opt.label}</span>
            {opt.description && <span className="gui-switch-desc">{opt.description}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}
