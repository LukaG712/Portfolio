import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../../App";
import {
  ActivityRings,
  AgentChat,
  AgentLimitsCard,
  AgentLog,
  AgentProgress,
  AgentThinking,
  AppShell,
  AreaChart,
  AuthCard,
  BarList,
  ContributionsGrid,
  FunnelChart,
  HeatmapChart,
  NotificationCenter,
  SettingsPanel,
  StatCards,
  TaskList,
  WebSearchCard
} from "../index";

describe("@gosseye/board components", () => {
  it("App switches between gosseye/ui (70) and Board UI (18)", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "gosseye/ui" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Board UI (18)" }));
    expect(await screen.findByRole("heading", { level: 1, name: "gosseye/board" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "AgentChat" }, { timeout: 5000 })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "gosseye/ui (70)" }));
    expect(await screen.findByRole("heading", { level: 1, name: "gosseye/ui" })).toBeInTheDocument();
  });

  it("Agentic UI components render and AgentChat creates threads & sends messages", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn().mockResolvedValue("Verified 18 board components.");

    render(
      <>
        <AgentThinking label="Scanning" variant="bars" />
        <AgentLog entries={[{ id: "1", step: "load_spec", status: "done", timestamp: "12:00" }]} />
        <AgentProgress task="Run Audit" currentStep="Checking tokens" progress={80} eta="4s" />
        <AgentLimitsCard items={[{ label: "Tokens", used: 50, limit: 100 }]} />
        <WebSearchCard
          query="boardui"
          results={[{ title: "BoardUI", domain: "boardui.com", snippet: "Agentic blocks" }]}
        />
        <AgentChat onSendMessage={onSend} />
      </>
    );

    expect(screen.getByText("Scanning")).toBeInTheDocument();
    expect(screen.getByText("load_spec")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "80");
    expect(screen.getByText("50 / 100")).toBeInTheDocument();
    expect(screen.getByText("BoardUI")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Message agent"), "hello board");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(onSend).toHaveBeenCalledWith("t1", "hello board");
    expect(await screen.findByText("Verified 18 board components.")).toBeInTheDocument();
  });

  it("Dashboard App Blocks & Charts render and handle interactions", async () => {
    const user = userEvent.setup();
    const onAuth = vi.fn();

    render(
      <>
        <AppShell brand="OPS" navItems={[{ id: "home", label: "Home" }]} activeId="home">
          Shell Body
        </AppShell>
        <StatCards items={[{ label: "MRR", value: "$18k", delta: "+10%", trend: "up" }]} />
        <NotificationCenter
          initialItems={[{ id: "n1", title: "Alert 1", body: "Detail", time: "1m", unread: true }]}
        />
        <TaskList initialTasks={[{ id: "t1", title: "Ship UI", done: false, priority: "high" }]} />
        <AuthCard onSubmit={onAuth} />
        <SettingsPanel />
        <AreaChart data={[{ label: "Mon", value: 10 }, { label: "Tue", value: 20 }]} />
        <BarList items={[{ label: "/api/agent", value: 100 }]} />
        <ContributionsGrid days={[{ date: "2026-12-30", count: 4, level: 3 }]} />
        <FunnelChart stages={[{ label: "Start", count: 100 }, { label: "End", count: 50 }]} />
        <ActivityRings rings={[{ label: "Tokens", value: 80, max: 100, tone: "signal" }]} />
        <HeatmapChart rows={["Mon"]} cols={["12h"]} values={[[42]]} />
      </>
    );

    expect(screen.getByText("Shell Body")).toBeInTheDocument();
    expect(screen.getByText("$18k")).toBeInTheDocument();
    expect(screen.getByText("1 unread")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(screen.getByText("0 unread")).toBeInTheDocument();

    await user.type(screen.getByLabelText("New task title"), "Verify charts");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByText("Verify charts")).toBeInTheDocument();

    expect(screen.getByRole("img", { name: "Token Throughput" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Activity rings" })).toBeInTheDocument();
    expect(screen.getByText("Start")).toBeInTheDocument();
  });
});
