require('dotenv').config();
const { Configuration, OpenAIApi } = require("openai"); // certifique-se de ter isso instalado
const configuration = new Configuration({
    apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

client.on('message', async msg => {
    const groupId = process.env.TARGET_GROUP_ID;

    if (msg.from === groupId && msg.body.toLowerCase() === '/resumir') {
        try {
            console.log('🔍 Comando /resumir recebido! Buscando mensagens...');
            
            const chat = await msg.getChat();
            const messages = await chat.fetchMessages({ limit: 50 });

            const content = messages
                .filter(m => m.body) // remove mensagens sem texto
                .map(m => `${m._data.notifyName || m.author || m.from}: ${m.body}`)
                .join('\n');

            const prompt = `Resuma de forma breve e clara a conversa abaixo:\n\n${content}`;

            const completion = await openai.createChatCompletion({
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: prompt }],
            });

            const resumo = completion.data.choices[0].message.content;

            await msg.reply(`📄 Resumo das últimas mensagens:\n\n${resumo}`);
        } catch (error) {
            console.error('Erro ao gerar resumo:', error);
            await msg.reply("⚠️ Ocorreu um erro ao tentar gerar o resumo.");
        }
    }
});