import { useState } from "react";
import { cn } from "../cn";

export interface AuthCardProps {
  onSubmit?: (payload: { mode: "signin" | "signup"; email: string }) => void;
  className?: string;
}

export function AuthCard({ onSubmit, className }: AuthCardProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubmit?.({ mode, email: email.trim() });
    setSubmitted(`${mode === "signin" ? "Signed in" : "Account created"} as ${email.trim()}`);
  };

  return (
    <div className={cn("w-full max-w-sm rounded-md border border-border bg-surface p-5", className)}>
      <div className="mb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim-foreground">
          WORKSPACE AUTH
        </div>
        <h3 className="m-0 mt-1 text-base font-semibold text-foreground">
          {mode === "signin" ? "Sign in to Board UI" : "Create workspace account"}
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          type="button"
          onClick={() => setSubmitted("OAuth flow: GitHub")}
          className="h-8 rounded-sm border border-border-strong bg-surface-elevated font-mono text-xs text-foreground hover:bg-surface-hover cursor-pointer"
        >
          GitHub
        </button>
        <button
          type="button"
          onClick={() => setSubmitted("OAuth flow: Google")}
          className="h-8 rounded-sm border border-border-strong bg-surface-elevated font-mono text-xs text-foreground hover:bg-surface-hover cursor-pointer"
        >
          Google
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block">
          <span className="font-mono text-[11px] text-muted-foreground">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1 h-9 w-full rounded-sm border border-border-strong bg-surface-elevated px-2.5 font-mono text-xs text-foreground placeholder:text-dim-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[11px] text-muted-foreground">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 h-9 w-full rounded-sm border border-border-strong bg-surface-elevated px-2.5 font-mono text-xs text-foreground placeholder:text-dim-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </label>
        <button
          type="submit"
          className="h-9 w-full rounded-sm bg-accent font-mono text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
        >
          {mode === "signin" ? "Continue with Email" : "Create Account"}
        </button>
      </form>

      {submitted && (
        <div className="mt-3 rounded-sm border border-border bg-surface-elevated px-2.5 py-1.5 font-mono text-[11px] text-success">
          {submitted}
        </div>
      )}

      <div className="mt-4 border-t border-border pt-3 text-center font-mono text-[11px] text-muted-foreground">
        {mode === "signin" ? "Need an account?" : "Already registered?"}{" "}
        <button
          type="button"
          onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
          className="text-foreground underline cursor-pointer"
        >
          {mode === "signin" ? "Sign up" : "Sign in"}
        </button>
      </div>
    </div>
  );
}
