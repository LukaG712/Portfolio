import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Input, ToastProvider } from "./lib";
import { ComponentShowcases } from "./docs/ComponentShowcases";
import { TokenShowcase } from "./docs/TokenShowcase";
import "./docs/docs.css";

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
      { id: "navbar", label: "Navbar (3 Styles)" },
      { id: "breadcrumbs", label: "Breadcrumbs" },
      { id: "pagination", label: "Pagination" },
      { id: "tabs", label: "Tabs" }
    ]
  },
  {
    heading: "Hero & Motion",
    items: [
      { id: "herospiral", label: "HeroSpiral" },
      { id: "herogrid", label: "HeroGrid" },
      { id: "heroterminal", label: "HeroTerminal" },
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

export function App() {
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

  const filteredGroups = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    if (!q) return NAV_GROUPS;
    return NAV_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(q))
    })).filter((g) => g.items.length > 0);
  }, [navFilter]);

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
              placeholder="Filter 38 components..."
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
          <section id="overview" className="docs-hero">
            <span className="docs-kicker">REACT 19 · STRICT TYPESCRIPT · WAI-ARIA</span>
            <h1 className="docs-h1">gosseye/ui</h1>
            <p className="docs-lead">
              A zero-dependency React &amp; TypeScript component library built by Luka Gosseye.
              Designed for keyboard-first accessibility, multiple layout variants per category, and
              visual consistency across the <code>gosseye.dev</code> ecosystem.
            </p>

            <div className="docs-stat-grid">
              <div className="docs-stat">
                <strong>38</strong>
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
                <strong>28 / 28</strong>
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
        </main>
      </div>
    </ToastProvider>
  );
}
export default App;
