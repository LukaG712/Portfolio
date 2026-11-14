# Luka Gosseye — Portfolio & CV Dossier

Bilingual (`EN` / `NL`) monochrome portfolio website for **Luka Gosseye**, built with vanilla HTML/CSS/JS, WebGL shaders, and zero build tooling. Ready for static + serverless deployment on **Netlify** or local execution with Node.js.

## Features

- **Monochrome Bayer Dither & Hero Spiral**: Real-time WebGL Bayer 8×8 dither background (`initEdoardoDitherBg`) paired with an interactive text spiral (`initSpiralStage`) supporting Dark & Light monochrome modes.
- **Pinned GitHub Workspace & Repository Grid (`@LukaG712`)**: Interactive dual-pane project workbench (`Neo`, `Trinity`, `CortexMD`, `Mimic`) alongside a searchable/filterable pinned repository index and live 53-week GitHub contribution matrix.
- **Animated System Specification & Terminal**: Interactive command terminal (`help`, `projects`, `cv`, `stack`, `contact`, `clear`) and animated specification ledger (`#ascii-ledger`).
- **CV & Technical Dossier**: Structured dossier (Campus Sint-Ursula Lier, Heilig Hartziekenhuis Lier IT Helpdesk internship, laptop rollout project, languages, and strengths) with Print/PDF export (`@media print`).
- **Command Palette & UI Sound (`E`, `L`, `T`, `M`, `K`, `/`)**: Full keyboard navigation, instant EN/NL switching, Dark/Light monochrome toggle, optional Web Audio UI clicks, and Netlify Forms contact handling.

## Local Development

```bash
npm start
```

Runs `server.js` at `http://localhost:3005`, serving static assets along with `/api/pinned-repos` and `/api/github-contributions`.

## Netlify Deployment

Configured via `netlify.toml` (`publish = "."`, `functions = "netlify/functions"`):

- `/api/pinned-repos` → `/.netlify/functions/pinned-repos`
- `/api/github-contributions` → `/.netlify/functions/github-contributions`
- `#contact-form` uses `data-netlify="true"` with `netlify-honeypot="bot-field"` for native Netlify Forms submissions.
