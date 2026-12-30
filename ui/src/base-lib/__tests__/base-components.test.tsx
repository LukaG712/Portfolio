import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../../App";
import { BaseAgentWorkbench } from "../../docs/BaseAgentWorkbench";
import {
  Accordion,
  Alert,
  AlertDialog,
  ApprovalGate,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChatMessage,
  Checkbox,
  CitationPill,
  CodeBlock,
  CodeDiff,
  Collapsible,
  Combobox,
  CommandPalette,
  ContextMenu,
  CopyButton,
  DataTable,
  DatePicker,
  Dialog,
  Divider,
  Dock,
  Drawer,
  EmptyState,
  ExpandableRow,
  Field,
  Fieldset,
  FileDropzone,
  Form,
  HairlineCard,
  HeroSpiral,
  HoldButton,
  KbdShortcut,
  KpiStrip,
  MagneticButton,
  Marquee,
  Menu,
  Meter,
  Navbar,
  NumberField,
  NumberFlow,
  OdometerText,
  OtpField,
  Pagination,
  Popover,
  PreviewCard,
  Progress,
  PromptInput,
  RadioGroup,
  ReasoningBlock,
  ScrollArea,
  SegmentedSwitch,
  Select,
  Slider,
  Sparkline,
  StatCard,
  StatusStepper,
  StreamingText,
  Switch,
  Tabs,
  TagInput,
  TextScramble,
  Textarea,
  TiltCard,
  Timeline,
  ToastProvider,
  ToggleGroup,
  ToolCallCard,
  Tooltip,
  TooltipProvider,
  useToast
} from "../index";

