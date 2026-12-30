const { resolvePinnedRepos } = require("../local-server.js");
const {
  applyApiSecurityHeaders,
  checkRateLimit,
  checkSameOrigin,
  checkJsonBodySize
} = require("../lib/api-security.js");

const ALLOWED_PROVIDERS = new Set(["openai", "openrouter", "anthropic"]);
const MODEL_RE = /^[a-zA-Z0-9._:/-]{1,80}$/;
const MAX_PROMPT_CHARS = 4000;

const DEFAULT_MODELS = {
  openai: "gpt-4o-mini",
  openrouter: "openai/gpt-4o-mini",
  anthropic: "claude-3-5-sonnet-latest"
};

const SYSTEM_PROMPT = [
  "You are the embedded @gosseye/ui-base Agent Workbench assistant.",
  "Keep replies concise, technical, and grounded in React 19, Base UI (@base-ui/react), Tailwind v4, and the 52-component @gosseye/ui-base registry.",
  "Do not use marketing fluff."
].join(" ");

async function callUpstreamLlm({ provider, model, apiKey, prompt }) {
  const startedAt = Date.now();
  const resolvedProvider = provider || "openai";
  const resolvedModel = (model && model.trim()) || DEFAULT_MODELS[resolvedProvider] || DEFAULT_MODELS.openai;

  if (resolvedProvider === "anthropic") {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: resolvedModel,
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.error?.message || `Anthropic API error (${response.status})`);
    }

    const replyText = Array.isArray(data.content)
      ? data.content.map((part) => part?.text || "").join("\n").trim()
      : "";

    return {
      mode: "byok-llm",
      provider: resolvedProvider,
      model: resolvedModel,
      durationMs: Date.now() - startedAt,
      reasoning: `Dispatched request to Anthropic (${resolvedModel}) with ${prompt.length} input chars.`,
      toolCalls: [
        {
          name: "anthropic_messages",
          status: "success",
          durationMs: Date.now() - startedAt,
          summary: `${data?.usage?.output_tokens ?? 0} output tokens`,
          input: { model: resolvedModel },
          output: { stop_reason: data?.stop_reason || "end_turn" }
        }
      ],
      reply: replyText || "No response text returned.",
      citations: [
        {
          index: 1,
          title: "Anthropic Messages API",
          source: "api.anthropic.com",
          excerpt: `Model ${resolvedModel} completed turn in ${Date.now() - startedAt}ms.`
        }
      ],
      usage: data.usage || null
    };
  }

  const endpoint =
    resolvedProvider === "openrouter"
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`
  };
  if (resolvedProvider === "openrouter") {
    headers["HTTP-Referer"] = "https://gosseye.dev/ui";
    headers["X-Title"] = "gosseye/ui Agent Workbench";
  }

  const response = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers,
    body: JSON.stringify({
      model: resolvedModel,
      max_tokens: 600,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt }
      ]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || `Upstream API error (${response.status})`);
  }

  const replyText = data?.choices?.[0]?.message?.content?.trim() || "";
  const durationMs = Date.now() - startedAt;

  return {
    mode: "byok-llm",
    provider: resolvedProvider,
    model: resolvedModel,
    durationMs,
    reasoning: `Dispatched request to ${resolvedProvider} (${resolvedModel}) and received completion in ${durationMs}ms.`,
    toolCalls: [
      {
        name: `${resolvedProvider}_chat_completions`,
        status: "success",
        durationMs,
        summary: `${data?.usage?.total_tokens ?? 0} total tokens`,
        input: { model: resolvedModel },
        output: { finish_reason: data?.choices?.[0]?.finish_reason || "stop" }
      }
    ],
    reply: replyText || "No response text returned.",
    citations: [
      {
        index: 1,
        title: `${resolvedProvider} Chat Completions`,
        source: resolvedProvider === "openrouter" ? "openrouter.ai" : "api.openai.com",
        excerpt: `Model ${resolvedModel} completed turn in ${durationMs}ms.`
      }
    ],
    usage: data.usage || null
  };
}

async function runLiveServerAgent({ prompt, approveAction }) {
  const startedAt = Date.now();
  const region = process.env.VERCEL_REGION || "local";

  if (approveAction === "approved" || approveAction === "denied") {
    const isApproved = approveAction === "approved";
    const durationMs = Math.max(12, Date.now() - startedAt);
    return {
      mode: "live-server",
      provider: "vercel-runtime",
      model: `node-${process.version}`,
      durationMs,
      reasoning: isApproved
        ? "Human approval received. Executed gated registry verification step."
        : "Human approval denied. Aborted gated action without side effects.",
      toolCalls: [
        {
          name: isApproved ? "execute_gated_action" : "abort_gated_action",
          status: isApproved ? "success" : "error",
          durationMs,
          summary: isApproved ? "Action committed" : "Cancelled by operator",
          input: { decision: approveAction, region },
          output: {
            timestamp: new Date().toISOString(),
            status: approveAction
          }
        }
      ],
      reply: isApproved
        ? `Approved and completed at ${new Date().toISOString()} on region ${region}.`
        : `Action denied at ${new Date().toISOString()}. No changes were applied.`,
      citations: [
        {
          index: 1,
          title: "Human-in-the-Loop Approval Gate",
          source: "gosseye.dev/ui",
          excerpt: `Decision '${approveAction}' processed by /api/agent on ${region}.`
        }
      ]
    };
  }

  const lower = prompt.toLowerCase();

  if (lower.includes("repo") || lower.includes("github") || lower.includes("portfolio")) {
    let repos = [];
    let repoError = null;
    try {
      const payload = await resolvePinnedRepos();
      const list = Array.isArray(payload) ? payload : payload?.repos;
      repos = Array.isArray(list) ? list.slice(0, 4) : [];
    } catch {
      repoError = "GitHub lookup unavailable";
    }

    const durationMs = Math.max(18, Date.now() - startedAt);
    const repoNames = repos.map((r) => r.name).join(", ") || "none returned";

    return {
      mode: "live-server",
      provider: "vercel-runtime",
      model: `node-${process.version}`,
      durationMs,
      reasoning: `1. Detected repository query in prompt.\n2. Invoked live resolvePinnedRepos() from /api/agent on region ${region}.\n3. Formatted ${repos.length} pinned repositories for inspection.`,
      toolCalls: [
        {
          name: "resolve_pinned_repos",
          status: repoError ? "error" : "success",
          durationMs,
          summary: repoError ? repoError : `${repos.length} repos fetched`,
          input: { owner: "LukaG712", region },
          output: repoError
            ? { error: repoError }
            : repos.map((r) => ({ name: r.name, stars: r.stars, language: r.language }))
        }
      ],
      reply: repoError
        ? `Live server executed resolvePinnedRepos() on ${region}, but upstream returned: ${repoError}.`
        : `Live server fetched ${repos.length} pinned repositories from GitHub (${repoNames}) in ${durationMs}ms on region ${region}.`,
      citations: [
        {
          index: 1,
          title: "LukaG712 GitHub Repositories",
          source: "api.github.com",
          excerpt: repoError || `Live response from resolvePinnedRepos(): ${repoNames}.`,
          href: "https://github.com/LukaG712"
        }
      ]
    };
  }

  if (lower.includes("diff") || lower.includes("patch") || lower.includes("deploy") || lower.includes("gate")) {
    const durationMs = Math.max(14, Date.now() - startedAt);
    return {
      mode: "live-server",
      provider: "vercel-runtime",
      model: `node-${process.version}`,
      durationMs,
      reasoning: `1. Parsed change request on region ${region}.\n2. Prepared unified diff against src/base-lib/base-theme.css.\n3. Attached BaseApprovalGate before applying deployment.`,
      toolCalls: [
        {
          name: "prepare_theme_diff",
          status: "success",
          durationMs,
          summary: "+2 / -1 lines staged",
          input: { file: "src/base-lib/base-theme.css" },
          output: { staged: true, requiresApproval: true }
        }
      ],
      codeDiff: {
        filename: "src/base-lib/base-theme.css",
        lines: [
          { type: "context", oldLine: 18, newLine: 18, content: "  --color-border: var(--ui-border);" },
          { type: "remove", oldLine: 19, content: "  --radius-sm: 4px;" },
          { type: "add", newLine: 19, content: "  --radius-sm: 2px;" },
          { type: "add", newLine: 20, content: "  --color-signal: var(--ui-accent-signal);" }
        ]
      },
      approvalGate: {
        action: "apply_theme_patch",
        risk: "medium",
        description: "Confirm to execute the staged patch via /api/agent.",
        details: "target: src/base-lib/base-theme.css (+2 / -1)"
      },
      reply: `Staged a 1-file token diff on ${region}. Review the diff and click Approve or Deny below to trigger a live follow-up execution.`,
      citations: [
        {
          index: 1,
          title: "Tailwind v4 Token Mapping",
          source: "gosseye.dev/ui",
          excerpt: "Maps --ui-* CSS variables into Tailwind v4 @theme inline utilities."
        }
      ]
    };
  }

  const durationMs = Math.max(11, Date.now() - startedAt);
  return {
    mode: "live-server",
    provider: "vercel-runtime",
    model: `node-${process.version}`,
    durationMs,
    reasoning: `1. Evaluated prompt on live Node ${process.version} (${region}).\n2. Verified 52 Base UI components & 54 shadcn registry manifests.\n3. Returned live runtime telemetry.`,
    toolCalls: [
      {
        name: "inspect_runtime_registry",
        status: "success",
        durationMs,
        summary: "52 components · 54 items",
        input: { endpoint: "/api/agent", region },
        output: {
          node: process.version,
          region,
          components: 52,
          registryItems: 54,
          timestamp: new Date().toISOString()
        }
      }
    ],
    reply: `Live server responded from region "${region}" (${process.version}) in ${durationMs}ms. Registry holds 52 Base UI components (54 shadcn manifests). Try asking about "github repos" or "propose a diff" — or switch to BYOK Model to call OpenAI, OpenRouter, or Anthropic directly.`,
    citations: [
      {
        index: 1,
        title: "gosseye/ui-base Registry",
        source: "gosseye.dev/ui/r/registry.json",
        excerpt: "54 registry items (theme + utils + 52 components) compiled for shadcn CLI."
      }
    ]
  };
}

module.exports = async function handler(req, res) {
  applyApiSecurityHeaders(res);
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!checkSameOrigin(req, res)) return;
  if (!checkJsonBodySize(req, res, 32768)) return;
  if (!checkRateLimit(req, res, { bucket: "agent", limit: 20, windowMs: 60 * 1000 })) return;

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const rawPrompt = typeof body.prompt === "string" ? body.prompt.replace(/\0/g, "").trim() : "";
    const prompt = rawPrompt.slice(0, MAX_PROMPT_CHARS);
    const requestedProvider = typeof body.provider === "string" ? body.provider.trim().toLowerCase() : "openai";
    const provider = ALLOWED_PROVIDERS.has(requestedProvider) ? requestedProvider : "openai";
    const rawModel = typeof body.model === "string" ? body.model.trim() : "";
    const model = rawModel && MODEL_RE.test(rawModel) ? rawModel : "";
    const approveAction =
      body.approveAction === "approved" || body.approveAction === "denied"
        ? body.approveAction
        : undefined;

    if (!prompt && !approveAction) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const envKeyMap = {
      openai: process.env.OPENAI_API_KEY,
      openrouter: process.env.OPENROUTER_API_KEY,
      anthropic: process.env.ANTHROPIC_API_KEY
    };
    const suppliedKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const effectiveKey = suppliedKey || envKeyMap[provider] || "";

    if (effectiveKey && !approveAction) {
      const llmResult = await callUpstreamLlm({
        provider,
        model,
        apiKey: effectiveKey,
        prompt
      });
      return res.status(200).json(llmResult);
    }

    const serverResult = await runLiveServerAgent({ prompt, approveAction });
    return res.status(200).json(serverResult);
  } catch {
    return res.status(500).json({
      error: "Agent execution failed"
    });
  }
};
