import { useId } from "react";

export interface SliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  id?: string;
}

export function Slider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (v) => String(v),
  disabled = false,
  id
}: SliderProps) {
  const generatedId = useId();
  const sliderId = id ?? generatedId;

  return (
    <div className="gui-slider">
      <div className="gui-slider-head">
        <label htmlFor={sliderId}>{label}</label>
        <span>{formatValue(value)}</span>
      </div>
      <input
        id={sliderId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        className="gui-slider-input"
        onChange={(e) => onValueChange(Number(e.target.value))}
      />
    </div>
  );
}
