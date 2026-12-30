import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Badge, Input, Navbar, ToastProvider } from "./lib";
import { TokenShowcase } from "./docs/TokenShowcase";
import "./docs/docs.css";

const BaseShowcases = lazy(() =>
  import("./docs/BaseShowcases").then((m) => ({
    default: m.BaseShowcases
  }))
);
const BoardShowcases = lazy(() =>
  import("./docs/BoardShowcases").then((m) => ({
    default: m.BoardShowcases
  }))
);
const TemplatesShowcase = lazy(() =>
  import("./docs/TemplatesShowcase").then((m) => ({
    default: m.TemplatesShowcase
  }))
);

type ActiveLibrary = "core" | "board";

const NAV_GROUPS = [
  {
    heading: "Overview",
    items: [
      { id: "overview", label: "Overview" },
      { id: "tokens", label: "Design Tokens" },
      { id: "base-workbench", label: "Live Agent Workbench" }
    ]
  },
  {
    heading: "Overlays & Menus",
    items: [
      { id: "base-dialog", label: "Dialog" },
      { id: "base-alertdialog", label: "AlertDialog" },
      { id: "base-drawer", label: "Drawer" },
      { id: "base-popover", label: "Popover" },
      { id: "base-previewcard", label: "PreviewCard" },
      { id: "base-tooltip", label: "Tooltip" },
      { id: "base-select", label: "Select" },
      { id: "base-combobox", label: "Combobox" },
      { id: "base-menu", label: "Menu" },
      { id: "base-contextmenu", label: "ContextMenu" }
    ]
  },
  {
    heading: "Navigation & Hero",
    items: [
      { id: "base-navbar", label: "Navbar" },
      { id: "base-breadcrumbs", label: "Breadcrumbs" },
      { id: "base-pagination", label: "Pagination" },
      { id: "base-hero-spiral", label: "HeroSpiral" },
      { id: "base-odometer-text", label: "OdometerText" },
      { id: "base-marquee", label: "Marquee" },
      { id: "base-tabs", label: "Tabs" },
      { id: "base-accordion", label: "Accordion" },
      { id: "base-collapsible", label: "Collapsible" },
      { id: "base-scrollarea", label: "ScrollArea" }
    ]
  },
  {
    heading: "Inputs & Controls",
    items: [
      { id: "base-button", label: "Button" },
      { id: "base-form", label: "Form & Fieldset" },
      { id: "base-field", label: "Field" },
      { id: "base-otpfield", label: "OtpField" },
      { id: "base-numberfield", label: "NumberField" },
      { id: "base-datepicker", label: "DatePicker" },
      { id: "base-switch", label: "Switch" },
      { id: "base-checkbox", label: "Checkbox" },
      { id: "base-radiogroup", label: "RadioGroup" },
      { id: "base-slider", label: "Slider" },
      { id: "base-togglegroup", label: "ToggleGroup" },
      { id: "base-textarea", label: "Textarea" },
      { id: "base-tag-input", label: "TagInput" },
      { id: "base-file-dropzone", label: "FileDropzone" }
    ]
  },
  {
    heading: "Feedback & Display",
    items: [
      { id: "base-alert", label: "Alert" },
      { id: "base-avatar", label: "Avatar" },
      { id: "base-badge", label: "Badge" },
      { id: "base-card", label: "Card" },
      { id: "base-code-block", label: "CodeBlock" },
      { id: "base-divider", label: "Divider" },
      { id: "base-empty-state", label: "EmptyState" },
      { id: "base-kbd", label: "Kbd" },
      { id: "base-stat-card", label: "StatCard" },
      { id: "base-progress", label: "Progress" },
      { id: "base-meter", label: "Meter" },
      { id: "base-toast", label: "Toast" }
    ]
  },
  {
    heading: "Pro Engines",
    items: [
      { id: "base-datatable", label: "DataTable" },
      { id: "base-commandpalette", label: "CommandPalette" }
    ]
  },
  {
    heading: "AI-Native",
    items: [
      { id: "base-prompt-input", label: "PromptInput" },
      { id: "base-reasoning-block", label: "ReasoningBlock" },
      { id: "base-tool-call-card", label: "ToolCallCard" },
      { id: "base-streaming-text", label: "StreamingText" },
      { id: "base-chat-message", label: "ChatMessage" },
      { id: "base-citation-pill", label: "CitationPill" },
      { id: "base-approval-gate", label: "ApprovalGate" }
    ]
  },
  {
    heading: "Micro-Interactions",
    items: [
      { id: "base-number-flow", label: "NumberFlow" },
      { id: "base-copy-button", label: "CopyButton" },
      { id: "base-hold-button", label: "HoldButton" },
      { id: "base-magnetic-button", label: "MagneticButton" },
      { id: "base-segmented-switch", label: "SegmentedSwitch" },
      { id: "base-hairline-card", label: "HairlineCard" },
      { id: "base-kpi-strip", label: "KpiStrip" },
      { id: "base-text-scramble", label: "TextScramble" },
      { id: "base-tilt-card", label: "TiltCard" },
      { id: "base-expandable-row", label: "ExpandableRow" },
      { id: "base-dock", label: "Dock" }
    ]
  },
  {
    heading: "Data & Status",
    items: [
      { id: "base-timeline", label: "Timeline" },
      { id: "base-sparkline", label: "Sparkline" },
      { id: "base-code-diff", label: "CodeDiff" },
      { id: "base-status-stepper", label: "StatusStepper" }
    ]
  },
  {
    heading: "Templates",
    items: [
      { id: "templates", label: "Templates Overview" },
      { id: "template-runway", label: "Runway Simulator" },
      { id: "template-trace", label: "Trace Inspector" }
    ]
  }
];

