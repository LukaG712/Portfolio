export interface OdometerTextProps {
  text: string;
  active?: boolean;
  className?: string;
}

export function OdometerText({
  text,
  active = false,
  className = ""
}: OdometerTextProps) {
  const chars = Array.from(text);

  return (
    <span
      className={`gui-odometer ${active ? "gui-odometer--active" : ""} ${className}`.trim()}
      aria-label={text}
    >
      <span aria-hidden="true" style={{ display: "inline-flex" }}>
        {chars.map((char, index) => (
          <span key={`${index}-${char}`} className="gui-odo-char">
            <span className="gui-odo-stack">
              <span>{char === " " ? "\u00A0" : char}</span>
              <span>{char === " " ? "\u00A0" : char}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
