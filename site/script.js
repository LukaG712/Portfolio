const languageButtons = document.querySelectorAll("[data-language]");
const localizedElements = document.querySelectorAll("[data-nl][data-en]");
const localizedImages = document.querySelectorAll("img[data-alt-nl][data-alt-en]");
const searchForm = document.querySelector("#project-search-form");
const searchInput = document.querySelector("#project-search");
const searchStatus = document.querySelector("#project-search-status");
const projectCards = [...document.querySelectorAll(".home-project-card")];
const searchEmpty = document.querySelector("#project-search-empty");
const nav = document.querySelector("#site-nav");
const menuToggle = document.querySelector(".menu-toggle");

const revealTargets = document.querySelectorAll(
  ".hero-copy, .hero-visual, .signal-inner > span, .signal-caption, #work .section-heading, #work .project-search, .home-project-card, .all-projects-link, #approach .section-heading, .process-step, .ai-note, #about .about-copy > *, .about-fact",
);

if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  revealTargets.forEach((element, index) => {
    element.dataset.reveal = element.classList.contains("hero-visual") ? "scale" : "up";
    element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
  });

  document.documentElement.classList.add("motion-ready");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.12 },
    );

    revealTargets.forEach((element) => revealObserver.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
  }
}

function filterProjects() {
  const language = document.documentElement.lang;
  const query = searchInput.value.trim().toLocaleLowerCase(language === "nl" ? "nl-BE" : "en");
  let visibleProjects = 0;

  for (const card of projectCards) {
    const searchableText = `${card.dataset.search} ${card.textContent}`.toLocaleLowerCase(
      language === "nl" ? "nl-BE" : "en",
    );
    const visible = !query || searchableText.includes(query);
    card.hidden = !visible;
    visibleProjects += Number(visible);
  }

  searchEmpty.hidden = visibleProjects > 0;
  searchStatus.textContent = query
    ? language === "nl"
      ? `${visibleProjects} van ${projectCards.length} projecten gevonden`
      : `${visibleProjects} of ${projectCards.length} projects found`
    : "";
}

function setLanguage(language) {
  const selected = language === "nl" ? "nl" : "en";
  document.documentElement.lang = selected;

  for (const image of localizedImages) {
    image.alt = selected === "nl" ? image.dataset.altNl : image.dataset.altEn;
  }

  for (const element of localizedElements) {
    element.textContent = element.dataset[selected];
  }

  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === selected));
  }

  searchInput.placeholder =
    selected === "nl" ? searchInput.dataset.placeholderNl : searchInput.dataset.placeholderEn;
  nav.setAttribute("aria-label", selected === "nl" ? "Hoofdnavigatie" : "Main navigation");
  updateMenuLabel();
  filterProjects();

  try {
    localStorage.setItem("portfolio-language-v2", selected);
  } catch {
    // Language selection remains active for this page view.
  }
}

function updateMenuLabel() {
  if (!menuToggle) return;
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute(
    "aria-label",
    document.documentElement.lang === "nl"
      ? open
        ? "Menu sluiten"
        : "Menu openen"
      : open
        ? "Close menu"
        : "Open menu",
  );
}

function setActiveSection(id) {
  for (const link of nav.querySelectorAll("a[href^='#']")) {
    const isActive = link.hash === `#${id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else if (link.getAttribute("aria-current") === "location") {
      link.removeAttribute("aria-current");
    }
  }
}

if ("IntersectionObserver" in window) {
  const sections = ["top", "work", "approach", "about"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const activeEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (activeEntry) setActiveSection(activeEntry.target.id);
    },
    { rootMargin: "-42% 0px -48% 0px", threshold: 0 },
  );

  sections.forEach((section) => sectionObserver.observe(section));
}
setActiveSection("top");

for (const button of languageButtons) {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
}

searchInput.addEventListener("input", filterProjects);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#work").scrollIntoView({ behavior: "smooth" });
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
  ) {
    event.preventDefault();
    searchInput.focus();
  }

  if (event.key === "Escape" && nav.classList.contains("open")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    updateMenuLabel();
    menuToggle.focus();
  }
});

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    updateMenuLabel();
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      updateMenuLabel();
    });
  });
}

document.querySelector("#year").textContent = String(new Date().getFullYear());
let initialLanguage = "en";
try {
  initialLanguage = localStorage.getItem("portfolio-language-v2") || "en";
} catch {
  // Use English by default when local storage is unavailable.
}
setLanguage(initialLanguage);
