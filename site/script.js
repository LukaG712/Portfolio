const languageButtons = document.querySelectorAll("[data-language]");
const localizedElements = document.querySelectorAll("[data-nl][data-en]");
const localizedImages = document.querySelectorAll("img[data-alt-nl][data-alt-en]");
const searchForm = document.querySelector("#project-search-form");
const searchInput = document.querySelector("#project-search");
const searchStatus = document.querySelector("#project-search-status");
const projectsGrid = document.querySelector("#home-projects");
const searchEmpty = document.querySelector("#project-search-empty");
const nav = document.querySelector("#site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const backToTopBtn = document.querySelector("#back-to-top");
const copyToast = document.querySelector("#copy-toast");

let activeCategory = "all";
let toastTimer = null;
let projectCards = [];
let githubRepos = [];

// GitHub username and API config
const GITHUB_USERNAME = "LukaG712";
const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const CACHE_KEY = "github-repos-cache";
const CACHE_DURATION = 3600000; // 1 hour

// Language to CSS dot class mapping
const LANGUAGE_DOT_MAP = {
  "typescript": "typescript-dot",
  "javascript": "typescript-dot",
  "python": "python-dot",
  "html": "html-dot",
  "css": "html-dot",
  "java": "python-dot",
  "c": "python-dot",
  "c++": "python-dot",
  "c#": "python-dot",
  "php": "html-dot",
  "ruby": "html-dot",
  "go": "typescript-dot",
  "rust": "fastapi-dot",
  "swift": "react-dot",
  "kotlin": "python-dot",
  "dart": "react-dot",
  "shell": "fastapi-dot",
  "jupyter": "python-dot",
};

// Category mapping based on repo name, description, or topics
function categorizeRepo(repo) {
  const name = repo.name.toLowerCase();
  const desc = (repo.description || "").toLowerCase();
  const topics = (repo.topics || []).join(" ").toLowerCase();
  const combined = `${name} ${desc} ${topics}`;
  
  if (combined.includes("ai") || combined.includes("ollama") || combined.includes("llm") || combined.includes("machine learning")) return "ai";
  if (combined.includes("swap") || combined.includes("netcheck") || combined.includes("diagnostic") || combined.includes("tool")) return "tools";
  return "webapp";
}

// Get language dot class from repo language
function getLanguageDotClass(language) {
  if (!language) return "";
  return LANGUAGE_DOT_MAP[language.toLowerCase()] || "";
}

// Fetch pinned repos from GitHub GraphQL API with localStorage caching
async function fetchGitHubRepos() {
  // Try cached data first
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION && data.length > 0) {
        return data;
      }
    }
  } catch {
    // Cache unavailable, continue to API fetch
  }

  // Fetch pinned items from GitHub GraphQL API
  const query = `{
    user(login: "${GITHUB_USERNAME}") {
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            nameWithOwner
            description
            url
            html_url: url
            homepageUrl
            languages(first: 1) {
              nodes {
                name
              }
            }
            stargazers {
              totalCount
            }
            forks {
              totalCount
            }
            createdAt
            updatedAt
          }
        }
      }
    }
  }`;

  try {
    const response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/vnd.github.v4+json"
      },
      body: JSON.stringify({ query })
    });

    if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
    const result = await response.json();

    if (result.errors && result.errors.length > 0) {
      throw new Error(`GraphQL error: ${result.errors[0].message}`);
    }

    // Transform GraphQL response to match the shape expected by the rest of the code
    const repos = (result.data?.user?.pinnedItems?.nodes || []).map(node => ({
      name: node.name,
      description: node.description || "",
      html_url: node.html_url,
      homepage_url: node.homepageUrl || null,
      language: node.languages?.nodes?.[0]?.name || null,
      stargazers_count: node.stargazers?.totalCount || 0,
      forks_count: node.forks?.totalCount || 0,
      created_at: node.createdAt,
      updated_at: node.updatedAt,
      topics: [],
    }));

    // Cache the result
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data: repos, timestamp: Date.now() }));
    } catch {
      // Storage unavailable
    }

    return repos;
  } catch (error) {
    console.warn("Failed to fetch GitHub repos:", error);
    // Try to use stale cache as fallback
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data } = JSON.parse(cached);
        if (data.length > 0) return data;
      }
    } catch { /* ignore */ }
    return [];
  }
}

