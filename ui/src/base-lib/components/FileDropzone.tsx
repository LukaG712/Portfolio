import { useId, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "../cn";

export interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  onFilesChange?: (files: File[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export function FileDropzone({
  accept,
  multiple = true,
  maxFiles = 5,
  onFilesChange,
  label = "Drop files here or browse",
  hint = "Supports drag & drop or keyboard selection",
  disabled = false,
  className
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const applyFiles = (incoming: FileList | null) => {
    if (!incoming || disabled) return;
    const next = Array.from(incoming).slice(0, multiple ? maxFiles : 1);
    setFiles(next);
    onFilesChange?.(next);
  };

  const removeFile = (idx: number) => {
    const next = files.filter((_, i) => i !== idx);
    setFiles(next);
    onFilesChange?.(next);
  };

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={label}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          applyFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center rounded-md border border-dashed px-4 py-6 text-center transition-colors cursor-pointer",
          "focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
          dragging
            ? "border-signal bg-surface-elevated"
            : "border-border-strong bg-surface hover:bg-surface-elevated/50",
          disabled && "opacity-45 cursor-not-allowed"
        )}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => applyFiles(e.target.files)}
          className="sr-only"
        />
        <Upload className="mb-2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <div className="text-xs font-medium text-foreground">{label}</div>
        <div className="mt-0.5 font-mono text-[11px] text-dim-foreground">{hint}</div>
      </div>

      {files.length > 0 && (
        <ul className="m-0 list-none divide-y divide-border rounded-md border border-border bg-surface p-0">
          {files.map((file, idx) => (
            <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="min-w-0 font-mono text-xs text-foreground truncate">
                {file.name}
                <span className="ml-2 text-[11px] text-dim-foreground tabular-nums">
                  {Math.max(1, Math.round(file.size / 1024))} KB
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                aria-label={`Remove ${file.name}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-surface-elevated hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
