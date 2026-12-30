import { useState } from "react";
import { Inbox } from "lucide-react";
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CodeBlock,
  Divider,
  EmptyState,
  FileDropzone,
  HeroSpiral,
  KbdShortcut,
  Marquee,
  Navbar,
  OdometerText,
  Pagination,
  StatCard,
  TagInput,
  Textarea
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

export function BaseShowcasesCore() {
  const [showAlert, setShowAlert] = useState(true);
  const [page, setPage] = useState(2);
  const [tags, setTags] = useState(["react-19", "base-ui", "tailwind-v4"]);
  const [notes, setNotes] = useState("Strict TypeScript enabled.");

  return (
    <>
      <ComponentDoc
        id="base-alert"
        name="Alert"
        status="stable"
        description="Semantic status callout with tone variants, optional action slot, and dismissible button."
        code={`<Alert tone="warning" title="Rate limit" description="20 req/min per IP." />`}
        a11yNotes="Uses role='alert' for warning/danger and role='status' for info/success."
        propsTable={[
          { name: "tone", type: '"info" | "success" | "warning" | "danger"', defaultValue: '"info"', description: "Semantic tone." },
          { name: "title / description", type: "string / ReactNode", description: "Callout heading and body." },
          { name: "onDismiss", type: "() => void", description: "Renders dismiss button when provided." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          {showAlert ? (
            <Alert
              tone="warning"
              title="Strict CSP Active"
              description="Inline scripts are blocked by script-src 'self'."
              onDismiss={() => setShowAlert(false)}
            />
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setShowAlert(true)}>
              Restore Alert
            </Button>
          )}
          <Alert tone="success" title="Registry Built" description="72 shadcn manifests emitted." />
        </div>
        <CliHint item="alert" />
      </ComponentDoc>

      <ComponentDoc
        id="base-avatar"
        name="Avatar"
        status="stable"
        description="User avatar built on @base-ui/react/avatar with automatic image fallback."
        code={`<Avatar fallback="LG" size="md" />`}
        a11yNotes="Uses @base-ui/react/avatar Root, Image, and Fallback slots."
        propsTable={[
          { name: "src / alt", type: "string", description: "Image source and alt text." },
          { name: "fallback", type: "string", description: "Monospace initials shown when image is absent or loading." },
          { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Square avatar dimensions." }
        ]}
      >
        <div className="flex items-center gap-3">
          <Avatar fallback="LG" size="sm" />
          <Avatar fallback="LG" size="md" />
          <Avatar fallback="LG" size="lg" />
        </div>
        <CliHint item="avatar" />
      </ComponentDoc>

      <ComponentDoc
        id="base-badge"
        name="Badge"
        status="stable"
        description="Compact monospace status badge built with class-variance-authority."
        code={`<Badge tone="signal">LIVE</Badge>`}
        a11yNotes="High-contrast border and text tokens across all 6 tones."
        propsTable={[
          { name: "tone", type: '"neutral" | "accent" | "signal" | "success" | "warning" | "danger"', defaultValue: '"neutral"', description: "Badge variant." }
        ]}
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="signal">Signal</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
        <CliHint item="badge" />
      </ComponentDoc>

      <ComponentDoc
        id="base-breadcrumbs"
        name="Breadcrumbs"
        status="stable"
        description="Semantic breadcrumb navigation trail with current-page indication."
        code={`<Breadcrumbs items={[{ label: "UI", href: "#base-overview" }, { label: "Breadcrumbs" }]} />`}
        a11yNotes="Uses <nav aria-label='Breadcrumb'> with aria-current='page' on the final crumb."
        propsTable={[
          { name: "items", type: "BreadcrumbItem[]", description: "Ordered breadcrumb links." },
          { name: "separator", type: "ReactNode", description: "Custom separator element." }
        ]}
      >
        <Breadcrumbs
          items={[
            { label: "gosseye/ui", href: "#base-overview" },
            { label: "Navigation", href: "#base-navbar" },
            { label: "Breadcrumbs" }
          ]}
        />
        <CliHint item="breadcrumbs" />
      </ComponentDoc>

      <ComponentDoc
        id="base-card"
        name="Card"
        status="stable"
        description="Composable architectural card primitives (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)."
        code={`<Card>
  <CardHeader>
    <CardTitle>Edge Config</CardTitle>
    <CardDescription>Immutable cache rules.</CardDescription>
  </CardHeader>
</Card>`}
        a11yNotes="Uses semantic heading and paragraph hierarchy with 1px hairline borders."
        propsTable={[
          { name: "className", type: "string", description: "Optional Tailwind class overrides on any Card slot." }
        ]}
      >
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Registry Manifest</CardTitle>
            <CardDescription>Standalone Tailwind v4 component distribution.</CardDescription>
          </CardHeader>
          <CardContent>70 components · zero runtime CSS-in-JS.</CardContent>
          <CardFooter>
            <span className="font-mono text-[11px] text-dim-foreground">v2.0.0</span>
            <Badge tone="success">Ready</Badge>
          </CardFooter>
        </Card>
        <CliHint item="card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-code-block"
        name="CodeBlock"
        status="stable"
        description="Monospace code block with optional line numbers, filename header, and copy action."
        code={`<CodeBlock filename="index.ts" language="ts" showLineNumbers code="export const version = 2;" />`}
        a11yNotes="Copy button has explicit aria-label and keyboard focus ring."
        propsTable={[
          { name: "code", type: "string", description: "Source code string." },
          { name: "filename / language", type: "string", description: "Header labels." },
          { name: "showLineNumbers", type: "boolean", defaultValue: "false", description: "Displays line numbers." }
        ]}
      >
        <div className="w-full max-w-xl">
          <CodeBlock
            filename="install.sh"
            language="bash"
            showLineNumbers
            code={`npx shadcn@latest add https://gosseye.dev/ui/r/theme.json\nnpx shadcn@latest add https://gosseye.dev/ui/r/button.json`}
          />
        </div>
        <CliHint item="code-block" />
      </ComponentDoc>

      <ComponentDoc
        id="base-divider"
        name="Divider"
        status="stable"
        description="Horizontal or vertical separator built on @base-ui/react/separator with optional centered label."
        code={`<Divider label="SECTION" />`}
        a11yNotes="Uses @base-ui/react/separator with proper orientation attribute."
        propsTable={[
          { name: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', description: "Divider axis." },
          { name: "label", type: "string", description: "Optional centered monospace label." }
        ]}
      >
        <div className="flex w-full max-w-md flex-col gap-4">
          <Divider />
          <Divider label="OR" />
        </div>
        <CliHint item="divider" />
      </ComponentDoc>

      <ComponentDoc
        id="base-empty-state"
        name="EmptyState"
        status="stable"
        description="Zero-data placeholder with dashed hairline frame, icon slot, and action button."
        code={`<EmptyState title="No deployments" description="Push to main to trigger a build." />`}
        a11yNotes="Uses semantic heading and readable muted contrast."
        propsTable={[
          { name: "title / description", type: "string", description: "Primary and secondary copy." },
          { name: "icon / action", type: "ReactNode", description: "Optional icon and CTA slots." }
        ]}
      >
        <EmptyState
          className="w-full max-w-md"
          icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
          title="No active filters"
          description="Select a component category or type in the search box."
          action={<Button size="sm" variant="secondary">Reset</Button>}
        />
        <CliHint item="empty-state" />
      </ComponentDoc>

      <ComponentDoc
        id="base-file-dropzone"
        name="FileDropzone"
        status="stable"
        description="Keyboard- and pointer-accessible drag-and-drop file upload zone with file list management."
        code={`<FileDropzone accept=".json,.tsx" onFilesChange={(files) => console.log(files)} />`}
        a11yNotes="Supports Enter/Space activation, aria-disabled, and per-file remove buttons."
        propsTable={[
          { name: "accept", type: "string", description: "Accepted MIME types or extensions." },
          { name: "maxFiles", type: "number", defaultValue: "5", description: "Maximum files kept." },
          { name: "onFilesChange", type: "(files: File[]) => void", description: "Selection callback." }
        ]}
      >
        <div className="w-full max-w-md">
          <FileDropzone accept=".json,.tsx,.css" hint="Accepts .json, .tsx, .css" />
        </div>
        <CliHint item="file-dropzone" />
      </ComponentDoc>

      <ComponentDoc
        id="base-kbd"
        name="Kbd"
        status="stable"
        description="Keycap and multi-key shortcut display primitives."
        code={`<KbdShortcut keys={["⌘", "K"]} />`}
        a11yNotes="Uses native <kbd> elements."
        propsTable={[
          { name: "keys", type: "string[]", description: "Array of key labels for KbdShortcut." }
        ]}
      >
        <div className="flex items-center gap-4">
          <KbdShortcut keys={["⌘", "K"]} />
          <KbdShortcut keys={["Shift", "Enter"]} />
        </div>
        <CliHint item="kbd" />
      </ComponentDoc>

      <ComponentDoc
        id="base-pagination"
        name="Pagination"
        status="stable"
        description="Page navigation bar with Previous/Next controls and ellipsis compression."
        code={`<Pagination page={page} totalPages={12} onPageChange={setPage} />`}
        a11yNotes="Uses <nav aria-label='Pagination'> and aria-current='page'."
        propsTable={[
          { name: "page / totalPages", type: "number", description: "1-based current page and total." },
          { name: "onPageChange", type: "(page: number) => void", description: "Page selection callback." }
        ]}
      >
        <Pagination page={page} totalPages={12} onPageChange={setPage} />
        <CliHint item="pagination" />
      </ComponentDoc>

      <ComponentDoc
        id="base-stat-card"
        name="StatCard"
        status="stable"
        description="Single-metric summary card with tabular numerals and trend delta."
        code={`<StatCard label="Components" value={70} delta="+18" trend="positive" />`}
        a11yNotes="Uses tabular-nums monospace typography."
        propsTable={[
          { name: "label / value", type: "string / ReactNode", description: "Metric title and value." },
          { name: "delta / trend", type: 'string / "positive" | "negative" | "neutral"', description: "Change indicator." }
        ]}
      >
        <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
          <StatCard label="Components" value={70} delta="+18" trend="positive" detail="Base UI parity" />
          <StatCard label="Registry" value={72} delta="100%" trend="neutral" detail="public/r/*.json" />
        </div>
        <CliHint item="stat-card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-tag-input"
        name="TagInput"
        status="stable"
        description="Inline multi-tag input supporting Enter/comma creation, Backspace removal, and deduplication."
        code={`<TagInput value={tags} onValueChange={setTags} />`}
        a11yNotes="Each tag chip includes an explicit aria-label remove button."
        propsTable={[
          { name: "value / onValueChange", type: "string[] / (tags: string[]) => void", description: "Controlled tag list." },
          { name: "maxTags", type: "number", description: "Optional tag cap." }
        ]}
      >
        <div className="w-full max-w-md">
          <TagInput value={tags} onValueChange={setTags} />
        </div>
        <CliHint item="tag-input" />
      </ComponentDoc>

      <ComponentDoc
        id="base-textarea"
        name="Textarea"
        status="stable"
        description="Labeled multi-line input with character counter, description, and error messaging."
        code={`<Textarea label="Release notes" value={notes} onChange={(e) => setNotes(e.target.value)} showCount maxLength={160} />`}
        a11yNotes="Links label, description, and error via useId() and aria-describedby / aria-invalid."
        propsTable={[
          { name: "label / description / error", type: "string", description: "Field metadata." },
          { name: "showCount", type: "boolean", defaultValue: "false", description: "Shows live character count." }
        ]}
      >
        <div className="w-full max-w-md">
          <Textarea
            label="Release notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            showCount
            maxLength={160}
            description="Monochrome Base UI form field."
          />
        </div>
        <CliHint item="textarea" />
      </ComponentDoc>

      <ComponentDoc
        id="base-navbar"
        name="Navbar"
        status="stable"
        description="Responsive architectural top navigation bar with mobile drawer toggle."
        code={`<Navbar brand="gosseye/ui" links={[{ label: "Docs", href: "#base-overview", active: true }]} />`}
        a11yNotes="Uses semantic <header>, <nav>, aria-current='page', and aria-expanded on the mobile toggle."
        propsTable={[
          { name: "brand", type: "ReactNode", description: "Left brand slot." },
          { name: "links", type: "NavbarLink[]", description: "Navigation links." },
          { name: "actions", type: "ReactNode", description: "Right-aligned actions." }
        ]}
      >
        <div className="w-full max-w-xl overflow-hidden rounded-md border border-border">
          <Navbar
            sticky={false}
            brand="gosseye/ui"
            links={[
              { label: "Components", href: "#base-overview", active: true },
              { label: "Workbench", href: "#base-workbench" },
              { label: "Templates", href: "#templates" }
            ]}
            actions={<Badge tone="accent">v2.0</Badge>}
          />
        </div>
        <CliHint item="navbar" />
      </ComponentDoc>

      <ComponentDoc
        id="base-odometer-text"
        name="OdometerText"
        status="stable"
        description="Vertical dual-line text roll on hover with reduced-motion bypass."
        code={`<OdometerText text="EXPLORE WORKS" />`}
        a11yNotes="Duplicate roll line is marked aria-hidden='true' so screen readers announce the label once."
        propsTable={[
          { name: "text", type: "string", description: "Label to animate on hover." }
        ]}
      >
        <div className="rounded-sm border border-border bg-surface px-3 py-2 text-xs text-foreground">
          <OdometerText text="HOVER TO ROLL" />
        </div>
        <CliHint item="odometer-text" />
      </ComponentDoc>

      <ComponentDoc
        id="base-marquee"
        name="Marquee"
        status="stable"
        description="Seamless horizontal ticker strip with hover pause and reduced-motion static wrapping."
        code={`<Marquee items={["REACT 19", "BASE UI", "TAILWIND V4", "STRICT TS"]} />`}
        a11yNotes="Duplicate track is aria-hidden='true'; collapses to wrapped static items when prefers-reduced-motion is set."
        propsTable={[
          { name: "items", type: "ReactNode[]", description: "Items rendered in the ticker." },
          { name: "speedSec", type: "number", defaultValue: "24", description: "Loop duration in seconds." },
          { name: "pauseOnHover", type: "boolean", defaultValue: "true", description: "Pauses animation on hover." }
        ]}
      >
        <div className="w-full max-w-xl">
          <Marquee items={["REACT 19", "BASE UI", "TAILWIND V4", "70 COMPONENTS", "STRICT TS"]} />
        </div>
        <CliHint item="marquee" />
      </ComponentDoc>

      <ComponentDoc
        id="base-hero-spiral"
        name="HeroSpiral"
        status="stable"
        description="Concentric kinetic typography spiral rendered on HTML5 canvas with theme-aware ink and reduced-motion support."
        code={`<HeroSpiral text="GOSSEYE // BASE UI // " size={200} />`}
        a11yNotes="Provides canvas aria-label and renders a static frame when prefers-reduced-motion is enabled."
        propsTable={[
          { name: "text", type: "string", description: "Characters distributed along concentric rings." },
          { name: "rings / size", type: "number", defaultValue: "5 / 220", description: "Ring count and canvas size in px." }
        ]}
      >
        <HeroSpiral size={200} />
        <CliHint item="hero-spiral" />
      </ComponentDoc>
    </>
  );
}
