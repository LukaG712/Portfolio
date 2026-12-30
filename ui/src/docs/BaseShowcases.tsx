import { Suspense, lazy, useState } from "react";
import {
  Accordion,
  Button,
  Checkbox,
  Collapsible,
  Dialog,
  Menu,
  Meter,
  NumberField,
  Popover,
  Select,
  Switch,
  Tabs,
  ToastProvider,
  Tooltip,
  TooltipProvider
} from "../base-lib";
import { BaseAgentWorkbench } from "./BaseAgentWorkbench";
import { ComponentDoc } from "./ComponentDoc";

const BaseShowcasesExtra = lazy(() =>
  import("./BaseShowcasesExtra").then((m) => ({ default: m.BaseShowcasesExtra }))
);
const BaseShowcasesCraft = lazy(() =>
  import("./BaseShowcasesCraft").then((m) => ({ default: m.BaseShowcasesCraft }))
);
const BaseShowcasesMore = lazy(() =>
  import("./BaseShowcasesMore").then((m) => ({ default: m.BaseShowcasesMore }))
);
const BaseShowcasesCore = lazy(() =>
  import("./BaseShowcasesCore").then((m) => ({ default: m.BaseShowcasesCore }))
);

function RegistryCliHint({ item }: { item: string }) {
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
      <code>npx shadcn@latest add https://gosseye.dev/ui/r/{item}.json</code>
    </div>
  );
}

export function BaseShowcases() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState("base-ui");
  const [lastMenuAction, setLastMenuAction] = useState("None");
  const [notifications, setNotifications] = useState(true);
  const [telemetry, setTelemetry] = useState(false);
  const [quantity, setQuantity] = useState<number | null>(4);
  const [cpuLoad, setCpuLoad] = useState(64);

  return (
    <ToastProvider>
      <TooltipProvider>
        <div className="bui-scope">
        <BaseAgentWorkbench />
        {/* OVERLAYS & MENUS */}
        <ComponentDoc
          id="base-dialog"
          name="Dialog"
          status="BASE UI · TAILWIND"
          description="Accessible modal dialog built on @base-ui/react/dialog with backdrop blur, focus trapping, Escape dismissal, and smooth CSS transitions."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/dialog.json
<Dialog
  open={open}
  onOpenChange={setOpen}
  trigger="Open Dialog"
  title="Deploy to Production"
  description="This publishes the latest registry artifacts to gosseye.dev/ui."
  footer={
    <>
      <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={() => setOpen(false)}>Confirm</Button>
    </>
  }
>
  <p>All 13 registry items are built and verified.</p>
</Dialog>`}
          a11yNotes="Traps focus inside Popup, restores focus to Trigger on close, binds aria-labelledby/aria-describedby automatically, and closes on Escape or backdrop click."
          propsTable={[
            { name: "open / defaultOpen", type: "boolean", description: "Controlled or initial open state." },
            { name: "onOpenChange", type: "(open: boolean) => void", description: "Callback when open state changes." },
            { name: "trigger", type: "ReactNode", description: "Optional trigger element or label." },
            { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Maximum width of the dialog." }
          ]}
        >
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            trigger={<Button variant="primary">Open Dialog</Button>}
            title="Publish Registry Bundle"
            description="Emit shadcn-compatible JSON manifests to /ui/r/ for CLI distribution."
            footer={
              <>
                <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={() => setDialogOpen(false)}>
                  Publish
                </Button>
              </>
            }
          >
            <p className="m-0 text-muted-foreground">
              Consumers can install individual components with{" "}
              <code className="font-mono text-foreground">npx shadcn@latest add</code> without
              pulling unused code.
            </p>
          </Dialog>
          <RegistryCliHint item="dialog" />
        </ComponentDoc>

        <ComponentDoc
          id="base-popover"
          name="Popover"
          status="BASE UI · TAILWIND"
          description="Collision-aware floating popover powered by Floating UI inside @base-ui/react/popover, complete with directional arrow and viewport flipping."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/popover.json
<Popover
  trigger="Inspect Token"
  title="Signal Accent"
  description="Used for focus rings and active tab indicators."
>
  <p>Dark: #FFDA1A · Light: #0058A3</p>
</Popover>`}
          a11yNotes="Manages aria-expanded on the trigger, repositions automatically on scroll/resize, and closes on Escape or outside pointer press."
          propsTable={[
            { name: "trigger", type: "ReactNode", description: "Button label or node that toggles the popover." },
            { name: "side", type: '"top" | "bottom" | "left" | "right"', defaultValue: '"bottom"', description: "Preferred placement side." },
            { name: "align", type: '"start" | "center" | "end"', defaultValue: '"center"', description: "Alignment along the anchor." }
          ]}
        >
          <div className="flex flex-wrap gap-3">
            <Popover
              trigger="Open Popover"
              title="Registry Metadata"
              description="MIT-licensed source distributed as JSON."
              side="bottom"
              align="start"
            >
              <p className="m-0 text-muted-foreground">
                Each component ships as a single self-contained TSX file mapped to your{" "}
                <code className="font-mono text-foreground">--ui-*</code> tokens.
              </p>
            </Popover>
          </div>
          <RegistryCliHint item="popover" />
        </ComponentDoc>

        <ComponentDoc
          id="base-tooltip"
          name="Tooltip"
          status="BASE UI · TAILWIND"
          description="Accessible hover/focus tooltip with shared delay group (TooltipProvider) so moving between adjacent controls feels instant."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/tooltip.json
