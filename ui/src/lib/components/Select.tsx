import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent
} from "react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  id?: string;
}

export function Select({
  options,
  value,
  onValueChange,
  placeholder = "Select an option",
  label,
  disabled = false,
  id
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const selectedIdx = options.findIndex((opt) => opt.value === value && !opt.disabled);
    if (selectedIdx >= 0) return selectedIdx;
    return options.findIndex((opt) => !opt.disabled);
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const findNextEnabledIndex = (start: number, step: 1 | -1) => {
    if (options.length === 0) return -1;
    let idx = start;
    for (let i = 0; i < options.length; i += 1) {
      idx = (idx + step + options.length) % options.length;
      if (!options[idx].disabled) return idx;
    }
    return -1;
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const commitOption = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onValueChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
        const selectedIdx = options.findIndex((opt) => opt.value === value && !opt.disabled);
        setActiveIndex(selectedIdx >= 0 ? selectedIdx : findNextEnabledIndex(-1, 1));
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => findNextEnabledIndex(prev, 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => findNextEnabledIndex(prev < 0 ? 0 : prev, -1));
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(findNextEnabledIndex(-1, 1));
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(findNextEnabledIndex(0, -1));
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (activeIndex >= 0) commitOption(activeIndex);
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      const char = event.key.toLowerCase();
      const matchIdx = options.findIndex(
        (opt) => !opt.disabled && opt.label.toLowerCase().startsWith(char)
      );
      if (matchIdx >= 0) setActiveIndex(matchIdx);
    }
  };

  const activeDescendant =
    open && activeIndex >= 0 ? `${triggerId}-opt-${activeIndex}` : undefined;

  return (
    <div ref={containerRef} className="gui-select">
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendant}
        disabled={disabled}
        className="gui-select-trigger"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
      >
        <span className={selectedOption ? undefined : "gui-select-placeholder"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          className={`gui-select-chevron ${open ? "gui-select-chevron--open" : ""}`.trim()}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label ?? placeholder}
          className="gui-select-listbox"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li
                key={option.value}
                id={`${triggerId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                className={[
                  "gui-select-option",
                  isActive ? "gui-select-option--active" : "",
                  isSelected ? "gui-select-option--selected" : "",
                  option.disabled ? "gui-select-option--disabled" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                onMouseEnter={() => {
                  if (!option.disabled) setActiveIndex(index);
                }}
                onMouseDown={(event) => {
                  event.preventDefault();
                  commitOption(index);
                }}
              >
                <span>{option.label}</span>
                {isSelected && <span aria-hidden="true">✓</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
