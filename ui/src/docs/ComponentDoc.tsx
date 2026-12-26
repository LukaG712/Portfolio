import { useState, type ReactNode } from "react";
import { Badge, Button } from "../lib";

export interface PropRow {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface ComponentDocProps {
  id: string;
  name: string;
  status?: string;
  description: string;
  code: string;
  a11yNotes: string;
  propsTable: PropRow[];
  children: ReactNode;
}

export function ComponentDoc({
  id,
  name,
  status = "WAI-ARIA",
  description,
  code,
  a11yNotes,
  propsTable,
  children
}: ComponentDocProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section id={id} className="docs-section" aria-labelledby={`${id}-title`}>
      <div className="docs-section-header">
        <h2 id={`${id}-title`} className="docs-h2">
          {name}
        </h2>
        <Badge tone="neutral" size="sm" dot>
          {status}
        </Badge>
      </div>
      <p className="docs-section-desc">{description}</p>

      <div className="docs-preview-box">{children}</div>

      <div className="docs-code-wrap">
        <div className="docs-code-bar">
          <span>TSX Example</span>
          <Button variant="ghost" size="sm" onClick={handleCopy}>
            {copied ? "Copied ✓" : "Copy"}
          </Button>
        </div>
        <pre className="docs-code">
          <code>{code}</code>
        </pre>
      </div>

      <div className="docs-meta-grid">
        <div className="docs-a11y-box">
          <strong>Accessibility &amp; Keyboard</strong>
          <span>{a11yNotes}</span>
        </div>

        <div className="gui-table-scroll">
          <table className="docs-props-table">
            <thead>
              <tr>
                <th>Prop</th>
                <th>Type</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {propsTable.map((row) => (
                <tr key={row.name}>
                  <td>
                    <code>{row.name}</code>
                  </td>
                  <td>
                    <code>{row.type}</code>
                  </td>
                  <td>
                    <code>{row.defaultValue ?? "—"}</code>
                  </td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
