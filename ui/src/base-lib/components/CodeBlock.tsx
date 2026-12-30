import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../cn";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language,
  filename,
  showLineNumbers = false,
  className
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Ignore clipboard failures in restricted environments
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn("overflow-hidden rounded-md border border-border bg-surface", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-elevated/60 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0 font-mono text-[11px]">
          {filename && <span className="text-foreground truncate">{filename}</span>}
          {language && (
            <span className="uppercase tracking-wider text-dim-foreground">{language}</span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied code" : "Copy code"}
          className="inline-flex h-6 items-center gap-1 rounded-sm border border-border bg-surface px-2 font-mono text-[10px] text-foreground hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-success" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="m-0 overflow-x-auto p-3 font-mono text-xs leading-6 text-foreground">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex">
              {showLineNumbers && (
                <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-[10px] text-dim-foreground tabular-nums">
                  {i + 1}
                </span>
              )}
              <span className="whitespace-pre">{line}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
