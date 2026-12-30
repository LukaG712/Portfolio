import { useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import { cn } from "../cn";

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
}

export interface NotificationCenterProps {
  initialItems: readonly NotificationItem[];
  className?: string;
}

export function NotificationCenter({ initialItems, className }: NotificationCenterProps) {
  const [items, setItems] = useState<NotificationItem[]>([...initialItems]);
  const [onlyUnread, setOnlyUnread] = useState(false);

  const unreadCount = items.filter((i) => i.unread).length;
  const visible = onlyUnread ? items.filter((i) => i.unread) : items;

  const markAllRead = () => setItems((prev) => prev.map((i) => ({ ...i, unread: false })));
  const dismiss = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  return (
    <div className={cn("rounded-md border border-border bg-surface overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-elevated/50 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Bell className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold text-foreground">Notifications</span>
          <span className="rounded-sm border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {unreadCount} unread
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOnlyUnread((u) => !u)}
            className={cn(
              "rounded-sm border px-2 py-1 font-mono text-[10px] cursor-pointer",
              onlyUnread
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            )}
          >
            Unread only
          </button>
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-2 py-1 font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <CheckCheck className="h-3 w-3" aria-hidden="true" />
            <span>Mark all read</span>
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="p-6 text-center font-mono text-xs text-dim-foreground">
          No notifications to show.
        </div>
      ) : (
        <ul className="m-0 list-none divide-y divide-border p-0">
          {visible.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 px-3.5 py-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[1px]",
                    item.unread ? "bg-signal" : "bg-border-strong"
                  )}
                />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-medium text-foreground">{item.title}</span>
                    <span className="font-mono text-[10px] text-dim-foreground">{item.time}</span>
                  </div>
                  <p className="m-0 mt-0.5 text-xs text-muted-foreground">{item.body}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label={`Dismiss ${item.title}`}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-surface-elevated hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
