// Pure content and formatting helpers. Nothing in this file knows about
// Telegram, grammY, or HTTP — that keeps it easy to extend (add more
// greetings, change the info format) without touching bot wiring logic.

const qaDatabase = new Map([
  [/^(hello|hi|hey)$/i, 'Hello there! 👋 How are you doing?'],
  [/^good (morning|night|evening)$/i, 'Good day to you too! 🌸'],
  [/^(your name|who are you)$/i, 'I am a friendly Telegram bot 🤖'],
  [/^how are you$/i, "I'm just code, but I feel awesome when you talk to me 😎"],
  [/^(thank(s| you))$/i, "You're most welcome! 🙏"],
  [/^(bye|goodbye)$/i, 'Goodbye! Take care 👋'],
  [/^what (is|are) your features\??$/i, 'I can answer your questions and show your user info!'],
  [/^help$/i, "Just ask me anything or type 'info' to see your details!"]
]);

function findAnswer(text) {
  for (const [pattern, response] of qaDatabase) {
    if (pattern.test(text)) return response;
  }
  return null;
}

function getUserInfo(ctx) {
  const user = ctx.from;
  const chat = ctx.chat;
  const currentDate = new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'full',
    timeStyle: 'long'
  });

  return `📊 User Information:

🆔 User ID: ${user.id}
👤 Name: ${user.first_name || 'N/A'} ${user.last_name || ''}
🔖 Username: @${user.username || 'No username'}
🌐 Language: ${user.language_code || 'Unknown'}
💬 Chat ID: ${chat.id}
📅 Current Date: ${currentDate}
🤖 Is Bot: ${user.is_bot ? 'Yes' : 'No'}`;
}

module.exports = { findAnswer, getUserInfo };
