const themeToggle = document.querySelector(".theme-toggle");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const themeStorageKey = "portfolio-theme";

function updateThemeButton(theme) {
  if (!themeToggle) return;

  const isDark = theme === "dark";
  const language = document.documentElement.lang;
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    language === "nl"
      ? isDark
        ? "Lichte modus inschakelen"
        : "Donkere modus inschakelen"
      : isDark
        ? "Enable light mode"
        : "Enable dark mode",
  );
}

function setTheme(theme, persist = false) {
  const selected = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = selected;
  document.documentElement.dataset.colorMode = selected;
  if (themeColorMeta) {
    themeColorMeta.content = selected === "dark" ? "#0d1117" : "#ffffff";
  }
  updateThemeButton(selected);

  if (persist) {
    try {
      localStorage.setItem(themeStorageKey, selected);
    } catch {
      // Theme selection remains active for this page view.
    }
  }
}

let initialTheme;
try {
  initialTheme = localStorage.getItem(themeStorageKey);
} catch {
  initialTheme = null;
}

if (initialTheme !== "dark" && initialTheme !== "light") {
  initialTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
setTheme(initialTheme);

let scrollFrameRequested = false;
function updateScrollProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  document.documentElement.style.setProperty("--scroll-progress", String(progress));
  scrollFrameRequested = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollFrameRequested) {
      scrollFrameRequested = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  },
  { passive: true },
);
window.addEventListener("load", updateScrollProgress, { once: true });
window.addEventListener("resize", updateScrollProgress, { passive: true });
updateScrollProgress();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme, true);
  });
}

new MutationObserver(() => updateThemeButton(document.documentElement.dataset.theme))
  .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
