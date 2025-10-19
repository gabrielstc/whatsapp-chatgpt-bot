const askChatGPT = require('../services/chatgpt');

module.exports = async (msg, client) => {
    const parts = msg.body.trim().split(' ');
    const limit = parseInt(parts[1], 10) || 50;

    if (isNaN(limit) || limit < 1 || limit > 500) {
        await msg.reply('⚠️ Por favor, informe um número válido entre 1 e 500. Ex: /resumir 50');
        return;
    }

    try {
        console.log(`⏳ Resumindo as últimas ${limit} mensagens do grupo...`);
        
        // Aguardar um pouco para garantir que a página está carregada
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const chat = await msg.getChat();
        
        // Verificar se o chat está válido
        if (!chat) {
            throw new Error('Não foi possível obter o chat');
        }
        
        // Buscar mensagens com tratamento de erro
        let messages;
        try {
            messages = await chat.fetchMessages({ limit });
        } catch (fetchError) {
            console.error('Erro ao buscar mensagens:', fetchError);
            // Tentar novamente com um limite menor
            messages = await chat.fetchMessages({ limit: Math.min(limit, 20) });
        }

        // Verificar se mensagens foram obtidas
        if (!messages || messages.length === 0) {
            await msg.reply('⚠️ Não foi possível obter mensagens do chat.');
            return;
        }

        const textMessages = messages
            .filter(m => {
                // Verificar se a mensagem e suas propriedades existem
                return m && 
                       m.body && 
                       typeof m.body === 'string' && 
                       !m.body.startsWith('/') &&
                       m.body.trim().length > 0;
            })
            .map(m => {
                // Tratamento mais seguro para obter o nome do usuário
                let userName = 'Usuário';
                try {
                    if (m._data && (m._data.notifyName || m._data.pushName)) {
                        userName = m._data.notifyName || m._data.pushName;
                    } else if (m.author) {
                        userName = m.author.split('@')[0];
                    }
                } catch (e) {
                    console.warn('Erro ao obter nome do usuário:', e);
                }
                return `${userName}: ${m.body}`;
            })
            .reverse()
            .join('\n');

        // Verificar se há mensagens para resumir
        if (!textMessages.trim()) {
            await msg.reply('⚠️ Não foram encontradas mensagens válidas para resumir.');
            return;
        }


        // Sanitizar mensagens para evitar injection e limitar tamanho
        const sanitizedMessages = textMessages
            .replace(/[<>]/g, '') // Remove caracteres HTML
            .substring(0, 8000); // Limita a 8KB para evitar custos excessivos

        const prompt = `
Tu é um assistente xucro, gaudério e mateador que entende dos causos e das lidas do povo campeiro. Abaixo estão mensagens de um grupo de WhatsApp.

Te peço que faças um resumo com jeito bem gaúcho, usando expressões típicas do Rio Grande do Sul, como "tchê", "bah", "capaz", "vivente", "cusco", "bagual", "fandango", "deu no couro", entre outras.

Tua missão é contar os principais assuntos que o pessoal comentou, decisões que tomaram, ou qualquer coisa que tenha rendido conversa. Mas escreve tudo no teu estilo campeiro, como se tivesse proseando no galpão, tomando um mate e ouvindo uma gaita de fundo.

Mensagens:
${sanitizedMessages}
`;

        const resumo = await askChatGPT(prompt).catch(err => {
            console.error('Erro ao chamar ChatGPT:', err);
            throw new Error('Erro ao gerar resumo');
        });
        
        console.log('✅ Resumo gerado com sucesso!', resumo);
        
        // Enviar resposta com tratamento de erro
        try {
            await msg.reply(`📝 Resumo das últimas mensagens:\n\n${resumo}`);
        } catch (replyError) {
            console.error('Erro ao enviar resposta:', replyError);
            // Tentar enviar uma mensagem mais simples
            await msg.reply('📝 Resumo gerado, mas houve problema ao enviar a resposta completa.');
        }
        
    } catch (err) {
        console.error('Erro ao gerar resumo:', err);
        
        // Verificar se ainda é possível responder
        try {
            await msg.reply('⚠️ Ocorreu um erro ao tentar gerar o resumo. Tente novamente em alguns instantes.');
        } catch (replyError) {
            console.error('Erro ao enviar mensagem de erro:', replyError);
        }
    }
};