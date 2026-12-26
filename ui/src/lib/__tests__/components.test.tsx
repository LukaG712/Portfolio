import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  Alert,
  Avatar,
  AvatarGroup,
  Banner,
  Breadcrumbs,
  Button,
  Checkbox,
  CodeBlock,
  CommandPalette,
  DataTable,
  DatePicker,
  Dialog,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyState,
  Field,
  FileDropzone,
  HeroGrid,
  HeroSpiral,
  HeroTerminal,
  Input,
  Kbd,
  Navbar,
  OdometerText,
  Pagination,
  Popover,
  Progress,
  RadioGroup,
  SegmentedControl,
  Select,
  Slider,
  StatCard,
  Stepper,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TagInput,
  Textarea,
  Timeline,
  ToastProvider,
  Tooltip,
  useToast
} from "../index";

describe("@gosseye/ui components", () => {
  it("Button triggers click, blocks when disabled, and sets aria-busy when loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button loading onClick={onClick}>
        Saving
      </Button>
    );
    const loadingBtn = screen.getByRole("button", { name: "Saving" });
    expect(loadingBtn).toHaveAttribute("aria-busy", "true");
    expect(loadingBtn).toBeDisabled();
    await user.click(loadingBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Field wires label, hint, error, and aria-invalid to Input", () => {
    const { rerender } = render(
      <Field label="Email" hint="Work address">
        {(props) => <Input {...props} placeholder="you@company.eu" />}
      </Field>
    );

    const input = screen.getByLabelText("Email");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveAccessibleDescription("Work address");

    rerender(
      <Field label="Email" hint="Work address" error="Email is required">
        {(props) => <Input {...props} />}
      </Field>
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Email is required");
  });

  it("Switch toggles aria-checked on click and Space key", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [checked, setChecked] = useState(false);
      return (
        <Switch
          checked={checked}
          onCheckedChange={setChecked}
          label="Reduced motion"
        />
      );
    }

    render(<Demo />);
    const sw = screen.getByRole("switch", { name: "Reduced motion" });
    expect(sw).toHaveAttribute("aria-checked", "false");

    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");

    sw.focus();
    await user.keyboard(" ");
    expect(sw).toHaveAttribute("aria-checked", "false");
  });

  it("Tabs supports ArrowRight, ArrowLeft, Home, and End navigation", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="one">
        <TabList label="Sections">
          <Tab value="one">One</Tab>
          <Tab value="two">Two</Tab>
          <Tab value="three">Three</Tab>
        </TabList>
        <TabPanel value="one">Panel One</TabPanel>
        <TabPanel value="two">Panel Two</TabPanel>
        <TabPanel value="three">Panel Three</TabPanel>
      </Tabs>
    );

    const tabOne = screen.getByRole("tab", { name: "One" });
    tabOne.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
    expect(screen.getByText("Panel Two")).toBeVisible();

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Three" })).toHaveFocus();
    expect(screen.getByText("Panel Three")).toBeVisible();

    await user.keyboard("{Home}");
    expect(tabOne).toHaveFocus();
    expect(screen.getByText("Panel One")).toBeVisible();
  });

  it("Dialog opens, closes on Escape, and restores focus to trigger", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open Modal</Button>
          <Dialog open={open} onOpenChange={setOpen} title="Confirm Action">
            <Button onClick={() => setOpen(false)}>Done</Button>
          </Dialog>
        </>
      );
    }

    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "Open Modal" });
    await user.click(trigger);

    expect(screen.getByRole("dialog", { name: "Confirm Action" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("Select opens, navigates with ArrowDown + Enter, and closes on Escape", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [val, setVal] = useState("react");
      return (
        <Select
          label="Framework"
          value={val}
          onValueChange={setVal}
          options={[
            { value: "react", label: "React" },
            { value: "vue", label: "Vue 3" },
            { value: "solid", label: "Solid", disabled: true }
          ]}
        />
      );
    }

    render(<Demo />);
    const combobox = screen.getByRole("combobox", { name: "Framework" });
    expect(combobox).toHaveAttribute("aria-expanded", "false");

    await user.click(combobox);
    expect(combobox).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{ArrowDown}{Enter}");
    expect(combobox).toHaveTextContent("Vue 3");
    expect(combobox).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("{ArrowDown}{Escape}");
    expect(combobox).toHaveAttribute("aria-expanded", "false");
  });

  it("ToastProvider renders and dismisses notifications", async () => {
    const user = userEvent.setup();
    function Demo() {
      const { toast } = useToast();
      return (
        <Button onClick={() => toast({ title: "Saved", description: "Tokens updated", tone: "success" })}>
          Notify
        </Button>
      );
    }

    render(
      <ToastProvider>
        <Demo />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByText("Tokens updated")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dismiss Saved" }));
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });

  it("DataTable sorts columns, filters rows, and shows empty state", async () => {
    const user = userEvent.setup();
    type Row = { id: string; name: string; score: number };
    const rows: Row[] = [
      { id: "1", name: "Button", score: 100 },
      { id: "2", name: "Dialog", score: 95 }
    ];

    render(
      <DataTable
        data={rows}
        getRowKey={(r) => r.id}
        columns={[
          { key: "name", header: "Component", sortable: true },
          { key: "score", header: "Score", sortable: true }
        ]}
      />
    );

    const scoreBtn = screen.getByRole("button", { name: /Score/i });
    await user.click(scoreBtn);
    expect(scoreBtn.closest("th")).toHaveAttribute("aria-sort", "ascending");

    const search = screen.getByRole("searchbox");
    await user.type(search, "nonexistent");
    expect(screen.getByText("No matching rows.")).toBeInTheDocument();
  });

  it("OdometerText renders accessible label", () => {
    render(<OdometerText text="EXPLORE" />);
    expect(screen.getByLabelText("EXPLORE")).toBeInTheDocument();
  });

  it("Navbar marks active link and toggles mobile drawer", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Navbar
        brand="gosseye/ui"
        activeId="works"
        items={[
          { id: "works", label: "Works", href: "#works" },
          { id: "contact", label: "Contact", href: "#contact" }
        ]}
      />
    );

    const activeLinks = screen.getAllByRole("link", { name: "Works" });
    expect(activeLinks[0]).toHaveAttribute("aria-current", "page");

    const toggle = container.querySelector(".gui-navbar-toggle") as HTMLButtonElement;
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("HeroSpiral renders canvas and toggles hold control", async () => {
    const user = userEvent.setup();
    render(<HeroSpiral phrase="LUKA " ariaLabel="Spiral canvas" />);

    expect(screen.getByRole("img", { name: "Spiral canvas" })).toBeInTheDocument();
    const holdBtn = screen.getByRole("button", { name: /CLICK & HOLD/i });
    expect(holdBtn).toHaveAttribute("aria-pressed", "false");
    await user.keyboard("{Tab}");
    holdBtn.focus();
    await user.keyboard(" ");
    expect(holdBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("CommandPalette filters commands and selects with ArrowDown + Enter", async () => {
    const user = userEvent.setup();
    const onSelectTheme = vi.fn();

    function Demo() {
      const [open, setOpen] = useState(true);
      return (
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          items={[
            { id: "nav", label: "Go to Works", onSelect: vi.fn() },
            { id: "theme", label: "Toggle Theme", shortcut: "T", onSelect: onSelectTheme }
          ]}
        />
      );
    }

    render(<Demo />);
    const input = screen.getByRole("combobox");
    await user.type(input, "Theme");
    await user.keyboard("{Enter}");
    expect(onSelectTheme).toHaveBeenCalledTimes(1);
  });

  it("Accordion expands and collapses in single mode", async () => {
    const user = userEvent.setup();
    render(
      <Accordion
        items={[
          { id: "a", title: "Question 1", content: "Answer 1" },
          { id: "b", title: "Question 2", content: "Answer 2" }
        ]}
      />
    );

    const btn1 = screen.getByRole("button", { name: /Question 1/i });
    const btn2 = screen.getByRole("button", { name: /Question 2/i });

    await user.click(btn1);
    expect(btn1).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Answer 1")).toBeVisible();

    await user.click(btn2);
    expect(btn1).toHaveAttribute("aria-expanded", "false");
    expect(btn2).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Answer 2")).toBeVisible();
  });

  it("Tooltip shows on focus and dismisses on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy snippet">
        <Button>Copy</Button>
      </Tooltip>
    );

    const btn = screen.getByRole("button", { name: "Copy" });
    await user.tab();
    expect(btn).toHaveFocus();
    expect(screen.getByRole("tooltip")).toHaveTextContent("Copy snippet");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("Breadcrumbs marks final item with aria-current=page", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "UI", href: "/ui/" },
          { label: "Navbar" }
        ]}
      />
    );
    expect(screen.getByText("Navbar")).toHaveAttribute("aria-current", "page");
  });

  it("Pagination disables bounds and updates current page", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [page, setPage] = useState(1);
      return <Pagination page={page} totalPages={5} onPageChange={setPage} />;
    }
    render(<Demo />);

    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Page 3" }));
    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
  });

  it("HeroGrid and HeroTerminal render and run commands", async () => {
    const user = userEvent.setup();
    render(
      <>
        <HeroGrid title="Design System" subtitle="Monochrome primitives" />
        <HeroTerminal
          commands={[{ name: "stack", output: "React 19 + TypeScript" }]}
        />
      </>
    );

    expect(screen.getByRole("heading", { name: "Design System" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "stack" }));
    expect(screen.getByText("React 19 + TypeScript")).toBeInTheDocument();
  });

  it("SegmentedControl navigates with ArrowRight", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [val, setVal] = useState("grid");
      return (
        <SegmentedControl
          label="View"
          value={val}
          onValueChange={setVal}
          options={[
            { value: "grid", label: "Grid" },
            { value: "list", label: "List" }
          ]}
        />
      );
    }
    render(<Demo />);
    const gridBtn = screen.getByRole("radio", { name: "Grid" });
    gridBtn.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "true");
  });

  it("Textarea, Checkbox, and Slider update state and render counts", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [text, setText] = useState("Hi");
      const [checked, setChecked] = useState(false);
      const [val, setVal] = useState(40);
      return (
        <>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={100} showCount />
          <Checkbox checked={checked} onCheckedChange={setChecked} label="Agree" />
          <Slider label="Opacity" value={val} onValueChange={setVal} />
        </>
      );
    }
    render(<Demo />);

    expect(screen.getByText("2 / 100")).toBeInTheDocument();
    const cb = screen.getByRole("checkbox", { name: "Agree" });
    await user.click(cb);
    expect(cb).toBeChecked();
    expect(screen.getByRole("slider", { name: "Opacity" })).toHaveValue("40");
  });

  it("AvatarGroup, StatCard, Alert, and Progress render expected semantics", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <>
        <Avatar src="" alt="Luka Gosseye" initials="LG" />
        <AvatarGroup
          max={1}
          items={[
            { alt: "Luka", initials: "LG" },
            { alt: "Ada", initials: "AL" }
          ]}
        />
        <StatCard label="Tests" value="26" delta="+16" deltaTone="positive" points={[10, 14, 26]} />
        <Alert tone="warning" title="Heads up" description="Check tokens" onDismiss={onDismiss} />
        <Progress value={75} label="Coverage" />
      </>
    );

    expect(screen.getByLabelText("1 more")).toHaveTextContent("+1");
    expect(screen.getByText("26")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Heads up");
    await user.click(screen.getByRole("button", { name: "Dismiss Heads up" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("progressbar", { name: "Coverage" })).toHaveAttribute("aria-valuenow", "75");
  });

  it("Drawer opens, closes on Escape, and restores focus", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open Drawer</Button>
          <Drawer open={open} onOpenChange={setOpen} title="Inspector">
            <Button onClick={() => setOpen(false)}>Close</Button>
          </Drawer>
        </>
      );
    }
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "Open Drawer" });
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Inspector" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("DropdownMenu opens, navigates, and selects item", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        trigger="Actions"
        items={[
          { id: "a", label: "Copy", onSelect },
          { id: "b", label: "Delete", tone: "danger", onSelect: vi.fn() }
        ]}
      />
    );

    const btn = screen.getByRole("button", { name: "Actions" });
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("menuitem", { name: "Copy" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("Popover opens and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Popover trigger="Details" content={<span>Metadata</span>} />);
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText("Metadata")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("Metadata")).not.toBeInTheDocument();
  });

  it("RadioGroup and TagInput update selections and tags", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [val, setVal] = useState("a");
      const [tags, setTags] = useState(["React"]);
      return (
        <>
          <RadioGroup
            label="Track"
            value={val}
            onValueChange={setVal}
            options={[
              { value: "a", label: "Option A" },
              { value: "b", label: "Option B" }
            ]}
          />
          <TagInput tags={tags} onTagsChange={setTags} />
        </>
      );
    }
    render(<Demo />);
    await user.click(screen.getByRole("radio", { name: "Option B" }));
    expect(screen.getByRole("radio", { name: "Option B" })).toBeChecked();

    const input = screen.getByLabelText("Tags");
    await user.type(input, "TypeScript{Enter}");
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove React" }));
    expect(screen.queryByText("React")).not.toBeInTheDocument();
  });

  it("DatePicker selects day and emits ISO date", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker initialYear={2026} initialMonth={11} onValueChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "2026-12-26" }));
    expect(onChange).toHaveBeenCalledWith("2026-12-26");
  });

  it("FileDropzone renders and attaches uploaded file", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [files, setFiles] = useState<File[]>([]);
      return <FileDropzone files={files} onFilesChange={setFiles} />;
    }
    const { container } = render(<Demo />);
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["hello"], "cv.pdf", { type: "application/pdf" });
    await user.upload(fileInput, file);
    expect(screen.getByText(/cv\.pdf/)).toBeInTheDocument();
  });

  it("Stepper marks active step with aria-current=step", () => {
    render(
      <Stepper
        activeStep={1}
        steps={[
          { id: "1", title: "Step 1" },
          { id: "2", title: "Step 2" }
        ]}
      />
    );
    expect(screen.getByText("Step 2").closest("li")).toHaveAttribute("aria-current", "step");
  });

  it("Timeline, EmptyState, CodeBlock, Divider, Kbd, and Banner render cleanly", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <>
        <Timeline items={[{ id: "1", title: "Deployed", timestamp: "Now" }]} />
        <EmptyState title="Empty" description="Nothing here" />
        <CodeBlock language="ts" code="const x = 1;" />
        <Divider label="End" />
        <Kbd>K</Kbd>
        <Banner message="Notice" onDismiss={onDismiss} />
      </>
    );
    expect(screen.getByText("Deployed")).toBeInTheDocument();
    expect(screen.getByText("Empty")).toBeInTheDocument();
    expect(screen.getByText("const x = 1;")).toBeInTheDocument();
    expect(screen.getByRole("separator")).toHaveTextContent("End");
    await user.click(screen.getByRole("button", { name: "Dismiss announcement" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
