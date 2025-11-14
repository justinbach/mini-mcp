const express = require('express');
const dotenv = require('dotenv');
const { initDb } = require('./db');
const { createQueue, createWorker, getJob, addJob } = require('./queue');
const { validateSubmitPayload } = require('./Validator');

dotenv.config();

const PORT = process.env.PORT || 3000;

async function main() {
  const app = express();
  app.use(express.json());

  const db = initDb(process.env.DATABASE_PATH || './mini-mcp.db');
  const queueName = process.env.QUEUE_NAME || 'text-jobs';
  const { queue, queueEvents } = createQueue({
    queueName,
    connectionString: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
    db,
  });

  createWorker({
    queueName,
    connectionString: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
    db,
  });

  app.post('/submit', async (req, res) => {
    try {
      const { error, value } = validateSubmitPayload(req.body);
      if (error) return res.status(400).json({ error: error.message });

      const job = await addJob(queue, { text: value.text });

      // Persist initial job state
      db.prepare(
        'INSERT OR REPLACE INTO jobs (id, status, input_text, progress, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(job.id, 'queued', value.text, 0, Date.now(), Date.now());

      res.json({ jobId: job.id });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/status/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const row = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
      if (!row) return res.status(404).json({ error: 'Not found' });

      res.json({
        id: row.id,
        status: row.status,
        progress: row.progress,
        input: row.input_text,
        result: row.result_text,
        error: row.error,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.listen(PORT, () => {
    console.log(`[server] Listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
