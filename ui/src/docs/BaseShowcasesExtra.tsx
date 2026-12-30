import { useState } from "react";
import {
  AlertDialog,
  Button,
  Combobox,
  CommandPalette,
  ContextMenu,
  DataTable,
  DatePicker,
  Drawer,
  Field,
  Fieldset,
  Form,
  OtpField,
  PreviewCard,
  Progress,
  RadioGroup,
  ScrollArea,
  Slider,
  ToggleGroup,
  useToast,
  type DataTableColumn
} from "../base-lib";
import { ComponentDoc } from "./ComponentDoc";

function CliHint({ item }: { item: string }) {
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

interface PackageRow {
  name: string;
  engine: string;
  license: string;
  size: string;
}

const TABLE_DATA: PackageRow[] = [
  { name: "Dialog", engine: "@base-ui/react", license: "MIT", size: "3.1 KB" },
  { name: "Combobox", engine: "@base-ui/react", license: "MIT", size: "4.2 KB" },
  { name: "DataTable", engine: "@tanstack/react-table", license: "MIT", size: "11.8 KB" },
  { name: "CommandPalette", engine: "cmdk", license: "MIT", size: "5.4 KB" },
  { name: "OtpField", engine: "@base-ui/react", license: "MIT", size: "2.3 KB" },
  { name: "Toast", engine: "@base-ui/react", license: "MIT", size: "2.8 KB" }
];

const TABLE_COLUMNS: DataTableColumn<PackageRow>[] = [
  { accessorKey: "name", header: "Component" },
  { accessorKey: "engine", header: "Engine" },
  { accessorKey: "license", header: "License" },
  { accessorKey: "size", header: "Est. Size" }
];

export function BaseShowcasesExtra() {
  const { toast } = useToast();
  const [alertStatus, setAlertStatus] = useState("Idle");
  const [contextAction, setContextAction] = useState("Right-click box");
  const [comboValue, setComboValue] = useState<string | null>("next");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [tier, setTier] = useState("pro");
  const [opacity, setOpacity] = useState(75);
  const [density, setDensity] = useState<string[]>(["compact"]);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdResult, setCmdResult] = useState("None");
  const [releaseDate, setReleaseDate] = useState<Date | undefined>(undefined);
  const [formStatus, setFormStatus] = useState("Idle");

  return (
    <>
      <ComponentDoc
        id="base-alertdialog"
        name="AlertDialog"
        status="BASE UI · TAILWIND"
        description="Confirmation modal built on @base-ui/react/alert-dialog that prevents accidental outside-click dismissal for destructive actions."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/alert-dialog.json
<AlertDialog
  trigger="Revoke Token"
  title="Revoke API Key?"
  description="Active CLI installs using this key will immediately fail."
  confirmLabel="Revoke"
  onConfirm={() => revoke()}
/>`}
        a11yNotes="Uses role='alertdialog' with aria-labelledby and aria-describedby; requires explicit Confirm or Cancel."
        propsTable={[
          { name: "title / description", type: "string", description: "Alert heading and explanation." },
          { name: "confirmLabel / cancelLabel", type: "string", defaultValue: '"Confirm" / "Cancel"', description: "Action button labels." },
          { name: "onConfirm", type: "() => void", description: "Runs when user confirms." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <AlertDialog
            trigger="Revoke Registry Token"
            title="Revoke Registry Token?"
            description="This immediately invalidates CI publishing tokens for @gosseye/ui-base."
            confirmLabel="Revoke Token"
            onConfirm={() => setAlertStatus("Revoked")}
          />
          <span className="font-mono text-xs text-muted-foreground">
            Status: <code className="text-foreground">{alertStatus}</code>
          </span>
        </div>
        <CliHint item="alert-dialog" />
      </ComponentDoc>

      <ComponentDoc
        id="base-drawer"
        name="Drawer"
        status="BASE UI · TAILWIND"
        description="Swipeable slide-in sheet built on @base-ui/react/drawer supporting right-side panels and bottom mobile sheets."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/drawer.json
<Drawer trigger="Open Drawer" title="Token Inspector" side="right">
  <p>Inspect live CSS variables.</p>
</Drawer>`}
        a11yNotes="Traps focus inside the drawer, restores focus on close, and supports swipe-to-dismiss and Escape."
        propsTable={[
          { name: "side", type: '"right" | "bottom"', defaultValue: '"right"', description: "Slide-in edge and swipe direction." },
          { name: "trigger", type: "ReactNode", description: "Button label or element." },
          { name: "footer", type: "ReactNode", description: "Optional sticky footer." }
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <Drawer
            trigger="Open Right Drawer"
            title="Registry Inspector"
            description="28 components ready for CLI install."
            side="right"
          >
            <p className="m-0 text-muted-foreground">
              Swipe right or press Escape to close this drawer.
            </p>
          </Drawer>
          <Drawer
            trigger="Open Bottom Sheet"
            title="Mobile Actions"
            side="bottom"
          >
            <p className="m-0 text-muted-foreground">
              Bottom sheet variant with swipe-down dismissal.
            </p>
          </Drawer>
        </div>
        <CliHint item="drawer" />
      </ComponentDoc>

      <ComponentDoc
        id="base-contextmenu"
        name="ContextMenu"
        status="BASE UI · TAILWIND"
        description="Right-click context menu built on @base-ui/react/context-menu with keyboard shortcuts and destructive items."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/context-menu.json
<ContextMenu items={[{ id: "copy", label: "Copy JSON", shortcut: "⌘C" }]}>
  <div>Right-click anywhere here</div>
</ContextMenu>`}
        a11yNotes="Opens at pointer coordinates on contextmenu event, navigates with arrow keys, and closes on Escape."
        propsTable={[
          { name: "items", type: "ContextMenuItem[]", description: "Menu actions or separators." },
          { name: "children", type: "ReactNode", description: "Target surface area." }
        ]}
      >
        <ContextMenu
          items={[
            {
              id: "copy-json",
              label: "Copy Registry JSON",
              shortcut: "⌘C",
              onSelect: () => setContextAction("Copied Registry JSON")
            },
            {
              id: "duplicate",
              label: "Duplicate Preset",
              shortcut: "⌘D",
              onSelect: () => setContextAction("Duplicated Preset")
            },
            { id: "sep", type: "separator" },
            {
              id: "remove",
              label: "Remove Item",
              danger: true,
              onSelect: () => setContextAction("Removed Item")
            }
          ]}
        >
          <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-border-strong bg-surface px-4 font-mono text-xs text-muted-foreground">
            {contextAction}
          </div>
        </ContextMenu>
        <CliHint item="context-menu" />
      </ComponentDoc>

      <ComponentDoc
        id="base-previewcard"
        name="PreviewCard"
        status="BASE UI · TAILWIND"
        description="Hover/focus preview card built on @base-ui/react/preview-card for rich link or package previews."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/preview-card.json
<PreviewCard trigger="@gosseye/ui-base">
  <p>28 MIT-licensed Base UI + Tailwind v4 components.</p>
</PreviewCard>`}
        a11yNotes="Opens on hover or focus with configurable delay and dismisses on Escape."
        propsTable={[
          { name: "trigger", type: "ReactNode", description: "Inline trigger text or link." },
          { name: "side / align", type: "Placement", defaultValue: '"bottom" / "start"', description: "Card placement." }
        ]}
      >
        <p className="m-0 text-sm text-muted-foreground">
          Hover or focus{" "}
          <PreviewCard trigger="gosseye.dev/ui/r/registry.json">
            <div className="space-y-1">
              <div className="font-mono text-xs font-semibold text-foreground">
                @gosseye/ui-base Registry
              </div>
              <p className="m-0 text-xs text-muted-foreground">
                30 registry items: theme tokens, cn utility, and 28 standalone TSX components.
              </p>
            </div>
          </PreviewCard>{" "}
          to inspect the registry manifest summary.
        </p>
        <CliHint item="preview-card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-combobox"
        name="Combobox"
        status="BASE UI · TAILWIND"
        description="Searchable autocomplete combobox built on @base-ui/react/combobox with live filtering and keyboard selection."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/combobox.json
<Combobox
  label="Target Framework"
  value={value}
  onValueChange={setValue}
  options={[{ value: "next", label: "Next.js 16" }]}
/>`}
        a11yNotes="Implements WAI-ARIA Combobox with aria-activedescendant, arrow-key navigation, and live filtered listbox."
        propsTable={[
          { name: "options", type: "ComboboxOption[]", description: "Searchable items." },
          { name: "value / defaultValue", type: "string | null", description: "Selected value." },
          { name: "onValueChange", type: "(value: string | null) => void", description: "Fires on selection." }
        ]}
      >
        <div className="flex flex-wrap items-end gap-4">
          <Combobox
            label="Target Framework"
            value={comboValue}
            onValueChange={setComboValue}
            options={[
              { value: "next", label: "Next.js (App Router)" },
              { value: "vite", label: "Vite + React 19" },
              { value: "remix", label: "React Router v7" },
              { value: "astro", label: "Astro Islands" }
            ]}
          />
          <span className="font-mono text-xs text-muted-foreground">
            Selected: <code className="text-foreground">{comboValue ?? "none"}</code>
          </span>
        </div>
        <CliHint item="combobox" />
      </ComponentDoc>

      <ComponentDoc
        id="base-field"
        name="Field"
        status="BASE UI · TAILWIND"
        description="Accessible form field built on @base-ui/react/field with automatic label, description, and error wiring."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/field.json
<Field
  label="Registry Endpoint"
  required
  placeholder="https://gosseye.dev/ui/r"
  description="Public URL where shadcn CLI fetches JSON manifests."
/>`}
        a11yNotes="Automatically links Field.Label, Field.Description, and Field.Error to Field.Control via generated IDs and aria-invalid."
        propsTable={[
          { name: "label", type: "string", description: "Field label." },
          { name: "description / error", type: "string", description: "Helper text or validation error." },
          { name: "required / invalid", type: "boolean", defaultValue: "false", description: "Validation state." }
        ]}
      >
        <div className="flex flex-col gap-4">
          <Field
            label="Contact Email"
            type="email"
            required
            placeholder="luka@gosseye.dev"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            description="Used for package release notifications."
            error={
              email.length > 0 && !email.includes("@")
                ? "Enter a valid email address."
                : undefined
            }
          />
        </div>
        <CliHint item="field" />
      </ComponentDoc>

      <ComponentDoc
        id="base-otpfield"
        name="OtpField"
        status="BASE UI · TAILWIND"
        description="One-time verification code input built on @base-ui/react/otp-field with paste support and auto-advance."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/otp-field.json
<OtpField label="Verification Code" length={6} value={otp} onValueChange={setOtp} />`}
        a11yNotes="Supports arrow-key navigation across slots, Backspace step-back, and full-code paste."
        propsTable={[
          { name: "length", type: "number", defaultValue: "6", description: "Number of digit slots." },
          { name: "value / defaultValue", type: "string", description: "Controlled or initial code." },
          { name: "onValueChange", type: "(value: string) => void", description: "Fires on digit entry." }
        ]}
      >
        <div className="flex flex-wrap items-end gap-4">
          <OtpField
            label="2FA Verification Code"
            length={6}
            value={otp}
            onValueChange={setOtp}
          />
          <span className="font-mono text-xs text-muted-foreground">
            Code: <code className="text-foreground">{otp || "------"}</code>
          </span>
        </div>
        <CliHint item="otp-field" />
      </ComponentDoc>

      <ComponentDoc
        id="base-radiogroup"
        name="RadioGroup"
        status="BASE UI · TAILWIND"
        description="Accessible radio group built on @base-ui/react/radio-group & radio with helper descriptions."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/radio-group.json
<RadioGroup
  label="Distribution Model"
  value={tier}
  onValueChange={setTier}
  options={[{ value: "pro", label: "Registry CLI", description: "Copy source via shadcn" }]}
/>`}
        a11yNotes="Uses role='radiogroup' with roving arrow-key navigation and Space selection."
        propsTable={[
          { name: "options", type: "RadioOption[]", description: "Radio choices." },
          { name: "value / defaultValue", type: "string", description: "Selected value." }
        ]}
      >
        <RadioGroup
          label="Distribution Model"
          value={tier}
          onValueChange={setTier}
          options={[
            {
              value: "pro",
              label: "shadcn Registry CLI",
              description: "Install individual TSX files directly into consumer apps."
            },
            {
              value: "workspace",
              label: "Monorepo Import",
              description: "Import directly from src/base-lib inside gosseye.dev."
            }
          ]}
        />
        <CliHint item="radio-group" />
      </ComponentDoc>

      <ComponentDoc
        id="base-slider"
        name="Slider"
        status="BASE UI · TAILWIND"
        description="Accessible range slider built on @base-ui/react/slider with keyboard stepping and formatted value display."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/slider.json
