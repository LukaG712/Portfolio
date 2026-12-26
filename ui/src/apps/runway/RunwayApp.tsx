import { useEffect, useId, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CommandPalette,
  DataTable,
  Dialog,
  Field,
  Input,
  Kbd,
  Navbar,
  SegmentedControl,
  Slider,
  StatCard,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  ToastProvider,
  useToast,
  type CommandItem,
  type DataTableColumn
} from "../../lib";
import "../apps.css";

interface HirePlanItem {
  id: string;
  role: string;
  monthlyCost: number;
  startMonth: number;
}

interface ScenarioConfig {
  id: "seed" | "growth" | "alive" | "crunch";
  label: string;
  startingCash: number;
  startingMrr: number;
  mrrGrowthPct: number;
  churnPct: number;
  fixedOps: number;
  raiseEnabled: boolean;
  raiseAmount: number;
  raiseMonth: number;
  hires: HirePlanItem[];
}

interface MonthRow extends Record<string, unknown> {
  month: number;
  label: string;
  startingCash: number;
  mrr: number;
  payroll: number;
  fixedOps: number;
  raiseInflow: number;
  netFlow: number;
  endingCash: number;
  headcount: number;
}

const PRESETS: Record<ScenarioConfig["id"], ScenarioConfig> = {
  seed: {
    id: "seed",
    label: "Seed Base",
    startingCash: 420_000,
    startingMrr: 14_000,
    mrrGrowthPct: 12,
    churnPct: 2.5,
    fixedOps: 9_500,
    raiseEnabled: false,
    raiseAmount: 650_000,
    raiseMonth: 12,
    hires: [
      { id: "h1", role: "Founding Frontend Engineer", monthlyCost: 7_200, startMonth: 1 },
      { id: "h2", role: "Product Designer", monthlyCost: 6_400, startMonth: 4 },
      { id: "h3", role: "Growth & GTM Lead", monthlyCost: 5_800, startMonth: 8 }
    ]
  },
  growth: {
    id: "growth",
    label: "Series A Push",
    startingCash: 950_000,
    startingMrr: 34_000,
    mrrGrowthPct: 16,
    churnPct: 2,
    fixedOps: 18_000,
    raiseEnabled: true,
    raiseAmount: 1_500_000,
    raiseMonth: 14,
    hires: [
      { id: "h1", role: "Staff Fullstack Engineer", monthlyCost: 8_800, startMonth: 1 },
      { id: "h2", role: "AI Systems Engineer", monthlyCost: 8_500, startMonth: 2 },
      { id: "h3", role: "Enterprise AE", monthlyCost: 7_200, startMonth: 5 },
      { id: "h4", role: "Design Systems Lead", monthlyCost: 7_400, startMonth: 7 }
    ]
  },
  alive: {
    id: "alive",
    label: "Default Alive",
    startingCash: 280_000,
    startingMrr: 22_000,
    mrrGrowthPct: 9,
    churnPct: 1.5,
    fixedOps: 6_200,
    raiseEnabled: false,
    raiseAmount: 400_000,
    raiseMonth: 10,
    hires: [
      { id: "h1", role: "Founding Engineer", monthlyCost: 6_800, startMonth: 1 },
      { id: "h2", role: "Customer Engineer", monthlyCost: 5_400, startMonth: 6 }
    ]
  },
  crunch: {
    id: "crunch",
    label: "Crunch Mode",
    startingCash: 190_000,
    startingMrr: 11_000,
    mrrGrowthPct: 5,
    churnPct: 4,
    fixedOps: 8_000,
    raiseEnabled: false,
    raiseAmount: 350_000,
    raiseMonth: 9,
    hires: [
      { id: "h1", role: "Core Engineer", monthlyCost: 7_000, startMonth: 1 },
      { id: "h2", role: "Product Engineer", monthlyCost: 6_800, startMonth: 2 }
    ]
  }
};

function fmtCurrency(amount: number, compact = false): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (compact) {
    if (abs >= 1_000_000) return `${sign}€${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}€${(abs / 1_000).toFixed(1)}k`;
  }
  return `${sign}€${Math.round(abs).toLocaleString("en-US")}`;
}

