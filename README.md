# WhatsApp ChatGPT Bot

Bot inteligente para WhatsApp que integra funcionalidades de resumo de conversas usando ChatGPT e monitoramento de sistema solar com estilo gaúcho.

## 🔧 Configuração

### Pré-requisitos
- Node.js (versão 14 ou superior)
- Conta OpenAI com API Key
- Número de WhatsApp para o bot

### Instalação

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd whatsapp-chatgpt-bot
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

4. Edite o arquivo `.env` com suas credenciais:
```env
# OPENAI Configuration
OPENAI_API_KEY=sua_chave_api_openai_aqui

# WhatsApp Configuration  
TARGET_GROUP_ID=id_do_grupo_whatsapp@g.us
AUTHORIZED_USER_ID=seu_numero_whatsapp@c.us

# Server Configuration
PORT=3000
```

### Como obter as credenciais

#### OpenAI API Key
1. Acesse [OpenAI Platform](https://platform.openai.com/)
2. Faça login ou crie uma conta
3. Vá para API Keys
4. Crie uma nova chave secreta
5. Copie e cole no arquivo `.env`

#### WhatsApp IDs
1. Execute o bot uma vez para gerar o QR Code
2. Use as ferramentas de desenvolvedor do WhatsApp Web para encontrar os IDs
3. Formato do grupo: `numeroDoGrupo@g.us`
4. Formato do usuário: `seuNumero@c.us`

## 🚀 Uso

### Iniciar o bot:
```bash
npm start
# ou
node main.js
```

### Comandos disponíveis:
- `/resumir [número]` - Resume as últimas mensagens do grupo (padrão: 50)

## ⚠️ Segurança

### IMPORTANTE - Antes de fazer commit:

1. **NUNCA commite o arquivo `.env`** - Ele contém suas credenciais
2. **Verifique se o `.gitignore` está funcionando**
3. **Use apenas o arquivo `.env.example` como referência**

### Arquivos que devem ser ignorados pelo Git:
- `.env` (contém credenciais reais)
- `.wwebjs_auth/` (dados de autenticação do WhatsApp)
- `node_modules/` (dependências)

### Verificação de segurança:
```bash
# Verifique se não há credenciais no histórico
git log --oneline -p | grep -i "sk-proj\|api"

# Verifique arquivos que serão commitados
git status
```

## 📁 Estrutura do Projeto

```
├── main.js              # Arquivo principal do bot
├── index.js             # Servidor proxy reverso
├── chatgpt.js           # Integração ChatGPT (legado)
├── services/
│   └── chatgpt.js       # Serviço ChatGPT
├── commands/
│   └── resumir.js       # Comando de resumo
├── .env.example         # Exemplo de configuração
├── .gitignore          # Arquivos ignorados pelo Git
└── package.json        # Dependências do projeto
```

## 🔒 Boas Práticas de Segurança

1. **Rotacione suas API Keys regularmente**
2. **Use contas dedicadas para bots**
3. **Monitore o uso da API**
4. **Mantenha as dependências atualizadas**
5. **Não exponha logs com informações sensíveis**

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. **Certifique-se de não incluir credenciais**
4. Faça commit das mudanças
5. Abra um Pull Request

## 📄 Licença

ISC License - veja o arquivo package.json para detalhes.

---

⚠️ **LEMBRETE DE SEGURANÇA**: Este projeto lida com APIs pagas e dados pessoais. Sempre mantenha suas credenciais seguras e nunca as inclua no controle de versão.