<Slider label="Backdrop Opacity" value={opacity} onValueChange={setOpacity} valueSuffix="%" />`}
        a11yNotes="Renders role='slider' with aria-valuenow, aria-valuemin, aria-valuemax, and Arrow/PageUp/Home/End keys."
        propsTable={[
          { name: "value / defaultValue", type: "number", defaultValue: "50", description: "Slider value." },
          { name: "min / max / step", type: "number", defaultValue: "0 / 100 / 1", description: "Range bounds." },
          { name: "valueSuffix", type: "string", description: "Suffix appended to formatted value." }
        ]}
      >
        <Slider
          label="Backdrop Opacity"
          value={opacity}
          onValueChange={setOpacity}
          min={0}
          max={100}
          valueSuffix="%"
        />
        <CliHint item="slider" />
      </ComponentDoc>

      <ComponentDoc
        id="base-togglegroup"
        name="ToggleGroup"
        status="BASE UI · TAILWIND"
        description="Toolbar / segmented toggle buttons built on @base-ui/react/toggle-group supporting single or multi-select."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/toggle-group.json
<ToggleGroup
  value={density}
  onValueChange={setDensity}
  options={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" }
  ]}
/>`}
        a11yNotes="Uses roving tabindex across toggle buttons and sets aria-pressed on active items."
        propsTable={[
          { name: "options", type: "ToggleOption[]", description: "Toggle choices." },
          { name: "multiple", type: "boolean", defaultValue: "false", description: "Allow multiple active toggles." }
        ]}
      >
        <ToggleGroup
          ariaLabel="Table density"
          value={density}
          onValueChange={setDensity}
          options={[
            { value: "compact", label: "Compact" },
            { value: "default", label: "Default" },
            { value: "spacious", label: "Spacious" }
          ]}
        />
        <CliHint item="toggle-group" />
      </ComponentDoc>

      <ComponentDoc
        id="base-progress"
        name="Progress"
        status="BASE UI · TAILWIND"
        description="Task completion progress bar built on @base-ui/react/progress supporting determinate and indeterminate states."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/progress.json
