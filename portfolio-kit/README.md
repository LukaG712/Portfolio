# Portfolio UI Kit

A dependency-free, framework-neutral starting point for the reusable visual parts of the Luka Gosseye portfolio. The portfolio loads the kit's shared tokens and Bayer-dither WebGL effect; the component stylesheet and interaction helpers are available to build the next site with the same visual language.

## Preview

Serve this folder with a local static server, or visit `/portfolio/portfolio-kit/` after running the portfolio's static build. The gallery demonstrates the dark and light palettes, type, the interactive Bayer-dither effect, buttons, chips, status labels, cards, tabs, accordion, form controls, and responsive navigation.

Run the interaction smoke tests from the portfolio directory with `npm run test:ui-kit`.

## Use in another site

Copy this folder and the portfolio's `fonts/` directory, then include the stylesheets in order:

```html
<link rel="stylesheet" href="./portfolio-kit/tokens.css" />
<link rel="stylesheet" href="./portfolio-kit/portfolio-kit.css" />
```

The token stylesheet references the Geist font files in `../fonts/`. If the new site uses a different asset layout, update those font URLs or remove the `@font-face` rules and provide your own fonts.

Add the optional Bayer-dither effect wherever a canvas can fill its containing block:

```html
<div class="hero-art">
  <canvas data-pk-bayer-dither aria-hidden="true"></canvas>
</div>
```

Give the canvas a CSS size (for example, `position: absolute; inset: 0; width: 100%; height: 100%`) and ensure its parent has a height. `initPortfolioKit()` initializes marked canvases and disposes them when its returned cleanup function is called. The effect animates only when reduced motion is not requested, follows pointer/scroll input, tracks the root `data-theme`, and uses a 2D canvas renderer when WebGL is unavailable.

Initialize the optional interactions from a module:

```js
import { initPortfolioKit } from "./portfolio-kit/portfolio-kit.js";

const dispose = initPortfolioKit();
```

`initPortfolioKit` wires up elements marked with `data-pk-theme-toggle`, `data-pk-menu-toggle`, `data-pk-tabs`, `data-pk-accordion`, and `data-pk-bayer-dither`. It returns a cleanup function; the UI helpers use native buttons, ARIA state, keyboard navigation, and the document's `data-theme` attribute. Theme persistence is left to the consuming site.

For direct control, import `initBayerDitherBg` from `webgl-effects.js`; it returns `redraw()` and `dispose()` methods. The interactive hero spiral is a separate Canvas 2D artwork and remains specific to the portfolio.

## Component classes

- Layout and content: `pk-container`, `pk-hero`, `pk-section`, `pk-section__header`, `pk-grid`.
- Navigation: `pk-header`, `pk-brand`, `pk-nav`, `pk-menu-toggle`, `pk-theme-toggle`.
- Controls: `pk-button` (`--primary`, `--secondary`, `--quiet`), `pk-chip`, `pk-status` (`--active`, `--draft`).
- Content surfaces: `pk-card` (`--featured`), `pk-tabs`, `pk-accordion`.
- Forms and finish: `pk-form`, `pk-field`, `pk-footer`, `pk-skip-link`.

All component styles use the shared variables from `tokens.css` and are namespaced with `pk-`. Portfolio-specific page content and backend/API behavior remain outside this UI kit.