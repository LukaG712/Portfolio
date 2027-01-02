const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = __dirname;
const OUT = path.join(ROOT, "site");
const PORTFOLIO_OUT = path.join(OUT, "portfolio");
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

const WEBSITE_REPOS = [];

const EMBEDDED_SITE_REPOS = [];

function resolveRepositorySource({ slug, sourceDir, repo, requiresToken = false }, temporaryRoot) {
  const localSource = path.resolve(ROOT, "..", sourceDir);
  if (fs.existsSync(localSource)) return localSource;

  const source = path.join(temporaryRoot, `${slug}-source`);
  try {
    execFileSync("git", ["clone", "--depth", "1", repo, source], { stdio: "inherit", env: gitEnvironment });
  } catch (error) {
    const accessHint = requiresToken
      ? githubToken
        ? "Check that GITHUB_TOKEN has read access to the repository."
        : "Set GITHUB_TOKEN in the Vercel project environment with read access to this repository."
      : "Check that the repository URL is correct and this build can reach GitHub.";
    throw new Error(`Unable to clone ${repo}. ${accessHint}`, { cause: error });
  }
  return source;
}

async function buildEmbeddedSites(temporaryRoot) {
  for (const app of EMBEDDED_SITE_REPOS) {
    const source = resolveRepositorySource(app, temporaryRoot);
    const buildRoot = path.join(temporaryRoot, `${app.slug}-build`);
    fs.cpSync(source, buildRoot, {
      recursive: true,
      filter: (file) => !path.relative(source, file).split(path.sep).some((part) =>
        [".git", "node_modules", ".vercel", "dist", ".standalone-build", ".standalone-output"].includes(part)
        || part.startsWith(".env")
      )
    });

    const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
    const npmOptions = { cwd: buildRoot, stdio: "inherit", shell: process.platform === "win32" };
    execFileSync(npmCommand, ["ci", "--include=dev"], npmOptions);
    execFileSync(npmCommand, ["run", "build"], npmOptions);

    const appOutput = path.join(buildRoot, "dist");
    if (!fs.existsSync(path.join(appOutput, "index.html"))) {
      throw new Error(`The ${app.slug} build did not produce dist/index.html.`);
    }
    fs.cpSync(appOutput, path.join(OUT, app.slug), { recursive: true });
  }
}

async function buildLocalUiSite(temporaryRoot) {
  const uiSource = path.join(ROOT, "ui");
  if (!fs.existsSync(path.join(uiSource, "package.json"))) {
    throw new Error("Missing local ./ui package.");
  }
  const buildRoot = path.join(temporaryRoot, "ui-build");
  fs.cpSync(uiSource, buildRoot, {
    recursive: true,
    filter: (file) =>
      !path
        .relative(uiSource, file)
        .split(path.sep)
        .some((part) => ["node_modules", "dist"].includes(part) || part.startsWith(".env"))
  });

  const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
  const npmOptions = { cwd: buildRoot, stdio: "inherit", shell: process.platform === "win32" };
  execFileSync(npmCommand, ["ci", "--include=dev"], npmOptions);
  execFileSync(npmCommand, ["run", "build"], npmOptions);

  const appOutput = path.join(buildRoot, "dist");
  if (!fs.existsSync(path.join(appOutput, "index.html"))) {
    throw new Error("The ui build did not produce dist/index.html.");
  }
  fs.cpSync(appOutput, path.join(OUT, "ui"), { recursive: true });

  for (const appSlug of ["runway", "trace"]) {
    const appHtml = path.join(appOutput, appSlug, "index.html");
    if (!fs.existsSync(appHtml)) {
      throw new Error(`The ${appSlug} build did not produce dist/${appSlug}/index.html.`);
    }
    fs.mkdirSync(path.join(OUT, appSlug), { recursive: true });
    fs.copyFileSync(appHtml, path.join(OUT, appSlug, "index.html"));
  }
}

