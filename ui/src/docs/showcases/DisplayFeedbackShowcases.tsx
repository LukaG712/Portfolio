import { useState } from "react";
import {
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DataTable,
  Progress,
  Skeleton,
  StatCard,
  useToast,
  type DataTableColumn
} from "../../lib";
import { ComponentDoc } from "../ComponentDoc";

interface ComponentRow extends Record<string, unknown> {
  name: string;
  category: string;
  pattern: string;
  tests: number;
}

const TABLE_DATA: ComponentRow[] = [
  { name: "Navbar", category: "Navigation", pattern: "3 variants + aria-current", tests: 2 },
  { name: "HeroSpiral", category: "Hero", pattern: "Canvas 2D + reduced motion", tests: 2 },
  { name: "CommandPalette", category: "Overlay", pattern: "Combobox + focus restore", tests: 2 },
  { name: "Dialog & Drawer", category: "Overlay", pattern: "Focus trap + Escape", tests: 4 },
  { name: "SegmentedControl", category: "Input", pattern: "radiogroup + Arrows", tests: 2 },
  { name: "StatCard", category: "Display", pattern: "KPI + SVG sparkline", tests: 2 },
  { name: "DataTable", category: "Data", pattern: "aria-sort + live filter", tests: 3 }
];

const TABLE_COLUMNS: DataTableColumn<ComponentRow>[] = [
  { key: "name", header: "Component", sortable: true },
  { key: "category", header: "Category", sortable: true },
  { key: "pattern", header: "A11y Pattern" },
  {
    key: "tests",
    header: "Checks",
    sortable: true,
    render: (row) => <Badge size="sm">{row.tests} tests</Badge>
  }
];

