import { useState } from "react";
import { cn } from "../cn";

export interface SettingsPanelProps {
  className?: string;
}

export function SettingsPanel({ className }: SettingsPanelProps) {
  const [tab, setTab] = useState<"general" | "limits" | "keys">("general");
  const [workspaceName, setWorkspaceName] = useState("gosseye-prod");
  const [strictCsp, setStrictCsp] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className={cn("rounded-md border border-border bg-surface overflow-hidden", className)}>
      <div className="flex items-center gap-1 border-b border-border bg-surface-elevated/50 px-3 pt-2">
        {(["general", "limits", "keys"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "px-3 py-2 font-mono text-xs capitalize border-b-2 transition-colors cursor-pointer",
              tab === t
                ? "border-signal text-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        {tab === "general" && (
          <div className="space-y-3">
            <label className="block">
              <span className="font-mono text-[11px] text-muted-foreground">Workspace Slug</span>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="mt-1 h-8 w-full max-w-xs rounded-sm border border-border-strong bg-surface-elevated px-2.5 font-mono text-xs text-foreground"
              />
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={strictCsp}
                onChange={(e) => setStrictCsp(e.target.checked)}
                className="h-4 w-4 accent-signal"
              />
              <span className="font-mono text-xs text-foreground">Enforce strict script-src CSP</span>
            </label>
          </div>
        )}

        {tab === "limits" && (
          <div className="font-mono text-xs text-muted-foreground space-y-1.5">
            <div>Daily Token Cap: <strong className="text-foreground">500,000</strong></div>
            <div>Rate Limit: <strong className="text-foreground">20 req / min</strong></div>
          </div>
        )}

        {tab === "keys" && (
          <div className="font-mono text-xs text-muted-foreground">
            Active Key: <code className="text-foreground">brd_live_••••••••49a2</code>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="font-mono text-[11px] text-success">{saved ? "Saved ✓" : ""}</span>
          <button
            type="button"
            onClick={handleSave}
            className="h-8 rounded-sm bg-accent px-3 font-mono text-xs font-medium text-accent-foreground cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
