import type { ChangeEventHandler } from "react";
import { Field } from "@base-ui/react/field";
import { cn } from "../cn";

export interface BaseFieldProps {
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
export function BaseField({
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
}: BaseFieldProps) {
  const isInvalid = Boolean(invalid || error);

  return (
    <Field.Root
      invalid={isInvalid}
      disabled={disabled}
      className={cn("flex w-full max-w-sm flex-col gap-1.5", className)}
    >
      <Field.Label className="font-mono text-xs font-medium text-foreground">
        {label}
        {required && (
          <span className="ml-1 text-signal" aria-hidden="true">
            *
          </span>
        )}
      </Field.Label>
      <Field.Control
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
        <Field.Description className="m-0 text-xs text-muted-foreground">
          {description}
        </Field.Description>
      )}
      {error && (
        <Field.Error match className="m-0 font-mono text-xs text-danger">
          {error}
        </Field.Error>
      )}
    </Field.Root>
  );
}
