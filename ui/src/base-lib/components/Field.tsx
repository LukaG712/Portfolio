import type { ChangeEventHandler } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "../cn";

export interface FieldProps {
  label: string;
  description?: string;
  error?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  type?: "text" | "email" | "password" | "url" | "search";
  className?: string;
}

/** Accessible labeled input field with description and error state. */
export function Field({
  label,
  description,
  error,
  invalid,
  required = false,
  disabled = false,
  placeholder,
  value,
  defaultValue,
  onChange,
  type = "text",
  className
}: FieldProps) {
  const isInvalid = Boolean(invalid || error);

  return (
    <FieldPrimitive.Root
      invalid={isInvalid}
      disabled={disabled}
      className={cn("flex w-full max-w-sm flex-col gap-1.5", className)}
    >
      <FieldPrimitive.Label className="font-mono text-xs font-medium text-foreground">
        {label}
        {required && (
          <span className="ml-1 text-signal" aria-hidden="true">
            *
          </span>
        )}
      </FieldPrimitive.Label>
      <FieldPrimitive.Control
        type={type}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        className={cn(
          "h-9 w-full rounded-sm border bg-surface px-3 font-mono text-[13px] text-foreground placeholder:text-dim-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45",
          isInvalid ? "border-danger" : "border-border-strong"
        )}
      />
      {description && !error && (
        <FieldPrimitive.Description className="m-0 text-xs text-muted-foreground">
          {description}
        </FieldPrimitive.Description>
      )}
      {error && (
        <FieldPrimitive.Error match className="m-0 font-mono text-xs text-danger">
          {error}
        </FieldPrimitive.Error>
      )}
    </FieldPrimitive.Root>
  );
}