<TooltipProvider delay={250}>
  <Tooltip content="Copy CLI command">
    <Button variant="secondary">Hover or focus me</Button>
  </Tooltip>
</TooltipProvider>`}
          a11yNotes="Opens on hover and keyboard focus, dismisses on Escape, and links trigger to popup via aria-describedby."
          propsTable={[
            { name: "content", type: "ReactNode", description: "Tooltip text or element." },
            { name: "side", type: '"top" | "bottom" | "left" | "right"', defaultValue: '"top"', description: "Preferred tooltip placement." },
            { name: "children", type: "ReactElement", description: "Interactive trigger element." }
          ]}
        >
          <div className="flex flex-wrap gap-3">
            <Tooltip content="Top placement (default)" side="top">
              <Button variant="secondary">Top Tooltip</Button>
            </Tooltip>
            <Tooltip content="Right placement" side="right">
              <Button variant="secondary">Right Tooltip</Button>
            </Tooltip>
          </div>
          <RegistryCliHint item="tooltip" />
        </ComponentDoc>

        <ComponentDoc
          id="base-select"
          name="Select"
          status="BASE UI · TAILWIND"
          description="Keyboard-first select dropdown with typeahead search, active checkmark indicator, and collision-aware popup."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/select.json
<Select
  label="Primitive Engine"
  value={value}
  onValueChange={setValue}
  options={[
    { value: "base-ui", label: "Base UI (@base-ui/react)" },
    { value: "react-aria", label: "React Aria Components" },
    { value: "ark-ui", label: "Ark UI (Zag.js)" }
  ]}
/>`}
          a11yNotes="Supports ArrowUp/ArrowDown, Home/End, type-to-select, Enter/Space selection, and Escape dismissal."
          propsTable={[
            { name: "options", type: "SelectOption[]", description: "Array of { value, label, disabled? }." },
            { name: "value / defaultValue", type: "string", description: "Controlled or initial selected value." },
            { name: "onValueChange", type: "(value: string) => void", description: "Fires when selection changes." }
          ]}
        >
          <div className="flex flex-wrap items-end gap-4">
            <Select
              label="Primitive Engine"
              value={selectedFramework}
              onValueChange={setSelectedFramework}
              options={[
                { value: "base-ui", label: "Base UI (@base-ui/react)" },
                { value: "react-aria", label: "React Aria Components" },
                { value: "ark-ui", label: "Ark UI (Zag.js)" },
                { value: "legacy", label: "Legacy Custom", disabled: true }
              ]}
            />
            <span className="font-mono text-xs text-muted-foreground">
              Selected: <code className="text-foreground">{selectedFramework}</code>
            </span>
          </div>
          <RegistryCliHint item="select" />
        </ComponentDoc>

        <ComponentDoc
          id="base-menu"
          name="Menu"
          status="BASE UI · TAILWIND"
          description="Dropdown action menu with keyboard shortcuts, separators, disabled states, and destructive item styling."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/menu.json
