const {
  applyApiSecurityHeaders,
  checkRateLimit,
  checkSameOrigin,
  checkJsonBodySize,
  stripHeaderInjection
} = require("../lib/api-security.js");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return typeof body === "object" ? body : {};
}

module.exports = async function handler(req, res) {
  applyApiSecurityHeaders(res);
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!checkSameOrigin(req, res)) return;
  if (!checkJsonBodySize(req, res, 16384)) return;
  if (!checkRateLimit(req, res, { bucket: "contact", limit: 5, windowMs: 10 * 60 * 1000 })) return;

  const payload = parseBody(req.body);

  // Silent honeypot for bots
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return res.status(200).json({ ok: true });
  }

  const name = stripHeaderInjection(payload.name);
  const email = stripHeaderInjection(payload.email);
  const subject = stripHeaderInjection(payload.subject);
  const message = typeof payload.message === "string" ? payload.message.replace(/\0/g, "").trim() : "";

  if (!name || name.length > 120) {
    return res.status(400).json({ error: "Please enter a valid name (1-120 characters)." });
  }
  if (!email || email.length > 200 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (subject.length > 120) {
    return res.status(400).json({ error: "Subject must be 120 characters or fewer." });
  }
  if (!message || message.length > 2000) {
    return res.status(400).json({ error: "Please enter a message (1-2000 characters)." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Email service not configured yet." });
  }

  const fromAddress =
    process.env.CONTACT_FROM_EMAIL || "Luka Gosseye <contact@gosseye.dev>";
  const toAddress = process.env.CONTACT_TO_EMAIL || "gosseyeluka@gmail.com";
  const finalSubject = `[gosseye.dev] ${subject || "Portfolio message"}`;
  const textBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    subject ? `Subject: ${subject}` : null,
    "",
    message
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toAddress],
        reply_to: email,
        subject: finalSubject,
        text: textBody
      })
    });

    const data = await resendRes.json().catch(() => ({}));
    if (!resendRes.ok) {
      return res.status(502).json({
        error: "Unable to send email right now. Please try again later."
      });
    }

    return res.status(200).json({ ok: true, id: data?.id || null });
  } catch {
    return res.status(502).json({ error: "Network error contacting email provider." });
  }
};
