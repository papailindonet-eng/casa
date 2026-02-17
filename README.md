# Casa Sportsbook (React + Node.js + PostgreSQL)

Plataforma de apostas esportivas com arquitetura modular (controllers, routes, services, models), autenticação JWT + bcrypt, carteira, apostas com odds dinâmicas, administração e atualizações em tempo real via Socket.io.

## Arquitetura

- **Frontend**: React + Vite (tema escuro minimalista e responsivo).
- **Backend**: Node.js + Express + Socket.io + PostgreSQL.
- **Banco**: tabelas `users`, `wallet`, `events`, `odds`, `bets`, `transactions`, `operation_logs`.

## Funcionalidades implementadas

- Cadastro/login com validação de e-mail e senha.
- JWT para autenticação e autorização por papel (`user` / `admin`).
- Hash de senha com `bcrypt`.
- Saldo inicial fictício configurável (`INITIAL_BALANCE`).
- Mercado 1x2 (`home`, `draw`, `away`) com odds dinâmicas.
- Cálculo de ganho potencial e proteção antifraude (saldo nunca negativo).
- Débito de saldo ao apostar e crédito automático no encerramento do evento vencedor.
- Histórico de apostas ativas e encerradas.
- Painel admin com:
  - criação de eventos
  - atualização de odds
  - encerramento e liquidação manual de eventos
  - estatísticas (usuários, apostas, volume e lucro simulado da casa)
- Notificações/atualizações em tempo real de saldo, odds e status de aposta.
- Logs de operação em `operation_logs`.

## Instalação local

### 1) Pré-requisitos

- Node.js 18+
- PostgreSQL 14+

### 2) Configurar backend

```bash
cd backend
cp .env.example .env
# Edite DATABASE_URL e JWT_SECRET
npm install
npm run db:init
npm run dev
```

### 3) Configurar frontend

```bash
cd frontend
npm install
npm run dev
```

### 3.1) Execução automática no Windows (.bat)

Na raiz do projeto existe o arquivo `start-casa.bat`.

Basta dar duplo clique nele no Windows para:
- criar `backend/.env` automaticamente (se não existir),
- instalar dependências de backend/frontend quando necessário,
- rodar `db:init` no backend,
- subir backend e frontend em janelas separadas,
- abrir o navegador em `http://localhost:5173`.

### 4) Acessar

- Frontend: http://localhost:5173
- Backend: http://localhost:4000

## Endpoints principais

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Apostas
- `GET /api/events`
- `GET /api/wallet`
- `GET /api/bets`
- `POST /api/bets`

### Admin
- `GET /api/admin/stats`
- `POST /api/admin/events`
- `PATCH /api/admin/odds`
- `POST /api/admin/settle`

## Observações de segurança

- Regras críticas validadas no backend.
- Operações financeiras com transação SQL e lock pessimista (`FOR UPDATE`).
- Antifraude básico impedindo saldo negativo.
- Recomenda-se adicionar:
  - refresh token + revogação
  - rate limiting
  - auditoria externa
  - monitoramento e filas para alta escala
