export interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
}

export interface TimelineProps {
  items: TimelineItem[];
}

export function Timeline({ items }: TimelineProps) {
  return (
    <ul className="gui-timeline">
      {items.map((item) => (
        <li key={item.id} className="gui-timeline-item">
          <span className="gui-timeline-dot" aria-hidden="true" />
          <div className="gui-timeline-head">
            <strong style={{ fontSize: 14 }}>{item.title}</strong>
            <span className="gui-timeline-time">{item.timestamp}</span>
          </div>
          {item.description && (
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--ui-ink-muted)" }}>
              {item.description}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
