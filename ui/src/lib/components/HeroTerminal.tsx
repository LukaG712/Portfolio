import { useState, type FormEvent } from "react";
import { Button } from "./Button";

export interface TerminalCommand {
  name: string;
  output: string;
}

export interface HeroTerminalProps {
  title?: string;
  prompt?: string;
  initialLog?: string;
  commands: TerminalCommand[];
  className?: string;
}

interface LogEntry {
  text: string;
  dim?: boolean;
}

export function HeroTerminal({
  title = "TERMINAL // GOSSEYE-UI",
  prompt = "~/ui >",
  initialLog = "Initialized. Click a command chip or type 'help'.",
  commands,
  className = ""
}: HeroTerminalProps) {
  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([{ text: initialLog, dim: true }]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setLogs([]);
      return;
    }

    if (cmd === "help") {
      const available = commands.map((c) => c.name).join(" · ");
      setLogs((prev) => [
        ...prev,
        { text: `${prompt} ${raw}`, dim: true },
        { text: `Commands: ${available} · clear` }
      ]);
      return;
    }

    const match = commands.find((c) => c.name.toLowerCase() === cmd);
    setLogs((prev) => [
      ...prev,
      { text: `${prompt} ${raw}`, dim: true },
      { text: match ? match.output : `Unknown command '${cmd}'. Try 'help'.` }
    ]);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    runCommand(input);
    setInput("");
  };

  return (
    <div
      className={`gui-hero-terminal ${className}`.trim()}
      role="region"
      aria-label={title}
    >
      <div className="gui-hero-term-head">
        <span>{title}</span>
        <span>INTERACTIVE SHELL</span>
      </div>

      <div className="gui-hero-term-log" aria-live="polite">
        {logs.map((entry, idx) => (
          <div
            key={idx}
            className={entry.dim ? "gui-hero-term-line--dim" : undefined}
          >
            {entry.text}
          </div>
        ))}
      </div>

      <form className="gui-hero-term-form" onSubmit={handleSubmit}>
        <span className="gui-hero-term-prompt" aria-hidden="true">
          {prompt}
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="help"
          aria-label="Terminal command input"
          className="gui-hero-term-input"
        />
      </form>

      <div className="gui-hero-term-chips">
        <Button size="sm" variant="secondary" onClick={() => runCommand("help")}>
          help
        </Button>
        {commands.map((c) => (
          <Button
            key={c.name}
            size="sm"
            variant="ghost"
            onClick={() => runCommand(c.name)}
          >
            {c.name}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => runCommand("clear")}>
          clear
        </Button>
      </div>
    </div>
  );
}
