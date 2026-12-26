import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Input, ToastProvider } from "./lib";
import { BaseShowcases } from "./docs/BaseShowcases";
import { ComponentShowcases } from "./docs/ComponentShowcases";
import { TokenShowcase } from "./docs/TokenShowcase";
import "./docs/docs.css";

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
  }
];

const BASE_NAV_GROUPS = [
  {
    heading: "Overview",
    items: [{ id: "base-overview", label: "Registry & Overview" }]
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
      { id: "base-field", label: "BaseField" },
      { id: "base-otpfield", label: "BaseOtpField" },
      { id: "base-numberfield", label: "BaseNumberField" },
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
      <header className="docs-topbar">
        <div className="docs-topbar-left">
          <a className="docs-brand" href="/ui/">
            gosseye/ui
          </a>
          <a className="docs-crumb" href="/">
            ← gosseye.dev
          </a>
          <a className="docs-crumb" href="/portfolio/">
            /portfolio
          </a>
        </div>

        <div className="docs-topbar-right">
          <div className="docs-lib-switch" role="group" aria-label="Component library">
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
              Base UI (28)
            </button>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? "DARK" : "LIGHT"}
          </Button>
          <a
            className="docs-crumb"
            href="https://github.com/LukaG712/Portfolio/tree/main/ui"
            target="_blank"
            rel="noreferrer"
          >
            Source ↗
          </a>
          <Button
            variant="ghost"
            size="sm"
            className="docs-mobile-nav-btn"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            Menu
          </Button>
        </div>
      </header>

      <div className="docs-shell">
        <aside className={`docs-sidebar ${mobileNavOpen ? "is-open" : ""}`} aria-label="Component navigation">
          <div style={{ marginBottom: 18 }}>
            <Input
              type="search"
              value={navFilter}
              onChange={(e) => setNavFilter(e.target.value)}
              placeholder={
                activeLib === "base"
                  ? "Filter 28 Base UI components..."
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
                  <Badge tone="success" dot>
                    All Tests Passing
                  </Badge>
                  <Badge tone="neutral">Dark &amp; Light Parity</Badge>
                </div>
              </section>

              <TokenShowcase />
              <ComponentShowcases />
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
                    <strong>28</strong>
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
                    <strong>30</strong>
                    <span>shadcn Registry Items</span>
                  </div>
                </div>

                <div className="docs-preview-row">
                  <Badge tone="accent">@base-ui/react v1.10</Badge>
                  <Badge tone="success" dot>
                    Registry Ready
                  </Badge>
                  <Badge tone="neutral">TanStack Table · cmdk</Badge>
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

              <BaseShowcases />
            </>
          )}
        </main>
      </div>
    </ToastProvider>
  );
}
export default App;
