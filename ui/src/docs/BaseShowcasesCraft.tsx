import { useState } from "react";
import {
  BaseButton,
  BaseCopyButton,
  BaseHairlineCard,
  BaseHoldButton,
  BaseKpiStrip,
  BaseMagneticButton,
  BaseNumberFlow,
  BasePromptInput,
  BaseReasoningBlock,
  BaseSegmentedSwitch,
  BaseToolCallCard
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

export function BaseShowcasesCraft() {
  // BasePromptInput state
  const [prompt, setPrompt] = useState("Inspect bundle size regressions in src/base-lib");
  const [streaming, setStreaming] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);

  // BaseNumberFlow state
  const [metricValue, setMetricValue] = useState(1420);

  // BaseHoldButton state
  const [holdCount, setHoldCount] = useState(0);

  // BaseSegmentedSwitch state
  const [envTab, setEnvTab] = useState<"preview" | "staging" | "production">("preview");

  return (
    <>
      <ComponentDoc
        id="base-prompt-input"
        name="BasePromptInput"
        status="stable"
        description="Auto-sizing AI prompt composer with Enter-to-submit, Shift+Enter newline, attachment slot, and streaming stop state."
        code={`<BasePromptInput
  value={prompt}
  onValueChange={setPrompt}
  isStreaming={streaming}
  onSubmit={(val) => console.log(val)}
  onStop={() => setStreaming(false)}
/>`}
        a11yNotes="Uses native <textarea> with aria-label, keyboard Enter submit / Shift+Enter newline, and visible focus-within ring."
        propsTable={[
          { name: "value / onValueChange", type: "string / (v: string) => void", description: "Controlled textarea value." },
          { name: "onSubmit", type: "(value: string) => void", description: "Fired on Enter or submit button click." },
          { name: "isStreaming / onStop", type: "boolean / () => void", defaultValue: "false", description: "Swaps submit button for an accessible Stop control." },
          { name: "maxRows", type: "number", defaultValue: "6", description: "Maximum auto-grow line count before scrolling." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-3">
          <BasePromptInput
            value={prompt}
            onValueChange={setPrompt}
            isStreaming={streaming}
            onAttach={() => setLastSubmitted("Attached context snapshot")}
            onSubmit={(val) => {
              setLastSubmitted(val);
              setStreaming(true);
            }}
            onStop={() => setStreaming(false)}
            toolbarLeft={
              <span className="font-mono text-[11px] text-dim-foreground px-1.5">
                model: claude-sonnet
              </span>
            }
          />
          {lastSubmitted && (
            <div className="font-mono text-xs text-muted-foreground">
              Dispatched: <span className="text-foreground">{lastSubmitted}</span>
            </div>
          )}
        </div>
        <CliHint item="base-prompt-input" />
      </ComponentDoc>

      <ComponentDoc
        id="base-reasoning-block"
        name="BaseReasoningBlock"
        status="stable"
        description="Collapsible agent reasoning trace built on Base UI Collapsible with streaming status and elapsed duration readout."
        code={`<BaseReasoningBlock title="Planning dependency graph" durationMs={1420} defaultOpen>
  1. Scan src/base-lib/components/*.tsx
  2. Rewrite ../cn imports to @/lib/utils
</BaseReasoningBlock>`}
        a11yNotes="Backed by @base-ui/react/collapsible with aria-expanded, keyboard toggle, and reduced-motion chevron rotation."
        propsTable={[
          { name: "title", type: "string", defaultValue: '"Reasoning trace"', description: "Header label shown in the trigger." },
          { name: "isStreaming", type: "boolean", defaultValue: "false", description: "Displays live Thinking state." },
          { name: "durationMs", type: "number", description: "Elapsed duration formatted as ms or seconds." },
          { name: "defaultOpen / open", type: "boolean", defaultValue: "false", description: "Initial or controlled open state." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-3">
          <BaseReasoningBlock
            title="Auditing registry imports"
            durationMs={840}
            defaultOpen
          >
            {`1. Verified 40 component files in src/base-lib/components/\n2. Confirmed ../cn import rewrite rule for shadcn registry\n3. Checked prefers-reduced-motion guards on animated primitives`}
          </BaseReasoningBlock>
          <BaseReasoningBlock title="Streaming verification pass" isStreaming>
            Inspecting token contrast and keyboard focus states...
          </BaseReasoningBlock>
        </div>
        <CliHint item="base-reasoning-block" />
      </ComponentDoc>

      <ComponentDoc
        id="base-tool-call-card"
        name="BaseToolCallCard"
        status="stable"
        description="Structured MCP and agent tool invocation card with running, success, and error states plus collapsible JSON payload inspection."
        code={`<BaseToolCallCard
  name="build_registry"
  status="success"
  durationMs={312}
  summary="42 items written"
  input={{ target: "public/r" }}
  output={{ count: 42, ok: true }}
/>`}
        a11yNotes="Expandable payload panel uses Base UI Collapsible when input or output is provided; status uses text labels alongside icons."
        propsTable={[
          { name: "name", type: "string", description: "Tool or function identifier." },
          { name: "status", type: '"running" | "success" | "error"', description: "Execution state." },
          { name: "durationMs", type: "number", description: "Optional execution latency in ms." },
          { name: "input / output", type: "unknown", description: "Expandable structured payloads." }
        ]}
      >
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <BaseToolCallCard
            name="vitest_run"
            status="success"
            durationMs={418}
            summary="57 assertions passed"
            input={{ suite: "base-components.test.tsx" }}
            output={{ passed: 57, failed: 0 }}
            defaultOpen
          />
          <BaseToolCallCard
            name="tsc_typecheck"
            status="running"
            summary="Checking strict locals"
          />
          <BaseToolCallCard
            name="deploy_preview"
            status="error"
            durationMs={129}
            summary="Missing VERCEL_TOKEN"
            output="Authentication required before creating preview deployment."
          />
        </div>
        <CliHint item="base-tool-call-card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-number-flow"
        name="BaseNumberFlow"
        status="stable"
        description="Smoothly interpolated numeric readout using Intl.NumberFormat and tabular numerals, honoring prefers-reduced-motion."
        code={`<BaseNumberFlow
  value={metricValue}
  prefix="$"
  format={{ maximumFractionDigits: 0 }}
/>`}
        a11yNotes="Uses tabular-nums monospace formatting and skips frame interpolation when prefers-reduced-motion is enabled."
        propsTable={[
          { name: "value", type: "number", description: "Target numeric value to animate toward." },
          { name: "format", type: "Intl.NumberFormatOptions", description: "Formatting options passed to Intl.NumberFormat." },
          { name: "durationMs", type: "number", defaultValue: "420", description: "Ease-out interpolation duration." },
          { name: "prefix / suffix", type: "string", description: "Optional unit prefix or suffix." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <BaseNumberFlow
            value={metricValue}
            prefix="$"
            className="text-3xl font-semibold text-foreground"
          />
          <div className="flex gap-2">
            <BaseButton
              size="sm"
              variant="secondary"
              onClick={() => setMetricValue((v) => Math.max(0, v - 275))}
            >
              -275
            </BaseButton>
            <BaseButton
              size="sm"
              variant="secondary"
              onClick={() => setMetricValue((v) => v + 450)}
            >
              +450
            </BaseButton>
          </div>
        </div>
        <CliHint item="base-number-flow" />
      </ComponentDoc>

      <ComponentDoc
        id="base-copy-button"
        name="BaseCopyButton"
        status="stable"
        description="Clipboard action button with icon cross-fade confirmation and automatic reset."
        code={`<BaseCopyButton value="npx shadcn@latest add https://gosseye.dev/ui/r/base-button.json" />`}
        a11yNotes="Provides explicit aria-label in iconOnly mode and visible focus-visible outline."
        propsTable={[
          { name: "value", type: "string", description: "Text written to navigator.clipboard." },
          { name: "label / copiedLabel", type: "string", defaultValue: '"Copy" / "Copied"', description: "Button labels before and after copy." },
          { name: "resetAfterMs", type: "number", defaultValue: "1600", description: "Delay before resetting to idle state." },
          { name: "iconOnly", type: "boolean", defaultValue: "false", description: "Compact square icon button mode." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <BaseCopyButton value="npm i @base-ui/react lucide-react" label="Copy install" />
          <BaseCopyButton value="https://gosseye.dev/ui" iconOnly />
        </div>
        <CliHint item="base-copy-button" />
      </ComponentDoc>

      <ComponentDoc
        id="base-hold-button"
        name="BaseHoldButton"
        status="stable"
        description="Press-and-hold confirmation button with progressive fill bar to prevent accidental destructive actions."
        code={`<BaseHoldButton
  holdDurationMs={1200}
  onComplete={() => console.log("Purged")}
>
  Hold to purge cache
</BaseHoldButton>`}
        a11yNotes="Supports both pointer hold and keyboard Space/Enter hold, exposing progress via aria-valuenow."
        propsTable={[
          { name: "holdDurationMs", type: "number", defaultValue: "1200", description: "Milliseconds required to complete." },
          { name: "onComplete", type: "() => void", description: "Fired once hold reaches 100%." },
          { name: "variant", type: '"default" | "destructive"', defaultValue: '"destructive"', description: "Visual tone." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <BaseHoldButton
            holdDurationMs={900}
            onComplete={() => setHoldCount((c) => c + 1)}
            holdingLabel="Keep holding..."
            completedLabel="Purged"
          >
            Hold to purge
          </BaseHoldButton>
          <span className="font-mono text-xs text-muted-foreground">
            Completed: {holdCount}
          </span>
        </div>
        <CliHint item="base-hold-button" />
      </ComponentDoc>

      <ComponentDoc
        id="base-magnetic-button"
        name="BaseMagneticButton"
        status="stable"
        description="Pointer-reactive button that subtly tracks cursor offset within clamped bounds and resets on leave."
        code={`<BaseMagneticButton variant="primary">
  Launch Workspace
</BaseMagneticButton>`}
        a11yNotes="Respects prefers-reduced-motion by disabling pointer translation when reduced motion is requested."
        propsTable={[
          { name: "strength", type: "number", defaultValue: "0.25", description: "Pointer attraction multiplier (clamped to 0..0.6)." },
          { name: "variant", type: '"primary" | "secondary" | "ghost"', defaultValue: '"secondary"', description: "Surface styling variant." }
        ]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <BaseMagneticButton variant="primary">Primary Action</BaseMagneticButton>
          <BaseMagneticButton variant="secondary">Secondary Action</BaseMagneticButton>
          <BaseMagneticButton variant="ghost">Ghost</BaseMagneticButton>
        </div>
        <CliHint item="base-magnetic-button" />
      </ComponentDoc>

      <ComponentDoc
        id="base-segmented-switch"
        name="BaseSegmentedSwitch"
        status="stable"
        description="Single-select segmented control with measured sliding active indicator and arrow-key navigation."
        code={`<BaseSegmentedSwitch
  value={envTab}
  onValueChange={setEnvTab}
  options={[
    { value: "preview", label: "Preview" },
    { value: "staging", label: "Staging" },
    { value: "production", label: "Production" }
  ]}
/>`}
        a11yNotes="Implements role='radiogroup' and role='radio' with aria-checked and Left/Right arrow navigation."
        propsTable={[
          { name: "options", type: "BaseSegmentedOption[]", description: "Array of { value, label, disabled? }." },
          { name: "value / onValueChange", type: "T / (v: T) => void", description: "Controlled active option." },
          { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "Control height." }
        ]}
      >
        <div className="flex flex-col items-start gap-2.5">
          <BaseSegmentedSwitch
            value={envTab}
            onValueChange={setEnvTab}
            ariaLabel="Environment target"
            options={[
              { value: "preview", label: "Preview" },
              { value: "staging", label: "Staging" },
              { value: "production", label: "Production" }
            ]}
          />
          <span className="font-mono text-xs text-muted-foreground">
            Target: {envTab}
          </span>
        </div>
        <CliHint item="base-segmented-switch" />
      </ComponentDoc>

      <ComponentDoc
        id="base-hairline-card"
        name="BaseHairlineCard"
        status="stable"
        description="Minimal 1px-bordered structural container with eyebrow label, title, right-aligned metadata, and optional hover elevation."
        code={`<BaseHairlineCard
  eyebrow="DEPLOYMENT"
  title="gosseye.dev/ui"
  meta="iad1"
  interactive
>
  Static registry served from edge cache.
</BaseHairlineCard>`}
        a11yNotes="Uses semantic heading hierarchy and clean 1px hairline contrast without decorative shadows or glows."
        propsTable={[
          { name: "eyebrow", type: "string", description: "Monospace uppercase section label." },
          { name: "title", type: "string", description: "Card heading." },
          { name: "meta", type: "ReactNode", description: "Right-aligned status or tag." },
          { name: "interactive", type: "boolean", defaultValue: "false", description: "Enables subtle border/surface hover state." }
        ]}
      >
        <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
          <BaseHairlineCard
            eyebrow="REGISTRY"
            title="shadcn/ui JSON"
            meta="42 items"
            interactive
          >
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every component compiles to a standalone JSON manifest under /r/.
            </p>
          </BaseHairlineCard>
          <BaseHairlineCard
            eyebrow="RUNTIME"
            title="Strict TypeScript"
            meta="TS 5.7"
            interactive
          >
            <p className="text-xs text-muted-foreground leading-relaxed">
              Zero unused locals, explicit props interfaces, and reduced-motion guards.
            </p>
          </BaseHairlineCard>
        </div>
        <CliHint item="base-hairline-card" />
      </ComponentDoc>

      <ComponentDoc
        id="base-kpi-strip"
        name="BaseKpiStrip"
        status="stable"
        description="Unified multi-column metric strip separated by 1px hairline dividers instead of nested cards."
        code={`<BaseKpiStrip
  items={[
    { label: "Components", value: 40 },
    { label: "Registry", value: 42, detail: "public/r/*.json" },
    { label: "Build", value: "Passing", tone: "success" },
    { label: "P95 Latency", value: "18ms" }
  ]}
/>`}
        a11yNotes="Rendered as a semantic <dl> definition list with <dt> labels and <dd> tabular numeric values."
        propsTable={[
          { name: "items", type: "BaseKpiItem[]", description: "Array of { label, value, detail?, tone? }." },
          { name: "className", type: "string", description: "Optional container class overrides." }
        ]}
      >
        <div className="w-full max-w-2xl">
          <BaseKpiStrip
            items={[
              { label: "Components", value: 40, detail: "Base UI primitives" },
              { label: "Registry", value: 42, detail: "public/r/*.json" },
              { label: "Status", value: "Healthy", tone: "success", detail: "All checks green" },
              { label: "P95 Bundle", value: "4.2 kB", detail: "Gzipped avg" }
            ]}
          />
        </div>
        <CliHint item="base-kpi-strip" />
      </ComponentDoc>
    </>
  );
}
