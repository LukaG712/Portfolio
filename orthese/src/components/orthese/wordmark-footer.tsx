import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { motion } from "motion/react";

interface WordmarkFooterProps {
  brandName?: string;
}

const STYLE = `
.wf {
  --wf-bg: #161618;
  --wf-line: rgba(255, 255, 255, 0.07);
}
.dark .wf,
[data-theme="dark"] .wf {
  --wf-bg: #111113;
  --wf-line: rgba(255, 255, 255, 0.08);
}
`;

const VMASK = "linear-gradient(to bottom, black 0%, black 38%, rgba(0,0,0,.55) 76%, rgba(0,0,0,.30) 100%)";

function makeShine(x: number, y: number): string {
  return `radial-gradient(ellipse 100% 100% at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(255,255,255,.88) 0%, rgba(255,255,255,.62) 24%, rgba(255,255,255,.34) 50%, rgba(255,255,255,.16) 100%)`;
}

export function WordmarkFooter({ brandName = "Orthese" }: WordmarkFooterProps) {
  const [inView, setInView] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const hovering = useRef(false);
  const curX = useRef(50);
  const curY = useRef(30);
  const tgtX = useRef(50);
  const tgtY = useRef(30);
  const raf = useRef(0);

  const paint = useCallback(() => {
    curX.current += (tgtX.current - curX.current) * 0.1;
    curY.current += (tgtY.current - curY.current) * 0.1;

    if (textRef.current) {
      textRef.current.style.backgroundImage = makeShine(curX.current, curY.current);
    }

    const dx = Math.abs(tgtX.current - curX.current);
    const dy = Math.abs(tgtY.current - curY.current);

    if (hovering.current || dx > 0.05 || dy > 0.05) {
      raf.current = requestAnimationFrame(paint);
    }
  }, []);

  const onMove = useCallback((event: MouseEvent<HTMLElement>) => {
    const bounds = footerRef.current?.getBoundingClientRect();
    if (!bounds) return;

    tgtX.current = ((event.clientX - bounds.left) / bounds.width) * 100;
    tgtY.current = ((event.clientY - bounds.top) / bounds.height) * 100;

    if (!hovering.current) {
      hovering.current = true;
      raf.current = requestAnimationFrame(paint);
    }
  }, [paint]);

  const onLeave = useCallback(() => {
    hovering.current = false;
    tgtX.current = 50;
    tgtY.current = 30;
    raf.current = requestAnimationFrame(paint);
  }, [paint]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      <footer
        ref={footerRef}
        className="wf"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{
          position: "relative",
          width: "100%",
          overflow: "hidden",
          background: "var(--wf-bg)",
          height: "clamp(100px, 15.5vw, 215px)",
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          cursor: "pointer",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "clamp(10px, 2vw, 24px)",
            padding: "clamp(20px, 3vw, 40px) clamp(24px, 4vw, 56px)",
            pointerEvents: "none",
          }}
        >
          <span
            ref={textRef}
            style={{
              fontSize: "clamp(64px, 17vw, 240px)",
              fontWeight: 700,
              letterSpacing: "-0.05em",
              lineHeight: 1,
              backgroundImage: makeShine(50, 30),
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              maskImage: VMASK,
              WebkitMaskImage: VMASK,
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
          >
            {brandName}
          </span>
        </motion.div>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "clamp(10px, 1.5vw, 22px)",
            height: 0.5,
            background: "var(--wf-line)",
            pointerEvents: "none",
          }}
        />
      </footer>
    </>
  );
}