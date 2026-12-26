import {
  cloneElement,
  useId,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode
} from "react";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export interface TooltipProps {
  content: ReactNode;
  placement?: TooltipPlacement;
  children: ReactElement<{
    "aria-describedby"?: string;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    onBlur?: () => void;
    onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  }>;
}

export function Tooltip({
  content,
  placement = "top",
  children
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  const trigger = cloneElement(children, {
    "aria-describedby": open ? tooltipId : undefined,
    onMouseEnter: () => {
      children.props.onMouseEnter?.();
      setOpen(true);
    },
    onMouseLeave: () => {
      children.props.onMouseLeave?.();
      setOpen(false);
    },
    onFocus: () => {
      children.props.onFocus?.();
      setOpen(true);
    },
    onBlur: () => {
      children.props.onBlur?.();
      setOpen(false);
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      children.props.onKeyDown?.(event);
      if (event.key === "Escape") setOpen(false);
    }
  });

  return (
    <span className="gui-tooltip-wrap">
      {trigger}
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`gui-tooltip gui-tooltip--${placement}`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
