import React from 'react';
import { cn } from '../cn';

export interface BaseTiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTiltDeg?: number;
  children: React.ReactNode;
}

export function BaseTiltCard({
  maxTiltDeg = 6,
  children,
  className,
  onPointerMove,
  onPointerLeave,
  ...props
}: BaseTiltCardProps) {
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, hovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    setTilt({
      rx: Number((-py * maxTiltDeg * 2).toFixed(2)),
      ry: Number((px * maxTiltDeg * 2).toFixed(2)),
      hovered: true,
    });
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    setTilt({ rx: 0, ry: 0, hovered: false });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className={cn(
        'border border-border bg-surface rounded-md p-4',
        'transition-transform duration-150 ease-out motion-reduce:transition-none',
        tilt.hovered && 'border-border-strong bg-surface-elevated/50',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
