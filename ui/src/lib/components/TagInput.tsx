import { useState, type KeyboardEvent } from "react";

export interface TagInputProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  label?: string;
}

export function TagInput({
  tags,
  onTagsChange,
  placeholder = "Add tag and press Enter...",
  maxTags,
  label = "Tags"
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (tags.includes(clean)) {
      setDraft("");
      return;
    }
    if (maxTags !== undefined && tags.length >= maxTags) return;
    onTagsChange([...tags, clean]);
    setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(draft);
    } else if (event.key === "Backspace" && !draft && tags.length > 0) {
      onTagsChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="gui-tag-input">
      {tags.map((tag) => (
        <span key={tag} className="gui-tag-chip">
          <span>{tag}</span>
          <button
            type="button"
            className="gui-tag-remove"
            aria-label={`Remove ${tag}`}
            onClick={() => onTagsChange(tags.filter((t) => t !== tag))}
          >
            ×
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        aria-label={label}
        placeholder={placeholder}
        className="gui-tag-field"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
