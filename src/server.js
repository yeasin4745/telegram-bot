const express = require('express');
const { webhookCallback } = require('grammy');
const config = require('./config');
const bot = require('./bot');

const app = express();
app.use(express.json());

// This endpoint always exists, in both polling and webhook mode.
// Hosts like Render/Railway require a bound HTTP port to consider a Web
// Service "alive" — a bot that only does long polling (no HTTP server)
// gets killed with "No open ports detected". This is the fix for that.
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'telegram-bot', mode: config.useWebhook ? 'webhook' : 'polling' });
});

if (config.useWebhook) {
  // grammY verifies the X-Telegram-Bot-Api-Secret-Token header internally
  // (constant-time comparison) when secretToken is passed here — no need
  // to hand-roll crypto.timingSafeEqual checks ourselves.
  app.use(config.webhookPath, webhookCallback(bot, 'express', { secretToken: config.webhookSecret }));
}

module.exports = app;
