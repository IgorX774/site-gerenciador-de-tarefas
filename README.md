# Sistema de Gerenciamento de Tarefas

Aplicacao full-stack para gerenciamento de tarefas com cadastro, login, autenticacao por JWT e CRUD completo.

## Tecnologias

- Front-end: React + Vite
- Back-end: Node.js + Express
- Banco de dados: MongoDB + Mongoose
- Autenticacao: JWT + bcrypt

## Requisitos

- Node.js 18 ou superior
- MongoDB local ou uma URI do MongoDB Atlas

## Como rodar

1. Copie os arquivos de ambiente:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

2. Ajuste `server/.env` se necessario:

```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/task_manager
JWT_SECRET=troque-esta-chave-em-producao
CLIENT_URL=http://localhost:5173
USE_MEMORY_DB=false
```

Para testar sem instalar MongoDB, use `USE_MEMORY_DB=true` em `server/.env`. Nesse modo os dados ficam somente enquanto o servidor estiver aberto.

3. Instale as dependencias:

```bash
npm install
npm run install:all
```

4. Inicie front-end e back-end juntos:

```bash
npm run dev
```

5. Abra o navegador em:

```text
http://localhost:5173
```

## Funcionalidades

- Cadastro de usuario
- Login de usuario
- Sessao persistida no navegador
- Criacao de tarefas
- Listagem de tarefas do usuario autenticado
- Busca por titulo ou descricao
- Filtro por status
- Edicao de tarefas
- Exclusao de tarefas
- Campos de status, prioridade e prazo

## Rotas da API

### Autenticacao

- `POST /api/auth/register`
- `POST /api/auth/login`

### Tarefas

Todas as rotas abaixo exigem o header:

```text
Authorization: Bearer SEU_TOKEN
```

- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Estrutura

```text
task-manager/
  client/
    src/
      main.jsx
      styles.css
  server/
    src/
      middleware/
      models/
      routes/
      server.js
```
