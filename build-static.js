const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");
const { execFileSync } = require("child_process");
const lambdaChromium = require("@sparticuz/chromium").default;
const { chromium: playwrightChromium } = require("playwright-core");
const sharp = require("sharp");

const ROOT = __dirname;
const OUT = path.join(ROOT, "site");
const PORTFOLIO_OUT = path.join(OUT, "portfolio");
const ORTHESE_BUILD = path.join(ROOT, ".orthese-build");
const githubToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const gitEnvironment = {
  ...process.env,
  GIT_TERMINAL_PROMPT: "0"
};

if (githubToken) {
  gitEnvironment.GIT_CONFIG_COUNT = "1";
  gitEnvironment.GIT_CONFIG_KEY_0 = "http.https://github.com/.extraheader";
  gitEnvironment.GIT_CONFIG_VALUE_0 = `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${githubToken}`).toString("base64")}`;
}

const WEBSITE_REPOS = [
  { slug: "pink-asphalt", sourceDir: "pink-asphalt", repo: "https://github.com/LukaG712/Pink-Asphalt.git", screenshot: "pink-asphalt.webp" },
  { slug: "everything", sourceDir: "everything", repo: "https://github.com/LukaG712/Everything.git", screenshot: "everything.webp" },
  { slug: "kraftwerk", sourceDir: "kraftwerk-labs", repo: "https://github.com/LukaG712/KraftwerkLabs.git", screenshot: "kraftwerk-labs.webp" }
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

async function captureWebsiteScreenshots() {
  const screenshotVersions = new Map();
  const server = http.createServer(async (request, response) => {
    let filePath;
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
      filePath = path.resolve(OUT, `.${pathname}`);
      if (filePath !== OUT && !filePath.startsWith(`${OUT}${path.sep}`)) {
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

    lambdaChromium.setGraphicsMode = false;
    browser = await playwrightChromium.launch({
      args: lambdaChromium.args,
      executablePath: await lambdaChromium.executablePath(),
      headless: true
    });

    const port = server.address().port;
    const screenshotDir = path.join(PORTFOLIO_OUT, "images", "websites");
    await fs.promises.mkdir(screenshotDir, { recursive: true });
    for (const { slug, screenshot } of WEBSITE_REPOS) {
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
        const imageBuffer = await sharp(screenshotBuffer)
          .webp({ quality: 82 })
          .toBuffer();
        await fs.promises.writeFile(path.join(screenshotDir, screenshot), imageBuffer);
        screenshotVersions.set(screenshot, crypto.createHash("sha256").update(imageBuffer).digest("hex").slice(0, 12));
        console.log(`Generated ${screenshot} from the latest ${slug} build`);
      } finally {
        await page.close();
      }
    }

    const indexPath = path.join(PORTFOLIO_OUT, "index.html");
    let indexHtml = await fs.promises.readFile(indexPath, "utf8");
    for (const { screenshot } of WEBSITE_REPOS) {
      const source = `src="./images/websites/${screenshot}"`;
      if (!indexHtml.includes(source)) throw new Error(`Missing preview image reference for ${screenshot}`);
      const versionedSource = `src="./images/websites/${screenshot}?v=${screenshotVersions.get(screenshot)}"`;
      indexHtml = indexHtml.replace(source, versionedSource);
    }
    await fs.promises.writeFile(indexPath, indexHtml);
  } finally {
    if (browser) await browser.close();
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  }
}

async function buildSite() {
  if (!fs.existsSync(ORTHESE_BUILD)) throw new Error("Missing Gosseye site build. Run npm run build:gosseye first.");

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(PORTFOLIO_OUT, { recursive: true });

  for (const file of ["index.html", "styles.css", "CV_Luka_Gosseye.pdf", "CV_Luka_Gosseye_EN.pdf"]) {
    fs.copyFileSync(path.join(ROOT, "landing", file), path.join(OUT, file));
  }

  for (const file of ["index.html", "styles.css", "script.js", "Luka_Gosseye_CV.pdf"]) {
    fs.copyFileSync(path.join(ROOT, file), path.join(PORTFOLIO_OUT, file));
  }

  for (const dir of ["fonts", "images", "orthese"]) {
    const srcDir = path.join(ROOT, dir);
    const destDir = dir === "orthese"
      ? path.join(OUT, "gosseye")
      : path.join(PORTFOLIO_OUT, dir);
    if (fs.existsSync(srcDir)) {
      fs.cpSync(srcDir, destDir, {
        recursive: true,
        filter: (source) => {
          if (dir !== "orthese") return true;
          const relative = path.relative(srcDir, source);
          const excluded = [
            "src",
            "link-preview-demo",
            "vite.config.mjs",
            "tsconfig.json",
            "package.json",
            "package-lock.json",
            "build-standalone.mjs",
            "dist",
            "node_modules",
            ".standalone-build"
          ];
          return !excluded.some((item) => relative === item || relative.startsWith(`${item}${path.sep}`));
        }
      });
    }
  }

  fs.cpSync(ORTHESE_BUILD, path.join(OUT, "gosseye"), { recursive: true });

  const temporaryRoot = fs.mkdtempSync(path.join(ROOT, ".site-build-"));

  try {
    for (const { slug, sourceDir, repo } of WEBSITE_REPOS) {
      const localSource = path.resolve(ROOT, "..", sourceDir);
      let source = localSource;

      if (!fs.existsSync(source)) {
        source = path.join(temporaryRoot, slug);
        try {
          execFileSync("git", ["clone", "--depth", "1", repo, source], { stdio: "inherit", env: gitEnvironment });
        } catch (error) {
          const accessHint = githubToken
            ? "Check that GITHUB_TOKEN has read access to the repository."
            : "Set GITHUB_TOKEN in the Vercel project environment with read access to this repository.";
          throw new Error(`Unable to clone ${repo}. ${accessHint}`, { cause: error });
        }
      }

      fs.cpSync(source, path.join(OUT, slug), {
        recursive: true,
        filter: (file) => !path.relative(source, file).split(path.sep).some((part) => [".git", "node_modules", ".vercel"].includes(part))
      });
    }

    await captureWebsiteScreenshots();
  } finally {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  }

  console.log("Built portfolio and website showcases at ./site");
}

buildSite().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
