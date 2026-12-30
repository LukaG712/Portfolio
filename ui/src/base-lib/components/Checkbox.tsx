import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import { cn } from "../cn";

export interface CheckboxProps {
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Accessible checkbox with indeterminate support built on @base-ui/react/checkbox. */
export function Checkbox({
  label,
  description,
  checked,
  defaultChecked,
  indeterminate = false,
  onCheckedChange,
  disabled = false,
  className
}: CheckboxProps) {
  return (
    <label
      className={cn(
        "flex items-start gap-2.5 select-none",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className
      )}
    >
      <CheckboxPrimitive.Root
        checked={checked}
        defaultChecked={defaultChecked}
        indeterminate={indeterminate}
        disabled={disabled}
        onCheckedChange={(nextChecked) => onCheckedChange?.(nextChecked)}
        className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface text-accent-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[checked]:border-accent data-[checked]:bg-accent data-[indeterminate]:border-accent data-[indeterminate]:bg-accent cursor-pointer disabled:cursor-not-allowed"
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center">
          {indeterminate ? (
            <Minus className="size-3" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
          )}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <span className="flex flex-col gap-0.5">
        <span className="font-mono text-[13px] font-medium text-foreground">
          {label}
        </span>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </span>
    </label>
  );
}
