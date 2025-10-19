require('dotenv').config();
const axios = require('axios');

const formatDate = (date) => {
    return date.toISOString().split('T')[0];
};

// Função para obter a URL dinâmica
const getApiUrl = () => {
    const today = new Date();
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(today.getDate() - 2); // Últimos 3 dias (hoje + 2 dias anteriores)

    const start = formatDate(threeDaysAgo);
    const end = formatDate(today);

    return `https://app.solarz.com.br/shareable/generation/period?usinaId=150623&start=${start}&end=${end}&uniteMonths=false`;
};
// Função para calcular porcentagem
const calculatePercentage = (quantidade, prognostico) => (quantidade / prognostico) * 100;

// Função principal para consumir a API e verificar os dados
const checkGenerationPerformance = async () => {
    console.log("Iniciando verificação de desempenho de geração...");
    try {
        // Chamada à API
        const API_URL = getApiUrl();
        const response = await axios.get(API_URL);
        const data = response.data;


        if (!data.dados || data.dados.length === 0) {
            console.log('Nenhum dado disponível.');
            const newMessage = 'Nenhum dado disponível.';
            await sendMessage(newMessage);
            return;
        }

        // Obter a data atual no formato esperado (AAAA-MM-DD)
        // get 3 days ago
         const today = new Date(new Date().getTime() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        //const today = new Date().toISOString().split('T')[0];

        // Verificar os dados do dia atual
        const todayData = data.dados.find((item) => item.data === today);

        if (!todayData) {
            console.log(`Nenhum dado encontrado para a data atual: ${today}`);
            const newMessage = `Nenhum dado encontrado para a data atual: ${today}`;
            await sendMessage(newMessage);
            return;
        }

        // Calcular a porcentagem
        const { quantidade, prognostico } = todayData;
        const percentage = calculatePercentage(quantidade, prognostico);


        console.log(`Data: ${today}`);
        console.log(`Quantidade gerada: ${quantidade}`);
        console.log(`Prognóstico: ${prognostico}`);
        console.log(`Porcentagem: ${percentage.toFixed(2)}%`);

        // Condicional para disparar mensagem
        if (percentage < 70) {
            console.log('⚠️ Atenção: A porcentagem está abaixo de 70%. Disparando mensagem...');
            
            // Enviar mensagem
            const newMessage = `⚠️⚠️⚠️ A quantidade gerada no dia ${today} foi de ${quantidade} e o prognóstico foi de ${prognostico}. A porcentagem está abaixo de 70%.`;
            await sendMessage(newMessage);

            console.log('Atenção: A porcentagem está abaixo de 70%. Disparando mensagem...');
        } else {
            console.log('Desempenho adequado. Nenhuma ação necessária.');
            const newMessage = `Desempenho adequado. Nenhuma ação necessária. 
            Para o dia ${today}, a quantidade gerada foi de ${quantidade} e o prognóstico foi de ${prognostico}. 
            A porcentagem foi de ${percentage.toFixed(2)}%.`;
            await sendMessage(newMessage);
        }
    } catch (error) {
        console.error('Erro ao consumir a API:', error.message);
    }
};

const sendMessage = async (newMessage) => {
    const chatId = process.env.AUTHORIZED_USER_ID; // Número de telefone no formato internacional

    try {
        const isRegistered = await client.isRegisteredUser(chatId);
        if (!isRegistered) {
            console.log('❌ Número não registrado no WhatsApp.');
            return;
        }

        await client.sendMessage(chatId, newMessage);
        console.log('✅ Mensagem enviada com sucesso!');
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error.message);
    }
};

const client = require('./whatsappClient');

client.on('ready', () => {
    checkGenerationPerformance();
});