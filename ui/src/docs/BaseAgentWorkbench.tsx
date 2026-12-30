import { useRef, useState } from "react";
import {
  BaseApprovalGate,
  BaseButton,
  BaseChatMessage,
  BaseCitationPill,
  BaseCodeDiff,
  BaseCopyButton,
  BaseKpiStrip,
  BaseNumberFlow,
  BasePromptInput,
  BaseReasoningBlock,
  BaseSegmentedSwitch,
  BaseStatusStepper,
  BaseStreamingText,
  BaseToolCallCard,
  type BaseDiffLine,
  type BaseToolCallStatus
} from "../base-lib";

interface AgentToolCall {
  name: string;
  status: BaseToolCallStatus;
  durationMs?: number;
  summary?: string;
  input?: unknown;
  output?: unknown;
}

interface AgentCitation {
  index: number;
  title: string;
  source: string;
  excerpt?: string;
  href?: string;
}

interface AgentApproval {
  action: string;
  risk: "low" | "medium" | "high";
  description?: string;
  details?: string;
}

interface AgentApiResponse {
  mode: string;
  provider: string;
  model: string;
  durationMs: number;
  reasoning?: string;
  toolCalls?: AgentToolCall[];
  codeDiff?: {
    filename: string;
    lines: BaseDiffLine[];
  };
  approvalGate?: AgentApproval;
  reply: string;
  citations?: AgentCitation[];
}

