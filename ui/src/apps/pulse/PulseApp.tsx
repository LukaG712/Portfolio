import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CommandPalette,
  DataTable,
  Dialog,
  Drawer,
  DropdownMenu,
  Field,
  Input,
  Navbar,
  SegmentedControl,
  Select,
  StatCard,
  Stepper,
  TagInput,
  Textarea,
  Timeline,
  ToastProvider,
  useToast,
  type DataTableColumn
} from "../../lib";
import "../apps.css";

type Stage = "Applied" | "Review" | "Interview" | "Offer";

interface Candidate extends Record<string, unknown> {
  id: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  stage: Stage;
  score: number;
  tags: string[];
  notes: string;
  appliedAt: string;
}

const STORAGE_KEY = "gosseye-pulse-candidates-v1";

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: "c1",
    name: "Luka Gosseye",
    initials: "LG",
    role: "Frontend Developer",
    location: "Lint, Antwerp",
    stage: "Interview",
    score: 96,
    tags: ["React", "TypeScript", "WAI-ARIA"],
    notes: "Built @gosseye/ui (38 accessible primitives + Vitest suite).",
    appliedAt: "2026-12-26"
  },
  {
    id: "c2",
    name: "Sofie Peeters",
    initials: "SP",
    role: "Product Designer",
    location: "Antwerp",
    stage: "Offer",
    score: 94,
    tags: ["Figma", "Design Systems", "Tokens"],
    notes: "Strong typography and component specification discipline.",
    appliedAt: "2026-12-24"
  },
  {
    id: "c3",
    name: "Bram Vermeulen",
    initials: "BV",
    role: "Backend Developer",
    location: "Ghent",
    stage: "Review",
    score: 88,
    tags: ["Node.js", "PostgreSQL", "API"],
    notes: "Clean API design and schema migration experience.",
    appliedAt: "2026-12-23"
  },
  {
    id: "c4",
    name: "Elena De Vries",
    initials: "ED",
    role: "Frontend Developer",
    location: "Brussels",
    stage: "Applied",
    score: 85,
    tags: ["Vue 3", "CSS", "Testing"],
    notes: "Good responsive layout portfolio.",
    appliedAt: "2026-12-22"
  },
  {
    id: "c5",
    name: "Jonas Maes",
    initials: "JM",
    role: "AI Engineer",
    location: "Leuven",
    stage: "Interview",
    score: 91,
    tags: ["Python", "Evals", "TypeScript"],
    notes: "Built agent evaluation harnesses.",
    appliedAt: "2026-12-21"
  }
];

const STAGES: Stage[] = ["Applied", "Review", "Interview", "Offer"];

function stageTone(stage: Stage) {
  if (stage === "Offer") return "success";
  if (stage === "Interview") return "accent";
  if (stage === "Review") return "warning";
  return "neutral";
}

