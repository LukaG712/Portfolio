import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode
} from "react";
import { Kbd } from "./Kbd";

export interface DropdownMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownMenuItem[];
  align?: "start" | "end";
}

export function DropdownMenu({
  trigger,
  items,
  align = "start"
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % items.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const item = items[activeIndex];
      if (item && !item.disabled) {
        setOpen(false);
        item.onSelect();
      }
    }
  };

  return (
    <div ref={wrapRef} className="gui-menu-wrap" onKeyDown={handleKeyDown}>
      <button
        type="button"
        className="gui-btn gui-btn--secondary gui-btn--md"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((p) => !p)}
      >
        {trigger}
      </button>

      {open && (
        <ul id={menuId} role="menu" className={`gui-menu gui-menu--${align}`}>
          {items.map((item, idx) => (
            <li key={item.id} role="none">
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={`gui-menu-item ${
                  idx === activeIndex ? "gui-menu-item--active" : ""
                } ${item.tone === "danger" ? "gui-menu-item--danger" : ""}`.trim()}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
              >
                <span>{item.label}</span>
                {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
