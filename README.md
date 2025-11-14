# mini-mcp

A minimal Node.js service using Express, BullMQ (Redis) and SQLite for job processing.

## Endpoints

- POST /submit
  - Body: { "text": "your text" }
  - Returns: { jobId }

- GET /status/:id
  - Returns job status and result.

## Setup

1. Copy .env.example to .env and adjust as needed.
2. Install deps: `npm install`
3. Start server: `npm run start`

Requires a running Redis instance.
