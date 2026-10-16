# Luka's Portfolio

A responsive, bilingual portfolio for Luka, a software builder from Belgium. It features selected projects, an automatically populated GitHub projects page, a dark theme, and a reduced-motion-friendly design.

> Lees dit in het Nederlands: [Nederlandstalige README](README.nl.md).

## Run locally

The site is static and needs no dependency installation or build step. From the repository root, start a local server:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8080> and keep the server running while you view the site.

## Features

- English and Dutch content, with the language choice remembered in the browser.
- Light and dark themes, with support for the system theme preference.
- Responsive navigation, project search, and scroll-triggered animations that respect reduced-motion preferences.
- A projects page that fetches public repositories from GitHub. It displays repository descriptions, languages, stars, topics, and update dates.
- A contact page with Netlify Forms for inquiries.
- XML sitemap for SEO.

The projects page uses the GitHub API without a token, so it requires an internet connection and is subject to GitHub's unauthenticated API rate limits. Change the account by editing `githubUsername` in `site/projects.js`.

## Deploy with Netlify

The included `netlify.toml` sets `site/` as the publish directory. Connect this repository to Netlify and use the settings from that file; no build command or dependency installation is required.

## Update the content

| Path | Purpose |
| --- | --- |
| `site/index.html` | Homepage copy, selected projects, and About content |
| `site/projects.html` | Projects page structure |
| `site/contact.html` | Contact page with Netlify Forms |
| `site/contact.js` | Contact page form interactions and language switching |
| `site/sitemap.xml` | XML sitemap for search engines |
| `site/projects.js` | GitHub repository loading and rendering |
| `site/script.js` | Homepage interactions, search, navigation, and language selection |
| `site/theme.js` | Theme selection and scroll progress |
| `site/styles.css` | Shared design, responsive layout, and animations |
| `site/images/luka-profile.jpg` | Homepage portrait |
| `site/vendor/` | Locally hosted Primer and GitHub Markdown stylesheets and their licenses |

The homepage project cards use styled text wordmarks instead of screenshots.

## Design system

Primer CSS 22.3.2 and `github-markdown-css` 5.9.0 are included locally in `site/vendor/`. Their MIT license files are stored alongside the stylesheets. The site does not load these stylesheets from a CDN.
