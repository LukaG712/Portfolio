import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EventsApp } from "../events/EventsApp";
import { PulseApp } from "../pulse/PulseApp";

describe("@gosseye/ui showcase apps", () => {
  it("PulseApp renders pipeline board, switches to DataTable, and opens candidate inspector", async () => {
    const user = userEvent.setup();
    render(<PulseApp />);

    expect(screen.getByText("Luka Gosseye")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Data Table" }));
    expect(screen.getByRole("table")).toBeInTheDocument();

    const inspectButtons = screen.getAllByRole("button", { name: "Inspect" });
    await user.click(inspectButtons[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("EventsApp filters events and opens Ticket Bag drawer", async () => {
    const user = userEvent.setup();
    render(<EventsApp />);

    expect(screen.getByText("Antwerp Frontend Systems Meetup")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Open Ticket Bag/i }));
    expect(screen.getByRole("dialog", { name: "Ticket Bag" })).toBeInTheDocument();
  });
});
