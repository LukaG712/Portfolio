import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";

import { WordmarkFooter } from "@/components/orthese/wordmark-footer";

document.querySelectorAll<HTMLElement>("[data-wordmark-footer]").forEach((mount) => {
  createRoot(mount).render(
    <MotionConfig reducedMotion="user">
      <WordmarkFooter brandName="Gosseye" />
    </MotionConfig>,
  );
});