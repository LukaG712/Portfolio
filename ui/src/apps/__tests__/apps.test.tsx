import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RunwayApp } from "../runway/RunwayApp";
import { TraceApp } from "../trace/TraceApp";

describe("@gosseye/ui showcase apps", () => {
  it("RunwayApp switches scenario presets, opens Add Hire dialog, and renders 24-month ledger", async () => {
    const user = userEvent.setup();
    render(<RunwayApp />);

    expect(screen.getByRole("img", { name: /24-month cash balance/i })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Default Alive" }));
    expect(screen.getByText("Default Alive ∞")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "+ Add Hire" }));
    expect(screen.getByRole("dialog", { name: "Add Planned Hire" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await user.click(screen.getByRole("tab", { name: /24-Month Ledger/i }));
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("TraceApp filters spans, inspects payloads, and compares runs", async () => {
    const user = userEvent.setup();
    render(<TraceApp />);

    expect(screen.getByRole("button", { name: /pii\.redact_input/i })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "LLM" }));
    expect(screen.queryByRole("button", { name: /pii\.redact_input/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /llm\.draft_reply/i }));
    expect(screen.getByText(/claude-3-7-sonnet/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Compare Runs" }));
    expect(screen.getByText(/Latency Delta/i)).toBeInTheDocument();
  });
});
