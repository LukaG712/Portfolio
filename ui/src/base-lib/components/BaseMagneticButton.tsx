import React from 'react';
import { cn } from '../cn';

export interface BaseMagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export const BaseMagneticButton = React.forwardRef<
  HTMLButtonElement,
  BaseMagneticButtonProps
>(function BaseMagneticButton(
  {
    strength = 0.25,
    variant = 'secondary',
    disabled = false,
    className,
    children,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref
) {
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const clampedStrength = Math.max(0, Math.min(strength, 0.6));

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(e);
    if (disabled) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    const maxOffset = 8;

    setOffset({
      x: Math.max(-maxOffset, Math.min(maxOffset, relX * clampedStrength)),
      y: Math.max(-maxOffset, Math.min(maxOffset, relY * clampedStrength)),
    });
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(e);
    setOffset({ x: 0, y: 0 });
  };

  const variantClasses: Record<NonNullable<BaseMagneticButtonProps['variant']>, string> = {
    primary: 'bg-accent text-accent-foreground border border-accent hover:opacity-90',
    secondary:
      'bg-surface text-foreground border border-border hover:border-border-strong hover:bg-surface-elevated',
    ghost: 'bg-transparent text-foreground border border-transparent hover:bg-surface-elevated',
  };

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={cn(
        'inline-flex h-9 items-center justify-center gap-2 rounded-sm px-4',
        'font-mono text-xs font-medium select-none cursor-pointer',
        'transition-transform duration-150 ease-out motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
