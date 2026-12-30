import { cn } from '../cn';

export interface BaseDiffLine {
  type: 'context' | 'add' | 'remove';
  content: string;
  oldLine?: number;
  newLine?: number;
}

export interface BaseCodeDiffProps {
  filename?: string;
  lines: readonly BaseDiffLine[];
  className?: string;
}

export function BaseCodeDiff({ filename, lines, className }: BaseCodeDiffProps) {
  const additions = lines.filter((l) => l.type === 'add').length;
  const deletions = lines.filter((l) => l.type === 'remove').length;

  return (
    <div className={cn('border border-border bg-surface rounded-md overflow-hidden', className)}>
      {filename && (
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-elevated/60 px-3 py-2">
          <span className="font-mono text-xs text-foreground truncate">{filename}</span>
          <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums shrink-0">
            <span className="text-success">+{additions}</span>
            <span className="text-danger">-{deletions}</span>
          </div>
        </div>
      )}

      <div className="overflow-x-auto font-mono text-xs leading-6">
        {lines.map((line, idx) => {
          const marker = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
          return (
            <div
              key={`${idx}-${line.type}`}
              className={cn(
                'grid grid-cols-[2.5rem_2.5rem_1.25rem_1fr] px-2',
                line.type === 'add' && 'bg-success/10 text-success',
                line.type === 'remove' && 'bg-danger/10 text-danger',
                line.type === 'context' && 'text-muted-foreground'
              )}
            >
              <span className="select-none pr-2 text-right text-[10px] text-dim-foreground tabular-nums">
                {line.oldLine ?? ''}
              </span>
              <span className="select-none pr-2 text-right text-[10px] text-dim-foreground tabular-nums">
                {line.newLine ?? ''}
              </span>
              <span className="select-none text-center">{marker}</span>
              <span className="whitespace-pre pr-3">{line.content}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