describe("@gosseye/ui-base components", () => {
  it("Button handles clicks and loading state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button loading onClick={onClick}>
        Save
      </Button>
    );
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("Dialog opens from trigger and closes via close button", async () => {
    const user = userEvent.setup();
    render(
      <Dialog trigger="Open Modal" title="Confirm Publish" description="Ready to ship.">
        <p>Modal body content</p>
      </Dialog>
    );

    await user.click(screen.getByRole("button", { name: "Open Modal" }));
    expect(screen.getByRole("dialog", { name: "Confirm Publish" })).toBeInTheDocument();
    expect(screen.getByText("Modal body content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Popover opens and displays content", async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger="Info" title="Details">
        <span>Popover body</span>
      </Popover>
    );

    await user.click(screen.getByRole("button", { name: "Info" }));
    expect(screen.getByText("Popover body")).toBeInTheDocument();
  });

  it("Tooltip renders trigger inside TooltipProvider", () => {
    render(
      <TooltipProvider>
        <Tooltip content="Helpful tip">
          <button type="button">Hover target</button>
        </Tooltip>
      </TooltipProvider>
    );
    expect(screen.getByRole("button", { name: "Hover target" })).toBeInTheDocument();
  });

  it("Select opens and selects an option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select
        label="Engine"
        defaultValue="base"
        onValueChange={onValueChange}
        options={[
          { value: "base", label: "Base UI" },
          { value: "aria", label: "React Aria" }
        ]}
      />
    );

    const combobox = screen.getByRole("combobox");
    combobox.focus();
    await user.keyboard("{ArrowDown}");
    await user.click(await screen.findByRole("option", { name: "React Aria" }));
    expect(onValueChange).toHaveBeenCalledWith("aria");
  });

  it("Menu opens and invokes item onSelect", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();

    render(
      <Menu
        trigger="Menu"
        items={[
          { id: "copy", label: "Copy URL", onSelect: onCopy },
          { id: "sep", type: "separator" },
          { id: "del", label: "Delete", danger: true }
        ]}
      />
    );

    const menuBtn = screen.getByRole("button", { name: "Menu" });
    menuBtn.focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("menuitem", { name: "Copy URL" }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it("Tabs switches active panel", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        defaultValue="one"
        items={[
          { value: "one", label: "Tab One", content: <div>Panel One</div> },
          { value: "two", label: "Tab Two", content: <div>Panel Two</div> }
        ]}
      />
    );

    expect(screen.getByText("Panel One")).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Tab Two" }));
    expect(screen.getByText("Panel Two")).toBeVisible();
  });

  it("Accordion and Collapsible toggle disclosure panels", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Accordion
          items={[
            { value: "a", title: "Section A", content: <span>Body A</span> }
          ]}
        />
        <Collapsible triggerLabel="More Info">
          <span>Hidden details</span>
        </Collapsible>
      </>
    );

    await user.click(screen.getByRole("button", { name: "Section A" }));
    expect(screen.getByText("Body A")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "More Info" }));
    expect(screen.getByText("Hidden details")).toBeVisible();
  });

  it("Switch and Checkbox toggle checked state", async () => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    const onCheck = vi.fn();

    render(
      <>
        <Switch label="Enable Alerts" onCheckedChange={onSwitch} />
        <Checkbox label="Accept Terms" onCheckedChange={onCheck} />
      </>
    );

    await user.click(screen.getByRole("switch", { name: "Enable Alerts" }));
    expect(onSwitch).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole("checkbox", { name: "Accept Terms" }));
    expect(onCheck).toHaveBeenCalledWith(true);
  });

  it("NumberField increments and decrements within min/max bounds", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <NumberField
        label="Threads"
        defaultValue={2}
        min={1}
        max={3}
        onValueChange={onValueChange}
      />
    );

    await user.click(screen.getByRole("button", { name: "Increase value" }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);

    await user.click(screen.getByRole("button", { name: "Decrease value" }));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
  });

  it("Meter exposes semantic meter ARIA attributes", () => {
    render(<Meter label="Bundle Budget" value={64} min={0} max={100} valueLabel="64%" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "64");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("64%")).toBeInTheDocument();
  });

  it("App switches between Core and Base UI libraries on the same page", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "gosseye/ui" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Base UI (70)" }));
    expect(await screen.findByRole("heading", { level: 1, name: "gosseye/ui-base" })).toBeInTheDocument();

    expect(await screen.findByText("Runway — SaaS Financial Simulator")).toBeInTheDocument();
    expect(screen.getByText("Trace — AI Agent Observability")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Core (36)" }));
    expect(await screen.findByRole("heading", { level: 1, name: "gosseye/ui" })).toBeInTheDocument();
  });

  it("DatePicker opens calendar and selects a date, and Form submits", async () => {
    const user = userEvent.setup();
    const onDateChange = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

    render(
      <>
        <DatePicker
          label="Release Date"
          defaultValue={new Date(2026, 11, 10)}
          onValueChange={onDateChange}
        />
        <Form onSubmit={onSubmit}>
          <Fieldset legend="Package">
            <Field label="Author" defaultValue="@LukaG712" />
          </Fieldset>
          <Button type="submit">Submit Form</Button>
        </Form>
      </>
    );

    await user.click(screen.getByRole("button", { name: /Dec 10, 2026/i }));
    await user.click(screen.getByRole("button", { name: /15/ }));
    expect(onDateChange).toHaveBeenCalledTimes(1);

    expect(screen.getByText("Package")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Submit Form" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("AlertDialog and Drawer open and dismiss", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <>
        <AlertDialog
          trigger="Revoke"
          title="Revoke Key?"
          description="Irreversible action."
          confirmLabel="Confirm Revoke"
          onConfirm={onConfirm}
        />
        <Drawer trigger="Open Sheet" title="Inspector">
          <p>Drawer body</p>
        </Drawer>
      </>
    );

    await user.click(screen.getByRole("button", { name: "Revoke" }));
    expect(screen.getByRole("alertdialog", { name: "Revoke Key?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirm Revoke" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Open Sheet" }));
    expect(screen.getByText("Drawer body")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close drawer" }));
  });

  it("ContextMenu and PreviewCard render targets", () => {
    render(
      <>
        <ContextMenu items={[{ id: "copy", label: "Copy" }]}>
          <div>Context target</div>
        </ContextMenu>
        <PreviewCard trigger="Preview Link">
          <span>Preview body</span>
        </PreviewCard>
      </>
    );
    expect(screen.getByText("Context target")).toBeInTheDocument();
    expect(screen.getByText("Preview Link")).toBeInTheDocument();
  });

  it("Combobox, Field, OtpField, RadioGroup, Slider, and ToggleGroup work", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const onRadio = vi.fn();

    render(
      <>
        <Combobox
          label="Framework"
          options={[
            { value: "next", label: "Next.js" },
            { value: "vite", label: "Vite" }
          ]}
        />
        <Field label="Email" error="Invalid email" />
        <OtpField label="OTP" length={4} />
        <RadioGroup
          label="Tier"
          onValueChange={onRadio}
          options={[
            { value: "a", label: "Option A" },
            { value: "b", label: "Option B" }
          ]}
        />
        <Slider label="Opacity" defaultValue={60} valueSuffix="%" />
        <ToggleGroup
          ariaLabel="Density"
          onValueChange={onToggle}
          options={[
            { value: "compact", label: "Compact" },
            { value: "spacious", label: "Spacious" }
          ]}
        />
      </>
    );

    expect(screen.getByText("Invalid email")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(5);
    expect(screen.getByRole("slider")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Option B" }));
    expect(onRadio).toHaveBeenCalledWith("b");

    await user.click(screen.getByRole("button", { name: "Spacious" }));
    expect(onToggle).toHaveBeenCalledWith(["spacious"]);
  });

  it("Progress, ScrollArea, and Toast render and trigger notifications", async () => {
    const user = userEvent.setup();

    function ToastDemo() {
      const { toast } = useToast();
      return (
        <Button onClick={() => toast({ title: "Saved", tone: "success" })}>
          Notify
        </Button>
      );
    }

    render(
      <ToastProvider>
        <Progress label="Upload" value={70} />
        <ScrollArea>
          <div>Scrollable item</div>
        </ScrollArea>
        <ToastDemo />
      </ToastProvider>
    );

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "70");
    expect(screen.getByText("Scrollable item")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Notify" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("DataTable filters/paginates and CommandPalette executes commands", async () => {
    const user = userEvent.setup();
    const onCmd = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <>
        <DataTable
          columns={[
            { accessorKey: "name", header: "Name" },
            { accessorKey: "role", header: "Role" }
          ]}
          data={[
            { name: "Alpha", role: "UI" },
            { name: "Beta", role: "Engine" },
            { name: "Gamma", role: "Tokens" }
          ]}
          pageSize={2}
        />
        <CommandPalette
          open
          onOpenChange={onOpenChange}
          items={[
            { id: "run", label: "Run Build", group: "CLI", onSelect: onCmd }
          ]}
        />
      </>
    );

    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText("Filter rows..."), "Gamma");
    expect(screen.getByText("Gamma")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    await user.click(screen.getByText("Run Build"));
    expect(onCmd).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("PromptInput submits on Enter and swaps to Stop while streaming", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onStop = vi.fn();

    const { rerender } = render(
      <PromptInput
        value="hello world"
        onValueChange={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    const textarea = screen.getByLabelText("Prompt input");
    await user.click(textarea);
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("hello world");

    rerender(
      <PromptInput
        value="hello world"
        onValueChange={vi.fn()}
        isStreaming
        onStop={onStop}
      />
    );

    await user.click(screen.getByRole("button", { name: "Stop generation" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("ReasoningBlock and ToolCallCard render status and toggle details", async () => {
    const user = userEvent.setup();

    render(
      <>
        <ReasoningBlock title="Plan graph" durationMs={650}>
          Step one verified
        </ReasoningBlock>
        <ToolCallCard
          name="run_tests"
          status="success"
          durationMs={210}
          summary="All green"
          input={{ target: "ui" }}
          output={{ ok: true }}
        />
      </>
    );

    expect(screen.getByText("650ms")).toBeInTheDocument();
    await user.click(screen.getByText("Plan graph"));
    expect(screen.getByText("Step one verified")).toBeVisible();

    expect(screen.getByText("OK")).toBeInTheDocument();
    await user.click(screen.getByText("run_tests"));
    expect(screen.getByText(/"target": "ui"/)).toBeVisible();
  });

  it("NumberFlow, CopyButton, HoldButton, and MagneticButton work interactively", async () => {
    const user = userEvent.setup();
    const onCopied = vi.fn();

    render(
      <>
        <NumberFlow value={1250} prefix="$" />
        <CopyButton value="npm test" onCopied={onCopied} />
        <HoldButton holdDurationMs={50} onComplete={vi.fn()}>
          Hold action
        </HoldButton>
        <MagneticButton variant="primary">Magnetic</MagneticButton>
      </>
    );

    expect(screen.getByText("1,250")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopied).toHaveBeenCalledWith("npm test");
    expect(screen.getByText("Copied")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Hold action" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Magnetic" })).toBeInTheDocument();
  });

  it("SegmentedSwitch, HairlineCard, and KpiStrip render and switch options", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <>
        <SegmentedSwitch
          value="a"
          onValueChange={onChange}
          options={[
            { value: "a", label: "Alpha" },
            { value: "b", label: "Beta" }
          ]}
        />
        <HairlineCard eyebrow="SPEC" title="Token Audit" meta="v2">
          Hairline body
        </HairlineCard>
        <KpiStrip
          items={[
            { label: "Components", value: 40 },
            { label: "Health", value: "OK", tone: "success" }
          ]}
        />
      </>
    );

    await user.click(screen.getByRole("radio", { name: "Beta" }));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.getByText("Token Audit")).toBeInTheDocument();
    expect(screen.getByText("40")).toBeInTheDocument();
  });

  it("StreamingText, ChatMessage, CitationPill, and ApprovalGate work", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onDeny = vi.fn();

    render(
      <>
        <StreamingText text="Streamed output ready" speedMs={0} />
        <ChatMessage
          role="assistant"
          author="AGENT"
          timestamp="12:00"
          attachments={["index.ts"]}
        >
          Check source{" "}
          <CitationPill
            index={1}
            title="Base UI Docs"
            source="base-ui.com"
            excerpt="Popover primitive details"
          />
        </ChatMessage>
        <ApprovalGate
          action="deploy_prod"
          risk="high"
          onApprove={onApprove}
          onDeny={onDeny}
        />
      </>
    );

    expect(screen.getByText("Streamed output ready")).toBeInTheDocument();
    expect(screen.getByText("index.ts")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Citation 1: Base UI Docs" }));
    expect(await screen.findByText("Popover primitive details")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalledTimes(1);
  });

  it("TextScramble, TiltCard, ExpandableRow, and Dock render and interact", async () => {
    const user = userEvent.setup();
    const onDockSelect = vi.fn();

    render(
      <>
        <TextScramble text="DECODED" durationMs={0} />
        <TiltCard>Tilt content</TiltCard>
        <ExpandableRow title="Registry Task" subtitle="54 items" status="success">
          Expanded row body
        </ExpandableRow>
        <Dock
          items={[
            { id: "term", label: "Terminal", icon: <span>T</span>, active: true, onSelect: onDockSelect }
          ]}
        />
      </>
    );

    expect(screen.getByText("DECODED")).toBeInTheDocument();
    expect(screen.getByText("Tilt content")).toBeInTheDocument();
    await user.click(screen.getByText("Registry Task"));
    expect(screen.getByText("Expanded row body")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Terminal" }));
    expect(onDockSelect).toHaveBeenCalledTimes(1);
  });

  it("Timeline, Sparkline, CodeDiff, and StatusStepper render data and handle selection", async () => {
    const user = userEvent.setup();
    const onStepSelect = vi.fn();

    render(
      <>
        <Timeline
          items={[
            { id: "1", title: "Step Alpha", timestamp: "10:00", status: "completed" }
          ]}
        />
        <Sparkline data={[10, 20, 15, 30]} label="Latency" />
        <CodeDiff
          filename="app.ts"
          lines={[
            { type: "add", newLine: 1, content: "const x = 1;" },
            { type: "remove", oldLine: 1, content: "const x = 0;" }
          ]}
        />
        <StatusStepper
          activeIndex={0}
          onStepSelect={onStepSelect}
          steps={[
            { id: "s1", label: "Build", status: "current" },
            { id: "s2", label: "Test", status: "upcoming" }
          ]}
        />
      </>
    );

    expect(screen.getByText("Step Alpha")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Latency" })).toBeInTheDocument();
    expect(screen.getByText("app.ts")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
    expect(screen.getByText("-1")).toBeInTheDocument();

    await user.click(screen.getByText("Test"));
    expect(onStepSelect).toHaveBeenCalledWith(1);
  });

  it("BaseAgentWorkbench posts to /api/agent and handles live tool + approval gate follow-up", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          mode: "live-server",
          provider: "vercel-runtime",
          model: "node-v22",
          durationMs: 24,
          reasoning: "1. Staged patch via /api/agent.",
          toolCalls: [
            {
              name: "prepare_theme_diff",
              status: "success",
              durationMs: 24,
              summary: "+2 / -1 lines"
            }
          ],
          approvalGate: {
            action: "apply_theme_patch",
            risk: "medium",
            description: "Confirm staged patch."
          },
          reply: "Staged a 1-file token diff."
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          mode: "live-server",
          provider: "vercel-runtime",
          model: "node-v22",
          durationMs: 12,
          reasoning: "Approved and executed.",
          toolCalls: [
            {
              name: "execute_gated_action",
              status: "success",
              durationMs: 12,
              summary: "Action committed"
            }
          ],
          reply: "Approved and completed."
        })
      });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    try {
      render(<BaseAgentWorkbench />);

      await user.click(screen.getByRole("button", { name: "Propose diff + approval gate" }));

      expect(await screen.findByText("prepare_theme_diff")).toBeInTheDocument();
      expect(await screen.findByText("apply_theme_patch")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Approve" }));

      expect(await screen.findByText("execute_gated_action")).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("Translated Core components (Alert, Avatar, Badge, Breadcrumbs, Card, CodeBlock, Divider, EmptyState, Kbd, Pagination, StatCard) work", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const onPageChange = vi.fn();

    render(
      <>
        <Alert tone="warning" title="Heads up" description="Check config" onDismiss={onDismiss} />
        <Avatar fallback="LG" />
        <Badge tone="signal">LIVE</Badge>
        <Breadcrumbs items={[{ label: "Home", href: "#" }, { label: "Docs" }]} />
        <Card>
          <CardHeader>
            <CardTitle>Manifest</CardTitle>
          </CardHeader>
          <CardContent>Ready</CardContent>
        </Card>
        <CodeBlock filename="demo.ts" code="const a = 1;" showLineNumbers />
        <Divider label="SPLIT" />
        <EmptyState title="Nothing here" />
        <KbdShortcut keys={["⌘", "K"]} />
        <Pagination page={2} totalPages={5} onPageChange={onPageChange} />
        <StatCard label="Total" value={70} delta="+18" trend="positive" />
      </>
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    expect(screen.getByText("LG")).toBeInTheDocument();
    expect(screen.getByText("LIVE")).toBeInTheDocument();
    expect(screen.getByText("Docs")).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Manifest")).toBeInTheDocument();
    expect(screen.getByText("demo.ts")).toBeInTheDocument();
    expect(screen.getByText("SPLIT")).toBeInTheDocument();
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("⌘")).toBeInTheDocument();
    expect(screen.getByText("70")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("Translated Core input & motion components (FileDropzone, TagInput, Textarea, Navbar, OdometerText, Marquee, HeroSpiral) work", async () => {
    const user = userEvent.setup();
    const onTagsChange = vi.fn();

    render(
      <>
        <FileDropzone label="Drop manifests" />
        <TagInput value={["react"]} onValueChange={onTagsChange} />
        <Textarea label="Notes" value="abc" onChange={vi.fn()} showCount maxLength={50} />
        <Navbar brand="gosseye/ui" links={[{ label: "Home", href: "#home", active: true }]} />
        <OdometerText text="ROLL" />
        <Marquee items={["A", "B"]} />
        <HeroSpiral size={160} />
      </>
    );

    expect(screen.getByRole("button", { name: "Drop manifests" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Tags"), "base-ui{Enter}");
    expect(onTagsChange).toHaveBeenCalledWith(["react", "base-ui"]);

    expect(screen.getByText("3 / 50")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByText("ROLL").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText("Concentric kinetic typography spiral")).toBeInTheDocument();
  });
});
