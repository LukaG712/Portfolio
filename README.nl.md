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
- `site/screenshots/` — screenshots die in de projectgalerij worden gebruikt

Vervang de afbeeldingen in `site/screenshots/` met dezelfde bestandsnamen om nieuwe screenshots te tonen: `dashboard.png`, `playground-1.png` en `playground-2.png`.


