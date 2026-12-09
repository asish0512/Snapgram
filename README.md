# Snapgram

A photo-sharing app built as a **modular monolith**: React client, Express API, PostgreSQL, Redis.

## Requirements
- Node 20.19+ (`nvm use` reads `.nvmrc`)
- Docker Desktop (runs Postgres and Redis)

## Run locally
```bash
nvm use
npm run db:up          # start Postgres (port 5433) and Redis (port 6379)
cp server/.env.example server/.env   # first time only; set JWT_SECRET
npm install && npm install --prefix server && npm install --prefix client
npm run dev            # API on :4000, client on :5173
```
Check the backend at http://localhost:5173/api/health

## Layout
```
client/                React + Vite + Tailwind
  src/api/             axios instance and API calls
  src/pages/           route-level pages
  src/components/      reusable UI
  src/context/         React context (auth, etc.)
server/                Express API
  prisma/              database schema and migrations
  src/config/          validated env config
  src/lib/             shared clients (Prisma, Redis)
  src/middleware/      error handling, auth
  src/modules/<name>/  one folder per feature: routes, controller, service
```
Modules talk to each other only through their service functions, never by reaching
into another module's database tables, so any module can later become its own service.
When a module only needs to react to another (e.g. notifications), it subscribes to
events through `server/src/lib/events.js`.
