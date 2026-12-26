import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { Button } from "./Button";
import { OdometerText } from "./OdometerText";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>, item: NavItem) => void;
}

export interface NavbarProps {
  brand: ReactNode;
  brandHref?: string;
  brandAvatarSrc?: string;
  brandAvatarAlt?: string;
  items: NavItem[];
  activeId?: string;
  actions?: ReactNode;
  statusText?: string;
  sticky?: boolean;
  className?: string;
}

export function Navbar({
  brand,
  brandHref = "/",
  brandAvatarSrc,
  brandAvatarAlt = "",
  items,
  activeId,
  actions,
  statusText,
  sticky = false,
  className = ""
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerId = useId();

  return (
    <header
      className={`gui-navbar ${sticky ? "gui-navbar--sticky" : ""} ${className}`.trim()}
    >
      <div className="gui-navbar-inner">
        <a className="gui-navbar-brand" href={brandHref}>
          {brandAvatarSrc && (
            <img
              src={brandAvatarSrc}
              alt={brandAvatarAlt}
              width={18}
              height={18}
              decoding="async"
              className="gui-navbar-avatar"
            />
          )}
          <span>{brand}</span>
        </a>

        <nav className="gui-navbar-nav" aria-label="Primary navigation">
          <ul className="gui-navbar-list">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="gui-navbar-link"
                    aria-current={isActive ? "page" : undefined}
                    onClick={(event) => item.onClick?.(event, item)}
                  >
                    <OdometerText text={item.label} />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="gui-navbar-right">
          {statusText && (
            <span className="gui-navbar-status">
              <span className="gui-ping-wrap" aria-hidden="true">
                <span className="gui-ping-ring" />
                <span className="gui-ping-core" />
              </span>
              <span>{statusText}</span>
            </span>
          )}
          {actions}
          <Button
            variant="ghost"
            size="sm"
            className="gui-navbar-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Toggle navigation menu"}
            aria-expanded={menuOpen}
            aria-controls={drawerId}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "Close" : "Menu"}
          </Button>
        </div>
      </div>

      <div id={drawerId} className={`gui-navbar-drawer ${menuOpen ? "is-open" : ""}`}>
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              className="gui-navbar-link"
              aria-current={isActive ? "page" : undefined}
              onClick={(event) => {
                item.onClick?.(event, item);
                setMenuOpen(false);
              }}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </header>
  );
}
