import { useState } from "react";
import { Button } from "./Button";

export interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = "tsx" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="gui-codeblock">
      <div className="gui-codeblock-head">
        <span>{language.toUpperCase()}</span>
        <Button size="sm" variant="ghost" onClick={handleCopy}>
          {copied ? "Copied ✓" : "Copy"}
        </Button>
      </div>
      <pre className="gui-codeblock-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
