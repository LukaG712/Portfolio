import React from 'react';
import { cn } from '../cn';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-#*';

export interface BaseTextScrambleProps {
  text: string;
  trigger?: 'mount' | 'hover';
  durationMs?: number;
  className?: string;
}

export function BaseTextScramble({
  text,
  trigger = 'mount',
  durationMs = 450,
  className,
}: BaseTextScrambleProps) {
  const [display, setDisplay] = React.useState(text);
  const rafRef = React.useRef<number | null>(null);

  const runScramble = React.useCallback(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMs <= 0) {
      setDisplay(text);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const lockedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === ' ' || i < lockedCount) {
          next += ch;
        } else {
          next += GLYPHS[(i * 7 + Math.floor(elapsed / 28)) % GLYPHS.length];
        }
      }

      setDisplay(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [text, durationMs]);

  React.useEffect(() => {
    if (trigger === 'mount') {
      runScramble();
    } else {
      setDisplay(text);
    }
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [text, trigger, runScramble]);

  return (
    <span
      onMouseEnter={trigger === 'hover' ? runScramble : undefined}
      onFocus={trigger === 'hover' ? runScramble : undefined}
      className={cn('font-mono inline-block', className)}
    >
      {display}
    </span>
  );
}
