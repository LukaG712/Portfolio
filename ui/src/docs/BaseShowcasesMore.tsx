import { useState } from "react";
import { Command, Cpu, FileCode2, FolderGit2, Terminal } from "lucide-react";
import {
  ApprovalGate,
  Button,
  ChatMessage,
  CitationPill,
  CodeDiff,
  CopyButton,
  Dock,
  ExpandableRow,
  Sparkline,
  StatusStepper,
  StreamingText,
  TextScramble,
  TiltCard,
  Timeline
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

export function BaseShowcasesMore() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [gateStatus, setGateStatus] = useState<"pending" | "approved" | "denied">("pending");
  const [dockActive, setDockActive] = useState("terminal");
  const [stepIdx, setStepIdx] = useState(1);

  return (
    <>
      <ComponentDoc
        id="base-streaming-text"
        name="StreamingText"
        status="stable"
        description="Progressive token-reveal text renderer with an architectural block cursor while streaming and automatic reduced-motion bypass."
        code={`<StreamingText
  text="Compiled 54 registry items with zero type errors."
  isStreaming={isStreaming}
/>`}
        a11yNotes="Renders full text immediately when prefers-reduced-motion is enabled or speedMs is 0."
        propsTable={[
          { name: "text", type: "string", description: "Target text to reveal." },
          { name: "isStreaming", type: "boolean", defaultValue: "false", description: "Enables progressive reveal and cursor." },
          { name: "speedMs", type: "number", defaultValue: "14", description: "Tick interval in milliseconds." },
          { name: "showCursor", type: "boolean", defaultValue: "true", description: "Displays signal cursor while streaming." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-3">
          <div className="rounded-md border border-border bg-surface p-3.5">
            <StreamingText
              text="Registry verification complete: 52 Base UI components compiled, strict TypeScript passed, and all Vitest assertions are green."
              isStreaming={isStreaming}
            />
          </div>
          <div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setIsStreaming((v) => !v)}
            >
              {isStreaming ? "Finish Stream" : "Replay Stream"}
            </Button>
          </div>
        </div>
        <CliHint item="streaming-text" />
      </ComponentDoc>

      <ComponentDoc
        id="base-chat-message"
        name="ChatMessage"
        status="stable"
        description="Monochrome conversation turn container with role header, timestamp, attachment chips, and right-aligned action slot."
        code={`<ChatMessage
  role="assistant"
  author="AGENT"
  timestamp="12:41"
  attachments={["tokens.css", "base-theme.css"]}
>
  Updated all 52 components to share --ui-* tokens.
</ChatMessage>`}
        a11yNotes="Uses semantic <article>, <header>, and <time> landmarks with descriptive aria-label."
        propsTable={[
          { name: "role", type: '"user" | "assistant" | "system"', description: "Turn speaker role." },
          { name: "author / timestamp", type: "string", description: "Optional header label and time." },
          { name: "attachments", type: "string[]", description: "Optional monospace file chips." },
          { name: "actions", type: "ReactNode", description: "Right-aligned toolbar actions." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <ChatMessage role="user" timestamp="12:40">
            Audit contrast tokens and add inline citation support.
          </ChatMessage>
          <ChatMessage
            role="assistant"
            author="GOSSEYE-AGENT"
            timestamp="12:41"
            attachments={["CitationPill.tsx", "base-theme.css"]}
            actions={<CopyButton value="CitationPill.tsx" iconOnly />}
          >
            Added <code>CitationPill</code> backed by Base UI Popover and verified WCAG contrast.
          </ChatMessage>
        </div>
        <CliHint item="chat-message" />
      </ComponentDoc>

      <ComponentDoc
        id="base-citation-pill"
        name="CitationPill"
        status="stable"
        description="Inline monospace [n] citation trigger built on @base-ui/react/popover that opens a hairline source preview card."
        code={`<CitationPill
  index={1}
  title="Base UI Popover Primitives"
  source="base-ui.com"
  excerpt="Unstyled, accessible floating popover with collision handling."
  href="https://base-ui.com"
/>`}
        a11yNotes="Backed by @base-ui/react/popover with descriptive aria-label, Escape dismissal, and focus restoration."
        propsTable={[
          { name: "index", type: "number | string", description: "Citation number or key." },
          { name: "title / source", type: "string", description: "Source heading and domain label." },
          { name: "excerpt", type: "string", description: "Optional snippet shown inside the popover." },
          { name: "href", type: "string", description: "Optional external reference URL." }
        ]}
      >
        <p className="max-w-xl text-sm leading-relaxed text-foreground">
          All overlay primitives are built directly on unstyled Base UI components{" "}
          <CitationPill
            index={1}
            title="Base UI React Primitives"
            source="base-ui.com"
            excerpt="Accessible, unstyled UI components for building design systems with React."
            href="https://base-ui.com"
          />{" "}
          and mapped to monochrome CSS custom properties{" "}
          <CitationPill
            index={2}
            title="Tailwind v4 @theme inline"
            source="gosseye.dev/ui"
            excerpt="Semantic --ui-* design tokens shared across Core and Base UI libraries."
          />.
        </p>
        <CliHint item="citation-pill" />
      </ComponentDoc>

      <ComponentDoc
        id="base-approval-gate"
        name="ApprovalGate"
        status="stable"
        description="Human-in-the-loop tool execution gate with risk level indicator, command details, and Approve / Deny controls."
        code={`<ApprovalGate
  action="push_production_registry"
  risk="high"
  description="Publishes 54 registry manifests to public/r/."
  details="git push origin main"
  status={gateStatus}
  onApprove={() => setGateStatus("approved")}
  onDeny={() => setGateStatus("denied")}
/>`}
        a11yNotes="Uses semantic region landmark and explicit Approve / Deny button labels."
        propsTable={[
          { name: "action", type: "string", description: "Identifier of the gated action." },
          { name: "risk", type: '"low" | "medium" | "high"', defaultValue: '"medium"', description: "Visual risk severity." },
          { name: "status", type: '"pending" | "approved" | "denied"', defaultValue: '"pending"', description: "Current decision state." },
          { name: "onApprove / onDeny", type: "() => void", description: "Decision callbacks." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <ApprovalGate
            action="deploy_production_bundle"
            risk="high"
            description="Promotes the verified build to production edge nodes."
            details="vercel deploy --prod --prebuilt"
            status={gateStatus}
            onApprove={() => setGateStatus("approved")}
            onDeny={() => setGateStatus("denied")}
          />
          {gateStatus !== "pending" && (
            <div>
              <Button size="sm" variant="secondary" onClick={() => setGateStatus("pending")}>
                Reset Gate
              </Button>
            </div>
          )}
        </div>
        <CliHint item="approval-gate" />
      </ComponentDoc>

      <ComponentDoc
        id="base-text-scramble"
        name="TextScramble"
        status="stable"
        description="Monospace ASCII glyph-scramble reveal on mount or hover, locking characters left-to-right."
        code={`<TextScramble text="SYSTEMS ARCHITECT" trigger="hover" />`}
        a11yNotes="Renders static text immediately when prefers-reduced-motion is enabled."
        propsTable={[
          { name: "text", type: "string", description: "Final resolved text." },
          { name: "trigger", type: '"mount" | "hover"', defaultValue: '"mount"', description: "When the scramble runs." },
          { name: "durationMs", type: "number", defaultValue: "450", description: "Reveal duration in milliseconds." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-6">
          <div className="rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground">
            <TextScramble text="HOVER TO DECODE" trigger="hover" />
          </div>
          <div className="text-xs font-mono text-muted-foreground">
            Hover or focus the label to re-scramble.
          </div>
        </div>
        <CliHint item="text-scramble" />
      </ComponentDoc>

      <ComponentDoc
        id="base-tilt-card"
        name="TiltCard"
        status="stable"
        description="Subtle 3D perspective tilt container on pointer movement with restrained hairline border emphasis."
        code={`<TiltCard maxTiltDeg={5}>
  <div className="font-mono text-xs">SPEC // 01</div>
</TiltCard>`}
        a11yNotes="Disables pointer perspective transform when prefers-reduced-motion is requested."
        propsTable={[
          { name: "maxTiltDeg", type: "number", defaultValue: "6", description: "Maximum tilt angle in degrees." },
          { name: "children", type: "ReactNode", description: "Card contents." }
        ]}
      >
        <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
          <TiltCard maxTiltDeg={5}>
            <div className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              EDGE NODE
            </div>
            <div className="mt-1 text-sm font-semibold text-foreground">iad1 · Primary</div>
            <p className="mt-1 text-xs text-muted-foreground">Move pointer across card.</p>
          </TiltCard>
          <TiltCard maxTiltDeg={5}>
            <div className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              REGISTRY
            </div>
            <div className="mt-1 text-sm font-semibold text-foreground">54 Manifests</div>
            <p className="mt-1 text-xs text-muted-foreground">Zero runtime overhead.</p>
          </TiltCard>
        </div>
        <CliHint item="tilt-card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-expandable-row"
        name="ExpandableRow"
        status="stable"
        description="Accordion-like expandable inspection row built on @base-ui/react/collapsible with status indicator and metadata."
        code={`<ExpandableRow
  title="src/base-lib/index.ts"
  subtitle="52 exports"
  meta="2.1 kB"
  status="success"
>
  All component entry points verified.
</ExpandableRow>`}
        a11yNotes="Uses @base-ui/react/collapsible for full keyboard toggle and aria-expanded state."
        propsTable={[
          { name: "title / subtitle", type: "string", description: "Primary and secondary row labels." },
          { name: "status", type: '"default" | "success" | "warning" | "danger"', defaultValue: '"default"', description: "Square status indicator." },
          { name: "meta", type: "ReactNode", description: "Right-aligned metadata." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2">
          <ExpandableRow
            title="build-registry.mjs"
            subtitle="public/r/registry.json"
            meta="54 items"
            status="success"
            defaultOpen
          >
            Rewrites relative ../cn imports to @/lib/utils and emits standalone JSON manifests.
          </ExpandableRow>
          <ExpandableRow
            title="vitest.config.ts"
            subtitle="jsdom environment"
            meta="63 tests"
            status="default"
          >
            Runs component interaction and accessibility assertions across Core and Base UI.
          </ExpandableRow>
        </div>
        <CliHint item="expandable-row" />
      </ComponentDoc>

      <ComponentDoc
        id="base-dock"
        name="Dock"
        status="stable"
        description="Horizontal command dock with pointer proximity magnification and keyboard-accessible tooltips."
        code={`<Dock
  items={[
    { id: "terminal", label: "Terminal", icon: <Terminal className="h-4 w-4" />, active: true },
    { id: "files", label: "Files", icon: <FileCode2 className="h-4 w-4" /> }
  ]}
/>`}
        a11yNotes="Every dock item is a native <button> with aria-label, aria-pressed, and reduced-motion scale bypass."
        propsTable={[
          { name: "items", type: "DockItem[]", description: "Dock actions with id, label, icon, active, onSelect." },
          { name: "ariaLabel", type: "string", defaultValue: '"Command dock"', description: "Navigation landmark label." }
        ]}
      >
        <div className="pt-4">
          <Dock
            items={[
              {
                id: "terminal",
                label: "Terminal",
                icon: <Terminal className="h-4 w-4" aria-hidden="true" />,
                active: dockActive === "terminal",
                onSelect: () => setDockActive("terminal")
              },
              {
                id: "files",
                label: "Files",
                icon: <FileCode2 className="h-4 w-4" aria-hidden="true" />,
                active: dockActive === "files",
                onSelect: () => setDockActive("files")
              },
              {
                id: "git",
                label: "Branches",
                icon: <FolderGit2 className="h-4 w-4" aria-hidden="true" />,
                active: dockActive === "git",
                onSelect: () => setDockActive("git")
              },
              {
                id: "compute",
                label: "Workers",
                icon: <Cpu className="h-4 w-4" aria-hidden="true" />,
                active: dockActive === "compute",
                onSelect: () => setDockActive("compute")
              },
              {
                id: "cmd",
                label: "Palette",
                icon: <Command className="h-4 w-4" aria-hidden="true" />,
                active: dockActive === "cmd",
                onSelect: () => setDockActive("cmd")
              }
            ]}
          />
        </div>
        <CliHint item="dock" />
      </ComponentDoc>

      <ComponentDoc
        id="base-timeline"
        name="Timeline"
        status="stable"
        description="Vertical 1px-railed activity timeline with square status markers and monospace timestamps."
        code={`<Timeline
  items={[
    { id: "1", title: "Registry built", timestamp: "12:01:04", status: "completed" },
    { id: "2", title: "Typecheck running", timestamp: "12:01:09", status: "active" }
  ]}
/>`}
        a11yNotes="Uses semantic ordered list <ol> with <time> elements for chronological steps."
        propsTable={[
          { name: "items", type: "TimelineItem[]", description: "Chronological events with status and optional description." }
        ]}
      >
        <div className="w-full max-w-md">
          <Timeline
            items={[
              {
                id: "1",
                title: "Registry manifest generated",
                timestamp: "12:01:02",
                description: "Emitted 54 standalone JSON files under public/r/.",
                status: "completed"
              },
              {
                id: "2",
                title: "Strict TypeScript check",
                timestamp: "12:01:05",
                description: "Verified zero unused locals across all 52 components.",
                status: "active"
              },
              {
                id: "3",
                title: "Edge deployment queued",
                timestamp: "12:01:12",
                status: "pending"
              }
            ]}
          />
        </div>
        <CliHint item="timeline" />
      </ComponentDoc>

      <ComponentDoc
        id="base-sparkline"
        name="Sparkline"
        status="stable"
        description="Zero-dependency SVG sparkline with interactive pointer scrubbing and live monospace value readout."
        code={`<Sparkline
  data={[18, 22, 19, 27, 24, 31, 29, 36]}
  tone="success"
  label="Requests per second"
/>`}
        a11yNotes="Exposes role='img' with descriptive aria-label and tabular numeric readout."
        propsTable={[
          { name: "data", type: "number[]", description: "Numeric series to plot." },
          { name: "tone", type: '"default" | "success" | "warning" | "danger"', defaultValue: '"default"', description: "Line and fill color tone." },
          { name: "showArea", type: "boolean", defaultValue: "true", description: "Renders subtle area fill under line." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-6">
          <Sparkline
            data={[14, 19, 17, 24, 21, 29, 27, 34, 31, 42]}
            tone="success"
            label="Throughput trend"
          />
          <Sparkline
            data={[44, 39, 41, 35, 29, 31, 24, 19]}
            tone="danger"
            label="Error rate trend"
          />
        </div>
        <CliHint item="sparkline" />
      </ComponentDoc>

      <ComponentDoc
        id="base-code-diff"
        name="CodeDiff"
        status="stable"
        description="Monospace unified code diff viewer with line-number gutters, +/- counters, and semantic addition/deletion tinting."
        code={`<CodeDiff
  filename="src/base-lib/index.ts"
  lines={[
    { type: "context", oldLine: 10, newLine: 10, content: 'export { Button } from "./components/Button";' },
    { type: "add", newLine: 11, content: 'export { Sparkline } from "./components/Sparkline";' }
  ]}
/>`}
        a11yNotes="High-contrast monospace lines with explicit +/- gutter markers so color is never the sole indicator."
        propsTable={[
          { name: "filename", type: "string", description: "Optional header file path." },
          { name: "lines", type: "DiffLine[]", description: "Diff lines with type, content, oldLine, and newLine." }
        ]}
      >
        <div className="w-full max-w-xl">
          <CodeDiff
            filename="src/base-lib/index.ts"
            lines={[
              { type: "context", oldLine: 178, newLine: 178, content: 'export { KpiStrip } from "./components/KpiStrip";' },
              { type: "remove", oldLine: 179, content: "// TODO: add streaming primitives" },
              { type: "add", newLine: 179, content: 'export { StreamingText } from "./components/StreamingText";' },
              { type: "add", newLine: 180, content: 'export { CodeDiff } from "./components/CodeDiff";' }
            ]}
          />
        </div>
        <CliHint item="code-diff" />
      </ComponentDoc>

      <ComponentDoc
        id="base-status-stepper"
        name="StatusStepper"
        status="stable"
        description="Multi-step pipeline progress strip with zero-padded step numbers, status tones, and optional interactive step selection."
        code={`<StatusStepper
  activeIndex={stepIdx}
  onStepSelect={setStepIdx}
  steps={[
    { id: "1", label: "Tokens", status: "completed" },
    { id: "2", label: "Registry", status: "current" }
  ]}
/>`}
        a11yNotes="Uses semantic <ol> with aria-current='step' on the active step."
        propsTable={[
          { name: "steps", type: "StepperItem[]", description: "Ordered step definitions." },
          { name: "activeIndex", type: "number", description: "Active step index." },
          { name: "onStepSelect", type: "(index: number) => void", description: "Optional click handler making steps interactive." }
        ]}
      >
        <div className="w-full max-w-2xl">
          <StatusStepper
            activeIndex={stepIdx}
            onStepSelect={setStepIdx}
            steps={[
              { id: "s1", label: "Design Tokens", detail: "--ui-* mapped", status: "completed" },
              { id: "s2", label: "Registry Build", detail: "54 JSON items", status: "current" },
              { id: "s3", label: "Typecheck", detail: "strict mode", status: "upcoming" },
              { id: "s4", label: "Deploy", detail: "gosseye.dev/ui", status: "upcoming" }
            ]}
          />
        </div>
        <CliHint item="status-stepper" />
      </ComponentDoc>
    </>
  );
}
