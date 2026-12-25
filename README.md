# Luka Gosseye: Portfolio & CV Dossier

Bilingual (`EN` / `NL`) monochrome portfolio website for **Luka Gosseye**, built with vanilla HTML/CSS/JS and WebGL shaders. Deployable as a static site with Vercel Functions or locally with Node.js.

## Features

- **Monochrome Bayer Dither & Hero Spiral**: Real-time WebGL Bayer 8×8 dither background (`initEdoardoDitherBg`) paired with an interactive text spiral (`initSpiralStage`) supporting Dark & Light monochrome modes.
- **Gosseye Software Ecosystem Showcase (`#orthese-ecosystem`)**: Interactive product-family showcase and SVG topology diagram covering `Gosseye Design` (flagship studio, live showcase & releases), `Gosseye Hub` (in development), `Gosseye Research` (`.orthese-handoff.json` capture sketch), and `Gosseye Library` (curated catalog sketch) with honest maturity boundaries. A concise standalone ecosystem page is available at `/gosseye/`, with a companion Design kit gallery at `/gosseye/libraries/`.
- **Website Concept Showcase (`#websites`)**: Three bilingual, responsive storefront concepts (Pink Asphalt, Everything, and Kraftwerk Labs), with distinct visual previews, clear showcase-only labels, and direct GitHub source links; Gosseye remains featured first. The portfolio also retains its live 53-week GitHub contribution matrix.
- **Animated System Specification & Terminal**: Interactive command terminal (`help`, legacy `orthese`, `projects`, `cv`, `stack`, `contact`, `clear`) and specification ledger (`#ascii-ledger`).
- **CV & Technical Dossier**: Structured dossier (Campus Sint-Ursula Lier, Heilig Hartziekenhuis Lier IT Helpdesk internship, laptop rollout project, languages, and strengths) with Print/PDF export (`@media print`).
- **Command Palette & UI Sound (`E`, `L`, `T`, `M`, `K`, `/`)**: Full keyboard navigation, instant EN/NL switching, Dark/Light monochrome toggle, optional Web Audio UI clicks, and a mailto-based contact form.

## Local Development

```bash
npm start
```

Runs `local-server.js` at `http://localhost:3005`, serving static assets along with `/api/pinned-repos` and `/api/github-contributions`.

The Gosseye software site is maintained in the separate [`LukaG712/GosseyeSite`](https://github.com/LukaG712/GosseyeSite) repository. Run its own Vite dev server for local site work; this Portfolio server redirects legacy `/orthese/` URLs to the canonical `/gosseye/` route.

## Vercel Deployment

The repository includes `vercel.json` for the static build, path routing, and Vercel API functions. The Portfolio Vercel project owns `gosseye.dev` and keeps `/portfolio/` on this project; it proxies `/` to Landing, `/gosseye/` to the independent `LukaG712/GosseyeSite` Vercel project, and `/theorie/` to Theorie. Legacy `/orthese/` URLs redirect to `/gosseye/`. Import `LukaG712/Portfolio` with its root as the Portfolio project root; Vercel runs `node build-static.js`, serves the static site from `site/`, and deploys the handlers in `api/`. The landing page source is mirrored in `landing/` for the Portfolio build; keep it in sync with Workbench's `websites/main/`. The build includes Pink Asphalt, Everything, and Kraftwerk Labs from adjacent Workbench checkouts when available, or clones their GitHub repositories during a hosted build. It captures fresh desktop screenshots of all three storefronts in headless Chromium and regenerates the portfolio preview images on every build. Since those repositories are private, add a fine-grained GitHub token as the `GITHUB_TOKEN` environment variable in Vercel, with read-only Contents access to the three site repositories, for every deployment environment. Keep the token in Vercel's encrypted environment-variable settings; never commit it. The build also accepts `GH_TOKEN` as an alias.

The portfolio and website demos use the existing `gosseye.dev` Vercel domain. The demos are available at `/pink-asphalt/`, `/everything/`, and `/kraftwerk/`; Vercel rewrites their deep links to each static app's entry point. The Gosseye ecosystem and Design kit gallery are served at `/gosseye/` and `/gosseye/libraries/`; legacy `/orthese/` and `/portfolio/orthese/` URLs redirect there. The contact form opens the visitor's default email app with a prefilled draft.
