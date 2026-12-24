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

const WEBSITE_REPOS = [
  { slug: "pink-asphalt", sourceDir: "pink-asphalt", repo: "https://github.com/LukaG712/Pink-Asphalt.git" },
  { slug: "everything", sourceDir: "everything", repo: "https://github.com/LukaG712/Everything.git" },
  { slug: "kraftwerk", sourceDir: "kraftwerk-labs", repo: "https://github.com/LukaG712/KraftwerkLabs.git" }
];

async function buildSite() {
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
    const destDir = path.join(PORTFOLIO_OUT, dir);
    if (fs.existsSync(srcDir)) {
      fs.cpSync(srcDir, destDir, { recursive: true });
    }
  }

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

  } finally {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  }

  console.log("Built portfolio and website showcases at ./site");
}

buildSite().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
