(function () {
  "use strict";

  const GITHUB_USERNAME = "LukaG712";
  const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated&direction=desc`;
  const PINNED_API_URL = "./api/pinned-repos";
  const CONTRIB_API_URL = "./api/github-contributions";
  const CONTRIB_EXTERNAL_API = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`;
  const DEFAULT_PINNED_REPOS = ["Neo", "Trinity", "CortexMD", "Mimic"];
  const MAX_PINNED_REPOS = 6;
  const REPO_CACHE_KEY = "luka-bw-repos-v4";
  const REPO_CACHE_TTL = 300 * 1000;
  const CONTRIB_CACHE_KEY = "luka-bw-gh-contrib-v1";
  const CONTRIB_CACHE_TTL = 600 * 1000;
  const THEME_KEY = "luka-bw-theme";
  const LANG_KEY = "luka-bw-lang";
  const SOUND_KEY = "luka-bw-sound";

  const ORTHESE_ECOSYSTEM = {
    design: {
      key: "design",
      title: "Orthese Design",
      statusEn: "FLAGSHIP PRODUCT · PUBLIC",
      statusNl: "VLAGGENSCHIP · PUBLIEK",
      platformEn: "WINDOWS · macOS · LINUX",
      platformNl: "WINDOWS · macOS · LINUX",
      traceEn: "FLAGSHIP // Local-first desktop studio · imports .orthese-handoff.json",
      traceNl: "VLAGGENSCHIP // Lokale desktopstudio · importeert .orthese-handoff.json",
      descEn:
        "A local-first visual design and AI-assisted app-building studio (rebranded from Frontwork). Design on an obsidian multi-page canvas, install live UI kits without rebuilding, and edit real React + Vite + Tailwind codebases visually with AST diffs.",
      descNl:
        "Een local-first visuele ontwerp- en AI-appstudio (opvolger van Frontwork). Ontwerp op een donker canvas met meerdere pagina's, installeer live UI-kits zonder rebuild en bewerk echte React + Vite + Tailwind code visueel met AST-diffs.",
      pointsEn: [
        "12 live UI kits, 199 previewable components & 23 commercial-free display fonts",
        "BYO AI providers (OpenRouter, OpenAI, Anthropic) via OS-encrypted safeStorage + built-in MCP server",
        "Meta Astryx 7-theme system, React/HTML/SVG/PNG export & manual .orthese-handoff.json import"
      ],
      pointsNl: [
        "12 live UI-kits, 199 componenten & 23 vrij te gebruiken display-fonts",
        "Eigen AI-providers (OpenRouter, OpenAI, Anthropic) via OS-versleutelde safeStorage + ingebouwde MCP-server",
        "Meta Astryx 7-themasysteem, React/HTML/SVG/PNG-export & handmatige .orthese-handoff.json import"
      ],
      tags: ["Electron", "React 19", "TypeScript", "Tailwind CSS", "Vite", "MCP"],
      screenshot: "./images/projects/orthese-design.webp",
      screenshotUrl: "https://frontwork-page.vercel.app/",
      screenshotDomain: "frontwork-page.vercel.app",
      actions: [
        {
          labelEn: "Live Showcase",
          labelNl: "Live Showcase",
          href: "https://frontwork-page.vercel.app/",
          variant: "primary"
        },
        {
          labelEn: "Source on GitHub",
          labelNl: "Broncode op GitHub",
          href: "https://github.com/LukaG712/OrtheseDesign",
          variant: "secondary"
        },
        {
          labelEn: "Releases",
          labelNl: "Releases",
          href: "https://github.com/LukaG712/OrtheseDesign/releases/latest",
          variant: "secondary"
        }
      ],
      privateBadge: false
    },
    hub: {
      key: "hub",
      title: "Orthese Hub",
      statusEn: "IN DEVELOPMENT · WIN x64",
      statusNl: "IN ONTWIKKELING · WIN x64",
      platformEn: "OPTIONAL FAMILY MANAGER",
      platformNl: "OPTIONELE APPBEHEERDER",
      traceEn: "BOUNDARY // Optional doorway for releases & launch — never required to run apps",
      traceNl: "GRENS // Optionele launcher voor updates — nooit verplicht om apps te draaien",
      descEn:
        "An optional family app manager for discovering, installing, checking releases, updating, and launching Orthese apps. The first implementation targets Windows x64, starting with Orthese Design release checks and launch workflows.",
      descNl:
        "Een optionele appbeheerder voor de Orthese-familie om apps te ontdekken, installeren, updaten en starten. De eerste versie richt zich op Windows x64, beginnend bij releases en updates van Orthese Design.",
      pointsEn: [
        "Optional doorway: every Orthese app stays independently useful and updatable",
        "Initial Windows x64 slice focused on release checks, install/update & launch",
        "No mandatory shared account, centralized data service, or runtime lock-in"
      ],
      pointsNl: [
        "Optionele ingang: elke Orthese-app blijft volledig zelfstandig bruikbaar",
        "Eerste Windows x64-versie gericht op releasechecks, installatie/update & starten",
        "Geen verplicht gedeeld account, centrale cloudservice of runtime-lock-in"
      ],
      tags: ["Windows x64", "Desktop", "Release Flow", "Local-First"],
      actions: [],
      privateBadge: true,
      privateLabelEn: "Private Repository · In Development",
      privateLabelNl: "Privé Repository · In Ontwikkeling"
    },
    research: {
      key: "research",
      title: "Orthese Research",
      statusEn: "EARLY SKETCH · WIN DESKTOP",
      statusNl: "VROEGE SCHETS · WIN DESKTOP",
      platformEn: "SINGLE-PAGE CAPTURE",
      platformNl: "ENKELE-PAGINA CAPTURE",
      traceEn: "HANDOFF // Exports versioned .orthese-handoff.json for explicit manual import into Design",
      traceNl: "HANDOFF // Exporteert .orthese-handoff.json voor handmatige import in Orthese Design",
      descEn:
        "A narrow Windows desktop sketch for design research: capture one user-provided public page at a time with a viewport snapshot, selected semantic sections, local notes, and tags. No site crawling or persisted website cookies.",
      descNl:
        "Een gerichte Windows-desktopschets voor designresearch: leg één publieke pagina tegelijk vast met een viewport-snapshot, geselecteerde secties, lokale notities en tags. Zonder crawlen of opgeslagen cookies.",
      pointsEn: [
        "Public-address validation and pinned-egress proxy for safer capture boundaries",
        "Exports versioned .orthese-handoff.json copies (validated up to 25 MiB in Design)",
        "Strict privacy boundary: independent local storage with zero background sync"
      ],
      pointsNl: [
        "Validatie van publieke adressen en pinned-egress proxy voor veilige capture-grenzen",
        "Exporteert versiebeheerde .orthese-handoff.json bestanden (tot 25 MiB in Design)",
        "Strikte privacygrens: volledig lokale opslag zonder automatische synchronisatie"
      ],
      tags: ["Windows Desktop", "Capture", "Privacy", ".orthese-handoff.json"],
      actions: [],
      privateBadge: true,
      privateLabelEn: "Private Repository · Early Sketch",
      privateLabelNl: "Privé Repository · Vroege Schets"
    },
    library: {
      key: "library",
      title: "Orthese Library",
      statusEn: "EARLY SKETCH · WIN DESKTOP",
      statusNl: "VROEGE SCHETS · WIN DESKTOP",
      platformEn: "CURATED RESOURCE CATALOG",
      platformNl: "GECUREERDE BRONNENCATALOGUS",
      traceEn: "BOUNDARY // Independent catalog — provenance & license links, no live Design sync",
      traceNl: "GRENS // Onafhankelijke catalogus — bron- en licentielinks, geen live sync",
      descEn:
        "An exploratory Windows desktop catalog for discovering, filtering, and organizing reusable design resources with upstream provenance, verified license references, compatibility notes, and persistent local collections.",
      descNl:
        "Een verkennende Windows-desktopcatalogus om herbruikbare designbronnen te doorzoeken en organiseren met herkomst, geverifieerde licenties, compatibiliteitsnotities en lokale collecties.",
      pointsEn: [
        "Curated catalog with search, category filters, and persistent local collections",
        "Upstream provenance and license links checked directly against source projects",
        "Standalone scope: marketplace transactions and Design sync intentionally deferred"
      ],
      pointsNl: [
        "Gecureerde catalogus met zoeken, categoriefilters en lokale collecties",
        "Herkomst en licentielinks rechtstreeks nagekeken bij de originele bronnen",
        "Zelfstandige scope: marketplace en Design-koppeling bewust uitgesteld"
      ],
      tags: ["Windows Desktop", "Catalog", "Licensing", "Local Collections"],
      actions: [],
      privateBadge: true,
      privateLabelEn: "Private Repository · Early Sketch",
      privateLabelNl: "Privé Repository · Vroege Schets"
    }
  };

  const CURATED_WORKBENCH_ORDER = [
    "ScoutList",
    "Neo",
    "Trinity",
    "CortexMD",
    "Mimic",
    "theorie",
    "Street-Racing-Drag"
  ];

  const WORKSPACE_DATA = {
    ScoutList: {
      key: "ScoutList",
      label: "ScoutList",
      primaryLang: "TypeScript",
      kickerEn: "AI WISHLIST & READER PWA",
      kickerNl: "AI-VERLANGLIJST & READER PWA",
      statusEn: "LIVE PWA · CLOUD RUN",
      statusNl: "LIVE PWA · CLOUD RUN",
      path: "~/lukag712/ScoutList",
      repoUrl: null,
      repoPrivate: true,
      liveUrl: "https://scoutlist-575731071064.europe-west2.run.app",
      screenshot: "./images/projects/scoutlist.webp",
      previewMeta: {
        domain: "scoutlist-575731071064.europe-west2.run.app",
        badgeEn: "LIVE ON CLOUD RUN",
        badgeNl: "LIVE OP CLOUD RUN",
        stats: [
          { value: "8+", labelEn: "AI Providers", labelNl: "AI-providers" },
          { value: "5/5", labelEn: "Rules Score", labelNl: "Rules Score" },
          { value: "PWA", labelEn: "Mobile-First", labelNl: "Mobiel-first" }
        ],
        footEn: "INKSTONE & SAGE ZEN UI · SSRF GUARD",
        footNl: "INKSTONE & SAGE ZEN UI · SSRF-BEVEILIGING"
      },
      descEn:
        "AI-powered product discovery, GitHub repo scouting, Markdown Reader with repo sync, and mobile-first personal wishlist PWA deployed on Google Cloud Run with Firebase Auth and owner-only Firestore rules.",
      descNl:
        "AI-gestuurde productontdekking, GitHub-reposcouting, Markdown Reader met reposync en mobielgerichte verlanglijst-PWA op Google Cloud Run met Firebase Auth en strikte Firestore-regels.",
      traceEn: [
        "┌─────────────┐   BYOK API   ┌──────────────┐   OWNER DB   ┌────────────┐",
        "│  NEXT PWA   │ ───────────▶ │   CLOUD RUN  │ ───────────▶ │ FIRESTORE  │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ bun run build && PORT=8080 node server.js",
        "▸ [discover] 8+ BYOK AI providers (Gemini, OpenCode, GitHub Models, Ollama)",
        "▸ [reader]   GitHub .md browser, GFM, TOC & 1-click checklist import",
        "▸ [security] Owner-only Firestore rules (5/5) + SSRF-protected URL add",
        "✓ Live PWA running on Google Cloud Run"
      ].join("\n"),
      traceNl: [
        "┌─────────────┐   BYOK API   ┌──────────────┐   OWNER DB   ┌────────────┐",
        "│  NEXT PWA   │ ───────────▶ │   CLOUD RUN  │ ───────────▶ │ FIRESTORE  │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ bun run build && PORT=8080 node server.js",
        "▸ [discover] 8+ eigen AI-providers (Gemini, OpenCode, GitHub Models, Ollama)",
        "▸ [reader]   GitHub .md-lezer, GFM, TOC & checklist-naar-wishlist import",
        "▸ [security] Strikte Firestore-regels (5/5) + SSRF-veilige URL-extractie",
        "✓ Live PWA actief op Google Cloud Run"
      ].join("\n"),
      pointsEn: [
        "Multi-provider BYOK discovery incl. Gemini Search grounding & GitHub repo search",
        "Full Markdown Reader with GFM, GitHub alerts, Reader Focus mode & repo sync",
        "Owner-only Firestore rules (scored 5/5) and SSRF-protected URL quick-add"
      ],
      pointsNl: [
        "Multi-provider BYOK-ontdekking incl. Gemini Search grounding & GitHub-repos",
        "Volledige Markdown Reader met GFM, GitHub alerts, Focus-modus & reposync",
        "Firestore-regels enkel voor eigenaar (5/5 score) en SSRF-veilige quick-add"
      ],
      tags: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "Firestore", "Cloud Run"]
    },
    Neo: {
      key: "Neo",
      label: "Neo",
      primaryLang: "Python · React",
      kickerEn: "LOCAL AI WORKSPACE",
      kickerNl: "LOKALE AI-WERKRUIMTE",
      statusEn: "LOCAL-FIRST · DESKTOP & WEB",
      statusNl: "LOCAL-FIRST · DESKTOP & WEB",
      path: "~/lukag712/Neo",
      repoUrl: "https://github.com/LukaG712/Neo",
      repoPrivate: false,
      liveUrl: null,
      screenshot: "./images/projects/neo.webp",
      descEn:
        "A private, local-first AI chat interface and model comparison dashboard supporting local Ollama models alongside cloud providers on your own machine.",
      descNl:
        "Een privé, local-first AI-chatinterface en modelvergelijking met ondersteuning voor lokale Ollama-modellen op je eigen toestel.",
      traceEn: [
        "┌─────────────┐   HTTP/SSE   ┌──────────────┐   LOCAL IPC   ┌────────────┐",
        "│  REACT UI   │ ───────────▶ │   FASTAPI    │ ────────────▶ │   OLLAMA   │",
        "└─────────────┘              └──────────────┘               └────────────┘",
        "",
        "$ neo launch --ollama http://127.0.0.1:11434",
        "▸ [fastapi] Backend API active · zero external telemetry",
        "▸ [ollama]  Enumerated local weights (Llama / Qwen / Gemma)",
        "▸ [ui]      Side-by-side model comparison panel mounted",
        "✓ Running privately on localhost"
      ].join("\n"),
      traceNl: [
        "┌─────────────┐   HTTP/SSE   ┌──────────────┐   LOKALE IPC  ┌────────────┐",
        "│  REACT UI   │ ───────────▶ │   FASTAPI    │ ────────────▶ │   OLLAMA   │",
        "└─────────────┘              └──────────────┘               └────────────┘",
        "",
        "$ neo launch --ollama http://127.0.0.1:11434",
        "▸ [fastapi] Backend API actief · nul externe telemetrie",
        "▸ [ollama]  Lokale modellen geladen (Llama / Qwen / Gemma)",
        "▸ [ui]      Modelvergelijking naast elkaar ingeschakeld",
        "✓ Privé actief op localhost"
      ].join("\n"),
      pointsEn: [
        "Runs completely offline against local Ollama models",
        "Side-by-side prompt benchmarking across providers",
        "FastAPI backend + React + Electron desktop wrapper"
      ],
      pointsNl: [
        "Draait volledig offline met lokale Ollama-modellen",
        "Vergelijk antwoorden van verschillende modellen direct",
        "FastAPI backend + React + Electron desktop-app"
      ],
      tags: ["React", "FastAPI", "Electron", "Ollama", "Python", "Local AI"]
    },
    Trinity: {
      key: "Trinity",
      label: "Trinity",
      primaryLang: "TypeScript",
      kickerEn: "PRIVACY-FIRST PWA",
      kickerNl: "PRIVACYVRIENDELIJKE PWA",
      statusEn: "OFFLINE-FIRST · LIVE PWA",
      statusNl: "OFFLINE-FIRST · LIVE PWA",
      path: "~/lukag712/Trinity",
      repoUrl: "https://github.com/LukaG712/Trinity",
      repoPrivate: false,
      liveUrl: null,
      screenshot: "./images/projects/trinity.webp",
      descEn:
        "A local-first wishlist and budget-tracking app that runs entirely in your browser without accounts, cloud sync, or tracking.",
      descNl:
        "Een local-first verlanglijst- en budget-app die volledig in je browser draait zonder accounts, cloud of tracking.",
      traceEn: [
        "┌──────────────┐   CACHE   ┌───────────────┐   STORAGE   ┌──────────────┐",
        "│  PWA SHELL   │ ────────▶ │ SERVICE WORKER│ ──────────▶ │  INDEXEDDB   │",
        "└──────────────┘           └───────────────┘             └──────────────┘",
        "",
        "$ npm run build && docker compose up -d",
        "▸ [pwa]     Service worker precached for offline launch",
        "▸ [privacy] 0 cookies · 0 analytics · 100% browser storage",
        "▸ [sync]    Wishlist & budget entries saved locally",
        "✓ Ready to self-host · source on GitHub"
      ].join("\n"),
      traceNl: [
        "┌──────────────┐   CACHE   ┌───────────────┐   OPSLAG    ┌──────────────┐",
        "│  PWA SHELL   │ ────────▶ │ SERVICE WORKER│ ──────────▶ │  INDEXEDDB   │",
        "└──────────────┘           └───────────────┘             └──────────────┘",
        "",
        "$ npm run build && docker compose up -d",
        "▸ [pwa]     Service worker voor offline gebruik gebouwd",
        "▸ [privacy] 0 cookies · 0 tracking · 100% lokale opslag",
        "▸ [sync]    Verlanglijstjes en budgetten lokaal opgeslagen",
        "✓ Klaar voor zelf hosten · broncode op GitHub"
      ].join("\n"),
      pointsEn: [
        "Zero signups, zero tracking, zero external servers",
        "Installable PWA + optional Docker self-hosting",
        "Clean wishlist organization and budget tracking"
      ],
      pointsNl: [
        "Geen account nodig, geen tracking, geen cloud",
        "Installeerbare PWA + Docker self-hosting ondersteuning",
        "Overzichtelijk verlanglijst- en budgetbeheer"
      ],
      tags: ["TypeScript", "React", "PWA", "Docker", "Offline-First"]
    },
    CortexMD: {
      key: "CortexMD",
      label: "CortexMD",
      primaryLang: "TypeScript",
      kickerEn: "AI & PKM PLATFORM",
      kickerNl: "AI & KENNISPLATFORM",
      statusEn: "MARKDOWN-FIRST · SELF-HOSTED",
      statusNl: "MARKDOWN-FIRST · ZELF-GEHOST",
      path: "~/lukag712/CortexMD",
      repoUrl: "https://github.com/LukaG712/CortexMD",
      repoPrivate: false,
      liveUrl: null,
      screenshot: "./images/projects/cortexmd.webp",
      descEn:
        "Self-hosted, Markdown-first, AI-native personal knowledge management platform inspired by Obsidian, Notion, and NotebookLM.",
      descNl:
        "Zelf-gehost, Markdown-first en AI-native kennisbeheerplatform geïnspireerd door Obsidian, Notion en NotebookLM.",
      traceEn: [
        "┌─────────────┐   FS WATCH   ┌──────────────┐   SQL FTS5   ┌────────────┐",
        "│  MARKDOWN   │ ───────────▶ │   NEXT.JS    │ ───────────▶ │  LOCAL DB  │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ npm run dev",
        "▸ [sqlite]   Mounted FTS5 + local vector index (0 cloud calls)",
        "▸ [markdown] Parsed 142 notes · resolved [[wikilinks]]",
        "▸ [rag]      Local retrieval context ready on :3000",
        "✓ Ready: plain Markdown files remain source of truth"
      ].join("\n"),
      traceNl: [
        "┌─────────────┐  FS WATCH    ┌──────────────┐   SQL FTS5   ┌────────────┐",
        "│  MARKDOWN   │ ───────────▶ │   NEXT.JS    │ ───────────▶ │ LOKALE DB  │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ npm run dev",
        "▸ [sqlite]   Lokale FTS5 + vector-index geladen (0 cloudverzoeken)",
        "▸ [markdown] 142 notities verwerkt · [[wikilinks]] gekoppeld",
        "▸ [rag]      Lokale AI-zoeker klaar op poort :3000",
        "✓ Klaar: gewone Markdown-bestanden blijven de bron"
      ].join("\n"),
      pointsEn: [
        "Plain Markdown vault compatible with Obsidian workflows",
        "SQLite persistence built for homelabs & Proxmox",
        "Local RAG Q&A across personal knowledge bases"
      ],
      pointsNl: [
        "Markdown-vault compatibel met Obsidian-workflows",
        "SQLite-opslag ontworpen voor homelabs & Proxmox",
        "Lokale RAG-vragen over persoonlijke kennisbanken"
      ],
      tags: ["TypeScript", "Next.js", "SQLite", "RAG", "Markdown", "Self-Hosted"]
    },
    Mimic: {
      key: "Mimic",
      label: "Mimic",
      primaryLang: "JavaScript",
      kickerEn: "CDP WEB ARCHIVER & ANALYZER",
      kickerNl: "CDP WEB-ARCHIVER & ANALYSE",
      statusEn: "CDP ENGINE · OPEN SOURCE",
      statusNl: "CDP ENGINE · OPEN SOURCE",
      path: "~/lukag712/Mimic",
      repoUrl: "https://github.com/LukaG712/Mimic",
      repoPrivate: false,
      liveUrl: null,
      screenshot: "./images/projects/mimic.webp",
      descEn:
        "Capture live websites into self-contained offline directories via Chrome DevTools Protocol (CDP), complete with a local caching proxy and static JS bundle analysis via REA.",
      descNl:
        "Leg live websites vast in offline mappen via Chrome DevTools Protocol (CDP), inclusief een lokale caching-proxy en JS-bundelanalyse via REA.",
      traceEn: [
        "┌─────────────┐   CDP HOOK   ┌──────────────┐   OFFLINE    ┌────────────┐",
        "│  CHROMIUM   │ ───────────▶ │    PROXY     │ ───────────▶ │   MIRROR   │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ node src/cli.js capture https://target.dev mirror --rea",
        "▸ [cdp]    Headless Chromium attached · intercepting network",
        "▸ [assets] Mirrored HTML, CSS, WOFF2 fonts & SPA chunks",
        "▸ [verify] Desktop 1440x900 & Mobile 390x844 audit passed",
        "✓ Serving offline at http://localhost:3000"
      ].join("\n"),
      traceNl: [
        "┌─────────────┐   CDP HOOK   ┌──────────────┐   OFFLINE    ┌────────────┐",
        "│  CHROMIUM   │ ───────────▶ │    PROXY     │ ───────────▶ │   MIRROR   │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ node src/cli.js capture https://target.dev mirror --rea",
        "▸ [cdp]    Headless Chromium gekoppeld · netwerk vastleggen",
        "▸ [assets] HTML, CSS, WOFF2-fonts & JS-bundels offline bewaard",
        "▸ [verify] Desktop 1440x900 & Mobiel 390x844 gecontroleerd",
        "✓ Offline beschikbaar op http://localhost:3000"
      ].join("\n"),
      pointsEn: [
        "Dual engine: CDP browser capture + Python static crawler",
        "Local caching proxy server for faithful offline replay",
        "Automated desktop & mobile viewport verification"
      ],
      pointsNl: [
        "Dubbele engine: CDP-capture + Python statische crawler",
        "Lokale caching-proxy voor getrouwe offline weergave",
        "Automatische desktop- en mobiele viewport-verificatie"
      ],
      tags: ["JavaScript", "Node.js", "CDP", "Python", "REA", "Archiver"]
    },
    theorie: {
      key: "theorie",
      label: "Theorie B",
      primaryLang: "JavaScript",
      kickerEn: "OFFLINE EXAM & SPACED-REP PWA",
      kickerNl: "OFFLINE EXAMEN & HERHAAL-PWA",
      statusEn: "LIVE PWA · ZERO DEPENDENCIES",
      statusNl: "LIVE PWA · NUL DEPENDENCIES",
      path: "~/lukag712/theorie",
      repoUrl: "https://github.com/LukaG712/theorie",
      repoPrivate: false,
      liveUrl: "https://lukag712.github.io/theorie/",
      screenshot: "./images/projects/theorie.webp",
      previewMeta: {
        domain: "lukag712.github.io/theorie/",
        badgeEn: "LIVE · OFFLINE PWA",
        badgeNl: "LIVE · OFFLINE PWA",
        stats: [
          { value: "1,034", labelEn: "Questions", labelNl: "Vragen" },
          { value: "35", labelEn: "Topics", labelNl: "Onderwerpen" },
          { value: "7", labelEn: "Arcade Modes", labelNl: "Arcademodi" }
        ],
        footEn: "DUTCH TTS + 15S TIMER · JSON BACKUP",
        footNl: "NL SPRAAK + 15S TIMER · JSON-BACK-UP"
      },
      descEn:
        "Zero-dependency static offline PWA for the Belgian driver's license B theory exam with 1,034 questions across 35 syllabus topics, 50-point heavy-fault rules, Dutch speech synthesis, spaced repetition, and 7 arcade modes.",
      descNl:
        "Statische offline PWA zonder externe packages voor het Belgische theorie-examen rijbewijs B: 1.034 vragen over 35 onderwerpen, 50-puntenregels, Nederlandse voorleesfunctie, slim herhalen en 7 arcademodi.",
      traceEn: [
        "┌─────────────┐   SW CACHE   ┌──────────────┐   LOCAL DB   ┌────────────┐",
        "│  STATIC UI  │ ───────────▶ │ QUESTIONS.JS │ ───────────▶ │ STORAGE    │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ node validate.mjs",
        "▸ [bank]   1,034 unique questions across 35 syllabus topics",
        "▸ [rules]  50-pt exam (41/50 pass, 2x heavy fault instant fail)",
        "▸ [srs]    Spaced repetition (1/3/7/14/30d) + Dutch TTS 15s timer",
        "✓ Live at lukag712.github.io/theorie/"
      ].join("\n"),
      traceNl: [
        "┌─────────────┐   SW CACHE   ┌──────────────┐   LOCAL DB   ┌────────────┐",
        "│  STATIC UI  │ ───────────▶ │ QUESTIONS.JS │ ───────────▶ │ STORAGE    │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ node validate.mjs",
        "▸ [bank]   1.034 unieke vragen over 35 syllabusonderwerpen",
        "▸ [regels] 50-puntenexamen (41/50 geslaagd, 2x zware fout gezakt)",
        "▸ [srs]    Slim herhalen (1/3/7/14/30d) + NL voorlezen & 15s timer",
        "✓ Live op lukag712.github.io/theorie/"
      ].join("\n"),
      pointsEn: [
        "Official-style 50-point exam scoring, heavy-fault rules & Dutch TTS 15s timer",
        "Spaced repetition, flashcards, traffic sign battle & 7 arcade quiz modes",
        "Keyboard accessible, offline installable & JSON progress backup/restore"
      ],
      pointsNl: [
        "50-puntenexamen met zware foutenregels, NL-spraak & 15-secondentimer",
        "Slim herhalen, studiekaarten, Borden Battle & 7 arcademodi",
        "Toetsenbordtoegankelijk, offline installeerbaar & JSON-back-up/herstel"
      ],
      tags: ["JavaScript", "PWA", "Offline-First", "Accessibility", "Spaced Repetition"]
    },
    "Street-Racing-Drag": {
      key: "Street-Racing-Drag",
      label: "Street Drag",
      primaryLang: "JavaScript",
      kickerEn: "PHASER 4 ES-MODULE ARCADE GAME",
      kickerNl: "PHASER 4 ES-MODULE ARCADEGAME",
      statusEn: "LIVE WEB GAME · NO BUNDLER",
      statusNl: "LIVE WEBGAME · ZONDER BUNDLER",
      path: "~/lukag712/Street-Racing-Drag",
      repoUrl: "https://github.com/LukaG712/Street-Racing-Drag",
      repoPrivate: false,
      liveUrl: "https://lukag712.github.io/Street-Racing-Drag/",
      screenshot: "./images/projects/street-racing-drag.webp",
      previewMeta: {
        domain: "lukag712.github.io/Street-Racing-Drag/",
        badgeEn: "LIVE · PHASER 4",
        badgeNl: "LIVE · PHASER 4",
        stats: [
          { value: "85", labelEn: "Real Engines", labelNl: "Echte Motoren" },
          { value: "144", labelEn: "Tune Parts", labelNl: "Onderdelen" },
          { value: "16 Ch", labelEn: "Story Mode", labelNl: "Story Mode" }
        ],
        footEn: "PURE ES MODULES · ZERO BUILD STEP",
        footNl: "PURE ES-MODULES · GEEN BUILDSTAP"
      },
      descEn:
        "Browser-based arcade drag racing game built with Phaser 4 using pure ES modules and zero bundler. Features a 16-chapter Story Mode, 85 real-world engines, 144 standalone parts, Launch Lab reaction trainer, and a simulated 1/4-mile dyno garage.",
      descNl:
        "Arcade dragracing-game in de browser gebouwd met Phaser 4 en pure ES-modules zonder bundler. Met 16-hoofdstukken Story Mode, 85 echte motoren, 144 losse onderdelen, Launch Lab reactietrainer en 1/4-mijl dynogarage.",
      traceEn: [
        "┌─────────────┐   ES MODS    ┌──────────────┐   PHYSICS    ┌────────────┐",
        "│  PHASER 4   │ ───────────▶ │ GARAGE/SHOP  │ ───────────▶ │ 1/4-MILE   │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ python3 -m http.server 8080 # zero build step",
        "▸ [story]  16 chapters across 3 acts + Pink Slip Boss Battles",
        "▸ [builds] 85 real-world engines + 144 standalone parts (16 slots)",
        "▸ [lab]    Sportsman & Pro tree reaction trainer + dyno telemetry",
        "✓ Live at lukag712.github.io/Street-Racing-Drag/"
      ].join("\n"),
      traceNl: [
        "┌─────────────┐   ES MODS    ┌──────────────┐   PHYSICS    ┌────────────┐",
        "│  PHASER 4   │ ───────────▶ │ GARAGE/SHOP  │ ───────────▶ │ 1/4-MILE   │",
        "└─────────────┘              └──────────────┘              └────────────┘",
        "",
        "$ python3 -m http.server 8080 # geen buildstap",
        "▸ [story]  16 hoofdstukken in 3 aktes + Pink Slip Boss Battles",
        "▸ [builds] 85 echte motoren + 144 losse onderdelen (16 slots)",
        "▸ [lab]    Sportsman & Pro tree reactietrainer + dynotelemetrie",
        "✓ Live op lukag712.github.io/Street-Racing-Drag/"
      ].join("\n"),
      pointsEn: [
        "Pure ES modules — zero bundler or build step required",
        "85 real-world engines (incl. 15 crate-only legends) & 144 performance parts",
        "16-chapter Story Mode, Launch Lab trainer & live pixel-art dyno turntable"
      ],
      pointsNl: [
        "Pure ES-modules — geen bundler of buildstap nodig",
        "85 echte motoren (incl. 15 crate-exclusives) & 144 losse onderdelen",
        "16-hoofdstukken Story Mode, Launch Lab trainer & live dynogarage"
      ],
      tags: ["JavaScript", "Phaser 4", "ES Modules", "Game Dev", "Zero-Build"]
    }
  };

  const CATALOG_PROJECTS = [
    {
      name: "OrtheseDesign",
      displayName: "Orthese Design",
      categories: ["ai", "tools"],
      ortheseApp: "design",
      language: "TypeScript",
      repoUrl: "https://github.com/LukaG712/OrtheseDesign",
      repoPrivate: false,
      liveUrl: "https://frontwork-page.vercel.app/",
      descEn:
        "Flagship local-first visual design & AI app-building studio. 12 live UI kits, 199 components, AST React code editing, BYO AI & MCP server.",
      descNl:
        "Vlaggenschip local-first visuele ontwerp- en AI-appstudio. 12 live UI-kits, 199 componenten, AST React-bewerking, eigen AI & MCP-server.",
      topics: ["Electron", "React 19", "Tailwind CSS", "MCP"]
    },
    {
      name: "ScoutList",
      displayName: "ScoutList",
      categories: ["ai", "web"],
      workbenchKey: "ScoutList",
      language: "TypeScript",
      repoUrl: null,
      repoPrivate: true,
      liveUrl: "https://scoutlist-575731071064.europe-west2.run.app",
      descEn:
        "AI-powered product discovery, GitHub repo scouting, Markdown Reader & repo sync, and mobile-first wishlist PWA on Google Cloud Run.",
      descNl:
        "AI-gedreven productontdekking, GitHub-reposcouting, Markdown Reader met reposync en mobiele verlanglijst-PWA op Google Cloud Run.",
      topics: ["Next.js", "Firebase", "Firestore", "Cloud Run"]
    },
    {
      name: "Neo",
      displayName: "Neo",
      categories: ["ai", "tools"],
      workbenchKey: "Neo",
      language: "Python · React",
      repoUrl: "https://github.com/LukaG712/Neo",
      repoPrivate: false,
      liveUrl: null,
      descEn: WORKSPACE_DATA.Neo.descEn,
      descNl: WORKSPACE_DATA.Neo.descNl,
      topics: ["FastAPI", "Electron", "Ollama", "Local AI"]
    },
    {
      name: "CortexMD",
      displayName: "CortexMD",
      categories: ["ai", "web"],
      workbenchKey: "CortexMD",
      language: "TypeScript",
      repoUrl: "https://github.com/LukaG712/CortexMD",
      repoPrivate: false,
      liveUrl: null,
      descEn: WORKSPACE_DATA.CortexMD.descEn,
      descNl: WORKSPACE_DATA.CortexMD.descNl,
      topics: ["Next.js", "SQLite", "RAG", "Markdown"]
    },
    {
      name: "Trinity",
      displayName: "Trinity",
      categories: ["web"],
      workbenchKey: "Trinity",
      language: "TypeScript",
      repoUrl: "https://github.com/LukaG712/Trinity",
      repoPrivate: false,
      liveUrl: null,
      descEn: WORKSPACE_DATA.Trinity.descEn,
      descNl: WORKSPACE_DATA.Trinity.descNl,
      topics: ["React", "PWA", "Docker", "Offline-First"]
    },
    {
      name: "Mimic",
      displayName: "Mimic",
      categories: ["tools"],
      workbenchKey: "Mimic",
      language: "JavaScript",
      repoUrl: "https://github.com/LukaG712/Mimic",
      repoPrivate: false,
      liveUrl: null,
      descEn: WORKSPACE_DATA.Mimic.descEn,
      descNl: WORKSPACE_DATA.Mimic.descNl,
      topics: ["Node.js", "CDP", "Python", "REA"]
    },
    {
      name: "theorie",
      displayName: "Theorie B",
      categories: ["web"],
      workbenchKey: "theorie",
      language: "JavaScript",
      repoUrl: "https://github.com/LukaG712/theorie",
      repoPrivate: false,
      liveUrl: "https://lukag712.github.io/theorie/",
      descEn: WORKSPACE_DATA.theorie.descEn,
      descNl: WORKSPACE_DATA.theorie.descNl,
      topics: ["PWA", "Offline-First", "Dutch TTS", "Zero-Deps"]
    },
    {
      name: "Street-Racing-Drag",
      displayName: "Street Drag",
      categories: ["web"],
      workbenchKey: "Street-Racing-Drag",
      language: "JavaScript",
      repoUrl: "https://github.com/LukaG712/Street-Racing-Drag",
      repoPrivate: false,
      liveUrl: "https://lukag712.github.io/Street-Racing-Drag/",
      descEn: WORKSPACE_DATA["Street-Racing-Drag"].descEn,
      descNl: WORKSPACE_DATA["Street-Racing-Drag"].descNl,
      topics: ["Phaser 4", "ES Modules", "Game Dev", "Zero-Build"]
    }
  ];

  const htmlEl = document.documentElement;
  const heroTitleEl = document.getElementById("hero-title");
  const topEmailBtn = document.getElementById("top-email-btn");
  const topLangBtn = document.getElementById("top-lang-btn");
  const topThemeBtn = document.getElementById("top-theme-btn");
  const topSoundBtn = document.getElementById("top-sound-btn");
  const langBadgeText = document.getElementById("lang-badge-text");
  const themeBadgeText = document.getElementById("theme-badge-text");
  const soundBadgeText = document.getElementById("sound-badge-text");
  const localClockEl = document.getElementById("local-clock");
  const menuToggleBtn = document.getElementById("menu-toggle");
  const topbarRightWrap = document.querySelector(".topbar-right-wrap");
  const toastEl = document.getElementById("copy-toast");

  // Orthese Ecosystem elements
  const ortheseTabBar = document.getElementById("orthese-app-tabs");
  const ortheseTopologySvg = document.getElementById("orthese-topology-svg");
  const ortheseTraceBar = document.getElementById("orthese-trace-bar");
  const ortheseStatus = document.getElementById("orthese-status");
  const orthesePlatform = document.getElementById("orthese-platform");
  const ortheseAppTitle = document.getElementById("orthese-app-title");
  const ortheseAppDesc = document.getElementById("orthese-app-desc");
  const ortheseAppPoints = document.getElementById("orthese-app-points");
  const ortheseAppTags = document.getElementById("orthese-app-tags");
  const ortheseAppActions = document.getElementById("orthese-app-actions");
  const ortheseShotWrap = document.getElementById("orthese-shot-wrap");
  const ortheseShot = document.getElementById("orthese-shot");
  const ortheseShotLabel = document.getElementById("orthese-shot-label");

  // Workspace elements
  const pillBar = document.getElementById("xai-pill-bar");
  const wsKicker = document.getElementById("ws-kicker");
  const wsPath = document.getElementById("ws-path");
  const wsTrace = document.querySelector("#ws-trace code");
  const wsStatus = document.getElementById("ws-status");
  const wsTitle = document.getElementById("ws-title");
  const wsDesc = document.getElementById("ws-desc");
  const wsPoints = document.getElementById("ws-points");
  const wsTags = document.getElementById("ws-tags");
  const wsRepoBtn = document.getElementById("ws-repo-btn");
  const wsLiveBtn = document.getElementById("ws-live-btn");
  const wsPrivateBadge = document.getElementById("ws-private-badge");
  const wsShot = document.getElementById("ws-shot");
  const wsShotPreview = document.getElementById("ws-shot-preview");
  const wsShotLabel = document.getElementById("ws-shot-label");

  // Repo Index elements
  const repoGrid = document.getElementById("home-projects");
  const filterButtons = document.querySelectorAll(".mono-filter[data-filter]");
  const searchInput = document.getElementById("project-search");
  const searchForm = document.getElementById("project-search-form");
  const searchStatus = document.getElementById("project-search-status");
  const searchEmpty = document.getElementById("project-search-empty");

  // Terminal elements
  const termLog = document.getElementById("ca-terminal-log");
  const termForm = document.getElementById("ca-terminal-form");
  const termInput = document.getElementById("ca-terminal-input");
  const termChips = document.querySelectorAll("[data-term-cmd]");

  // Contact & CV
  const printCvBtn = document.getElementById("print-cv-btn");
  const copyVcardBtn = document.getElementById("copy-vcard-btn");
  const messageTextarea = document.getElementById("contact-message");
  const charCounter = document.getElementById("char-counter");
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  // Command Palette
  const cmdModal = document.getElementById("cmd-modal");
  const cmdTrigger = document.getElementById("cmd-trigger");
  const cmdCloseBtn = document.getElementById("cmd-close-btn");
  const cmdInput = document.getElementById("cmd-input");
  const cmdResults = document.getElementById("cmd-results");

  let activeOrtheseApp = "design";
  let activeWorkspaceKey = "ScoutList";
  let activeFilter = "all";
  let catalogProjects = CATALOG_PROJECTS.map((p) => ({ ...p }));
  let contribPayload = null;
  let toastTimer = null;
  let cmdSelectedIndex = 0;
  let redrawAsciiSeams = null;
  let redrawDitherBg = null;
  let redrawSpiral = null;
  let soundEnabled = true;
  let audioCtx = null;

  function playUiSound(kind = "click") {
    if (!soundEnabled) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const isToggle = kind === "toggle";
      const isOpen = kind === "open";
      osc.type = "triangle";
      osc.frequency.setValueAtTime(isOpen ? 520 : isToggle ? 680 : 880, now);
      osc.frequency.exponentialRampToValueAtTime(isOpen ? 340 : 280, now + 0.022);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.026);
    } catch { /* ignore audio context restrictions */ }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* =========================================================
     1. TOAST & CLIPBOARD
     ========================================================= */
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-active");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-active"), 2300);
  }

  function copyText(text, msgEn, msgNl) {
    const msg = htmlEl.lang === "nl" ? msgNl : msgEn;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand("copy");
      showToast(msg);
    } catch {
      showToast(text);
    }
    document.body.removeChild(t);
  }

  /* =========================================================
     2. PER-CHARACTER ODOMETER & 3D HEADLINE & SCRAMBLE
     ========================================================= */
  function buildOdometerElement(el) {
    const text = el.textContent.trim();
    if (!text) return;
    el.setAttribute("aria-label", text);
    const wrap = document.createElement("span");
    wrap.className = "odo-wrap";
    wrap.setAttribute("aria-hidden", "true");

    Array.from(text).forEach((ch, idx) => {
      if (ch === " ") {
        const sp = document.createElement("span");
        sp.innerHTML = "&nbsp;";
        wrap.appendChild(sp);
        return;
      }
      const col = document.createElement("span");
      col.className = "odo-col";
      col.style.setProperty("--char-idx", String(idx % 12));

      const ghost = document.createElement("span");
      ghost.className = "odo-ghost";
      ghost.textContent = ch;

      const track = document.createElement("span");
      track.className = "odo-track";
      const s1 = document.createElement("span");
      s1.textContent = ch;
      const s2 = document.createElement("span");
      s2.textContent = ch;
      track.appendChild(s1);
      track.appendChild(s2);

      col.appendChild(ghost);
      col.appendChild(track);
      wrap.appendChild(col);
    });

    el.textContent = "";
    el.appendChild(wrap);
  }

  function buildAllOdometers() {
    document.querySelectorAll("[data-odometer]").forEach(buildOdometerElement);
  }

  function animateHeroWords() {
    if (!heroTitleEl) return;
    const raw = heroTitleEl.dataset[htmlEl.lang === "nl" ? "nl" : "en"] || heroTitleEl.textContent.trim();
    const words = raw.split(/\s+/);
    heroTitleEl.innerHTML = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "word-3d";
      span.textContent = word;
      span.style.transitionDelay = `${i * 45}ms`;
      heroTitleEl.appendChild(span);
      if (i < words.length - 1) heroTitleEl.appendChild(document.createTextNode(" "));
    });
    requestAnimationFrame(() => {
      heroTitleEl.querySelectorAll(".word-3d").forEach((w) => w.classList.add("is-revealed"));
    });
  }

  // Active Section Nav Highlight Observer
  if ("IntersectionObserver" in window) {
    const navLinks = new Map();
    document.querySelectorAll(".topbar-nav a[data-nav]").forEach((a) => {
      navLinks.set(a.dataset.nav, a);
    });
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (!navLinks.has(id)) return;
          navLinks.forEach((link, key) => link.classList.toggle("is-active", key === id));
        });
      },
      { rootMargin: "-28% 0px -60% 0px", threshold: 0 }
    );
    document.querySelectorAll("section[id]").forEach((sec) => {
      if (navLinks.has(sec.id)) sectionObserver.observe(sec);
    });
  }

  /* =========================================================
     3. THEME & LANGUAGE SWITCHERS + CLOCK
     ========================================================= */
  function setTheme(theme, persist = false) {
    const selected = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", selected);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", selected === "light" ? "#FAFAFA" : "#020202");
    if (themeBadgeText) themeBadgeText.textContent = selected === "dark" ? "DARK" : "LIGHT";
    if (redrawAsciiSeams) redrawAsciiSeams();
    if (redrawDitherBg) redrawDitherBg();
    if (redrawSpiral) redrawSpiral();
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, selected);
      } catch { /* ignore */ }
    }
  }

  function toggleTheme() {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next, true);
    showToast(
      htmlEl.lang === "nl"
        ? next === "dark" ? "Donker B/W thema" : "Licht B/W thema"
        : next === "dark" ? "Dark B/W theme" : "Light B/W theme"
    );
  }

  function applyLanguage(lang, persist = false) {
    const selected = lang === "nl" ? "nl" : "en";
    htmlEl.lang = selected;
    if (langBadgeText) langBadgeText.textContent = selected.toUpperCase();

    document.querySelectorAll("[data-en][data-nl]").forEach((el) => {
      if (el.id === "hero-title") return; // handled by animateHeroWords
      el.textContent = el.dataset[selected];
    });

    document.querySelectorAll("[data-placeholder-en][data-placeholder-nl]").forEach((el) => {
      el.placeholder = selected === "nl" ? el.dataset.placeholderNl : el.dataset.placeholderEn;
    });

    document.querySelectorAll("img[data-alt-en][data-alt-nl]").forEach((img) => {
      img.alt = selected === "nl" ? img.dataset.altNl : img.dataset.altEn;
    });

    animateHeroWords();
    buildAllOdometers();
    renderOrtheseApp(activeOrtheseApp);
    renderWorkspace(activeWorkspaceKey);
    renderRepoGrid(catalogProjects);
    if (contribPayload) renderContributionMatrix(contribPayload);
    setSound(soundEnabled, false);
    document.dispatchEvent(new CustomEvent("portfolio:langchange"));

    if (persist) {
      try {
        localStorage.setItem(LANG_KEY, selected);
      } catch { /* ignore */ }
    }
  }

  function setSound(enabled, persist = false) {
    soundEnabled = Boolean(enabled);
    if (soundEnabled) {
      htmlEl.removeAttribute("data-sound-off");
    } else {
      htmlEl.setAttribute("data-sound-off", "");
    }
    if (topSoundBtn) topSoundBtn.setAttribute("aria-pressed", String(soundEnabled));
    if (soundBadgeText) {
      const isNl = htmlEl.lang === "nl";
      soundBadgeText.textContent = soundEnabled
        ? (isNl ? "Geluid" : "Sound")
        : (isNl ? "Gedempt" : "Muted");
    }
    if (persist) {
      try {
        localStorage.setItem(SOUND_KEY, soundEnabled ? "on" : "off");
      } catch { /* ignore */ }
    }
  }

  function toggleSound() {
    const next = !soundEnabled;
    setSound(next, true);
    if (next) playUiSound("toggle");
    showToast(
      htmlEl.lang === "nl"
        ? (next ? "UI-geluid aan" : "UI-geluid uit")
        : (next ? "UI sound on" : "UI sound muted")
    );
  }

  if (topThemeBtn) {
    topThemeBtn.addEventListener("click", () => {
      playUiSound("toggle");
      toggleTheme();
    });
  }
  if (topSoundBtn) topSoundBtn.addEventListener("click", toggleSound);
  if (topLangBtn) {
    topLangBtn.addEventListener("click", () => {
      playUiSound("toggle");
      const next = htmlEl.lang === "nl" ? "en" : "nl";
      applyLanguage(next, true);
      showToast(next === "nl" ? "Taal: Nederlands" : "Language: English");
    });
  }
  if (topEmailBtn) {
    topEmailBtn.addEventListener("click", () => {
      copyText("gosseyeluka@gmail.com", "Copied gosseyeluka@gmail.com", "Gekopieerd: gosseyeluka@gmail.com");
    });
  }

  function updateClock() {
    if (!localClockEl) return;
    try {
      const timeStr = new Intl.DateTimeFormat("nl-BE", {
        timeZone: "Europe/Brussels",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(new Date());
      localClockEl.firstElementChild.textContent = timeStr;
    } catch {
      localClockEl.firstElementChild.textContent = new Date().toTimeString().slice(0, 8);
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* =========================================================
     4. CONCENTRIC KINETIC SPIRAL CANVAS (30-RING FULL-BLEED CRESCENT)
     ========================================================= */
  function initSpiralStage() {
    const canvas = document.getElementById("spiral-canvas");
    const wrapper = document.querySelector(".hero-takeover-wrapper");
    const heroStage = document.getElementById("hero-stage");
    const holdPill = document.getElementById("spiral-hold-pill");
    const spiralCol = document.getElementById("hero-spiral-col");
    if (!canvas || !spiralCol) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const PHRASE = "LUKA GOSSEYE ";
    const RING_COUNT = 30;
    const BAND_SPREAD = 0.65 * Math.PI;
    const RIPPLE_DURATION = 1.8;
    const RIPPLE_MAX_RADIUS = 1.6;
    const RIPPLE_WIDTH = 0.85;
    const RIPPLE_RADIAL_PUSH = 0.045;
    const RIPPLE_SCALE_BOOST = 0.5;
    const HOLD_GATHER_SCALE = 0.12;
    const HOLD_GLITCH_RATE = 9.0;
    const HOLD_GLITCH_FRACTION = 0.15;
    const HOLD_SHAKE_FRACTION = 0.18;
    const ENTRANCE_FADE = 0.5;

    let width = 1;
    let height = 1;
    let halfDesignPx = 420;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let takeover = 0;
    let simTime = prefersReduced ? 2.8 : 0;
    let lastTs = performance.now();
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let smoothScrollBoost = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let smoothMouseX = -9999;
    let smoothMouseY = -9999;
    let mouseTarget = 0;
    let mouseSmooth = 0;
    let isHolding = false;
    let holdCharged = false;
    let holdCharge = 0;
    let holdGather = 0;
    let lastReleaseTime = -1;
    let isVisible = true;
    let rafId = 0;
    let scrollTicking = false;
    let resizeTimer = 0;
    let wrapperTop = 0;
    let wrapperTravel = 1;
    let canvasLeft = 0;
    let canvasTop = 0;
    const ripples = prefersReduced ? [] : [{ start: 0, strength: 0.9 }];
    const ringCharge = new Float32Array(RING_COUNT);
    const ringGather = new Float32Array(RING_COUNT);
    const ringVelocityOffset = new Float32Array(RING_COUNT);
    const ringSmoothOffset = new Float32Array(RING_COUNT);
    const ringHoldPauseOffset = new Float32Array(RING_COUNT);

    function smoothstep(edge0, edge1, x) {
      if (edge0 === edge1) return x >= edge1 ? 1 : 0;
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    }

    function wrapAngle(a) {
      let x = a;
      while (x > Math.PI) x -= Math.PI * 2;
      while (x < -Math.PI) x += Math.PI * 2;
      return x;
    }

    function createRng(seedInit) {
      let state = seedInit >>> 0;
      return function () {
        state = (state + 0x6D2B79F5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    // High-resolution sprite atlas for glyphs (reduces per-frame text rasterization cost)
    const uniqueChars = Array.from(new Set(PHRASE));
    const charToAtlas = new Map();
    uniqueChars.forEach((ch, idx) => charToAtlas.set(ch, idx));

    const CELL_PX = 64;
    const ATLAS_COLS = 8;
    const ATLAS_ROWS = Math.ceil(uniqueChars.length / ATLAS_COLS);
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = ATLAS_COLS * CELL_PX;
    atlasCanvas.height = ATLAS_ROWS * CELL_PX;
    const atlasCtx = atlasCanvas.getContext("2d");

    function bakeGlyphAtlas() {
      if (!atlasCtx) return;
      const isLight = htmlEl.getAttribute("data-theme") === "light";
      atlasCtx.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
      atlasCtx.fillStyle = isLight ? "#0A0A0A" : "#FFFFFF";
      atlasCtx.textAlign = "center";
      atlasCtx.textBaseline = "middle";
      atlasCtx.font = `500 44px "GeistMono", monospace`;

      uniqueChars.forEach((ch, idx) => {
        if (ch === " ") return;
        const col = idx % ATLAS_COLS;
        const row = Math.floor(idx / ATLAS_COLS);
        const cx = col * CELL_PX + CELL_PX * 0.5;
        const cy = row * CELL_PX + CELL_PX * 0.54;
        atlasCtx.fillText(ch, cx, cy);
      });
    }

    let rings = [];

    function buildRings() {
      const rng = createRng(424242);
      halfDesignPx = Math.max(height * 0.52, width * 0.55);
      const pxScale = Math.min(1.06, Math.max(0.68, halfDesignPx / 480));

      rings = Array.from({ length: RING_COUNT }, (_, idx) => {
        const a = idx / (RING_COUNT - 1);
        const radiusNorm = 0.06 + 1.39 * a;
        const radiusPx = radiusNorm * halfDesignPx;
        const speed = (idx % 2 === 0 ? 1 : -1) * (0.011 + (1 - a) * 0.036);
        const letterSizePx = (14 + 16 * a) * pxScale;
        const charsCount = Math.max(8, Math.floor((2 * Math.PI * radiusPx) / (0.6 * letterSizePx)));

        const bandCenter = rng() < 0.15
          ? rng() * Math.PI * 2
          : 0.25 + (rng() - 0.5) * BAND_SPREAD;
        const bandWidthFactor = rng() < 0.1
          ? 0.05 + 0.15 * rng()
          : 0.25 + 0.35 * a + 0.3 * rng();
        const bandHalfWidth = Math.min(0.98, bandWidthFactor) * Math.PI;
        const bandSoftness = Math.PI * (0.07 + 0.13 * rng());
        const arrivalTime = 1.15 * smoothstep(0, 1, Math.max(0, radiusNorm - 0.425) / 1.45);

        const isCharSlot = new Uint8Array(charsCount);
        const slotCharIdx = new Int16Array(charsCount);
        let cursor = 0;
        while (cursor < charsCount) {
          for (let p = 0; p < PHRASE.length && cursor < charsCount; p++) {
            isCharSlot[cursor] = 1;
            slotCharIdx[cursor] = charToAtlas.get(PHRASE[p]) ?? 0;
            cursor++;
          }
          const gapLen = 1 + Math.floor(3 * rng());
          cursor += gapLen;
        }

        const thetaStart = rng() * Math.PI * 2;
        const stepAngle = (Math.PI * 2) / charsCount;
        const bandEdgeOuter = bandHalfWidth + bandSoftness;
        const bandEdgeInner = Math.max(0, bandHalfWidth - bandSoftness);
        const slots = [];

        for (let s = 0; s < charsCount; s++) {
          const theta0 = thetaStart + s * stepAngle;
          const angularDist = Math.abs(wrapAngle(theta0 - bandCenter));
          const bandWeight = smoothstep(bandEdgeOuter, bandEdgeInner, angularDist);
          const showAsLetter = isCharSlot[s] === 1 && (bandWeight > 0.7 || (bandWeight >= 0.3 && rng() < bandWeight));

          const rawSeed = theta0 * 7.13 + radiusNorm * 13.97;
          const rawFract = Math.sin(rawSeed * 12.9898) * 43758.5453;
          const threshold = rawFract - Math.floor(rawFract);
          const shakeRaw = Math.sin((theta0 * 91.17 + radiusNorm * 47.91)) * 24634.6345;
          const shakeSeed = shakeRaw - Math.floor(shakeRaw);

          const atlasIdx = showAsLetter ? slotCharIdx[s] : -1;
          const isSpace = showAsLetter && PHRASE && uniqueChars[atlasIdx] === " ";
          if (isSpace) continue;

          slots.push({
            theta0,
            atlasIdx,
            isBaseDot: !showAsLetter,
            sizePx: showAsLetter ? letterSizePx * (0.85 + 0.15 * bandWeight) : 5 * pxScale,
            threshold,
            rawSeed,
            shakeSeed,
            canShake: shakeSeed < HOLD_SHAKE_FRACTION
          });
        }

        const ringDim = 0.78 + 0.22 * smoothstep(0, 0.85, Math.min(1, radiusNorm));

        return {
          idx,
          a,
          radiusNorm,
          radiusPx,
          speed,
          arrivalTime,
          ringDim,
          slots
        };
      });
    }

    function measureWrapper() {
      const rect = canvas.getBoundingClientRect();
      canvasLeft = rect.left;
      canvasTop = rect.top;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      if (wrapper) {
        const wRect = wrapper.getBoundingClientRect();
        wrapperTop = wRect.top + window.scrollY;
        wrapperTravel = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      }
    }

    function resize() {
      measureWrapper();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bakeGlyphAtlas();
      buildRings();
      draw(0);
    }

    function updateTakeover() {
      scrollTicking = false;
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (Math.abs(dy) > 0.1) {
        scrollVelocity = Math.max(-40, Math.min(40, scrollVelocity + dy * 0.08));
      }

      if (!wrapper || window.innerWidth <= 1080) {
        if (takeover !== 0) {
          takeover = 0;
          if (heroStage) heroStage.style.setProperty("--takeover", "0");
          if (prefersReduced) draw(0);
        }
        return;
      }
      const scrolled = Math.min(Math.max(window.scrollY - wrapperTop, 0), wrapperTravel);
      const nextTakeover = scrolled / wrapperTravel;
      if (Math.abs(nextTakeover - takeover) > 0.0005 || nextTakeover === 0 || nextTakeover === 1) {
        takeover = nextTakeover;
        if (heroStage) heroStage.style.setProperty("--takeover", takeover.toFixed(4));
        if (prefersReduced) draw(0);
      }
    }

    function onScroll() {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateTakeover);
      }
    }

    function updateHoldLabel() {
      if (!holdPill) return;
      const holdTextEl = holdPill.querySelector(".hold-pill-text") || holdPill;
      const holdTagEl = holdPill.querySelector(".hold-pill-tag");
      const isNl = htmlEl.lang === "nl";
      if (isHolding) {
        holdTextEl.textContent = holdCharged
          ? (isNl ? "LAAT LOS" : "RELEASE")
          : (isNl ? "BLIJF VASTHOUDEN" : "KEEP HOLDING");
        if (holdTagEl) holdTagEl.textContent = holdCharged ? "READY" : `${Math.round(holdCharge * 100)}%`;
        holdPill.classList.add("is-holding");
      } else {
        holdTextEl.textContent = isNl ? "KLIK & HOUD VAST" : "CLICK & HOLD";
        if (holdTagEl) holdTagEl.textContent = "HOLD";
        holdPill.classList.remove("is-holding");
      }
    }

    function startHold() {
      const rect = canvas.getBoundingClientRect();
      canvasLeft = rect.left;
      canvasTop = rect.top;
      isHolding = true;
      holdCharged = false;
      updateHoldLabel();
    }

    function releaseHold() {
      if (!isHolding) return;
      isHolding = false;
      if (holdCharged || holdCharge > 0.25) {
        lastReleaseTime = simTime;
        ripples.push({ start: simTime, strength: 0.7 + 0.6 * holdGather });
        while (ripples.length > 10) ripples.shift();
      }
      holdCharged = false;
      updateHoldLabel();
    }

    spiralCol.addEventListener("pointerdown", startHold);
    window.addEventListener("pointerup", releaseHold);
    window.addEventListener("pointercancel", releaseHold);
    document.addEventListener("portfolio:langchange", updateHoldLabel);

    spiralCol.addEventListener("pointerenter", (e) => {
      const rect = canvas.getBoundingClientRect();
      canvasLeft = rect.left;
      canvasTop = rect.top;
      mouseX = e.clientX - canvasLeft;
      mouseY = e.clientY - canvasTop;
      if (smoothMouseX < -5000) {
        smoothMouseX = mouseX;
        smoothMouseY = mouseY;
      }
      mouseTarget = 1;
    });

    spiralCol.addEventListener("pointermove", (e) => {
      mouseX = e.clientX - canvasLeft;
      mouseY = e.clientY - canvasTop;
      mouseTarget = 1;
    });

    spiralCol.addEventListener("pointerleave", () => {
      mouseTarget = 0;
      if (isHolding) releaseHold();
    });

    function drawAtlasGlyph(atlasIdx, x, y, angle, drawSize) {
      const col = atlasIdx % ATLAS_COLS;
      const row = Math.floor(atlasIdx / ATLAS_COLS);
      ctx.save();
      ctx.translate(x, y);
      if (angle !== 0) ctx.rotate(angle);
      ctx.drawImage(
        atlasCanvas,
        col * CELL_PX,
        row * CELL_PX,
        CELL_PX,
        CELL_PX,
        -drawSize * 0.5,
        -drawSize * 0.5,
        drawSize,
        drawSize
      );
      ctx.restore();
    }

    function draw(dt) {
      if (!prefersReduced) {
        simTime += dt;
        const mouseFadeRate = 1 - Math.exp(-6 * dt);
        mouseSmooth += (mouseTarget - mouseSmooth) * mouseFadeRate;
        const mousePosRate = 1 - Math.exp(-14 * dt);
        if (mouseTarget > 0) {
          smoothMouseX += (mouseX - smoothMouseX) * mousePosRate;
          smoothMouseY += (mouseY - smoothMouseY) * mousePosRate;
        }

        if (isHolding) {
          holdCharge = Math.min(1, holdCharge + dt / 0.9);
          holdGather = 1 - (1 - holdGather) * Math.exp(-dt / 4);
          if (!holdCharged && holdCharge >= 1) {
            holdCharged = true;
            updateHoldLabel();
          } else {
            const tag = holdPill?.querySelector(".hold-pill-tag");
            if (tag && !holdCharged) tag.textContent = `${Math.round(holdCharge * 100)}%`;
          }
        } else {
          holdCharge *= Math.exp(-10 * dt);
          holdGather *= Math.exp(-10 * dt);
        }

        scrollVelocity *= Math.exp(-5 * dt);
        smoothScrollBoost += (Math.min(40, Math.abs(scrollVelocity)) - smoothScrollBoost) * (1 - Math.exp(-4 * dt));

        const decayExp = Math.exp(-10 * dt);
        const relElapsed = simTime - lastReleaseTime;
        const relActive = lastReleaseTime >= 0 && relElapsed < RIPPLE_DURATION;
        const relRadius = relActive ? RIPPLE_MAX_RADIUS * smoothstep(0, 1, relElapsed / RIPPLE_DURATION) + 0.425 : Infinity;
        const offsetSmooth = 1 - Math.exp(-3 * dt);

        for (let r = 0; r < rings.length; r++) {
          const ring = rings[r];
          let c = ringCharge[r];
          let g = ringGather[r];
          if (isHolding) {
            const k = 1 - Math.exp(-14 * dt);
            c += (holdCharge - c) * k;
            g += (smoothstep(0, 1, holdCharge) * holdGather - g) * k;
          } else if (!relActive || relRadius >= ring.radiusNorm) {
            c *= decayExp;
            g *= decayExp;
          }
          ringCharge[r] = c;
          ringGather[r] = g;
          const easedC = smoothstep(0, 1, c);
          ringHoldPauseOffset[r] -= easedC * ring.speed * dt;

          let rPush = 0;
          for (const rp of ripples) {
            const elapsed = simTime - rp.start;
            if (elapsed < 0 || elapsed >= RIPPLE_DURATION) continue;
            const p = elapsed / RIPPLE_DURATION;
            const waveR = RIPPLE_MAX_RADIUS * smoothstep(0, 1, p);
            const bell = 1 - smoothstep(0, 0.425, Math.abs(ring.radiusNorm - waveR));
            const lifeFade = smoothstep(0, 0.22, p) * (1 - smoothstep(0.78, 1, p));
            const inf = bell * lifeFade * rp.strength;
            if (inf > rPush) rPush = inf;
          }

          const sSign = Math.sign(ring.speed) || 1;
          ringVelocityOffset[r] += (0.55 * rPush * sSign + ring.speed * smoothScrollBoost) * dt;
          ringSmoothOffset[r] += (ringVelocityOffset[r] - ringSmoothOffset[r]) * offsetSmooth;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.52;
      const cy = height * 0.49;

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (simTime - ripples[i].start > RIPPLE_DURATION) ripples.splice(i, 1);
      }

      const brushPx = 0.35 * halfDesignPx;
      const brushPxSq = brushPx * brushPx;
      const hasPointer = mouseSmooth > 0.01 && smoothMouseX > -5000;
      const hasRipples = ripples.length > 0;
      const glitchTick = Math.floor(simTime * HOLD_GLITCH_RATE);

      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        const ringAlpha = Math.max(0, Math.min(1, (simTime - ring.arrivalTime) / ENTRANCE_FADE));
        if (ringAlpha <= 0.01) continue;

        let rippleInf = 0;
        if (hasRipples) {
          for (const rp of ripples) {
            const elapsed = simTime - rp.start;
            if (elapsed < 0 || elapsed >= RIPPLE_DURATION) continue;
            const p = elapsed / RIPPLE_DURATION;
            const waveR = smoothstep(0, 1, p) * RIPPLE_MAX_RADIUS;
            const bell = 1 - smoothstep(0, RIPPLE_WIDTH * 0.5, Math.abs(ring.radiusNorm - waveR));
            const lifeFade = smoothstep(0, 0.22, p) * (1 - smoothstep(0.78, 1, p));
            rippleInf = Math.max(rippleInf, bell * lifeFade * rp.strength);
          }
        }

        const cCharge = smoothstep(0, 1, ringCharge[r]);
        const cGather = ringGather[r];
        const rCurr = ring.radiusPx * (1 - cGather * HOLD_GATHER_SCALE) + rippleInf * (halfDesignPx * RIPPLE_RADIAL_PUSH);
        const rotOffset = simTime * ring.speed + ringSmoothOffset[r] + ringHoldPauseOffset[r];
        const scaleMult = 1 + rippleInf * RIPPLE_SCALE_BOOST;
        const letterBaseAlpha = ringAlpha * ring.ringDim;
        const dotAlpha = letterBaseAlpha * 0.48;

        ctx.fillStyle = htmlEl.getAttribute("data-theme") === "light" ? "#0A0A0A" : "#FAFAFA";

        for (let i = 0; i < ring.slots.length; i++) {
          const slot = ring.slots[i];
          const theta = slot.theta0 + rotOffset;
          let x = cx + Math.cos(theta) * rCurr;
          let y = cy + Math.sin(theta) * rCurr;

          if (cCharge > 0.02 && slot.canShake) {
            const tremorMag = cCharge * halfDesignPx * 0.0022;
            x += Math.sin(simTime * (38 + slot.shakeSeed * 14) + slot.shakeSeed * 271) * tremorMag;
            y += Math.cos(simTime * (34 + slot.shakeSeed * 17) + slot.shakeSeed * 113) * tremorMag;
          }

          if (x < -48 || x > width + 48 || y < -48 || y > height + 48) continue;

          if (slot.isBaseDot) {
            ctx.globalAlpha = Math.min(1, dotAlpha + rippleInf * 0.28);
            ctx.beginPath();
            ctx.arc(x, y, Math.max(1.5, 2.0 * scaleMult), 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          let hoverInf = 0;
          if (hasPointer) {
            const dx = x - smoothMouseX;
            const dy = y - smoothMouseY;
            const d2 = dx * dx + dy * dy;
            if (d2 < brushPxSq) {
              hoverInf = (1 - smoothstep(0, brushPx, Math.sqrt(d2))) * mouseSmooth;
            }
          }

          const strength = Math.max(hoverInf * 2.5, rippleInf);
          let dissolvedToDot = strength >= slot.threshold;

          if (!dissolvedToDot && cCharge > 0.03) {
            const gSeed = Math.sin(slot.rawSeed * 91.7 + glitchTick * 7.31) * 43758.5453;
            if (gSeed - Math.floor(gSeed) < cCharge * HOLD_GLITCH_FRACTION) {
              dissolvedToDot = true;
            }
          }

          if (dissolvedToDot) {
            ctx.globalAlpha = Math.min(1, letterBaseAlpha * 0.78);
            ctx.beginPath();
            ctx.arc(x, y, Math.max(1.7, 2.25 * scaleMult), 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.globalAlpha = letterBaseAlpha;
            const drawPx = (slot.sizePx / 44) * CELL_PX * scaleMult;
            drawAtlasGlyph(slot.atlasIdx, x, y, theta + Math.PI * 0.5, drawPx);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function startLoop() {
      if (prefersReduced || rafId || !isVisible || document.hidden) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function syncLoopState() {
      if (isVisible && !document.hidden && !prefersReduced) {
        startLoop();
      } else {
        stopLoop();
      }
    }

    function loop(now) {
      rafId = 0;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      draw(dt);
      if (isVisible && !document.hidden && !prefersReduced) {
        rafId = requestAnimationFrame(loop);
      }
    }

    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        updateTakeover();
      }, 90);
    }, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", syncLoopState);

    if ("IntersectionObserver" in window && (wrapper || spiralCol)) {
      const visObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0] ? entries[0].isIntersecting : true;
          syncLoopState();
        },
        { threshold: 0.01 }
      );
      visObserver.observe(wrapper || spiralCol);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        bakeGlyphAtlas();
        draw(0);
      });
    }

    redrawSpiral = () => {
      bakeGlyphAtlas();
      draw(0);
    };

    resize();
    updateTakeover();
    syncLoopState();
  }

  /* =========================================================
     5. ORTHESE ECOSYSTEM SHOWCASE & WORKBENCH CONTROLLER
     ========================================================= */
  function renderOrtheseApp(appKey) {
    const app = ORTHESE_ECOSYSTEM[appKey] || ORTHESE_ECOSYSTEM.design;
    activeOrtheseApp = app.key;
    const isNl = htmlEl.lang === "nl";

    if (ortheseTabBar) {
      ortheseTabBar.querySelectorAll(".orthese-tab[data-orthese-app]").forEach((btn) => {
        const active = btn.dataset.ortheseApp === activeOrtheseApp;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    }

    if (ortheseTopologySvg) {
      ortheseTopologySvg.querySelectorAll("[data-orthese-node]").forEach((node) => {
        node.classList.toggle("is-active", node.dataset.ortheseNode === activeOrtheseApp);
      });
    }

    if (ortheseTraceBar) {
      ortheseTraceBar.innerHTML = `<code>${escapeHtml(isNl ? app.traceNl : app.traceEn)}</code>`;
    }
    if (ortheseShotWrap && ortheseShot) {
      if (app.screenshot) {
        ortheseShotWrap.hidden = false;
        ortheseShotWrap.href = app.screenshotUrl || "#orthese-ecosystem";
        ortheseShot.onerror = () => {
          ortheseShotWrap.hidden = true;
        };
        ortheseShot.src = app.screenshot;
        ortheseShot.alt = isNl ? `Schermafbeelding van ${app.title}` : `Screenshot of ${app.title}`;
        if (ortheseShotLabel) {
          ortheseShotLabel.textContent = app.screenshotDomain || app.title;
        }
      } else {
        ortheseShot.onerror = null;
        ortheseShotWrap.hidden = true;
      }
    }
    if (ortheseStatus) ortheseStatus.textContent = isNl ? app.statusNl : app.statusEn;
    if (orthesePlatform) orthesePlatform.textContent = isNl ? app.platformNl : app.platformEn;
    if (ortheseAppTitle) ortheseAppTitle.textContent = app.title;
    if (ortheseAppDesc) ortheseAppDesc.textContent = isNl ? app.descNl : app.descEn;

    if (ortheseAppPoints) {
      const list = isNl ? app.pointsNl : app.pointsEn;
      ortheseAppPoints.innerHTML = list.map((p) => `<li>${escapeHtml(p)}</li>`).join("");
    }
    if (ortheseAppTags) {
      ortheseAppTags.innerHTML = app.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("");
    }

    if (ortheseAppActions) {
      const parts = [];
      (app.actions || []).forEach((act) => {
        const label = isNl ? act.labelNl : act.labelEn;
        const cls = act.variant === "primary" ? "ws-btn-primary" : "ws-btn-secondary";
        parts.push(
          `<a class="${cls}" href="${escapeHtml(act.href)}" target="_blank" rel="noreferrer"><span class="ws-btn-label" data-odometer>${escapeHtml(label)}</span><span class="ws-btn-icon" aria-hidden="true">↗</span></a>`
        );
      });
      if (app.privateBadge) {
        const pLabel = isNl ? app.privateLabelNl : app.privateLabelEn;
        parts.push(`<span class="orthese-private-badge">${escapeHtml(pLabel)}</span>`);
      }
      ortheseAppActions.innerHTML = parts.join("");
      ortheseAppActions.querySelectorAll("[data-odometer]").forEach(buildOdometerElement);
    }
  }

  function initOrtheseEcosystem() {
    if (ortheseTabBar) {
      const tabs = [...ortheseTabBar.querySelectorAll(".orthese-tab[data-orthese-app]")];
      ortheseTabBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".orthese-tab[data-orthese-app]");
        if (!btn) return;
        playUiSound("click");
        renderOrtheseApp(btn.dataset.ortheseApp);
      });
      ortheseTabBar.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const idx = tabs.findIndex((t) => t.dataset.ortheseApp === activeOrtheseApp);
        if (idx === -1) return;
        e.preventDefault();
        const nextIdx = e.key === "ArrowRight"
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        playUiSound("click");
        renderOrtheseApp(tabs[nextIdx].dataset.ortheseApp);
      });
    }

    if (ortheseTopologySvg) {
      ortheseTopologySvg.querySelectorAll("[data-orthese-node]").forEach((node) => {
        const activate = () => {
          playUiSound("click");
          renderOrtheseApp(node.dataset.ortheseNode);
        };
        node.addEventListener("click", activate);
        node.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        });
      });
    }
  }

  function buildDynamicWorkspaceEntry(repo) {
    const lang = repo.language || "Code";
    const topics = Array.isArray(repo.topics) && repo.topics.length ? repo.topics.slice(0, 6) : [lang];
    return {
      key: repo.name,
      label: repo.name,
      primaryLang: lang,
      kickerEn: `${lang.toUpperCase()} PINNED REPOSITORY`,
      kickerNl: `${lang.toUpperCase()} VASTGEZETTE REPOSITORY`,
      statusEn: "OPEN SOURCE · GITHUB",
      statusNl: "OPEN SOURCE · GITHUB",
      path: `~/lukag712/${repo.name}`,
      repoUrl: repo.html_url || `https://github.com/${GITHUB_USERNAME}/${repo.name}`,
      repoPrivate: false,
      liveUrl: repo.homepage || null,
      screenshot: null,
      previewMeta: {
        domain: `github.com/${GITHUB_USERNAME}/${repo.name}`,
        badgeEn: "GITHUB REPO",
        badgeNl: "GITHUB REPO",
        stats: [
          { value: lang, labelEn: "Language", labelNl: "Taal" },
          { value: String(topics.length), labelEn: "Topics", labelNl: "Topics" },
          { value: repo.homepage ? "Live" : "Source", labelEn: "Status", labelNl: "Status" }
        ],
        footEn: "DYNAMICALLY SYNCED FROM GITHUB",
        footNl: "DYNAMISCH GESYNCHRONISEERD MET GITHUB"
      },
      descEn: repo.description || "Pinned open-source repository on GitHub.",
      descNl: repo.description || "Vastgezette open-source repository op GitHub.",
      traceEn: [
        `┌─────────────┐   SOURCE   ┌──────────────┐`,
        `│  REPOSITORY │ ─────────▶ │  ${repo.name.toUpperCase().slice(0, 10).padEnd(10, " ")}  │`,
        `└─────────────┘            └──────────────┘`,
        "",
        `$ git clone https://github.com/${GITHUB_USERNAME}/${repo.name}.git`,
        `▸ [pinned] Pinned repository synced from github.com/${GITHUB_USERNAME}`,
        `▸ [stack]  ${topics.join(" · ")}`,
        `✓ Ready for inspection on GitHub`
      ].join("\n"),
      traceNl: [
        `┌─────────────┐    BRON    ┌──────────────┐`,
        `│  REPOSITORY │ ─────────▶ │  ${repo.name.toUpperCase().slice(0, 10).padEnd(10, " ")}  │`,
        `└─────────────┘            └──────────────┘`,
        "",
        `$ git clone https://github.com/${GITHUB_USERNAME}/${repo.name}.git`,
        `▸ [pinned] Vastgezette repository opgehaald van GitHub`,
        `▸ [stack]  ${topics.join(" · ")}`,
        `✓ Klaar om te bekijken op GitHub`
      ].join("\n"),
      pointsEn: [
        `Pinned repository on github.com/${GITHUB_USERNAME}`,
        `Primary technology: ${lang}`,
        "Synced dynamically with public GitHub metadata"
      ],
      pointsNl: [
        `Vastgezette repository op github.com/${GITHUB_USERNAME}`,
        `Hoofdtaal: ${lang}`,
        "Dynamisch gesynchroniseerd met publieke GitHub-metadata"
      ],
      tags: topics
    };
  }

  function renderTraceLines(codeEl, traceText) {
    if (!codeEl) return;
    const lines = String(traceText || "").split("\n");
    codeEl.innerHTML = lines
      .map((line, idx) => {
        const cls = line.startsWith("┌") || line.startsWith("│") || line.startsWith("└")
          ? "ws-trace-line is-diagram"
          : line.startsWith("$")
            ? "ws-trace-line is-cmd"
            : "ws-trace-line";
        return `<span class="${cls}" style="--line-idx:${idx}">${line ? escapeHtml(line) : "&nbsp;"}</span>`;
      })
      .join("");
  }

  function renderWorkspacePreview(item, isNl) {
    if (!wsShotPreview) return;
    const meta = item.previewMeta || {
      domain: item.liveUrl ? item.liveUrl.replace(/^https?:\/\//, "") : `github.com/${GITHUB_USERNAME}/${item.key}`,
      badgeEn: item.liveUrl ? "LIVE APP" : "PREVIEW",
      badgeNl: item.liveUrl ? "LIVE APP" : "PREVIEW",
      stats: [
        { value: item.primaryLang || "Code", labelEn: "Stack", labelNl: "Stack" },
        { value: String((item.tags || []).length), labelEn: "Tech Tags", labelNl: "Tags" },
        { value: item.repoPrivate ? "Private" : "Public", labelEn: "Source", labelNl: "Broncode" }
      ],
      footEn: item.path,
      footNl: item.path
    };
    const statsHtml = (meta.stats || [])
      .slice(0, 3)
      .map(
        (s) =>
          `<div class="ws-preview-stat"><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(isNl ? s.labelNl : s.labelEn)}</span></div>`
      )
      .join("");

    wsShotPreview.innerHTML = `
      <div class="ws-preview-top">
        <div>
          <div class="ws-preview-kicker">${escapeHtml(isNl ? item.kickerNl : item.kickerEn)}</div>
          <div class="ws-preview-title">${escapeHtml(item.label || item.key)}</div>
          <div class="ws-preview-domain">${escapeHtml(meta.domain)}</div>
        </div>
        <span class="ws-preview-badge">${escapeHtml(isNl ? meta.badgeNl : meta.badgeEn)}</span>
      </div>
      <div class="ws-preview-stats">${statsHtml}</div>
      <div class="ws-preview-foot">
        <span>${escapeHtml(isNl ? meta.footNl : meta.footEn)}</span>
        <span>${escapeHtml(item.primaryLang || "")}</span>
      </div>
    `;
  }

  function syncWorkbenchPills() {
    if (!pillBar) return;
    const keys = CURATED_WORKBENCH_ORDER.filter((k) => Boolean(WORKSPACE_DATA[k]));
    if (!keys.length) return;
    pillBar.innerHTML = keys
      .map((key) => {
        const active = key === activeWorkspaceKey;
        const label = WORKSPACE_DATA[key].label || key;
        return `<button type="button" class="xai-pill${active ? " is-active" : ""}" role="tab" aria-selected="${String(active)}" data-pill-item="${escapeHtml(key)}"><span class="pill-indicator" aria-hidden="true"><span class="pill-dot"></span></span><span>${escapeHtml(label)}</span></button>`;
      })
      .join("");
  }

  if (pillBar) {
    pillBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".xai-pill[data-pill-item]");
      if (btn) {
        playUiSound("click");
        renderWorkspace(btn.dataset.pillItem);
      }
    });
    pillBar.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const pills = [...pillBar.querySelectorAll(".xai-pill[data-pill-item]")];
      const idx = pills.findIndex((p) => p.dataset.pillItem === activeWorkspaceKey);
      if (idx === -1) return;
      e.preventDefault();
      const nextIdx = e.key === "ArrowRight"
        ? (idx + 1) % pills.length
        : (idx - 1 + pills.length) % pills.length;
      pills[nextIdx].focus();
      playUiSound("click");
      renderWorkspace(pills[nextIdx].dataset.pillItem);
    });
  }

  function renderWorkspace(key) {
    const item = WORKSPACE_DATA[key] || WORKSPACE_DATA.ScoutList || Object.values(WORKSPACE_DATA)[0];
    activeWorkspaceKey = item.key;
    const isNl = htmlEl.lang === "nl";

    document.querySelectorAll(".xai-pill[data-pill-item]").forEach((btn) => {
      const active = btn.dataset.pillItem === activeWorkspaceKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (wsKicker) wsKicker.textContent = isNl ? item.kickerNl : item.kickerEn;
    if (wsPath) wsPath.textContent = item.path;
    renderTraceLines(wsTrace, isNl ? item.traceNl : item.traceEn);
    if (wsStatus) wsStatus.textContent = isNl ? item.statusNl : item.statusEn;
    if (wsTitle) wsTitle.textContent = item.label || item.key;

    if (wsShotLabel) {
      wsShotLabel.textContent = item.previewMeta?.domain || (item.liveUrl ? item.liveUrl.replace(/^https?:\/\//, "") : item.key);
    }

    if (wsShot && wsShotPreview) {
      if (item.screenshot) {
        wsShot.onerror = () => {
          wsShot.hidden = true;
          renderWorkspacePreview(item, isNl);
          wsShotPreview.hidden = false;
        };
        wsShot.src = item.screenshot;
        wsShot.alt = isNl ? `Schermafbeelding van ${item.label || item.key}` : `Screenshot of ${item.label || item.key}`;
        wsShot.hidden = false;
        wsShotPreview.hidden = true;
      } else {
        wsShot.onerror = null;
        wsShot.hidden = true;
        renderWorkspacePreview(item, isNl);
        wsShotPreview.hidden = false;
      }
    }

    if (wsDesc) wsDesc.textContent = isNl ? item.descNl : item.descEn;

    if (wsPoints) {
      const list = isNl ? item.pointsNl : item.pointsEn;
      wsPoints.innerHTML = list.map((p) => `<li>${escapeHtml(p)}</li>`).join("");
    }
    if (wsTags) {
      wsTags.innerHTML = item.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("");
    }

    if (wsRepoBtn) {
      if (item.repoPrivate || !item.repoUrl) {
        wsRepoBtn.hidden = true;
      } else {
        wsRepoBtn.hidden = false;
        const isInternal = item.repoUrl.startsWith("#");
        wsRepoBtn.href = item.repoUrl;
        wsRepoBtn.target = isInternal ? "_self" : "_blank";
        wsRepoBtn.className = item.liveUrl ? "ws-btn-secondary" : "ws-btn-primary";
        const repoLabel = wsRepoBtn.querySelector(".ws-btn-label") || wsRepoBtn;
        const repoIcon = wsRepoBtn.querySelector(".ws-btn-icon");
        repoLabel.textContent = isInternal
          ? isNl ? "Bekijk in CV Dossier" : "View in CV Dossier"
          : isNl ? "Broncode op GitHub" : "Source on GitHub";
        if (repoIcon) repoIcon.textContent = isInternal ? "↓" : "↗";
        buildOdometerElement(repoLabel);
      }
    }

    if (wsLiveBtn) {
      if (item.liveUrl) {
        wsLiveBtn.hidden = false;
        wsLiveBtn.href = item.liveUrl;
        wsLiveBtn.className = "ws-btn-primary";
        const liveLabel = wsLiveBtn.querySelector(".ws-btn-label") || wsLiveBtn;
        const liveIcon = wsLiveBtn.querySelector(".ws-btn-icon");
        liveLabel.textContent = isNl ? "Open Live App" : "Launch Live App";
        if (liveIcon) liveIcon.textContent = "↗";
        buildOdometerElement(liveLabel);
      } else {
        wsLiveBtn.hidden = true;
      }
    }

    if (wsPrivateBadge) {
      wsPrivateBadge.hidden = !item.repoPrivate;
    }
  }

  /* =========================================================
     6. FULL PROJECT CATALOG (8 CURATED BUILDS)
     ========================================================= */
  function renderRepoGrid(projects) {
    if (!repoGrid) return;
    const list = (projects && projects.length ? projects : CATALOG_PROJECTS);
    const isNl = htmlEl.lang === "nl";

    repoGrid.innerHTML = "";
    list.forEach((proj) => {
      const desc = isNl ? (proj.descNl || proj.descEn) : (proj.descEn || proj.description || "Software project.");
      const cats = Array.isArray(proj.categories) ? proj.categories : ["tools"];
      const topics = Array.isArray(proj.topics) ? proj.topics.slice(0, 4) : [];
      const title = proj.displayName || proj.name;

      const card = document.createElement("article");
      card.className = "mono-repo-card";
      card.dataset.categories = cats.join(" ");
      card.dataset.search = `${proj.name} ${title} ${desc} ${proj.language || ""} ${topics.join(" ")}`.toLowerCase();

      const liveBadgeHtml = proj.liveUrl
        ? `<span class="repo-live-badge">LIVE</span>`
        : "";

      const inspectTargetAttr = proj.ortheseApp
        ? `data-inspect-orthese="${escapeHtml(proj.ortheseApp)}"`
        : `data-inspect-ws="${escapeHtml(proj.workbenchKey || proj.name)}"`;

      const liveLinkHtml = proj.liveUrl
        ? `<a class="repo-action-link is-live" href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noreferrer">${isNl ? "Live ↗" : "Live ↗"}</a>`
        : "";

      const sourceHtml = proj.repoPrivate || !proj.repoUrl
        ? `<span class="repo-action-private">${isNl ? "Privé repo" : "Private repo"}</span>`
        : `<a class="repo-action-link" href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noreferrer">GitHub ↗</a>`;

      card.innerHTML = `
        <div class="repo-card-top">
          <h3>${escapeHtml(title)}</h3>
          <div class="repo-card-badges">
            ${liveBadgeHtml}
            <span class="repo-lang-badge">${escapeHtml(proj.language || "Code")}</span>
          </div>
        </div>
        <p>${escapeHtml(desc)}</p>
        <div class="repo-card-topics">${topics.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>
        <div class="repo-card-actions">
          <button type="button" class="repo-action-btn" ${inspectTargetAttr}>${isNl ? "Inspecteer" : "Inspect"}</button>
          ${liveLinkHtml}
          ${sourceHtml}
        </div>
      `;

      repoGrid.appendChild(card);
    });
    filterRepos();
  }

  if (repoGrid) {
    repoGrid.addEventListener("click", (e) => {
      const ortheseBtn = e.target.closest("[data-inspect-orthese]");
      if (ortheseBtn) {
        playUiSound("click");
        renderOrtheseApp(ortheseBtn.dataset.inspectOrthese);
        document.getElementById("orthese-ecosystem")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const wsBtn = e.target.closest("[data-inspect-ws]");
      if (wsBtn) {
        playUiSound("click");
        renderWorkspace(wsBtn.dataset.inspectWs);
        document.getElementById("workspace-frame")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  function filterRepos() {
    if (!repoGrid) return;
    const isNl = htmlEl.lang === "nl";
    const q = (searchInput?.value || "").trim().toLowerCase();
    const cards = [...repoGrid.querySelectorAll(".mono-repo-card")];
    let count = 0;

    cards.forEach((c) => {
      const cats = (c.dataset.categories || "").split(/\s+/).filter(Boolean);
      const okCat = activeFilter === "all" || cats.includes(activeFilter);
      const okQ = !q || c.dataset.search.includes(q);
      const show = okCat && okQ;
      c.hidden = !show;
      if (show) count += 1;
    });

    if (searchEmpty) searchEmpty.hidden = count > 0;
    if (searchStatus) {
      searchStatus.textContent = isNl
        ? `${count} van ${cards.length} softwareprojecten`
        : `Showing ${count} of ${cards.length} software builds`;
    }
  }

  function enrichCatalogFromRemote(remoteRepos) {
    if (!Array.isArray(remoteRepos) || !remoteRepos.length) return;
    const byLower = new Map(remoteRepos.map((r) => [String(r.name || "").toLowerCase(), r]));
    catalogProjects = CATALOG_PROJECTS.map((base) => {
      const hit = byLower.get(base.name.toLowerCase());
      if (!hit) return { ...base };
      return {
        ...base,
        repoUrl: base.repoPrivate ? null : (hit.html_url || base.repoUrl),
        liveUrl: base.liveUrl
      };
    });
    renderRepoGrid(catalogProjects);
  }

  async function loadRepos() {
    syncWorkbenchPills();
    renderRepoGrid(catalogProjects);
    try {
      const cached = JSON.parse(localStorage.getItem(REPO_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.ts < REPO_CACHE_TTL && cached.data?.length) {
        enrichCatalogFromRemote(cached.data);
        return;
      }
    } catch { /* ignore */ }

    try {
      let remoteRepos = null;
      try {
        const localRes = await fetch(PINNED_API_URL);
        if (localRes.ok && (localRes.headers.get("content-type") || "").includes("json")) {
          const data = await localRes.json();
          if (Array.isArray(data) && data.length) remoteRepos = data;
        }
      } catch { /* fallback below */ }

      if (!remoteRepos) {
        const r = await fetch(GITHUB_API_URL);
        if (r.ok) {
          const data = await r.json();
          if (Array.isArray(data) && data.length) remoteRepos = data;
        }
      }

      if (remoteRepos && remoteRepos.length) {
        try {
          localStorage.setItem(REPO_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: remoteRepos }));
        } catch { /* ignore */ }
        enrichCatalogFromRemote(remoteRepos);
      }
    } catch { /* ignore */ }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const act = b === btn;
        b.classList.toggle("is-active", act);
        b.setAttribute("aria-pressed", String(act));
      });
      filterRepos();
    });
  });

  if (searchInput) searchInput.addEventListener("input", filterRepos);
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      filterRepos();
    });
  }

  /* =========================================================
     7. INTERACTIVE TERMINAL EMULATOR (CONTENT ARCHITECTURE)
     ========================================================= */
  function appendTermLine(text, dim = false) {
    if (!termLog) return;
    const div = document.createElement("div");
    div.style.color = dim ? "#8E8E8E" : "#FAFAFA";
    div.textContent = text;
    termLog.appendChild(div);
    termLog.scrollTop = termLog.scrollHeight;
  }

  function runTermCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;
    const isNl = htmlEl.lang === "nl";
    appendTermLine(`~/luka > ${rawCmd}`, true);

    if (cmd === "clear") {
      if (termLog) termLog.innerHTML = "";
      return;
    }

    if (cmd === "help" || cmd === "ls") {
      appendTermLine(
        isNl
          ? "Beschikbare commando's: orthese · projects · cv · stack · contact · clear"
          : "Available commands: orthese · projects · cv · stack · contact · clear"
      );
      return;
    }

    if (cmd === "orthese") {
      appendTermLine(
        isNl
          ? [
              "ORTHESE ECOSYSTEEM // Local-first softwarefamilie (geen verplicht account):",
              "01. Orthese Design   [VLAGGENSCHIP] Visual studio, React & AI, 12 UI-kits, MCP",
              "02. Orthese Hub      [IN ONTW.]     Optionele Windows x64 appbeheerder/updater",
              "03. Orthese Research [SCHETS]       Enkele-pagina capture -> .orthese-handoff.json",
              "04. Orthese Library  [SCHETS]       Gecureerde catalogus met licentiecontrole",
              "Showcase: https://frontwork-page.vercel.app/"
            ].join("\n")
          : [
              "ORTHESE ECOSYSTEM // Local-first software family (no mandatory account):",
              "01. Orthese Design   [FLAGSHIP] Visual studio, React & AI, 12 UI kits, MCP",
              "02. Orthese Hub      [IN DEV]   Optional Windows x64 app manager/updater",
              "03. Orthese Research [SKETCH]   Single-page capture -> .orthese-handoff.json",
              "04. Orthese Library  [SKETCH]   Curated catalog with license checks",
              "Showcase: https://frontwork-page.vercel.app/"
            ].join("\n")
      );
      return;
    }

    if (cmd === "projects") {
      const list = catalogProjects.length ? catalogProjects : CATALOG_PROJECTS;
      appendTermLine(
        list
          .map((p, i) => {
            const name = (p.displayName || p.name).padEnd(14, " ");
            const status = p.liveUrl ? "[LIVE] " : p.repoPrivate ? "[PRIV] " : "       ";
            return `${String(i + 1).padStart(2, "0")}. ${name} ${status}${isNl ? p.descNl : p.descEn}`;
          })
          .join("\n")
      );
      return;
    }

    if (cmd === "cv") {
      appendTermLine(
        isNl
          ? [
              "NAAM:       Luka Gosseye",
              "LOCATIE:    2547 Lint, Antwerpen",
              "E-MAIL:     gosseyeluka@gmail.com",
              "OPLEIDING:  2023–2025 Applicatie- en Databeheer (Campus Sint-Ursula, Lier)",
              "            2019–2023 Bedrijf en Organisatie (Campus Sint-Ursula, Lier)",
              "ERVARING:   IT-Stage Helpdesk (Heilig Hartziekenhuis Lier)",
              "            Laptops uitrollen op school (Campus Sint-Ursula Lier)",
              "TALEN:      Nederlands (Moedertaal) · Engels (Vlot) · Frans (Basiskennis)"
            ].join("\n")
          : [
              "NAME:       Luka Gosseye",
              "LOCATION:   2547 Lint, Antwerp, Belgium",
              "EMAIL:      gosseyeluka@gmail.com",
              "EDUCATION:  2023–2025 Application & Data Management (Campus Sint-Ursula, Lier)",
              "            2019–2023 Business & Organisation (Campus Sint-Ursula, Lier)",
              "EXPERIENCE: IT Helpdesk Internship (Heilig Hartziekenhuis Lier)",
              "            Student Laptop Rollout (Campus Sint-Ursula, Lier)",
              "LANGUAGES:  Dutch (Native) · English (Fluent) · French (Basic)"
            ].join("\n")
      );
      return;
    }

    if (cmd === "stack") {
      appendTermLine(
        "TypeScript · JavaScript · Python · React · Next.js · Tailwind CSS · Vite · Electron · FastAPI · Node.js · Phaser 4\n" +
        "Data/Cloud: Firestore · Firebase Auth · Google Cloud Run · MCP · SQLite · Docker · Ollama · CDP · OpenCore\n" +
        "AI: Claude Code · Cursor · Codex · Antigravity · Goose · Orca · T3 Code"
      );
      return;
    }

    if (cmd === "contact") {
      appendTermLine("Email: gosseyeluka@gmail.com | GitHub: github.com/LukaG712");
      return;
    }

    appendTermLine(isNl ? `Onbekend commando: '${cmd}'. Typ 'help'.` : `Unknown command: '${cmd}'. Try 'help'.`);
  }

  if (termForm && termInput) {
    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runTermCommand(termInput.value);
      termInput.value = "";
    });
  }
  termChips.forEach((chip) => {
    chip.addEventListener("click", () => runTermCommand(chip.dataset.termCmd));
  });
  appendTermLine("LukaOS Terminal initialized. Type 'help' or click a command below.", true);

  /* =========================================================
     8. CV ACTIONS, COPY BUTTONS & CONTACT FORM
     ========================================================= */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copy, btn.dataset.msgEn, btn.dataset.msgNl));
  });

  if (printCvBtn) printCvBtn.addEventListener("click", () => window.print());

  if (copyVcardBtn) {
    copyVcardBtn.addEventListener("click", () => {
      copyText(
        "Luka Gosseye\nEmail: gosseyeluka@gmail.com\nLocation: 2547 Lint, Antwerp\nGitHub: https://github.com/LukaG712",
        "Contact details copied",
        "Contactgegevens gekopieerd"
      );
    });
  }

  if (messageTextarea && charCounter) {
    messageTextarea.addEventListener("input", () => {
      charCounter.textContent = `${messageTextarea.value.length} / 2000`;
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const isNl = htmlEl.lang === "nl";
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      playUiSound("toggle");

      if (["localhost", "127.0.0.1", ""].includes(window.location.hostname)) {
        if (formFeedback) {
          formFeedback.hidden = false;
          formFeedback.textContent = isNl
            ? "Lokaal voorbeeld: op Netlify wordt dit formulier verzonden. Direct mailen kan naar gosseyeluka@gmail.com."
            : "Local preview: on Netlify this form submits natively. Direct email: gosseyeluka@gmail.com.";
        }
        showToast(isNl ? "Bericht gevalideerd (lokaal)" : "Message validated (local)");
        contactForm.reset();
        if (charCounter) charCounter.textContent = "0 / 2000";
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        const body = new URLSearchParams(new FormData(contactForm)).toString();
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (formFeedback) {
          formFeedback.hidden = false;
          formFeedback.textContent = isNl
            ? "Bericht verzonden! Ik antwoord doorgaans binnen 24 uur via e-mail."
            : "Message sent! I typically reply by email within 24 hours.";
        }
        showToast(isNl ? "Bericht verzonden" : "Message sent");
        contactForm.reset();
        if (charCounter) charCounter.textContent = "0 / 2000";
      } catch {
        if (formFeedback) {
          formFeedback.hidden = false;
          formFeedback.textContent = isNl
            ? "Verzenden mislukt — stuur rechtstreeks een e-mail naar gosseyeluka@gmail.com."
            : "Delivery failed — please email gosseyeluka@gmail.com directly.";
        }
        showToast(isNl ? "Verzenden mislukt" : "Submission failed");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* =========================================================
     9. COMMAND PALETTE & GLOBAL SHORTCUTS (E, L, T, K, /)
     ========================================================= */
  function getCommands() {
    const isNl = htmlEl.lang === "nl";
    return [
      { label: isNl ? "Ga naar Orthese Ecosysteem" : "Jump to Orthese Ecosystem", cat: "ECO", run: () => document.getElementById("orthese-ecosystem")?.scrollIntoView({ behavior: "smooth" }) },
      { label: isNl ? "Ga naar Projecten (Works)" : "Jump to Works & Workspace", cat: "NAV", run: () => document.getElementById("works")?.scrollIntoView({ behavior: "smooth" }) },
      { label: isNl ? "Ga naar Architectuur & Terminal" : "Jump to Architecture & Terminal", cat: "NAV", run: () => document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" }) },
      { label: isNl ? "Ga naar CV Dossier" : "Jump to CV Dossier", cat: "NAV", run: () => document.getElementById("dossier")?.scrollIntoView({ behavior: "smooth" }) },
      { label: isNl ? "Ga naar FAQ" : "Jump to FAQ", cat: "NAV", run: () => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" }) },
      { label: isNl ? "Ga naar Contact" : "Jump to Contact", cat: "NAV", run: () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }) },
      { label: isNl ? "Open Orthese Design Showcase" : "Open Orthese Design Showcase", cat: "EXT", run: () => window.open("https://frontwork-page.vercel.app/", "_blank", "noopener,noreferrer") },
      { label: isNl ? "Open ScoutList Live PWA" : "Launch ScoutList Live PWA", cat: "EXT", run: () => window.open("https://scoutlist-575731071064.europe-west2.run.app", "_blank", "noopener,noreferrer") },
      { label: isNl ? "Kopieer e-mail (gosseyeluka@gmail.com)" : "Copy Email (gosseyeluka@gmail.com)", cat: "E", run: () => copyText("gosseyeluka@gmail.com", "Email copied", "E-mail gekopieerd") },
      { label: isNl ? "Wissel taal (EN / NL)" : "Switch Language (EN / NL)", cat: "L", run: () => applyLanguage(isNl ? "en" : "nl", true) },
      { label: isNl ? "Wissel zwart/wit thema" : "Toggle Dark / Light Monochrome", cat: "T", run: toggleTheme },
      { label: isNl ? "UI-geluid aan / uit" : "Toggle UI Sound", cat: "M", run: toggleSound },
      { label: isNl ? "Print / Bewaar CV PDF" : "Print / Save CV PDF", cat: "CV", run: () => setTimeout(() => window.print(), 150) },
      { label: "Open GitHub (@LukaG712)", cat: "EXT", run: () => window.open("https://github.com/LukaG712", "_blank", "noopener,noreferrer") }
    ];
  }

  function renderCmdList(query = "") {
    if (!cmdResults) return;
    const q = query.trim().toLowerCase();
    const list = getCommands().filter((c) => !q || c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
    cmdSelectedIndex = Math.min(cmdSelectedIndex, Math.max(0, list.length - 1));
    cmdResults.innerHTML = "";
    if (!list.length) {
      cmdResults.innerHTML = `<div style="padding:14px;color:var(--ink-muted);font-size:13px;">No matching commands.</div>`;
      return;
    }
    list.forEach((cmd, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cmd-option${idx === cmdSelectedIndex ? " is-selected" : ""}`;
      btn.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span style="font-family:var(--font-mono);font-size:11px;opacity:.65;">${escapeHtml(cmd.cat)}</span>`;
      btn.addEventListener("click", () => {
        playUiSound("click");
        closeCmd();
        cmd.run();
      });
      cmdResults.appendChild(btn);
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    playUiSound("open");
    cmdModal.hidden = false;
    cmdSelectedIndex = 0;
    if (cmdInput) {
      cmdInput.value = "";
      renderCmdList("");
      setTimeout(() => cmdInput.focus(), 20);
    }
  }

  function closeCmd() {
    if (cmdModal) cmdModal.hidden = true;
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openCmd);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener("click", closeCmd);
  if (cmdModal) cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) closeCmd(); });
  if (cmdInput) {
    cmdInput.addEventListener("input", () => {
      cmdSelectedIndex = 0;
      renderCmdList(cmdInput.value);
    });
    cmdInput.addEventListener("keydown", (e) => {
      const opts = cmdResults.querySelectorAll(".cmd-option");
      if (!opts.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        cmdSelectedIndex = (cmdSelectedIndex + 1) % opts.length;
        renderCmdList(cmdInput.value);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        cmdSelectedIndex = (cmdSelectedIndex - 1 + opts.length) % opts.length;
        renderCmdList(cmdInput.value);
      } else if (e.key === "Enter") {
        e.preventDefault();
        opts[cmdSelectedIndex]?.click();
      }
    });
  }

  // Mobile menu
  if (menuToggleBtn && topbarRightWrap) {
    menuToggleBtn.addEventListener("click", () => {
      const open = menuToggleBtn.getAttribute("aria-expanded") !== "true";
      menuToggleBtn.setAttribute("aria-expanded", String(open));
      topbarRightWrap.classList.toggle("is-open", open);
    });
    topbarRightWrap.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        menuToggleBtn.setAttribute("aria-expanded", "false");
        topbarRightWrap.classList.remove("is-open");
      });
    });
  }

  // Global keyboard shortcuts (Edoardo Lunardi top bar keys: E, L, T, K, /)
  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(tag);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal?.hidden) openCmd(); else closeCmd();
      return;
    }

    if (e.key === "Escape") {
      if (cmdModal && !cmdModal.hidden) closeCmd();
      if (topbarRightWrap?.classList.contains("is-open")) {
        topbarRightWrap.classList.remove("is-open");
        menuToggleBtn?.setAttribute("aria-expanded", "false");
      }
      return;
    }

    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

    const k = e.key.toLowerCase();
    if (k === "k") {
      e.preventDefault();
      openCmd();
    } else if (k === "e") {
      e.preventDefault();
      copyText("gosseyeluka@gmail.com", "Copied gosseyeluka@gmail.com", "Gekopieerd: gosseyeluka@gmail.com");
    } else if (k === "l") {
      e.preventDefault();
      applyLanguage(htmlEl.lang === "nl" ? "en" : "nl", true);
    } else if (k === "t") {
      e.preventDefault();
      playUiSound("toggle");
      toggleTheme();
    } else if (k === "m") {
      e.preventDefault();
      toggleSound();
    } else if (e.key === "/") {
      e.preventDefault();
      searchInput?.focus();
    }
  });

  /* =========================================================
     10. ANIMATED FAQ ACCORDION, ASCII SEAMS & SCROLL REVEALS
     ========================================================= */
  function initFaqAccordion() {
    const items = [...document.querySelectorAll("[data-faq-item]")];
    const triggers = items.map((item) => item.querySelector(".faq-trigger")).filter(Boolean);
    if (!items.length) return;

    items.forEach((item, idx) => {
      const btn = item.querySelector(".faq-trigger");
      if (!btn) return;

      btn.addEventListener("click", () => {
        playUiSound("click");
        const isOpen = item.classList.contains("is-open");
        item.classList.toggle("is-open", !isOpen);
        btn.setAttribute("aria-expanded", String(!isOpen));
      });

      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          triggers[(idx + 1) % triggers.length]?.focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          triggers[(idx - 1 + triggers.length) % triggers.length]?.focus();
        } else if (e.key === "Home") {
          e.preventDefault();
          triggers[0]?.focus();
        } else if (e.key === "End") {
          e.preventDefault();
          triggers[triggers.length - 1]?.focus();
        }
      });
    });
  }

  function initAsciiSeams() {
    const seams = [...document.querySelectorAll("[data-ascii-seam]")];
    if (!seams.length) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const BANNER = "ORTHESE · LUKA GOSSEYE · TYPESCRIPT · PYTHON · ELECTRON · NEXT.JS · FASTAPI · CLOUD RUN · FIREBASE · MCP · OLLAMA · CDP · DOCKER · ";
    const OCTAVES = [[0.045, 0.08], [0.12, 0.045], [0.33, 0.025]];

    function cellHash(x, y, z) {
      let h = (Math.imul(x, 0x466F45D) ^ Math.imul(y, 0x127409F) ^ Math.imul(z, 0x4F9FFB7)) | 0;
      h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B);
      h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35);
      return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
    }

    function smoothstepSeam(t) {
      return t * t * (3 - 2 * t);
    }

    function noise2D(x, y, seed) {
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const fx = smoothstepSeam(x - x0);
      const fy = smoothstepSeam(y - y0);
      const a = cellHash(x0, y0, seed);
      const b = cellHash(x0 + 1, y0, seed);
      const c = cellHash(x0, y0 + 1, seed);
      const d = cellHash(x0 + 1, y0 + 1, seed);
      return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
    }

    function noise1D(x, seed) {
      const x0 = Math.floor(x);
      const f = smoothstepSeam(x - x0);
      const a = cellHash(x0, 0, seed);
      const b = cellHash(x0 + 1, 0, seed);
      return a + (b - a) * f;
    }

    const seamStates = [];

    seams.forEach((seam, sIdx) => {
      const canvas = document.createElement("canvas");
      canvas.className = "glyph-seam-canvas";
      seam.textContent = "";
      seam.appendChild(canvas);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const state = {
        seam,
        canvas,
        ctx,
        sIdx,
        cols: 0,
        rows: 5,
        dpr: 1,
        cellH: 14,
        phase: new Uint8Array(0),
        hoverCol: -1,
        isVisible: false,
        step: 0
      };

      function buildCells() {
        const w = Math.max(320, seam.clientWidth);
        const h = Math.max(56, seam.clientHeight || 70);
        state.dpr = Math.min(window.devicePixelRatio || 1, 2);
        state.cellH = 14 * state.dpr;
        state.rows = Math.max(4, Math.round(h / 14));
        state.cols = Math.max(16, Math.round(w / 8));
        canvas.width = Math.round(w * state.dpr);
        canvas.height = Math.round(state.rows * state.cellH);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        state.phase = new Uint8Array(state.cols * state.rows);
        ctx.font = `500 ${Math.round(10.5 * state.dpr)}px "GeistMono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
      }

      function waveFrontier(col) {
        let base = state.rows * 0.5 + state.step * 0.35;
        for (let i = 0; i < OCTAVES.length; i++) {
          const [freq, amp] = OCTAVES[i];
          base += (noise1D(col * freq + state.step * 0.09 * (i + 1) + state.sIdx * 4.7, 10 + i) - 0.5) * 2 * amp * state.rows * 1.8;
        }
        if (state.hoverCol >= 0) {
          const dist = Math.abs(col - state.hoverCol);
          if (dist < 14) {
            base += (1 - dist / 14) * 1.45 * Math.sin(col * 0.45 + state.step);
          }
        }
        return Math.min(Math.max(base, 0.6), state.rows - 0.6);
      }

      function drawColumnRange(cStart = 0, cEnd = state.cols) {
        if (!state.cols) return;
        const isLight = htmlEl.getAttribute("data-theme") === "light";
        const solidFg = isLight ? "#0A0A0A" : "#EBEBEB";
        const softBg = isLight ? "#ECECE9" : "#111111";
        const glyphFg = isLight ? "#141414" : "#F5F5F5";
        const glyphInv = isLight ? "#FAFAFA" : "#060606";
        const colW = canvas.width / state.cols;
        const cH = state.cellH;

        for (let col = cStart; col < cEnd; col++) {
          const x = Math.floor(col * colW);
          const w = Math.ceil((col + 1) * colW) - x;
          const frontier = waveFrontier(col);

          ctx.clearRect(x, 0, w, canvas.height);

          for (let row = 0; row < state.rows; row++) {
            const idx = row * state.cols + col;
            const ph = state.phase[idx] || 0;
            const edgeDist = Math.abs(row + 0.5 - frontier);
            const flipNoise = noise2D(col * 0.14 + state.sIdx * 3.1, row * 0.65, 3 + ph);
            const dustNoise = noise2D(col * 0.24, row * 0.9, 6 + ph);
            const charPos = (col + Math.floor(cellHash(row, state.sIdx, 5) * BANNER.length) + ph * 5) % BANNER.length;
            const ch = BANNER[charPos];
            const isAbove = row + 0.5 < frontier;
            const inFlipZone = edgeDist < 1.35 * flipNoise;
            const useSolidBlock = ch !== " " && cellHash(col, row, 8 + state.sIdx) > 0.78;
            const y = row * cH;

            if (inFlipZone) {
              ctx.globalAlpha = isAbove ? 0.88 : 0.16;
              ctx.fillStyle = isAbove ? solidFg : softBg;
              ctx.fillRect(x, y, w, cH);

              if (ch !== " " && !useSolidBlock) {
                ctx.globalAlpha = 0.92;
                ctx.fillStyle = isAbove ? glyphInv : glyphFg;
                ctx.fillText(ch, x + w * 0.5, y + cH * 0.54);
              }
            } else if (edgeDist < 2.2 && ch !== " " && dustNoise > 0.34) {
              const level = Math.max(0.08, Math.min(0.68, 0.72 - edgeDist * 0.28));
              ctx.globalAlpha = level;
              ctx.fillStyle = glyphFg;
              ctx.fillText(ch, x + w * 0.5, y + cH * 0.54);
            } else if (edgeDist < 2.8 && cellHash(col, row, 19 + ph) > 0.88) {
              ctx.globalAlpha = 0.14;
              ctx.fillStyle = glyphFg;
              ctx.fillText("·", x + w * 0.5, y + cH * 0.54);
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      buildCells();
      drawColumnRange();

      if (!prefersReduced) {
        seam.addEventListener("pointermove", (e) => {
          const rect = seam.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / Math.max(1, rect.width);
          state.hoverCol = Math.floor(ratio * state.cols);
          drawColumnRange(Math.max(0, state.hoverCol - 15), Math.min(state.cols, state.hoverCol + 15));
        });

        seam.addEventListener("pointerleave", () => {
          const prevCol = state.hoverCol;
          state.hoverCol = -1;
          if (prevCol >= 0) {
            drawColumnRange(Math.max(0, prevCol - 15), Math.min(state.cols, prevCol + 15));
          }
        });
      }

      state.rebuildAndDraw = () => {
        buildCells();
        drawColumnRange();
      };
      state.drawAll = () => drawColumnRange();
      state.mutateFrontier = () => {
        if (!state.cols || !state.isVisible) return;
        for (let n = 0; n < 12; n++) {
          const col = Math.floor(Math.random() * state.cols);
          const f = waveFrontier(col);
          const row = Math.round(f + (Math.random() - 0.5) * state.rows * 0.55);
          if (row < 0 || row >= state.rows) continue;
          const idx = row * state.cols + col;
          state.phase[idx] = (state.phase[idx] + 1) % 251;
          drawColumnRange(col, col + 1);
        }
      };

      seamStates.push(state);
    });

    redrawAsciiSeams = () => {
      seamStates.forEach((s) => s.drawAll());
    };

    if ("IntersectionObserver" in window) {
      const seamObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const match = seamStates.find((s) => s.seam === entry.target);
            if (match) match.isVisible = entry.isIntersecting;
          });
        },
        { rootMargin: "200px 0px" }
      );
      seamStates.forEach((s) => seamObserver.observe(s.seam));
    } else {
      seamStates.forEach((s) => { s.isVisible = true; });
    }

    if (!prefersReduced) {
      let scrollPending = false;
      window.addEventListener(
        "scroll",
        () => {
          if (scrollPending) return;
          scrollPending = true;
          requestAnimationFrame(() => {
            scrollPending = false;
            const vh = window.innerHeight || 900;
            seamStates.forEach((s) => {
              if (!s.isVisible) return;
              const rect = s.seam.getBoundingClientRect();
              const progress = (rect.top / vh - 0.5) * 2;
              s.step = Math.max(-2.5, Math.min(2.5, progress));
              s.drawAll();
            });
          });
        },
        { passive: true }
      );

      let resizeTimer = 0;
      window.addEventListener(
        "resize",
        () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => seamStates.forEach((s) => s.rebuildAndDraw()), 110);
        },
        { passive: true }
      );

      setInterval(() => {
        if (document.hidden) return;
        seamStates.forEach((s) => s.mutateFrontier());
      }, 120);
    }
  }

  function initEdoardoDitherBg() {
    const canvas = document.getElementById("edoardo-dither-bg");
    if (!canvas) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);
    let targetMouseX = width * 0.5;
    let targetMouseY = height * 0.45;
    let smoothMouseX = targetMouseX;
    let smoothMouseY = targetMouseY;
    let mouseActive = 0;
    let mouseTarget = 0;
    let scrollYVal = window.scrollY || 0;
    let smoothScrollY = scrollYVal;
    let simTime = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let resizeTimer = 0;

    function isLightTheme() {
      return htmlEl.getAttribute("data-theme") === "light";
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance"
    }) || canvas.getContext("experimental-webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false
    });

    let renderFrame = null;

    if (gl) {
      const vsSource = `
        attribute vec2 aPos;
        void main() {
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;

      const fsSource = `
        precision mediump float;
        uniform vec2 uResolution;
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uMouse;
        uniform float uMouseActive;
        uniform float uIsLight;

        vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
        vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

        float cnoise(vec2 P) {
          vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
          vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
          Pi = mod289(Pi);
          vec4 ix = Pi.xzxz;
          vec4 iy = Pi.yyww;
          vec4 fx = Pf.xzxz;
          vec4 fy = Pf.yyww;
          vec4 i = permute(permute(ix) + iy);
          vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
          vec4 gy = abs(gx) - 0.5;
          vec4 tx = floor(gx + 0.5);
          gx = gx - tx;
          vec2 g00 = vec2(gx.x, gy.x);
          vec2 g10 = vec2(gx.y, gy.y);
          vec2 g01 = vec2(gx.z, gy.z);
          vec2 g11 = vec2(gx.w, gy.w);
          vec4 norm = taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
          g00 *= norm.x;
          g01 *= norm.y;
          g10 *= norm.z;
          g11 *= norm.w;
          float n00 = dot(g00, vec2(fx.x, fy.x));
          float n10 = dot(g10, vec2(fx.y, fy.y));
          float n01 = dot(g01, vec2(fx.z, fy.z));
          float n11 = dot(g11, vec2(fx.w, fy.w));
          vec2 fade_xy = fade(Pf.xy);
          vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
          return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 1.0;
          float freq = 2.6;
          for (int i = 0; i < 4; i++) {
            value += amp * abs(cnoise(p));
            p *= freq;
            amp *= 0.42;
          }
          return value;
        }

        float bayer2(vec2 p) {
          vec2 c = floor(mod(p, 2.0));
          return fract(c.x * 0.75 + c.y * 0.5);
        }

        float bayer8(vec2 p) {
          return bayer2(p) + bayer2(floor(p * 0.5)) * 0.25 + bayer2(floor(p * 0.25)) * 0.0625;
        }

        void main() {
          float pixelSize = 2.0;
          vec2 cell = floor(gl_FragCoord.xy / pixelSize);
          vec2 uv = (cell + 0.5) * pixelSize / uResolution;
          float aspect = uResolution.x / max(uResolution.y, 1.0);

          vec2 p = uv - 0.5;
          p.x *= aspect;
          p.y -= uScroll * 0.00018;

          float baseNoise = fbm(p * 1.15);
          float distorted = fbm(p * 1.15 + baseNoise * 0.45);
          float f = fbm((p * 1.25) - vec2(uTime * 0.045, uTime * 0.028) + distorted * 0.14);

          if (uMouseActive > 0.01) {
            vec2 mouseUv = (uMouse / uResolution - 0.5) * vec2(1.0, -1.0);
            mouseUv.x *= aspect;
            vec2 mouseP = p + vec2(0.0, uScroll * 0.00018);
            float dist = length(mouseP - mouseUv);
            float effect = 1.0 - smoothstep(0.0, 0.36, dist);
            f -= 0.48 * effect * uMouseActive;
          }

          f = smoothstep(0.22, 0.88, f);

          float colorNum = 2.0;
          float bayer = bayer8(cell) - 0.25;
          float stepVal = 1.0 / (colorNum - 1.0);
          float d = clamp((f + bayer * stepVal) - 0.2, 0.0, 1.0);
          d = floor(d * (colorNum - 1.0) + 0.5) / (colorNum - 1.0);

          vec3 darkCol = mix(vec3(0.008), vec3(0.28), d);
          vec3 lightCol = mix(vec3(0.980), vec3(0.72), d);
          gl_FragColor = vec4(mix(darkCol, lightCol, uIsLight), 1.0);
        }
      `;

      function compileShader(type, src) {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      }

      const vs = compileShader(gl.VERTEX_SHADER, vsSource);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
      const program = vs && fs ? gl.createProgram() : null;

      if (program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          const aPos = gl.getAttribLocation(program, "aPos");
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          const uRes = gl.getUniformLocation(program, "uResolution");
          const uTime = gl.getUniformLocation(program, "uTime");
          const uScroll = gl.getUniformLocation(program, "uScroll");
          const uMouse = gl.getUniformLocation(program, "uMouse");
          const uMouseActive = gl.getUniformLocation(program, "uMouseActive");
          const uIsLight = gl.getUniformLocation(program, "uIsLight");

          renderFrame = () => {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform1f(uTime, simTime);
            gl.uniform1f(uScroll, smoothScrollY);
            gl.uniform2f(uMouse, smoothMouseX, smoothMouseY);
            gl.uniform1f(uMouseActive, mouseActive);
            gl.uniform1f(uIsLight, isLightTheme() ? 1.0 : 0.0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          };
        }
      }
    }

    if (!renderFrame) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const BAYER_8 = [
        0, 48, 12, 60, 3, 51, 15, 63,
        32, 16, 44, 28, 35, 19, 47, 31,
        8, 56, 4, 52, 11, 59, 7, 55,
        40, 24, 36, 20, 43, 27, 39, 23,
        2, 50, 14, 62, 1, 49, 13, 61,
        34, 18, 46, 30, 33, 17, 45, 29,
        10, 58, 6, 54, 9, 57, 5, 53,
        42, 26, 38, 22, 41, 25, 37, 21
      ];

      renderFrame = () => {
        const cell = 5;
        const cols = Math.ceil(width / cell);
        const rows = Math.ceil(height / cell);
        const light = isLightTheme();
        ctx.fillStyle = light ? "#FAFAFA" : "#020202";
        ctx.fillRect(0, 0, width, height);

        const shades = light
          ? ["#FAFAFA", "#EBEBE6", "#DCDCD7", "#B8B8B3"]
          : ["#020202", "#181818", "#2E2E2E", "#464646"];

        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            const nx = (gx / Math.max(1, cols)) * 4.2;
            const ny = (gy / Math.max(1, rows)) * 3.0 + smoothScrollY * 0.0012;
            let wave =
              0.5 +
              0.24 * Math.sin(nx * 1.6 - simTime * 0.65 + Math.cos(ny * 1.4 + simTime * 0.42)) +
              0.18 * Math.cos(ny * 2.1 + simTime * 0.52 + Math.sin(nx * 1.2)) +
              0.12 * Math.sin((nx + ny) * 2.5 - simTime * 0.72);
            if (mouseActive > 0.02) {
              const dx = gx * cell - smoothMouseX;
              const dy = gy * cell - smoothMouseY;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 220) {
                wave -= (1 - dist / 220) * 0.4 * mouseActive;
              }
            }
            const threshold = BAYER_8[((gy & 7) << 3) | (gx & 7)] / 64 - 0.25;
            const d = Math.max(0, Math.min(1, wave + threshold / 3 - 0.2));
            const idx = Math.min(3, Math.round(d * 3));
            if (idx > 0) {
              ctx.fillStyle = shades[idx];
              ctx.fillRect(gx * cell, gy * cell, cell, cell);
            }
          }
        }
      };
    }

    function handleResize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = width;
      canvas.height = height;
      renderFrame();
    }

    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(handleResize, 120);
    }, { passive: true });

    window.addEventListener("scroll", () => {
      scrollYVal = window.scrollY || 0;
    }, { passive: true });

    if (!prefersReduced) {
      window.addEventListener("pointermove", (e) => {
        targetMouseX = e.clientX;
        targetMouseY = e.clientY;
        mouseTarget = 1;
      }, { passive: true });

      document.addEventListener("mouseleave", () => {
        mouseTarget = 0;
      });
    }

    function tick(now) {
      rafId = 0;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!document.hidden && !prefersReduced) {
        simTime += dt;
        const mK = 1 - Math.exp(-10 * dt);
        smoothMouseX += (targetMouseX - smoothMouseX) * mK;
        smoothMouseY += (targetMouseY - smoothMouseY) * mK;
        mouseActive += (mouseTarget - mouseActive) * (1 - Math.exp(-5 * dt));
        smoothScrollY += (scrollYVal - smoothScrollY) * (1 - Math.exp(-8 * dt));
        renderFrame();
        rafId = requestAnimationFrame(tick);
      }
    }

    function startLoop() {
      if (prefersReduced || rafId || document.hidden) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        startLoop();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });

    redrawDitherBg = () => {
      renderFrame();
    };

    handleResize();
    if (!prefersReduced) startLoop();
  }

  function initAsciiLedger() {
    // Static clean Tech Stack & Tools card; no fake telemetry cycling needed.
  }

  /* =========================================================
     11. GITHUB 53-WEEK CONTRIBUTION MATRIX (MONOCHROME BLOCKS)
     ========================================================= */
  function renderContributionMatrix(payload) {
    if (!payload || !Array.isArray(payload.days) || !payload.days.length) return;
    contribPayload = payload;

    const blockEl = document.getElementById("gh-contrib-block");
    const gridEl = document.getElementById("gh-contrib-grid");
    const monthsEl = document.getElementById("gh-contrib-months");
    const summaryEl = document.getElementById("gh-contrib-summary");
    const statsEl = document.getElementById("gh-contrib-stats");
    const readoutEl = document.getElementById("gh-contrib-readout");
    if (!blockEl || !gridEl) return;

    const isNl = htmlEl.lang === "nl";
    const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const MONTHS_NL = ["Jan", "Feb", "Mrt", "Apr", "Mei", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dec"];
    const monthsList = isNl ? MONTHS_NL : MONTHS_EN;

    const totalFmt = Number(payload.total || 0).toLocaleString(isNl ? "nl-BE" : "en-US");
    if (summaryEl) {
      summaryEl.textContent = isNl
        ? `${totalFmt} BIJDRAGEN IN HET VOORBIJE JAAR`
        : `${totalFmt} CONTRIBUTIONS IN THE LAST YEAR`;
    }
    if (statsEl) {
      statsEl.textContent = isNl
        ? `${payload.activeDays || 0} ACTIEVE DAGEN · MAX REEKS ${payload.maxStreak || 0}D`
        : `${payload.activeDays || 0} ACTIVE DAYS · ${payload.maxStreak || 0}D MAX STREAK`;
    }
    if (readoutEl && !readoutEl.dataset.locked) {
      readoutEl.textContent = isNl
        ? "BEWEEG OVER OF SELECTEER EEN DAG OM ACTIVITEIT TE BEKIJKEN"
        : "HOVER OR FOCUS A DAY CELL TO INSPECT COMMIT DENSITY";
    }

    const days = payload.days;
    const firstDate = new Date(`${days[0].date}T12:00:00Z`);
    const leadingPad = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getUTCDay();
    const totalSlots = leadingPad + days.length;
    const weekCols = Math.ceil(totalSlots / 7);

    if (monthsEl) {
      monthsEl.style.gridTemplateColumns = `repeat(${weekCols}, minmax(0, 1fr))`;
      monthsEl.innerHTML = "";
      let prevMonth = -1;
      for (let col = 0; col < weekCols; col++) {
        const dayIdx = col * 7 - leadingPad;
        const targetDay = days[Math.max(0, dayIdx)];
        if (!targetDay) continue;
        const monthIdx = Number(targetDay.date.slice(5, 7)) - 1;
        if (monthIdx !== prevMonth && (col === 0 || col > 1)) {
          const span = document.createElement("span");
          span.textContent = monthsList[monthIdx] || "";
          span.style.gridColumnStart = String(col + 1);
          monthsEl.appendChild(span);
          prevMonth = monthIdx;
        }
      }
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < leadingPad; i++) {
      const pad = document.createElement("span");
      pad.setAttribute("aria-hidden", "true");
      frag.appendChild(pad);
    }

    days.forEach((d) => {
      const level = Math.max(0, Math.min(4, Number(d.level) || 0));
      const count = Number(d.count) || 0;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "gh-contrib-cell";
      cell.dataset.level = String(level);
      cell.dataset.date = d.date;
      cell.dataset.count = String(count);
      cell.setAttribute(
        "aria-label",
        isNl
          ? `${d.date}: ${count} bijdragen (niveau ${level})`
          : `${d.date}: ${count} contributions (level ${level})`
      );

      const inspect = () => {
        if (!readoutEl) return;
        readoutEl.dataset.locked = "1";
        const unit = count === 1
          ? (isNl ? "BIJDRAGE" : "CONTRIBUTION")
          : (isNl ? "BIJDRAGEN" : "CONTRIBUTIONS");
        readoutEl.textContent = `${d.date} · ${count} ${unit} [LEVEL ${level}]`;
      };
      cell.addEventListener("mouseenter", inspect);
      cell.addEventListener("focus", inspect);
      frag.appendChild(cell);
    });

    gridEl.innerHTML = "";
    gridEl.appendChild(frag);
  }

  function buildClientFallbackContributions() {
    const days = [];
    const today = new Date();
    const totalDays = 53 * 7;
    const start = new Date(today.getTime() - (totalDays - 1) * 86400000);
    let total = 0;
    let activeDays = 0;

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start.getTime() + i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const seed = Math.sin((i + 17) * 12.9898) * 43758.5453;
      const r = seed - Math.floor(seed);
      const wave = 0.5 + 0.5 * Math.sin(i * 0.14);
      const count = r > 0.62 - wave * 0.22 ? Math.floor(r * 7) : 0;
      const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
      total += count;
      if (count > 0) activeDays += 1;
      days.push({ date: iso, level, count });
    }
    return { username: GITHUB_USERNAME, source: "client-fallback", total, activeDays, maxStreak: 14, days };
  }

  async function initGithubContributions() {
    const blockEl = document.getElementById("gh-contrib-block");
    if (!blockEl) return;

    try {
      const cached = JSON.parse(localStorage.getItem(CONTRIB_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.ts < CONTRIB_CACHE_TTL && cached.data?.days?.length) {
        renderContributionMatrix(cached.data);
        return;
      }
    } catch { /* ignore */ }

    let loaded = null;
    try {
      const res = await fetch(CONTRIB_API_URL);
      if (res.ok && (res.headers.get("content-type") || "").includes("json")) {
        const data = await res.json();
        if (data?.days?.length) loaded = data;
      }
    } catch { /* fallback below */ }

    if (!loaded) {
      try {
        const ext = await fetch(CONTRIB_EXTERNAL_API);
        if (ext.ok) {
          const payload = await ext.json();
          if (Array.isArray(payload?.contributions) && payload.contributions.length) {
            const sorted = [...payload.contributions].sort((a, b) => a.date.localeCompare(b.date));
            let activeDays = 0;
            let maxStreak = 0;
            let cur = 0;
            sorted.forEach((c) => {
              if (c.count > 0 || c.level > 0) {
                activeDays += 1;
                cur += 1;
                if (cur > maxStreak) maxStreak = cur;
              } else {
                cur = 0;
              }
            });
            loaded = {
              username: GITHUB_USERNAME,
              source: "jogruber",
              total: Number(payload?.total?.lastYear) || 0,
              activeDays,
              maxStreak,
              days: sorted.map((c) => ({ date: c.date, level: Number(c.level) || 0, count: Number(c.count) || 0 }))
            };
          }
        }
      } catch { /* fallback below */ }
    }

    if (!loaded) loaded = buildClientFallbackContributions();

    try {
      localStorage.setItem(CONTRIB_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: loaded }));
    } catch { /* ignore */ }

    renderContributionMatrix(loaded);
  }

  function initScrollReveal() {
    document.querySelectorAll(".dossier-pane, .contact-form-wrap").forEach((el) => {
      if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", "");
    });

    const nodes = [...document.querySelectorAll("[data-reveal]")];
    if (!nodes.length) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.style.setProperty("--reveal-delay", `${Math.min(batchIdx * 45, 220)}ms`);
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
          batchIdx += 1;
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );

    nodes.forEach((n) => observer.observe(n));
  }

  // Init
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  let savedTheme = "dark";
  let savedLang = "en";
  let savedSound = "on";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "dark";
    savedLang = localStorage.getItem(LANG_KEY) || "en";
    savedSound = localStorage.getItem(SOUND_KEY) || "on";
  } catch { /* ignore */ }

  setTheme(savedTheme, false);
  setSound(savedSound !== "off", false);
  initOrtheseEcosystem();
  applyLanguage(savedLang, false);
  initEdoardoDitherBg();
  initSpiralStage();
  initFaqAccordion();
  initAsciiSeams();
  initAsciiLedger();
  initScrollReveal();
  loadRepos();
  initGithubContributions();
})();

/* =========================================================
   SCROLL PROGRESS BAR
   ========================================================= */
(function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  let ticking = false;
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", update);
  update();
})();
