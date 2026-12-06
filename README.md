# Digital Skills Quiz on Netlify

- `public/index.html`: the quiz page
- `netlify/functions/submit.js`: scores the answers and emails the result (replaces `server.js`)
- `content.js`, `mailer.js`: result text and email builder
- `netlify.toml`: tells Netlify where everything is and routes `/api/submit` to the function

## Deploy
1. Upload this folder to a GitHub repository (do not upload `node_modules` or a real `.env`), or run `netlify deploy --prod` with the Netlify CLI.
2. In Netlify choose Add new site > Import an existing project, pick the repository and deploy. No build command is needed.
3. Open Site configuration > Environment variables and add the values from `.env.example`. Start with `MAIL_DRY_RUN=true`, then set it to `false` with your real SMTP details.
4. Trigger a new deploy so the variables take effect, then take the quiz and check your inbox.

## Differences from the Express version
- Netlify does not run an always-on Node server, so `server.js` is now one serverless function.
- Results are no longer saved to a file (Netlify has no permanent disk). Set `OWNER_EMAIL` to get a copy of every result by email.
- The 10-per-hour rate limit is gone; the honeypot, consent box, validation and the 10-minute one-email-per-address check remain.
