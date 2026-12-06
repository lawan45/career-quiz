const nodemailer = require("nodemailer");
const { CATS, COMBO, KEYS } = require("./content");

const dryRun = process.env.MAIL_DRY_RUN === "true";
const transport = dryRun
  ? nodemailer.createTransport({ jsonTransport: true })
  : nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function buildEmail(name, r) {
  const [a, b] = r.top.map(k => CATS[k]);
  const pct = k => Math.round(r.scores[KEYS.indexOf(k)] / 15 * 100);
  const jobs = a.jobs.concat(b.jobs.slice(0, 2));
  const first = esc(name.split(" ")[0]);
  const bar = k => `<tr><td style="padding:4px 10px 4px 0;font-size:14px">${CATS[k].name}</td><td style="width:100%"><div style="background:#E6E2F8;border-radius:6px;height:10px"><div style="background:${CATS[k].color};width:${pct(k)}%;height:10px;border-radius:6px"></div></div></td><td style="padding-left:10px;font-size:14px;color:#5E5A7A">${pct(k)}%</td></tr>`;
  const block = (c, label) => `<div style="border-left:6px solid ${c.color};padding:2px 0 2px 14px;margin:18px 0 6px"><div style="font-size:24px;font-weight:700;color:${c.color}">${c.name}</div><div style="font-size:13px;color:#5E5A7A">${label}</div></div><p style="margin:0 0 8px;color:#444">${c.summary}</p>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#1E1B3A;line-height:1.5">
<h1 style="font-size:26px;margin:0 0 6px">Your digital skills result, ${first}</h1>
<p style="color:#5E5A7A;margin:0 0 6px">Thanks for taking the quiz. Your two strongest skill areas are below.</p>
${block(a, "Strongest match")}${block(b, "Second match")}
${r.close ? '<p style="color:#444">Your top two are very close, so explore both before you choose.</p>' : ""}
<h3 style="margin:24px 0 6px">All five areas</h3><table style="width:100%;border-collapse:collapse">${r.order.map(i => bar(KEYS[i])).join("")}</table>
<h3 style="margin:24px 0 6px">Together</h3><p style="margin:0;color:#444">${COMBO[r.pair]}</p>
<h3 style="margin:24px 0 6px">Careers to explore</h3><ul style="margin:0;padding-left:20px;color:#444">${jobs.map(j => `<li>${j}</li>`).join("")}</ul>
<h3 style="margin:24px 0 6px">Try this week</h3><p style="margin:0;color:#444">${a.step}</p>
<p style="margin-top:28px;font-size:12px;color:#8A86A6">You received this because you asked for your quiz result. We do not send any other emails.</p></div>`;
  const text = [`Your digital skills result, ${name.split(" ")[0]}`, "", `Strongest match: ${a.name} - ${a.summary}`, `Second match: ${b.name} - ${b.summary}`, "",
    ...r.order.map(i => `${CATS[KEYS[i]].name}: ${pct(KEYS[i])}%`), "", `Together: ${COMBO[r.pair]}`, "", "Careers to explore:", ...jobs.map(j => `- ${j}`), "", `Try this week: ${a.step}`].join("\n");
  return { html, text };
}

async function sendResult(to, name, result) {
  const { html, text } = buildEmail(name, result);
  const info = await transport.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    bcc: process.env.OWNER_EMAIL || undefined,
    subject: `Your digital skills result: ${CATS[result.top[0]].name} and ${CATS[result.top[1]].name}`,
    text, html
  });
  if (dryRun) console.log("[dry run] email to", to, "\n" + text + "\n");
  return info;
}

module.exports = { sendResult, buildEmail };