function PulseInner() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("luka-bw-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Candidate[];
    } catch {
      // fallback
    }
    return INITIAL_CANDIDATES;
  });

  const [view, setView] = useState<"board" | "table">("board");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Frontend Developer");
  const [newLocation, setNewLocation] = useState("Antwerp");
  const [newNotes, setNewNotes] = useState("");

  const { toast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("luka-bw-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates));
    } catch {
      // ignore
    }
  }, [candidates]);

  const selected = useMemo(
    () => candidates.find((c) => c.id === selectedId) ?? null,
    [candidates, selectedId]
  );

  const moveStage = (id: string, stage: Stage) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, stage } : c)));
    toast({ title: "Stage updated", description: `Moved to ${stage}.`, tone: "success" });
  };

  const handleAddCandidate = () => {
    const clean = newName.trim();
    if (!clean) return;
    const initials = clean
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");

    const created: Candidate = {
      id: `c-${Date.now()}`,
      name: clean,
      initials: initials || "CA",
      role: newRole,
      location: newLocation.trim() || "Remote",
      stage: "Applied",
      score: 90,
      tags: ["React", "TypeScript"],
      notes: newNotes.trim() || "Added via Pulse pipeline.",
      appliedAt: "2026-12-26"
    };
    setCandidates((prev) => [created, ...prev]);
    setNewName("");
    setNewNotes("");
    setAddOpen(false);
    toast({ title: "Candidate added", description: `${clean} added to Applied.`, tone: "success" });
  };

  const columns: DataTableColumn<Candidate>[] = [
    {
      key: "name",
      header: "Candidate",
      sortable: true,
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar size="sm" alt={row.name} initials={row.initials} />
          <div>
            <div style={{ fontWeight: 600 }}>{row.name}</div>
            <div style={{ fontSize: 12, color: "var(--ui-ink-muted)" }}>{row.location}</div>
          </div>
        </div>
      )
    },
    { key: "role", header: "Role", sortable: true },
    {
      key: "stage",
      header: "Stage",
      sortable: true,
      render: (row) => <Badge tone={stageTone(row.stage)} dot>{row.stage}</Badge>
    },
    { key: "score", header: "Fit", sortable: true, render: (row) => `${row.score}%` },
    {
      key: "id",
      header: "Action",
      render: (row) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedId(row.id)}>
          Inspect
        </Button>
      )
    }
  ];

  const interviewCount = candidates.filter((c) => c.stage === "Interview").length;
  const offerCount = candidates.filter((c) => c.stage === "Offer").length;
  const avgScore = candidates.length
    ? Math.round(candidates.reduce((s, c) => s + c.score, 0) / candidates.length)
    : 0;

  return (
    <>
      <Navbar
        sticky
        variant="bar"
        brand="Pulse // Hiring"
        brandHref="/pulse/"
        statusText="Built on @gosseye/ui"
        activeId="pulse"
        items={[
          { id: "portfolio", label: "Portfolio", href: "/portfolio/" },
          { id: "ui", label: "UI Library", href: "/ui/" },
          { id: "pulse", label: "Pulse", href: "/pulse/" },
          { id: "events", label: "EventsGrid", href: "/events/" }
        ]}
        actions={
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Button size="sm" variant="secondary" onClick={() => setCmdOpen(true)}>
              ⌘K
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? "DARK" : "LIGHT"}
            </Button>
          </div>
        }
      />

      <main className="app-shell">
        {showBanner && (
          <Banner
            tone="neutral"
            message="Pulse is a live React + TypeScript hiring pipeline powered by @gosseye/ui (saved in localStorage)."
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setCandidates(INITIAL_CANDIDATES);
                  toast({ title: "Demo data reset", tone: "neutral" });
                }}
              >
                Reset Demo
              </Button>
            }
            onDismiss={() => setShowBanner(false)}
          />
        )}

        <div className="app-kpi-grid">
          <StatCard label="Active Candidates" value={String(candidates.length)} delta="Live" deltaTone="positive" points={[2, 3, 4, candidates.length]} />
          <StatCard label="Interviews" value={String(interviewCount)} delta="Antwerp" deltaTone="neutral" points={[1, 1, 2, interviewCount]} />
          <StatCard label="Offers" value={String(offerCount)} delta="Ready" deltaTone="positive" points={[0, 1, 1, offerCount]} />
          <StatCard label="Avg Fit Score" value={`${avgScore}%`} delta="Verified" deltaTone="positive" points={[82, 86, 89, avgScore]} />
        </div>

        <div className="app-toolbar">
          <SegmentedControl
            label="Pipeline view"
            value={view}
            onValueChange={(v) => setView(v as "board" | "table")}
            options={[
              { value: "board", label: "Pipeline Board" },
              { value: "table", label: "Data Table" }
            ]}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              + Add Candidate
            </Button>
          </div>
        </div>

        {view === "board" ? (
          <div className="app-board-grid">
            {STAGES.map((stage) => {
              const items = candidates.filter((c) => c.stage === stage);
              return (
                <section key={stage} className="app-board-col" aria-label={`${stage} stage`}>
                  <div className="app-board-col-head">
                    <span>{stage}</span>
                    <Badge size="sm" tone={stageTone(stage)}>
                      {items.length}
                    </Badge>
                  </div>

                  {items.map((c) => (
                    <Card key={c.id} elevated interactive>
                      <CardHeader>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <Avatar size="sm" alt={c.name} initials={c.initials} />
                            <div>
                              <CardTitle>{c.name}</CardTitle>
                              <CardDescription>{c.role}</CardDescription>
                            </div>
                          </div>
                          <Badge size="sm">{c.score}%</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {c.tags.map((t) => (
                            <Badge key={t} size="sm" tone="neutral">
                              {t}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button size="sm" variant="secondary" onClick={() => setSelectedId(c.id)}>
                          Inspect
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </section>
              );
            })}
          </div>
        ) : (
          <DataTable
            data={candidates}
            columns={columns}
            getRowKey={(r) => r.id}
            searchPlaceholder="Filter candidates by name, role, or location..."
          />
        )}
      </main>

      <Drawer
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        title={selected?.name ?? "Candidate"}
        description={selected ? `${selected.role} · ${selected.location}` : undefined}
        footer={
          selected && (
            <DropdownMenu
              trigger="Move Stage ▾"
              align="end"
              items={STAGES.map((st) => ({
                id: st,
                label: `Move to ${st}`,
                onSelect: () => moveStage(selected.id, st)
              }))}
            />
          )
        }
      >
        {selected && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <Stepper
              activeStep={STAGES.indexOf(selected.stage)}
              onStepClick={(idx) => moveStage(selected.id, STAGES[idx])}
              steps={STAGES.map((s) => ({ id: s, title: s }))}
            />

            <div>
              <strong style={{ display: "block", marginBottom: 8, fontSize: 12.5 }}>Skills</strong>
              <TagInput
                tags={selected.tags}
                onTagsChange={(nextTags) =>
                  setCandidates((prev) =>
                    prev.map((c) => (c.id === selected.id ? { ...c, tags: nextTags } : c))
                  )
                }
              />
            </div>

            <Timeline
              items={[
                { id: "t1", title: `Current stage: ${selected.stage}`, timestamp: "Today", description: selected.notes },
                { id: "t2", title: "Application received", timestamp: selected.appliedAt }
              ]}
            />
          </div>
        )}
      </Drawer>

      <Dialog
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Candidate"
        description="Creates a new candidate card in the Applied column."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCandidate}>Add to Pipeline</Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Full name" required>
            {(props) => (
              <Input
                {...props}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Marie Janssens"
              />
            )}
          </Field>
          <Field label="Role">
            {() => (
              <Select
                label="Role"
                value={newRole}
                onValueChange={setNewRole}
                options={[
                  { value: "Frontend Developer", label: "Frontend Developer" },
                  { value: "Product Designer", label: "Product Designer" },
                  { value: "Backend Developer", label: "Backend Developer" },
                  { value: "AI Engineer", label: "AI Engineer" }
                ]}
              />
            )}
          </Field>
          <Field label="Location">
            {(props) => (
              <Input
                {...props}
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
              />
            )}
          </Field>
          <Field label="Notes">
            {(props) => (
              <Textarea
                {...props}
                value={newNotes}
                maxLength={240}
                showCount
                onChange={(e) => setNewNotes(e.target.value)}
              />
            )}
          </Field>
        </div>
      </Dialog>

      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        enableShortcut
        items={[
          { id: "add", label: "Add Candidate", shortcut: "N", onSelect: () => setAddOpen(true) },
          { id: "board", label: "Switch to Board View", shortcut: "B", onSelect: () => setView("board") },
          { id: "table", label: "Switch to Table View", shortcut: "T", onSelect: () => setView("table") },
          { id: "ui", label: "Open @gosseye/ui Docs", onSelect: () => { window.location.href = "/ui/"; } }
        ]}
      />
    </>
  );
}

export function PulseApp() {
  return (
    <ToastProvider>
      <PulseInner />
    </ToastProvider>
  );
}
export default PulseApp;
