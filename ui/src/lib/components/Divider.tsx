export interface DividerProps {
  label?: string;
  orientation?: "horizontal" | "vertical";
}

export function Divider({
  label,
  orientation = "horizontal"
}: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={`gui-divider ${
        orientation === "vertical" ? "gui-divider--vertical" : ""
      }`.trim()}
    >
      {orientation === "horizontal" && label ? <span>{label}</span> : null}
    </div>
  );
}
