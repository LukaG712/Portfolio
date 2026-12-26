import { useId, type KeyboardEvent } from "react";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  id
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const descId = `${switchId}-desc`;

  const toggle = () => {
    if (!disabled) onCheckedChange(!checked);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggle();
    }
  };

  return (
    <div className={`gui-switch-row ${disabled ? "gui-switch-row--disabled" : ""}`}>
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        className="gui-switch"
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        <span className="gui-switch-thumb" aria-hidden="true" />
      </button>
      <div className="gui-switch-text" onClick={toggle}>
        <span id={labelId} className="gui-switch-label">
          {label}
        </span>
        {description && (
          <span id={descId} className="gui-switch-desc">
            {description}
          </span>
        )}
      </div>
    </div>
  );
}
