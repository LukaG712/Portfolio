# AI Builder Portfolio

> Read this in English: [Engelse README](README.md).

Een responsieve portfolio-website met softwareprojecten, GitHub-repositories en het ontwikkelproces.

## Lokaal bekijken

Start vanuit de hoofdmap van deze repository een eenvoudige statische server:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open daarna <http://127.0.0.1:8080>. Houd de terminal open zolang je de site bekijkt.

## Publiceren via Netlify

De repository bevat `netlify.toml`; Netlify publiceert alleen de statische bestanden in `site/`. Importeer deze repository in Netlify en laat de build-instellingen op basis van dat bestand staan. Er is geen buildcommando of dependency-installatie nodig.

## Design system

De statische site bevat lokaal Primer CSS 22.3.2 voor GitHubs designtokens en knopcomponenten, en `github-markdown-css` 5.9.0 voor de projectdetails in README-stijl. Beide stylesheets worden lokaal geladen, dus de site heeft geen CDN nodig tijdens het gebruik. De MIT-licenties staan naast de stylesheets in `site/vendor/`.

## Inhoud aanpassen

- `site/index.html` — teksten en inhoud van de homepage
- `site/projects.html` — indeling van de projectenpagina
- `site/projects.js` — GitHub-gebruikersnaam en automatische lijst met openbare repositories
- `site/styles.css` — vormgeving en responsive layout
- `site/script.js` — taalkeuze, screenshotgalerij en mobiele navigatie
- `site/images/luka-profile.jpg` — portret naast de Over mij-sectie
- `site/screenshots/` — projectafbeeldingen, waaronder de preview op de homepage

Vervang de afbeeldingen in `site/screenshots/` met deze bestandsnamen: `dashboard.png`, `playground-1.png`, `playground-2.png`, `document-qa.png`, `code-explainer-1.png` en `code-explainer-2.png`.

De projectenpagina toont automatisch alle openbare repositories van het GitHub-account dat is ingesteld bij `githubUsername` bovenaan `site/projects.js`. De pagina haalt de naam, beschrijving, programmeertaal, sterren, onderwerpen en datum van de laatste wijziging op, en vraagt ook extra pagina's op als er meer dan 100 repositories zijn. Openbare forks en gearchiveerde repositories worden ook getoond. Een internetverbinding is nodig; een GitHub-token niet.



## Schermafbeeldingen

![Document Q&A](site/screenshots/document-qa.png)

![Code-uitlegger — screenshot 1](site/screenshots/code-explainer-1.png)

![Code-uitlegger — screenshot 2](site/screenshots/code-explainer-2.png)
