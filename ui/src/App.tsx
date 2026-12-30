import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Badge, Input, Navbar, ToastProvider } from "./lib";
import { TokenShowcase } from "./docs/TokenShowcase";
import "./docs/docs.css";

const ComponentShowcases = lazy(() =>
  import("./docs/ComponentShowcases").then((m) => ({
    default: m.ComponentShowcases
  }))
);
const BaseShowcases = lazy(() =>
  import("./docs/BaseShowcases").then((m) => ({
    default: m.BaseShowcases
  }))
);
const TemplatesShowcase = lazy(() =>
  import("./docs/TemplatesShowcase").then((m) => ({
    default: m.TemplatesShowcase
  }))
);

type ActiveLibrary = "core" | "base";

const NAV_GROUPS = [
  {
    heading: "Foundation",
    items: [
      { id: "overview", label: "Overview" },
      { id: "tokens", label: "Design Tokens" }
    ]
  },
  {
    heading: "Navigation",
    items: [
      { id: "navbar", label: "Navbar" },
      { id: "breadcrumbs", label: "Breadcrumbs" },
      { id: "pagination", label: "Pagination" },
      { id: "tabs", label: "Tabs" }
    ]
  },
  {
    heading: "Hero & Motion",
    items: [
      { id: "herospiral", label: "HeroSpiral" },
      { id: "odometer", label: "OdometerText" },
      { id: "marquee", label: "Marquee" }
    ]
  },
  {
    heading: "Inputs & Controls",
    items: [
      { id: "button", label: "Button" },
      { id: "segmented", label: "SegmentedControl" },
      { id: "field", label: "Field & Input" },
      { id: "textarea", label: "Textarea" },
      { id: "checkbox", label: "Checkbox" },
      { id: "radiogroup", label: "RadioGroup" },
      { id: "switch", label: "Switch" },
      { id: "slider", label: "Slider" },
      { id: "select", label: "Select" },
      { id: "taginput", label: "TagInput" },
      { id: "datepicker", label: "DatePicker" },
      { id: "filedropzone", label: "FileDropzone" }
    ]
  },
  {
    heading: "Display & Feedback",
    items: [
      { id: "card", label: "Card (3 Archetypes)" },
      { id: "statcard", label: "StatCard" },
      { id: "badge", label: "Badge & Avatar" },
      { id: "alert", label: "Alert (4 Tones)" },
      { id: "progress", label: "Progress & Skeleton" },
      { id: "stepper", label: "Stepper" },
      { id: "timeline", label: "Timeline" },
      { id: "emptystate", label: "EmptyState" },
      { id: "codeblock", label: "CodeBlock" },
      { id: "divider", label: "Divider, Kbd & Banner" },
      { id: "toast", label: "Toast" },
      { id: "datatable", label: "DataTable" }
    ]
  },
  {
    heading: "Overlays & Disclosure",
    items: [
      { id: "dialog", label: "Dialog (2 Types)" },
      { id: "drawer", label: "Drawer (Left/Right)" },
      { id: "dropdownmenu", label: "DropdownMenu" },
      { id: "popover", label: "Popover" },
      { id: "commandpalette", label: "CommandPalette" },
      { id: "accordion", label: "Accordion" },
      { id: "tooltip", label: "Tooltip" }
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

const BASE_NAV_GROUPS = [
  {
    heading: "Overview",
    items: [
      { id: "base-overview", label: "Registry & Overview" },
      { id: "base-workbench", label: "Live Agent Workbench" }
    ]
  },
  {
    heading: "Overlays & Menus",
    items: [
      { id: "base-dialog", label: "BaseDialog" },
      { id: "base-alertdialog", label: "BaseAlertDialog" },
      { id: "base-drawer", label: "BaseDrawer" },
      { id: "base-popover", label: "BasePopover" },
      { id: "base-previewcard", label: "BasePreviewCard" },
      { id: "base-tooltip", label: "BaseTooltip" },
      { id: "base-select", label: "BaseSelect" },
      { id: "base-combobox", label: "BaseCombobox" },
      { id: "base-menu", label: "BaseMenu" },
      { id: "base-contextmenu", label: "BaseContextMenu" }
    ]
  },
  {
    heading: "Navigation & Disclosure",
    items: [
      { id: "base-tabs", label: "BaseTabs" },
      { id: "base-accordion", label: "BaseAccordion" },
      { id: "base-collapsible", label: "BaseCollapsible" },
      { id: "base-scrollarea", label: "BaseScrollArea" }
    ]
  },
  {
    heading: "Inputs & Controls",
    items: [
      { id: "base-button", label: "BaseButton" },
      { id: "base-form", label: "BaseForm & Fieldset" },
      { id: "base-field", label: "BaseField" },
      { id: "base-otpfield", label: "BaseOtpField" },
      { id: "base-numberfield", label: "BaseNumberField" },
      { id: "base-datepicker", label: "BaseDatePicker" },
      { id: "base-switch", label: "BaseSwitch" },
      { id: "base-checkbox", label: "BaseCheckbox" },
      { id: "base-radiogroup", label: "BaseRadioGroup" },
      { id: "base-slider", label: "BaseSlider" },
      { id: "base-togglegroup", label: "BaseToggleGroup" }
    ]
  },
  {
    heading: "Feedback & Data",
    items: [
      { id: "base-progress", label: "BaseProgress" },
      { id: "base-meter", label: "BaseMeter" },
      { id: "base-toast", label: "BaseToast" }
    ]
  },
  {
    heading: "Pro Engines",
    items: [
      { id: "base-datatable", label: "BaseDataTable" },
      { id: "base-commandpalette", label: "BaseCommandPalette" }
    ]
  },
  {
    heading: "AI-Native",
    items: [
      { id: "base-prompt-input", label: "BasePromptInput" },
      { id: "base-reasoning-block", label: "BaseReasoningBlock" },
      { id: "base-tool-call-card", label: "BaseToolCallCard" },
      { id: "base-streaming-text", label: "BaseStreamingText" },
      { id: "base-chat-message", label: "BaseChatMessage" },
      { id: "base-citation-pill", label: "BaseCitationPill" },
      { id: "base-approval-gate", label: "BaseApprovalGate" }
    ]
  },
  {
    heading: "Micro-Interactions",
    items: [
      { id: "base-number-flow", label: "BaseNumberFlow" },
      { id: "base-copy-button", label: "BaseCopyButton" },
      { id: "base-hold-button", label: "BaseHoldButton" },
      { id: "base-magnetic-button", label: "BaseMagneticButton" },
      { id: "base-segmented-switch", label: "BaseSegmentedSwitch" },
      { id: "base-hairline-card", label: "BaseHairlineCard" },
      { id: "base-kpi-strip", label: "BaseKpiStrip" },
      { id: "base-text-scramble", label: "BaseTextScramble" },
      { id: "base-tilt-card", label: "BaseTiltCard" },
      { id: "base-expandable-row", label: "BaseExpandableRow" },
      { id: "base-dock", label: "BaseDock" }
    ]
  },
  {
    heading: "Data & Status",
    items: [
      { id: "base-timeline", label: "BaseTimeline" },
      { id: "base-sparkline", label: "BaseSparkline" },
      { id: "base-code-diff", label: "BaseCodeDiff" },
      { id: "base-status-stepper", label: "BaseStatusStepper" }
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
      return new URLSearchParams(window.location.search).get("lib") === "base"
        ? "base"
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
      if (nextLib === "base") {
        url.searchParams.set("lib", "base");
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

  const activeNavGroups = activeLib === "base" ? BASE_NAV_GROUPS : NAV_GROUPS;

  const filteredGroups = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    if (!q) return activeNavGroups;
    return activeNavGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => i.label.toLowerCase().includes(q))
      }))
      .filter((g) => g.items.length > 0);
  }, [activeNavGroups, navFilter]);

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
          <div className="docs-lib-switch" role="group" aria-label="Component library" style={{ width: "100%", marginBottom: 12 }}>
            <button
              type="button"
              className={`docs-lib-switch-btn ${activeLib === "core" ? "is-active" : ""}`}
              aria-pressed={activeLib === "core"}
              onClick={() => handleSwitchLib("core")}
            >
              Core (36)
            </button>
            <button
              type="button"
              className={`docs-lib-switch-btn ${activeLib === "base" ? "is-active" : ""}`}
              aria-pressed={activeLib === "base"}
              onClick={() => handleSwitchLib("base")}
            >
              Base UI (52)
            </button>
          </div>
          <div style={{ marginBottom: 18 }}>
            <Input
              type="search"
              value={navFilter}
              onChange={(e) => setNavFilter(e.target.value)}
              placeholder={
                activeLib === "base"
                  ? "Filter 52 Base UI components..."
                  : "Filter 36 components..."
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
                <span className="docs-kicker">REACT 19 · STRICT TYPESCRIPT · WAI-ARIA</span>
                <h1 className="docs-h1">gosseye/ui</h1>
                <p className="docs-lead">
                  A zero-dependency React &amp; TypeScript component library built by Luka Gosseye.
                  Designed for keyboard-first accessibility, multiple layout variants per category,
                  and visual consistency across the <code>gosseye.dev</code> ecosystem.
                </p>

                <div className="docs-stat-grid">
                  <div className="docs-stat">
                    <strong>36</strong>
                    <span>Accessible Components</span>
                  </div>
                  <div className="docs-stat">
                    <strong>0</strong>
                    <span>External UI Deps</span>
                  </div>
                  <div className="docs-stat">
                    <strong>Strict</strong>
                    <span>TypeScript Mode</span>
                  </div>
                  <div className="docs-stat">
                    <strong>27 / 27</strong>
                    <span>Vitest Assertions</span>
                  </div>
                </div>

                <div className="docs-preview-row">
                  <Badge tone="accent">v2.0.0</Badge>
                  <Badge tone="success">
                    All Tests Passing
                  </Badge>
                  <Badge tone="neutral">Dark &amp; Light Parity</Badge>
                </div>
              </section>

              <TokenShowcase />
              <Suspense fallback={<p className="docs-lead">Loading components…</p>}>
                <ComponentShowcases />
              </Suspense>
            </>
          ) : (
            <>
              <section id="base-overview" className="docs-hero">
                <span className="docs-kicker">
                  BASE UI · TAILWIND V4 · SHADCN REGISTRY · MIT
                </span>
                <h1 className="docs-h1">gosseye/ui-base</h1>
                <p className="docs-lead">
                  A separate, commercially distributable component library built on{" "}
                  <code>@base-ui/react</code> primitives and Tailwind CSS v4 utilities mapped to{" "}
                  <code>--ui-*</code> tokens. Install individual components into any project via the
                  shadcn CLI without touching the zero-dependency Core library.
                </p>

                <div className="docs-stat-grid">
                  <div className="docs-stat">
                    <strong>52</strong>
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
                    <strong>54</strong>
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
npx shadcn@latest add https://gosseye.dev/ui/r/base-dialog.json
npx shadcn@latest add https://gosseye.dev/ui/r/base-data-table.json`}</code>
                  </pre>
                </div>
              </section>

              <Suspense fallback={<p className="docs-lead">Loading Base UI components…</p>}>
                <BaseShowcases />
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
