import { cn } from '../cn';

export interface TimelineItem {
  id: string;
  title: string;
  timestamp?: string;
  description?: string;
  status?: 'completed' | 'active' | 'pending' | 'error';
}

export interface TimelineProps {
  items: readonly TimelineItem[];
  className?: string;
}

const MARKER_CLASSES: Record<NonNullable<TimelineItem['status']>, string> = {
  completed: 'border-success bg-success',
  active: 'border-signal bg-signal',
  pending: 'border-border-strong bg-surface',
  error: 'border-danger bg-danger',
};

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn('relative m-0 list-none space-y-4 pl-5', className)}>
      <span
        aria-hidden="true"
        className="absolute left-[5px] top-1.5 bottom-1.5 w-px bg-border"
      />
      {items.map((item) => {
        const status = item.status ?? 'pending';
        return (
          <li key={item.id} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                'absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-[1px] border',
                MARKER_CLASSES[status]
              )}
            />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-foreground">{item.title}</span>
              {item.timestamp && (
                <time className="font-mono text-[11px] text-dim-foreground tabular-nums">
                  {item.timestamp}
                </time>
              )}
            </div>
            {item.description && (
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {item.description}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
