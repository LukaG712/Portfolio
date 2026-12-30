import { useState } from "react";
import { Badge, Button } from "../lib";

interface TemplateSpec {
  id: string;
  name: string;
  category: string;
  href: string;
  previewImage: string;
  description: string;
  componentsUsed: string[];
  codeSnippet: string;
}

const TEMPLATES: TemplateSpec[] = [
  {
    id: "template-runway",
    name: "Runway — SaaS Financial Simulator",
    category: "TEMPLATE · @GOSSEYE/UI",
    href: "/runway/",
    previewImage: "/portfolio/images/websites/runway.webp",
    description:
      "24-month startup burn-rate & scenario simulator built from @gosseye/ui primitives: interactive SVG cash/MRR scrubbing, hiring plan dialog, 24-month DataTable ledger, URL state sharing, and CSV export.",
    componentsUsed: [
      "Navbar",
      "SegmentedControl",
      "Slider",
      "StatCard",
      "DataTable",
      "Dialog",
      "Tabs",
      "CommandPalette",
      "ToastProvider"
    ],
    codeSnippet: `import { Navbar, StatCard, Slider, DataTable, Dialog, Tabs } from "@gosseye/ui";
// Full interactive template source: src/apps/runway/RunwayApp.tsx`
  },
  {
    id: "template-trace",
    name: "Trace — AI Agent Observability",
    category: "TEMPLATE · @GOSSEYE/UI",
    href: "/trace/",
    previewImage: "/portfolio/images/websites/trace.webp",
    description:
      "Multi-step LLM trace & latency waterfall inspector built on @gosseye/ui: span filtering, J/K keyboard stepping, payload & retry diagnostics, token/cost telemetry, and run-to-run diffing.",
    componentsUsed: [
      "Navbar",
      "StatCard",
      "Tabs",
      "DataTable",
      "CodeBlock",
      "Badge",
      "Drawer",
      "CommandPalette",
      "ToastProvider"
    ],
    codeSnippet: `import { Navbar, StatCard, Tabs, CodeBlock, Drawer, CommandPalette } from "@gosseye/ui";
// Full interactive template source: src/apps/trace/TraceApp.tsx`
  }
];

export function TemplatesShowcase() {
  const [livePreviewId, setLivePreviewId] = useState<string | null>(null);

  return (
    <div className="templates-showcase">
      {TEMPLATES.map((tpl) => {
        const isLive = livePreviewId === tpl.id;
        return (
          <section
            key={tpl.id}
            id={tpl.id}
            className="docs-section"
            aria-labelledby={`${tpl.id}-title`}
          >
            <div className="docs-section-header">
              <h2 id={`${tpl.id}-title`} className="docs-h2">
                {tpl.name}
              </h2>
              <Badge tone="neutral" size="sm">
                {tpl.category}
              </Badge>
            </div>
            <p className="docs-section-desc">{tpl.description}</p>

            <div className="docs-preview-box" style={{ padding: 16 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 12
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {tpl.componentsUsed.map((comp) => (
                    <Badge key={comp} tone="neutral" size="sm">
                      {comp}
                    </Badge>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setLivePreviewId(isLive ? null : tpl.id)}
                  >
                    {isLive ? "Show Screenshot" : "Live Interactive Preview"}
                  </Button>
                  <a
                    className="gui-btn gui-btn--primary gui-btn--sm"
                    href={tpl.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open Full Screen ↗
                  </a>
                </div>
              </div>

              {isLive ? (
                <iframe
                  title={`${tpl.name} live preview`}
                  src={tpl.href}
                  style={{
                    width: "100%",
                    height: 540,
                    border: "1px solid var(--ui-border)",
                    borderRadius: "var(--ui-radius-sm)",
                    background: "var(--ui-bg)"
                  }}
                />
              ) : (
                <img
                  src={tpl.previewImage}
                  alt={`${tpl.name} preview`}
                  loading="lazy"
                  style={{
                    display: "block",
                    width: "100%",
                    height: "auto",
                    border: "1px solid var(--ui-border)",
                    borderRadius: "var(--ui-radius-sm)"
                  }}
                />
              )}
            </div>

            <div className="docs-code-wrap">
              <div className="docs-code-bar">
                <span>Composed From @gosseye/ui</span>
              </div>
              <pre className="docs-code">
                <code>{tpl.codeSnippet}</code>
              </pre>
            </div>
          </section>
        );
      })}
    </div>
  );
}
