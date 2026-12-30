import { useState } from "react";
import { ArrowUp, Plus } from "lucide-react";
import { cn } from "../cn";

export interface AgentChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export interface AgentChatThread {
  id: string;
  title: string;
  messages: AgentChatMessageItem[];
}

export interface AgentChatProps {
  initialThreads?: AgentChatThread[];
  onSendMessage?: (threadId: string, text: string) => Promise<string> | string;
  className?: string;
}

const DEFAULT_THREADS: AgentChatThread[] = [
  {
    id: "t1",
    title: "Bundle & Token Audit",
    messages: [
      { id: "m1", role: "user", content: "Summarize Board UI chart bundle size.", timestamp: "12:04" },
      {
        id: "m2",
        role: "assistant",
        content: "All 6 SVG chart primitives compile with zero external charting dependencies.",
        timestamp: "12:04"
      }
    ]
  },
  {
    id: "t2",
    title: "Quota Alerts",
    messages: [
      { id: "m3", role: "user", content: "Check token limits for worker-02.", timestamp: "11:48" },
      { id: "m4", role: "assistant", content: "worker-02 is at 68% of its 250k daily token quota.", timestamp: "11:48" }
    ]
  }
];

export function AgentChat({
  initialThreads = DEFAULT_THREADS,
  onSendMessage,
  className
}: AgentChatProps) {
  const [threads, setThreads] = useState<AgentChatThread[]>(initialThreads);
  const [activeId, setActiveId] = useState<string>(initialThreads[0]?.id ?? "t1");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0];

  const handleSend = async () => {
    const clean = draft.trim();
    if (!clean || !activeThread || sending) return;

    const userMsg: AgentChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
      timestamp: "now"
    };

    setThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, messages: [...t.messages, userMsg] } : t))
    );
    setDraft("");
    setSending(true);

    try {
      const reply = onSendMessage
        ? await onSendMessage(activeThread.id, clean)
        : `Processed "${clean}" in ${activeThread.title}.`;

      const assistantMsg: AgentChatMessageItem = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: reply,
        timestamp: "now"
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id ? { ...t, messages: [...t.messages, assistantMsg] } : t
        )
      );
    } finally {
      setSending(false);
    }
  };

  const handleNewThread = () => {
    const id = `t-${Date.now()}`;
    const next: AgentChatThread = { id, title: `Thread ${threads.length + 1}`, messages: [] };
    setThreads((prev) => [next, ...prev]);
    setActiveId(id);
  };

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] rounded-md border border-border bg-surface overflow-hidden",
        className
      )}
    >
      <aside className="border-b md:border-b-0 md:border-r border-border bg-surface-elevated/40 p-2.5">
        <button
          type="button"
          onClick={handleNewThread}
          className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-sm border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-[11px] text-foreground hover:bg-surface-hover cursor-pointer"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>New thread</span>
        </button>

        <ul className="m-0 list-none space-y-1 p-0">
          {threads.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setActiveId(t.id)}
                className={cn(
                  "w-full truncate rounded-sm px-2.5 py-1.5 text-left font-mono text-xs transition-colors cursor-pointer",
                  t.id === activeThread?.id
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
                )}
              >
                {t.title}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex flex-col min-h-[280px]">
        <div className="flex-1 space-y-2.5 p-3.5 overflow-y-auto max-h-[260px]">
          {activeThread?.messages.length === 0 && (
            <p className="m-0 font-mono text-xs text-dim-foreground">
              Empty thread. Send a prompt below.
            </p>
          )}
          {activeThread?.messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                "rounded-sm border px-3 py-2 text-xs leading-relaxed",
                m.role === "user"
                  ? "border-border-strong bg-surface-elevated text-foreground"
                  : "border-border bg-surface text-muted-foreground"
              )}
            >
              <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
                <span className={m.role === "assistant" ? "text-signal" : undefined}>{m.role}</span>
                {m.timestamp && <span>{m.timestamp}</span>}
              </div>
              <div>{m.content}</div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 border-t border-border p-2.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message agent..."
            aria-label="Message agent"
            className="h-8 flex-1 rounded-sm border border-border bg-surface-elevated px-2.5 font-mono text-xs text-foreground placeholder:text-dim-foreground focus:border-border-strong focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label="Send message"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-accent text-accent-foreground disabled:opacity-40 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