const BOARD_NAV_GROUPS = [
  {
    heading: "Overview",
    items: [{ id: "board-overview", label: "Registry & Overview" }]
  },
  {
    heading: "Agentic UI",
    items: [
      { id: "board-agent-chat", label: "AgentChat" },
      { id: "board-agent-thinking", label: "AgentThinking" },
      { id: "board-agent-log", label: "AgentLog" },
      { id: "board-agent-progress", label: "AgentProgress" },
      { id: "board-agent-limits", label: "AgentLimitsCard" },
      { id: "board-web-search", label: "WebSearchCard" }
    ]
  },
  {
    heading: "App Blocks",
    items: [
      { id: "board-app-shell", label: "AppShell" },
      { id: "board-stat-cards", label: "StatCards" },
      { id: "board-notification-center", label: "NotificationCenter" },
      { id: "board-task-list", label: "TaskList" },
      { id: "board-auth-card", label: "AuthCard" },
      { id: "board-settings-panel", label: "SettingsPanel" }
    ]
  },
  {
    heading: "Data Charts",
    items: [
      { id: "board-area-chart", label: "AreaChart" },
      { id: "board-bar-list", label: "BarList" },
      { id: "board-contributions-grid", label: "ContributionsGrid" },
      { id: "board-funnel-chart", label: "FunnelChart" },
      { id: "board-activity-rings", label: "ActivityRings" },
      { id: "board-heatmap-chart", label: "HeatmapChart" }
    ]
  },
  {
    heading: "Templates",
    items: [
      { id: "templates", label: "Templates Overview" },
      { id: "template-runway", label: "Runway Simulator" },
      { id: "template-trace", label: "Trace Inspector" }
    ]
  }
];

