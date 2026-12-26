import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface PopoverProps {
  trigger: ReactNode;
  content: ReactNode;
  align?: "start" | "end";
}

export function Popover({ trigger, content, align = "start" }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="gui-popover-wrap">
      <button
        type="button"
        className="gui-btn gui-btn--secondary gui-btn--md"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((p) => !p)}
      >
        {trigger}
      </button>

      {open && (
        <div id={panelId} className={`gui-popover gui-popover--${align}`}>
          {content}
        </div>
      )}
    </div>
  );
}
