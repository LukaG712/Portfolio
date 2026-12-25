"use client";

import * as React from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

export interface ScrollOverHeroProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  media?: React.ReactNode;
  scrollLength?: string;
  className?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
const TITLE_PT = 96;
const PEEK_GAP = 24;
const MIN_PEEK = 120;

function TitleStack({
  eyebrow,
  title,
  description,
  actions,
}: Pick<ScrollOverHeroProps, "eyebrow" | "title" | "description" | "actions">) {
  return (
    <div className="flex flex-col items-center px-6 text-center">
      {eyebrow && <div className="mb-5">{eyebrow}</div>}
      <h1 className="mx-auto max-w-3xl text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
        {title}
      </h1>
      {description && (
        <p className="mx-auto mt-5 max-w-xl text-balance text-base text-muted-foreground md:mt-6 md:text-lg">
          {description}
        </p>
      )}
      {actions && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}

function MediaFrame({ children }: { children?: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-[0_40px_120px_-30px_rgba(0,0,0,0.45)] ring-1 ring-border/40">
      {children ?? (
        <div className="flex aspect-video w-full items-center justify-center bg-muted">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
            Replace media
          </span>
        </div>
      )}
    </div>
  );
}

export function ScrollOverHero({
  eyebrow,
  title,
  description,
  actions,
  media,
  scrollLength = "220vh",
  className,
}: ScrollOverHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);
  const scrollYProgress = useMotionValue(0);
  const [state, setState] = React.useState<{
    mode: "stacked" | "overlap";
    peek: number;
  }>({ mode: "stacked", peek: 0 });

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion) {
      setState({ mode: "stacked", peek: 0 });
      return;
    }
    const win = sectionRef.current?.ownerDocument.defaultView ?? window;
    const measure = () => {
      const el = titleRef.current;
      if (!el) return;
      const titleBottom = TITLE_PT + el.offsetHeight;
      if (titleBottom > win.innerHeight - MIN_PEEK) {
        setState((s) =>
          s.mode === "stacked" ? s : { mode: "stacked", peek: 0 },
        );
      } else {
        const peek = Math.round(titleBottom + PEEK_GAP);
        setState((s) =>
          s.mode === "overlap" && s.peek === peek
            ? s
            : { mode: "overlap", peek },
        );
      }
    };
    measure();
    win.addEventListener("resize", measure);
    return () => win.removeEventListener("resize", measure);
  }, [prefersReducedMotion]);

  useIsomorphicLayoutEffect(() => {
    if (state.mode !== "overlap") return;
    const el = sectionRef.current;
    if (!el) return;
    const win = el.ownerDocument.defaultView ?? window;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const denom = rect.height || 1;
      scrollYProgress.set(Math.min(1, Math.max(0, -rect.top / denom)));
    };
    const onScroll = () => {
      if (!raf) raf = win.requestAnimationFrame(update);
    };
    update();
    win.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("resize", onScroll);
    return () => {
      win.removeEventListener("scroll", onScroll);
      win.removeEventListener("resize", onScroll);
      if (raf) win.cancelAnimationFrame(raf);
    };
  }, [state.mode, scrollYProgress]);

  const titleOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const titleScale = useTransform(scrollYProgress, [0, 0.35], [1, 0.92]);
  const titleY = useTransform(scrollYProgress, [0, 0.35], [0, -48]);
  const mediaY = useTransform(
    scrollYProgress,
    [0, 0.5],
    [`${state.peek}px`, "0px"],
  );
  const mediaScale = useTransform(scrollYProgress, [0, 0.5], [0.95, 1]);

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      className={cn("relative w-full bg-background", className)}
      style={state.mode === "overlap" ? { height: scrollLength } : undefined}
    >
      {state.mode === "overlap" ? (
        <div className="sticky top-0 h-screen overflow-hidden [mask-image:linear-gradient(to_bottom,black_82%,transparent)]">
          <motion.div
            style={{ opacity: titleOpacity, scale: titleScale, y: titleY }}
            className="absolute inset-x-0 top-0 z-0 pt-24"
          >
            <div ref={titleRef}>
              <TitleStack
                eyebrow={eyebrow}
                title={title}
                description={description}
                actions={actions}
              />
            </div>
          </motion.div>
          <motion.div
            style={{ y: mediaY, scale: mediaScale }}
            className="absolute inset-x-0 top-0 z-10 mx-auto h-full w-full max-w-5xl px-4 sm:px-6 lg:max-w-6xl"
          >
            <MediaFrame>{media}</MediaFrame>
          </motion.div>
        </div>
      ) : (
        <div className="py-20 md:py-28">
          <div ref={titleRef}>
            <TitleStack
              eyebrow={eyebrow}
              title={title}
              description={description}
              actions={actions}
            />
          </div>
          <div className="mx-auto mt-12 w-full max-w-5xl px-4 sm:px-6 md:mt-14 lg:max-w-6xl">
            <MediaFrame>{media}</MediaFrame>
          </div>
        </div>
      )}
    </section>
  );
}

export default ScrollOverHero;