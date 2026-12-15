---
tags: [engineering, setup]
---
# Local Setup and Run

Back to [[00 Home]] · Goes into [[README Template]] · Deploy: [[Deployment - Render]]

## Prerequisites
- Node.js (LTS, version in `.nvmrc`)
- Docker (for local Postgres), or any Postgres you already have
- Python 3 (for the tests)

## Steps
```bash
git clone https://github.com/<you>/ajaia-docs.git
cd ajaia-docs
cp .env.example .env

# 1. Start Postgres
docker run -d --name ajaia-pg -p 5432:5432 \
  -e POSTGRES_USER=ajaia -e POSTGRES_PASSWORD=ajaia -e POSTGRES_DB=ajaia postgres:16

# 2. Install, migrate, seed
npm install
npx prisma migrate dev
npm run db:seed

# 3. Run
npm run dev          # http://localhost:3000

# 4. Tests (new terminal)
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest -v
```

## `.env.example`
```
DATABASE_URL="postgresql://ajaia:ajaia@localhost:5432/ajaia"
SESSION_SECRET="change-me-to-a-long-random-string"
DEMO_PASSWORD="demo1234"
```

## `package.json` scripts
```json
{
  "dev": "next dev",
  "build": "prisma generate && next build",
  "start": "next start -p ${PORT:-3000}",
  "db:migrate": "prisma migrate deploy",
  "db:seed": "tsx prisma/seed.ts",
  "lint": "next lint",
  "typecheck": "tsc --noEmit"
}
```

Log in with any account in [[Seed Users]].
