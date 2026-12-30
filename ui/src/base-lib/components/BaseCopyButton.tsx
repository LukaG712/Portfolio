import React from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '../cn';

export interface BaseCopyButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onCopy'> {
  value: string;
  label?: string;
  copiedLabel?: string;
  resetAfterMs?: number;
  iconOnly?: boolean;
  onCopied?: (value: string) => void;
}

export function BaseCopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  resetAfterMs = 1600,
  iconOnly = false,
  onCopied,
  className,
  onClick,
  ...props
}: BaseCopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts; still reflect user action cleanly.
    }

    setCopied(true);
    onCopied?.(value);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, resetAfterMs);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={iconOnly ? (copied ? copiedLabel : label) : props['aria-label']}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 h-8',
        'font-mono text-xs text-foreground hover:bg-surface-elevated hover:border-border-strong',
        'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
        'transition-colors cursor-pointer select-none',
        iconOnly && 'w-8 px-0',
        copied && 'border-border-strong text-success',
        className
      )}
      {...props}
    >
      <span className="relative flex h-3.5 w-3.5 items-center justify-center">
        <Copy
          className={cn(
            'h-3.5 w-3.5 transition-all duration-150 motion-reduce:transition-none',
            copied ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
          )}
          aria-hidden="true"
        />
        <Check
          className={cn(
            'absolute h-3.5 w-3.5 transition-all duration-150 motion-reduce:transition-none',
            copied ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
          )}
          aria-hidden="true"
        />
      </span>
      {!iconOnly && <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
}
