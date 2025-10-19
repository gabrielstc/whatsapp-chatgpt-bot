const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

// Configuração do proxy reverso
const proxyConfig = {
  target: 'https://www.decaloja.com.br', // Domínio principal da loja
  changeOrigin: true, // Necessário para garantir que o host de origem seja alterado para o target
  onProxyReq: (proxyReq, req, res) => {
    // Modifica a URL da solicitação para garantir que o caminho correto seja solicitado
    proxyReq.path = '/institucional/politica-de-entrega';
  },
  pathRewrite: (path, req) => {
    // Garante que todas as solicitações ao '/' sejam redirecionadas para o caminho correto
    return '';
  },
};

// Aplicando o middleware de proxy reverso
app.use('/', createProxyMiddleware(proxyConfig));

// Iniciando o servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor proxy reverso rodando na porta ${PORT}`);
});