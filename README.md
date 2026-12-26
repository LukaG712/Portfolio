# Luka Gosseye: Portfolio & CV Dossier

Bilingual (`EN` / `NL`) monochrome portfolio website for **Luka Gosseye**, built with vanilla HTML/CSS/JS and WebGL shaders. Deployable as a static site with Vercel Functions or locally with Node.js.

## Features

- **Monochrome Bayer Dither & Hero Spiral**: Real-time WebGL Bayer 8×8 dither background (`portfolio-kit/webgl-effects.js`) paired with an interactive text spiral (`initSpiralStage`) supporting Dark & Light monochrome modes.
- **Gosseye Software Ecosystem Showcase (`#orthese-ecosystem`)**: Interactive product-family showcase and SVG topology diagram covering `Gosseye Design` (flagship studio, live showcase & releases), `Gosseye Hub` (in development), `Gosseye Research` (`.orthese-handoff.json` capture sketch), and `Gosseye Library` (curated catalog sketch) with honest maturity boundaries. A concise standalone ecosystem page is available at `/gosseye/`, with a companion Design kit gallery at `/gosseye/libraries/`.
- **Website Concept Showcase (`#websites`)**: Three bilingual, responsive storefront concepts (Pink Asphalt, Everything, and Kraftwerk Labs), with distinct visual previews, clear showcase-only labels, and direct GitHub source links; Gosseye remains featured first. The portfolio also retains its live 53-week GitHub contribution matrix.
- **Animated System Specification & Terminal**: Interactive command terminal (`help`, legacy `orthese`, `projects`, `cv`, `stack`, `contact`, `clear`) and specification ledger (`#ascii-ledger`).
- **CV & Technical Dossier**: Structured dossier (Campus Sint-Ursula Lier, Heilig Hartziekenhuis Lier IT Helpdesk internship, laptop rollout project, languages, and strengths) with Print/PDF export (`@media print`).
- **Command Palette & UI Sound (`E`, `L`, `T`, `M`, `K`, `/`)**: Full keyboard navigation, instant EN/NL switching, Dark/Light monochrome toggle, optional Web Audio UI clicks, and a mailto-based contact form.

## Portfolio UI Kit

The framework-free [`portfolio-kit/`](portfolio-kit/README.md) contains the shared design tokens, reusable interface patterns, and the portfolio's Bayer-dither WebGL effect. Preview the kit at `/portfolio/portfolio-kit/` after running the static build; it includes the effect, buttons, cards, navigation, tags, tabs, accordions, and form controls.

## Local Development

```bash
npm start
```

Runs `local-server.js` at `http://localhost:3005`, serving the landing page at `/`, the portfolio at `/portfolio/`, the local Gosseye checkout at `/gosseye/`, and the API endpoints. Run `npm run build` first to preview the complete static deployment, including Theorie and the storefront demos.

The Gosseye software site is maintained in the separate [`LukaG712/GosseyeSite`](https://github.com/LukaG712/GosseyeSite) source repository. The Portfolio build compiles it into `/gosseye/`; it no longer needs a separate production Vercel project. Theorie is likewise built from [`LukaG712/theorie`](https://github.com/LukaG712/theorie) into `/theorie/`.

## Vercel Deployment

The Portfolio Vercel project is the only project needed to serve `gosseye.dev`. It builds the landing page at `/`, the portfolio at `/portfolio/`, Gosseye at `/gosseye/`, and Theorie at `/theorie/` into one static `site/` output, while preserving the API functions. Import `LukaG712/Portfolio` with its root as the project root; Vercel runs `npm run build` and serves `site/`. The landing page source is mirrored in `landing/`; keep it in sync with Workbench's `websites/main/`. Gosseye and Theorie are built from their separate GitHub source repositories during the Portfolio build. Legacy `/orthese/` URLs redirect to `/gosseye/`.

The build also includes Pink Asphalt, Everything, and Kraftwerk Labs, using adjacent Workbench checkouts when available or cloning their GitHub repositories in Vercel. It captures fresh desktop screenshots of all three storefronts in headless Chromium and regenerates the portfolio preview images on every build. Add a fine-grained GitHub token as the `GITHUB_TOKEN` environment variable in Vercel with read-only Contents access to the private Gosseye, Pink Asphalt, Everything, and Kraftwerk Labs repositories, for each deployment environment. Keep the token in Vercel's encrypted environment-variable settings; never commit it. The build also accepts `GH_TOKEN` as an alias. To retain Gosseye email sign-in, add only the public Supabase URL and publishable-key variables to the Portfolio project; never add a service-role key.

The portfolio and website demos use the existing `gosseye.dev` Vercel domain. The demos are available at `/pink-asphalt/`, `/everything/`, and `/kraftwerk/`; Vercel rewrites their deep links to each static app's entry point. The Gosseye ecosystem and Design kit gallery are served at `/gosseye/` and `/gosseye/libraries/`; legacy `/orthese/` and `/portfolio/orthese/` URLs redirect there. The contact form opens the visitor's default email app with a prefilled draft.
