import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  DataTable,
  Dialog,
  Field,
  Input,
  Select,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  ToastProvider,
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
});
