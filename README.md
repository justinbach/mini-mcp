# mini-mcp

A minimal Node.js service using Express, BullMQ (Redis) and SQLite for job processing.

## Endpoints

- POST /submit
  - Body: { "text": "your text" }
  - Returns: { jobId }

- GET /status/:id
  - Returns job status and result.

## Quickstart (Docker Dev)

Prerequisites: Docker Desktop running.

1. Start the stack (app + Redis):
   - `docker compose up --build`
   - App listens on http://localhost:3001 (mapped to container port 3000)
2. Submit a job:
   - `curl -s -X POST http://localhost:3001/submit -H "Content-Type: application/json" -d '{"text":"hello world"}'`
   - Response: `{ "jobId": "<id>" }`
3. Check status:
   - `curl http://localhost:3001/status/<id>`
4. Logs:
   - `docker compose logs -f app`
5. Stop stack:
   - `docker compose down`

Notes:
- SQLite DB persists in the named volume `mini_mcp_data` at `/data/mini-mcp.db` in the container.
- Code changes hot-reload via nodemon.

## Local Setup (without Docker)

1. Copy env: `cp .env.example .env`
2. Install deps: `npm install`
3. Ensure Redis is running (e.g., Homebrew: `brew install redis && brew services start redis`)
4. Start server:
   - Dev: `npm run dev` (nodemon)
   - Prod: `npm run start`
5. Use the same endpoints on http://localhost:3000

## Configuration

Environment variables (defaults shown):
- `PORT=3000`
- `REDIS_URL=redis://127.0.0.1:6379` (Docker compose sets `redis://redis:6379`)
- `DATABASE_PATH=./mini-mcp.db` (Docker compose uses `/data/mini-mcp.db`)
- `QUEUE_NAME=text-jobs`
