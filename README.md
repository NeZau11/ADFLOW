# AdFlow - Multi-Platform Ad Manager

Sistema automatizado de gestão e publicação de anúncios em múltiplas plataformas (OLX, CustoJusto, Facebook Marketplace) com integração de IA para otimização de conteúdo.

## 🚀 Tecnologias

### Backend
- **NestJS** - Framework Node.js enterprise-grade
- **TypeScript** - Type safety
- **PostgreSQL** - Base de dados relacional
- **Prisma** - ORM moderno
- **Redis** - Cache e filas de trabalho
- **Bull** - Sistema de filas
- **JWT** - Autenticação

### Frontend
- **Next.js 14** - Framework React com App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/ui** - Componentes UI
- **React Query** - State management e cache
- **Zustand** - Estado global

### DevOps
- **Docker** - Containerização
- **Docker Compose** - Orquestração local
- **GitHub Actions** - CI/CD
- **Nginx** - Reverse proxy

## 📋 Pré-requisitos

- Node.js 20+
- Docker & Docker Compose
- Git

## 🛠️ Setup Inicial

### 1. Clonar o repositório

```bash
git clone <seu-repo>
cd adflow
```

### 2. Configurar variáveis de ambiente

**Backend:**
```bash
cd backend
cp .env.example .env
# Editar .env com as tuas configurações
```

**Frontend:**
```bash
cd frontend
cp .env.local.example .env.local
# Editar .env.local com as tuas configurações
```

### 3. Iniciar com Docker Compose

```bash
# Na raiz do projeto
docker-compose up -d
```

Isso irá iniciar:
- PostgreSQL (porta 5432)
- Redis (porta 6379)
- Backend (porta 3001)
- Frontend (porta 3000)

### 4. Executar migrações do Prisma

```bash
cd backend
npm run prisma:migrate
```

### 5. Acessar a aplicação

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Docs (Swagger): http://localhost:3001/api/docs

## 🔧 Desenvolvimento Local (sem Docker)

### Backend

```bash
cd backend

# Instalar dependências
npm install

# Iniciar PostgreSQL e Redis localmente (ou via Docker)
docker-compose up postgres redis -d

# Gerar Prisma Client
npx prisma generate

# Executar migrações
npx prisma migrate dev

# Iniciar servidor de desenvolvimento
npm run start:dev
```

### Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

## 📦 Scripts Disponíveis

### Backend

```bash
npm run start:dev      # Desenvolvimento com hot-reload
npm run start:prod     # Produção
npm run build          # Build
npm run test           # Testes unitários
npm run test:e2e       # Testes E2E
npm run lint           # Lint
npm run prisma:migrate # Criar migração
npm run prisma:studio  # Prisma Studio (GUI)
```

### Frontend

```bash
npm run dev            # Desenvolvimento
npm run build          # Build para produção
npm run start          # Iniciar build de produção
npm run lint           # Lint
```

## 🗂️ Estrutura do Projeto

```
adflow/
├── backend/           # API NestJS
├── frontend/          # App Next.js
├── infrastructure/    # Configs DevOps
├── .github/          # GitHub Actions
└── docker-compose.yml
```

## 🔐 Autenticação

O sistema usa JWT para autenticação. Para registar:

```bash
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "senha123",
  "name": "Nome"
}
```

## 🚧 Roadmap

- [x] Setup inicial do projeto
- [x] Autenticação JWT
- [x] CRUD de anúncios
- [ ] Integração com OLX API
- [ ] Sistema de filas para publicação
- [ ] Integração de IA (OpenAI/Claude)
- [ ] Upload e processamento de imagens
- [ ] Integração CustoJusto
- [ ] Integração Facebook Marketplace
- [ ] Dashboard com analytics
- [ ] Testes unitários e E2E
- [ ] Deploy em produção

## 📝 Licença

MIT

## 👤 Autor

[Teu Nome]