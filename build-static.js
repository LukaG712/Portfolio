const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = __dirname;
const OUT = path.join(ROOT, "site");
const WEBSITE_REPOS = [
  { slug: "pink-asphalt", sourceDir: "pink-asphalt", repo: "https://github.com/LukaG712/Pink-Asphalt.git" },
  { slug: "everything", sourceDir: "everything", repo: "https://github.com/LukaG712/Everything.git" },
  { slug: "kraftwerk", sourceDir: "kraftwerk-labs", repo: "https://github.com/LukaG712/KraftwerkLabs.git" }
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const file of ["index.html", "styles.css", "script.js", "Luka_Gosseye_CV.pdf"]) {
  fs.copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

for (const dir of ["fonts", "images"]) {
  const srcDir = path.join(ROOT, dir);
  const destDir = path.join(OUT, dir);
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
      execFileSync("git", ["clone", "--depth", "1", repo, source], { stdio: "inherit" });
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
