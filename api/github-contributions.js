const { resolveGithubContributions } = require("../local-server.js");
const { applyApiSecurityHeaders, checkRateLimit } = require("../lib/api-security.js");

module.exports = async function handler(req, res) {
  applyApiSecurityHeaders(res);

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!checkRateLimit(req, res, { bucket: "github", limit: 60, windowMs: 60 * 1000 })) return;

  try {
    const data = await resolveGithubContributions();
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=3600");
    return res.status(200).json(data);
  } catch {
    return res.status(500).json({ error: "Failed to load GitHub contributions" });
  }
};
