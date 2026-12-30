import React from 'react';
import { cn } from '../cn';

export interface HoldButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onProgress'> {
  holdDurationMs?: number;
  onComplete: () => void;
  holdingLabel?: string;
  completedLabel?: string;
  variant?: 'default' | 'destructive';
}

export function HoldButton({
  holdDurationMs = 1200,
  onComplete,
  holdingLabel,
  completedLabel,
  variant = 'destructive',
  children = 'Hold to confirm',
  disabled = false,
  className,
  ...props
}: HoldButtonProps) {
  const [progress, setProgress] = React.useState(0);
  const [holding, setHolding] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  const rafRef = React.useRef<number | null>(null);
  const startRef = React.useRef<number>(0);
  const resetTimerRef = React.useRef<number | null>(null);

  const clearAnimation = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      clearAnimation();
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, [clearAnimation]);

  const startHold = () => {
    if (disabled || completed) return;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const ratio = Math.min(elapsed / holdDurationMs, 1);
      setProgress(ratio);

      if (ratio >= 1) {
        clearAnimation();
        setHolding(false);
        setCompleted(true);
        onComplete();
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
        }
        resetTimerRef.current = window.setTimeout(() => {
          setCompleted(false);
          setProgress(0);
          resetTimerRef.current = null;
        }, 1200);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    clearAnimation();
    setHolding(false);
    if (!completed) {
      setProgress(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !holding) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      cancelHold();
    }
  };

  const activeText = completed
    ? completedLabel ?? 'Confirmed'
    : holding
      ? holdingLabel ?? children
      : children;

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className={cn(
        'relative inline-flex h-9 items-center justify-center overflow-hidden rounded-sm border px-4',
        'font-mono text-xs font-medium select-none cursor-pointer transition-colors',
        'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        variant === 'destructive'
          ? 'border-danger/60 bg-surface text-danger hover:border-danger'
          : 'border-border-strong bg-surface text-foreground hover:bg-surface-elevated',
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-0 left-0 pointer-events-none transition-none',
          variant === 'destructive' ? 'bg-danger/15' : 'bg-accent/15'
        )}
        style={{ width: `${progress * 100}%` }}
      />
      <span className="relative z-10 flex items-center gap-2">
        <span>{activeText}</span>
        {holding && (
          <span className="text-[10px] opacity-80 tabular-nums">
            {Math.round(progress * 100)}%
          </span>
        )}
      </span>
    </button>
  );
}
