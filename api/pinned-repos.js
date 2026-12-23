const { resolvePinnedRepos } = require("../local-server.js");

module.exports = async function handler(_req, res) {
  try {
    const data = await resolvePinnedRepos();
    res.setHeader("Cache-Control", "public, max-age=300");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to load pinned repositories" });
  }
};