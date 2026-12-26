import { useState } from "react";
import {
  Breadcrumbs,
  Navbar,
  Pagination,
  SegmentedControl,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  type NavbarVariant
} from "../../lib";
import { ComponentDoc } from "../ComponentDoc";

export function NavigationShowcases() {
  const [navVariant, setNavVariant] = useState<NavbarVariant>("bar");
  const [activeNav, setActiveNav] = useState("works");
  const [page, setPage] = useState(2);

  const navItems = [
    {
      id: "works",
      label: "Works",
      href: "#navbar",
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        setActiveNav("works");
      }
    },
    {
      id: "ui",
      label: "UI Library",
      href: "#navbar",
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        setActiveNav("ui");
      }
    },
    {
      id: "contact",
      label: "Contact",
      href: "#navbar",
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        setActiveNav("contact");
      }
    }
  ];

  return (
    <>
      <ComponentDoc
        id="navbar"
        name="Navbar (3 Variants)"
        description="Responsive architectural topbar with 3 visual styles (Bar, Minimal, Floating), odometer links, active route indicator, live status ping, and mobile drawer."
        a11yNotes="Uses semantic <header> and <nav aria-label='Primary navigation'>, sets aria-current='page' on the active link, and manages aria-expanded + aria-controls on the mobile toggle."
        code={`<Navbar
  variant="${navVariant}"
  brand="Luka Gosseye"
  activeId="${activeNav}"
  statusText="Available"
  items={[
    { id: "works", label: "Works", href: "#works" },
    { id: "ui", label: "UI Library", href: "#ui" },
    { id: "contact", label: "Contact", href: "#contact" }
  ]}
/>`}
        propsTable={[
          { name: "variant", type: '"bar" | "minimal" | "floating"', defaultValue: '"bar"', description: "Header chrome style." },
          { name: "brand", type: "ReactNode", description: "Left-aligned brand mark or text." },
          { name: "items", type: "NavItem[]", description: "Navigation items with optional click handlers." },
          { name: "activeId", type: "string", description: "Marks active link with aria-current='page'." },
          { name: "statusText", type: "string", description: "Optional live pulsing status indicator." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <SegmentedControl
            label="Navbar variant"
            size="sm"
            value={navVariant}
            onValueChange={(v) => setNavVariant(v as NavbarVariant)}
            options={[
              { value: "bar", label: "Bar" },
              { value: "minimal", label: "Minimal" },
              { value: "floating", label: "Floating Pill" }
            ]}
          />
          <Navbar
            variant={navVariant}
            brand="Luka Gosseye"
            brandHref="#navbar"
            activeId={activeNav}
            statusText="Antwerp"
            items={navItems}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="breadcrumbs"
        name="Breadcrumbs"
        description="Hierarchical path trail with customizable separator and current-page semantics."
        a11yNotes="Wrapped in <nav aria-label='Breadcrumb'> with an ordered list and aria-current='page' on the final crumb."
        code={`<Breadcrumbs
  separator="›"
  items={[
    { label: "gosseye.dev", href: "/" },
    { label: "UI Library", href: "/ui/" },
    { label: "Navigation" }
  ]}
/>`}
        propsTable={[
          { name: "items", type: "BreadcrumbItem[]", description: "Array of { label, href? }." },
          { name: "separator", type: "string", defaultValue: '"/"', description: "Visual divider between crumbs." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Breadcrumbs
            items={[
              { label: "gosseye.dev", href: "/" },
              { label: "portfolio", href: "/portfolio/" },
              { label: "Breadcrumbs" }
            ]}
          />
          <Breadcrumbs
            separator="›"
            items={[
              { label: "Workspace", href: "#breadcrumbs" },
              { label: "Design System", href: "#breadcrumbs" },
              { label: "Tokens" }
            ]}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="pagination"
        name="Pagination"
        description="Smart page switcher with previous/next bounds and automatic ellipsis."
        a11yNotes="Renders <nav aria-label='Pagination'> with aria-current='page' on the active page button and disabled bounds."
        code={`<Pagination page={page} totalPages={12} onPageChange={setPage} />`}
        propsTable={[
          { name: "page", type: "number", description: "Current 1-based page." },
          { name: "totalPages", type: "number", description: "Total page count." },
          { name: "onPageChange", type: "(page: number) => void", description: "Page change callback." }
        ]}
      >
        <Pagination page={page} totalPages={12} onPageChange={setPage} />
      </ComponentDoc>

      <ComponentDoc
        id="tabs"
        name="Tabs"
        description="Keyboard-navigable tab interface supporting controlled and uncontrolled state."
        a11yNotes="Implements roving tabIndex (0 on active tab, -1 on inactive), ArrowLeft/ArrowRight/Home/End navigation, and aria-controls / aria-labelledby wiring."
        code={`<Tabs defaultValue="tokens">
  <TabList label="Architecture">
    <Tab value="tokens">Tokens</Tab>
    <Tab value="a11y">Accessibility</Tab>
  </TabList>
  <TabPanel value="tokens">...</TabPanel>
  <TabPanel value="a11y">...</TabPanel>
</Tabs>`}
        propsTable={[
          { name: "defaultValue", type: "string", description: "Initial active tab value." },
          { name: "value / onValueChange", type: "string / fn", description: "Optional controlled mode." },
          { name: "disabled", type: "boolean", defaultValue: "false", description: "Skips disabled tabs during keyboard navigation." }
        ]}
      >
        <Tabs defaultValue="tokens">
          <TabList label="Library highlights">
            <Tab value="tokens">Design Tokens</Tab>
            <Tab value="a11y">Accessibility</Tab>
            <Tab value="tests">Vitest Suite</Tab>
          </TabList>
          <TabPanel value="tokens">
            3-layer CSS variables switch cleanly between dark (#020202) and light (#FAFAFA) themes.
          </TabPanel>
          <TabPanel value="a11y">
            Full keyboard support across Tabs, Select, Switch, SegmentedControl, Dialog, and Drawer.
          </TabPanel>
          <TabPanel value="tests">
            Verified with 21 Vitest + React Testing Library assertions against real DOM interactions.
          </TabPanel>
        </Tabs>
      </ComponentDoc>
    </>
  );
}
