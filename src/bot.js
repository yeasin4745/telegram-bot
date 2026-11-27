const { Bot } = require('grammy');
const config = require('./config');
const { findAnswer, getUserInfo } = require('./qa');

const bot = new Bot(config.token);

// Owner-only gate, implemented as grammY middleware.
// Middleware runs before every handler below it; if it doesn't call next(),
// nothing further in the pipeline runs for that update. So instead of
// checking "is this the owner?" inside every single handler (as the
// original version did), we check it exactly once, here.
bot.use((ctx, next) => {
  if (ctx.from?.id === config.ownerId) return next();
  // Non-owner messages are silently dropped — no reply, no log noise.
});

bot.command('start', (ctx) => {
  const name = ctx.from.first_name || 'User';
  return ctx.reply(`👋 Welcome ${name}!\n\nAsk me questions or type 'info' to see your details.`);
});

bot.command('info', (ctx) => ctx.reply(getUserInfo(ctx)));

bot.on('message:text', (ctx) => {
  const text = ctx.message.text.trim();
  if (text.startsWith('/')) return; // an unrecognized command — don't try to Q&A-match it

  if (/^info$/i.test(text)) return ctx.reply(getUserInfo(ctx));

  const answer = findAnswer(text);
  return ctx.reply(answer || "Sorry, I didn't understand that. Type 'help' or 'info'.");
});

// Central error boundary: any error thrown inside a handler above lands here
// instead of crashing the whole process.
bot.catch((error) => {
  console.error('Bot handler error:', error.message);
});

module.exports = bot;
