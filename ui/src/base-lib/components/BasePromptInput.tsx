import React from 'react';
import { ArrowUp, Paperclip, Square } from 'lucide-react';
import { cn } from '../cn';

export interface BasePromptInputProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onSubmit'> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  isStreaming?: boolean;
  onStop?: () => void;
  submitLabel?: string;
  stopLabel?: string;
  toolbarLeft?: React.ReactNode;
  toolbarRight?: React.ReactNode;
  onAttach?: () => void;
  attachLabel?: string;
  maxRows?: number;
}

export const BasePromptInput = React.forwardRef<
  HTMLTextAreaElement,
  BasePromptInputProps
>(function BasePromptInput(
  {
    value,
    onValueChange,
    onSubmit,
    isStreaming = false,
    onStop,
    submitLabel = 'Send prompt',
    stopLabel = 'Stop generation',
    toolbarLeft,
    toolbarRight,
    onAttach,
    attachLabel = 'Attach file',
    maxRows = 6,
    placeholder = 'Ask anything or type / for commands...',
    disabled = false,
    className,
    onKeyDown,
    ...props
  },
  ref
) {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

  const setRefs = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  React.useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = 22;
    const maxHeight = maxRows * lineHeight + 16;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [value, maxRows]);

  const canSubmit = value.trim().length > 0 && !disabled && !isStreaming;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit?.(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col border border-border bg-surface rounded-md transition-colors',
        'focus-within:border-border-strong focus-within:ring-1 focus-within:ring-ring',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      <textarea
        ref={setRefs}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        aria-label={props['aria-label'] ?? 'Prompt input'}
        className={cn(
          'w-full resize-none bg-transparent px-3.5 pt-3 pb-2 text-sm leading-[22px] text-foreground',
          'placeholder:text-dim-foreground focus:outline-none'
        )}
        {...props}
      />

      <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1">
        <div className="flex items-center gap-1.5">
          {onAttach && (
            <button
              type="button"
              onClick={onAttach}
              disabled={disabled}
              aria-label={attachLabel}
              className={cn(
                'inline-flex h-7 w-7 items-center justify-center rounded-sm border border-transparent',
                'text-muted-foreground hover:text-foreground hover:bg-surface-elevated',
                'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1',
                'transition-colors cursor-pointer'
              )}
            >
              <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {toolbarLeft}
        </div>

        <div className="flex items-center gap-2">
          {toolbarRight}
          <span className="hidden sm:inline font-mono text-[10px] text-dim-foreground select-none">
            {isStreaming ? 'STREAMING' : 'ENTER ↵'}
          </span>

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={stopLabel}
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-sm border border-border-strong bg-surface-elevated px-2.5',
                'font-mono text-[11px] font-medium text-foreground hover:bg-surface-hover',
                'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1',
                'transition-colors cursor-pointer'
              )}
            >
              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              aria-label={submitLabel}
              className={cn(
                'inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors',
                'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1',
                canSubmit
                  ? 'bg-accent text-accent-foreground hover:opacity-90 cursor-pointer'
                  : 'bg-surface-elevated text-dim-foreground border border-border cursor-not-allowed'
              )}
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
