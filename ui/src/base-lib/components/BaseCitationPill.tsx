import { Popover } from '@base-ui/react/popover';
import { ExternalLink } from 'lucide-react';
import { cn } from '../cn';

export interface BaseCitationPillProps {
  index: number | string;
  title: string;
  source: string;
  excerpt?: string;
  href?: string;
  className?: string;
}

export function BaseCitationPill({
  index,
  title,
  source,
  excerpt,
  href,
  className,
}: BaseCitationPillProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Citation ${index}: ${title}`}
        className={cn(
          'inline-flex h-5 items-center justify-center rounded-sm border border-border bg-surface-elevated px-1.5 align-baseline',
          'font-mono text-[10px] font-medium text-foreground hover:border-border-strong hover:text-signal',
          'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1',
          'transition-colors cursor-pointer',
          className
        )}
      >
        [{index}]
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" align="center" sideOffset={6} className="z-50">
          <Popover.Popup
            className={cn(
              'w-72 rounded-md border border-border-strong bg-surface-elevated p-3 text-foreground shadow-lg',
              'transition-all duration-150 origin-[var(--transform-origin)]',
              'data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
              'data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
              'motion-reduce:transition-none'
            )}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              {source}
            </div>
            <div className="mt-1 text-xs font-semibold text-foreground leading-snug">
              {title}
            </div>
            {excerpt && (
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed line-clamp-3">
                {excerpt}
              </p>
            )}
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-signal hover:underline"
              >
                <span>Open source</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
