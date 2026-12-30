import { useState } from "react";
import { Command, Cpu, FileCode2, FolderGit2, Terminal } from "lucide-react";
import {
  BaseApprovalGate,
  BaseButton,
  BaseChatMessage,
  BaseCitationPill,
  BaseCodeDiff,
  BaseCopyButton,
  BaseDock,
  BaseExpandableRow,
  BaseSparkline,
  BaseStatusStepper,
  BaseStreamingText,
  BaseTextScramble,
  BaseTiltCard,
  BaseTimeline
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
        name="BaseStreamingText"
        status="stable"
        description="Progressive token-reveal text renderer with an architectural block cursor while streaming and automatic reduced-motion bypass."
        code={`<BaseStreamingText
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
            <BaseStreamingText
              text="Registry verification complete: 52 Base UI components compiled, strict TypeScript passed, and all Vitest assertions are green."
              isStreaming={isStreaming}
            />
          </div>
          <div>
            <BaseButton
              size="sm"
              variant="secondary"
              onClick={() => setIsStreaming((v) => !v)}
            >
              {isStreaming ? "Finish Stream" : "Replay Stream"}
            </BaseButton>
          </div>
        </div>
        <CliHint item="base-streaming-text" />
      </ComponentDoc>

      <ComponentDoc
        id="base-chat-message"
        name="BaseChatMessage"
        status="stable"
        description="Monochrome conversation turn container with role header, timestamp, attachment chips, and right-aligned action slot."
        code={`<BaseChatMessage
  role="assistant"
  author="AGENT"
  timestamp="12:41"
  attachments={["tokens.css", "base-theme.css"]}
>
  Updated all 52 components to share --ui-* tokens.
</BaseChatMessage>`}
        a11yNotes="Uses semantic <article>, <header>, and <time> landmarks with descriptive aria-label."
        propsTable={[
          { name: "role", type: '"user" | "assistant" | "system"', description: "Turn speaker role." },
          { name: "author / timestamp", type: "string", description: "Optional header label and time." },
          { name: "attachments", type: "string[]", description: "Optional monospace file chips." },
          { name: "actions", type: "ReactNode", description: "Right-aligned toolbar actions." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <BaseChatMessage role="user" timestamp="12:40">
            Audit contrast tokens and add inline citation support.
          </BaseChatMessage>
          <BaseChatMessage
            role="assistant"
            author="GOSSEYE-AGENT"
            timestamp="12:41"
            attachments={["BaseCitationPill.tsx", "base-theme.css"]}
            actions={<BaseCopyButton value="BaseCitationPill.tsx" iconOnly />}
          >
            Added <code>BaseCitationPill</code> backed by Base UI Popover and verified WCAG contrast.
          </BaseChatMessage>
        </div>
        <CliHint item="base-chat-message" />
      </ComponentDoc>

      <ComponentDoc
        id="base-citation-pill"
        name="BaseCitationPill"
        status="stable"
        description="Inline monospace [n] citation trigger built on @base-ui/react/popover that opens a hairline source preview card."
        code={`<BaseCitationPill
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
          <BaseCitationPill
            index={1}
            title="Base UI React Primitives"
            source="base-ui.com"
            excerpt="Accessible, unstyled UI components for building design systems with React."
            href="https://base-ui.com"
          />{" "}
          and mapped to monochrome CSS custom properties{" "}
          <BaseCitationPill
            index={2}
            title="Tailwind v4 @theme inline"
            source="gosseye.dev/ui"
            excerpt="Semantic --ui-* design tokens shared across Core and Base UI libraries."
          />.
        </p>
        <CliHint item="base-citation-pill" />
      </ComponentDoc>

      <ComponentDoc
        id="base-approval-gate"
        name="BaseApprovalGate"
        status="stable"
        description="Human-in-the-loop tool execution gate with risk level indicator, command details, and Approve / Deny controls."
        code={`<BaseApprovalGate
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
          <BaseApprovalGate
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
              <BaseButton size="sm" variant="secondary" onClick={() => setGateStatus("pending")}>
                Reset Gate
              </BaseButton>
            </div>
          )}
        </div>
        <CliHint item="base-approval-gate" />
      </ComponentDoc>

      <ComponentDoc
        id="base-text-scramble"
        name="BaseTextScramble"
        status="stable"
        description="Monospace ASCII glyph-scramble reveal on mount or hover, locking characters left-to-right."
        code={`<BaseTextScramble text="SYSTEMS ARCHITECT" trigger="hover" />`}
        a11yNotes="Renders static text immediately when prefers-reduced-motion is enabled."
        propsTable={[
          { name: "text", type: "string", description: "Final resolved text." },
          { name: "trigger", type: '"mount" | "hover"', defaultValue: '"mount"', description: "When the scramble runs." },
          { name: "durationMs", type: "number", defaultValue: "450", description: "Reveal duration in milliseconds." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-6">
          <div className="rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground">
            <BaseTextScramble text="HOVER TO DECODE" trigger="hover" />
          </div>
          <div className="text-xs font-mono text-muted-foreground">
            Hover or focus the label to re-scramble.
          </div>
        </div>
        <CliHint item="base-text-scramble" />
      </ComponentDoc>

      <ComponentDoc
        id="base-tilt-card"
        name="BaseTiltCard"
        status="stable"
        description="Subtle 3D perspective tilt container on pointer movement with restrained hairline border emphasis."
        code={`<BaseTiltCard maxTiltDeg={5}>
  <div className="font-mono text-xs">SPEC // 01</div>
</BaseTiltCard>`}
        a11yNotes="Disables pointer perspective transform when prefers-reduced-motion is requested."
        propsTable={[
          { name: "maxTiltDeg", type: "number", defaultValue: "6", description: "Maximum tilt angle in degrees." },
          { name: "children", type: "ReactNode", description: "Card contents." }
        ]}
      >
        <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
          <BaseTiltCard maxTiltDeg={5}>
            <div className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              EDGE NODE
            </div>
            <div className="mt-1 text-sm font-semibold text-foreground">iad1 · Primary</div>
            <p className="mt-1 text-xs text-muted-foreground">Move pointer across card.</p>
          </BaseTiltCard>
          <BaseTiltCard maxTiltDeg={5}>
            <div className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              REGISTRY
            </div>
            <div className="mt-1 text-sm font-semibold text-foreground">54 Manifests</div>
            <p className="mt-1 text-xs text-muted-foreground">Zero runtime overhead.</p>
          </BaseTiltCard>
        </div>
        <CliHint item="base-tilt-card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-expandable-row"
        name="BaseExpandableRow"
        status="stable"
        description="Accordion-like expandable inspection row built on @base-ui/react/collapsible with status indicator and metadata."
        code={`<BaseExpandableRow
  title="src/base-lib/index.ts"
  subtitle="52 exports"
  meta="2.1 kB"
  status="success"
>
  All component entry points verified.
</BaseExpandableRow>`}
        a11yNotes="Uses @base-ui/react/collapsible for full keyboard toggle and aria-expanded state."
        propsTable={[
          { name: "title / subtitle", type: "string", description: "Primary and secondary row labels." },
          { name: "status", type: '"default" | "success" | "warning" | "danger"', defaultValue: '"default"', description: "Square status indicator." },
          { name: "meta", type: "ReactNode", description: "Right-aligned metadata." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2">
          <BaseExpandableRow
            title="build-registry.mjs"
            subtitle="public/r/registry.json"
            meta="54 items"
            status="success"
            defaultOpen
          >
            Rewrites relative ../cn imports to @/lib/utils and emits standalone JSON manifests.
          </BaseExpandableRow>
          <BaseExpandableRow
            title="vitest.config.ts"
            subtitle="jsdom environment"
            meta="63 tests"
            status="default"
          >
            Runs component interaction and accessibility assertions across Core and Base UI.
          </BaseExpandableRow>
        </div>
        <CliHint item="base-expandable-row" />
      </ComponentDoc>

      <ComponentDoc
        id="base-dock"
        name="BaseDock"
        status="stable"
        description="Horizontal command dock with pointer proximity magnification and keyboard-accessible tooltips."
        code={`<BaseDock
  items={[
    { id: "terminal", label: "Terminal", icon: <Terminal className="h-4 w-4" />, active: true },
    { id: "files", label: "Files", icon: <FileCode2 className="h-4 w-4" /> }
  ]}
/>`}
        a11yNotes="Every dock item is a native <button> with aria-label, aria-pressed, and reduced-motion scale bypass."
        propsTable={[
          { name: "items", type: "BaseDockItem[]", description: "Dock actions with id, label, icon, active, onSelect." },
          { name: "ariaLabel", type: "string", defaultValue: '"Command dock"', description: "Navigation landmark label." }
        ]}
      >
        <div className="pt-4">
          <BaseDock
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
        <CliHint item="base-dock" />
      </ComponentDoc>

      <ComponentDoc
        id="base-timeline"
        name="BaseTimeline"
        status="stable"
        description="Vertical 1px-railed activity timeline with square status markers and monospace timestamps."
        code={`<BaseTimeline
  items={[
    { id: "1", title: "Registry built", timestamp: "12:01:04", status: "completed" },
    { id: "2", title: "Typecheck running", timestamp: "12:01:09", status: "active" }
  ]}
/>`}
        a11yNotes="Uses semantic ordered list <ol> with <time> elements for chronological steps."
        propsTable={[
          { name: "items", type: "BaseTimelineItem[]", description: "Chronological events with status and optional description." }
        ]}
      >
        <div className="w-full max-w-md">
          <BaseTimeline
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
        <CliHint item="base-timeline" />
      </ComponentDoc>

      <ComponentDoc
        id="base-sparkline"
        name="BaseSparkline"
        status="stable"
        description="Zero-dependency SVG sparkline with interactive pointer scrubbing and live monospace value readout."
        code={`<BaseSparkline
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
          <BaseSparkline
            data={[14, 19, 17, 24, 21, 29, 27, 34, 31, 42]}
            tone="success"
            label="Throughput trend"
          />
          <BaseSparkline
            data={[44, 39, 41, 35, 29, 31, 24, 19]}
            tone="danger"
            label="Error rate trend"
          />
        </div>
        <CliHint item="base-sparkline" />
      </ComponentDoc>

      <ComponentDoc
        id="base-code-diff"
        name="BaseCodeDiff"
        status="stable"
        description="Monospace unified code diff viewer with line-number gutters, +/- counters, and semantic addition/deletion tinting."
        code={`<BaseCodeDiff
  filename="src/base-lib/index.ts"
  lines={[
    { type: "context", oldLine: 10, newLine: 10, content: 'export { BaseButton } from "./components/BaseButton";' },
    { type: "add", newLine: 11, content: 'export { BaseSparkline } from "./components/BaseSparkline";' }
  ]}
/>`}
        a11yNotes="High-contrast monospace lines with explicit +/- gutter markers so color is never the sole indicator."
        propsTable={[
          { name: "filename", type: "string", description: "Optional header file path." },
          { name: "lines", type: "BaseDiffLine[]", description: "Diff lines with type, content, oldLine, and newLine." }
        ]}
      >
        <div className="w-full max-w-xl">
          <BaseCodeDiff
            filename="src/base-lib/index.ts"
            lines={[
              { type: "context", oldLine: 178, newLine: 178, content: 'export { BaseKpiStrip } from "./components/BaseKpiStrip";' },
              { type: "remove", oldLine: 179, content: "// TODO: add streaming primitives" },
              { type: "add", newLine: 179, content: 'export { BaseStreamingText } from "./components/BaseStreamingText";' },
              { type: "add", newLine: 180, content: 'export { BaseCodeDiff } from "./components/BaseCodeDiff";' }
            ]}
          />
        </div>
        <CliHint item="base-code-diff" />
      </ComponentDoc>

      <ComponentDoc
        id="base-status-stepper"
        name="BaseStatusStepper"
        status="stable"
        description="Multi-step pipeline progress strip with zero-padded step numbers, status tones, and optional interactive step selection."
        code={`<BaseStatusStepper
  activeIndex={stepIdx}
  onStepSelect={setStepIdx}
  steps={[
    { id: "1", label: "Tokens", status: "completed" },
    { id: "2", label: "Registry", status: "current" }
  ]}
/>`}
        a11yNotes="Uses semantic <ol> with aria-current='step' on the active step."
        propsTable={[
          { name: "steps", type: "BaseStepperItem[]", description: "Ordered step definitions." },
          { name: "activeIndex", type: "number", description: "Active step index." },
          { name: "onStepSelect", type: "(index: number) => void", description: "Optional click handler making steps interactive." }
        ]}
      >
        <div className="w-full max-w-2xl">
          <BaseStatusStepper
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
        <CliHint item="base-status-stepper" />
      </ComponentDoc>
    </>
  );
}
