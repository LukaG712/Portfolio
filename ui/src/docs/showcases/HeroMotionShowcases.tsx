import { useState } from "react";
import {
  Badge,
  Button,
  Field,
  HeroSpiral,
  Input,
  Marquee,
  OdometerText
} from "../../lib";
import { ComponentDoc } from "../ComponentDoc";

export function HeroMotionShowcases() {
  const [spiralPhrase, setSpiralPhrase] = useState("LUKA GOSSEYE ");

  return (
    <>
      <ComponentDoc
        id="herospiral"
        name="HeroSpiral"
        description="Interactive concentric kinetic typography canvas ported from gosseye.dev/portfolio. Responds to cursor proximity, click-and-hold charge, release ripples, and theme changes."
        a11yNotes="Canvas carries role='img' with aria-label, provides a keyboard-accessible Hold button (aria-pressed), and freezes to a static frame when prefers-reduced-motion: reduce is active."
        code={`<HeroSpiral
  phrase="LUKA GOSSEYE "
  ringCount={18}
  height={320}
  badge={<Badge tone="neutral" size="sm">Hover · Click & Hold</Badge>}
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
            height={300}
            badge={<Badge tone="neutral" size="sm">Hover · Click &amp; Hold</Badge>}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="odometer"
        name="OdometerText"
        description="Per-character vertical roll micro-interaction used on navigation links and ticket buttons across gosseye.dev."
        a11yNotes="Exposes a single clean aria-label on the wrapper while marking duplicated character stacks aria-hidden='true'."
        code={`<Button variant="secondary">
  <OdometerText text="HOVER TO ROLL" />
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
        id="marquee"
        name="Marquee"
        description="Continuous horizontal ticker with configurable speed, direction, and pause-on-hover."
        a11yNotes="Marks the duplicated track aria-hidden='true' and collapses into a static wrapping row under prefers-reduced-motion: reduce."
        code={`<Marquee items={["REACT 19", "TYPESCRIPT", "WAI-ARIA", "VITEST", "CSS TOKENS"]} />`}
        propsTable={[
          { name: "items", type: "ReactNode[]", description: "Items scrolled across the track." },
          { name: "speedSeconds", type: "number", defaultValue: "22", description: "Loop duration in seconds." },
          { name: "reverse", type: "boolean", defaultValue: "false", description: "Reverses scroll direction." },
          { name: "pauseOnHover", type: "boolean", defaultValue: "true", description: "Pauses animation on hover." }
        ]}
      >
        <Marquee
          items={[
            <Badge key="1" tone="accent">REACT 19</Badge>,
            "STRICT TYPESCRIPT",
            "WAI-ARIA PATTERNS",
            "VITEST + TESTING LIBRARY",
            "ZERO UI DEPENDENCIES",
            "DARK / LIGHT PARITY"
          ]}
        />
      </ComponentDoc>
    </>
  );
}
