import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";

import LinkPreviewDemo from "@/components/link-preview-demo";
import "@/tailwind.css";

const root = document.getElementById("root");

if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <MotionConfig reducedMotion="user">
        <LinkPreviewDemo />
      </MotionConfig>
    </React.StrictMode>,
  );
}