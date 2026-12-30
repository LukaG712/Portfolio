import { useState } from "react";
import {
  BaseAccordion,
  BaseButton,
  BaseCheckbox,
  BaseCollapsible,
  BaseDialog,
  BaseMenu,
  BaseMeter,
  BaseNumberField,
  BasePopover,
  BaseSelect,
  BaseSwitch,
  BaseTabs,
  BaseToastProvider,
  BaseTooltip,
  BaseTooltipProvider
} from "../base-lib";
import { BaseAgentWorkbench } from "./BaseAgentWorkbench";
import { BaseShowcasesCraft } from "./BaseShowcasesCraft";
import { BaseShowcasesExtra } from "./BaseShowcasesExtra";
import { BaseShowcasesMore } from "./BaseShowcasesMore";
import { ComponentDoc } from "./ComponentDoc";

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
    <BaseToastProvider>
      <BaseTooltipProvider>
        <div className="bui-scope">
        <BaseAgentWorkbench />
        {/* OVERLAYS & MENUS */}
        <ComponentDoc
          id="base-dialog"
          name="BaseDialog"
          status="BASE UI · TAILWIND"
          description="Accessible modal dialog built on @base-ui/react/dialog with backdrop blur, focus trapping, Escape dismissal, and smooth CSS transitions."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-dialog.json
<BaseDialog
  open={open}
  onOpenChange={setOpen}
  trigger="Open Dialog"
  title="Deploy to Production"
  description="This publishes the latest registry artifacts to gosseye.dev/ui."
  footer={
    <>
      <BaseButton variant="ghost" onClick={() => setOpen(false)}>Cancel</BaseButton>
      <BaseButton onClick={() => setOpen(false)}>Confirm</BaseButton>
    </>
  }
>
  <p>All 13 registry items are built and verified.</p>
</BaseDialog>`}
          a11yNotes="Traps focus inside Popup, restores focus to Trigger on close, binds aria-labelledby/aria-describedby automatically, and closes on Escape or backdrop click."
          propsTable={[
            { name: "open / defaultOpen", type: "boolean", description: "Controlled or initial open state." },
            { name: "onOpenChange", type: "(open: boolean) => void", description: "Callback when open state changes." },
            { name: "trigger", type: "ReactNode", description: "Optional trigger element or label." },
            { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Maximum width of the dialog." }
          ]}
        >
          <BaseDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            trigger={<BaseButton variant="primary">Open BaseDialog</BaseButton>}
            title="Publish Registry Bundle"
            description="Emit shadcn-compatible JSON manifests to /ui/r/ for CLI distribution."
            footer={
              <>
                <BaseButton variant="ghost" onClick={() => setDialogOpen(false)}>
                  Cancel
                </BaseButton>
                <BaseButton variant="primary" onClick={() => setDialogOpen(false)}>
                  Publish
                </BaseButton>
              </>
            }
          >
            <p className="m-0 text-muted-foreground">
              Consumers can install individual components with{" "}
              <code className="font-mono text-foreground">npx shadcn@latest add</code> without
              pulling unused code.
            </p>
          </BaseDialog>
          <RegistryCliHint item="base-dialog" />
        </ComponentDoc>

        <ComponentDoc
          id="base-popover"
          name="BasePopover"
          status="BASE UI · TAILWIND"
          description="Collision-aware floating popover powered by Floating UI inside @base-ui/react/popover, complete with directional arrow and viewport flipping."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-popover.json
<BasePopover
  trigger="Inspect Token"
  title="Signal Accent"
  description="Used for focus rings and active tab indicators."
>
  <p>Dark: #FFDA1A · Light: #0058A3</p>
</BasePopover>`}
          a11yNotes="Manages aria-expanded on the trigger, repositions automatically on scroll/resize, and closes on Escape or outside pointer press."
          propsTable={[
            { name: "trigger", type: "ReactNode", description: "Button label or node that toggles the popover." },
            { name: "side", type: '"top" | "bottom" | "left" | "right"', defaultValue: '"bottom"', description: "Preferred placement side." },
            { name: "align", type: '"start" | "center" | "end"', defaultValue: '"center"', description: "Alignment along the anchor." }
          ]}
        >
          <div className="flex flex-wrap gap-3">
            <BasePopover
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
            </BasePopover>
          </div>
          <RegistryCliHint item="base-popover" />
        </ComponentDoc>

        <ComponentDoc
          id="base-tooltip"
          name="BaseTooltip"
          status="BASE UI · TAILWIND"
          description="Accessible hover/focus tooltip with shared delay group (BaseTooltipProvider) so moving between adjacent controls feels instant."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-tooltip.json
