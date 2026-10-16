# Portfolio van Luka

Een responsieve, tweetalige portfolio voor Luka, een softwarebouwer uit België. De website bevat geselecteerde projecten, een projectenpagina die automatisch met GitHub wordt gevuld, een donker thema en animaties die rekening houden met bewegingsvoorkeuren.

> Read this in English: [English README](README.md).

## Lokaal bekijken

De website is statisch en vereist geen installatie van dependencies of buildstap. Start vanuit de hoofdmap van de repository een lokale server:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8080> en laat de server draaien terwijl je de website bekijkt.

## Functies

- Engelse en Nederlandse content; de taalkeuze wordt in de browser onthouden.
- Licht en donker thema, met ondersteuning voor de systeemvoorkeur.
- Responsieve navigatie, zoeken in projecten en scrollanimaties die de voorkeur voor minder beweging respecteren.
- Een projectenpagina die openbare GitHub-repositories ophaalt. De pagina toont beschrijvingen, programmeertalen, sterren, onderwerpen en wijzigingsdatums.
- Een contactpagina met Netlify Forms voor vragen.
- XML-sitemap voor zoekmachines.

De projectenpagina gebruikt de GitHub API zonder token. Een internetverbinding is dus nodig; de limieten voor niet-geverifieerde API-aanvragen zijn van toepassing. Pas de GitHub-account aan via `githubUsername` bovenaan `site/projects.js`.

## Publiceren via Netlify

Het bestand `netlify.toml` stelt `site/` in als publicatiemap. Koppel deze repository aan Netlify en gebruik de instellingen uit dat bestand; een buildcommando of installatie van dependencies is niet nodig.

## Inhoud aanpassen

| Pad | Doel |
| --- | --- |
| `site/index.html` | Homepage, geselecteerde projecten en Over mij |
| `site/projects.html` | Structuur van de projectenpagina |
| `site/contact.html` | Contactpagina met Netlify Forms |
| `site/contact.js` | Formulierinteracties en taalkeuze op de contactpagina |
| `site/sitemap.xml` | XML-sitemap voor zoekmachines |
| `site/projects.js` | GitHub-repositories ophalen en weergeven |
| `site/script.js` | Interacties, zoeken, navigatie en taalkeuze op de homepage |
| `site/theme.js` | Thema en scrollvoortgang |
| `site/styles.css` | Gedeelde vormgeving, responsive layout en animaties |
| `site/images/luka-profile.jpg` | Portret op de homepage |
| `site/vendor/` | Lokaal gehoste Primer- en GitHub Markdown-stijlen en hun licenties |

De projectkaarten op de homepage gebruiken getypte tekst-woordmerken in plaats van screenshots.

## Designsystem

Primer CSS 22.3.2 en `github-markdown-css` 5.9.0 staan lokaal in `site/vendor/`. Hun MIT-licenties staan naast de stylesheets. De website laadt deze stylesheets niet vanaf een CDN.