function decodeHashConfig(): ScenarioConfig | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith("#r=")) return null;
    const raw = JSON.parse(atob(decodeURIComponent(hash.slice(3))));
    if (!raw || typeof raw.startingCash !== "number") return null;
    return {
      ...PRESETS.seed,
      ...raw,
      hires: Array.isArray(raw.hires) ? raw.hires : PRESETS.seed.hires
    };
  } catch {
    return null;
  }
}

function simulateRunway(cfg: ScenarioConfig): MonthRow[] {
  const rows: MonthRow[] = [];
  let cash = cfg.startingCash;
  let mrr = cfg.startingMrr;
  const netRate = (cfg.mrrGrowthPct - cfg.churnPct) / 100;

  for (let m = 1; m <= 24; m++) {
    const startingCash = cash;
    if (m > 1) {
      mrr = Math.max(0, mrr * (1 + netRate));
    }
    const activeHires = cfg.hires.filter((h) => h.startMonth <= m);
    const payroll = activeHires.reduce((sum, h) => sum + h.monthlyCost, 0);
    const raiseInflow = cfg.raiseEnabled && cfg.raiseMonth === m ? cfg.raiseAmount : 0;
    const netFlow = mrr - payroll - cfg.fixedOps + raiseInflow;
    cash = startingCash + netFlow;

    rows.push({
      month: m,
      label: `M${m}`,
      startingCash,
      mrr,
      payroll,
      fixedOps: cfg.fixedOps,
      raiseInflow,
      netFlow,
      endingCash: cash,
      headcount: activeHires.length
    });
  }
  return rows;
}