<Progress label="Registry Build" value={82} tone="success" />`}
        a11yNotes="Uses role='progressbar' with aria-valuenow (omitted when indeterminate/null) and associated label."
        propsTable={[
          { name: "label", type: "string", description: "Progress label." },
          { name: "value", type: "number | null", description: "Percentage or null for indeterminate." },
          { name: "tone", type: '"neutral" | "success" | "warning" | "danger"', defaultValue: '"neutral"', description: "Bar tone." }
        ]}
      >
        <div className="flex w-full max-w-md flex-col gap-3">
          <Progress label="Registry Build" value={82} tone="success" />
          <Progress label="Syncing CDN" value={null} tone="neutral" />
        </div>
        <CliHint item="progress" />
      </ComponentDoc>

      <ComponentDoc
        id="base-scrollarea"
        name="ScrollArea"
        status="BASE UI · TAILWIND"
        description="Custom-styled scrollable container built on @base-ui/react/scroll-area with monochrome scrollbar thumb."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/scroll-area.json
<ScrollArea maxHeight={160}>
  {/* scrollable content */}
</ScrollArea>`}
        a11yNotes="Preserves native keyboard and wheel scrolling while rendering a custom accessible scrollbar."
        propsTable={[
          { name: "maxHeight", type: "number | string", defaultValue: "220", description: "Maximum viewport height." },
          { name: "children", type: "ReactNode", description: "Scrollable content." }
        ]}
      >
        <ScrollArea maxHeight={140} className="max-w-md">
          <div className="space-y-2 font-mono text-xs text-muted-foreground">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="border-b border-border pb-1.5 last:border-0">
                0{i === 9 ? "10" : i + 1} · registry/base-component-{i + 1}.json
              </div>
            ))}
          </div>
        </ScrollArea>
        <CliHint item="scroll-area" />
      </ComponentDoc>

      <ComponentDoc
        id="base-toast"
        name="Toast"
        status="BASE UI · TAILWIND"
        description="Stacked notification toasts built on @base-ui/react/toast with tone borders and timed auto-dismiss."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/toast.json