// Custom banner configurations for known projects
const CUSTOM_BANNERS = {
  "troved": {
    cardClass: "troved-card",
    artClass: "troved-art",
    wordmarkClass: "troved-wordmark",
    captionClass: "troved-art-caption",
    wordmark: "troved<span>.</span>",
    labelNl: "PERSOONLIJK PROJECT",
    labelEn: "PERSONAL PROJECT",
    captionNl: "BEWAAR ALLES WAT JE GRAAG WILT, OP ÉÉN PLEK.",
    captionEn: "KEEP THE THINGS YOU LOVE, IN ONE PLACE.",
    title: "Troved",
    categoryLabelNl: "WEB APP",
    categoryLabelEn: "WEB APP",
    descriptionNl: "Een overzichtelijke plek om verlanglijstjes te organiseren, cadeaus bij te houden en wensen te delen.",
    descriptionEn: "A simple, thoughtful place to organize wishlists, track gift ideas, and share items.",
  },
  "local-ai-control-center": {
    cardClass: "local-ai-card",
    artClass: "local-ai-art",
    wordmarkClass: "local-ai-wordmark",
    captionClass: "local-ai-art-caption",
    wordmark: "local ai<span>.</span>",
    labelNl: "LOKAAL · PRIVÉ · OPEN SOURCE",
    labelEn: "LOCAL · PRIVATE · OPEN SOURCE",
    captionNl: "PRIVÉ CHATS EN MODELVERGELIJKING, OP JE EIGEN MACHINE.",
    captionEn: "PRIVATE CHATS AND MODEL COMPARISON, ON YOUR OWN MACHINE.",
    title: "Local AI Control Center",
    categoryLabelNl: "LOKALE WEBAPP",
    categoryLabelEn: "LOCAL WEB APP",
    descriptionNl: "Een lokaal dashboard voor gesprekken met Ollama-modellen en het vergelijken van antwoorden.",
    descriptionEn: "A local dashboard for chatting with Ollama models and comparing responses.",
  },
  "swapspec": {
    cardClass: "swapspec-card",
    artClass: "swapspec-art",
    wordmarkClass: "swapspec-wordmark",
    captionClass: "swapspec-art-caption",
    wordmark: "swapspec<span>.</span>",
    labelNl: "PLANNER & TOOL",
    labelEn: "PLANNER & TOOL",
    captionNl: "BEREKEN MOTORCOMPATIBILITEIT EN ONDERDELENLIJSTEN.",
    captionEn: "EVALUATE ENGINE COMPATIBILITY AND CONVERSION PARTS.",
    title: "SwapSpec",
    categoryLabelNl: "WEB TOOL",
    categoryLabelEn: "WEB TOOL",
    descriptionNl: "Een interactieve planner om compatibiliteit van motorwissels, transmissies en benodigde adapters te bepalen.",
    descriptionEn: "An interactive tool for calculating engine swap compatibility, transmissions, and required conversion parts.",
  },
  "netcheck": {
    cardClass: "netcheck-card",
    artClass: "netcheck-art",
    wordmarkClass: "netcheck-wordmark",
    captionClass: "netcheck-art-caption",
    wordmark: "netcheck<span>.</span>",
    labelNl: "DIAGNOSTIEK · NETWERK",
    labelEn: "DIAGNOSTICS · NETWORK",
    captionNl: "SNELLE CONNECTIVITEITSTESTS EN LATENTIE-ANALYSE.",
    captionEn: "FAST CONNECTIVITY PROBES AND LATENCY ANALYSIS.",
    title: "NetCheck",
    categoryLabelNl: "DIAGNOSTIEK",
    categoryLabelEn: "DIAGNOSTICS",
    descriptionNl: "Een lichte suite voor netwerkdiagnose, automatische connectiviteitstests en latentiemetingen.",
    descriptionEn: "A lightweight network diagnostics suite for connectivity probing, DNS verification, and latency tracking.",
  },
};

// Deterministic hash from a string to produce a number 0..1
function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return ((h % 100000) / 100000 + 1) % 1;
}

