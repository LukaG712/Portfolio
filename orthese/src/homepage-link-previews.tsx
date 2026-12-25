import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";

import { LinkPreview } from "@/components/ui/link-preview";
import "@/homepage-link-previews.css";

const language = document.documentElement.lang === "nl" ? "nl" : "en";

document.querySelectorAll<HTMLAnchorElement>("a[data-link-preview]").forEach((link) => {
  const label = link.querySelector<HTMLElement>("[data-en][data-nl]");
  const decoration = link.querySelector<HTMLElement>("[aria-hidden='true']");
  const englishLabel = label?.getAttribute("data-en") ?? label?.textContent ?? "";
  const dutchLabel = label?.getAttribute("data-nl") ?? englishLabel;
  const mount = document.createElement("span");
  mount.className = "link-preview-mount";
  link.replaceWith(mount);

  createRoot(mount).render(
    <MotionConfig reducedMotion="user">
      <LinkPreview
        url={link.href}
        target={link.target}
        rel={link.rel}
        className={`${link.className} !text-inherit`}
      >
        <span data-en={englishLabel} data-nl={dutchLabel}>
          {language === "nl" ? dutchLabel : englishLabel}
        </span>
        {decoration ? <span aria-hidden="true">{decoration.textContent}</span> : null}
      </LinkPreview>
    </MotionConfig>,
  );
});