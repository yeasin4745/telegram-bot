const config = require('./config');
const bot = require('./bot');
const app = require('./server');

async function main() {
  app.listen(config.port, () => {
    console.log(`HTTP server listening on port ${config.port} (${config.useWebhook ? 'webhook' : 'polling'} mode)`);
  });

  if (config.useWebhook) {
    await bot.init(); // fetch bot info once up front, so the first webhook request isn't slow
    console.log('Bot initialized in webhook mode. Register the webhook URL with Telegram (see README "Webhook Mode").');
  } else {
    console.log('Bot running in long polling mode...');
    await bot.start(); // this call blocks for as long as the bot runs
  }
}

main().catch((error) => {
  console.error('Fatal startup error:', error.message);
  process.exit(1);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!config.useWebhook) bot.stop();
    process.exit(0);
  });
}