<BaseTooltipProvider delay={250}>
  <BaseTooltip content="Copy CLI command">
    <BaseButton variant="secondary">Hover or focus me</BaseButton>
  </BaseTooltip>
</BaseTooltipProvider>`}
          a11yNotes="Opens on hover and keyboard focus, dismisses on Escape, and links trigger to popup via aria-describedby."
          propsTable={[
            { name: "content", type: "ReactNode", description: "Tooltip text or element." },
            { name: "side", type: '"top" | "bottom" | "left" | "right"', defaultValue: '"top"', description: "Preferred tooltip placement." },
            { name: "children", type: "ReactElement", description: "Interactive trigger element." }
          ]}
        >
          <div className="flex flex-wrap gap-3">
            <BaseTooltip content="Top placement (default)" side="top">
              <BaseButton variant="secondary">Top Tooltip</BaseButton>
            </BaseTooltip>
            <BaseTooltip content="Right placement" side="right">
              <BaseButton variant="secondary">Right Tooltip</BaseButton>
            </BaseTooltip>
          </div>
          <RegistryCliHint item="base-tooltip" />
        </ComponentDoc>

        <ComponentDoc
          id="base-select"
          name="BaseSelect"
          status="BASE UI · TAILWIND"
          description="Keyboard-first select dropdown with typeahead search, active checkmark indicator, and collision-aware popup."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-select.json
<BaseSelect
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
            { name: "options", type: "BaseSelectOption[]", description: "Array of { value, label, disabled? }." },
            { name: "value / defaultValue", type: "string", description: "Controlled or initial selected value." },
            { name: "onValueChange", type: "(value: string) => void", description: "Fires when selection changes." }
          ]}
        >
          <div className="flex flex-wrap items-end gap-4">
            <BaseSelect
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
          <RegistryCliHint item="base-select" />
        </ComponentDoc>

        <ComponentDoc
          id="base-menu"
          name="BaseMenu"
          status="BASE UI · TAILWIND"
          description="Dropdown action menu with keyboard shortcuts, separators, disabled states, and destructive item styling."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-menu.json
<BaseMenu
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
            { name: "items", type: "BaseMenuItem[]", description: "Action items or separators." },
            { name: "side / align", type: "Placement", defaultValue: '"bottom" / "start"', description: "Popup positioning." }
          ]}
        >
          <div className="flex flex-wrap items-center gap-4">
            <BaseMenu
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
          <RegistryCliHint item="base-menu" />
        </ComponentDoc>

        {/* NAVIGATION & DISCLOSURE */}
        <ComponentDoc
          id="base-tabs"
          name="BaseTabs"
          status="BASE UI · TAILWIND"
          description="Tabs with an animated signal indicator driven by Base UI's --active-tab-left and --active-tab-width CSS variables."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-tabs.json
<BaseTabs
  defaultValue="install"
  items={[
    { value: "install", label: "CLI Install", content: "npx shadcn@latest add ..." },
    { value: "manual", label: "Manual", content: "Copy TSX + cn.ts" }
  ]}
/>`}
          a11yNotes="Automatic arrow-key roving focus across tabs, Home/End jumps, and aria-selected/aria-controls wiring."
          propsTable={[
            { name: "items", type: "BaseTabItem[]", description: "Tab definitions with value, label, content, disabled?." },
            { name: "value / defaultValue", type: "string", description: "Controlled or initial active tab." },
            { name: "onValueChange", type: "(value: string) => void", description: "Fires when active tab changes." }
          ]}
        >
          <BaseTabs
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
          <RegistryCliHint item="base-tabs" />
        </ComponentDoc>

        <ComponentDoc
          id="base-accordion"
          name="BaseAccordion"
          status="BASE UI · TAILWIND"
          description="Multi-section disclosure accordion with animated panel height and rotating chevron indicator."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-accordion.json
