import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "../cn";

export interface TaskListItem {
  id: string;
  title: string;
  done: boolean;
  priority?: "low" | "med" | "high";
}

export interface TaskListProps {
  initialTasks: readonly TaskListItem[];
  title?: string;
  className?: string;
}

const PRIORITY_STYLE: Record<NonNullable<TaskListItem["priority"]>, string> = {
  low: "border-border text-dim-foreground",
  med: "border-warning/50 text-warning",
  high: "border-danger/50 text-danger"
};

export function TaskList({ initialTasks, title = "Sprint Tasks", className }: TaskListProps) {
  const [tasks, setTasks] = useState<TaskListItem[]>([...initialTasks]);
  const [draft, setDraft] = useState("");

  const toggle = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const addTask = () => {
    const clean = draft.trim();
    if (!clean) return;
    setTasks((prev) => [...prev, { id: `task-${Date.now()}`, title: clean, done: false, priority: "med" }]);
    setDraft("");
  };

  const completed = tasks.filter((t) => t.done).length;

  return (
    <div className={cn("rounded-md border border-border bg-surface overflow-hidden", className)}>
      <div className="flex items-center justify-between border-b border-border bg-surface-elevated/50 px-3.5 py-2.5">
        <span className="font-mono text-xs font-semibold text-foreground">{title}</span>
        <span className="font-mono text-[11px] text-dim-foreground tabular-nums">
          {completed}/{tasks.length} done
        </span>
      </div>

      <ul className="m-0 list-none divide-y divide-border p-0">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => toggle(task.id)}
              aria-pressed={task.done}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
            >
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors",
                  task.done
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border-strong bg-surface"
                )}
              >
                {task.done && <Check className="h-3 w-3" aria-hidden="true" />}
              </span>
              <span
                className={cn(
                  "text-xs truncate",
                  task.done ? "line-through text-dim-foreground" : "text-foreground"
                )}
              >
                {task.title}
              </span>
            </button>

            {task.priority && (
              <span
                className={cn(
                  "rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase shrink-0",
                  PRIORITY_STYLE[task.priority]
                )}
              >
                {task.priority}
              </span>
            )}
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addTask();
        }}
        className="flex items-center gap-2 border-t border-border p-2.5"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add task..."
          aria-label="New task title"
          className="h-8 flex-1 rounded-sm border border-border bg-surface-elevated px-2.5 font-mono text-xs text-foreground placeholder:text-dim-foreground focus:border-border-strong focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add task"
          className="inline-flex h-8 items-center gap-1 rounded-sm bg-accent px-2.5 font-mono text-xs font-medium text-accent-foreground cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>
    </div>
  );
}
