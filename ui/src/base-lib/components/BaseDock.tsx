import React from 'react';
import { cn } from '../cn';

export interface BaseDockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onSelect?: () => void;
}

export interface BaseDockProps {
  items: readonly BaseDockItem[];
  ariaLabel?: string;
  className?: string;
}

export function BaseDock({ items, ariaLabel = 'Command dock', className }: BaseDockProps) {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getScale = (idx: number) => {
    if (prefersReducedMotion || hoveredIndex === null) return 1;
    const distance = Math.abs(idx - hoveredIndex);
    if (distance === 0) return 1.16;
    if (distance === 1) return 1.07;
    return 1;
  };

  return (
    <nav
      aria-label={ariaLabel}
      onPointerLeave={() => setHoveredIndex(null)}
      className={cn(
        'inline-flex items-end gap-1.5 rounded-md border border-border bg-surface p-1.5',
        className
      )}
    >
      {items.map((item, idx) => {
        const scale = getScale(idx);
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-pressed={item.active}
            onPointerEnter={() => setHoveredIndex(idx)}
            onClick={item.onSelect}
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'bottom center',
            }}
            className={cn(
              'group relative inline-flex h-9 w-9 items-center justify-center rounded-sm border',
              'transition-transform duration-150 ease-out motion-reduce:transition-none cursor-pointer',
              'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
              item.active
                ? 'border-border-strong bg-accent text-accent-foreground'
                : 'border-border bg-surface-elevated text-foreground hover:border-border-strong'
            )}
          >
            {item.icon}
            <span
              role="tooltip"
              className={cn(
                'pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap',
                'rounded-sm border border-border-strong bg-surface-elevated px-1.5 py-0.5',
                'font-mono text-[10px] text-foreground opacity-0 transition-opacity',
                'group-hover:opacity-100 group-focus-visible:opacity-100'
              )}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
