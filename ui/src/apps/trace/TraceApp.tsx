import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CodeBlock,
  CommandPalette,
  Input,
  Kbd,
  Navbar,
  SegmentedControl,
  Select,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  ToastProvider,
  useToast,
  type CommandItem
} from "../../lib";
import "../apps.css";

type SpanKind = "llm" | "tool" | "retrieval" | "guardrail";

interface TraceSpan {
  id: string;
  name: string;
  kind: SpanKind;
  depth: number;
  startMs: number;
  durationMs: number;
  status: "ok" | "error";
  model?: string;
  promptTokens?: number;
  completionTokens?: number;
  costUsd: number;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
}

interface AgentTrace {
  id: string;
  label: string;
  workflow: string;
  environment: "production" | "staging";
  totalDurationMs: number;
  spans: TraceSpan[];
}

const TRACES: AgentTrace[] = [
  {
    id: "run_94f2",
    label: "run_94f2 · Support Triage Agent",
    workflow: "support-triage-v4",
    environment: "production",
    totalDurationMs: 1420,
    spans: [
      {
        id: "s1",
        name: "pii.redact_input",
        kind: "guardrail",
        depth: 0,
        startMs: 0,
        durationMs: 42,
        status: "ok",
        costUsd: 0,
        input: { ticketId: "T-8841", channel: "email", chars: 614 },
        output: { redacted: true, entitiesMasked: ["iban", "phone"] }
      },
      {
        id: "s2",
        name: "vector.search_kb",
        kind: "retrieval",
        depth: 0,
        startMs: 46,
        durationMs: 168,
        status: "ok",
        costUsd: 0.0002,
        input: { index: "helpcenter-nl-en", topK: 5, minScore: 0.78 },
        output: { hits: 4, topScore: 0.91, docIds: ["kb-204", "kb-118", "kb-049"] }
      },
      {
        id: "s3",
        name: "llm.classify_intent",
        kind: "llm",
        depth: 0,
        startMs: 218,
        durationMs: 410,
        status: "ok",
        model: "claude-3-5-haiku",
        promptTokens: 890,
        completionTokens: 96,
        costUsd: 0.0011,
        input: { temperature: 0, schema: "TriageIntent" },
        output: { intent: "billing_vat_invoice", priority: "high", confidence: 0.96 }
      },
      {
        id: "s4",
        name: "tool.stripe_lookup_invoice",
        kind: "tool",
        depth: 1,
        startMs: 632,
        durationMs: 245,
        status: "ok",
        costUsd: 0,
        input: { customerId: "cus_Q9x2L", limit: 3 },
        output: { latestInvoice: "in_1Qx92", status: "paid", amountEur: 290 }
      },
      {
        id: "s5",
        name: "llm.draft_reply",
        kind: "llm",
        depth: 0,
        startMs: 884,
        durationMs: 502,
        status: "ok",
        model: "claude-3-7-sonnet",
        promptTokens: 1520,
        completionTokens: 214,
        costUsd: 0.0078,
        input: { tone: "concise-helpful", locale: "nl-BE" },
        output: { readyToSend: true, draftTokens: 214 }
      },
      {
        id: "s6",
        name: "policy.tone_check",
        kind: "guardrail",
        depth: 0,
        startMs: 1390,
        durationMs: 30,
        status: "ok",
        costUsd: 0,
        input: { policy: "no-unverified-refund-promises" },
        output: { passed: true, score: 0.99 }
      }
    ]
  },
  {
    id: "run_77a9",
    label: "run_77a9 · PR Security Reviewer (Retry)",
    workflow: "pr-security-audit",
    environment: "production",
    totalDurationMs: 2380,
    spans: [
      {
        id: "s1",
        name: "tool.git_fetch_diff",
        kind: "tool",
        depth: 0,
        startMs: 0,
        durationMs: 195,
        status: "ok",
        costUsd: 0,
        input: { repo: "LukaG712/Portfolio", pr: 42 },
        output: { filesChanged: 7, additions: 312, deletions: 84 }
      },
      {
        id: "s2",
        name: "tool.semgrep_scan",
        kind: "tool",
        depth: 0,
        startMs: 200,
        durationMs: 480,
        status: "error",
        costUsd: 0,
        input: { ruleset: "p/typescript-react", timeoutMs: 450 },
        output: { error: "ETIMEDOUT", message: "Sandbox worker exceeded 450ms budget; retrying on warm pool" }
      },
      {
        id: "s3",
        name: "tool.semgrep_scan (retry #1)",
        kind: "tool",
        depth: 1,
        startMs: 695,
        durationMs: 320,
        status: "ok",
        costUsd: 0,
        input: { ruleset: "p/typescript-react", workerPool: "warm-eu" },
        output: { findings: 1, severity: "medium", rule: "dangerouslySetInnerHTML" }
      },
      {
        id: "s4",
        name: "retrieval.cwe_context",
        kind: "retrieval",
        depth: 0,
        startMs: 1020,
        durationMs: 140,
        status: "ok",
        costUsd: 0.0001,
        input: { cwe: "CWE-79" },
        output: { docsLoaded: 2 }
      },
      {
        id: "s5",
        name: "llm.synthesize_review",
        kind: "llm",
        depth: 0,
        startMs: 1165,
        durationMs: 1160,
        status: "ok",
        model: "claude-3-7-sonnet",
        promptTokens: 3240,
        completionTokens: 480,
        costUsd: 0.0169,
        input: { format: "github-review-comments" },
        output: { commentsPosted: 2, verdict: "request_changes" }
      },
      {
        id: "s6",
        name: "guardrail.no_secrets_leak",
        kind: "guardrail",
        depth: 0,
        startMs: 2330,
        durationMs: 50,
        status: "ok",
        costUsd: 0,
        input: { scanRegexes: 18 },
        output: { passed: true }
      }
    ]
  },
  {
    id: "run_81c0",
    label: "run_81c0 · Invoice PDF Extractor",
    workflow: "ap-invoice-parser",
    environment: "staging",
    totalDurationMs: 1890,
    spans: [
      {
        id: "s1",
        name: "tool.ocr_layout_blocks",
        kind: "tool",
        depth: 0,
        startMs: 0,
        durationMs: 540,
        status: "ok",
        costUsd: 0.002,
        input: { pages: 3, dpi: 200 },
        output: { tables: 2, textBlocks: 41 }
      },
      {
        id: "s2",
        name: "llm.extract_line_items",
        kind: "llm",
        depth: 0,
        startMs: 548,
        durationMs: 990,
        status: "ok",
        model: "gpt-4.1-mini",
        promptTokens: 2110,
        completionTokens: 365,
        costUsd: 0.0014,
        input: { strictSchema: "BelgianVatInvoiceV2" },
        output: { lineItems: 6, totalInclVat: 1452.0 }
      },
      {
        id: "s3",
        name: "tool.vat_checksum_verify",
        kind: "tool",
        depth: 1,
        startMs: 1545,
        durationMs: 290,
        status: "ok",
        costUsd: 0,
        input: { vatNumber: "BE0123456789" },
        output: { validVies: true, arithmeticMatch: true }
      },
      {
        id: "s4",
        name: "guardrail.amount_sanity",
        kind: "guardrail",
        depth: 0,
        startMs: 1840,
        durationMs: 50,
        status: "ok",
        costUsd: 0,
        input: { maxAutoApproveEur: 2500 },
        output: { autoApprove: true }
      }
    ]
  },
  {
    id: "run_62d4",
    label: "run_62d4 · Cached Docs Answer",
    workflow: "docs-rag-fastpath",
    environment: "production",
    totalDurationMs: 610,
    spans: [
      {
        id: "s1",
        name: "retrieval.semantic_cache",
        kind: "retrieval",
        depth: 0,
        startMs: 0,
        durationMs: 38,
        status: "ok",
        costUsd: 0,
        input: { similarityThreshold: 0.94 },
        output: { cacheHit: false, nearestScore: 0.87 }
      },
      {
        id: "s2",
        name: "retrieval.hybrid_bm25_vec",
        kind: "retrieval",
        depth: 0,
        startMs: 42,
        durationMs: 112,
        status: "ok",
        costUsd: 0.0001,
        input: { query: "how to configure resend dns on vercel" },
        output: { chunks: 3 }
      },
      {
        id: "s3",
        name: "llm.answer_concise",
        kind: "llm",
        depth: 0,
        startMs: 158,
        durationMs: 424,
        status: "ok",
        model: "claude-3-5-haiku",
        promptTokens: 780,
        completionTokens: 148,
        costUsd: 0.0012,
        input: { citeSources: true },
        output: { citations: 2, chars: 590 }
      },
      {
        id: "s4",
        name: "guardrail.citation_verify",
        kind: "guardrail",
        depth: 0,
        startMs: 585,
        durationMs: 25,
        status: "ok",
        costUsd: 0,
        input: { requireGroundedUrls: true },
        output: { grounded: true }
      }
    ]
  }
];

