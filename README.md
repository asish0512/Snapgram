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

## Tests
```bash
npm run db:up          # the tests need Postgres and Redis
npm test               # everything
npm run test:api       # API tests (server/test)
npm run test:e2e       # browser tests (e2e), needs Google Chrome installed
```
Tests use their own database (`snapgram_test`), ports and photo folder, set in
`server/.env.test`, so they never touch your data and can run alongside `npm run dev`.
GitHub runs them on every push and pull request.

## Layout
```
client/                React + Vite + Tailwind
  src/api/             axios instance and API calls
  src/pages/           route-level pages
  src/components/      reusable UI
  src/context/         React context (auth, etc.)
e2e/                   browser tests (Playwright)
server/                Express API
  prisma/              database schema and migrations
  src/config/          validated env config
  src/lib/             shared clients (Prisma, Redis)
  src/middleware/      error handling, auth
  src/modules/<name>/  one folder per feature: routes, controller, service
  test/                API tests
```
Modules talk to each other only through their service functions, never by reaching
into another module's database tables, so any module can later become its own service.
When a module only needs to react to another (e.g. notifications), it subscribes to
events through `server/src/lib/events.js`.