// Generate an auto-styled banner config for any repo
function generateAutoBanner(repo) {
  const name = repo.name.toLowerCase();
  const lang = document.documentElement.lang;
  const category = categorizeRepo(repo);
  const description = repo.description || "";

  // Deterministic color palette from repo name
  const hue = Math.floor(hashStr(name) * 360);
  const satLight = hashStr(name + "sl");
  // Pick a color family: warm, cool, green, neutral
  const families = [
    { h: hue, s: 35, l: 45 },          // natural
    { h: (hue + 30) % 360, s: 40, l: 42 }, // warm shift
    { h: (hue + 180) % 360, s: 30, l: 48 }, // complementary
  ];
  const family = families[Math.floor(hashStr(name + "f") * families.length)];

  // Light mode colors
  const bgStart = `hsl(${family.h}, ${family.s + 10}%, ${family.l + 42}%)`;
  const bgMid = `hsl(${family.h}, ${family.s + 5}%, ${family.l + 48}%)`;
  const bgEnd = `hsl(${family.h}, ${family.s + 15}%, ${family.l + 38}%)`;
  const wordmarkColor = `hsl(${family.h}, ${family.s + 5}%, ${family.l - 15}%)`;
  const wordmarkAccent = `hsl(${family.h}, ${family.s + 15}%, ${family.l + 5}%)`;
  const captionColor = `hsl(${family.h}, ${family.s - 5}%, ${family.l + 10}%)`;
  const labelColor = `hsl(${family.h}, ${family.s - 5}%, ${family.l + 5}%)`;

  // Dark mode colors
  const dbgStart = `hsl(${family.h}, ${family.s + 5}%, ${family.l - 28}%)`;
  const dbgMid = `hsl(${family.h}, ${family.s + 3}%, ${family.l - 32}%)`;
  const dbgEnd = `hsl(${family.h}, ${family.s + 8}%, ${family.l - 24}%)`;
  const dWordmarkColor = `hsl(${family.h}, ${family.s - 5}%, ${family.l + 40}%)`;
  const dWordmarkAccent = `hsl(${family.h}, ${family.s + 10}%, ${family.l + 25}%)`;
  const dCaptionColor = `hsl(${family.h}, ${family.s - 10}%, ${family.l + 25}%)`;

  // Wordmark: lowercase repo name, replacing hyphens with spaces
  const wordmarkText = name.replace(/[-_]/g, " ");
  const wordmarkHtml = `${wordmarkText}<span>.</span>`;

  // Caption: first sentence of description, uppercased, truncated
  const rawCaption = description
    .split(/[.!?]/)[0]
    .trim()
    .toUpperCase();
  const caption = rawCaption.length > 60 ? rawCaption.slice(0, 57) + "…" : rawCaption;

  // Label from category
  const categoryLabels = { webapp: "WEB APP", ai: "LOCAL AI", tools: "TOOL" };
  const label = categoryLabels[category] || "PROJECT";

  // Title: human-readable name (capitalize words, replace hyphens)
  const title = name.replace(/[-_]/g, " ").replace(/\b\w/g, c => c.toUpperCase());

  return {
    wordmarkHtml,
    caption,
    label,
    title,
    description: description || (lang === "nl" ? "Geen beschrijving beschikbaar." : "No description provided."),
    category,
    categoryLabel: label,
    styles: {
      bgStart, bgMid, bgEnd,
      wordmarkColor, wordmarkAccent,
      captionColor, labelColor,
      dbgStart, dbgMid, dbgEnd,
      dWordmarkColor, dWordmarkAccent,
      dCaptionColor,
    },
  };
}