async function buildSite() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(PORTFOLIO_OUT, { recursive: true });

  for (const file of ["index.html", "styles.css", "CV_Luka_Gosseye.pdf", "CV_Luka_Gosseye_EN.pdf"]) {
    fs.copyFileSync(path.join(ROOT, "landing", file), path.join(OUT, file));
  }

  for (const file of ["index.html", "styles.css", "script.js", "theme-init.js", "Luka_Gosseye_CV.pdf"]) {
    fs.copyFileSync(path.join(ROOT, file), path.join(PORTFOLIO_OUT, file));
  }

  for (const dir of ["fonts", "images"]) {
    const srcDir = path.join(ROOT, dir);
    const destDir = path.join(PORTFOLIO_OUT, dir);
    if (fs.existsSync(srcDir)) {
      fs.cpSync(srcDir, destDir, { recursive: true });
    }
  }

  fs.cpSync(path.join(ROOT, "portfolio-kit"), path.join(PORTFOLIO_OUT, "portfolio-kit"), {
    recursive: true,
    filter: (file) => !["README.md", "package.json", "portfolio-kit.test.js"].includes(path.basename(file))
  });

  const temporaryRoot = fs.mkdtempSync(path.join(ROOT, ".site-build-"));

  try {
    await buildLocalUiSite(temporaryRoot);
    await buildEmbeddedSites(temporaryRoot);

    for (const { slug, sourceDir, repo, requiresToken } of WEBSITE_REPOS) {
      const source = resolveRepositorySource({ slug, sourceDir, repo, requiresToken }, temporaryRoot);

      fs.cpSync(source, path.join(OUT, slug), {
        recursive: true,
        filter: (file) => !path.relative(source, file).split(path.sep).some((part) => [".git", "node_modules", ".vercel"].includes(part))
      });
    }

    let esbuild = null;
    for (const candidate of [
      path.join(ROOT, "ui", "node_modules", "esbuild"),
      path.join(temporaryRoot, "ui-build", "node_modules", "esbuild")
    ]) {
      if (fs.existsSync(candidate)) {
        esbuild = require(candidate);
        break;
      }
    }

    if (esbuild) {
      const bossSrc = path.join(ROOT, "boss");
      const bossOut = path.join(OUT, "boss");
      if (fs.existsSync(path.join(bossSrc, "src", "main.js"))) {
        fs.mkdirSync(bossOut, { recursive: true });
        for (const file of ["index.html", "styles.css"]) {
          const srcFile = path.join(bossSrc, file);
          if (fs.existsSync(srcFile)) {
            fs.copyFileSync(srcFile, path.join(bossOut, file));
          }
        }
        const bossModels = path.join(bossSrc, "models");
        if (fs.existsSync(bossModels)) {
          fs.cpSync(bossModels, path.join(bossOut, "models"), { recursive: true });
        }
        esbuild.buildSync({
          entryPoints: [path.join(bossSrc, "src", "main.js")],
          bundle: true,
          minify: true,
          format: "esm",
          target: "es2020",
          outfile: path.join(bossOut, "game.js")
        });
        console.log("Bundled /boss/ Three.js bossfight");
      }

      const minifyTargets = [
        { file: path.join(PORTFOLIO_OUT, "script.js"), loader: "js" },
        { file: path.join(PORTFOLIO_OUT, "theme-init.js"), loader: "js" },
        { file: path.join(PORTFOLIO_OUT, "portfolio-kit", "webgl-effects.js"), loader: "js" },
        { file: path.join(PORTFOLIO_OUT, "styles.css"), loader: "css" },
        { file: path.join(PORTFOLIO_OUT, "portfolio-kit", "tokens.css"), loader: "css" },
        { file: path.join(OUT, "styles.css"), loader: "css" },
        { file: path.join(OUT, "boss", "styles.css"), loader: "css" }
      ];
      let savedBytes = 0;
      for (const { file, loader } of minifyTargets) {
        if (!fs.existsSync(file)) continue;
        const raw = fs.readFileSync(file, "utf8");
        const result = esbuild.transformSync(raw, { loader, minify: true, target: "es2020" });
        savedBytes += Buffer.byteLength(raw, "utf8") - Buffer.byteLength(result.code, "utf8");
        fs.writeFileSync(file, result.code, "utf8");
      }
      console.log(`Minified portfolio & landing assets (saved ${(savedBytes / 1024).toFixed(1)} kB)`);
    }
  } finally {
    try {
      fs.rmSync(temporaryRoot, { recursive: true, force: true, maxRetries: 3 });
    } catch {
      // Ignore Windows file-lock errors on temporary build dir cleanup
    }
  }

  console.log("Built portfolio and website showcases at ./site");
}

buildSite().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
