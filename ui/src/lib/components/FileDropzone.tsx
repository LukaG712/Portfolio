import { useId, useRef, useState, type DragEvent } from "react";

export interface FileDropzoneProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileDropzone({
  files,
  onFilesChange,
  accept,
  multiple = true,
  label = "Drop files here or click to browse"
}: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const handleIncoming = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const next = Array.from(incoming);
    onFilesChange(multiple ? [...files, ...next] : next.slice(0, 1));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    handleIncoming(event.dataTransfer.files);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        className={`gui-dropzone ${dragging ? "gui-dropzone--drag" : ""}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          style={{ display: "none" }}
          onChange={(e) => handleIncoming(e.target.files)}
        />
        <strong style={{ fontSize: 13.5 }}>{label}</strong>
        <span style={{ fontSize: 12, color: "var(--ui-ink-muted)" }}>
          {accept ? `Accepted: ${accept}` : "Any file type"}
        </span>
      </div>

      {files.length > 0 && (
        <ul className="gui-dropzone-list">
          {files.map((file, idx) => (
            <li key={`${file.name}-${idx}`} className="gui-dropzone-item">
              <span>
                {file.name} ({formatBytes(file.size)})
              </span>
              <button
                type="button"
                className="gui-tag-remove"
                aria-label={`Remove ${file.name}`}
                onClick={() => onFilesChange(files.filter((_, i) => i !== idx))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