// Render a single project card from a GitHub repo
function createProjectCard(repo) {
  const card = document.createElement("a");
  const lang = document.documentElement.lang;
  const repoNameLower = repo.name.toLowerCase();

  // Check if this repo has a custom banner
  const customBanner = CUSTOM_BANNERS[repoNameLower];

  const baseClasses = ["home-project-card"];
  let artHtml = "";
  let copyHtml = "";

  const language = repo.language || "";
  const dotClass = getLanguageDotClass(language);
  const stars = repo.stargazers_count;
  const forks = repo.forks_count;

  if (customBanner) {
    // Use custom styled banner
    baseClasses.push(customBanner.cardClass);
    const category = categorizeRepo(repo);
    card.dataset.category = category;

    artHtml = `
      <div class="home-project-art ${customBanner.artClass}" aria-hidden="true">
        <span class="project-art-label" data-nl="${customBanner.labelNl}" data-en="${customBanner.labelEn}">${lang === "nl" ? customBanner.labelNl : customBanner.labelEn}</span>
        <span class="${customBanner.wordmarkClass}">${customBanner.wordmark}</span>
        <span class="${customBanner.captionClass}" data-nl="${customBanner.captionNl}" data-en="${customBanner.captionEn}">${lang === "nl" ? customBanner.captionNl : customBanner.captionEn}</span>
      </div>
    `;

    const categoryLabel = lang === "nl" ? customBanner.categoryLabelNl : customBanner.categoryLabelEn;
    const description = lang === "nl" ? customBanner.descriptionNl : customBanner.descriptionEn;
    const title = customBanner.title;

    copyHtml = `
      <div class="home-project-copy">
        <div class="home-project-meta">
          <span data-nl="${customBanner.categoryLabelNl}" data-en="${customBanner.categoryLabelEn}">${categoryLabel}</span>
          ${language ? `<span class="language-dot ${dotClass}"></span>${language}` : ""}
        </div>
        <h3>${title}</h3>
        <p data-nl="${customBanner.descriptionNl}" data-en="${customBanner.descriptionEn}">${description}</p>
        <span class="home-project-link">
          <span data-nl="Bekijk op GitHub" data-en="View on GitHub">View on GitHub</span>
          <svg class="arrow-icon" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 12 12 4M5 4h7v7"></path></svg>
        </span>
      </div>
    `;
  } else {
    // Auto-generate a styled banner for any repo
    const banner = generateAutoBanner(repo);
    card.dataset.category = banner.category;

    const s = banner.styles;
    const artStyle = `background: linear-gradient(140deg, ${s.bgStart}, ${s.bgMid} 62%, ${s.bgEnd});`;
    const wmStyle = `color: ${s.wordmarkColor};`;
    const wmSpanStyle = `color: ${s.wordmarkAccent};`;
    const captionStyle = `color: ${s.captionColor};`;
    const labelStyle = `color: ${s.labelColor};`;

    // Dark mode styles injected as a <style> tag scoped to this card
    const darkModeStyle = `
      <style>[data-theme="dark"] ${baseClasses[0]}[data-repo="${repoNameLower}"] .auto-repo-art { background: linear-gradient(140deg, ${s.dbgStart}, ${s.dbgMid} 62%, ${s.dbgEnd}); }
      [data-theme="dark"] ${baseClasses[0]}[data-repo="${repoNameLower}"] .auto-wordmark { color: ${s.dWordmarkColor}; }
      [data-theme="dark"] ${baseClasses[0]}[data-repo="${repoNameLower}"] .auto-wordmark span { color: ${s.dWordmarkAccent}; }
      [data-theme="dark"] ${baseClasses[0]}[data-repo="${repoNameLower}"] .auto-caption { color: ${s.dCaptionColor}; }</style>
    `;

    const captionText = banner.caption || (lang === "nl" ? "GEEN BESCHRIJVING." : "NO DESCRIPTION.");

    artHtml = `
      ${darkModeStyle}
      <div class="home-project-art auto-repo-art" style="${artStyle}" aria-hidden="true">
        <span class="project-art-label auto-label" style="${labelStyle}">${banner.label}</span>
        <span class="auto-wordmark" style="${wmStyle}">${banner.wordmarkHtml}</span>
        <span class="auto-caption" style="${captionStyle}">${captionText}</span>
      </div>
    `;

    copyHtml = `
      <div class="home-project-copy">
        <div class="home-project-meta">
          <span>${banner.categoryLabel}</span>
          ${language ? `<span class="language-dot ${dotClass}"></span>${language}` : ""}
        </div>
        <h3>${banner.title}</h3>
        <p>${banner.description}</p>
        <span class="home-project-link">
          <span data-nl="Bekijk op GitHub" data-en="View on GitHub">View on GitHub</span>
          <svg class="arrow-icon" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 12 12 4M5 4h7v7"></path></svg>
        </span>
      </div>
    `;
    card.dataset.repo = repoNameLower;
  }

  card.className = baseClasses.join(" ");
  card.href = repo.html_url;
  card.target = "_blank";
  card.rel = "noreferrer";
  
  // Build searchable text from name, description, language, and topics
  const searchableText = [
    repo.name,
    repo.description || "",
    repo.language || "",
    ...(repo.topics || []),
    repo.name.split(/[-_]/).join(" "),
  ].join(" ").toLowerCase();
  card.dataset.search = searchableText;

  card.innerHTML = artHtml + copyHtml;

  return card;
}


