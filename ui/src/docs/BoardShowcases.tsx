import { useState } from "react";
import {
  ActivityRings,
  AgentChat,
  AgentLimitsCard,
  AgentLog,
  AgentProgress,
  AgentThinking,
  AppShell,
  AreaChart,
  AuthCard,
  BarList,
  ContributionsGrid,
  FunnelChart,
  HeatmapChart,
  NotificationCenter,
  SettingsPanel,
  StatCards,
  TaskList,
  WebSearchCard
} from "../board-lib";
import { ComponentDoc } from "./ComponentDoc";

function BoardCliHint({ item }: { item: string }) {
  return (
    <div
      style={{
        marginTop: 12,
        padding: "8px 12px",
        border: "1px solid var(--ui-border)",
        borderRadius: "var(--ui-radius-sm)",
        background: "var(--ui-bg)",
        fontFamily: "var(--ui-font-mono)",
        fontSize: 12,
        color: "var(--ui-ink-muted)",
        overflowX: "auto"
      }}
    >
      <span style={{ color: "var(--ui-accent-signal)", marginRight: 8 }}>$</span>
      <code>npx shadcn@latest add https://gosseye.dev/ui/r/board/{item}.json</code>
    </div>
  );
}

const SAMPLE_DAYS = Array.from({ length: 84 }, (_, idx) => ({
  date: `2026-${String(Math.floor(idx / 28) + 10).padStart(2, "0")}-${String((idx % 28) + 1).padStart(2, "0")}`,
  count: (idx * 3 + 2) % 9,
  level: (((idx * 3 + 2) % 9) === 0 ? 0 : Math.min(4, Math.ceil(((idx * 3 + 2) % 9) / 2))) as 0 | 1 | 2 | 3 | 4
}));

