# AI Builder Portfolio

A responsive portfolio about building useful software with AI as a development partner. It presents Local AI Control Center, the process behind it, and screenshots of the application.

> Prefer Dutch? See the [Nederlandstalige README](README.nl.md).

## Run locally

From the repository root, start a simple static server:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8080> and leave the terminal running while you view the site.

## Deploy with Netlify

This repository includes `netlify.toml`, which publishes the static files in `site/`. Import the repository into Netlify and keep the build settings defined by that file. No build command or dependency installation is needed.

## Update the content

- `site/index.html` — page text and content
- `site/styles.css` — visual design and responsive layout
- `site/script.js` — language toggle, screenshot gallery, and mobile navigation
- `site/images/luka-profile.jpg` — portrait shown beside the About section
- `site/screenshots/` — images used in the project gallery

Replace the images in `site/screenshots/` using these filenames: `dashboard.png`, `playground-1.png`, `playground-2.png`, `document-qa.png`, `code-explainer-1.png`, and `code-explainer-2.png`.

## Screenshots

![Document Q&A](site/screenshots/document-qa.png)

![Code explainer — screenshot 1](site/screenshots/code-explainer-1.png)

![Code explainer — screenshot 2](site/screenshots/code-explainer-2.png)
