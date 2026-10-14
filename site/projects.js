const githubUsername = "LukaG712";
const repositoriesPerPage = 100;

const projectList = document.querySelector("#project-list");
const projectStatus = document.querySelector("#project-status");
const languageButtons = document.querySelectorAll("[data-language]");
const localizedElements = document.querySelectorAll("[data-nl][data-en]");
const nav = document.querySelector("#site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const motionEnabled = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
let revealObserver = null;

function prepareReveal(elements) {
  if (!motionEnabled) return;

  elements.forEach((element, index) => {
    element.dataset.reveal = "up";
    element.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 90}ms`);
    if (revealObserver) {
      revealObserver.observe(element);
    } else {
      element.classList.add("is-visible");
    }
  });
}

if (motionEnabled) {
  document.documentElement.classList.add("motion-ready");
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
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
  }
  prepareReveal(document.querySelectorAll(".projects-intro > *"));
}

let repositories = null;
let repositoryLoadError = null;

function formatDate(date, language) {
  return new Intl.DateTimeFormat(language === "nl" ? "nl-BE" : "en", {
    year: "numeric",
    month: "short",
  }).format(date);
}

function addFact(facts, label, value) {
  const item = document.createElement("li");
  item.textContent = `${label}: ${value}`;
  facts.append(item);
}

function createProjectCard(repository, language) {
  const card = document.createElement("article");
  card.className = "repo-card border rounded-2 p-3";

  const heading = document.createElement("h2");
  const headingLink = document.createElement("a");
  headingLink.href = `https://github.com/${encodeURIComponent(repository.owner.login)}/${encodeURIComponent(repository.name)}`;
  headingLink.target = "_blank";
  headingLink.rel = "noreferrer";
  headingLink.textContent = repository.full_name;
  heading.append(headingLink);

  const description = document.createElement("p");
  description.className = "repo-description markdown-body";
  description.textContent =
    repository.description ||
    (language === "nl" ? "Geen beschrijving beschikbaar." : "No description provided.");

  const facts = document.createElement("ul");
  facts.className = "repo-facts";
  if (repository.language) {
    addFact(facts, language === "nl" ? "Taal" : "Language", repository.language);
  }
  addFact(
    facts,
    language === "nl" ? "Sterren" : "Stars",
    repository.stargazers_count.toLocaleString(language === "nl" ? "nl-BE" : "en"),
  );
  addFact(
    facts,
    language === "nl" ? "Bijgewerkt" : "Updated",
    formatDate(new Date(repository.updated_at), language),
  );

  const topics = document.createElement("div");
  topics.className = "repo-topics";
  for (const topic of repository.topics || []) {
    const badge = document.createElement("span");
    badge.className = "repo-topic";
    badge.textContent = topic;
    topics.append(badge);
  }
  if (repository.fork) {
    const forkBadge = document.createElement("span");
    forkBadge.className = "repo-topic";
    forkBadge.textContent = language === "nl" ? "Fork" : "Fork";
    topics.append(forkBadge);
  }
  if (repository.archived) {
    const archivedBadge = document.createElement("span");
    archivedBadge.className = "repo-topic";
    archivedBadge.textContent = language === "nl" ? "Gearchiveerd" : "Archived";
    topics.append(archivedBadge);
  }

  const footer = document.createElement("div");
  footer.className = "repo-card-footer";
  const repositoryLink = document.createElement("a");
  repositoryLink.className = "btn btn-outline btn-sm";
  repositoryLink.href = headingLink.href;
  repositoryLink.target = "_blank";
  repositoryLink.rel = "noreferrer";
  repositoryLink.textContent = language === "nl" ? "Bekijk repository" : "View repository";
  footer.append(repositoryLink);
  card.append(heading, description, facts);
  if (topics.childElementCount > 0) {
    card.append(topics);
  }
  card.append(footer);
  return card;
}

function setStatus(message) {
  projectStatus.textContent = message;
}

function renderProjects(language) {
  projectList.replaceChildren();

  if (repositoryLoadError) {
    const notice = document.createElement("p");
    notice.className = "repo-notice";
    notice.textContent = repositoryLoadError;
    projectList.append(notice);
    setStatus(language === "nl" ? "Projecten niet geladen" : "Projects could not be loaded");
    return;
  }

  if (!repositories) {
    setStatus(language === "nl" ? "Projecten ophalen…" : "Loading projects…");
    return;
  }

  if (repositories.length === 0) {
    setStatus(language === "nl" ? "Geen openbare projecten gevonden." : "No public projects found.");
    return;
  }

  const cards = repositories.map((repository) => createProjectCard(repository, language));
  projectList.replaceChildren(...cards);
  prepareReveal(cards);
  setStatus(
    language === "nl"
      ? `${repositories.length} openbare projecten op GitHub`
      : `${repositories.length} public GitHub projects`,
  );
}

async function fetchPublicRepositories() {
  const allRepositories = [];
  let page = 1;

  while (true) {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(githubUsername)}/repos?type=owner&sort=updated&per_page=${repositoriesPerPage}&page=${page}`,
      { headers: { Accept: "application/vnd.github+json" } },
    );

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error(
          document.documentElement.lang === "nl"
            ? "GitHub heeft het aantal verzoeken tijdelijk beperkt. Probeer het later opnieuw."
            : "GitHub has temporarily rate-limited requests. Please try again later.",
        );
      }
      throw new Error(
        document.documentElement.lang === "nl"
          ? `GitHub kon de projecten niet laden (HTTP ${response.status}).`
          : `GitHub could not load the projects (HTTP ${response.status}).`,
      );
    }

    const pageRepositories = await response.json();
    if (!Array.isArray(pageRepositories)) {
      throw new Error(
        document.documentElement.lang === "nl"
          ? "GitHub gaf een ongeldig antwoord terug."
          : "GitHub returned an invalid response.",
      );
    }

    allRepositories.push(...pageRepositories.filter((repository) => !repository.private));
    if (pageRepositories.length < repositoriesPerPage) {
      break;
    }
    page += 1;
  }

  return allRepositories;
}

function setLanguage(language) {
  const selected = language === "nl" ? "nl" : "en";
  document.documentElement.lang = selected;
  for (const element of localizedElements) {
    element.textContent = element.dataset[selected];
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === selected));
  }
  document.querySelector("nav").setAttribute(
    "aria-label",
    selected === "nl" ? "Hoofdnavigatie" : "Main navigation",
  );
  menuToggle.setAttribute(
    "aria-label",
    selected === "nl"
      ? menuToggle.getAttribute("aria-expanded") === "true"
        ? "Menu sluiten"
        : "Menu openen"
      : menuToggle.getAttribute("aria-expanded") === "true"
        ? "Close menu"
        : "Open menu",
  );
  try {
    localStorage.setItem("portfolio-language-v2", selected);
  } catch {
    // Language selection still applies until the page is closed.
  }
  return selected;
}

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    const selected = setLanguage(button.dataset.language);
    renderProjects(selected);
  });
}

menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
  setLanguage(document.documentElement.lang);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    setLanguage(document.documentElement.lang);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    setLanguage(document.documentElement.lang);
    menuToggle.focus();
  }
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
let initialLanguage = "en";
try {
  initialLanguage = localStorage.getItem("portfolio-language-v2") || "en";
} catch {
  // Use English by default when local storage is unavailable.
}
const selectedLanguage = setLanguage(initialLanguage);
renderProjects(selectedLanguage);

fetchPublicRepositories()
  .then((result) => {
    repositories = result;
    renderProjects(document.documentElement.lang);
  })
  .catch((error) => {
    repositoryLoadError =
      error instanceof TypeError
        ? document.documentElement.lang === "nl"
          ? "Kan GitHub niet bereiken. Controleer je internetverbinding en probeer het opnieuw."
          : "Could not reach GitHub. Check your internet connection and try again."
        : error.message;
    renderProjects(document.documentElement.lang);
  });
