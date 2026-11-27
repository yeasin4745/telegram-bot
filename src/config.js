// Every environment variable is read and validated here, once, so the rest
// of the codebase never touches process.env directly.
require('dotenv').config();

const required = ['TOKEN', 'OWNER_USER_ID'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key} (check your .env file)`);
  }
}

const useWebhook = process.env.USE_WEBHOOK === 'true';

if (useWebhook && !process.env.WEBHOOK_SECRET) {
  throw new Error('WEBHOOK_SECRET is required when USE_WEBHOOK=true');
}

function positiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

module.exports = {
  token: process.env.TOKEN,
  ownerId: Number(process.env.OWNER_USER_ID),

  useWebhook,
  webhookSecret: process.env.WEBHOOK_SECRET || '',
  webhookPath: process.env.WEBHOOK_PATH || '/telegram-webhook',

  port: positiveInteger(process.env.PORT, 3000)
};
