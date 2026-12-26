import type { ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../cn";

export const baseButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-sm border font-mono font-medium tracking-wide leading-none select-none cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45 disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-foreground border-accent hover:opacity-90",
        secondary:
          "bg-surface text-foreground border-border-strong hover:bg-surface-hover hover:border-muted-foreground",
        ghost:
          "bg-transparent text-foreground border-transparent hover:bg-surface hover:border-border",
        danger:
          "bg-danger/15 text-danger border-danger hover:bg-danger hover:text-white"
      },
      size: {
        sm: "h-[30px] px-2.5 text-xs",
        md: "h-9 px-3.5 text-[13px]",
        lg: "h-11 px-4.5 text-sm"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

export type BaseButtonVariant = NonNullable<
  VariantProps<typeof baseButtonVariants>["variant"]
>;
export type BaseButtonSize = NonNullable<
  VariantProps<typeof baseButtonVariants>["size"]
>;

export interface BaseButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof baseButtonVariants> {
  loading?: boolean;
}

/** CVA-styled button with loading state and @gosseye/ui token parity. */
export function BaseButton({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  type = "button",
  ...props
}: BaseButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(baseButtonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
