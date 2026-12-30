import { AlertTriangle, Check, ShieldAlert, X } from 'lucide-react';
import { cn } from '../cn';

export interface BaseApprovalGateProps {
  action: string;
  description?: string;
  risk?: 'low' | 'medium' | 'high';
  status?: 'pending' | 'approved' | 'denied';
  details?: string;
  onApprove?: () => void;
  onDeny?: () => void;
  className?: string;
}

export function BaseApprovalGate({
  action,
  description,
  risk = 'medium',
  status = 'pending',
  details,
  onApprove,
  onDeny,
  className,
}: BaseApprovalGateProps) {
  const riskMeta = {
    low: { label: 'LOW RISK', tone: 'text-muted-foreground border-border' },
    medium: { label: 'MEDIUM RISK', tone: 'text-warning border-warning/50' },
    high: { label: 'HIGH RISK', tone: 'text-danger border-danger/60' },
  }[risk];

  return (
    <div
      role="region"
      aria-label={`Approval request: ${action}`}
      className={cn(
        'border border-border bg-surface rounded-md p-3.5',
        status === 'pending' && risk === 'high' && 'border-danger/60',
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {risk === 'high' ? (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">
                {action}
              </span>
              <span
                className={cn(
                  'rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider',
                  riskMeta.tone
                )}
              >
                {riskMeta.label}
              </span>
            </div>
            {description && (
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status === 'pending' ? (
            <>
              <button
                type="button"
                onClick={onDeny}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5',
                  'font-mono text-xs text-foreground hover:bg-surface-elevated hover:border-border-strong',
                  'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
                  'transition-colors cursor-pointer'
                )}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Deny</span>
              </button>
              <button
                type="button"
                onClick={onApprove}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-sm bg-accent px-3',
                  'font-mono text-xs font-medium text-accent-foreground hover:opacity-90',
                  'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
                  'transition-opacity cursor-pointer'
                )}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Approve</span>
              </button>
            </>
          ) : (
            <span
              className={cn(
                'font-mono text-[11px] uppercase tracking-wider px-2 py-1 rounded-sm border',
                status === 'approved'
                  ? 'border-success/40 text-success'
                  : 'border-danger/40 text-danger'
              )}
            >
              {status === 'approved' ? 'Approved' : 'Denied'}
            </span>
          )}
        </div>
      </div>

      {details && (
        <pre className="mt-3 overflow-x-auto rounded-sm border border-border bg-surface-elevated/60 p-2.5 font-mono text-[11px] text-muted-foreground whitespace-pre-wrap">
          {details}
        </pre>
      )}
    </div>
  );
}