export function DisplayFeedbackShowcases() {
  const [progress, setProgress] = useState(72);
  const [showAlert, setShowAlert] = useState(true);
  const { toast } = useToast();

  return (
    <>
      <ComponentDoc
        id="card"
        name="Card (3 Archetypes)"
        description="Composable surface container shown in three common product patterns: Default, Elevated Interactive, and Action Card."
        a11yNotes="Uses semantic heading levels via CardTitle and 1px architectural contrast borders."
        code={`<Card elevated interactive>
  <CardHeader>
    <CardTitle>Design System</CardTitle>
    <CardDescription>Zero runtime UI dependencies.</CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
</Card>`}
        propsTable={[
          { name: "elevated", type: "boolean", defaultValue: "false", description: "Elevated surface + shadow." },
          { name: "interactive", type: "boolean", defaultValue: "false", description: "Hover border and surface feedback." }
        ]}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Default Surface</CardTitle>
              <CardDescription>Flat 1px border</CardDescription>
            </CardHeader>
            <CardContent>Clean container for static specs and grouping.</CardContent>
          </Card>

          <Card elevated interactive>
            <CardHeader>
              <CardTitle>Interactive Card</CardTitle>
              <CardDescription>Elevated surface with hover border</CardDescription>
            </CardHeader>
            <CardContent>Ideal for clickable project or feature tiles.</CardContent>
          </Card>

          <Card elevated>
            <CardHeader>
              <CardTitle>Action Card</CardTitle>
              <CardDescription>With footer controls</CardDescription>
            </CardHeader>
            <CardContent>Ready to deploy to gosseye.dev/ui.</CardContent>
            <CardFooter>
              <Badge tone="success" size="sm" dot>Passing</Badge>
              <Button size="sm" variant="secondary">Inspect</Button>
            </CardFooter>
          </Card>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="statcard"
        name="StatCard"
        description="KPI metric tile with trend badge and optional inline SVG sparkline."
        a11yNotes="Sparkline SVG is marked aria-hidden='true' while label, value, and delta remain readable text."
        code={`<StatCard
  label="Components"
  value="26"
  delta="+16 today"
  deltaTone="positive"
  points={[4, 8, 10, 16, 26]}
/>`}
        propsTable={[
          { name: "label / value", type: "string", description: "Metric title and formatted figure." },
          { name: "delta / deltaTone", type: "string / tone", description: "Trend badge." },
          { name: "points", type: "number[]", description: "Optional sparkline series." }
        ]}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 14
          }}
        >
          <StatCard label="Components" value="26" delta="+16" deltaTone="positive" points={[4, 10, 16, 26]} />
          <StatCard label="Vitest Checks" value="21 / 21" delta="100%" deltaTone="positive" points={[8, 14, 21]} />
          <StatCard label="Build Time" value="0.7s" delta="Vite 6" deltaTone="neutral" points={[12, 9, 7, 7]} />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="badge"
        name="Badge & Avatar"
        description="Compact semantic status badges paired with Avatar and AvatarGroup initials/overflow stacking."
        a11yNotes="Status dots are aria-hidden='true'; Avatar exposes role='img' with alt and graceful initials fallback."
        code={`<AvatarGroup
  max={3}
  items={[
    { alt: "Luka Gosseye", initials: "LG" },
    { alt: "Design Lead", initials: "DL" },
    { alt: "Frontend Eng", initials: "FE" },
    { alt: "QA", initials: "QA" }
  ]}
/>`}
        propsTable={[
          { name: "tone", type: '"neutral" | "accent" | "success" | "warning" | "danger"', description: "Badge semantic color." },
          { name: "initials", type: "string", description: "Fallback initials when src is omitted or fails." },
          { name: "max", type: "number", defaultValue: "3", description: "Max avatars before +N badge." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="docs-preview-row">
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="success" dot>Passing</Badge>
            <Badge tone="warning" dot>In Review</Badge>
            <Badge tone="danger" dot>Blocked</Badge>
          </div>
          <div className="docs-preview-row">
            <Avatar size="sm" alt="Luka Gosseye" initials="LG" />
            <Avatar size="md" alt="Luka Gosseye" initials="LG" />
            <Avatar size="lg" alt="Luka Gosseye" initials="LG" />
            <AvatarGroup
              max={3}
              items={[
                { alt: "Luka", initials: "LG" },
                { alt: "Designer", initials: "DS" },
                { alt: "Backend", initials: "BE" },
                { alt: "QA", initials: "QA" },
                { alt: "PM", initials: "PM" }
              ]}
            />
          </div>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="alert"
        name="Alert (4 Tones)"
        description="Inline banner for info, success, warning, and danger callouts with optional dismiss action."
        a11yNotes="Uses role='alert' for warning/danger and role='status' for info/success."
        code={`<Alert tone="info" title="Public Source" description="View ui/ on GitHub." />`}
        propsTable={[
          { name: "tone", type: '"info" | "success" | "warning" | "danger"', defaultValue: '"info"', description: "Semantic callout style." },
          { name: "onDismiss", type: "() => void", description: "Optional dismiss handler." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {showAlert && (
            <Alert
              tone="info"
              title="Info (Dismissible)"
              description="Click the × button to test dismissal."
              onDismiss={() => setShowAlert(false)}
            />
          )}
          <Alert tone="success" title="Success" description="All 21 Vitest assertions passed." />
          <Alert tone="warning" title="Warning" description="Preview deployment pending check." />
          <Alert tone="danger" title="Error" description="Missing required environment token." />
          {!showAlert && (
            <Button size="sm" variant="ghost" style={{ alignSelf: "flex-start" }} onClick={() => setShowAlert(true)}>
              Reset Info Alert
            </Button>
          )}
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="progress"
        name="Progress & Skeleton"
        description="Determinate and indeterminate progress bars paired with shimmer loading skeletons."
        a11yNotes="Progress uses role='progressbar' with aria-valuemin, aria-valuemax, and aria-valuenow; Skeleton is aria-hidden='true'."
        code={`<Progress value={72} label="Bundle optimization" />
<Skeleton width="60%" height={14} />`}
        propsTable={[
          { name: "value / max", type: "number", description: "Current progress value and maximum." },
          { name: "indeterminate", type: "boolean", defaultValue: "false", description: "Continuous loading animation." }
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 420 }}>
          <Progress value={progress} label="Accessibility coverage" />
          <Progress indeterminate label="Deploying to edge..." />
          <div className="docs-preview-row">
            <Button size="sm" variant="secondary" onClick={() => setProgress((p) => Math.max(0, p - 15))}>
              -15%
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setProgress((p) => Math.min(100, p + 15))}>
              +15%
            </Button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Skeleton width={38} height={38} circle />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              <Skeleton width="55%" height={12} />
              <Skeleton width="85%" height={10} />
            </div>
          </div>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="toast"
        name="Toast"
        description="Context-driven notification queue with auto-dismiss and pause-on-hover."
        a11yNotes="Renders inside a dedicated aria-live='polite' region with individual dismiss buttons."
        code={`const { toast } = useToast();
toast({ title: "Saved", description: "Tokens synced.", tone: "success" });`}
        propsTable={[
          { name: "title", type: "string", description: "Primary heading." },
          { name: "tone", type: '"neutral" | "success" | "danger"', defaultValue: '"neutral"', description: "Semantic accent." }
        ]}
      >
        <div className="docs-preview-row">
          <Button
            variant="secondary"
            onClick={() => toast({ title: "Tokens synced", description: "Dark/Light palette updated.", tone: "neutral" })}
          >
            Neutral Toast
          </Button>
          <Button
            variant="secondary"
            onClick={() => toast({ title: "Build passed", description: "0 TypeScript errors.", tone: "success" })}
          >
            Success Toast
          </Button>
          <Button
            variant="danger"
            onClick={() => toast({ title: "Validation failed", description: "Check required fields.", tone: "danger" })}
          >
            Danger Toast
          </Button>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="datatable"
        name="DataTable"
        description="Generic typed table with sortable columns, live search filtering, and empty states."
        a11yNotes="Uses semantic <table>, <th scope='col'>, and dynamic aria-sort attributes."
        code={`<DataTable data={rows} getRowKey={(r) => r.name} columns={columns} />`}
        propsTable={[
          { name: "data", type: "T[]", description: "Generic array of row objects." },
          { name: "columns", type: "DataTableColumn<T>[]", description: "Column definitions." },
          { name: "searchable", type: "boolean", defaultValue: "true", description: "Enables live filter input." }
        ]}
      >
        <DataTable
          data={TABLE_DATA}
          columns={TABLE_COLUMNS}
          getRowKey={(row) => row.name}
          caption="gosseye/ui component matrix"
          searchPlaceholder="Filter components..."
        />
      </ComponentDoc>
    </>
  );
}
