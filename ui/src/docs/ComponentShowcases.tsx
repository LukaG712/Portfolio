import { useState } from "react";
import {
  Accordion,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CommandPalette,
  DataTable,
  Dialog,
  Field,
  HeroSpiral,
  Input,
  Navbar,
  OdometerText,
  Select,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tooltip,
  useToast,
  type DataTableColumn
} from "../lib";
import { ComponentDoc } from "./ComponentDoc";

interface ComponentRow extends Record<string, unknown> {
  name: string;
  category: string;
  pattern: string;
  tests: number;
}

const TABLE_DATA: ComponentRow[] = [
  { name: "Button", category: "Action", pattern: "Native <button> + aria-busy", tests: 3 },
  { name: "Field & Input", category: "Form", pattern: "useId() + aria-describedby", tests: 2 },
  { name: "Switch", category: "Form", pattern: "role=switch + Space/Enter", tests: 2 },
  { name: "Tabs", category: "Navigation", pattern: "Roving tabIndex + Arrows", tests: 4 },
  { name: "Dialog", category: "Overlay", pattern: "Focus trap + Escape restore", tests: 3 },
  { name: "Select", category: "Form", pattern: "Combobox + aria-activedescendant", tests: 4 },
  { name: "Toast", category: "Feedback", pattern: "aria-live=polite + pause-on-hover", tests: 2 },
  { name: "DataTable", category: "Data", pattern: "aria-sort + live filter", tests: 3 }
];

const TABLE_COLUMNS: DataTableColumn<ComponentRow>[] = [
  { key: "name", header: "Component", sortable: true },
  { key: "category", header: "Category", sortable: true },
  { key: "pattern", header: "A11y Pattern" },
  {
    key: "tests",
    header: "Assertions",
    sortable: true,
    render: (row) => <Badge size="sm">{row.tests} checks</Badge>
  }
];

