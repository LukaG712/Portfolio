const fs = require("fs");
const http = require("http");
const path = require("path");
const { chromium } = require("playwright-core");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const SCREENSHOT_DIR = path.join(ROOT, "images", "websites");

const TARGETS = [
  { slug: "ui", screenshot: "ui.webp" },
  { slug: "pink-asphalt", screenshot: "pink-asphalt.webp" },
  { slug: "everything", screenshot: "everything.webp" },
  { slug: "theorie", screenshot: "theorie.webp" }
];

const CONTENT_TYPES = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".otf": "font/otf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".webmanifest": "application/manifest+json",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

async function launchBrowser() {
  for (const options of [
    { channel: "msedge", headless: true },
    { channel: "chrome", headless: true },
    { headless: true }
  ]) {
    try {
      return await chromium.launch(options);
    } catch {
      // Try next browser channel
    }
  }
  throw new Error("No Chromium/Edge/Chrome executable found for Playwright.");
}

async function captureScreenshots() {
  if (!fs.existsSync(SITE_DIR)) {
    throw new Error("Missing ./site directory. Run `npm run build` first.");
  }

  const server = http.createServer(async (request, response) => {
    let filePath;
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
      filePath = path.resolve(SITE_DIR, `.${pathname}`);
      if (filePath !== SITE_DIR && !filePath.startsWith(`${SITE_DIR}${path.sep}`)) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
      }

      let stats = await fs.promises.stat(filePath);
      if (stats.isDirectory()) {
        filePath = path.join(filePath, "index.html");
        stats = await fs.promises.stat(filePath);
      }
      if (!stats.isFile()) throw new Error("Not a file");
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not Found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": CONTENT_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    fs.createReadStream(filePath).pipe(response);
  });

  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });

    browser = await launchBrowser();
    const port = server.address().port;
    await fs.promises.mkdir(SCREENSHOT_DIR, { recursive: true });

    for (const { slug, screenshot } of TARGETS) {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce"
      });
      try {
        await page.goto(`http://127.0.0.1:${port}/${slug}/`, {
          waitUntil: "domcontentloaded",
          timeout: 45000
        });
        await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
        await page.evaluate(async () => {
          const visibleImages = Array.from(document.images).filter((image) => {
            const bounds = image.getBoundingClientRect();
            return bounds.bottom > 0 && bounds.top < window.innerHeight;
          });
          const ready = Promise.all([
            document.fonts.ready,
            ...visibleImages.map((image) => image.decode().catch(() => {}))
          ]);
          await Promise.race([ready, new Promise((resolve) => window.setTimeout(resolve, 3000))]);
        });
        await page.waitForTimeout(250);
        const screenshotBuffer = await page.screenshot({ type: "png", animations: "disabled" });
        const imageBuffer = await sharp(screenshotBuffer).webp({ quality: 82 }).toBuffer();
        await fs.promises.writeFile(path.join(SCREENSHOT_DIR, screenshot), imageBuffer);
        console.log(`Captured ${screenshot} from /${slug}/`);
      } finally {
        await page.close();
      }
    }
  } finally {
    if (browser) await browser.close();
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  }
}

captureScreenshots().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
