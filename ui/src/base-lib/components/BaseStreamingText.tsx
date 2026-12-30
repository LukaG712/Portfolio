import React from 'react';
import { cn } from '../cn';

export interface BaseStreamingTextProps {
  text: string;
  isStreaming?: boolean;
  speedMs?: number;
  onComplete?: () => void;
  showCursor?: boolean;
  className?: string;
}

export function BaseStreamingText({
  text,
  isStreaming = false,
  speedMs = 14,
  onComplete,
  showCursor = true,
  className,
}: BaseStreamingTextProps) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [visibleCount, setVisibleCount] = React.useState(() =>
    !isStreaming || speedMs <= 0 || prefersReducedMotion ? text.length : 0
  );

  React.useEffect(() => {
    if (!isStreaming || speedMs <= 0 || prefersReducedMotion) {
      setVisibleCount(text.length);
      return;
    }

    if (visibleCount >= text.length) {
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(text.length, prev + 2));
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [text, isStreaming, speedMs, visibleCount, prefersReducedMotion, onComplete]);

  React.useEffect(() => {
    if (!isStreaming) {
      setVisibleCount(text.length);
    }
  }, [text, isStreaming]);

  const displayed = text.slice(0, visibleCount);
  const stillRevealing = isStreaming && visibleCount < text.length;

  return (
    <span className={cn('whitespace-pre-wrap text-sm leading-relaxed text-foreground', className)}>
      {displayed}
      {(stillRevealing || (isStreaming && showCursor)) && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.12em] bg-signal align-baseline"
        />
      )}
    </span>
  );
}
