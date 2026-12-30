import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "../cn";

export interface SwitchProps {
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Accessible toggle switch built on @base-ui/react/switch. */
export function Switch({
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled = false,
  className
}: SwitchProps) {
  return (
    <label
      className={cn(
        "flex items-start gap-3 select-none",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className
      )}
    >
      <SwitchPrimitive.Root
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onCheckedChange={(nextChecked) => onCheckedChange?.(nextChecked)}
        className="relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border-strong bg-surface p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[checked]:border-accent data-[checked]:bg-accent cursor-pointer disabled:cursor-not-allowed"
      >
        <SwitchPrimitive.Thumb className="block size-3.5 rounded-full bg-muted-foreground transition-transform duration-150 data-[checked]:translate-x-4 data-[checked]:bg-accent-foreground" />
      </SwitchPrimitive.Root>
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
