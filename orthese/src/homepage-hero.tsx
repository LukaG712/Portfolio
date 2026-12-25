import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";

import GlowLinkButton from "@/components/orthese/glow-link-button";
import { ScrollOverHero } from "@/components/orthese/scroll-over-hero";
import "@/homepage-link-previews.css";

type Language = "en" | "nl";

const copy = {
  en: {
    eyebrow: "INDEPENDENT DESKTOP SOFTWARE",
    titleLead: "Focused tools for",
    titleAccent: "creative work.",
    description:
      "Gosseye (pronounced Goss-eye) is a family of focused desktop apps for interface design, design research, and reusable creative resources. Each product has its own purpose and remains independently useful.",
    action: "Meet the products",
    repositoryAction: "GitHub",
    caption: "CONCEPT STUDY — NOT A PRODUCT SCREENSHOT",
  },
  nl: {
    eyebrow: "ZELFSTANDIGE DESKTOPSOFTWARE",
    titleLead: "Gerichte tools voor",
    titleAccent: "creatief werk.",
    description:
      "Gosseye (zeg: Goss-eye) is een familie van gerichte desktopapps voor interfaceontwerp, ontwerpgericht onderzoek en herbruikbare creatieve bronnen. Elk product heeft een eigen doel en blijft zelfstandig bruikbaar.",
    action: "Ontdek de producten",
    repositoryAction: "GitHub",
    caption: "CONCEPTSTUDIE — GEEN PRODUCTSCREENSHOT",
  },
} satisfies Record<Language, Record<string, string>>;

function GosseyeHomepageHero() {
  const [language, setLanguage] = useState<Language>(
    document.documentElement.lang === "nl" ? "nl" : "en",
  );

  useEffect(() => {
    const onLanguageChange = (event: Event) => {
      const nextLanguage = (event as CustomEvent<{ language: Language }>).detail.language;
      setLanguage(nextLanguage);
    };
    document.addEventListener("orthese:languagechange", onLanguageChange);
    return () => document.removeEventListener("orthese:languagechange", onLanguageChange);
  }, []);

  const text = copy[language];

  return (
    <MotionConfig reducedMotion="user">
      <ScrollOverHero
        className="orthese-scroll-over-hero"
        eyebrow={
          <span className="orthese-hero-eyebrow">
            <span className="orthese-hero-status" aria-hidden="true" />
            {text.eyebrow}
          </span>
        }
        title={
          <>
            <span>{text.titleLead}</span>
            <span className="orthese-hero-title-accent">{text.titleAccent}</span>
          </>
        }
        description={text.description}
        actions={
          <>
            <GlowLinkButton label={text.action} href="#products" sound={false} />
            <GlowLinkButton
              label={text.repositoryAction}
              href="https://github.com/LukaG712/Gosseye"
              sound={false}
            />
          </>
        }
        media={
          <figure className="orthese-hero-art" aria-labelledby="hero-visual-caption">
            <div className="hero-workspace" aria-hidden="true">
              <div className="hero-workspace-toolbar">
                <span className="hero-window-dots"><i /><i /><i /></span>
                <span className="hero-toolbar-label" />
                <span className="hero-toolbar-state" />
              </div>
              <div className="hero-workspace-body">
                <div className="hero-tool-rail"><i /><i /><i /><i /><i /></div>
                <div className="hero-page-rail">
                  <span /><i className="hero-page-thumb" /><i className="hero-page-thumb" /><i className="hero-page-thumb" />
                </div>
                <div className="hero-canvas">
                  <div className="hero-canvas-heading"><i /><i /></div>
                  <div className="hero-canvas-feature">
                    <div className="hero-feature-art"><i /><i /><i /></div>
                    <div className="hero-feature-copy"><i /><i /><i /></div>
                  </div>
                  <div className="hero-canvas-cards"><i /><i /><i /></div>
                  <div className="hero-canvas-footer"><i /><i /></div>
                </div>
                <div className="hero-inspector"><i /><i /><i /><i /><i /><i /></div>
              </div>
            </div>
            <figcaption id="hero-visual-caption">
              <span>{text.caption}</span>
              <span aria-hidden="true">01 / 04</span>
            </figcaption>
          </figure>
        }
      />
    </MotionConfig>
  );
}

document.querySelectorAll<HTMLElement>("[data-scroll-over-hero]").forEach((mount) => {
  createRoot(mount).render(<GosseyeHomepageHero />);
});