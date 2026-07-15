# Crypto AI Analyst Engine 🚀📊

Um sistema inteligente e distribuído que analisa o mercado de criptomoedas em tempo real. A plataforma orquestra agentes de Inteligência Artificial para processar dados de mercado ao vivo, determinando o sentimento, as tendências e recomendando estratégias de trade precisas de forma automatizada.

Este projeto foi construído utilizando as melhores práticas de mercado, como **Domain-Driven Design (DDD)**, orquestração de microsserviços via **AWS SQS** e armazenamento NoSQL em **DynamoDB**, tudo executado localmente através de contêineres Docker e emulado via LocalStack.

---

## 🛠 Tech Stack e Arquitetura

O ecossistema é dividido em 4 camadas principais:

### 1. Frontend (Interface do Usuário)

- **Next.js (App Router)** & **React 19**
- **TailwindCSS** para estilização visual clean, inspirada em plataformas fintech.
- **Recharts** para gráficos limpos que mostram o preço histórico do ativo (baseado em dados reais simulados pela variação do mercado).
- **Integração Real-Time (Polling)**: Ouve as atualizações e expande os relatórios da IA dinamicamente assim que a análise é finalizada.

### 2. Backend Core (API & Banco de Dados)

- **NestJS & TypeScript**: Framework robusto para o Backend.
- **Domain-Driven Design (DDD)**: Camadas de Domínio, Aplicação e Infraestrutura estritamente separadas, garantindo que a regra de negócio esteja isolada de fatores externos.
- **AWS SDK**: Para comunicação com os serviços AWS.

### 3. AI Worker (Motor de Decisão)

- **Python 3**: Processo backend dedicado e assíncrono.
- **LangGraph & LangChain**: Orquestração de Agentes IA (Data Fetcher -> Market Analyst).
- **Integração LLM**: Suporte multimodelo (OpenAI, Anthropic Claude, Google Gemini).
- O worker faz Long Polling na fila SQS, coleta os dados da **CoinMarketCap API**, processa os "insights" e persiste a análise final de volta no banco de dados.

### 4. Infraestrutura & Cloud (Emulada)

- **Docker & Docker Compose**
- **LocalStack**: Emula a nuvem da AWS localmente, fornecendo instâncias totalmente funcionais do **Amazon SQS** (mensageria) e **Amazon DynamoDB** (persistência).

---

## ⚙️ Como Funciona o Fluxo de Dados?

1. O usuário acessa o painel e solicita uma nova análise (ex: `BTC/USD`).
2. O Frontend faz um POST para a API NestJS.
3. O NestJS cria o registro no DynamoDB com status `PENDING` e publica um evento de análise na fila SQS.
4. O `AI Worker` (Python) consome a mensagem da fila.
5. O primeiro nó do grafo da IA faz uma requisição HTTP à CoinMarketCap, pegando os dados absolutos atuais (Preço, Variação, Volume e Market Cap).
6. O segundo nó envia os dados ao LLM (Claude/Gemini/GPT) configurado, pedindo análise de sentimento e sugestão de estratégia técnica (alvo de gain, stop loss).
7. O worker salva a resposta detalhada e a pontuação de risco no DynamoDB, finalizando com o status `COMPLETED`.
8. O frontend detecta a mudança e mostra o relatório final para o usuário sem necessidade de _refresh_ na página.

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos

- **Docker** e **Docker Compose**
- **Node.js** (v18+)
- **Python** (3.10+)
- Uma chave da **CoinMarketCap Pro API** (gratuitamente obtida no site deles)
- Uma chave de algum provedor de LLM (ex: `OPENAI_API_KEY`)

### Passo a Passo (Via Docker Compose)

A forma mais recomendada e profissional de subir o projeto é via **Docker Compose**, que orquestra toda a infraestrutura, backend, worker de IA e frontend automaticamente.

**1. Crie o arquivo `.env` na raiz do projeto:**
Na raiz do repositório, crie um arquivo chamado `.env` e adicione as chaves necessárias (não comite este arquivo!):

```env
CMC_API_KEY=sua_chave_coinmarketcap_aqui
GEMINI_API_KEY=sua_chave_gemini_aqui
```

**2. Rode o comando mágico:**
Ainda na raiz do projeto, execute:

```bash
docker compose up --build
```

O Docker fará o build de todas as imagens e subirá:
- **LocalStack** (Porta `4566`)
- **Backend API** (Porta `3000`)
- **AI Worker Python** (Rodando em background)
- **Frontend** (Porta `3001` para não conflitar com a API)

**3. Acesse a plataforma!**
Abra o navegador em `http://localhost:3001` e comece a gerar suas análises!

*(Se preferir rodar os serviços separadamente para fins de desenvolvimento, você pode entrar em cada pasta, instalar as dependências e rodar os comandos de dev: `npm run start:dev`, `npm run dev`, `python main.py` e subir apenas o localstack com o docker).*

---

## 💡 Destaques do Projeto (Para Recrutadores)

- **Clean Architecture & DDD:** O Backend não depende do banco de dados para definir a modelagem.
- **Micro-orquestração Assíncrona:** Desacoplamento perfeito entre quem "pede a análise" e quem "pensa sobre a análise" via SQS, o que previne timeouts de HTTP em inferências demoradas de IA.
- **Agentes IA Orientados a Grafos:** Uso moderno de `LangGraph` para gerenciar estado e memória do pipeline LLM, fugindo do tradicional prompt engessado.
- **Serverless/Cloud Emulation:** Ambiente desenvolvido pensando em nuvem "Cloud-Native", porém sem custo, usando LocalStack para emulação real dos recursos AWS.
