import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { cn } from "../cn";

export interface TagInputProps {
  value: readonly string[];
  onValueChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function TagInput({
  value,
  onValueChange,
  placeholder = "Add tag...",
  maxTags,
  disabled = false,
  ariaLabel = "Tags",
  className
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (maxTags && value.length >= maxTags) return;
    if (value.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }
    onValueChange([...value, clean]);
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
      onValueChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-9 flex-wrap items-center gap-1.5 rounded-sm border border-border-strong bg-surface px-2.5 py-1.5",
        "focus-within:ring-1 focus-within:ring-ring",
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-foreground"
        >
          <span>{tag}</span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onValueChange(value.filter((t) => t !== tag))}
            aria-label={`Remove ${tag}`}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        disabled={disabled}
        aria-label={ariaLabel}
        placeholder={maxTags && value.length >= maxTags ? "" : placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => addTag(draft)}
        className="min-w-[110px] flex-1 bg-transparent font-mono text-xs text-foreground placeholder:text-dim-foreground focus:outline-none"
      />
    </div>
  );
}
