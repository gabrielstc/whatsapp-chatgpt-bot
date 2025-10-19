require('dotenv').config();
const { OpenAI } = require('openai');

// Validação de API Key
if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY não foi configurada no arquivo .env');
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function askChatGPT(prompt) {
    // Validações de segurança
    if (!prompt || typeof prompt !== 'string') {
        throw new Error('Prompt inválido');
    }
    
    // Limite de tamanho para evitar custos excessivos
    if (prompt.length > 15000) {
        throw new Error('Prompt muito longo');
    }

    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 1000, // Limita resposta para controlar custos
            timeout: 30000 // Timeout de 30 segundos
        });

        return completion.choices[0].message.content.trim();
    } catch (error) {
        console.error('Erro na API OpenAI:', error.message);
        throw new Error('Falha ao gerar resposta da IA');
    }
}

module.exports = askChatGPT;
