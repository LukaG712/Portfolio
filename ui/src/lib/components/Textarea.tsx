import { forwardRef, type TextareaHTMLAttributes } from "react";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, showCount = false, value, maxLength, className = "", ...rest },
  ref
) {
  const isInvalid =
    invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";
  const length = typeof value === "string" ? value.length : 0;

  return (
    <div className="gui-textarea-wrap">
      <textarea
        ref={ref}
        value={value}
        maxLength={maxLength}
        className={`gui-textarea ${isInvalid ? "gui-textarea--invalid" : ""} ${className}`.trim()}
        {...rest}
      />
      {showCount && (
        <span className="gui-textarea-count">
          {length}
          {maxLength !== undefined ? ` / ${maxLength}` : ""}
        </span>
      )}
    </div>
  );
});
