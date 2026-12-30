import { cn } from '../cn';

export interface BaseStepperItem {
  id: string;
  label: string;
  detail?: string;
  status: 'completed' | 'current' | 'upcoming' | 'error';
}

export interface BaseStatusStepperProps {
  steps: readonly BaseStepperItem[];
  activeIndex?: number;
  onStepSelect?: (index: number) => void;
  className?: string;
}

export function BaseStatusStepper({
  steps,
  activeIndex,
  onStepSelect,
  className,
}: BaseStatusStepperProps) {
  return (
    <ol
      className={cn(
        'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4',
        className
      )}
    >
      {steps.map((step, idx) => {
        const isSelected = activeIndex === idx || step.status === 'current';
        const statusTone = {
          completed: 'border-success/50 text-success',
          current: 'border-signal text-signal',
          upcoming: 'border-border text-dim-foreground',
          error: 'border-danger/60 text-danger',
        }[step.status];

        const content = (
          <div className="flex flex-col text-left">
            <div className="flex items-center justify-between gap-2">
              <span className={cn('font-mono text-[10px] uppercase tracking-wider', statusTone)}>
                {String(idx + 1).padStart(2, '0')} · {step.status}
              </span>
            </div>
            <div className="mt-1 text-xs font-medium text-foreground">{step.label}</div>
            {step.detail && (
              <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {step.detail}
              </div>
            )}
          </div>
        );

        const baseClasses = cn(
          'rounded-md border bg-surface px-3 py-2.5 transition-colors',
          isSelected ? 'border-border-strong bg-surface-elevated/60' : 'border-border'
        );

        return (
          <li key={step.id}>
            {onStepSelect ? (
              <button
                type="button"
                onClick={() => onStepSelect(idx)}
                aria-current={isSelected ? 'step' : undefined}
                className={cn(
                  baseClasses,
                  'w-full cursor-pointer hover:border-border-strong',
                  'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2'
                )}
              >
                {content}
              </button>
            ) : (
              <div aria-current={isSelected ? 'step' : undefined} className={baseClasses}>
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
