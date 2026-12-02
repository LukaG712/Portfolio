const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const OUT = path.join(ROOT, "site");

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

console.log("Built static Netlify publish directory at ./site");
