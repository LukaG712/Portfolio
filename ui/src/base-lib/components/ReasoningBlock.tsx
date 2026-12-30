import React from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { ChevronRight, Clock, Cpu } from 'lucide-react';
import { cn } from '../cn';

export interface ReasoningBlockProps {
  title?: string;
  isStreaming?: boolean;
  durationMs?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function ReasoningBlock({
  title = 'Reasoning trace',
  isStreaming = false,
  durationMs,
  defaultOpen = false,
  open,
  onOpenChange,
  children,
  className,
}: ReasoningBlockProps) {
  return (
    <CollapsiblePrimitive.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn(
        'border border-border bg-surface rounded-md overflow-hidden',
        className
      )}
    >
      <CollapsiblePrimitive.Trigger
        className={cn(
          'group flex w-full items-center justify-between gap-3 px-3 py-2 text-left',
          'hover:bg-surface-elevated transition-colors cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-2px]'
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[panel-open]:rotate-90 motion-reduce:transition-none"
            aria-hidden="true"
          />
          <Cpu className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-mono text-xs text-foreground">
            {isStreaming ? `${title}...` : title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isStreaming && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-signal">
              Thinking
            </span>
          )}
          {typeof durationMs === 'number' && !isStreaming && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-dim-foreground tabular-nums">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formatDuration(durationMs)}
            </span>
          )}
        </div>
      </CollapsiblePrimitive.Trigger>

      <CollapsiblePrimitive.Panel className="bui-collapsible-panel border-t border-border bg-surface-elevated/40">
        <div className="px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground font-mono whitespace-pre-wrap">
          {children}
        </div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}
