import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../../App";
import {
  BaseAccordion,
  BaseButton,
  BaseCheckbox,
  BaseCollapsible,
  BaseDialog,
  BaseMenu,
  BaseMeter,
  BaseNumberField,
  BasePopover,
  BaseSelect,
  BaseSwitch,
  BaseTabs,
  BaseTooltip,
  BaseTooltipProvider
} from "../index";

describe("@gosseye/ui-base components", () => {
  it("BaseButton handles clicks and loading state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<BaseButton onClick={onClick}>Save</BaseButton>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <BaseButton loading onClick={onClick}>
        Save
      </BaseButton>
    );
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("BaseDialog opens from trigger and closes via close button", async () => {
    const user = userEvent.setup();
    render(
      <BaseDialog trigger="Open Modal" title="Confirm Publish" description="Ready to ship.">
        <p>Modal body content</p>
      </BaseDialog>
    );

    await user.click(screen.getByRole("button", { name: "Open Modal" }));
    expect(screen.getByRole("dialog", { name: "Confirm Publish" })).toBeInTheDocument();
    expect(screen.getByText("Modal body content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("BasePopover opens and displays content", async () => {
    const user = userEvent.setup();
    render(
      <BasePopover trigger="Info" title="Details">
        <span>Popover body</span>
      </BasePopover>
    );

    await user.click(screen.getByRole("button", { name: "Info" }));
    expect(screen.getByText("Popover body")).toBeInTheDocument();
  });

  it("BaseTooltip renders trigger inside BaseTooltipProvider", () => {
    render(
      <BaseTooltipProvider>
        <BaseTooltip content="Helpful tip">
          <button type="button">Hover target</button>
        </BaseTooltip>
      </BaseTooltipProvider>
    );
    expect(screen.getByRole("button", { name: "Hover target" })).toBeInTheDocument();
  });

  it("BaseSelect opens and selects an option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <BaseSelect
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

  it("BaseMenu opens and invokes item onSelect", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();

    render(
      <BaseMenu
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

  it("BaseTabs switches active panel", async () => {
    const user = userEvent.setup();
    render(
      <BaseTabs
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

  it("BaseAccordion and BaseCollapsible toggle disclosure panels", async () => {
    const user = userEvent.setup();
    render(
      <>
        <BaseAccordion
          items={[
            { value: "a", title: "Section A", content: <span>Body A</span> }
          ]}
        />
        <BaseCollapsible triggerLabel="More Info">
          <span>Hidden details</span>
        </BaseCollapsible>
      </>
    );

    await user.click(screen.getByRole("button", { name: "Section A" }));
    expect(screen.getByText("Body A")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "More Info" }));
    expect(screen.getByText("Hidden details")).toBeVisible();
  });

  it("BaseSwitch and BaseCheckbox toggle checked state", async () => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    const onCheck = vi.fn();

    render(
      <>
        <BaseSwitch label="Enable Alerts" onCheckedChange={onSwitch} />
        <BaseCheckbox label="Accept Terms" onCheckedChange={onCheck} />
      </>
    );

    await user.click(screen.getByRole("switch", { name: "Enable Alerts" }));
    expect(onSwitch).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole("checkbox", { name: "Accept Terms" }));
    expect(onCheck).toHaveBeenCalledWith(true);
  });

  it("BaseNumberField increments and decrements within min/max bounds", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <BaseNumberField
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

  it("BaseMeter exposes semantic meter ARIA attributes", () => {
    render(<BaseMeter label="Bundle Budget" value={64} min={0} max={100} valueLabel="64%" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "64");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("64%")).toBeInTheDocument();
  });

  it("App switches between Core and Base UI libraries on the same page", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "gosseye/ui" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Base UI (13)" }));
    expect(screen.getByRole("heading", { level: 1, name: "gosseye/ui-base" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Core (36)" }));
    expect(screen.getByRole("heading", { level: 1, name: "gosseye/ui" })).toBeInTheDocument();
  });
});
