import { initBayerDitherBg } from "./webgl-effects.js";

function findPanel(root, id) {
  if (!id) return null;
  const panels = root.querySelectorAll("[id]");
  return [...panels].find((panel) => panel.id === id) || null;
}

function setExpanded(button, panel, expanded) {
  button.setAttribute("aria-expanded", String(expanded));
  button.closest("[data-pk-accordion-item]")?.classList.toggle("is-open", expanded);
  if (panel) panel.hidden = !expanded;
}

function activateTab(root, group, selectedTab) {
  group.querySelectorAll("[data-pk-tab]").forEach((tab) => {
    const active = tab === selectedTab;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = findPanel(root, tab.getAttribute("aria-controls"));
    if (panel) panel.hidden = !active;
  });
}

export function initPortfolioKit(root = document) {
  const controller = new AbortController();
  const { signal } = controller;
  const themeRoot = root.nodeType === 9 ? root.documentElement : root;
  const themeButtons = [...root.querySelectorAll("[data-pk-theme-toggle]")];
  const effectDisposers = [];

  function applyTheme(theme) {
    const nextTheme = theme === "light" ? "light" : "dark";
    themeRoot.setAttribute("data-theme", nextTheme);
    themeButtons.forEach((button) => {
      const label = button.querySelector("[data-pk-theme-label]");
      const nextLabel = nextTheme === "light" ? "Use dark theme" : "Use light theme";
      button.setAttribute("aria-label", nextLabel);
      button.setAttribute("aria-pressed", String(nextTheme === "light"));
      if (label) label.textContent = nextLabel;
    });
  }

  applyTheme(themeRoot.getAttribute("data-theme"));

  root.querySelectorAll("[data-pk-bayer-dither]").forEach((canvas) => {
    const effect = initBayerDitherBg(canvas, { themeRoot });
    effectDisposers.push(() => effect.dispose());
  });

  root.querySelectorAll("[data-pk-accordion]").forEach((group) => {
    group.querySelectorAll("[data-pk-accordion-trigger]").forEach((button) => {
      const panel = findPanel(root, button.getAttribute("aria-controls"));
      if (!panel) return;
      setExpanded(button, panel, button.getAttribute("aria-expanded") === "true");
    });
  });

  root.querySelectorAll("[data-pk-tabs]").forEach((group) => {
    const tabs = [...group.querySelectorAll("[data-pk-tab]")];
    if (!tabs.length) return;
    const selectedTab = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
    activateTab(root, group, selectedTab);
  });

  root.querySelectorAll("[data-pk-menu-toggle]").forEach((button) => {
    const menu = findPanel(root, button.getAttribute("aria-controls"));
    if (!menu) return;
    menu.classList.toggle("is-open", button.getAttribute("aria-expanded") === "true");
  });

  root.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const themeButton = target.closest("[data-pk-theme-toggle]");
    if (themeButton && root.contains(themeButton)) {
      applyTheme(themeRoot.getAttribute("data-theme") === "light" ? "dark" : "light");
      return;
    }

    const menuButton = target.closest("[data-pk-menu-toggle]");
    if (menuButton && root.contains(menuButton)) {
      const menu = findPanel(root, menuButton.getAttribute("aria-controls"));
      if (!menu) return;
      const expanded = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(expanded));
      menu.classList.toggle("is-open", expanded);
      return;
    }

    const accordionButton = target.closest("[data-pk-accordion-trigger]");
    if (accordionButton && root.contains(accordionButton)) {
      const panel = findPanel(root, accordionButton.getAttribute("aria-controls"));
      if (!panel) return;
      const group = accordionButton.closest("[data-pk-accordion]");
      const expanded = accordionButton.getAttribute("aria-expanded") !== "true";
      if (expanded && group?.hasAttribute("data-single-open")) {
        group.querySelectorAll("[data-pk-accordion-trigger]").forEach((otherButton) => {
          if (otherButton === accordionButton) return;
          const otherPanel = findPanel(root, otherButton.getAttribute("aria-controls"));
          setExpanded(otherButton, otherPanel, false);
        });
      }
      setExpanded(accordionButton, panel, expanded);
      return;
    }

    const tab = target.closest("[data-pk-tab]");
    if (tab && root.contains(tab)) {
      const group = tab.closest("[data-pk-tabs]");
      if (group) activateTab(root, group, tab);
      return;
    }

    const navLink = target.closest("[data-pk-menu] a");
    if (navLink && root.contains(navLink)) {
      const menu = navLink.closest("[data-pk-menu]");
      const button = [...root.querySelectorAll("[data-pk-menu-toggle]")]
        .find((toggle) => toggle.getAttribute("aria-controls") === menu.id);
      if (button) {
        button.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
      }
    }
  }, { signal });

  root.addEventListener("keydown", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (event.key === "Escape") {
      const menuButton = target.closest("[data-pk-menu-toggle]");
      const menu = menuButton
        ? findPanel(root, menuButton.getAttribute("aria-controls"))
        : target.closest("[data-pk-menu]");
      const toggle = menuButton || (menu && [...root.querySelectorAll("[data-pk-menu-toggle]")]
        .find((button) => button.getAttribute("aria-controls") === menu.id));
      if (menu?.classList.contains("is-open")) {
        toggle?.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
        toggle?.focus();
      }
      return;
    }

    const accordionButton = target.closest("[data-pk-accordion-trigger]");
    if (accordionButton) {
      const group = accordionButton.closest("[data-pk-accordion]");
      const buttons = [...(group?.querySelectorAll("[data-pk-accordion-trigger]") || [])];
      const index = buttons.indexOf(accordionButton);
      const nextIndex = event.key === "ArrowDown"
        ? (index + 1) % buttons.length
        : event.key === "ArrowUp"
          ? (index - 1 + buttons.length) % buttons.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? buttons.length - 1
              : -1;
      if (nextIndex >= 0) {
        event.preventDefault();
        buttons[nextIndex]?.focus();
      }
      return;
    }

    const tab = target.closest("[data-pk-tab]");
    if (!tab) return;
    const group = tab.closest("[data-pk-tabs]");
    const tabs = [...(group?.querySelectorAll("[data-pk-tab]") || [])];
    const index = tabs.indexOf(tab);
    const nextIndex = event.key === "ArrowRight"
      ? (index + 1) % tabs.length
      : event.key === "ArrowLeft"
        ? (index - 1 + tabs.length) % tabs.length
        : event.key === "Home"
          ? 0
          : event.key === "End"
            ? tabs.length - 1
            : -1;
    if (nextIndex >= 0) {
      event.preventDefault();
      activateTab(root, group, tabs[nextIndex]);
      tabs[nextIndex]?.focus();
    }
  }, { signal });

  return () => {
    controller.abort();
    effectDisposers.forEach((dispose) => dispose());
  };
}