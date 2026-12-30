import React from 'react';
import { cn } from '../cn';

export interface StreamingTextProps {
  text: string;
  isStreaming?: boolean;
  speedMs?: number;
  onComplete?: () => void;
  showCursor?: boolean;
  className?: string;
}

export function StreamingText({
  text,
  isStreaming = false,
  speedMs = 14,
  onComplete,
  showCursor = true,
  className,
}: StreamingTextProps) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [visibleCount, setVisibleCount] = React.useState(() =>
    !isStreaming || speedMs <= 0 || prefersReducedMotion ? text.length : 0
  );
  const wasStreamingRef = React.useRef(isStreaming);

  React.useEffect(() => {
    if (isStreaming && !wasStreamingRef.current && speedMs > 0 && !prefersReducedMotion) {
      setVisibleCount(0);
    }
    wasStreamingRef.current = isStreaming;
  }, [isStreaming, speedMs, prefersReducedMotion]);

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

  const displayed = text.slice(0, visibleCount);
  const stillRevealing = isStreaming && visibleCount < text.length;

  return (
    <span className={cn('whitespace-pre-wrap text-sm leading-relaxed text-foreground', className)}>
      {displayed}
      {stillRevealing && showCursor && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.12em] bg-signal align-baseline"
        />
      )}
    </span>
  );
}