<Menu
  trigger="Actions"
  items={[
    { id: "copy", label: "Copy Registry URL", shortcut: "⌘C", onSelect: () => {} },
    { id: "sep", type: "separator" },
    { id: "delete", label: "Delete Draft", danger: true, onSelect: () => {} }
  ]}
/>`}
          a11yNotes="Implements WAI-ARIA Menu pattern with roving tabindex, ArrowUp/ArrowDown navigation, and Escape to close."
          propsTable={[
            { name: "trigger", type: "ReactNode", description: "Button label for the menu trigger." },
            { name: "items", type: "MenuItem[]", description: "Action items or separators." },
            { name: "side / align", type: "Placement", defaultValue: '"bottom" / "start"', description: "Popup positioning." }
          ]}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Menu
              trigger="Workspace Actions"
              items={[
                {
                  id: "copy",
                  label: "Copy Registry URL",
                  shortcut: "⌘C",
                  onSelect: () => setLastMenuAction("Copied Registry URL")
                },
                {
                  id: "export",
                  label: "Export JSON Manifest",
                  shortcut: "⌘E",
                  onSelect: () => setLastMenuAction("Exported JSON Manifest")
                },
                { id: "sep-1", type: "separator" },
                {
                  id: "archive",
                  label: "Archive Component",
                  disabled: true
                },
                {
                  id: "reset",
                  label: "Reset Draft",
                  danger: true,
                  onSelect: () => setLastMenuAction("Reset Draft")
                }
              ]}
            />
            <span className="font-mono text-xs text-muted-foreground">
              Last action: <code className="text-foreground">{lastMenuAction}</code>
            </span>
          </div>
          <RegistryCliHint item="menu" />
        </ComponentDoc>

        {/* NAVIGATION & DISCLOSURE */}
        <ComponentDoc
          id="base-tabs"
          name="Tabs"
          status="BASE UI · TAILWIND"
          description="Tabs with an animated signal indicator driven by Base UI's --active-tab-left and --active-tab-width CSS variables."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/tabs.json
<Tabs
  defaultValue="install"
  items={[
    { value: "install", label: "CLI Install", content: "npx shadcn@latest add ..." },
    { value: "manual", label: "Manual", content: "Copy TSX + cn.ts" }
  ]}
/>`}
          a11yNotes="Automatic arrow-key roving focus across tabs, Home/End jumps, and aria-selected/aria-controls wiring."
          propsTable={[
            { name: "items", type: "TabItem[]", description: "Tab definitions with value, label, content, disabled?." },
            { name: "value / defaultValue", type: "string", description: "Controlled or initial active tab." },
            { name: "onValueChange", type: "(value: string) => void", description: "Fires when active tab changes." }
          ]}
        >
          <Tabs
            defaultValue="cli"
            items={[
              {
                value: "cli",
                label: "shadcn CLI",
                content:
                  "Install any component directly into a consumer Next.js or Vite app via https://gosseye.dev/ui/r/<name>.json."
              },
              {
                value: "npm",
                label: "Workspace Source",
                content:
                  "Import directly from src/base-lib inside gosseye.dev projects with zero extra build step."
              },
              {
                value: "tokens",
                label: "Token Parity",
                content:
                  "Tailwind v4 @theme inline maps utilities straight to --ui-* CSS variables for instant dark/light parity."
              }
            ]}
          />
          <RegistryCliHint item="tabs" />
        </ComponentDoc>

        <ComponentDoc
          id="base-accordion"
          name="Accordion"
          status="BASE UI · TAILWIND"
          description="Multi-section disclosure accordion with animated panel height and rotating chevron indicator."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/accordion.json
<Accordion
  defaultValue={["a"]}
  items={[
    { value: "a", title: "MIT Licensed", content: "Safe for commercial apps and redistribution." },
    { value: "b", title: "Tailwind v4 Native", content: "No tailwind.config.js required." }
  ]}
