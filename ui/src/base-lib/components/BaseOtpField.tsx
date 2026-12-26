import { useId } from "react";
import { OTPField } from "@base-ui/react/otp-field";
import { cn } from "../cn";

export interface BaseOtpFieldProps {
  label?: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/** One-time verification code input built on @base-ui/react/otp-field. */
export function BaseOtpField({
  label,
  length = 6,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className
}: BaseOtpFieldProps) {
  const id = useId();

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="font-mono text-xs font-medium text-muted-foreground"
        >
          {label}
        </label>
      )}
      <OTPField.Root
        id={id}
        length={length}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        onValueChange={(nextValue) => onValueChange?.(nextValue)}
        className="flex items-center gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <OTPField.Input
            key={index}
            aria-label={`Digit ${index + 1}`}
            className="size-10 rounded-sm border border-border-strong bg-surface text-center font-mono text-sm font-semibold tabular-nums text-foreground transition-colors focus-visible:border-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45"
          />
        ))}
      </OTPField.Root>
    </div>
  );
}
