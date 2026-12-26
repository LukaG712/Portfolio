import { useEffect, useState } from "react";
import { Badge, Button, ToastProvider } from "./lib";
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
    heading: "Layout & Motion",
    items: [
      { id: "navbar", label: "Navbar" },
      { id: "herospiral", label: "HeroSpiral" },
      { id: "odometer", label: "OdometerText" }
    ]
  },
  {
    heading: "Core Primitives",
    items: [
      { id: "button", label: "Button" },
      { id: "field", label: "Field & Input" },
      { id: "switch", label: "Switch" },
      { id: "badge", label: "Badge" },
      { id: "card", label: "Card" },
      { id: "tabs", label: "Tabs" }
    ]
  },
  {
    heading: "Overlays & Data",
    items: [
      { id: "dialog", label: "Dialog" },
      { id: "select", label: "Select" },
      { id: "toast", label: "Toast" },
      { id: "commandpalette", label: "CommandPalette" },
      { id: "accordion", label: "Accordion" },
      { id: "tooltip", label: "Tooltip" },
      { id: "datatable", label: "DataTable" }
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
          {NAV_GROUPS.map((group) => (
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
              Designed for keyboard-first accessibility, predictable CSS design tokens, and visual
              consistency across the <code>gosseye.dev</code> ecosystem.
            </p>

            <div className="docs-stat-grid">
              <div className="docs-stat">
                <strong>16</strong>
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
                <strong>Vitest</strong>
                <span>Testing Library Suite</span>
              </div>
            </div>

            <div className="docs-preview-row">
              <Badge tone="accent">v1.0.0</Badge>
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
