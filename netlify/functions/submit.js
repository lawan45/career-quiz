// Netlify Function: POST /api/submit (see the redirect in netlify.toml)
const { score, validAnswers } = require("../../content");
const { sendResult } = require("../../mailer");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const lastByEmail = new Map(); // best effort: resets when the function instance restarts

const reply = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body)
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, { error: "Method not allowed" });
  if ((event.body || "").length > 10 * 1024) return reply(413, { error: "Request too large." });

  let data;
  try { data = JSON.parse(event.body || "{}"); } catch { return reply(400, { error: "Invalid request." }); }

  const { name, email, consent, answers, website } = data || {};
  if (website) return reply(200, { ok: true }); // honeypot: bots fill this hidden field

  const cleanName = typeof name === "string" ? name.trim().slice(0, 80) : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase().slice(0, 254) : "";
  if (!cleanName) return reply(400, { error: "Please enter your name." });
  if (!EMAIL_RE.test(cleanEmail)) return reply(400, { error: "Please enter a valid email address." });
  if (consent !== true) return reply(400, { error: "Please tick the box to receive your result by email." });
  if (!validAnswers(answers)) return reply(400, { error: "Please answer all 15 questions." });

  const last = lastByEmail.get(cleanEmail);
  if (last && Date.now() - last < 10 * 60 * 1000)
    return reply(429, { error: "We already emailed this address a few minutes ago. Please check your inbox." });

  const result = score(answers);
  try {
    await sendResult(cleanEmail, cleanName, result);
  } catch (err) {
    console.error("Email failed:", err.message);
    return reply(502, { error: "We couldn’t send the email. Please check the address and try again." });
  }
  lastByEmail.set(cleanEmail, Date.now());
  return reply(200, { ok: true, scores: result.scores, order: result.order });
};
