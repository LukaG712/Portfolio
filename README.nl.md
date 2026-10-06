# AI Builder Portfolio

> Read this in English: [Engelse README](README.md).

Een responsieve portfolio-website over praktische software bouwen met AI als ontwikkelpartner. De site toont Local AI Control Center, het ontwikkelproces en screenshots van de applicatie.

## Lokaal bekijken

Start vanuit de hoofdmap van deze repository een eenvoudige statische server:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open daarna <http://127.0.0.1:8080>. Houd de terminal open zolang je de site bekijkt.

## Publiceren via Netlify

De repository bevat `netlify.toml`; Netlify publiceert alleen de statische bestanden in `site/`. Importeer deze repository in Netlify en laat de build-instellingen op basis van dat bestand staan. Er is geen buildcommando of dependency-installatie nodig.

## Inhoud aanpassen

- `site/index.html` — teksten en pagina-inhoud
- `site/styles.css` — vormgeving en responsive layout
- `site/script.js` — taalkeuze, screenshotgalerij en mobiele navigatie
- `site/images/luka-profile.jpg` — portret naast de Over mij-sectie
- `site/screenshots/` — screenshots die in de projectgalerij worden gebruikt

Vervang de afbeeldingen in `site/screenshots/` met deze bestandsnamen: `dashboard.png`, `playground-1.png`, `playground-2.png`, `document-qa.png`, `code-explainer-1.png` en `code-explainer-2.png`.



## Schermafbeeldingen

![Document Q&A](site/screenshots/document-qa.png)

![Code-uitlegger — screenshot 1](site/screenshots/code-explainer-1.png)

![Code-uitlegger — screenshot 2](site/screenshots/code-explainer-2.png)

