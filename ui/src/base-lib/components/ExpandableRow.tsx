import React from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { ChevronRight } from 'lucide-react';
import { cn } from '../cn';

export interface ExpandableRowProps {
  title: string;
  subtitle?: string;
  meta?: React.ReactNode;
  status?: 'default' | 'success' | 'warning' | 'danger';
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

const STATUS_DOT: Record<NonNullable<ExpandableRowProps['status']>, string> = {
  default: 'bg-dim-foreground',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

export function ExpandableRow({
  title,
  subtitle,
  meta,
  status = 'default',
  defaultOpen = false,
  children,
  className,
}: ExpandableRowProps) {
  return (
    <CollapsiblePrimitive.Root
      defaultOpen={defaultOpen}
      className={cn('border border-border bg-surface rounded-md overflow-hidden', className)}
    >
      <CollapsiblePrimitive.Trigger
        className={cn(
          'group flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left',
          'hover:bg-surface-elevated transition-colors cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-2px]'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[panel-open]:rotate-90 motion-reduce:transition-none"
            aria-hidden="true"
          />
          <span
            aria-hidden="true"
            className={cn('h-2 w-2 shrink-0 rounded-[1px]', STATUS_DOT[status])}
          />
          <div className="min-w-0">
            <div className="text-xs font-medium text-foreground truncate">{title}</div>
            {subtitle && (
              <div className="font-mono text-[11px] text-dim-foreground truncate">
                {subtitle}
              </div>
            )}
          </div>
        </div>
        {meta && (
          <div className="shrink-0 font-mono text-[11px] text-muted-foreground">{meta}</div>
        )}
      </CollapsiblePrimitive.Trigger>

      <CollapsiblePrimitive.Panel className="bui-collapsible-panel border-t border-border bg-surface-elevated/40">
        <div className="px-3.5 py-3 text-xs text-muted-foreground leading-relaxed">
          {children}
        </div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}
