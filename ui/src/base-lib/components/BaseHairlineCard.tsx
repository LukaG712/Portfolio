import React from 'react';
import { cn } from '../cn';

export interface BaseHairlineCardProps extends React.HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title?: string;
  meta?: React.ReactNode;
  interactive?: boolean;
}

export function BaseHairlineCard({
  eyebrow,
  title,
  meta,
  interactive = false,
  className,
  children,
  ...props
}: BaseHairlineCardProps) {
  return (
    <div
      className={cn(
        'border border-border bg-surface rounded-md p-4 transition-colors',
        interactive && 'hover:border-border-strong hover:bg-surface-elevated/60',
        className
      )}
      {...props}
    >
      {(eyebrow || title || meta) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow && (
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim-foreground">
                {eyebrow}
              </div>
            )}
            {title && (
              <h3 className="mt-0.5 text-sm font-semibold text-foreground truncate">
                {title}
              </h3>
            )}
          </div>
          {meta && (
            <div className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {meta}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