function summarizeTrace(trace: AgentTrace) {
  const totalTokens = trace.spans.reduce((s, sp) => s + (sp.promptTokens || 0) + (sp.completionTokens || 0), 0);
  const totalCost = trace.spans.reduce((s, sp) => s + sp.costUsd, 0);
  const errorCount = trace.spans.filter((sp) => sp.status === "error").length;
  return { totalTokens, totalCost, errorCount };
}

function TraceInner() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("luka-bw-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [traceId, setTraceId] = useState(TRACES[0].id);
  const [compareId, setCompareId] = useState(TRACES[1].id);
  const [kindFilter, setKindFilter] = useState<"all" | SpanKind>("all");
  const [search, setSearch] = useState("");
  const [selectedSpanId, setSelectedSpanId] = useState(TRACES[0].spans[0].id);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("luka-bw-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const activeTrace = useMemo(() => TRACES.find((t) => t.id === traceId) ?? TRACES[0], [traceId]);
  const compareTrace = useMemo(() => TRACES.find((t) => t.id === compareId) ?? TRACES[1], [compareId]);

  const visibleSpans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeTrace.spans.filter((sp) => {
      if (kindFilter !== "all" && sp.kind !== kindFilter) return false;
      if (q && !sp.name.toLowerCase().includes(q) && !(sp.model || "").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeTrace, kindFilter, search]);

  const selectedSpan = useMemo(
    () => visibleSpans.find((s) => s.id === selectedSpanId) ?? visibleSpans[0] ?? activeTrace.spans[0],
    [visibleSpans, selectedSpanId, activeTrace]
  );

  useEffect(() => {
    setSelectedSpanId(activeTrace.spans[0].id);
  }, [activeTrace]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      if (e.key !== "j" && e.key !== "k" && e.key !== "J" && e.key !== "K") return;
      if (!visibleSpans.length) return;
      const idx = visibleSpans.findIndex((s) => s.id === selectedSpan?.id);
      const nextIdx =
        e.key.toLowerCase() === "j"
          ? Math.min(visibleSpans.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      setSelectedSpanId(visibleSpans[nextIdx].id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visibleSpans, selectedSpan]);

  const metrics = useMemo(() => summarizeTrace(activeTrace), [activeTrace]);
  const compareMetrics = useMemo(() => summarizeTrace(compareTrace), [compareTrace]);

  const handleExportTrace = () => {
    const blob = new Blob([JSON.stringify(activeTrace, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTrace.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: `Exported ${activeTrace.id}.json`, tone: "success" });
  };

  const commands: CommandItem[] = [
    ...TRACES.map((t) => ({
      id: `load-${t.id}`,
      label: `Inspect ${t.label}`,
      group: "Traces",
      onSelect: () => setTraceId(t.id)
    })),
    { id: "export", label: "Download active trace JSON", group: "Actions", onSelect: handleExportTrace },
    { id: "theme", label: `Switch to ${theme === "dark" ? "Light" : "Dark"} mode`, group: "Preferences", onSelect: () => setTheme((t) => (t === "dark" ? "light" : "dark")) }
  ];

  return (
    <>
      <Navbar
        sticky
        brand="Luka Gosseye"
        brandHref="/"
        brandAvatarSrc="/portfolio/images/luka-profile.webp"
        brandAvatarAlt="Luka Gosseye"
        activeId="trace"
        items={[
          { id: "portfolio", label: "Portfolio", href: "/portfolio/" },
          { id: "ui", label: "UI Library", href: "/ui/" },
          { id: "runway", label: "Runway", href: "/runway/" },
          { id: "trace", label: "Trace", href: "/trace/" }
        ]}
        actions={
          <>
            <button
              type="button"
              className="gui-navbar-tele-btn"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command palette"
            >
              <Kbd>⌘K</Kbd>
            </button>
            <button
              type="button"
              className="gui-navbar-tele-btn"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="Toggle color theme"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" />
                <path d="M8 2.5v11A5.5 5.5 0 0 0 8 2.5Z" fill="currentColor" />
              </svg>
              <span>{theme === "dark" ? "DARK" : "LIGHT"}</span>
            </button>
          </>
        }
      />

      <main className="app-shell">
        <section className="app-header-bar">
          <div className="app-header-copy">
            <Badge tone="neutral" size="sm">TRACE // AI AGENT OBSERVABILITY</Badge>
            <h1 className="app-title">Inspect multi-step LLM runs, tool retries, and token latency.</h1>
            <p className="app-subtitle">
              Keyboard-driven span waterfall (<Kbd>J</Kbd> / <Kbd>K</Kbd> to step), payload inspection, and run-to-run delta comparison.
            </p>
          </div>
          <div className="app-header-actions">
            <div style={{ minWidth: 250 }}>
              <Select
                label="Trace Run"
                value={traceId}
                onValueChange={setTraceId}
                options={TRACES.map((t) => ({ value: t.id, label: t.label }))}
              />
            </div>
            <Button variant="primary" size="sm" onClick={handleExportTrace}>
              Export JSON
            </Button>
          </div>
        </section>

        <section className="app-kpi-grid" aria-label="Trace telemetry">
          <StatCard
            label="Total Latency"
            value={`${activeTrace.totalDurationMs} ms`}
            delta={`${activeTrace.spans.length} spans · ${activeTrace.environment}`}
            deltaTone={activeTrace.totalDurationMs < 1000 ? "positive" : "neutral"}
            points={activeTrace.spans.map((s) => s.durationMs)}
          />
          <StatCard
            label="Total Tokens"
            value={metrics.totalTokens.toLocaleString("en-US")}
            delta="Prompt + Completion"
            deltaTone="neutral"
            points={activeTrace.spans.map((s) => (s.promptTokens || 0) + (s.completionTokens || 0))}
          />
          <StatCard
            label="Estimated Cost"
            value={`$${metrics.totalCost.toFixed(4)}`}
            delta={activeTrace.workflow}
            deltaTone="neutral"
          />
          <StatCard
            label="Span Health"
            value={metrics.errorCount === 0 ? "100% OK" : `${metrics.errorCount} Recovered`}
            delta={metrics.errorCount === 0 ? "Zero retries" : "Auto-retried span"}
            deltaTone={metrics.errorCount === 0 ? "positive" : "negative"}
          />
        </section>

        <Tabs defaultValue="waterfall">
          <TabList label="Trace views">
            <Tab value="waterfall">Latency Waterfall</Tab>
            <Tab value="compare">Compare Runs</Tab>
            <Tab value="raw">Raw JSON</Tab>
          </TabList>

          <TabPanel value="waterfall">
            <div className="app-toolbar" style={{ marginBottom: 14 }}>
              <SegmentedControl
                label="Span kind filter"
                size="sm"
                value={kindFilter}
                onValueChange={(v) => setKindFilter(v as "all" | SpanKind)}
                options={[
                  { value: "all", label: "All" },
                  { value: "llm", label: "LLM" },
                  { value: "tool", label: "Tool" },
                  { value: "retrieval", label: "Retrieval" },
                  { value: "guardrail", label: "Guardrail" }
                ]}
              />
              <div style={{ width: 240, maxWidth: "100%" }}>
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter spans or model..."
                  aria-label="Filter spans"
                />
              </div>
            </div>

            <div className="trace-split">
              <div className="trace-waterfall" role="region" aria-label="Span latency waterfall">
                <div className="trace-ruler">
                  <span>Span</span>
                  <div className="trace-ruler-ticks" aria-hidden="true">
                    <span>0ms</span>
                    <span>{Math.round(activeTrace.totalDurationMs * 0.25)}ms</span>
                    <span>{Math.round(activeTrace.totalDurationMs * 0.5)}ms</span>
                    <span>{Math.round(activeTrace.totalDurationMs * 0.75)}ms</span>
                    <span>{activeTrace.totalDurationMs}ms</span>
                  </div>
                  <span style={{ textAlign: "right" }}>Dur</span>
                </div>

                {visibleSpans.map((sp) => {
                  const leftPct = (sp.startMs / Math.max(1, activeTrace.totalDurationMs)) * 100;
                  const widthPct = Math.max(1.5, (sp.durationMs / Math.max(1, activeTrace.totalDurationMs)) * 100);
                  const barCls = sp.status === "error" ? "trace-bar--error" : `trace-bar--${sp.kind}`;
                  const isSelected = selectedSpan?.id === sp.id;

                  return (
                    <button
                      key={sp.id}
                      type="button"
                      className={`trace-row ${isSelected ? "is-selected" : ""}`}
                      onClick={() => setSelectedSpanId(sp.id)}
                      aria-pressed={isSelected}
                    >
                      <div className="trace-row-name" style={{ paddingLeft: sp.depth * 14 }}>
                        <Badge tone={sp.status === "error" ? "danger" : "neutral"} size="sm">
                          {sp.kind}
                        </Badge>
                        <span className="trace-row-title">{sp.name}</span>
                      </div>

                      <div className="trace-bar-track" aria-hidden="true">
                        <div
                          className={`trace-bar ${barCls}`}
                          style={{ left: `${leftPct.toFixed(2)}%`, width: `${widthPct.toFixed(2)}%` }}
                        />
                      </div>

                      <span className="trace-row-dur">{sp.durationMs}ms</span>
                    </button>
                  );
                })}
              </div>

              {selectedSpan && (
                <Card className="trace-inspector">
                  <CardHeader>
                    <div className="app-toolbar">
                      <CardTitle>{selectedSpan.name}</CardTitle>
                      <Badge tone={selectedSpan.status === "error" ? "danger" : "success"} size="sm" dot>
                        {selectedSpan.status.toUpperCase()}
                      </Badge>
                    </div>
                    <CardDescription>
                      Offset +{selectedSpan.startMs}ms · Duration {selectedSpan.durationMs}ms
                      {selectedSpan.model ? ` · ${selectedSpan.model}` : ""}
                    </CardDescription>
                  </CardHeader>
                  <CardContent style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="trace-meta-grid">
                      <div className="trace-meta-cell">
                        <span>Kind</span>
                        <strong>{selectedSpan.kind.toUpperCase()}</strong>
                      </div>
                      <div className="trace-meta-cell">
                        <span>Cost</span>
                        <strong>${selectedSpan.costUsd.toFixed(4)}</strong>
                      </div>
                      <div className="trace-meta-cell">
                        <span>Prompt Tokens</span>
                        <strong>{selectedSpan.promptTokens ?? 0}</strong>
                      </div>
                      <div className="trace-meta-cell">
                        <span>Completion Tokens</span>
                        <strong>{selectedSpan.completionTokens ?? 0}</strong>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Input Payload</div>
                      <CodeBlock language="json" code={JSON.stringify(selectedSpan.input, null, 2)} />
                    </div>

                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Output Payload</div>
                      <CodeBlock language="json" code={JSON.stringify(selectedSpan.output, null, 2)} />
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabPanel>

          <TabPanel value="compare">
            <div className="app-toolbar" style={{ marginBottom: 16 }}>
              <div style={{ minWidth: 250 }}>
                <Select
                  label="Baseline (Run A)"
                  value={traceId}
                  onValueChange={setTraceId}
                  options={TRACES.map((t) => ({ value: t.id, label: t.label }))}
                />
              </div>
              <div style={{ minWidth: 250 }}>
                <Select
                  label="Candidate (Run B)"
                  value={compareId}
                  onValueChange={setCompareId}
                  options={TRACES.map((t) => ({ value: t.id, label: t.label }))}
                />
              </div>
            </div>

            <div className="trace-compare-grid">
              <StatCard
                label="Latency Delta (B vs A)"
                value={`${compareTrace.totalDurationMs - activeTrace.totalDurationMs > 0 ? "+" : ""}${compareTrace.totalDurationMs - activeTrace.totalDurationMs} ms`}
                delta={`${activeTrace.totalDurationMs}ms → ${compareTrace.totalDurationMs}ms`}
                deltaTone={compareTrace.totalDurationMs <= activeTrace.totalDurationMs ? "positive" : "negative"}
              />
              <StatCard
                label="Token Delta (B vs A)"
                value={`${compareMetrics.totalTokens - metrics.totalTokens > 0 ? "+" : ""}${compareMetrics.totalTokens - metrics.totalTokens}`}
                delta={`${metrics.totalTokens} → ${compareMetrics.totalTokens} tokens`}
                deltaTone={compareMetrics.totalTokens <= metrics.totalTokens ? "positive" : "neutral"}
              />
              <StatCard
                label="Cost Delta (B vs A)"
                value={`${compareMetrics.totalCost - metrics.totalCost > 0 ? "+" : ""}$${(compareMetrics.totalCost - metrics.totalCost).toFixed(4)}`}
                delta={`$${metrics.totalCost.toFixed(4)} → $${compareMetrics.totalCost.toFixed(4)}`}
                deltaTone={compareMetrics.totalCost <= metrics.totalCost ? "positive" : "negative"}
              />
            </div>
          </TabPanel>

          <TabPanel value="raw">
            <CodeBlock language="json" code={JSON.stringify(activeTrace, null, 2)} />
          </TabPanel>
        </Tabs>
      </main>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} items={commands} enableShortcut />
    </>
  );
}

export function TraceApp() {
  return (
    <ToastProvider>
      <TraceInner />
    </ToastProvider>
  );
}
