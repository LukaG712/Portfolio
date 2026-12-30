import React from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Terminal,
} from 'lucide-react';
import { cn } from '../cn';

export type ToolCallStatus = 'running' | 'success' | 'error';

export interface ToolCallCardProps {
  name: string;
  status: ToolCallStatus;
  durationMs?: number;
  summary?: string;
  input?: unknown;
  output?: unknown;
  defaultOpen?: boolean;
  className?: string;
}

function formatPayload(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function ToolCallCard({
  name,
  status,
  durationMs,
  summary,
  input,
  output,
  defaultOpen = false,
  className,
}: ToolCallCardProps) {
  const hasDetails = input !== undefined || output !== undefined;

  const statusMeta: Record<
    ToolCallStatus,
    { label: string; icon: React.ReactNode; tone: string }
  > = {
    running: {
      label: 'RUNNING',
      icon: (
        <Loader2
          className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none text-signal"
          aria-hidden="true"
        />
      ),
      tone: 'text-signal',
    },
    success: {
      label: 'OK',
      icon: <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />,
      tone: 'text-success',
    },
    error: {
      label: 'ERROR',
      icon: <AlertCircle className="h-3.5 w-3.5 text-danger" aria-hidden="true" />,
      tone: 'text-danger',
    },
  };

  const current = statusMeta[status];

  const headerContent = (
    <div className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left">
      <div className="flex items-center gap-2 min-w-0">
        {hasDetails ? (
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[panel-open]:rotate-90 motion-reduce:transition-none"
            aria-hidden="true"
          />
        ) : (
          <Terminal className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <span className="font-mono text-xs font-medium text-foreground truncate">
          {name}
        </span>
        {summary && (
          <span className="hidden sm:inline truncate text-xs text-muted-foreground">
            {summary}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {typeof durationMs === 'number' && (
          <span className="font-mono text-[11px] text-dim-foreground tabular-nums">
            {durationMs}ms
          </span>
        )}
        <span className={cn('inline-flex items-center gap-1 font-mono text-[10px]', current.tone)}>
          {current.icon}
          <span>{current.label}</span>
        </span>
      </div>
    </div>
  );

  if (!hasDetails) {
    return (
      <div className={cn('border border-border bg-surface rounded-md', className)}>
        {headerContent}
      </div>
    );
  }

  return (
    <CollapsiblePrimitive.Root
      defaultOpen={defaultOpen}
      className={cn(
        'border border-border bg-surface rounded-md overflow-hidden',
        className
      )}
    >
      <CollapsiblePrimitive.Trigger
        className={cn(
          'group w-full hover:bg-surface-elevated transition-colors cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-2px]'
        )}
      >
        {headerContent}
      </CollapsiblePrimitive.Trigger>

      <CollapsiblePrimitive.Panel className="bui-collapsible-panel border-t border-border bg-surface-elevated/40">
        <div className="divide-y divide-border font-mono text-[11px]">
          {input !== undefined && (
            <div className="p-3">
              <div className="mb-1 text-[10px] uppercase tracking-wider text-dim-foreground">
                Input
              </div>
              <pre className="m-0 overflow-x-auto text-muted-foreground whitespace-pre-wrap break-words">
                {formatPayload(input)}
              </pre>
            </div>
          )}
          {output !== undefined && (
            <div className="p-3">
              <div className="mb-1 text-[10px] uppercase tracking-wider text-dim-foreground">
                Output
              </div>
              <pre
                className={cn(
                  'm-0 overflow-x-auto whitespace-pre-wrap break-words',
                  status === 'error' ? 'text-danger' : 'text-foreground'
                )}
              >
                {formatPayload(output)}
              </pre>
            </div>
          )}
        </div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}