export function ComponentShowcases() {
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [email, setEmail] = useState("luka@gosseye.dev");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("works");
  const [spiralPhrase, setSpiralPhrase] = useState("LUKA GOSSEYE ");
  const [framework, setFramework] = useState("react");
  const { toast } = useToast();

  const validateEmail = (next: string) => {
    setEmail(next);
    if (!next.includes("@")) {
      setEmailError("Enter a valid email address.");
    } else {
      setEmailError(undefined);
    }
  };

  return (
    <>
      <ComponentDoc
        id="navbar"
        name="Navbar"
        description="Responsive architectural topbar with centered odometer links, active route indicator, live status ping, and mobile drawer."
        a11yNotes="Uses semantic <header> and <nav aria-label='Primary navigation'>, sets aria-current='page' on the active link, and manages aria-expanded + aria-controls on the mobile menu button."
        code={`<Navbar
  brand="Luka Gosseye"
  activeId={activeNav}
  statusText="Available"
  items={[
    { id: "works", label: "Works", href: "#works" },
    { id: "ui", label: "UI Library", href: "#ui" },
    { id: "contact", label: "Contact", href: "#contact" }
  ]}
/>`}
        propsTable={[
          { name: "brand", type: "ReactNode", description: "Left-aligned brand mark or text." },
          { name: "items", type: "NavItem[]", description: "Array of { id, label, href, onClick? }." },
          { name: "activeId", type: "string", description: "Marks matching item with aria-current='page'." },
          { name: "statusText", type: "string", description: "Optional live pulsing status indicator." },
          { name: "sticky", type: "boolean", defaultValue: "false", description: "Sticks navbar to top of viewport." }
        ]}
      >
        <Navbar
          brand="Luka Gosseye"
          brandHref="#navbar"
          activeId={activeNav}
          statusText="Available in Antwerp"
          items={[
            {
              id: "works",
              label: "Works",
              href: "#navbar",
              onClick: (e) => {
                e.preventDefault();
                setActiveNav("works");
              }
            },
            {
              id: "process",
              label: "Process",
              href: "#navbar",
              onClick: (e) => {
                e.preventDefault();
                setActiveNav("process");
              }
            },
            {
              id: "contact",
              label: "Contact",
              href: "#navbar",
              onClick: (e) => {
                e.preventDefault();
                setActiveNav("contact");
              }
            }
          ]}
          actions={
            <Button variant="secondary" size="sm" onClick={() => setCmdOpen(true)}>
              ⌘K
            </Button>
          }
        />
      </ComponentDoc>

      <ComponentDoc
        id="herospiral"
        name="HeroSpiral"
        description="Interactive concentric kinetic typography canvas ported from gosseye.dev/portfolio. Responds to cursor proximity, click-and-hold charge, release ripples, and theme changes."
        a11yNotes="Canvas carries role='img' with aria-label, provides a keyboard-accessible Hold button (aria-pressed), and freezes to a static frame when prefers-reduced-motion: reduce is active."
        code={`<HeroSpiral
  phrase="LUKA GOSSEYE "
  ringCount={18}
  height={340}
  badge={<Badge tone="accent" size="sm">CANVAS 2D</Badge>}
/>`}
        propsTable={[
          { name: "phrase", type: "string", defaultValue: '"GOSSEYE UI "', description: "Repeating phrase rendered along concentric rings." },
          { name: "ringCount", type: "number", defaultValue: "18", description: "Number of concentric typography rings." },
          { name: "height", type: "number", defaultValue: "360", description: "Stage height in pixels." },
          { name: "showHoldControl", type: "boolean", defaultValue: "true", description: "Shows interactive CLICK & HOLD button." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ maxWidth: 320 }}>
            <Field label="Spiral phrase">
              {(props) => (
                <Input
                  {...props}
                  value={spiralPhrase}
                  onChange={(e) => setSpiralPhrase(e.target.value.toUpperCase() || "GOSSEYE ")}
                />
              )}
            </Field>
          </div>
          <HeroSpiral
            phrase={spiralPhrase}
            ringCount={18}
            height={320}
            badge={<Badge tone="neutral" size="sm">Hover · Click &amp; Hold</Badge>}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="odometer"
        name="OdometerText"
        description="Per-character vertical roll micro-interaction used on navigation links and ticket buttons across gosseye.dev."
        a11yNotes="Exposes a single clean aria-label on the wrapper while marking duplicated character stacks aria-hidden='true' so screen readers never read letters twice."
        code={`<Button variant="secondary">
  <OdometerText text="EXPLORE WORKS" />
</Button>`}
        propsTable={[
          { name: "text", type: "string", description: "Text string to animate character-by-character." },
          { name: "active", type: "boolean", defaultValue: "false", description: "Forces the rolled state programmatically." }
        ]}
      >
        <div className="docs-preview-row">
          <Button variant="primary">
            <OdometerText text="EXPLORE WORKS" />
          </Button>
          <Button variant="secondary">
            <OdometerText text="HOVER TO ROLL" />
          </Button>
        </div>
      </ComponentDoc>
      <ComponentDoc
        id="button"
        name="Button"
        description="Accessible action button with 4 visual variants, 3 sizes, loading spinner, and ref forwarding."
        a11yNotes="Uses native <button> with type='button' by default. Sets aria-busy='true' and disables pointer/keyboard activation while loading."
        code={`<Button variant="primary" size="md" loading={isSaving} onClick={handleSave}>
  Deploy Build
</Button>`}
        propsTable={[
          { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', defaultValue: '"primary"', description: "Visual emphasis." },
          { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Height and horizontal padding." },
          { name: "loading", type: "boolean", defaultValue: "false", description: "Shows spinner and sets aria-busy." },
          { name: "leftIcon / rightIcon", type: "ReactNode", description: "Optional inline icon slots." }
        ]}
      >
        <div className="docs-preview-row">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button
            variant="secondary"
            loading={loadingDemo}
            onClick={() => {
              setLoadingDemo(true);
              window.setTimeout(() => setLoadingDemo(false), 1100);
            }}
          >
            {loadingDemo ? "Building..." : "Trigger Loading"}
          </Button>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="field"
        name="Field & Input"
        description="Form field wrapper that automatically links label, hint, and validation error IDs to the underlying input."
        a11yNotes="Generates unique IDs via useId(), binds htmlFor, sets aria-describedby for hints/errors, and announces errors with role='alert' + aria-invalid='true'."
        code={`<Field label="Work email" hint="Used for release alerts" error={error} required>
  {(inputProps) => <Input {...inputProps} value={email} onChange={onChange} />}
</Field>`}
        propsTable={[
          { name: "label", type: "string", description: "Visible label text." },
          { name: "hint", type: "string", description: "Helper text shown when there is no error." },
          { name: "error", type: "string", description: "Validation error message." },
          { name: "prefix / suffix", type: "ReactNode", description: "Optional adornments on Input." }
        ]}
      >
        <div style={{ maxWidth: 380 }}>
          <Field
            label="Work email"
            hint="Try removing '@' to preview live validation."
            error={emailError}
            required
          >
            {(props) => (
              <Input
                {...props}
                prefix="@"
                value={email}
                onChange={(e) => validateEmail(e.target.value)}
              />
            )}
          </Field>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="switch"
        name="Switch"
        description="Binary toggle control following the WAI-ARIA switch pattern."
        a11yNotes="Renders <button role='switch' aria-checked={checked}> with aria-labelledby and aria-describedby. Supports Space and Enter keys."
        code={`<Switch
  checked={reducedMotion}
  onCheckedChange={setReducedMotion}
  label="Respect reduced motion"
  description="Disables non-essential transitions."
/>`}
        propsTable={[
          { name: "checked", type: "boolean", description: "Controlled toggle state." },
          { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when toggled." },
          { name: "label", type: "string", description: "Accessible label." },
          { name: "description", type: "string", description: "Optional secondary explanation." }
        ]}
      >
        <Switch
          checked={reducedMotion}
          onCheckedChange={setReducedMotion}
          label="Respect reduced motion"
          description="Disables non-essential UI transitions when enabled."
        />
      </ComponentDoc>

      <ComponentDoc
        id="badge"
        name="Badge"
        description="Compact status indicator for release states, categories, and verification tags."
        a11yNotes="Non-interactive semantic span; status dots are marked aria-hidden='true' so screen readers read only the label."
        code={`<Badge tone="success" dot>Verified</Badge>`}
        propsTable={[
          { name: "tone", type: '"neutral" | "accent" | "success" | "warning" | "danger"', defaultValue: '"neutral"', description: "Color semantics." },
          { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "Padding and font size." },
          { name: "dot", type: "boolean", defaultValue: "false", description: "Renders a leading status dot." }
        ]}
      >
        <div className="docs-preview-row">
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success" dot>Passing</Badge>
          <Badge tone="warning" dot>Beta</Badge>
          <Badge tone="danger" dot>Blocked</Badge>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="card"
        name="Card"
        description="Composable surface container with Header, Title, Description, Content, and Footer slots."
        a11yNotes="Uses semantic heading levels via CardTitle and clean 1px architectural contrast borders."
        code={`<Card elevated interactive>
  <CardHeader>
    <CardTitle>Design System</CardTitle>
    <CardDescription>Zero runtime UI dependencies.</CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
</Card>`}
        propsTable={[
          { name: "elevated", type: "boolean", defaultValue: "false", description: "Uses elevated surface and subtle shadow." },
          { name: "interactive", type: "boolean", defaultValue: "false", description: "Adds hover border & lift transition." }
        ]}
      >
        <Card elevated interactive style={{ maxWidth: 420 }}>
          <CardHeader>
            <CardTitle>Autonomous Component Audit</CardTitle>
            <CardDescription>Strict TypeScript · Accessible by default</CardDescription>
          </CardHeader>
          <CardContent>
            All 10 primitives share CSS design tokens with gosseye.dev and pass automated
            keyboard and ARIA assertions.
          </CardContent>
          <CardFooter>
            <Badge tone="success" size="sm" dot>
              8 / 8 Tests Passing
            </Badge>
          </CardFooter>
        </Card>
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
            Full keyboard support across Tabs, Select, Switch, and Dialog focus trapping.
          </TabPanel>
          <TabPanel value="tests">
            Tested with Vitest + React Testing Library + user-event against real DOM interactions.
          </TabPanel>
        </Tabs>
      </ComponentDoc>

      <ComponentDoc
        id="dialog"
        name="Dialog"
        description="Portal modal dialog with focus trapping, backdrop dismissal, and focus restoration."
        a11yNotes="Locks body scroll, traps Tab/Shift+Tab inside focusable children, closes on Escape, and restores focus to the trigger element on close."
        code={`<Dialog open={open} onOpenChange={setOpen} title="Ship Release">
  <p>Confirm production build?</p>
</Dialog>`}
        propsTable={[
          { name: "open", type: "boolean", description: "Controls dialog visibility." },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on Escape, close button, or backdrop click." },
          { name: "title", type: "string", description: "Required accessible heading." },
          { name: "footer", type: "ReactNode", description: "Optional action footer." }
        ]}
      >
        <div>
          <Button onClick={() => setDialogOpen(true)}>Open Dialog</Button>
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title="Publish v1.0.0"
            description="Press Tab to cycle focus or Escape to close and restore focus."
            footer={
              <>
                <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setDialogOpen(false);
                    toast({ title: "Published", description: "Release queued.", tone: "success" });
                  }}
                >
                  Confirm
                </Button>
              </>
            }
          >
            <p style={{ margin: 0, color: "var(--ui-ink-muted)" }}>
              This dialog is rendered via <code>createPortal</code> into <code>document.body</code> with full keyboard focus management.
            </p>
          </Dialog>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="select"
        name="Select"
        description="Custom accessible select combobox with keyboard navigation and type-ahead search."
        a11yNotes="Implements role='combobox', aria-expanded, aria-activedescendant, ArrowUp/ArrowDown/Home/End, Escape, Enter/Space, and disabled option skipping."
        code={`<Select
  label="Primary stack"
  value={framework}
  onValueChange={setFramework}
  options={[
    { value: "react", label: "React 19" },
    { value: "vue", label: "Vue 3" }
  ]}
/>`}
        propsTable={[
          { name: "options", type: "SelectOption[]", description: "Array of { value, label, disabled? }." },
          { name: "value", type: "string", description: "Selected option value." },
          { name: "onValueChange", type: "(value: string) => void", description: "Selection callback." }
        ]}
      >
        <div style={{ maxWidth: 280 }}>
          <Select
            label="Primary framework"
            value={framework}
            onValueChange={setFramework}
            options={[
              { value: "react", label: "React 19 + TypeScript" },
              { value: "vue", label: "Vue 3 Composition API" },
              { value: "next", label: "Next.js App Router" },
              { value: "legacy", label: "jQuery (disabled)", disabled: true }
            ]}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="toast"
        name="Toast"
        description="Context-driven notification queue with auto-dismiss and pause-on-hover."
        a11yNotes="Renders inside a dedicated aria-live='polite' region with individual dismiss buttons."
        code={`const { toast } = useToast();
toast({ title: "Saved", description: "Tokens synced.", tone: "success" });`}
        propsTable={[
          { name: "title", type: "string", description: "Primary notification heading." },
          { name: "description", type: "string", description: "Optional supporting copy." },
          { name: "tone", type: '"neutral" | "success" | "danger"', defaultValue: '"neutral"', description: "Left-border semantic accent." },
          { name: "durationMs", type: "number", defaultValue: "4000", description: "Auto-dismiss delay in ms." }
        ]}
      >
        <div className="docs-preview-row">
          <Button
            variant="secondary"
            onClick={() =>
              toast({ title: "Tokens synced", description: "Dark/Light palette updated.", tone: "neutral" })
            }
          >
            Neutral Toast
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast({ title: "Build passed", description: "0 TypeScript errors.", tone: "success" })
            }
          >
            Success Toast
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              toast({ title: "Validation failed", description: "Check required fields.", tone: "danger" })
            }
          >
            Danger Toast
          </Button>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="commandpalette"
        name="CommandPalette"
        description="Keyboard-first modal command launcher with live filtering, shortcut badges, and optional global Cmd/Ctrl+K binding."
        a11yNotes="Implements role='dialog' + aria-modal='true', combobox + listbox wiring, ArrowUp/ArrowDown/Enter/Escape navigation, and restores focus on close."
        code={`<CommandPalette
  open={open}
  onOpenChange={setOpen}
  enableShortcut
  items={[
    { id: "tokens", label: "Jump to Design Tokens", shortcut: "T", onSelect: () => {} }
  ]}
/>`}
        propsTable={[
          { name: "open / onOpenChange", type: "boolean / fn", description: "Controlled visibility state." },
          { name: "items", type: "CommandItem[]", description: "Searchable command actions." },
          { name: "enableShortcut", type: "boolean", defaultValue: "false", description: "Enables global Cmd/Ctrl+K toggle." }
        ]}
      >
        <div className="docs-preview-row">
          <Button onClick={() => setCmdOpen(true)}>Open Command Palette</Button>
          <span style={{ fontFamily: "var(--ui-font-mono)", fontSize: 12, color: "var(--ui-ink-muted)" }}>
            Or press Ctrl+K / ⌘K
          </span>
          <CommandPalette
            open={cmdOpen}
            onOpenChange={setCmdOpen}
            enableShortcut
            items={[
              {
                id: "top",
                label: "Jump to Overview",
                group: "NAV",
                shortcut: "O",
                onSelect: () => document.getElementById("overview")?.scrollIntoView()
              },
              {
                id: "spiral",
                label: "Jump to HeroSpiral",
                group: "NAV",
                shortcut: "H",
                onSelect: () => document.getElementById("herospiral")?.scrollIntoView()
              },
              {
                id: "toast",
                label: "Trigger Success Toast",
                group: "ACTION",
                shortcut: "T",
                onSelect: () =>
                  toast({ title: "Command executed", description: "Triggered via CommandPalette.", tone: "success" })
              }
            ]}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="accordion"
        name="Accordion"
        description="Expandable disclosure list supporting single or multiple open panels."
        a11yNotes="Connects each trigger button to its panel via aria-expanded, aria-controls, role='region', and aria-labelledby."
        code={`<Accordion
  type="single"
  items={[
    { id: "q1", title: "Zero UI dependencies?", content: "Built only with React + TypeScript." }
  ]}
/>`}
        propsTable={[
          { name: "items", type: "AccordionItem[]", description: "Array of { id, title, content }." },
          { name: "type", type: '"single" | "multiple"', defaultValue: '"single"', description: "Allow one or many open panels." },
          { name: "defaultOpenIds", type: "string[]", defaultValue: "[]", description: "Initially expanded item IDs." }
        ]}
      >
        <Accordion
          defaultOpenIds={["a1"]}
          items={[
            {
              id: "a1",
              title: "How are these components tested?",
              content: "Every primitive is verified with Vitest, React Testing Library, and user-event for real keyboard and ARIA interactions."
            },
            {
              id: "a2",
              title: "Do all components share dark/light theme parity?",
              content: "Yes. Both tokens.css and gosseye.dev read the same CSS custom properties and localStorage theme key."
            }
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        id="tooltip"
        name="Tooltip"
        description="Lightweight hover and keyboard-focus hint bubble with 4 placement options."
        a11yNotes="Opens on both hover and keyboard focus, closes on blur or Escape, and associates the tooltip via role='tooltip' + aria-describedby."
        code={`<Tooltip content="Press Ctrl+K to search" placement="top">
  <Button variant="secondary">Hover or Focus</Button>
</Tooltip>`}
        propsTable={[
          { name: "content", type: "ReactNode", description: "Tooltip text or element." },
          { name: "placement", type: '"top" | "bottom" | "left" | "right"', defaultValue: '"top"', description: "Relative position." }
        ]}
      >
        <div className="docs-preview-row">
          <Tooltip content="Top placement" placement="top">
            <Button variant="secondary">Top</Button>
          </Tooltip>
          <Tooltip content="Bottom placement" placement="bottom">
            <Button variant="secondary">Bottom</Button>
          </Tooltip>
          <Tooltip content="Right placement" placement="right">
            <Button variant="secondary">Right</Button>
          </Tooltip>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="datatable"
        name="DataTable"
        description="Generic typed table with sortable columns, live search filtering, and empty states."
        a11yNotes="Uses semantic <table>, <th scope='col'>, and dynamic aria-sort='ascending' | 'descending' | 'none' attributes."
        code={`<DataTable
  data={rows}
  getRowKey={(r) => r.name}
  columns={[
    { key: "name", header: "Component", sortable: true },
    { key: "category", header: "Category", sortable: true }
  ]}
/>`}
        propsTable={[
          { name: "data", type: "T[]", description: "Generic array of row objects." },
          { name: "columns", type: "DataTableColumn<T>[]", description: "Column definitions with optional render/sortValue." },
          { name: "searchable", type: "boolean", defaultValue: "true", description: "Enables live filter input." }
        ]}
      >
        <DataTable
          data={TABLE_DATA}
          columns={TABLE_COLUMNS}
          getRowKey={(row) => row.name}
          caption="gosseye/ui component matrix"
          searchPlaceholder="Filter components..."
        />
      </ComponentDoc>
    </>
  );
}