/>`}
          a11yNotes="Uses semantic heading + button triggers with aria-expanded and aria-controls, supporting ArrowUp/ArrowDown navigation."
          propsTable={[
            { name: "items", type: "AccordionItem[]", description: "Array of { value, title, content, disabled? }." },
            { name: "multiple", type: "boolean", defaultValue: "false", description: "Allow multiple panels open simultaneously." },
            { name: "defaultValue", type: "string[]", description: "Initially expanded item values." }
          ]}
        >
          <Accordion
            defaultValue={["license"]}
            items={[
              {
                value: "license",
                title: "Can I use this commercially?",
                content:
                  "Yes. @base-ui/react, Tailwind CSS, lucide-react, and @gosseye/ui-base are all MIT licensed."
              },
              {
                value: "core",
                title: "Does it overwrite the Core @gosseye/ui library?",
                content:
                  "No. Core lives in src/lib/ with zero external dependencies, while Base UI + Tailwind lives in src/base-lib/."
              },
              {
                value: "registry",
                title: "How is it distributed?",
                content:
                  "Run npm run build:registry to generate shadcn-compatible JSON manifests in public/r/."
              }
            ]}
          />
          <RegistryCliHint item="accordion" />
        </ComponentDoc>

        <ComponentDoc
          id="base-collapsible"
          name="Collapsible"
          status="BASE UI · TAILWIND"
          description="Brand-new component not in Core: lightweight single-panel disclosure for progressive details, filters, and changelogs."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/collapsible.json
<Collapsible triggerLabel="Show build metadata">
  <p>Vite 6 · React 19 · Tailwind v4 · Base UI 1.10</p>
</Collapsible>`}
          a11yNotes="Sets aria-expanded and aria-controls on the trigger and toggles visibility cleanly with Enter or Space."
          propsTable={[
            { name: "triggerLabel", type: "string", description: "Text displayed inside the disclosure button." },
            { name: "defaultOpen / open", type: "boolean", defaultValue: "false", description: "Initial or controlled open state." },
            { name: "onOpenChange", type: "(open: boolean) => void", description: "Callback when toggled." }
          ]}
        >
          <Collapsible triggerLabel="View registry output details">
            <p className="m-0">
              Each component in <code className="font-mono text-foreground">src/base-lib/</code>{" "}
              is compiled into a standalone JSON manifest in{" "}
              <code className="font-mono text-foreground">public/r/</code> with{" "}
              <code className="font-mono text-foreground">@/lib/utils</code> imports ready for
              consumer apps.
            </p>
          </Collapsible>
          <RegistryCliHint item="collapsible" />
        </ComponentDoc>

        {/* INPUTS & CONTROLS */}
        <ComponentDoc
          id="base-button"
          name="Button"
          status="BASE UI · TAILWIND"
          description="CVA-powered button with 4 variants, 3 sizes, and built-in loading spinner matching @gosseye/ui tokens."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/button.json
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Danger</Button>`}
          a11yNotes="Native <button> with focus-visible ring, disabled state, and aria-busy when loading."
          propsTable={[
            { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', defaultValue: '"primary"', description: "Visual style variant." },
            { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Button height and padding." },
            { name: "loading", type: "boolean", defaultValue: "false", description: "Shows spinner and disables clicks." }
          ]}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="secondary" loading>
              Building
            </Button>
          </div>
          <RegistryCliHint item="button" />
        </ComponentDoc>

        <ComponentDoc
          id="base-numberfield"
          name="NumberField"
          status="BASE UI · TAILWIND"
          description="Brand-new component not in Core: numeric input with min/max clamping, increment/decrement buttons, and scrubbable label."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/number-field.json
<NumberField
  label="Worker Threads"
  value={quantity}
  onValueChange={setQuantity}
  min={1}
  max={16}
  step={1}
/>`}
          a11yNotes="Uses role='spinbutton' with aria-valuenow, aria-valuemin, aria-valuemax, ArrowUp/ArrowDown stepping, and pointer scrubbing on the label."
          propsTable={[
            { name: "value / defaultValue", type: "number | null", defaultValue: "0", description: "Current numeric value." },
            { name: "min / max / step", type: "number", defaultValue: "step: 1", description: "Clamping bounds and step increment." },
            { name: "onValueChange", type: "(value: number | null) => void", description: "Fires on valid numeric change." }
          ]}
        >
          <div className="flex flex-wrap items-end gap-4">
            <NumberField
              label="Worker Threads (1–16)"
              value={quantity}
              onValueChange={setQuantity}
              min={1}
              max={16}
              step={1}
            />
            <span className="font-mono text-xs text-muted-foreground">
              Value: <code className="text-foreground">{quantity ?? "null"}</code>
            </span>
          </div>
          <RegistryCliHint item="number-field" />
        </ComponentDoc>

        <ComponentDoc
          id="base-switch"
          name="Switch"
          status="BASE UI · TAILWIND"
          description="Accessible toggle switch built on @base-ui/react/switch with label and optional helper description."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/switch.json
