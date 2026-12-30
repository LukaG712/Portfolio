import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { Form as FormPrimitive } from "@base-ui/react/form";
import { cn } from "../cn";

export interface FormProps
  extends Omit<ComponentPropsWithoutRef<typeof FormPrimitive>, "children" | "onSubmit"> {
  errors?: Record<string, string | string[]>;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  className?: string;
}

/** Form container with error mapping built on @base-ui/react/form. */
export function Form({
  errors,
  onSubmit,
  children,
  className,
  ...props
}: FormProps) {
  return (
    <FormPrimitive
      errors={errors}
      onSubmit={(event) => {
        onSubmit?.(event);
      }}
      className={cn("flex w-full max-w-md flex-col gap-4", className)}
      {...props}
    >
      {children}
    </FormPrimitive>
  );
}

export interface FieldsetProps {
  legend: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** Semantic fieldset grouping built on @base-ui/react/fieldset. */
export function Fieldset({
  legend,
  description,
  children,
  className
}: FieldsetProps) {
  return (
    <FieldsetPrimitive.Root
      className={cn(
        "flex flex-col gap-3 rounded-md border border-border bg-surface p-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-border pb-2.5">
        <FieldsetPrimitive.Legend className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
          {legend}
        </FieldsetPrimitive.Legend>
        {description && (
          <p className="m-0 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </FieldsetPrimitive.Root>
  );
}