<BaseAccordion
  defaultValue={["a"]}
  items={[
    { value: "a", title: "MIT Licensed", content: "Safe for commercial apps and redistribution." },
    { value: "b", title: "Tailwind v4 Native", content: "No tailwind.config.js required." }
  ]}
/>`}
          a11yNotes="Uses semantic heading + button triggers with aria-expanded and aria-controls, supporting ArrowUp/ArrowDown navigation."
          propsTable={[
            { name: "items", type: "BaseAccordionItem[]", description: "Array of { value, title, content, disabled? }." },
            { name: "multiple", type: "boolean", defaultValue: "false", description: "Allow multiple panels open simultaneously." },
            { name: "defaultValue", type: "string[]", description: "Initially expanded item values." }
          ]}
        >
          <BaseAccordion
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
          <RegistryCliHint item="base-accordion" />
        </ComponentDoc>

        <ComponentDoc
          id="base-collapsible"
          name="BaseCollapsible"
          status="BASE UI · TAILWIND"
          description="Brand-new component not in Core: lightweight single-panel disclosure for progressive details, filters, and changelogs."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-collapsible.json
<BaseCollapsible triggerLabel="Show build metadata">
  <p>Vite 6 · React 19 · Tailwind v4 · Base UI 1.10</p>
</BaseCollapsible>`}
          a11yNotes="Sets aria-expanded and aria-controls on the trigger and toggles visibility cleanly with Enter or Space."
          propsTable={[
            { name: "triggerLabel", type: "string", description: "Text displayed inside the disclosure button." },
            { name: "defaultOpen / open", type: "boolean", defaultValue: "false", description: "Initial or controlled open state." },
            { name: "onOpenChange", type: "(open: boolean) => void", description: "Callback when toggled." }
          ]}
        >
          <BaseCollapsible triggerLabel="View registry output details">
            <p className="m-0">
              Each component in <code className="font-mono text-foreground">src/base-lib/</code>{" "}
              is compiled into a standalone JSON manifest in{" "}
              <code className="font-mono text-foreground">public/r/</code> with{" "}
              <code className="font-mono text-foreground">@/lib/utils</code> imports ready for
              consumer apps.
            </p>
          </BaseCollapsible>
          <RegistryCliHint item="base-collapsible" />
        </ComponentDoc>

        {/* INPUTS & CONTROLS */}
        <ComponentDoc
          id="base-button"
          name="BaseButton"
          status="BASE UI · TAILWIND"
          description="CVA-powered button with 4 variants, 3 sizes, and built-in loading spinner matching @gosseye/ui tokens."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-button.json
