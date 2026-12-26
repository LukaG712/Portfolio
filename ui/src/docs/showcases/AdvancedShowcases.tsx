import { useState } from "react";
import {
  Banner,
  Button,
  CodeBlock,
  DatePicker,
  Divider,
  DropdownMenu,
  EmptyState,
  FileDropzone,
  Kbd,
  Popover,
  RadioGroup,
  Stepper,
  TagInput,
  Timeline,
  useToast
} from "../../lib";
import { ComponentDoc } from "../ComponentDoc";

export function AdvancedShowcases() {
  const [role, setRole] = useState("frontend");
  const [tags, setTags] = useState(["React", "TypeScript", "WAI-ARIA"]);
  const [selectedDate, setSelectedDate] = useState("2026-12-26");
  const [files, setFiles] = useState<File[]>([]);
  const [step, setStep] = useState(1);
  const [showBanner, setShowBanner] = useState(true);
  const { toast } = useToast();

  return (
    <>
      <ComponentDoc
        id="dropdownmenu"
        name="DropdownMenu"
        description="Accessible action menu with keyboard navigation, shortcut badges, and destructive item styling."
        a11yNotes="Implements aria-haspopup='menu', aria-expanded, role='menu'/'menuitem', ArrowDown/ArrowUp/Enter/Escape, and click-outside dismissal."
        code={`<DropdownMenu
  trigger="Actions ▾"
  items={[
    { id: "copy", label: "Copy Link", shortcut: "C", onSelect: () => {} },
    { id: "delete", label: "Archive", tone: "danger", onSelect: () => {} }
  ]}
/>`}
        propsTable={[
          { name: "trigger", type: "ReactNode", description: "Button label." },
          { name: "items", type: "DropdownMenuItem[]", description: "Menu actions with optional shortcut & tone." },
          { name: "align", type: '"start" | "end"', defaultValue: '"start"', description: "Menu alignment." }
        ]}
      >
        <DropdownMenu
          trigger="Project Actions ▾"
          items={[
            {
              id: "preview",
              label: "Open Live Preview",
              shortcut: "P",
              onSelect: () => toast({ title: "Opened preview", tone: "neutral" })
            },
            {
              id: "copy",
              label: "Copy URL",
              shortcut: "C",
              onSelect: () => toast({ title: "URL copied", tone: "success" })
            },
            {
              id: "archive",
              label: "Archive Project",
              tone: "danger",
              onSelect: () => toast({ title: "Archived", tone: "danger" })
            }
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        id="popover"
        name="Popover"
        description="Anchored floating surface for filters, quick settings, or contextual details."
        a11yNotes="Sets aria-expanded + aria-controls on the trigger and closes on Escape or outside click."
        code={`<Popover trigger="Release Info" content={<p>v2.0.0 deployed to edge.</p>} />`}
        propsTable={[
          { name: "trigger", type: "ReactNode", description: "Trigger button label." },
          { name: "content", type: "ReactNode", description: "Popover body." },
          { name: "align", type: '"start" | "end"', defaultValue: '"start"', description: "Horizontal alignment." }
        ]}
      >
        <Popover
          trigger="Deployment Metadata"
          content={
            <div style={{ fontSize: 13 }}>
              <strong style={{ display: "block", marginBottom: 4 }}>gosseye.dev</strong>
              <span style={{ color: "var(--ui-ink-muted)" }}>
                React 19 · Strict TypeScript · Zero external UI dependencies.
              </span>
            </div>
          }
        />
      </ComponentDoc>

      <ComponentDoc
        id="radiogroup"
        name="RadioGroup"
        description="Vertical or horizontal radio selection group with optional option descriptions."
        a11yNotes="Uses role='radiogroup' and native <input type='radio'> for built-in Arrow key navigation."
        code={`<RadioGroup
  label="Target role"
  value={role}
  onValueChange={setRole}
  options={[
    { value: "frontend", label: "Frontend Developer", description: "React / TypeScript / UI" },
    { value: "design", label: "Design Engineer", description: "Design systems & motion" }
  ]}
/>`}
        propsTable={[
          { name: "options", type: "RadioOption[]", description: "Array of { value, label, description?, disabled? }." },
          { name: "orientation", type: '"vertical" | "horizontal"', defaultValue: '"vertical"', description: "Stacking direction." }
        ]}
      >
        <RadioGroup
          label="Role focus"
          value={role}
          onValueChange={setRole}
          options={[
            { value: "frontend", label: "Frontend Developer", description: "React, TypeScript, accessibility & performance" },
            { value: "design", label: "Design Engineer", description: "Component libraries, tokens & micro-interactions" },
            { value: "fullstack", label: "Full-Stack", description: "APIs, databases & deployment", disabled: true }
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        id="taginput"
        name="TagInput"
        description="Interactive multi-tag input supporting Enter/comma creation and Backspace/click removal."
        a11yNotes="Each tag chip exposes an explicit aria-label='Remove <tag>' button."
        code={`<TagInput tags={tags} onTagsChange={setTags} maxTags={6} />`}
        propsTable={[
          { name: "tags / onTagsChange", type: "string[] / fn", description: "Controlled tag list." },
          { name: "maxTags", type: "number", description: "Optional maximum tag count." }
        ]}
      >
        <div style={{ maxWidth: 440 }}>
          <TagInput tags={tags} onTagsChange={setTags} maxTags={8} />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="datepicker"
        name="DatePicker"
        description="Monochrome monthly calendar emitting ISO YYYY-MM-DD dates."
        a11yNotes="Day buttons use full ISO aria-labels and aria-pressed state with month navigation buttons."
        code={`<DatePicker value={date} onValueChange={setDate} />`}
        propsTable={[
          { name: "value", type: "string", description: "Selected ISO date (YYYY-MM-DD)." },
          { name: "onValueChange", type: "(iso: string) => void", description: "Called when a day is picked." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <DatePicker value={selectedDate} onValueChange={setSelectedDate} />
          <span style={{ fontFamily: "var(--ui-font-mono)", fontSize: 12, color: "var(--ui-ink-muted)" }}>
            Selected: {selectedDate}
          </span>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="filedropzone"
        name="FileDropzone"
        description="Drag-and-drop and keyboard-accessible file picker with formatted size list."
        a11yNotes="Dropzone supports Enter/Space activation and lists attached files with individual remove buttons."
        code={`<FileDropzone files={files} onFilesChange={setFiles} accept=".pdf,.png" />`}
        propsTable={[
          { name: "files / onFilesChange", type: "File[] / fn", description: "Controlled file array." },
          { name: "accept", type: "string", description: "MIME/extension filter." }
        ]}
      >
        <div style={{ maxWidth: 440 }}>
          <FileDropzone files={files} onFilesChange={setFiles} accept=".pdf,.png,.webp" />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="stepper"
        name="Stepper"
        description="Multi-step progress indicator for onboarding, checkout, or application flows."
        a11yNotes="Uses an ordered list <ol> and sets aria-current='step' on the active step."
        code={`<Stepper activeStep={step} onStepClick={setStep} steps={steps} />`}
        propsTable={[
          { name: "steps", type: "StepItem[]", description: "Array of { id, title, description? }." },
          { name: "activeStep", type: "number", description: "0-based active step index." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Stepper
            activeStep={step}
            onStepClick={setStep}
            steps={[
              { id: "1", title: "Design Tokens", description: "Dark & light parity" },
              { id: "2", title: "Components", description: "38 primitives" },
              { id: "3", title: "Ship", description: "Vitest + Vercel" }
            ]}
          />
          <div className="docs-preview-row">
            <Button size="sm" variant="secondary" onClick={() => setStep((s) => Math.max(0, s - 1))}>
              Back
            </Button>
            <Button size="sm" onClick={() => setStep((s) => Math.min(2, s + 1))}>
              Next Step
            </Button>
          </div>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="timeline"
        name="Timeline"
        description="Chronological activity feed for releases, deployments, or audit logs."
        a11yNotes="Semantic list markup with clear timestamp hierarchy."
        code={`<Timeline items={events} />`}
        propsTable={[
          { name: "items", type: "TimelineItem[]", description: "Array of { id, title, timestamp, description? }." }
        ]}
      >
        <Timeline
          items={[
            { id: "1", title: "Expanded library to 38 components", timestamp: "Today", description: "Added DropdownMenu, DatePicker, Stepper, FileDropzone, and more." },
            { id: "2", title: "Wired Resend contact endpoint", timestamp: "Today", description: "Delivering contact@gosseye.dev via Vercel Functions." },
            { id: "3", title: "Open-sourced Portfolio repository", timestamp: "Today", description: "Publicly inspectable React + TypeScript + Vitest code." }
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        id="emptystate"
        name="EmptyState"
        description="Clean zero-data placeholder with optional icon and primary call-to-action."
        a11yNotes="Uses semantic heading and clear action button."
        code={`<EmptyState
  icon="∅"
  title="No matching components"
  description="Try clearing your search filter."
  action={<Button size="sm">Reset Filter</Button>}
/>`}
        propsTable={[
          { name: "title / description", type: "string", description: "Empty state heading and guidance." },
          { name: "action", type: "ReactNode", description: "Optional recovery CTA." }
        ]}
      >
        <EmptyState
          icon="∅"
          title="No deployments in this filter"
          description="Adjust your search query or trigger a fresh production build."
          action={<Button size="sm" variant="secondary">Clear Filters</Button>}
        />
      </ComponentDoc>

      <ComponentDoc
        id="codeblock"
        name="CodeBlock"
        description="Standalone monochrome code viewer with language label and built-in copy button."
        a11yNotes="Uses <pre><code> with an accessible Copy button."
        code={`<CodeBlock language="ts" code={\`export const version = "2.0.0";\`} />`}
        propsTable={[
          { name: "code", type: "string", description: "Source code string." },
          { name: "language", type: "string", defaultValue: '"tsx"', description: "Header language badge." }
        ]}
      >
        <CodeBlock
          language="tsx"
          code={`import { Button, Dialog, useToast } from "@gosseye/ui";\n\nexport function SaveAction() {\n  const { toast } = useToast();\n  return <Button onClick={() => toast({ title: "Saved", tone: "success" })}>Save</Button>;\n}`}
        />
      </ComponentDoc>

      <ComponentDoc
        id="divider"
        name="Divider, Kbd & Banner"
        description="Structural hairline dividers, keyboard keycaps, and dismissible announcement banners."
        a11yNotes="Divider uses role='separator' with aria-orientation; Kbd uses semantic <kbd>; Banner uses role='region'."
        code={`<Divider label="Shortcuts" />
<Kbd>⌘</Kbd> <Kbd>K</Kbd>
<Banner tone="accent" message="v2.0 is live" />`}
        propsTable={[
          { name: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', description: "Divider axis." },
          { name: "tone", type: '"accent" | "neutral" | "warning"', defaultValue: '"neutral"', description: "Banner style." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Divider label="Keyboard Shortcuts" />
          <div className="docs-preview-row">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
            <Divider orientation="vertical" />
            <Kbd>Tab</Kbd>
            <Kbd>Esc</Kbd>
          </div>
          {showBanner && (
            <Banner
              tone="accent"
              message="38 zero-dependency React + TypeScript components ready for production."
              onDismiss={() => setShowBanner(false)}
            />
          )}
          {!showBanner && (
            <Button size="sm" variant="ghost" style={{ alignSelf: "flex-start" }} onClick={() => setShowBanner(true)}>
              Show Banner Again
            </Button>
          )}
        </div>
      </ComponentDoc>
    </>
  );
}
