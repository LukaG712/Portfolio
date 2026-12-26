import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Fieldset } from "@base-ui/react/fieldset";
import { Form } from "@base-ui/react/form";
import { cn } from "../cn";

export interface BaseFormProps
  extends Omit<ComponentPropsWithoutRef<typeof Form>, "children" | "onSubmit"> {
  errors?: Record<string, string | string[]>;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  className?: string;
}

/** Form container with error mapping built on @base-ui/react/form. */
export function BaseForm({
  errors,
  onSubmit,
  children,
  className,
  ...props
}: BaseFormProps) {
  return (
    <Form
      errors={errors}
      onSubmit={(event) => {
        onSubmit?.(event);
      }}
      className={cn("flex w-full max-w-md flex-col gap-4", className)}
      {...props}
    >
      {children}
    </Form>
  );
}

export interface BaseFieldsetProps {
  legend: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** Semantic fieldset grouping built on @base-ui/react/fieldset. */
export function BaseFieldset({
  legend,
  description,
  children,
  className
}: BaseFieldsetProps) {
  return (
    <Fieldset.Root
      className={cn(
        "flex flex-col gap-3 rounded-md border border-border bg-surface p-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-border pb-2.5">
        <Fieldset.Legend className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
          {legend}
        </Fieldset.Legend>
        {description && (
          <p className="m-0 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </Fieldset.Root>
  );
}
