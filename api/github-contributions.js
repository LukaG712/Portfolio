const { resolveGithubContributions } = require("../local-server.js");

module.exports = async function handler(_req, res) {
  try {
    const data = await resolveGithubContributions();
    res.setHeader("Cache-Control", "public, max-age=300");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to load GitHub contributions" });
  }
};