const { toast } = useToast();
toast({ title: "Registry Built", description: "30 items ready.", tone: "success" });`}
        a11yNotes="Announces toasts in an accessible live region and supports keyboard dismissal."
        propsTable={[
          { name: "title / description", type: "string", description: "Toast heading and body." },
          { name: "tone", type: '"neutral" | "success" | "warning" | "danger"', defaultValue: '"neutral"', description: "Border accent tone." }
        ]}
      >
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              toast({
                title: "Registry Published",
                description: "30 items available at /ui/r/registry.json",
                tone: "success"
              })
            }
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() =>
              toast({
                title: "Build Warning",
                description: "Check peer dependency versions.",
                tone: "danger"
              })
            }
          >
            Trigger Danger Toast
          </Button>
        </div>
        <CliHint item="toast" />
      </ComponentDoc>

      {/* PRO ENGINES */}
      <ComponentDoc
        id="base-datepicker"
        name="DatePicker"
        status="BASE UI · DAY PICKER"
        description="Calendar date picker combining @base-ui/react/popover and react-day-picker v10 (MIT) styled with --ui-* tokens."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/date-picker.json
<DatePicker label="Release Date" value={date} onValueChange={setDate} />`}
        a11yNotes="Opens an accessible calendar grid inside a collision-aware popover with keyboard month/day navigation."
        propsTable={[
          { name: "value / defaultValue", type: "Date | undefined", description: "Selected Date object." },
          { name: "onValueChange", type: "(date: Date | undefined) => void", description: "Fires when a day is picked." },
          { name: "placeholder", type: "string", defaultValue: '"Pick a date..."', description: "Placeholder when empty." }
        ]}
      >
        <div className="flex flex-wrap items-end gap-4">
          <DatePicker
            label="Release Date"
            value={releaseDate}
            onValueChange={setReleaseDate}
          />
          <span className="font-mono text-xs text-muted-foreground">
            Selected:{" "}
            <code className="text-foreground">
              {releaseDate ? releaseDate.toISOString().slice(0, 10) : "none"}
            </code>
          </span>
        </div>
        <CliHint item="date-picker" />
      </ComponentDoc>

      <ComponentDoc
        id="base-form"
        name="Form"
        status="BASE UI · TAILWIND"
        description="Form and Fieldset wrapper built on @base-ui/react/form & fieldset for server/client error mapping and semantic grouping."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/form.json
