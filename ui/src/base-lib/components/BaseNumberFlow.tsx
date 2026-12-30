import React from 'react';
import { cn } from '../cn';

export interface BaseNumberFlowProps {
  value: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function BaseNumberFlow({
  value,
  format,
  locale = 'en-US',
  durationMs = 420,
  prefix,
  suffix,
  className,
}: BaseNumberFlowProps) {
  const [displayValue, setDisplayValue] = React.useState(value);
  const previousRef = React.useRef(value);

  React.useEffect(() => {
    const startValue = previousRef.current;
    const endValue = value;
    if (startValue === endValue) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMs <= 0) {
      previousRef.current = endValue;
      setDisplayValue(endValue);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = easeOutExpo(progress);
      const next = startValue + (endValue - startValue) * eased;

      if (progress < 1) {
        setDisplayValue(next);
        frameId = requestAnimationFrame(step);
      } else {
        previousRef.current = endValue;
        setDisplayValue(endValue);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frameId);
      previousRef.current = endValue;
    };
  }, [value, durationMs]);

  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locale, format),
    [locale, format]
  );

  const roundedForDisplay =
    format?.maximumFractionDigits === 0 || !format
      ? Math.round(displayValue)
      : displayValue;

  return (
    <span className={cn('font-mono tabular-nums inline-flex items-baseline', className)}>
      {prefix && <span>{prefix}</span>}
      <span>{formatter.format(roundedForDisplay)}</span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
}
