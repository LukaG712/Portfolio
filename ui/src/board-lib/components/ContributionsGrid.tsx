import { useState } from "react";
import { cn } from "../cn";

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionsGridProps {
  days: readonly ContributionDay[];
  title?: string;
  className?: string;
}

const LEVEL_FILL: Record<ContributionDay["level"], string> = {
  0: "bg-surface-elevated",
  1: "bg-foreground/25",
  2: "bg-foreground/50",
  3: "bg-foreground/75",
  4: "bg-signal"
};

export function ContributionsGrid({
  days,
  title = "Activity Matrix",
  className
}: ContributionsGridProps) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null);

  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="font-semibold text-foreground">{title}</span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {hovered ? `${hovered.date}: ${hovered.count} events` : `${days.length} days`}
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-1 shrink-0">
            {week.map((day) => (
              <button
                key={day.date}
                type="button"
                aria-label={`${day.date}: ${day.count} events`}
                onMouseEnter={() => setHovered(day)}
                onFocus={() => setHovered(day)}
                className={cn(
                  "h-3 w-3 rounded-[1px] border border-border/50 transition-transform hover:scale-110 cursor-pointer",
                  LEVEL_FILL[day.level]
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
