import type { ReactNode } from 'react';
import { cn } from '../cn';

export interface BaseKpiItem {
  label: string;
  value: ReactNode;
  detail?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}

export interface BaseKpiStripProps {
  items: readonly BaseKpiItem[];
  className?: string;
}

export function BaseKpiStrip({ items, className }: BaseKpiStripProps) {
  const toneClasses: Record<NonNullable<BaseKpiItem['tone']>, string> = {
    default: 'text-foreground',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
  };

  return (
    <dl
      className={cn(
        'grid border border-border bg-surface rounded-md divide-y sm:divide-y-0 sm:divide-x divide-border',
        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
        className
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim-foreground">
            {item.label}
          </dt>
          <dd
            className={cn(
              'mt-1 font-mono text-lg font-semibold tabular-nums',
              toneClasses[item.tone ?? 'default']
            )}
          >
            {item.value}
          </dd>
          {item.detail && (
            <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              {item.detail}
            </div>
          )}
        </div>
      ))}
    </dl>
  );
}
