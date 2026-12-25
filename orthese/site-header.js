(() => {
  const toggle = document.getElementById("language-toggle");
  const productsMenu = document.querySelector(".nav-products");
  const setLanguage = (language) => {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-en][data-nl]").forEach((element) => {
      element.textContent = element.getAttribute(`data-${language}`);
    });
    toggle.querySelector(".language-code").textContent = language === "en" ? "NL" : "EN";
    toggle.setAttribute("aria-label", language === "en" ? "Switch language to Dutch" : "Schakel over naar Engels");
    document.dispatchEvent(new CustomEvent("orthese:languagechange", { detail: { language } }));
    try {
      localStorage.setItem("luka-bw-lang", language);
    } catch {}
  };

  let language = "en";
  try {
    if (localStorage.getItem("luka-bw-lang") === "nl") language = "nl";
  } catch {}
  setLanguage(language);
  toggle.addEventListener("click", () => setLanguage(document.documentElement.lang === "en" ? "nl" : "en"));
  productsMenu.querySelector("summary").addEventListener("click", (event) => {
    if (event.detail > 0 && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      event.preventDefault();
      productsMenu.open = true;
    }
  });
  productsMenu.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", () => {
      productsMenu.open = false;
    });
  });
  productsMenu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && productsMenu.open) {
      productsMenu.open = false;
      productsMenu.querySelector("summary").focus();
    }
  });

  const libraryDropdown = document.querySelector("[data-library-dropdown]");
  const trigger = libraryDropdown.querySelector(".nav-dropdown-trigger button");
  const panel = libraryDropdown.querySelector(".nav-dropdown-panel");
  const links = [...panel.querySelectorAll(".nav-dropdown-link")];
  const preview = panel.querySelector(".nav-dropdown-preview");
  const previewTitle = panel.querySelector("[data-preview-title]");
  const header = document.querySelector(".site-header");
  let openReason = null;
  let previewUpdate = 0;
  let menuCloseTimer = 0;
  let menuHandoffVersion = 0;

  const cancelMenuClose = () => {
    window.clearTimeout(menuCloseTimer);
    menuCloseTimer = 0;
  };

  const withMenuHandoff = (switching, update) => {
    if (!switching) {
      update();
      return;
    }

    const version = ++menuHandoffVersion;
    header.classList.add("is-menu-handoff");
    update();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (version === menuHandoffVersion) header.classList.remove("is-menu-handoff");
    }));
  };

  const updatePreview = (link) => {
    if (!link) return;
    const title = link.querySelector(".nav-dropdown-link-label").textContent.trim();
    if (preview.dataset.preview === link.dataset.preview && previewTitle.textContent === title) return;
    const update = ++previewUpdate;
    preview.classList.add("is-switching");
    const applyUpdate = () => {
      if (update !== previewUpdate) return;
      preview.dataset.preview = link.dataset.preview;
      previewTitle.textContent = title;
      requestAnimationFrame(() => {
        if (update === previewUpdate) preview.classList.remove("is-switching");
      });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) applyUpdate();
    else window.setTimeout(applyUpdate, 90);
  };

  const openDropdown = (reason = "explicit") => {
    cancelMenuClose();
    const activeLink = links.find((link) => link.matches(":hover, :focus")) || links[0];
    updatePreview(activeLink);
    withMenuHandoff(productsMenu.open, () => {
      productsMenu.open = false;
      if (!libraryDropdown.classList.contains("is-open")) openReason = reason;
      libraryDropdown.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      panel.setAttribute("aria-hidden", "false");
      panel.inert = false;
    });
  };

  const closeDropdown = () => {
    cancelMenuClose();
    libraryDropdown.classList.remove("is-open");
    openReason = null;
    trigger.setAttribute("aria-expanded", "false");
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
  };

  productsMenu.addEventListener("toggle", () => {
    if (productsMenu.open) {
      withMenuHandoff(libraryDropdown.classList.contains("is-open"), closeDropdown);
    }
  });

  const scheduleMenuClose = () => {
    cancelMenuClose();
    menuCloseTimer = window.setTimeout(() => {
      menuCloseTimer = 0;
      if (!productsMenu.contains(document.activeElement) && !productsMenu.matches(":hover")) {
        productsMenu.open = false;
      }
      if (!libraryDropdown.contains(document.activeElement) && !libraryDropdown.matches(":hover")) {
        closeDropdown();
      }
    }, 140);
  };

  productsMenu.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    cancelMenuClose();
    withMenuHandoff(libraryDropdown.classList.contains("is-open"), () => {
      productsMenu.open = true;
      closeDropdown();
    });
  });
  productsMenu.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch" && !productsMenu.contains(document.activeElement)) scheduleMenuClose();
  });
  libraryDropdown.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") openDropdown("hover");
  });
  libraryDropdown.addEventListener("pointerleave", () => {
    if (!libraryDropdown.contains(document.activeElement)) scheduleMenuClose();
  });
  productsMenu.addEventListener("focusin", cancelMenuClose);
  libraryDropdown.addEventListener("focusin", cancelMenuClose);
  productsMenu.addEventListener("focusout", (event) => {
    if (!productsMenu.contains(event.relatedTarget) && !productsMenu.matches(":hover")) scheduleMenuClose();
  });

  let previousScrollY = window.scrollY;
  let scrollFrame = 0;
  const setHeaderHidden = (hidden) => {
    if (hidden && header.contains(document.activeElement)) return;
    header.classList.toggle("is-hidden", hidden);
    header.inert = hidden;
    if (hidden) {
      closeDropdown();
      productsMenu.open = false;
    }
  };

  window.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - previousScrollY;
      if (currentScrollY <= 8) setHeaderHidden(false);
      else if (scrollDelta > 6) setHeaderHidden(true);
      else if (scrollDelta < -6) setHeaderHidden(false);
      if (currentScrollY <= 8 || Math.abs(scrollDelta) > 6) previousScrollY = currentScrollY;
      scrollFrame = 0;
    });
  }, { passive: true });

  trigger.addEventListener("click", (event) => {
    if (openReason === "hover" && event.detail !== 0) return;
    if (trigger.getAttribute("aria-expanded") === "true") closeDropdown();
    else openDropdown();
  });
  libraryDropdown.addEventListener("focusout", (event) => {
    if (!libraryDropdown.contains(event.relatedTarget) && !libraryDropdown.matches(":hover")) scheduleMenuClose();
  });
  links.forEach((link) => {
    link.addEventListener("pointerenter", () => updatePreview(link));
    link.addEventListener("focus", () => updatePreview(link));
    link.addEventListener("click", closeDropdown);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!libraryDropdown.contains(event.target)) closeDropdown();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && libraryDropdown.classList.contains("is-open")) {
      const restoreFocus = libraryDropdown.contains(document.activeElement);
      closeDropdown();
      if (restoreFocus) trigger.focus();
    }
  });
})();