const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const askChatGPT = require('./chatgpt'); // Função para usar o ChatGPT

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true }
});

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
    console.log('🔐 Autenticado com sucesso!');
});

client.on('auth_failure', msg => {
    console.error('❌ Falha na autenticação:', msg);
});

client.on('ready', () => {
    console.log('🟢 WhatsApp pronto!');
});

client.on('disconnected', reason => {
    console.log('🔌 Cliente desconectado:', reason);
});

// ✅ Lógica principal de comando enviada por VOCÊ no grupo
client.on('message_create', async msg => {
    const isFromMe = msg.fromMe;
    const command = msg.body.trim().toLowerCase();

    if (isFromMe && command.startsWith('/resumir')) {
        const parts = command.split(' ');
        const limit = parseInt(parts[1], 10);

        if (isNaN(limit) || limit < 1 || limit > 500) {
            await msg.reply('⚠️ Por favor, informe um número válido entre 1 e 500. Ex: /resumir 50');
            return;
        }

        console.log(`⏳ Resumindo as últimas ${limit} mensagens do grupo...`);

        try {
            const chat = await msg.getChat();
            const messages = await chat.fetchMessages({ limit });

            const textMessages = messages
                .filter(m => m.body && !m.body.startsWith('/'))
                .map(m => `${m._data.notifyName || m._data.pushName || 'Usuário'}: ${m.body}`)
                .reverse()
                .join('\n');

            const prompt = `
Você é um assistente xucro e gaudério de resumos. Abaixo estão mensagens de um grupo de WhatsApp.
Gere um resumo de dos principais assuntos discutidos, conclusões ou decisões, se houver:

Mensagens:
${textMessages}
            `;

            const resumo = await askChatGPT(prompt);
            await msg.reply(`📝 Resumo das últimas mensagens:\n\n${resumo}`);
        } catch (err) {
            console.error('Erro ao gerar resumo:', err);
            await msg.reply('⚠️ Ocorreu um erro ao tentar resumir as mensagens.');
        }
    }
});

client.initialize();

module.exports = client;
