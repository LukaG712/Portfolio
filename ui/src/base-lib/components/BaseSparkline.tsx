import React from 'react';
import { cn } from '../cn';

export interface BaseSparklineProps {
  data: readonly number[];
  width?: number;
  height?: number;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  label?: string;
  showArea?: boolean;
  className?: string;
}

const TONE_STROKE: Record<NonNullable<BaseSparklineProps['tone']>, string> = {
  default: 'stroke-foreground',
  success: 'stroke-success',
  warning: 'stroke-warning',
  danger: 'stroke-danger',
};

const TONE_FILL: Record<NonNullable<BaseSparklineProps['tone']>, string> = {
  default: 'fill-foreground/10',
  success: 'fill-success/15',
  warning: 'fill-warning/15',
  danger: 'fill-danger/15',
};

export function BaseSparkline({
  data,
  width = 220,
  height = 48,
  tone = 'default',
  label = 'Metric trend',
  showArea = true,
  className,
}: BaseSparklineProps) {
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div
        role="img"
        aria-label={`${label}: no data`}
        className={cn(
          'inline-flex items-center justify-center rounded-sm border border-border px-3 py-2 font-mono text-xs text-dim-foreground',
          className
        )}
      >
        No data
      </div>
    );
  }

  const pad = 4;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;

  const coords = data.map((val, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : pad + (idx / (data.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (val - min) / span) * (height - pad * 2);
    return { x, y, val };
  });

  const polylinePoints = coords.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${coords[0].x},${height - pad} ${polylinePoints} ${coords[coords.length - 1].x},${height - pad}`;
  const activePoint = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || data.length <= 1) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverIdx(Math.round(ratio * (data.length - 1)));
  };

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <svg
        role="img"
        aria-label={label}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIdx(null)}
        className="overflow-visible cursor-crosshair"
      >
        {showArea && data.length > 1 && (
          <polygon points={areaPoints} className={TONE_FILL[tone]} />
        )}
        <polyline
          fill="none"
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
          className={TONE_STROKE[tone]}
        />
        {activePoint && (
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r={3}
            className="fill-signal stroke-surface"
            strokeWidth={1.5}
          />
        )}
      </svg>

      {activePoint && (
        <span className="font-mono text-xs text-foreground tabular-nums min-w-[3ch]">
          {activePoint.val}
        </span>
      )}
    </div>
  );
}
