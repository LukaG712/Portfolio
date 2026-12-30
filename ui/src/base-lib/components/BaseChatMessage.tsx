import React from 'react';
import { cn } from '../cn';

export interface BaseChatMessageProps {
  role: 'user' | 'assistant' | 'system';
  author?: string;
  timestamp?: string;
  attachments?: readonly string[];
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const ROLE_LABELS: Record<BaseChatMessageProps['role'], string> = {
  user: 'USER',
  assistant: 'ASSISTANT',
  system: 'SYSTEM',
};

export function BaseChatMessage({
  role,
  author,
  timestamp,
  attachments,
  actions,
  children,
  className,
}: BaseChatMessageProps) {
  return (
    <article
      aria-label={`${author ?? ROLE_LABELS[role]} message`}
      className={cn(
        'border border-border rounded-md px-4 py-3 transition-colors',
        role === 'user' ? 'bg-surface-elevated/60' : 'bg-surface',
        role === 'system' && 'border-dashed',
        className
      )}
    >
      <header className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn(
              'font-mono text-[10px] uppercase tracking-[0.12em]',
              role === 'assistant' ? 'text-signal' : 'text-dim-foreground'
            )}
          >
            {author ?? ROLE_LABELS[role]}
          </span>
          {timestamp && (
            <time className="font-mono text-[10px] text-dim-foreground tabular-nums">
              {timestamp}
            </time>
          )}
        </div>

        {actions && <div className="flex items-center gap-1.5 shrink-0">{actions}</div>}
      </header>

      <div className="text-sm leading-relaxed text-foreground">{children}</div>

      {attachments && attachments.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-border pt-2">
          {attachments.map((file) => (
            <span
              key={file}
              className="inline-flex items-center rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
            >
              {file}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