interface WorkbenchTurn {
  id: string;
  prompt: string;
  timestamp: string;
  loading: boolean;
  response?: AgentApiResponse;
  error?: string;
  gateStatus?: "pending" | "approved" | "denied";
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function localFallbackResponse(prompt: string, approveAction?: "approved" | "denied"): AgentApiResponse {
  if (approveAction) {
    return {
      mode: "local-engine",
      provider: "browser-runtime",
      model: "offline-fallback",
      durationMs: 14,
      reasoning: `Processed operator decision '${approveAction}' locally while /api/agent was unreachable.`,
      toolCalls: [
        {
          name: approveAction === "approved" ? "execute_gated_action" : "abort_gated_action",
          status: approveAction === "approved" ? "success" : "error",
          durationMs: 14,
          summary: approveAction === "approved" ? "Completed locally" : "Cancelled locally"
        }
      ],
      reply: `Operator decision '${approveAction}' recorded locally. Deploy on Vercel to hit the live /api/agent serverless function.`
    };
  }

  return {
    mode: "local-engine",
    provider: "browser-runtime",
    model: "offline-fallback",
    durationMs: 16,
    reasoning: `Evaluated "${prompt}" in browser fallback mode (/api/agent unavailable in static preview).`,
    toolCalls: [
      {
        name: "local_registry_inspect",
        status: "success",
        durationMs: 16,
        summary: "52 components ready",
        input: { prompt },
        output: { components: 52, registryItems: 54 }
      }
    ],
    approvalGate: prompt.toLowerCase().includes("diff") || prompt.toLowerCase().includes("deploy")
      ? {
          action: "apply_theme_patch",
          risk: "medium",
          description: "Approve or deny to test live interactive gate follow-up.",
          details: "target: src/base-lib/base-theme.css"
        }
      : undefined,
    reply: `Local fallback responded in 16ms. On Vercel (gosseye.dev/ui), this posts to /api/agent with live GitHub tools or your own OpenAI/OpenRouter/Anthropic key.`
  };
}

export function BaseAgentWorkbench() {
  const [mode, setMode] = useState<"server" | "byok">("server");
  const [provider, setProvider] = useState<"openai" | "openrouter" | "anthropic">("openai");
  const [model, setModel] = useState("gpt-4o-mini");
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("Inspect live github repos");
  const [isRunning, setIsRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [lastLatencyMs, setLastLatencyMs] = useState(0);
  const [totalToolCalls, setTotalToolCalls] = useState(0);
  const [turns, setTurns] = useState<WorkbenchTurn[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const runPrompt = async (submittedPrompt: string, approveAction?: "approved" | "denied", targetTurnId?: string) => {
    const cleanPrompt = submittedPrompt.trim();
    if (!cleanPrompt && !approveAction) return;

    const turnId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const controller = new AbortController();
    abortRef.current = controller;

    if (targetTurnId && approveAction) {
      setTurns((prev) =>
        prev.map((t) => (t.id === targetTurnId ? { ...t, gateStatus: approveAction } : t))
      );
    }

    setIsRunning(true);
    setStepIndex(1);

    setTurns((prev) => [
      ...prev,
      {
        id: turnId,
        prompt: approveAction ? `Operator decision: ${approveAction}` : cleanPrompt,
        timestamp: nowTime(),
        loading: true
      }
    ]);

    if (!approveAction) {
      setPrompt("");
    }

    try {
      setStepIndex(2);
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: cleanPrompt || `Gate ${approveAction}`,
          provider: mode === "byok" ? provider : undefined,
          model: mode === "byok" ? model : undefined,
          apiKey: mode === "byok" ? apiKey : undefined,
          approveAction
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error || `HTTP ${res.status}`);
      }

      const data = (await res.json()) as AgentApiResponse;
      setStepIndex(3);
      setLastLatencyMs(data.durationMs || 0);
      setTotalToolCalls((c) => c + (data.toolCalls?.length ?? 0));

      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                loading: false,
                response: data,
                gateStatus: data.approvalGate ? "pending" : undefined
              }
            : t
        )
      );
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId ? { ...t, loading: false, error: "Request aborted by operator." } : t
          )
        );
      } else {
        const fallback = localFallbackResponse(cleanPrompt, approveAction);
        setLastLatencyMs(fallback.durationMs);
        setTotalToolCalls((c) => c + (fallback.toolCalls?.length ?? 0));
        setStepIndex(3);
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId
              ? {
                  ...t,
                  loading: false,
                  response: fallback,
                  gateStatus: fallback.approvalGate ? "pending" : undefined
                }
              : t
          )
        );
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const stepStatus = (idx: number): "completed" | "current" | "upcoming" => {
    if (idx < stepIndex) return "completed";
    if (idx === stepIndex) return "current";
    return "upcoming";
  };

  return (
    <section
      id="base-workbench"
      aria-labelledby="base-workbench-heading"
      className="mb-12 border border-border bg-surface rounded-md p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-signal">
            LIVE RUNTIME · /API/AGENT
          </div>
          <h2 id="base-workbench-heading" className="mt-1 text-lg font-semibold text-foreground">
            Interactive Agent Workbench
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground leading-relaxed">
            Built directly with <code>@gosseye/ui-base</code> primitives. Run live server-side
            tools (zero-key default) or switch to BYOK to stream real completions from OpenAI,
            OpenRouter, or Anthropic.
          </p>
        </div>

        <BaseSegmentedSwitch
          value={mode}
          onValueChange={setMode}
          ariaLabel="Workbench execution mode"
          size="sm"
          options={[
            { value: "server", label: "Live Server" },
            { value: "byok", label: "BYOK Model" }
          ]}
        />
      </div>

      {mode === "byok" && (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-sm border border-border bg-surface-elevated/40 p-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              Provider
            </span>
            <select
              value={provider}
              onChange={(e) => {
                const next = e.target.value as "openai" | "openrouter" | "anthropic";
                setProvider(next);
                setModel(
                  next === "anthropic"
                    ? "claude-3-5-sonnet-latest"
                    : next === "openrouter"
                      ? "openai/gpt-4o-mini"
                      : "gpt-4o-mini"
                );
              }}
              className="h-8 rounded-sm border border-border bg-surface px-2 font-mono text-xs text-foreground focus:border-border-strong focus:outline-none"
            >
              <option value="openai">OpenAI</option>
              <option value="openrouter">OpenRouter</option>
              <option value="anthropic">Anthropic</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              Model
            </span>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="gpt-4o-mini"
              className="h-8 rounded-sm border border-border bg-surface px-2.5 font-mono text-xs text-foreground focus:border-border-strong focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
              API Key (Memory Only)
            </span>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              autoComplete="off"
              className="h-8 rounded-sm border border-border bg-surface px-2.5 font-mono text-xs text-foreground focus:border-border-strong focus:outline-none"
            />
          </label>
        </div>
      )}

      <div className="mt-4">
        <BaseKpiStrip
          items={[
            {
              label: "Runtime",
              value: mode === "byok" ? provider.toUpperCase() : "VERCEL / NODE",
              detail: mode === "byok" ? model : "/api/agent"
            },
            {
              label: "Last Latency",
              value: <BaseNumberFlow value={lastLatencyMs} suffix="ms" />,
              detail: "Measured round-trip"
            },
            {
              label: "Turns",
              value: <BaseNumberFlow value={turns.length} />,
              detail: "Live session"
            },
            {
              label: "Tool Calls",
              value: <BaseNumberFlow value={totalToolCalls} />,
              tone: totalToolCalls > 0 ? "success" : "default",
              detail: "Executed"
            }
          ]}
        />
      </div>

      <div className="mt-3">
        <BaseStatusStepper
          activeIndex={stepIndex}
          steps={[
            { id: "input", label: "Prompt", detail: "User turn", status: stepStatus(0) },
            { id: "reason", label: "Reasoning", detail: "Plan trace", status: stepStatus(1) },
            { id: "tools", label: "Tool Exec", detail: "/api/agent", status: stepStatus(2) },
            { id: "output", label: "Response", detail: "Verified", status: stepStatus(3) }
          ]}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <BaseButton
          size="sm"
          variant="secondary"
          disabled={isRunning}
          onClick={() => runPrompt("Inspect live github repos")}
        >
          Inspect live GitHub repos
        </BaseButton>
        <BaseButton
          size="sm"
          variant="secondary"
          disabled={isRunning}
          onClick={() => runPrompt("Propose token diff with approval gate")}
        >
          Propose diff + approval gate
        </BaseButton>
        <BaseButton
          size="sm"
          variant="secondary"
          disabled={isRunning}
          onClick={() => runPrompt("Audit 54-item registry status")}
        >
          Audit 54-item registry
        </BaseButton>
      </div>

      <div className="mt-4">
        <BasePromptInput
          value={prompt}
          onValueChange={setPrompt}
          isStreaming={isRunning}
          onStop={handleStop}
          onSubmit={(val) => runPrompt(val)}
          placeholder="Ask the live agent (e.g. 'Inspect github repos' or 'Propose a diff')..."
        />
      </div>

      {turns.length > 0 && (
        <div className="mt-5 space-y-4 border-t border-border pt-4">
          {turns.map((turn) => (
            <div key={turn.id} className="space-y-2.5">
              <BaseChatMessage role="user" timestamp={turn.timestamp}>
                {turn.prompt}
              </BaseChatMessage>

              {turn.loading && (
                <BaseToolCallCard
                  name="POST /api/agent"
                  status="running"
                  summary="Executing live turn..."
                />
              )}

              {turn.error && (
                <BaseToolCallCard
                  name="POST /api/agent"
                  status="error"
                  summary={turn.error}
                />
              )}

              {turn.response && (
                <div className="space-y-2.5">
                  {turn.response.reasoning && (
                    <BaseReasoningBlock
                      title={`Reasoning (${turn.response.mode})`}
                      durationMs={turn.response.durationMs}
                    >
                      {turn.response.reasoning}
                    </BaseReasoningBlock>
                  )}

                  {turn.response.toolCalls?.map((tc, i) => (
                    <BaseToolCallCard
                      key={`${turn.id}-tc-${i}`}
                      name={tc.name}
                      status={tc.status}
                      durationMs={tc.durationMs}
                      summary={tc.summary}
                      input={tc.input}
                      output={tc.output}
                    />
                  ))}

                  {turn.response.codeDiff && (
                    <BaseCodeDiff
                      filename={turn.response.codeDiff.filename}
                      lines={turn.response.codeDiff.lines}
                    />
                  )}

                  {turn.response.approvalGate && (
                    <BaseApprovalGate
                      action={turn.response.approvalGate.action}
                      risk={turn.response.approvalGate.risk}
                      description={turn.response.approvalGate.description}
                      details={turn.response.approvalGate.details}
                      status={turn.gateStatus ?? "pending"}
                      onApprove={() => runPrompt("approve", "approved", turn.id)}
                      onDeny={() => runPrompt("deny", "denied", turn.id)}
                    />
                  )}

                  <BaseChatMessage
                    role="assistant"
                    author={turn.response.provider.toUpperCase()}
                    timestamp={turn.timestamp}
                    actions={<BaseCopyButton value={turn.response.reply} iconOnly />}
                  >
                    <BaseStreamingText text={turn.response.reply} speedMs={8} isStreaming />
                    {turn.response.citations && turn.response.citations.length > 0 && (
                      <span className="ml-2 inline-flex gap-1">
                        {turn.response.citations.map((c) => (
                          <BaseCitationPill
                            key={c.index}
                            index={c.index}
                            title={c.title}
                            source={c.source}
                            excerpt={c.excerpt}
                            href={c.href}
                          />
                        ))}
                      </span>
                    )}
                  </BaseChatMessage>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
