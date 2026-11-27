# Personal Telegram Bot

A small, owner-only Telegram bot built with [grammY](https://grammy.dev) and [Express](https://expressjs.com). It replies to a fixed set of greetings, reports your Telegram user/chat info, and supports both **long polling** (simple, works anywhere) and **webhooks** (production-style, used on hosts like Render).

Only the Telegram account whose numeric ID matches `OWNER_USER_ID` gets replies — everyone else is silently ignored.

## Why grammY instead of `node-telegram-bot-api`

The original version of this project used `node-telegram-bot-api`, which internally depends on the long-deprecated `request` HTTP library. This rebuild uses [grammY](https://grammy.dev) instead:

- Actively maintained, built on modern `fetch`, no deprecated dependencies.
- A `Context` object (`ctx`) per update instead of raw message objects — `ctx.reply()`, `ctx.from`, `ctx.message` are consistent everywhere.
- A proper **middleware** pipeline (`bot.use(...)`), the same pattern used by Express/Koa — one access-control check instead of repeating `isOwner()` in every handler.
- Built-in, secure webhook handling (`webhookCallback`), including constant-time secret-token verification, with no hand-rolled crypto code needed.

## Project Structure

```
telegram-bot/
├── .env.example        ← copy this to .env and fill in your values
├── .gitignore
├── package.json
└── src/
    ├── config.js        ← reads and validates all environment variables
    ├── qa.js             ← greeting/Q&A patterns + the /info text formatter (pure content, no Telegram code)
    ├── bot.js             ← grammY Bot: owner-only middleware, /start, /info, message handling
    ├── server.js          ← Express app: /health endpoint always, webhook route only when enabled
    └── index.js           ← entry point: starts the HTTP server, then starts polling or webhook mode
```

**Why split into these files (separation of concerns):** `qa.js` has zero knowledge of Telegram or HTTP, so you can edit the greetings or the `/info` format without touching bot wiring. `bot.js` only knows Telegram concepts. `server.js` only knows HTTP/Express. `config.js` is the single place that reads `process.env`. This mirrors how larger backend services are structured — each module has one job, and you can test or change one without breaking the others.

## Prerequisites

- Node.js v18 or higher
- A Telegram bot token from [@BotFather](https://t.me/BotFather)
- Your numeric Telegram user ID from [@userinfobot](https://t.me/userinfobot) (not your `@username`)

## Setup

```bash
npm install
cp .env.example .env
```

Open `.env` and fill in:

```env
TOKEN=your_bot_token_here
OWNER_USER_ID=your_numeric_telegram_id
USE_WEBHOOK=false
WEBHOOK_SECRET=
PORT=3000
```

### Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `TOKEN` | Yes | — | Bot token issued by BotFather |
| `OWNER_USER_ID` | Yes | — | The only numeric Telegram ID the bot will respond to |
| `USE_WEBHOOK` | No | `false` | `false` = long polling, `true` = Express webhook |
| `WEBHOOK_SECRET` | Only if `USE_WEBHOOK=true` | — | Random secret string, verified against Telegram's `X-Telegram-Bot-Api-Secret-Token` header |
| `WEBHOOK_PATH` | No | `/telegram-webhook` | URL path the webhook route is mounted on |
| `PORT` | No | `3000` | HTTP port for the Express server (health check + webhook route) |

## Running the Bot

### Polling Mode (local machine, Termux, behind NAT)

```bash
npm start
```

No public URL needed — the bot asks Telegram for updates itself. Only one process can poll with a given bot token at a time; running it in two places simultaneously causes Telegram to reject the second one with a `409 Conflict`.

### Webhook Mode (Render, VPS, any host with a public HTTPS URL)

1. Set `USE_WEBHOOK=true` and a strong `WEBHOOK_SECRET` in your environment.
2. Start the service: `npm start`.
3. Tell Telegram where to send updates (replace the placeholders):

```bash
curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-domain.com/telegram-webhook",
    "secret_token": "<WEBHOOK_SECRET>"
  }'
```

Telegram requires the webhook URL to be HTTPS — a Render/Railway-style URL already satisfies this.

## Why `/health` matters for deployment

Hosts like Render run your service as a "Web Service" and expect it to bind to an HTTP port — if nothing listens, the deploy is killed with **"No open ports detected"**, even if your bot logic is otherwise correct. This rebuild always starts the Express server (with a `/health` route) regardless of polling or webhook mode, specifically so a polling-mode deployment doesn't fail this check. Hit `https://your-service.onrender.com/health` after deploying — `{"status":"ok", ...}` means the service is alive.

## Commands & Usage

| Input | Description |
| :--- | :--- |
| `/start` | Welcome message |
| `/info` or `info` | Your Telegram user ID, name, username, language, chat ID, and the current time in `Asia/Dhaka` |
| `hello`, `hi`, `hey`, `help`, etc. | Matches an entry in `src/qa.js` |
| Anything else | A fallback "I didn't understand that" reply |

All of the above only respond for the account matching `OWNER_USER_ID`; anyone else gets no reply at all.

## Deploying on Render

1. Push this repository to GitHub (see **Security note** below first).
2. Create a new **Web Service** on [render.com](https://render.com), pointing at the repo.
3. Build command: `npm install`. Start command: `npm start`.
4. In the Environment tab, add `TOKEN`, `OWNER_USER_ID`, and, if using webhook mode, `USE_WEBHOOK=true` and `WEBHOOK_SECRET`.
5. After the first successful deploy, run the `setWebhook` command above with your Render URL (only needed in webhook mode).
6. If you're running polling mode locally at the same time, stop it — one bot token can only have one active poller.

## Security note

- `.env` is git-ignored — never commit your real `TOKEN`, `OWNER_USER_ID`, or `WEBHOOK_SECRET`.
- Before your first `git push`, run `git status` and confirm `.env` does **not** appear in the list of files to be committed.
- The webhook secret is checked with a constant-time comparison (inside grammY) specifically to prevent timing-attack guessing of the secret.

## References

- [grammY documentation](https://grammy.dev)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Telegram Bot API: setWebhook](https://core.telegram.org/bots/api#setwebhook)