// Render all project cards from repos
function renderProjects(repos) {
  if (!projectsGrid) return;
  
  githubRepos = repos;
  projectsGrid.innerHTML = "";
  
  if (repos.length === 0) {
    projectsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px 20px;font-size:14px;" data-nl="Momenteel geen projecten beschikbaar." data-en="No projects available at the moment.">No projects available at the moment.</p>`;
    projectCards = [];
    filterProjects();
    return;
  }

  repos.forEach((repo, index) => {
    const card = createProjectCard(repo);
    
    // Add reveal animation for dynamic cards
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      card.dataset.reveal = "up";
      card.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
      if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
          (entries, obs) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                obs.unobserve(entry.target);
              }
            }
          },
          { rootMargin: "0px 0px -7% 0px", threshold: 0.12 },
        );
        revealObserver.observe(card);
      } else {
        card.classList.add("is-visible");
      }
    }
    
    projectsGrid.appendChild(card);
  });

  // Re-query cards after rendering
  projectCards = [...document.querySelectorAll(".home-project-card")];
  
  // Apply initial filter
  filterProjects();
  
  // Re-apply language to newly created elements
  applyLanguageToNewElements();
}

// Apply current language to dynamically created elements
function applyLanguageToNewElements() {
  const selected = document.documentElement.lang;
  const newLocalized = projectsGrid?.querySelectorAll("[data-nl][data-en]");
  if (newLocalized) {
    newLocalized.forEach(el => {
      el.textContent = el.dataset[selected];
    });
  }
}

// Load and render projects
async function loadProjects() {
  const repos = await fetchGitHubRepos();
  renderProjects(repos);
}

// Initialize project loading
loadProjects();

function showToast(message) {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.add("is-active");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    copyToast.classList.remove("is-active");
  }, 2200);
}

const revealTargets = document.querySelectorAll(
  ".hero-copy, .hero-visual, .signal-inner > span, .signal-caption, #work .section-heading, .project-filter-bar, .all-projects-link, #about .about-copy > *, .about-fact",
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
    const cardCategory = card.dataset.category || "all";
    const matchesCategory = activeCategory === "all" || cardCategory === activeCategory;
    const searchableText = `${card.dataset.search} ${card.textContent}`.toLocaleLowerCase(
      language === "nl" ? "nl-BE" : "en",
    );
    const matchesQuery = !query || searchableText.includes(query);
    const visible = matchesCategory && matchesQuery;
    card.hidden = !visible;
    visibleProjects += Number(visible);
  }

  searchEmpty.hidden = visibleProjects > 0;
  searchStatus.textContent = query || activeCategory !== "all"
    ? language === "nl"
      ? `${visibleProjects} van ${projectCards.length} projecten zichtbaar`
      : `${visibleProjects} of ${projectCards.length} projects visible`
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

  if (backToTopBtn) {
    backToTopBtn.setAttribute(
      "aria-label",
      selected === "nl" ? backToTopBtn.dataset.nlLabel : backToTopBtn.dataset.enLabel,
    );
  }

  searchInput.placeholder =
    selected === "nl" ? searchInput.dataset.placeholderNl : searchInput.dataset.placeholderEn;
  nav.setAttribute("aria-label", selected === "nl" ? "Hoofdnavigatie" : "Main navigation");
  updateMenuLabel();
  
  // Update dynamically created elements
  applyLanguageToNewElements();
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
  const sections = ["top", "work", "about", "contact"]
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

if (backToTopBtn) {
  let scrollTick = false;
  window.addEventListener(
    "scroll",
    () => {
      backToTopBtn.classList.toggle("is-visible", window.scrollY > 400);
      if (!scrollTick) {
        scrollTick = true;
        requestAnimationFrame(() => {
          const scrollTop = window.scrollY;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
          document.documentElement.style.setProperty("--scroll-progress", String(progress));
          scrollTick = false;
        });
      }
    },
    { passive: true },
  );

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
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