<Form onSubmit={handleSubmit}>
  <Fieldset legend="Package Metadata">
    <Field label="Package Name" required />
  </Fieldset>
  <Button type="submit">Publish</Button>
</Form>`}
        a11yNotes="Groups related controls under <fieldset> + <legend> and coordinates validation errors across Field children."
        propsTable={[
          { name: "errors", type: "Record<string, string | string[]>", description: "Field-keyed validation errors." },
          { name: "onSubmit", type: "(event) => void", description: "Form submit handler." },
          { name: "legend", type: "string", description: "Fieldset legend heading." }
        ]}
      >
        <Form
          onSubmit={(e) => {
            e.preventDefault();
            setFormStatus("Submitted");
          }}
        >
          <Fieldset
            legend="Registry Package"
            description="Metadata included in public/r/*.json."
          >
            <Field
              label="Author Handle"
              defaultValue="@LukaG712"
              required
            />
          </Fieldset>
          <div className="flex items-center gap-3">
            <Button type="submit" size="sm">
              Validate &amp; Submit
            </Button>
            <span className="font-mono text-xs text-muted-foreground">
              Status: <code className="text-foreground">{formStatus}</code>
            </span>
          </div>
        </Form>
        <CliHint item="form" />
      </ComponentDoc>

      <ComponentDoc
        id="base-datatable"
        name="DataTable"
        status="PRO ENGINE · TANSTACK"
        description="Sortable, globally filterable, paginated data table powered by @tanstack/react-table (MIT) and styled with Tailwind v4 tokens."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/data-table.json
<DataTable columns={columns} data={rows} pageSize={4} />`}
        a11yNotes="Uses semantic <table> markup, keyboard-focusable sort buttons, and accessible pagination controls."
        propsTable={[
          { name: "columns", type: "DataTableColumn<TData>[]", description: "TanStack column definitions." },
          { name: "data", type: "TData[]", description: "Table row records." },
          { name: "pageSize", type: "number", defaultValue: "5", description: "Rows per page." }
        ]}
      >
        <DataTable columns={TABLE_COLUMNS} data={TABLE_DATA} pageSize={4} />
        <CliHint item="data-table" />
      </ComponentDoc>

      <ComponentDoc
        id="base-commandpalette"
        name="CommandPalette"
        status="PRO ENGINE · CMDK"
        description="Keyboard-first command palette powered by cmdk (MIT) with grouped actions, fuzzy filtering, and ⌘K / Ctrl+K shortcut."
        code={`// npx shadcn@latest add https://gosseye.dev/ui/r/command-palette.json
<CommandPalette
  open={open}
  onOpenChange={setOpen}
  items={[{ id: "theme", label: "Toggle Theme", shortcut: "⌘T", onSelect: toggle }]}
/>`}
        a11yNotes="Supports ArrowUp/ArrowDown navigation, Enter execution, Escape dismissal, and global ⌘K / Ctrl+K toggle."
        propsTable={[
          { name: "open / onOpenChange", type: "boolean / fn", description: "Controlled open state." },
          { name: "items", type: "CommandItem[]", description: "Grouped command actions." },
          { name: "enableShortcut", type: "boolean", defaultValue: "true", description: "Bind ⌘K / Ctrl+K shortcut." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="secondary" onClick={() => setCmdOpen(true)}>
            Open Command Palette (⌘K)
          </Button>
          <span className="font-mono text-xs text-muted-foreground">
            Last command: <code className="text-foreground">{cmdResult}</code>
          </span>
        </div>
        <CommandPalette
          open={cmdOpen}
          onOpenChange={setCmdOpen}
          items={[
            {
              id: "copy-registry",
              label: "Copy Registry URL",
              group: "Registry",
              shortcut: "⌘C",
              onSelect: () => setCmdResult("Copied Registry URL")
            },
            {
              id: "install-theme",
              label: "Install Theme Tokens",
              group: "Registry",
              shortcut: "⌘T",
              onSelect: () => setCmdResult("Install Theme Tokens")
            },
            {
              id: "open-table",
              label: "Jump to DataTable",
              group: "Navigation",
              onSelect: () => setCmdResult("Jumped to DataTable")
            }
          ]}
        />
        <CliHint item="command-palette" />
      </ComponentDoc>
    </>
  );
}
