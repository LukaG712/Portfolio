import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cn } from "../cn";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  label?: string;
  className?: string;
}

/** Accessible separator built on @base-ui/react/separator. */
export function Divider({
  orientation = "horizontal",
  label,
  className
}: DividerProps) {
  if (orientation === "vertical") {
    return (
      <SeparatorPrimitive
        orientation="vertical"
        className={cn("inline-block h-5 w-px shrink-0 bg-border", className)}
      />
    );
  }

  if (label) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <SeparatorPrimitive className="h-px flex-1 bg-border" />
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim-foreground">
          {label}
        </span>
        <SeparatorPrimitive className="h-px flex-1 bg-border" />
      </div>
    );
  }

  return (
    <SeparatorPrimitive
      orientation="horizontal"
      className={cn("h-px w-full bg-border", className)}
    />
  );
}
