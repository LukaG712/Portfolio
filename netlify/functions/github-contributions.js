const { resolveGithubContributions } = require("../../server.js");

exports.handler = async () => {
  try {
    const data = await resolveGithubContributions();
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300"
      },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ error: err.message || "Failed to load GitHub contributions" })
    };
  }
};
