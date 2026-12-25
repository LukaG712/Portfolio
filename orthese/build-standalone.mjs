import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const buildDirectory = resolve(root, ".standalone-build");
const stagingDirectory = resolve(root, ".standalone-output");
const outputDirectory = resolve(root, "dist");

execFileSync("npm", ["run", "build:assets"], {
  cwd: root,
  env: { ...process.env, GOSSEYE_STANDALONE: "1" },
  stdio: "inherit"
});

if (!existsSync(buildDirectory)) {
  throw new Error("The standalone asset build did not produce its output directory.");
}

rmSync(stagingDirectory, { recursive: true, force: true });
mkdirSync(stagingDirectory, { recursive: true });

for (const entry of ["index.html", "styles.css", "site-header.js", "account", "auth", "libraries", "assets"]) {
  const source = resolve(root, entry);
  if (!existsSync(source)) throw new Error(`Missing standalone site file: ${entry}`);
  cpSync(source, resolve(stagingDirectory, entry), { recursive: true });
}

for (const entry of readdirSync(buildDirectory)) {
  cpSync(resolve(buildDirectory, entry), resolve(stagingDirectory, entry), { recursive: true });
}

rmSync(outputDirectory, { recursive: true, force: true });
renameSync(stagingDirectory, outputDirectory);
rmSync(buildDirectory, { recursive: true, force: true });