import { useState } from "react";
import {
  Button,
  Checkbox,
  Field,
  Input,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Textarea
} from "../../lib";
import { ComponentDoc } from "../ComponentDoc";

export function InputsShowcases() {
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [density, setDensity] = useState("comfortable");
  const [email, setEmail] = useState("luka@gosseye.dev");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [bio, setBio] = useState("Building accessible React & TypeScript interfaces in Antwerp.");
  const [agree, setAgree] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [radius, setRadius] = useState(4);
  const [framework, setFramework] = useState("react");

  const validateEmail = (next: string) => {
    setEmail(next);
    setEmailError(next.includes("@") ? undefined : "Enter a valid email address.");
  };

  return (
    <>
      <ComponentDoc
        id="button"
        name="Button (Variants & Sizes)"
        description="Accessible action button with 4 visual variants, 3 sizes, loading spinner, and ref forwarding."
        a11yNotes="Uses native <button> with type='button' by default. Sets aria-busy='true' and disables pointer/keyboard activation while loading."
        code={`<Button variant="primary" size="md" loading={isSaving}>
  Deploy Build
</Button>`}
        propsTable={[
          { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', defaultValue: '"primary"', description: "Visual emphasis." },
          { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Height and horizontal padding." },
          { name: "loading", type: "boolean", defaultValue: "false", description: "Shows spinner and sets aria-busy." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="docs-preview-row">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="docs-preview-row">
            <Button size="sm" variant="secondary">Small</Button>
            <Button size="md" variant="secondary">Medium</Button>
            <Button size="lg" variant="secondary">Large</Button>
            <Button
              variant="primary"
              loading={loadingDemo}
              onClick={() => {
                setLoadingDemo(true);
                window.setTimeout(() => setLoadingDemo(false), 1100);
              }}
            >
              {loadingDemo ? "Building..." : "Trigger Loading"}
            </Button>
          </div>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="segmented"
        name="SegmentedControl"
        description="Single-choice segmented switcher following the WAI-ARIA radiogroup pattern."
        a11yNotes="Uses role='radiogroup' and role='radio' with aria-checked, roving tabIndex, and ArrowLeft/ArrowRight/Home/End navigation."
        code={`<SegmentedControl
  label="Density"
  value={density}
  onValueChange={setDensity}
  options={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
    { value: "spacious", label: "Spacious" }
  ]}
/>`}
        propsTable={[
          { name: "options", type: "SegmentedOption[]", description: "Array of { value, label }." },
          { name: "value / onValueChange", type: "string / fn", description: "Controlled selection." },
          { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "Control height." }
        ]}
      >
        <SegmentedControl
          label="Layout density"
          value={density}
          onValueChange={setDensity}
          options={[
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfortable" },
            { value: "spacious", label: "Spacious" }
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        id="field"
        name="Field & Input"
        description="Form field wrapper linking label, hint, and validation error IDs to the underlying input, with prefix/suffix support."
        a11yNotes="Generates unique IDs via useId(), binds htmlFor, sets aria-describedby for hints/errors, and announces errors with role='alert' + aria-invalid='true'."
        code={`<Field label="Work email" hint="Used for release alerts" error={error} required>
  {(inputProps) => <Input {...inputProps} prefix="@" value={email} onChange={onChange} />}
</Field>`}
        propsTable={[
          { name: "label", type: "string", description: "Visible label text." },
          { name: "hint", type: "string", description: "Helper text shown when valid." },
          { name: "error", type: "string", description: "Validation error message." },
          { name: "prefix / suffix", type: "ReactNode", description: "Optional adornments on Input." }
        ]}
      >
        <div style={{ display: "grid", gap: 14, maxWidth: 400 }}>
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
          <Field label="Domain">
            {(props) => <Input {...props} defaultValue="gosseye" suffix=".dev" />}
          </Field>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="textarea"
        name="Textarea"
        description="Multi-line text input with validation state and optional live character counter."
        a11yNotes="Supports standard <textarea> attributes and pairs cleanly with <Field> for label and error wiring."
        code={`<Textarea value={bio} onChange={onChange} maxLength={160} showCount />`}
        propsTable={[
          { name: "showCount", type: "boolean", defaultValue: "false", description: "Displays live character counter." },
          { name: "invalid", type: "boolean", defaultValue: "false", description: "Applies error border." }
        ]}
      >
        <div style={{ maxWidth: 420 }}>
          <Field label="Bio">
            {(props) => (
              <Textarea
                {...props}
                value={bio}
                maxLength={160}
                showCount
                onChange={(e) => setBio(e.target.value)}
              />
            )}
          </Field>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="checkbox"
        name="Checkbox"
        description="Accessible checkbox supporting checked, unchecked, and indeterminate states."
        a11yNotes="Uses a native <input type='checkbox'> synced with inputRef.current.indeterminate and visible focus ring."
        code={`<Checkbox
  checked={agree}
  indeterminate={indeterminate}
  onCheckedChange={setAgree}
  label="Enable strict TypeScript checks"
/>`}
        propsTable={[
          { name: "checked", type: "boolean", description: "Checked state." },
          { name: "indeterminate", type: "boolean", defaultValue: "false", description: "Mixed selection state." },
          { name: "label", type: "string", description: "Accessible label." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Checkbox
            checked={agree}
            indeterminate={indeterminate}
            onCheckedChange={(v) => {
              setIndeterminate(false);
              setAgree(v);
            }}
            label="Strict accessibility checks"
            description="Verify keyboard focus and ARIA roles before shipping."
          />
          <Button
            size="sm"
            variant="ghost"
            style={{ alignSelf: "flex-start" }}
            onClick={() => setIndeterminate((p) => !p)}
          >
            Toggle Indeterminate ({indeterminate ? "On" : "Off"})
          </Button>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="switch"
        name="Switch"
        description="Binary toggle control following the WAI-ARIA switch pattern."
        a11yNotes="Renders <button role='switch' aria-checked={checked}> with Space and Enter key support."
        code={`<Switch
  checked={reducedMotion}
  onCheckedChange={setReducedMotion}
  label="Respect reduced motion"
/>`}
        propsTable={[
          { name: "checked", type: "boolean", description: "Controlled toggle state." },
          { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when toggled." },
          { name: "label", type: "string", description: "Accessible label." }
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
        id="slider"
        name="Slider"
        description="Range input with label, live formatted readout, and keyboard step support."
        a11yNotes="Uses native <input type='range'> with explicit <label htmlFor> association."
        code={`<Slider
  label="Border radius"
  value={radius}
  min={0}
  max={16}
  formatValue={(v) => \`\${v}px\`}
  onValueChange={setRadius}
/>`}
        propsTable={[
          { name: "value / onValueChange", type: "number / fn", description: "Controlled numeric value." },
          { name: "min / max / step", type: "number", description: "Range bounds and increment." },
          { name: "formatValue", type: "(v: number) => string", description: "Formats the live readout." }
        ]}
      >
        <div style={{ maxWidth: 340 }}>
          <Slider
            label="Corner radius"
            value={radius}
            min={0}
            max={16}
            formatValue={(v) => `${v}px`}
            onValueChange={setRadius}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="select"
        name="Select"
        description="Custom accessible select combobox with keyboard navigation and type-ahead search."
        a11yNotes="Implements role='combobox', aria-expanded, aria-activedescendant, ArrowUp/ArrowDown/Home/End, Escape, and disabled option skipping."
        code={`<Select
  label="Primary stack"
  value={framework}
  onValueChange={setFramework}
  options={[
    { value: "react", label: "React 19 + TypeScript" },
    { value: "vue", label: "Vue 3 Composition API" }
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
    </>
  );
}
