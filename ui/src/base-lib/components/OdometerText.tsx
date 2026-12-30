import { cn } from "../cn";

export interface OdometerTextProps {
  text: string;
  className?: string;
}

export function OdometerText({ text, className }: OdometerTextProps) {
  return (
    <span
      className={cn(
        "group relative inline-flex h-[1.2em] cursor-pointer overflow-hidden align-bottom font-mono leading-[1.2]",
        className
      )}
    >
      <span className="inline-flex flex-col transition-transform duration-200 ease-out group-hover:-translate-y-1/2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        <span className="block">{text}</span>
        <span aria-hidden="true" className="block">
          {text}
        </span>
      </span>
    </span>
  );
}
