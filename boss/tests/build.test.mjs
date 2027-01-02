import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const PORTFOLIO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const MAIN_LANDING = path.resolve(PORTFOLIO_ROOT, "..", "main", "index.html");
const MIRROR_LANDING = path.join(PORTFOLIO_ROOT, "landing", "index.html");
const VERCEL_JSON = path.join(PORTFOLIO_ROOT, "vercel.json");
const LOCAL_SERVER = path.join(PORTFOLIO_ROOT, "local-server.js");
const SITE_BOSS = path.join(PORTFOLIO_ROOT, "site", "boss");

test("landing pages both include boss link in bottom bar", () => {
  for (const file of [MAIN_LANDING, MIRROR_LANDING]) {
    const html = fs.readFileSync(file, "utf8");
    const footerMatch = html.match(/<footer[^>]*class="social-links"[^>]*>([\s\S]*?)<\/footer>/i);
    assert.ok(footerMatch, `Expected footer.social-links in ${file}`);
    assert.match(footerMatch[1], /<a\s+href="\/boss\/"[^>]*>boss<\/a>/i, `Expected boss link in ${file}`);
  }
});

test("vercel.json configures /boss redirect and model caching", () => {
  const config = JSON.parse(fs.readFileSync(VERCEL_JSON, "utf8"));
  const hasRedirect = config.redirects.some((r) => r.source === "/boss" && r.destination === "/boss/");
  assert.ok(hasRedirect, "Expected /boss -> /boss/ redirect in vercel.json");
  const hasModelCache = config.headers.some((h) => h.source === "/boss/models/:path*");
  assert.ok(hasModelCache, "Expected /boss/models/:path* cache header in vercel.json");
});

test("local-server.js supports .glb MIME type and /boss redirect", () => {
  const src = fs.readFileSync(LOCAL_SERVER, "utf8");
  assert.match(src, /"\.glb"\s*:\s*"model\/gltf-binary"/, "Expected .glb MIME mapping");
  assert.match(src, /"\/boss"/, "Expected /boss redirect in local-server.js");
});

test("static build outputs self-hosted /boss/ bundle with zero external scripts", () => {
  for (const file of ["index.html", "styles.css", "game.js"]) {
    const fullPath = path.join(SITE_BOSS, file);
    assert.ok(fs.existsSync(fullPath), `Expected built file ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 0, `Expected non-empty file ${fullPath}`);
  }
  const html = fs.readFileSync(path.join(SITE_BOSS, "index.html"), "utf8");
  assert.match(html, /<script[^>]*src="\.\/game\.js"/i, "Expected local ./game.js script tag");
  assert.doesNotMatch(html, /<script[^>]*src="https?:\/\//i, "CSP forbids external scripts");
});