<Switch
  label="Strict Registry Validation"
  description="Verify schema and imports before publishing."
  checked={enabled}
  onCheckedChange={setEnabled}
/>`}
          a11yNotes="Renders a button with role='switch' and aria-checked, clickable via label, Space, or Enter."
          propsTable={[
            { name: "label", type: "string", description: "Primary label text." },
            { name: "description", type: "string", description: "Optional helper text." },
            { name: "checked / defaultChecked", type: "boolean", description: "Controlled or initial state." }
          ]}
        >
          <div className="flex flex-col gap-3">
            <Switch
              label="Strict Registry Validation"
              description="Verify schema and imports before publishing."
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>
          <RegistryCliHint item="switch" />
        </ComponentDoc>

        <ComponentDoc
          id="base-checkbox"
          name="Checkbox"
          status="BASE UI · TAILWIND"
          description="Accessible checkbox with checked, unchecked, and indeterminate states built on @base-ui/react/checkbox."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/checkbox.json
<Checkbox
  label="Include MIT license header"
  checked={checked}
  onCheckedChange={setChecked}
/>`}
          a11yNotes="Uses role='checkbox' with aria-checked='true' | 'false' | 'mixed' for indeterminate state."
          propsTable={[
            { name: "label", type: "string", description: "Checkbox label." },
            { name: "indeterminate", type: "boolean", defaultValue: "false", description: "Shows mixed state indicator." },
            { name: "checked / defaultChecked", type: "boolean", description: "Controlled or initial checked state." }
          ]}
        >
          <div className="flex flex-col gap-3">
            <Checkbox
              label="Emit shadcn registry JSON"
              description="Generate public/r/*.json for CLI installation."
              checked={telemetry}
              onCheckedChange={setTelemetry}
            />
            <Checkbox label="Indeterminate selection" indeterminate />
          </div>
          <RegistryCliHint item="checkbox" />
        </ComponentDoc>

        {/* FEEDBACK & DATA */}
        <ComponentDoc
          id="base-meter"
          name="Meter"
          status="BASE UI · TAILWIND"
          description="Brand-new component not in Core: semantic gauge for quotas, storage, or CPU usage (distinct from Progress for task completion)."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/meter.json
<Meter label="Bundle Budget" value={64} max={100} tone="success" valueLabel="64 KB" />`}
          a11yNotes="Uses role='meter' with aria-valuenow, aria-valuemin, aria-valuemax, and associated label."
          propsTable={[
            { name: "label", type: "string", description: "Accessible meter label." },
            { name: "value", type: "number", description: "Current scalar measurement." },
            { name: "min / max", type: "number", defaultValue: "0 / 100", description: "Measurement bounds." },
            { name: "tone", type: '"neutral" | "success" | "warning" | "danger"', defaultValue: '"neutral"', description: "Semantic indicator color." }
          ]}
        >
          <div className="flex w-full max-w-md flex-col gap-4">
            <Meter
              label="Bundle Budget"
              value={cpuLoad}
              max={100}
              tone={cpuLoad > 85 ? "danger" : cpuLoad > 65 ? "warning" : "success"}
              valueLabel={`${cpuLoad}%`}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setCpuLoad((v) => Math.max(0, v - 15))}
              >
                -15%
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setCpuLoad((v) => Math.min(100, v + 15))}
              >
                +15%
              </Button>
            </div>
          </div>
          <RegistryCliHint item="meter" />
        </ComponentDoc>

        <Suspense fallback={null}>
          <BaseShowcasesExtra />
          <BaseShowcasesCraft />
          <BaseShowcasesMore />
          <BaseShowcasesCore />
        </Suspense>
      </div>
    </TooltipProvider>
  </ToastProvider>
  );
}
