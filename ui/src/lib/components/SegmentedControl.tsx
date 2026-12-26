import { useRef, type KeyboardEvent } from "react";

export interface SegmentedOption {
  value: string;
  label: string;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  size?: "sm" | "md";
  className?: string;
}

export function SegmentedControl({
  options,
  value,
  onValueChange,
  label,
  size = "md",
  className = ""
}: SegmentedControlProps) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (options.length === 0) return;
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (index + 1) % options.length;
    else if (event.key === "ArrowLeft") nextIdx = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = options.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      onValueChange(options[nextIdx].value);
      btnRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`gui-segmented gui-segmented--${size} ${className}`.trim()}
    >
      {options.map((opt, index) => {
        const checked = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="gui-segmented-item"
            onClick={() => onValueChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
