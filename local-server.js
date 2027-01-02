const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3005;
const ROOT = path.resolve(__dirname);
const GITHUB_USER = "LukaG712";
const DEFAULT_PINNED = ["Neo", "Trinity", "CortexMD", "Mimic"];
const PINNED_CACHE_TTL = 5 * 60 * 1000;
const CONTRIB_CACHE_TTL = 10 * 60 * 1000;

let pinnedCache = { ts: 0, data: null };
let contribCache = { ts: 0, data: null };

const ALLOWED_UPSTREAM_HOSTS = new Set([
  "github.com",
  "api.github.com",
  "github-contributions-api.jogruber.de"
]);
const MAX_FETCH_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;

function fetchText(url, headers = {}, redirects = 0) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      reject(new Error("Invalid upstream URL"));
      return;
    }

    if (parsed.protocol !== "https:" || !ALLOWED_UPSTREAM_HOSTS.has(parsed.hostname.toLowerCase())) {
      reject(new Error(`Blocked upstream host: ${parsed.hostname}`));
      return;
    }

    const req = https.get(
      url,
      {
        headers: {
          "User-Agent": "LukaGosseye-Portfolio/1.0",
          Accept: "*/*",
          ...headers
        },
        timeout: 6000
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          if (redirects >= MAX_REDIRECTS) {
            reject(new Error("Too many upstream redirects"));
            return;
          }
          const nextUrl = new URL(res.headers.location, url).toString();
          fetchText(nextUrl, headers, redirects + 1).then(resolve, reject);
          return;
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }
        let body = "";
        let totalBytes = 0;
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          totalBytes += Buffer.byteLength(chunk, "utf8");
          if (totalBytes > MAX_FETCH_BYTES) {
            req.destroy(new Error("Upstream response exceeded size limit"));
            return;
          }
          body += chunk;
        });
        res.on("end", () => resolve(body));
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error(`Timeout fetching ${url}`));
    });
    req.on("error", reject);
  });
}

function parsePinnedRepoNames(html) {
  const names = [];
  const itemRegex = /class="[^"]*pinned-item-list-item[^"]*"[\s\S]*?<a[^>]*href="\/[^/"']+\/([^/"'#?]+)"/gi;
  let match;
  while ((match = itemRegex.exec(html)) !== null && names.length < 6) {
    const repoName = decodeURIComponent(match[1]).trim();
    if (repoName && !names.includes(repoName)) {
      names.push(repoName);
    }
  }
  return names;
}

async function resolvePinnedRepos() {
  if (pinnedCache.data && Date.now() - pinnedCache.ts < PINNED_CACHE_TTL) {
    return pinnedCache.data;
  }

  let pinnedNames = [...DEFAULT_PINNED];
  try {
    const profileHtml = await fetchText(`https://github.com/${GITHUB_USER}`);
    const parsed = parsePinnedRepoNames(profileHtml);
    if (parsed.length) {
      pinnedNames = parsed.slice(0, 6);
    }
  } catch {
    // Fallback to known pinned order
  }

  let allRepos = [];
  try {
    const apiJson = await fetchText(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100`,
      { Accept: "application/vnd.github+json" }
    );
    const parsed = JSON.parse(apiJson);
    if (Array.isArray(parsed)) allRepos = parsed;
  } catch {
    allRepos = [];
  }

  const byLower = new Map(allRepos.map((r) => [String(r.name || "").toLowerCase(), r]));
  const result = pinnedNames
    .map((name) => {
      const hit = byLower.get(name.toLowerCase());
      if (hit) return hit;
      return {
        name,
        description: null,
        language: null,
        html_url: `https://github.com/${GITHUB_USER}/${name}`,
        homepage: null,
        topics: []
      };
    })
    .slice(0, 6);

  pinnedCache = { ts: Date.now(), data: result };
  return result;
}

function summarizeContributionDays(days, declaredTotal = null, source = "github") {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let computedTotal = 0;
  let activeDays = 0;
  let maxStreak = 0;
  let running = 0;

  for (const d of sorted) {
    const cnt = Number.isFinite(d.count) ? d.count : 0;
    computedTotal += cnt;
    if (d.level > 0 || cnt > 0) {
      activeDays += 1;
      running += 1;
      if (running > maxStreak) maxStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].level > 0 || sorted[i].count > 0) {
      currentStreak += 1;
    } else if (i < sorted.length - 1) {
      break;
    }
  }

  return {
    username: GITHUB_USER,
    source,
    total: Number.isFinite(declaredTotal) && declaredTotal > 0 ? declaredTotal : computedTotal,
    activeDays,
    maxStreak,
    currentStreak,
    days: sorted
  };
}

