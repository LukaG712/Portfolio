# AI Builder Portfolio

A responsive portfolio showcasing useful software, selected GitHub projects, and the process behind building them.

> Prefer Dutch? See the [Nederlandstalige README](README.nl.md).

## Run locally

From the repository root, start a simple static server:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8080> and leave the terminal running while you view the site.

## Deploy with Netlify

This repository includes `netlify.toml`, which publishes the static files in `site/`. Import the repository into Netlify and keep the build settings defined by that file. No build command or dependency installation is needed.

## Design system

The static site locally vendors Primer CSS 22.3.2 for GitHub's design tokens and button components, plus `github-markdown-css` 5.9.0 for the project details formatted as a README. Both stylesheets load locally, so the site has no runtime CDN dependency. Their MIT licenses are included beside the stylesheets in `site/vendor/`.

## Update the content

- `site/index.html` — homepage text and content
- `site/projects.html` — projects page layout
- `site/projects.js` — GitHub username and automatic public repository listing
- `site/styles.css` — visual design and responsive layout
- `site/script.js` — language toggle, screenshot gallery, and mobile navigation
- `site/images/luka-profile.jpg` — portrait shown beside the About section
- `site/screenshots/` — project screenshots, including the homepage preview

Replace the images in `site/screenshots/` using these filenames: `dashboard.png`, `playground-1.png`, `playground-2.png`, `document-qa.png`, `code-explainer-1.png`, and `code-explainer-2.png`.

The projects page automatically lists all public repositories owned by the GitHub account set by `githubUsername` at the top of `site/projects.js`. It fetches each repository's name, description, primary language, stars, topics, and last updated date from GitHub, including additional pages when there are more than 100 repositories. Forked and archived public repositories are included. Public repositories and an internet connection are required; no GitHub token is needed.

## Screenshots

![Document Q&A](site/screenshots/document-qa.png)

![Code explainer — screenshot 1](site/screenshots/code-explainer-1.png)

![Code explainer — screenshot 2](site/screenshots/code-explainer-2.png)
