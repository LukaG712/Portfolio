import React from 'react';
import { cn } from '../cn';

export interface BaseSegmentedOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface BaseSegmentedSwitchProps<T extends string = string> {
  options: readonly BaseSegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function BaseSegmentedSwitch<T extends string = string>({
  options,
  value,
  onValueChange,
  ariaLabel = 'Segmented switch',
  size = 'md',
  className,
}: BaseSegmentedSwitchProps<T>) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = React.useState<{ left: number; width: number } | null>(
    null
  );

  const activeIndex = options.findIndex((o) => o.value === value);

  const measure = React.useCallback(() => {
    const container = containerRef.current;
    const activeBtn = buttonRefs.current[activeIndex];
    if (!container || !activeBtn) {
      setIndicator(null);
      return;
    }
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
    });
  }, [activeIndex]);

  React.useLayoutEffect(() => {
    measure();
  }, [measure, options.length]);

  React.useEffect(() => {
    if (typeof ResizeObserver === 'undefined' || !containerRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [measure]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const enabled = options
      .map((opt, idx) => ({ opt, idx }))
      .filter(({ opt }) => !opt.disabled);
    if (enabled.length === 0) return;

    const currentPos = enabled.findIndex(({ opt }) => opt.value === value);
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextPos =
      currentPos === -1
        ? 0
        : (currentPos + delta + enabled.length) % enabled.length;
    const target = enabled[nextPos];
    onValueChange(target.opt.value);
    buttonRefs.current[target.idx]?.focus();
  };

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        'relative inline-flex items-center rounded-sm border border-border bg-surface p-0.5',
        className
      )}
    >
      {indicator && indicator.width > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 bottom-0.5 rounded-[2px] bg-accent transition-all duration-150 ease-out motion-reduce:transition-none"
          style={{
            left: indicator.left,
            width: indicator.width,
          }}
        />
      )}

      {options.map((option, idx) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={option.disabled}
            onClick={() => onValueChange(option.value)}
            className={cn(
              'relative z-10 inline-flex items-center justify-center rounded-[2px] font-mono transition-colors cursor-pointer select-none',
              'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              size === 'sm' ? 'h-7 px-2.5 text-[11px]' : 'h-8 px-3 text-xs',
              selected
                ? 'text-accent-foreground font-medium'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