function parseGithubContributionsHtml(html) {
  const tooltipCounts = new Map();
  const tipRegex = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let tipMatch;
  while ((tipMatch = tipRegex.exec(html)) !== null) {
    const id = tipMatch[1];
    const txt = tipMatch[2].replace(/<[^>]+>/g, " ").trim();
    const numMatch = txt.match(/(\d[\d,]*)\s+contribution/i);
    tooltipCounts.set(id, numMatch ? Number(numMatch[1].replace(/,/g, "")) : 0);
  }

  const days = [];
  const tdRegex = /<td\b[^>]*\bclass="[^"]*ContributionCalendar-day[^"]*"[^>]*>/gi;
  let tdMatch;
  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tag = tdMatch[0];
    const dateMatch = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/);
    if (!dateMatch) continue;
    const levelMatch = tag.match(/\bdata-level="([0-4])"/);
    const idMatch = tag.match(/\bid="([^"]+)"/);
    const level = levelMatch ? Number(levelMatch[1]) : 0;
    const countFromTip = idMatch && tooltipCounts.has(idMatch[1]) ? tooltipCounts.get(idMatch[1]) : null;
    const fallbackLevelCount = [0, 1, 3, 6, 10][level] || 0;
    days.push({
      date: dateMatch[1],
      level,
      count: countFromTip !== null ? countFromTip : fallbackLevelCount
    });
  }

  const totalMatch =
    html.match(/id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/i) ||
    html.match(/([\d,]+)\s+contributions?\s+in\s+(?:the\s+)?last\s+year/i);
  let declaredTotal = null;
  if (totalMatch) {
    const digits = totalMatch[1].replace(/<[^>]+>/g, "").match(/([\d,]+)/);
    if (digits) declaredTotal = Number(digits[1].replace(/,/g, ""));
  }

  if (!days.length) return null;
  return summarizeContributionDays(days, declaredTotal, "github-html");
}

function buildFallbackContributions() {
  const days = [];
  const today = new Date();
  const totalDays = 53 * 7;
  const start = new Date(today.getTime() - (totalDays - 1) * 86400000);
  let total = 0;

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const seed = Math.sin((i + 17) * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    const wave = 0.5 + 0.5 * Math.sin(i * 0.14);
    const count = r > 0.62 - wave * 0.22 ? Math.floor(r * 7) : 0;
    const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    total += count;
    days.push({ date: iso, level, count });
  }
  return summarizeContributionDays(days, total, "offline-fallback");
}

async function resolveGithubContributions() {
  if (contribCache.data && Date.now() - contribCache.ts < CONTRIB_CACHE_TTL) {
    return contribCache.data;
  }

  try {
    const html = await fetchText(`https://github.com/users/${GITHUB_USER}/contributions`, {
      "X-Requested-With": "XMLHttpRequest"
    });
    const parsed = parseGithubContributionsHtml(html);
    if (parsed && parsed.days.length >= 200) {
      contribCache = { ts: Date.now(), data: parsed };
      return parsed;
    }
  } catch {
    // Try secondary public JSON API below
  }

  try {
    const jsonText = await fetchText(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`);
    const payload = JSON.parse(jsonText);
    if (Array.isArray(payload?.contributions) && payload.contributions.length) {
      const parsed = summarizeContributionDays(
        payload.contributions.map((c) => ({
          date: c.date,
          level: Number(c.level) || 0,
          count: Number(c.count) || 0
        })),
        Number(payload?.total?.lastYear) || null,
        "jogruber-api"
      );
      contribCache = { ts: Date.now(), data: parsed };
      return parsed;
    }
  } catch {
    // Fall back to deterministic structure when offline
  }

  const fallback = buildFallbackContributions();
  contribCache = { ts: Date.now(), data: fallback };
  return fallback;
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  let pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname.startsWith("/portfolio/api/")) {
    pathname = pathname.replace(/^\/portfolio/, "");
  }

  if (pathname === "/api/pinned-repos") {
    try {
      const repos = await resolvePinnedRepos();
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300"
      });
      res.end(JSON.stringify(repos));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: err.message || "Failed to load pinned repositories" }));
    }
    return;
  }

  if (pathname === "/api/github-contributions") {
    try {
      const payload = await resolveGithubContributions();
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=600"
      });
      res.end(JSON.stringify(payload));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: err.message || "Failed to load GitHub contributions" }));
    }
    return;
  }

  if (pathname === "/orthese" || pathname.startsWith("/orthese/")) {
    const canonicalPath = pathname.replace(/^\/orthese(?=\/|$)/, "/gosseye");
    res.writeHead(302, { Location: `${canonicalPath}${reqUrl.search}` });
    res.end();
    return;
  }

  if (["/portfolio", "/gosseye", "/theorie", "/boss"].includes(pathname)) {
    res.writeHead(302, { Location: `${pathname}/${reqUrl.search}` });
    res.end();
    return;
  }

  let staticRoot = path.join(ROOT, "site");
  if (!fs.existsSync(path.join(staticRoot, "index.html"))) {
    if (["/", "/index.html"].includes(pathname) || pathname === "/styles.css" || pathname.startsWith("/CV_Luka_Gosseye")) {
      staticRoot = path.join(ROOT, "landing");
      if (pathname === "/") pathname = "/index.html";
    } else if (pathname === "/portfolio" || pathname.startsWith("/portfolio/")) {
      pathname = pathname.replace(/^\/portfolio(?=\/|$)/, "") || "/index.html";
      staticRoot = ROOT;
    } else if (pathname === "/gosseye/" || pathname.startsWith("/gosseye/")) {
      pathname = pathname.replace(/^\/gosseye(?=\/|$)/, "") || "/index.html";
      staticRoot = path.resolve(ROOT, "..", "gosseye");
    } else {
      staticRoot = ROOT;
    }
  }

  if (pathname === "/" || pathname === "") {
    pathname = "/index.html";
  } else if (pathname.endsWith("/")) {
    pathname += "index.html";
  }

  const resolvedPath = path.resolve(staticRoot, pathname.replace(/^\/+/, ""));
  if (resolvedPath !== staticRoot && !resolvedPath.startsWith(staticRoot + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache"
    });
    fs.createReadStream(resolvedPath).pipe(res);
  });
});

if (require.main === module) {
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Luka Gosseye Portfolio running at http://localhost:${PORT}`);
  });
}

module.exports = {
  resolvePinnedRepos,
  resolveGithubContributions
};
