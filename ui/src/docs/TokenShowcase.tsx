const TOKENS = [
  { name: "--ui-bg", role: "Page background" },
  { name: "--ui-surface", role: "Card / container" },
  { name: "--ui-surface-elevated", role: "Modal / popover" },
  { name: "--ui-ink", role: "Primary text" },
  { name: "--ui-ink-muted", role: "Secondary text" },
  { name: "--ui-border-strong", role: "Control border" },
  { name: "--ui-accent", role: "Primary action" },
  { name: "--ui-accent-signal", role: "Focus / signal" },
  { name: "--ui-success", role: "Positive state" },
  { name: "--ui-danger", role: "Error / destructive" }
];

export function TokenShowcase() {
  return (
    <section id="tokens" className="docs-section" aria-labelledby="tokens-title">
      <div className="docs-section-header">
        <h2 id="tokens-title" className="docs-h2">
          Design Tokens
        </h2>
      </div>
      <p className="docs-section-desc">
        Semantic CSS custom properties shared with <code>gosseye.dev</code>. Toggle the
        theme in the top bar to verify contrast and token parity across dark and light modes.
      </p>

      <div className="docs-swatch-grid">
        {TOKENS.map((token) => (
          <div key={token.name} className="docs-swatch">
            <div
              className="docs-swatch-color"
              style={{ backgroundColor: `var(${token.name})` }}
            />
            <div className="docs-swatch-meta">
              <strong>{token.name}</strong>
              <span>{token.role}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
