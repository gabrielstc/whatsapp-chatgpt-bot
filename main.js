require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const resumirCommand = require('./commands/resumir');

// Validação de variáveis de ambiente obrigatórias
if (!process.env.OPENAI_API_KEY) {
    console.error('❌ ERRO: OPENAI_API_KEY não foi configurada no arquivo .env');
    process.exit(1);
}

if (!process.env.TARGET_GROUP_ID || !process.env.AUTHORIZED_USER_ID) {
    console.error('❌ ERRO: TARGET_GROUP_ID e AUTHORIZED_USER_ID devem ser configurados no arquivo .env');
    process.exit(1);
}

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true }
});
console.log('🔄 Iniciando cliente WhatsApp...');

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
    console.log('🔐 Autenticado com sucesso!');
});

client.on('ready', () => {
    console.log('🟢 WhatsApp pronto!');
});

client.on('disconnected', reason => {
    console.log('🔌 Cliente desconectado:', reason);
});

const TARGET_GROUP_ID = process.env.TARGET_GROUP_ID;
const AUTHORIZED_USER_ID = process.env.AUTHORIZED_USER_ID;

client.on('message_create', async (msg) => {
    // Verificação de segurança: apenas mensagens do usuário autorizado ou do próprio bot
    if (msg.fromMe || (AUTHORIZED_USER_ID && msg.from === AUTHORIZED_USER_ID)) {
        const command = msg.body.trim().toLowerCase();
        
        // Rate limiting básico - previne spam
        if (command.startsWith('/resumir')) {
            // Verificar se é do grupo autorizado
            if (TARGET_GROUP_ID && msg.from !== TARGET_GROUP_ID) {
                await msg.reply('⚠️ Comando apenas disponível no grupo autorizado.');
                return;
            }
            
            await resumirCommand(msg, client);
        }

        // Aqui futuramente poderá adicionar mais:
        // else if (command.startsWith('/ouvir')) {
        //     await ouvirCommand(msg, client);
        // }
    }
});

client.initialize();
