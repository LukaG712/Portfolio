import assert from "node:assert/strict";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import chromiumPackage from "@sparticuz/chromium";
import { chromium as playwrightChromium } from "playwright-core";

const PORTFOLIO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lambdaChromium = chromiumPackage.default || chromiumPackage;
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2"
};

let browser;
let server;
let baseUrl;

before(async () => {
  server = createServer(async (request, response) => {
    let filePath;
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
      filePath = path.resolve(PORTFOLIO_ROOT, `.${pathname}`);
      if (filePath !== PORTFOLIO_ROOT && !filePath.startsWith(`${PORTFOLIO_ROOT}${path.sep}`)) {
        response.writeHead(403);
        response.end();
        return;
      }

      let fileStats = await stat(filePath);
      if (fileStats.isDirectory()) {
        filePath = path.join(filePath, "index.html");
        fileStats = await stat(filePath);
      }
      if (!fileStats.isFile()) throw new Error("Not a file");
    } catch {
      response.writeHead(404);
      response.end();
      return;
    }

    response.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream" });
    createReadStream(filePath).pipe(response);
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/portfolio-kit/`;
  lambdaChromium.setGraphicsMode = false;
  browser = await playwrightChromium.launch({
    args: lambdaChromium.args,
    executablePath: await lambdaChromium.executablePath(),
    headless: true
  });
});

after(async () => {
  await browser?.close();
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
});

test("theme toggle updates the palette and its accessible state", async () => {
  const page = await browser.newPage();
  try {
    await page.goto(baseUrl);
    const toggle = page.locator("[data-pk-theme-toggle]");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await toggle.click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    assert.equal(await toggle.getAttribute("aria-label"), "Use dark theme");
    await toggle.click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  } finally {
    await page.close();
  }
});

test("the portfolio loads its palette from the shared tokens", async () => {
  const page = await browser.newPage();
  try {
    const origin = new URL(baseUrl).origin;
    await page.route("**/*", (route) => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      return route.abort();
    });
    await page.goto(new URL("/", baseUrl).href);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()), "#020202");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  } finally {
    await page.close();
  }
});

test("tabs and single-open accordion support keyboard interaction", async () => {
  const page = await browser.newPage();
  try {
    await page.goto(baseUrl);
    const overviewTab = page.locator("#tab-overview");
    await overviewTab.press("ArrowRight");
    assert.equal(await page.locator("#tab-details").getAttribute("aria-selected"), "true");
    assert.equal(await page.locator("#panel-overview").isVisible(), false);
    assert.equal(await page.locator("#panel-details").isVisible(), true);

    const firstQuestion = page.locator("[aria-controls='panel-kit-1']");
    const secondQuestion = page.locator("[aria-controls='panel-kit-2']");
    await firstQuestion.press("ArrowDown");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-controls")), "panel-kit-2");
    await secondQuestion.press("Enter");
    assert.equal(await firstQuestion.getAttribute("aria-expanded"), "false");
    assert.equal(await secondQuestion.getAttribute("aria-expanded"), "true");
    assert.equal(await page.locator("#panel-kit-1").isVisible(), false);
    assert.equal(await page.locator("#panel-kit-2").isVisible(), true);
  } finally {
    await page.close();
  }
});

test("mobile navigation opens and Escape closes it from a menu link", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(baseUrl);
    const toggle = page.locator("[data-pk-menu-toggle]");
    const menu = page.locator("[data-pk-menu]");
    assert.equal(await menu.evaluate((element) => getComputedStyle(element).display), "none");
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    assert.equal(await menu.evaluate((element) => getComputedStyle(element).display), "block");

    await menu.locator("a").first().focus();
    await page.keyboard.press("Escape");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(await menu.evaluate((element) => element.classList.contains("is-open")), false);
    assert.equal(await page.evaluate(() => document.activeElement.matches("[data-pk-menu-toggle]")), true);
  } finally {
    await page.close();
  }
});

test("the Bayer dither effect initializes and follows the selected theme", async () => {
  const page = await browser.newPage();
  try {
    await page.goto(baseUrl);
    const canvas = page.locator("[data-pk-bayer-dither]");
    assert.equal(await canvas.count(), 1);
    assert.equal(await canvas.getAttribute("data-pk-effect-ready"), "true");
    assert.ok(["webgl", "canvas2d"].includes(await canvas.getAttribute("data-pk-effect-renderer")));
    assert.ok(await canvas.evaluate((element) => element.width > 0 && element.height > 0));

    await page.locator("[data-pk-theme-toggle]").click();
    await page.waitForFunction(() => document.querySelector("[data-pk-bayer-dither]")?.dataset.pkBayerTheme === "light");
  } finally {
    await page.close();
  }
});

test("the portfolio uses the shared Bayer dither module", async () => {
  const page = await browser.newPage();
  try {
    const origin = new URL(baseUrl).origin;
    await page.route("**/*", (route) => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      return route.abort();
    });
    await page.goto(new URL("/", baseUrl).href);
    const canvas = page.locator("#edoardo-dither-bg");
    assert.equal(await canvas.getAttribute("data-pk-effect-ready"), "true");
    assert.ok(["webgl", "canvas2d"].includes(await canvas.getAttribute("data-pk-effect-renderer")));

    await page.locator("#top-theme-btn").click();
    await page.waitForFunction(() => document.querySelector("#edoardo-dither-bg")?.dataset.pkBayerTheme === "light");
  } finally {
    await page.close();
  }
});

test("the Bayer dither effect falls back to 2D canvas without WebGL", async () => {
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === "webgl" || type === "experimental-webgl") return null;
        return getContext.call(this, type, ...args);
      };
    });
    await page.goto(baseUrl);
    const canvas = page.locator("[data-pk-bayer-dither]");
    assert.equal(await canvas.getAttribute("data-pk-effect-ready"), "true");
    assert.equal(await canvas.getAttribute("data-pk-effect-renderer"), "canvas2d");
    assert.ok(await canvas.evaluate((element) => element.width > 0 && element.height > 0));
  } finally {
    await page.close();
  }
});