export function App() {
  const [activeLib, setActiveLib] = useState<ActiveLibrary>(() => {
    try {
      return new URLSearchParams(window.location.search).get("lib") === "board"
        ? "board"
        : "core";
    } catch {
      return "core";
    }
  });
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("luka-bw-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navFilter, setNavFilter] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#FAFAFA" : "#020202");
    try {
      localStorage.setItem("luka-bw-theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get("lib") === "templates") {
        document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      // ignore URL errors
    }
  }, []);

  const handleSwitchLib = (nextLib: ActiveLibrary) => {
    setActiveLib(nextLib);
    setNavFilter("");
    setMobileNavOpen(false);
    try {
      const url = new URL(window.location.href);
      if (nextLib === "board") {
        url.searchParams.set("lib", "board");
      } else {
        url.searchParams.delete("lib");
      }
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore history errors in restricted environments
    }
    if (typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0 });
    }
  };

  const activeGroups = activeLib === "board" ? BOARD_NAV_GROUPS : NAV_GROUPS;

  const filteredGroups = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    if (!q) return activeGroups;
    return activeGroups.map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(q))
    })).filter((g) => g.items.length > 0);
  }, [activeGroups, navFilter]);

  return (
    <ToastProvider>
      <Navbar
        sticky
        brand="Luka Gosseye"
        brandHref="/"
        brandAvatarSrc="/portfolio/images/luka-profile.webp"
        brandAvatarAlt="Luka Gosseye"
        activeId="ui"
        items={[
          { id: "portfolio", label: "Portfolio", href: "/portfolio/" },
          { id: "ui", label: "UI Library", href: "/ui/" },
          { id: "runway", label: "Runway", href: "/runway/" },
          { id: "trace", label: "Trace", href: "/trace/" }
        ]}
        actions={
          <>
            <a
              className="gui-navbar-tele-btn"
              href="https://github.com/LukaG712/Portfolio/tree/main/ui"
              target="_blank"
              rel="noreferrer"
            >
              <span>Source ↗</span>
            </a>
            <button
              type="button"
              className="gui-navbar-tele-btn"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label="Toggle color theme"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" />
                <path d="M8 2.5v11A5.5 5.5 0 0 0 8 2.5Z" fill="currentColor" />
              </svg>
              <span>{theme === "dark" ? "DARK" : "LIGHT"}</span>
            </button>
            <button
              type="button"
              className="gui-navbar-tele-btn docs-mobile-nav-btn"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              <span>Components</span>
            </button>
          </>
        }
      />

      <div className="docs-shell">
        <aside className={`docs-sidebar ${mobileNavOpen ? "is-open" : ""}`} aria-label="Component navigation">
          <div className="docs-lib-switch" style={{ marginBottom: 12 }}>
            <button
              type="button"
              className={`docs-lib-switch-btn ${activeLib === "core" ? "is-active" : ""}`}
              aria-pressed={activeLib === "core"}
              onClick={() => handleSwitchLib("core")}
            >
              gosseye/ui (70)
            </button>
            <button
              type="button"
              className={`docs-lib-switch-btn ${activeLib === "board" ? "is-active" : ""}`}
              aria-pressed={activeLib === "board"}
              onClick={() => handleSwitchLib("board")}
            >
              Board UI (18)
            </button>
          </div>
          <div style={{ marginBottom: 18 }}>
            <Input
              type="search"
              value={navFilter}
              onChange={(e) => setNavFilter(e.target.value)}
              placeholder={
                activeLib === "board"
                  ? "Filter 18 Board UI components..."
                  : "Filter 70 components..."
              }
              aria-label="Filter components"
            />
          </div>

          {filteredGroups.map((group) => (
            <div key={group.heading} className="docs-nav-group">
              <h2 className="docs-nav-heading">{group.heading}</h2>
              <ul className="docs-nav-list">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <a
                      className="docs-nav-link"
                      href={`#${item.id}`}
                      onClick={() => setMobileNavOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <main className="docs-main">
          {activeLib === "core" ? (
            <>
              <section id="overview" className="docs-hero">
                <span className="docs-kicker">
                  BASE UI · TAILWIND V4 · SHADCN REGISTRY · MIT
                </span>
                <h1 className="docs-h1">gosseye/ui</h1>
                <p className="docs-lead">
                  A commercially distributable React &amp; TypeScript component library built on{" "}
                  <code>@base-ui/react</code> primitives and Tailwind CSS v4 utilities mapped to{" "}
                  <code>--ui-*</code> tokens. Install individual components into any project via the
                  shadcn CLI.
                </p>

                <div className="docs-stat-grid">
                  <div className="docs-stat">
                    <strong>70</strong>
                    <span>Base UI &amp; Pro Components</span>
                  </div>
                  <div className="docs-stat">
                    <strong>MIT</strong>
                    <span>Commercial License</span>
                  </div>
                  <div className="docs-stat">
                    <strong>Tailwind v4</strong>
                    <span>Token-Mapped Theme</span>
                  </div>
                  <div className="docs-stat">
                    <strong>72</strong>
                    <span>shadcn Registry Items</span>
                  </div>
                </div>

                <div className="docs-preview-row">
                  <Badge tone="accent">@base-ui/react v1.10</Badge>
                  <Badge tone="success">
                    Registry Ready
                  </Badge>
                  <Badge tone="neutral">TanStack Table · cmdk · DayPicker</Badge>
                </div>

                <div className="docs-code-wrap" style={{ marginTop: 22 }}>
                  <div className="docs-code-bar">
                    <span>Distribute via shadcn CLI</span>
                  </div>
                  <pre className="docs-code">
                    <code>{`npx shadcn@latest add https://gosseye.dev/ui/r/theme.json
npx shadcn@latest add https://gosseye.dev/ui/r/dialog.json
npx shadcn@latest add https://gosseye.dev/ui/r/data-table.json`}</code>
                  </pre>
                </div>
              </section>

              <TokenShowcase />

              <Suspense fallback={<p className="docs-lead">Loading components…</p>}>
                <BaseShowcases />
              </Suspense>
            </>
          ) : (
            <>
              <section id="board-overview" className="docs-hero">
                <span className="docs-kicker">
                  BOARD UI · AGENTIC BLOCKS · SVG CHARTS · MIT
                </span>
                <h1 className="docs-h1">gosseye/board</h1>
                <p className="docs-lead">
                  A second component library inspired by <code>boardui.com</code> — purpose-built for
                  agentic chat interfaces, dashboard application blocks, and zero-dependency SVG data
                  visualizations mapped to <code>--ui-*</code> tokens.
                </p>

                <div className="docs-stat-grid">
                  <div className="docs-stat">
                    <strong>18</strong>
                    <span>Agentic, Block &amp; Chart Items</span>
                  </div>
                  <div className="docs-stat">
                    <strong>0</strong>
                    <span>Chart Library Deps</span>
                  </div>
                  <div className="docs-stat">
                    <strong>Tailwind v4</strong>
                    <span>Token-Mapped Theme</span>
                  </div>
                  <div className="docs-stat">
                    <strong>20</strong>
                    <span>Registry Items</span>
                  </div>
                </div>

                <div className="docs-preview-row">
                  <Badge tone="accent">@gosseye/board</Badge>
                  <Badge tone="success">Registry Ready</Badge>
                  <Badge tone="neutral">Agentic · Ops · Charts</Badge>
                </div>

                <div className="docs-code-wrap" style={{ marginTop: 22 }}>
                  <div className="docs-code-bar">
                    <span>Install Board UI via shadcn CLI</span>
                  </div>
                  <pre className="docs-code">
                    <code>{`npx shadcn@latest add https://gosseye.dev/ui/r/board/theme.json
npx shadcn@latest add https://gosseye.dev/ui/r/board/agent-chat.json
npx shadcn@latest add https://gosseye.dev/ui/r/board/area-chart.json`}</code>
                  </pre>
                </div>
              </section>

              <Suspense fallback={<p className="docs-lead">Loading Board UI components…</p>}>
                <BoardShowcases />
              </Suspense>
            </>
          )}

          <section id="templates" className="docs-section" aria-labelledby="templates-title">
            <div className="docs-section-header">
              <h2 id="templates-title" className="docs-h2">
                Templates
              </h2>
              <Badge tone="neutral" size="sm">
                2 APPS
              </Badge>
            </div>
            <p className="docs-section-desc">
              Full-page reference applications composed from <code>@gosseye/ui</code> components.
              Toggle an inline interactive preview or open each template full screen.
            </p>
          </section>

          <Suspense fallback={<p className="docs-lead">Loading templates…</p>}>
            <TemplatesShowcase />
          </Suspense>
        </main>
      </div>
    </ToastProvider>
  );
}
export default App;