export function BoardShowcases() {
  const [shellTab, setShellTab] = useState("overview");

  return (
    <div className="bui-scope">
      <ComponentDoc
        id="board-agent-chat"
        name="AgentChat"
        status="BOARD UI · AGENTIC"
        description="Multi-thread AI chat workspace with thread switcher, new-thread creation, message history, and interactive composer."
        code={`<AgentChat onSendMessage={(threadId, text) => \`Echo: \${text}\`} />`}
        a11yNotes="Uses semantic <aside>, list-none thread buttons, and accessible form submission."
        propsTable={[
          { name: "initialThreads", type: "AgentChatThread[]", description: "Preloaded conversation threads." },
          { name: "onSendMessage", type: "(threadId: string, text: string) => Promise<string> | string", description: "Async/sync reply handler." }
        ]}
      >
        <div className="w-full max-w-2xl">
          <AgentChat />
        </div>
        <BoardCliHint item="agent-chat" />
      </ComponentDoc>

      <ComponentDoc
        id="board-agent-thinking"
        name="AgentThinking"
        status="BOARD UI · AGENTIC"
        description="Compact agent status indicator supporting wave, bars, spin, and pulse animation variants."
        code={`<AgentThinking label="Planning tools" variant="bars" />`}
        a11yNotes="Uses role='status' and aria-live='polite'; animations disable under prefers-reduced-motion."
        propsTable={[
          { name: "label", type: "string", defaultValue: '"Thinking"', description: "Status label." },
          { name: "variant", type: '"wave" | "spin" | "bars" | "pulse"', defaultValue: '"wave"', description: "Indicator style." }
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <AgentThinking label="Wave" variant="wave" />
          <AgentThinking label="Bars" variant="bars" />
          <AgentThinking label="Spinning" variant="spin" />
          <AgentThinking label="Streaming" variant="pulse" />
        </div>
        <BoardCliHint item="agent-thinking" />
      </ComponentDoc>

      <ComponentDoc
        id="board-agent-log"
        name="AgentLog"
        status="BOARD UI · AGENTIC"
        description="Streaming agent execution log with vertical step connectors, status icons, and monospace timestamps."
        code={`<AgentLog entries={[{ id: "1", step: "Fetch context", status: "done", timestamp: "12:01:02" }]} />`}
        a11yNotes="Uses ordered list <ol> and semantic <time> elements."
        propsTable={[
          { name: "entries", type: "AgentLogEntry[]", description: "Ordered execution steps." },
          { name: "title", type: "string", defaultValue: '"Agent execution log"', description: "Header title." }
        ]}
      >
        <div className="w-full max-w-xl">
          <AgentLog
            entries={[
              { id: "1", step: "resolve_context", detail: "Loaded 18 board-lib specs", status: "done", timestamp: "12:01:01" },
              { id: "2", step: "compile_registry", detail: "Writing public/r/board/*.json", status: "running", timestamp: "12:01:04" },
              { id: "3", step: "verify_build", detail: "Awaiting tsc --noEmit", status: "error", timestamp: "12:01:06" }
            ]}
          />
        </div>
        <BoardCliHint item="agent-log" />
      </ComponentDoc>

      <ComponentDoc
        id="board-agent-progress"
        name="AgentProgress"
        status="BOARD UI · AGENTIC"
        description="Active agent run progress card with percentage bar, current step readout, and ETA."
        code={`<AgentProgress task="Index repository" currentStep="Embedding chunks" progress={72} eta="14s" />`}
        a11yNotes="Exposes role='progressbar' with aria-valuenow/min/max."
        propsTable={[
          { name: "task / currentStep", type: "string", description: "Run title and active phase." },
          { name: "progress", type: "number", description: "0–100 completion percentage." },
          { name: "eta", type: "string", description: "Optional estimated remaining time." }
        ]}
      >
        <div className="w-full max-w-md">
          <AgentProgress
            task="Indexing @gosseye/board"
            currentStep="Generating 20 registry manifests"
            progress={76}
            eta="8s"
          />
        </div>
        <BoardCliHint item="agent-progress" />
      </ComponentDoc>

      <ComponentDoc
        id="board-agent-limits"
        name="AgentLimitsCard"
        status="BOARD UI · AGENTIC"
        description="Quota and rate-limit card with threshold-aware progress bars for tokens, requests, and sandbox minutes."
        code={`<AgentLimitsCard items={[{ label: "Tokens", used: 180000, limit: 250000 }]} />`}
        a11yNotes="Tabular numeric formatting with clear used/limit labels."
        propsTable={[
          { name: "items", type: "AgentLimitItem[]", description: "Quota metrics with used, limit, and optional unit." },
          { name: "resetLabel", type: "string", description: "Window reset countdown label." }
        ]}
      >
        <div className="w-full max-w-md">
          <AgentLimitsCard
            items={[
              { label: "Daily Tokens", used: 192000, limit: 250000, unit: "tok" },
              { label: "API Requests", used: 47, limit: 50, unit: "req" },
              { label: "Sandbox Time", used: 18, limit: 120, unit: "min" }
            ]}
          />
        </div>
        <BoardCliHint item="agent-limits-card" />
      </ComponentDoc>

      <ComponentDoc
        id="board-web-search"
        name="WebSearchCard"
        status="BOARD UI · AGENTIC"
        description="Agent web-search result panel displaying query, source domains, snippets, and external links."
        code={`<WebSearchCard query="base-ui popover" results={[{ title: "Popover", domain: "base-ui.com", snippet: "..." }]} />`}
        a11yNotes="External links include descriptive aria-label and rel='noreferrer'."
        propsTable={[
          { name: "query", type: "string", description: "Executed search query." },
          { name: "results", type: "WebSearchResult[]", description: "Retrieved source cards." }
        ]}
      >
        <div className="w-full max-w-xl">
          <WebSearchCard
            query="boardui agentic components"
            results={[
              {
                title: "BoardUI Component Gallery",
                domain: "boardui.com",
                snippet: "Source-distributed React & Tailwind blocks for dashboards and AI agents.",
                href: "https://www.boardui.com/components"
              },
              {
                title: "gosseye/ui Registry",
                domain: "gosseye.dev",
                snippet: "Monochrome Tailwind v4 token-mapped shadcn registry distribution.",
                href: "https://gosseye.dev/ui/"
              }
            ]}
          />
        </div>
        <BoardCliHint item="web-search-card" />
      </ComponentDoc>

      <ComponentDoc
        id="board-app-shell"
        name="AppShell"
        status="BOARD UI · BLOCK"
        description="Responsive dashboard application shell with collapsible sidebar navigation and topbar action slot."
        code={`<AppShell brand="Board" navItems={[{ id: "overview", label: "Overview" }]} activeId="overview">Content</AppShell>`}
        a11yNotes="Sidebar toggle exposes explicit aria-label; navigation uses <nav aria-label='Workspace navigation'>."
        propsTable={[
          { name: "brand", type: "ReactNode", description: "Topbar brand title." },
          { name: "navItems", type: "AppShellNavItem[]", description: "Sidebar links." },
          { name: "activeId / onSelect", type: "string / (id: string) => void", description: "Controlled active view." }
        ]}
      >
        <div className="w-full max-w-2xl">
          <AppShell
            brand="BOARD // OPS"
            activeId={shellTab}
            onSelect={setShellTab}
            topbarRight={<span className="font-mono text-[10px] text-success">ONLINE</span>}
            navItems={[
              { id: "overview", label: "Overview" },
              { id: "agents", label: "Agents", badge: "4" },
              { id: "billing", label: "Quotas" }
            ]}
          >
            <div className="font-mono text-xs text-muted-foreground">
              Active workspace view: <strong className="text-foreground">{shellTab}</strong>
            </div>
          </AppShell>
        </div>
        <BoardCliHint item="app-shell" />
      </ComponentDoc>

      <ComponentDoc
        id="board-stat-cards"
        name="StatCards"
        status="BOARD UI · BLOCK"
        description="Hairline-divided multi-column KPI row with delta chips and trend tones."
        code={`<StatCards items={[{ label: "MRR", value: "$18.4k", delta: "+12%", trend: "up" }]} />`}
        a11yNotes="Uses tabular-nums monospace figures and clear trend badges."
        propsTable={[
          { name: "items", type: "StatCardRowItem[]", description: "Array of KPI items." }
        ]}
      >
        <div className="w-full max-w-2xl">
          <StatCards
            items={[
              { label: "Active Agents", value: 14, delta: "+3", trend: "up", hint: "Last 24h" },
              { label: "Success Rate", value: "99.4%", delta: "+0.2%", trend: "up", hint: "Edge runtime" },
              { label: "P95 Latency", value: "142ms", delta: "-18ms", trend: "up", hint: "iad1 region" },
              { label: "Errors", value: 2, delta: "0%", trend: "flat", hint: "Resolved" }
            ]}
          />
        </div>
        <BoardCliHint item="stat-cards" />
      </ComponentDoc>

      <ComponentDoc
        id="board-notification-center"
        name="NotificationCenter"
        status="BOARD UI · BLOCK"
        description="Interactive notification inbox with unread filter toggle, mark-all-read, and item dismissal."
        code={`<NotificationCenter initialItems={[{ id: "1", title: "Deploy ready", body: "Build succeeded.", time: "2m", unread: true }]} />`}
        a11yNotes="Dismiss buttons include item-specific aria-label."
        propsTable={[
          { name: "initialItems", type: "NotificationItem[]", description: "Initial notification list." }
        ]}
      >
        <div className="w-full max-w-xl">
          <NotificationCenter
            initialItems={[
              { id: "n1", title: "Registry Published", body: "20 Board UI manifests emitted.", time: "2m ago", unread: true },
              { id: "n2", title: "Quota Warning", body: "API requests reached 90% of hourly cap.", time: "18m ago", unread: true },
              { id: "n3", title: "Build Passed", body: "57 Vitest assertions succeeded.", time: "1h ago", unread: false }
            ]}
          />
        </div>
        <BoardCliHint item="notification-center" />
      </ComponentDoc>

      <ComponentDoc
        id="board-task-list"
        name="TaskList"
        status="BOARD UI · BLOCK"
        description="Interactive task checklist with completion toggles, priority badges, and inline task creation."
        code={`<TaskList initialTasks={[{ id: "1", title: "Ship Board UI", done: true, priority: "high" }]} />`}
        a11yNotes="Toggle rows expose aria-pressed and keyboard submit for new tasks."
        propsTable={[
          { name: "initialTasks", type: "TaskListItem[]", description: "Initial task items." },
          { name: "title", type: "string", defaultValue: '"Sprint Tasks"', description: "Header title." }
        ]}
      >
        <div className="w-full max-w-md">
          <TaskList
            initialTasks={[
              { id: "t1", title: "Build 6 Agentic blocks", done: true, priority: "high" },
              { id: "t2", title: "Wire 6 SVG chart primitives", done: true, priority: "med" },
              { id: "t3", title: "Verify registry CLI manifests", done: false, priority: "low" }
            ]}
          />
        </div>
        <BoardCliHint item="task-list" />
      </ComponentDoc>

      <ComponentDoc
        id="board-auth-card"
        name="AuthCard"
        status="BOARD UI · BLOCK"
        description="Monochrome sign-in / sign-up card with OAuth provider actions and mode toggle."
        code={`<AuthCard onSubmit={({ mode, email }) => console.log(mode, email)} />`}
        a11yNotes="Uses native form validation and labeled inputs."
        propsTable={[
          { name: "onSubmit", type: "(payload: { mode, email }) => void", description: "Form submit callback." }
        ]}
      >
        <AuthCard />
        <BoardCliHint item="auth-card" />
      </ComponentDoc>

      <ComponentDoc
        id="board-settings-panel"
        name="SettingsPanel"
        status="BOARD UI · BLOCK"
        description="Tabbed workspace settings panel with General, Limits, and API Keys sections."
        code={`<SettingsPanel />`}
        a11yNotes="Keyboard-accessible tab buttons and labeled inputs."
        propsTable={[
          { name: "className", type: "string", description: "Optional container class overrides." }
        ]}
      >
        <div className="w-full max-w-lg">
          <SettingsPanel />
        </div>
        <BoardCliHint item="settings-panel" />
      </ComponentDoc>

      <ComponentDoc
        id="board-area-chart"
        name="AreaChart"
        status="BOARD UI · CHART"
        description="Zero-dependency SVG area chart with dashed gridlines and interactive pointer scrubbing."
        code={`<AreaChart data={[{ label: "Mon", value: 120 }, { label: "Tue", value: 185 }]} />`}
        a11yNotes="Exposes role='img' and aria-label with live hovered value readout."
        propsTable={[
          { name: "data", type: "AreaChartPoint[]", description: "Ordered series points." },
          { name: "title / unit", type: "string", description: "Header title and value unit." }
        ]}
      >
        <div className="w-full max-w-lg">
          <AreaChart
            title="Daily Tokens (k)"
            unit="k"
            data={[
              { label: "Mon", value: 84 },
              { label: "Tue", value: 112 },
              { label: "Wed", value: 98 },
              { label: "Thu", value: 146 },
              { label: "Fri", value: 168 },
              { label: "Sat", value: 132 },
              { label: "Sun", value: 194 }
            ]}
          />
        </div>
        <BoardCliHint item="area-chart" />
      </ComponentDoc>

      <ComponentDoc
        id="board-bar-list"
        name="BarList"
        status="BOARD UI · CHART"
        description="Ranked horizontal bar list comparing endpoint volume or resource usage."
        code={`<BarList items={[{ label: "/api/agent", value: 1420 }]} />`}
        a11yNotes="Rendered as semantic <ul> with list-none and tabular numerals."
        propsTable={[
          { name: "items", type: "BarListItem[]", description: "Ranked items with label and value." },
          { name: "unit", type: "string", description: "Optional unit suffix." }
        ]}
      >
        <div className="w-full max-w-md">
          <BarList
            items={[
              { label: "/api/agent", value: 1840 },
              { label: "/api/pinned-repos", value: 1120 },
              { label: "/api/github-contributions", value: 890 },
              { label: "/api/contact", value: 142 }
            ]}
          />
        </div>
        <BoardCliHint item="bar-list" />
      </ComponentDoc>

      <ComponentDoc
        id="board-contributions-grid"
        name="ContributionsGrid"
        status="BOARD UI · CHART"
        description="GitHub-style activity heatmap grid with 5 monochrome/signal intensity levels and hover inspection."
        code={`<ContributionsGrid days={days} />`}
        a11yNotes="Each day cell is a focusable button with date and event count aria-label."
        propsTable={[
          { name: "days", type: "ContributionDay[]", description: "Array of { date, count, level } entries." },
          { name: "title", type: "string", defaultValue: '"Activity Matrix"', description: "Card title." }
        ]}
      >
        <div className="w-full max-w-xl">
          <ContributionsGrid days={SAMPLE_DAYS} title="12-Week Agent Runs" />
        </div>
        <BoardCliHint item="contributions-grid" />
      </ComponentDoc>

      <ComponentDoc
        id="board-funnel-chart"
        name="FunnelChart"
        status="BOARD UI · CHART"
        description="Multi-stage conversion funnel showing step-to-step retention percentages."
        code={`<FunnelChart stages={[{ label: "Prompted", count: 1000 }, { label: "Completed", count: 740 }]} />`}
        a11yNotes="Clear numeric counts alongside step percentages."
        propsTable={[
          { name: "stages", type: "FunnelStage[]", description: "Ordered funnel stages." },
          { name: "title", type: "string", defaultValue: '"Agent Funnel"', description: "Header title." }
        ]}
      >
        <div className="w-full max-w-md">
          <FunnelChart
            stages={[
              { label: "Sessions Started", count: 2400 },
              { label: "Tool Invoked", count: 1860 },
              { label: "Gate Approved", count: 1420 },
              { label: "Task Completed", count: 1290 }
            ]}
          />
        </div>
        <BoardCliHint item="funnel-chart" />
      </ComponentDoc>

      <ComponentDoc
        id="board-activity-rings"
        name="ActivityRings"
        status="BOARD UI · CHART"
        description="Concentric SVG progress rings for 3 simultaneous metrics with legend percentages."
        code={`<ActivityRings rings={[{ label: "Tokens", value: 82, max: 100, tone: "signal" }]} />`}
        a11yNotes="Exposes role='img' and pairs visual rings with a tabular percentage legend."
        propsTable={[
          { name: "rings", type: "ActivityRingItem[]", description: "Up to 3 concentric ring metrics." },
          { name: "size", type: "number", defaultValue: "148", description: "SVG size in px." }
        ]}
      >
        <ActivityRings
          rings={[
            { label: "Tokens", value: 82, max: 100, tone: "signal" },
            { label: "Uptime", value: 96, max: 100, tone: "success" },
            { label: "Cache Hit", value: 71, max: 100, tone: "foreground" }
          ]}
        />
        <BoardCliHint item="activity-rings" />
      </ComponentDoc>

      <ComponentDoc
        id="board-heatmap-chart"
        name="HeatmapChart"
        status="BOARD UI · CHART"
        description="2D matrix heatmap for day × hour latency or load distribution with interactive cell readout."
        code={`<HeatmapChart rows={["Mon", "Tue"]} cols={["00h", "06h", "12h", "18h"]} values={[[12, 34, 88, 45], [18, 29, 76, 51]]} />`}
        a11yNotes="Every matrix cell is a focusable button with row/column/value aria-label."
        propsTable={[
          { name: "rows / cols", type: "string[]", description: "Axis labels." },
          { name: "values", type: "number[][]", description: "2D numeric matrix." }
        ]}
      >
        <div className="w-full max-w-lg">
          <HeatmapChart
            rows={["Mon", "Tue", "Wed", "Thu"]}
            cols={["00h", "04h", "08h", "12h", "16h", "20h"]}
            values={[
              [12, 8, 42, 84, 71, 35],
              [14, 11, 56, 92, 64, 29],
              [9, 15, 48, 78, 88, 41],
              [16, 12, 61, 95, 73, 38]
            ]}
          />
        </div>
        <BoardCliHint item="heatmap-chart" />
      </ComponentDoc>
    </div>
  );
}
