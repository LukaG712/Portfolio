# Luka Gosseye: Portfolio & CV Dossier

Bilingual (`EN` / `NL`) monochrome portfolio website for **Luka Gosseye**, built with vanilla HTML/CSS/JS and WebGL shaders. Deployable as a static site with Vercel Functions or locally with Node.js.

## Features

- **Monochrome Bayer Dither & Hero Spiral**: Real-time WebGL Bayer 8×8 dither background (`initEdoardoDitherBg`) paired with an interactive text spiral (`initSpiralStage`) supporting Dark & Light monochrome modes.
- **Orthese Software Ecosystem Showcase (`#orthese-ecosystem`)**: Interactive product-family showcase and SVG topology diagram covering `Orthese Design` (flagship studio, live showcase & releases), `Orthese Hub` (in development), `Orthese Research` (`.orthese-handoff.json` capture sketch), and `Orthese Library` (curated catalog sketch) with honest maturity boundaries.
- **Interactive Workbench & 8-Project Catalog (`@LukaG712`)**: Dual-pane project workbench (`ScoutList`, `Neo`, `Trinity`, `CortexMD`, `Mimic`, `Theorie B`, `Street Racing Drag`) with architecture traces, screenshot/telemetry previews, and a searchable/filterable 8-project catalog (`All`, `Orthese & AI`, `Web & PWA`, `Tools & Desktop`) alongside a live 53-week GitHub contribution matrix.
- **Animated System Specification & Terminal**: Interactive command terminal (`help`, `orthese`, `projects`, `cv`, `stack`, `contact`, `clear`) and specification ledger (`#ascii-ledger`).
- **CV & Technical Dossier**: Structured dossier (Campus Sint-Ursula Lier, Heilig Hartziekenhuis Lier IT Helpdesk internship, laptop rollout project, languages, and strengths) with Print/PDF export (`@media print`).
- **Command Palette & UI Sound (`E`, `L`, `T`, `M`, `K`, `/`)**: Full keyboard navigation, instant EN/NL switching, Dark/Light monochrome toggle, optional Web Audio UI clicks, and a mailto-based contact form.

## Local Development

```bash
npm start
```

Runs `local-server.js` at `http://localhost:3005`, serving static assets along with `/api/pinned-repos` and `/api/github-contributions`.

## Vercel Deployment

The repository includes `vercel.json` for the static build and Vercel API functions. Import the `LukaG712/Portfolio` repository with its root as the Vercel project root; Vercel runs `node build-static.js`, serves the static site from `site/`, and deploys the handlers in `api/`.

To use a custom domain, add it in the Vercel project settings and apply the DNS records Vercel provides. The contact form opens the visitor's default email app with a prefilled draft.