function RunwayInner() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("luka-bw-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [config, setConfig] = useState<ScenarioConfig>(() => decodeHashConfig() ?? PRESETS.seed);
  const [hoverIdx, setHoverIdx] = useState<number>(23);
  const [hireDialogOpen, setHireDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState("");
  const [newSalary, setNewSalary] = useState("6500");
  const [newStartMonth, setNewStartMonth] = useState("4");
  const [cmdOpen, setCmdOpen] = useState(false);
  const chartGradId = useId();
  const { toast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("luka-bw-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const rows = useMemo(() => simulateRunway(config), [config]);

  const summary = useMemo(() => {
    const zeroRow = rows.find((r) => r.endingCash <= 0);
    const breakEvenRow = rows.find((r) => r.mrr >= r.payroll + r.fixedOps);
    const m1 = rows[0];
    const m24 = rows[23];
    const m1NetBurn = m1.payroll + m1.fixedOps - m1.mrr;

    let runwayLabel = "Default Alive ∞";
    let runwayTone: "positive" | "negative" | "neutral" = "positive";
    if (zeroRow) {
      runwayLabel = `${zeroRow.month} mo`;
      runwayTone = zeroRow.month <= 9 ? "negative" : "neutral";
    } else if (!breakEvenRow && m24.netFlow < 0) {
      runwayLabel = "24+ mo";
      runwayTone = "neutral";
    }

    return {
      runwayLabel,
      runwayTone,
      m1NetBurn,
      m24Arr: m24.mrr * 12,
      breakEvenLabel: breakEvenRow ? `Month ${breakEvenRow.month}` : "Not in 24m",
      breakEvenTone: (breakEvenRow ? "positive" : "neutral") as "positive" | "neutral",
      cashPoints: rows.filter((_, i) => i % 2 === 0).map((r) => r.endingCash),
      mrrPoints: rows.filter((_, i) => i % 2 === 0).map((r) => r.mrr),
      burnPoints: rows.filter((_, i) => i % 2 === 0).map((r) => r.payroll + r.fixedOps - r.mrr)
    };
  }, [rows]);

  const activeRow = rows[Math.min(rows.length - 1, Math.max(0, hoverIdx))];

  // SVG Chart geometry
  const chart = useMemo(() => {
    const W = 720;
    const H = 250;
    const padL = 16;
    const padR = 16;
    const padT = 18;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allVals = rows.flatMap((r) => [r.endingCash, r.mrr, 0]);
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const span = maxVal - minVal || 1;

    const xOf = (idx: number) => padL + (idx / (rows.length - 1)) * plotW;
    const yOf = (val: number) => padT + plotH - ((val - minVal) / span) * plotH;

    const cashPts = rows.map((r, i) => ({ x: xOf(i), y: yOf(r.endingCash) }));
    const mrrPts = rows.map((r, i) => ({ x: xOf(i), y: yOf(r.mrr) }));

    const cashLine = cashPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const mrrLine = mrrPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const zeroY = yOf(0);
    const cashArea = `${padL},${zeroY.toFixed(1)} ${cashLine} ${xOf(rows.length - 1).toFixed(1)},${zeroY.toFixed(1)}`;

    return { W, H, padL, padR, padT, plotH, zeroY, cashPts, mrrPts, cashLine, mrrLine, cashArea, minVal, maxVal };
  }, [rows]);

  const applyPreset = (id: ScenarioConfig["id"]) => {
    setConfig(PRESETS[id]);
    toast({ title: `Loaded ${PRESETS[id].label}`, tone: "neutral" });
  };

  const handleAddHire = () => {
    const role = newRole.trim();
    const cost = Math.max(1000, Number(newSalary) || 6000);
    const startMonth = Math.min(24, Math.max(1, Number(newStartMonth) || 1));
    if (!role) return;

    setConfig((prev) => ({
      ...prev,
      hires: [...prev.hires, { id: `h_${Date.now()}`, role, monthlyCost: cost, startMonth }]
    }));
    setNewRole("");
    setHireDialogOpen(false);
    toast({ title: "Hire added to plan", description: `${role} from M${startMonth}`, tone: "success" });
  };

  const removeHire = (id: string) => {
    setConfig((prev) => ({ ...prev, hires: prev.hires.filter((h) => h.id !== id) }));
  };

  const handleShareUrl = async () => {
    try {
      const encoded = encodeURIComponent(btoa(JSON.stringify(config)));
      const url = `${window.location.origin}${window.location.pathname}#r=${encoded}`;
      window.history.replaceState(null, "", `#r=${encoded}`);
      await navigator.clipboard.writeText(url);
      toast({ title: "Scenario link copied", description: "Shareable URL saved to clipboard.", tone: "success" });
    } catch {
      toast({ title: "Scenario saved to URL hash", tone: "neutral" });
    }
  };

  const handleExportCsv = () => {
    const header = "Month,Starting Cash,MRR,Payroll,Fixed Ops,Raise Inflow,Net Flow,Ending Cash,Headcount";
    const lines = rows.map((r) =>
      [r.month, r.startingCash, r.mrr.toFixed(0), r.payroll, r.fixedOps, r.raiseInflow, r.netFlow.toFixed(0), r.endingCash.toFixed(0), r.headcount].join(",")
    );
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `runway-${config.id}-24m.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported 24-month CSV", tone: "success" });
  };

  const ledgerColumns: DataTableColumn<MonthRow>[] = [
    { key: "label", header: "Month", sortable: true, sortValue: (r) => r.month },
    { key: "endingCash", header: "Ending Cash", sortable: true, render: (r) => fmtCurrency(r.endingCash), sortValue: (r) => r.endingCash },
    { key: "mrr", header: "MRR", sortable: true, render: (r) => fmtCurrency(r.mrr), sortValue: (r) => r.mrr },
    {
      key: "netFlow",
      header: "Net Flow",
      sortable: true,
      render: (r) => (
        <Badge tone={r.netFlow >= 0 ? "success" : "danger"} size="sm">
          {r.netFlow >= 0 ? "+" : ""}
          {fmtCurrency(r.netFlow)}
        </Badge>
      ),
      sortValue: (r) => r.netFlow
    },
    { key: "payroll", header: "Payroll", sortable: true, render: (r) => fmtCurrency(r.payroll), sortValue: (r) => r.payroll },
    { key: "headcount", header: "Team", sortable: true, render: (r) => `${r.headcount} FTE`, sortValue: (r) => r.headcount }
  ];

  const commands: CommandItem[] = [
    { id: "preset-seed", label: "Load Seed Base scenario", group: "Scenarios", shortcut: "1", onSelect: () => applyPreset("seed") },
    { id: "preset-growth", label: "Load Series A Push scenario", group: "Scenarios", shortcut: "2", onSelect: () => applyPreset("growth") },
    { id: "preset-alive", label: "Load Default Alive scenario", group: "Scenarios", shortcut: "3", onSelect: () => applyPreset("alive") },
    { id: "preset-crunch", label: "Load Crunch Mode scenario", group: "Scenarios", shortcut: "4", onSelect: () => applyPreset("crunch") },
    { id: "add-hire", label: "Add planned hire...", group: "Actions", onSelect: () => setHireDialogOpen(true) },
    { id: "share", label: "Copy shareable scenario URL", group: "Export", onSelect: handleShareUrl },
    { id: "csv", label: "Export 24-month ledger CSV", group: "Export", onSelect: handleExportCsv },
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
        activeId="runway"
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
            <Badge tone="neutral" size="sm">RUNWAY // FOUNDER BURN SIMULATOR</Badge>
            <h1 className="app-title">Model cash zero, hiring velocity, and break-even in real time.</h1>
            <p className="app-subtitle">
              Interactive 24-month startup financial engine with live SVG scrubbing, hiring timeline, URL state sharing, and CSV export.
            </p>
          </div>
          <div className="app-header-actions">
            <Button variant="secondary" size="sm" onClick={handleShareUrl}>
              Share URL
            </Button>
            <Button variant="primary" size="sm" onClick={handleExportCsv}>
              Export CSV
            </Button>
          </div>
        </section>

        <section className="app-toolbar" aria-label="Scenario presets">
          <SegmentedControl
            label="Scenario preset"
            size="sm"
            value={config.id}
            onValueChange={(v) => applyPreset(v as ScenarioConfig["id"])}
            options={[
              { value: "seed", label: "Seed Base" },
              { value: "growth", label: "Series A Push" },
              { value: "alive", label: "Default Alive" },
              { value: "crunch", label: "Crunch Mode" }
            ]}
          />
          <Button size="sm" variant="secondary" onClick={() => setHireDialogOpen(true)}>
            + Add Hire
          </Button>
        </section>

        <section className="app-kpi-grid" aria-label="Financial summary">
          <StatCard
            label="Estimated Runway"
            value={summary.runwayLabel}
            delta={config.raiseEnabled ? `Includes ${fmtCurrency(config.raiseAmount, true)} in M${config.raiseMonth}` : "No new round"}
            deltaTone={summary.runwayTone}
            points={summary.cashPoints}
          />
          <StatCard
            label="Month 1 Net Burn"
            value={summary.m1NetBurn <= 0 ? `+${fmtCurrency(Math.abs(summary.m1NetBurn), true)}` : fmtCurrency(summary.m1NetBurn, true)}
            delta={summary.m1NetBurn <= 0 ? "Cash-flow positive" : "Monthly deficit"}
            deltaTone={summary.m1NetBurn <= 0 ? "positive" : "neutral"}
            points={summary.burnPoints}
          />
          <StatCard
            label="Month 24 ARR"
            value={fmtCurrency(summary.m24Arr, true)}
            delta={`${config.mrrGrowthPct}% growth · ${config.churnPct}% churn`}
            deltaTone="positive"
            points={summary.mrrPoints}
          />
          <StatCard
            label="Break-Even"
            value={summary.breakEvenLabel}
            delta={`${config.hires.length} planned hires`}
            deltaTone={summary.breakEvenTone}
          />
        </section>

        <Tabs defaultValue="model">
          <TabList label="Runway views">
            <Tab value="model">Interactive Model</Tab>
            <Tab value="ledger">24-Month Ledger ({rows.length})</Tab>
          </TabList>

          <TabPanel value="model">
            <div className="runway-split">
              <Card>
                <CardHeader>
                  <CardTitle>24-Month Cash &amp; MRR Trajectory</CardTitle>
                  <CardDescription>
                    Move your pointer across the chart to inspect any month. Solid line = Cash Balance, dashed line = MRR.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="runway-chart-wrap">
                    <svg
                      viewBox={`0 0 ${chart.W} ${chart.H}`}
                      className="runway-svg"
                      role="img"
                      aria-label="24-month cash balance and MRR projection chart"
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
                        const idx = Math.round(relX * (rows.length - 1));
                        setHoverIdx(Math.min(rows.length - 1, Math.max(0, idx)));
                      }}
                    >
                      <defs>
                        <linearGradient id={chartGradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--ui-ink)" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="var(--ui-ink)" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>

                      {chart.minVal < 0 && (
                        <line
                          x1={chart.padL}
                          y1={chart.zeroY}
                          x2={chart.W - chart.padR}
                          y2={chart.zeroY}
                          stroke="#ef4444"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                      )}

                      <polygon points={chart.cashArea} fill={`url(#${chartGradId})`} />
                      <polyline fill="none" stroke="var(--ui-ink)" strokeWidth="2.2" points={chart.cashLine} />
                      <polyline
                        fill="none"
                        stroke="var(--ui-accent-signal)"
                        strokeWidth="1.8"
                        strokeDasharray="5 4"
                        points={chart.mrrLine}
                      />

                      {chart.cashPts[hoverIdx] && (
                        <>
                          <line
                            x1={chart.cashPts[hoverIdx].x}
                            y1={chart.padT}
                            x2={chart.cashPts[hoverIdx].x}
                            y2={chart.H - 18}
                            stroke="var(--ui-border-strong)"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={chart.cashPts[hoverIdx].x}
                            cy={chart.cashPts[hoverIdx].y}
                            r="4.5"
                            fill="var(--ui-bg)"
                            stroke="var(--ui-ink)"
                            strokeWidth="2"
                          />
                          <circle
                            cx={chart.mrrPts[hoverIdx].x}
                            cy={chart.mrrPts[hoverIdx].y}
                            r="4"
                            fill="var(--ui-accent-signal)"
                          />
                        </>
                      )}

                      {[0, 5, 11, 17, 23].map((idx) => (
                        <text
                          key={idx}
                          x={chart.cashPts[idx].x}
                          y={chart.H - 4}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontFamily="var(--ui-font-mono)"
                          fill="var(--ui-ink-dim)"
                        >
                          M{idx + 1}
                        </text>
                      ))}
                    </svg>

                    <div className="runway-hud" aria-live="polite">
                      <div className="runway-hud-cell">
                        <span>Month</span>
                        <strong>{activeRow.label}</strong>
                      </div>
                      <div className="runway-hud-cell">
                        <span>Cash</span>
                        <strong>{fmtCurrency(activeRow.endingCash, true)}</strong>
                      </div>
                      <div className="runway-hud-cell">
                        <span>MRR</span>
                        <strong>{fmtCurrency(activeRow.mrr, true)}</strong>
                      </div>
                      <div className="runway-hud-cell">
                        <span>Net Flow</span>
                        <strong>
                          {activeRow.netFlow >= 0 ? "+" : ""}
                          {fmtCurrency(activeRow.netFlow, true)}
                        </strong>
                      </div>
                      <div className="runway-hud-cell">
                        <span>Team</span>
                        <strong>{activeRow.headcount} FTE</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                    <div className="app-toolbar">
                      <strong style={{ fontSize: 13 }}>Hiring Plan ({config.hires.length})</strong>
                      <Button size="sm" variant="ghost" onClick={() => setHireDialogOpen(true)}>
                        + Add role
                      </Button>
                    </div>
                    {config.hires.map((hire) => (
                      <div key={hire.id} className="runway-hire-row">
                        <div className="runway-hire-meta">
                          <strong>{hire.role}</strong>
                          <span>
                            {fmtCurrency(hire.monthlyCost)}/mo · Starts M{hire.startMonth}
                          </span>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => removeHire(hire.id)} aria-label={`Remove ${hire.role}`}>
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="runway-controls-stack">
                <Card>
                  <CardHeader>
                    <CardTitle>Capital &amp; Revenue Drivers</CardTitle>
                    <CardDescription>Adjust assumptions to stress-test cash survival.</CardDescription>
                  </CardHeader>
                  <CardContent style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <Slider
                      label="Starting Cash"
                      min={50_000}
                      max={2_000_000}
                      step={25_000}
                      value={config.startingCash}
                      formatValue={(v) => fmtCurrency(v, true)}
                      onValueChange={(v) => setConfig((p) => ({ ...p, startingCash: v }))}
                    />
                    <Slider
                      label="Starting MRR"
                      min={0}
                      max={100_000}
                      step={2_000}
                      value={config.startingMrr}
                      formatValue={(v) => fmtCurrency(v, true)}
                      onValueChange={(v) => setConfig((p) => ({ ...p, startingMrr: v }))}
                    />
                    <Slider
                      label="Monthly MRR Growth"
                      min={0}
                      max={30}
                      step={0.5}
                      value={config.mrrGrowthPct}
                      formatValue={(v) => `${v}%`}
                      onValueChange={(v) => setConfig((p) => ({ ...p, mrrGrowthPct: v }))}
                    />
                    <Slider
                      label="Monthly Churn"
                      min={0}
                      max={10}
                      step={0.5}
                      value={config.churnPct}
                      formatValue={(v) => `${v}%`}
                      onValueChange={(v) => setConfig((p) => ({ ...p, churnPct: v }))}
                    />
                    <Slider
                      label="Fixed Ops & Infra"
                      min={2_000}
                      max={50_000}
                      step={500}
                      value={config.fixedOps}
                      formatValue={(v) => `${fmtCurrency(v, true)}/mo`}
                      onValueChange={(v) => setConfig((p) => ({ ...p, fixedOps: v }))}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Bridge / Next Round</CardTitle>
                    <CardDescription>Toggle a capital injection mid-plan.</CardDescription>
                  </CardHeader>
                  <CardContent style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <Switch
                      label="Include planned funding round"
                      checked={config.raiseEnabled}
                      onCheckedChange={(checked) => setConfig((p) => ({ ...p, raiseEnabled: checked }))}
                    />
                    {config.raiseEnabled && (
                      <>
                        <Slider
                          label="Raise Amount"
                          min={100_000}
                          max={3_000_000}
                          step={50_000}
                          value={config.raiseAmount}
                          formatValue={(v) => fmtCurrency(v, true)}
                          onValueChange={(v) => setConfig((p) => ({ ...p, raiseAmount: v }))}
                        />
                        <Slider
                          label="Close Month"
                          min={2}
                          max={24}
                          step={1}
                          value={config.raiseMonth}
                          formatValue={(v) => `Month ${v}`}
                          onValueChange={(v) => setConfig((p) => ({ ...p, raiseMonth: v }))}
                        />
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabPanel>

          <TabPanel value="ledger">
            <DataTable
              caption="24-month startup financial projection"
              data={rows}
              columns={ledgerColumns}
              getRowKey={(r) => r.label}
              searchPlaceholder="Filter month..."
            />
          </TabPanel>
        </Tabs>
      </main>

      <Dialog
        open={hireDialogOpen}
        onOpenChange={setHireDialogOpen}
        title="Add Planned Hire"
        description="Adds fully-loaded monthly payroll starting in the selected month."
        footer={
          <>
            <Button variant="secondary" onClick={() => setHireDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddHire} disabled={!newRole.trim()}>
              Add to Plan
            </Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Role title" required>
            {(props) => (
              <Input
                {...props}
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="e.g. Senior TypeScript Engineer"
              />
            )}
          </Field>
          <Field label="Monthly loaded cost (EUR)">
            {(props) => (
              <Input
                {...props}
                type="number"
                value={newSalary}
                onChange={(e) => setNewSalary(e.target.value)}
              />
            )}
          </Field>
          <Field label="Start month (1–24)">
            {(props) => (
              <Input
                {...props}
                type="number"
                min={1}
                max={24}
                value={newStartMonth}
                onChange={(e) => setNewStartMonth(e.target.value)}
              />
            )}
          </Field>
        </div>
      </Dialog>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} items={commands} enableShortcut />
    </>
  );
}

export function RunwayApp() {
  return (
    <ToastProvider>
      <RunwayInner />
    </ToastProvider>
  );
}
