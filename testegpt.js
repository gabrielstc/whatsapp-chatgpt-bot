const askChatGPT = require('./chatgpt');

(async () => {
  try {
    const resposta = await askChatGPT("Diga 'Olá, mundo!' em espanhol");
    console.log("✅ Resposta do GPT:", resposta);
  } catch (err) {
    console.error("❌ Erro ao testar integração com o GPT:", err);
  }
})();