<BaseButton variant="primary">Primary</BaseButton>
<BaseButton variant="secondary">Secondary</BaseButton>
<BaseButton variant="ghost">Ghost</BaseButton>
<BaseButton variant="danger">Danger</BaseButton>`}
          a11yNotes="Native <button> with focus-visible ring, disabled state, and aria-busy when loading."
          propsTable={[
            { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', defaultValue: '"primary"', description: "Visual style variant." },
            { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Button height and padding." },
            { name: "loading", type: "boolean", defaultValue: "false", description: "Shows spinner and disables clicks." }
          ]}
        >
          <div className="flex flex-wrap items-center gap-3">
            <BaseButton variant="primary">Primary</BaseButton>
            <BaseButton variant="secondary">Secondary</BaseButton>
            <BaseButton variant="ghost">Ghost</BaseButton>
            <BaseButton variant="danger">Danger</BaseButton>
            <BaseButton variant="secondary" loading>
              Building
            </BaseButton>
          </div>
          <RegistryCliHint item="base-button" />
        </ComponentDoc>

        <ComponentDoc
          id="base-numberfield"
          name="BaseNumberField"
          status="BASE UI · TAILWIND"
          description="Brand-new component not in Core: numeric input with min/max clamping, increment/decrement buttons, and scrubbable label."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-number-field.json
<BaseNumberField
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
            <BaseNumberField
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
          <RegistryCliHint item="base-number-field" />
        </ComponentDoc>

        <ComponentDoc
          id="base-switch"
          name="BaseSwitch"
          status="BASE UI · TAILWIND"
          description="Accessible toggle switch built on @base-ui/react/switch with label and optional helper description."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-switch.json
<BaseSwitch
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
            <BaseSwitch
              label="Strict Registry Validation"
              description="Verify schema and imports before publishing."
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>
          <RegistryCliHint item="base-switch" />
        </ComponentDoc>

        <ComponentDoc
          id="base-checkbox"
          name="BaseCheckbox"
          status="BASE UI · TAILWIND"
          description="Accessible checkbox with checked, unchecked, and indeterminate states built on @base-ui/react/checkbox."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-checkbox.json
<BaseCheckbox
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
            <BaseCheckbox
              label="Emit shadcn registry JSON"
              description="Generate public/r/*.json for CLI installation."
              checked={telemetry}
              onCheckedChange={setTelemetry}
            />
            <BaseCheckbox label="Indeterminate selection" indeterminate />
          </div>
          <RegistryCliHint item="base-checkbox" />
        </ComponentDoc>

        {/* FEEDBACK & DATA */}
        <ComponentDoc
          id="base-meter"
          name="BaseMeter"
          status="BASE UI · TAILWIND"
          description="Brand-new component not in Core: semantic gauge for quotas, storage, or CPU usage (distinct from Progress for task completion)."
          code={`// npx shadcn@latest add https://gosseye.dev/ui/r/base-meter.json
<BaseMeter label="Bundle Budget" value={64} max={100} tone="success" valueLabel="64 KB" />`}
          a11yNotes="Uses role='meter' with aria-valuenow, aria-valuemin, aria-valuemax, and associated label."
          propsTable={[
            { name: "label", type: "string", description: "Accessible meter label." },
            { name: "value", type: "number", description: "Current scalar measurement." },
            { name: "min / max", type: "number", defaultValue: "0 / 100", description: "Measurement bounds." },
            { name: "tone", type: '"neutral" | "success" | "warning" | "danger"', defaultValue: '"neutral"', description: "Semantic indicator color." }
          ]}
        >
          <div className="flex w-full max-w-md flex-col gap-4">
            <BaseMeter
              label="Bundle Budget"
              value={cpuLoad}
              max={100}
              tone={cpuLoad > 85 ? "danger" : cpuLoad > 65 ? "warning" : "success"}
              valueLabel={`${cpuLoad}%`}
            />
            <div className="flex gap-2">
              <BaseButton
                size="sm"
                variant="secondary"
                onClick={() => setCpuLoad((v) => Math.max(0, v - 15))}
              >
                -15%
              </BaseButton>
              <BaseButton
                size="sm"
                variant="secondary"
                onClick={() => setCpuLoad((v) => Math.min(100, v + 15))}
              >
                +15%
              </BaseButton>
            </div>
          </div>
          <RegistryCliHint item="base-meter" />
        </ComponentDoc>

        <BaseShowcasesExtra />
        <BaseShowcasesCraft />
        <BaseShowcasesMore />
      </div>
    </BaseTooltipProvider>
  </BaseToastProvider>
  );
}
