const { Queue, Worker, QueueEvents, JobsOptions } = require('bullmq');
const IORedis = require('ioredis');
const { simulateLlmCall } = require('../Worker/processor');

function createQueue({ queueName, connectionString, db }) {
  const connection = new IORedis(connectionString, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
  const queue = new Queue(queueName, { connection });
  const queueEvents = new QueueEvents(queueName, { connection });

  queueEvents.on('failed', ({ jobId, failedReason }) => {
    try {
      db.prepare(
        'UPDATE jobs SET status = ?, error = ?, updated_at = ? WHERE id = ?'
      ).run('failed', failedReason, Date.now(), jobId);
    } catch {}
  });

  queueEvents.on('completed', ({ jobId }) => {
    try {
      db.prepare(
        'UPDATE jobs SET status = ?, progress = ?, updated_at = ? WHERE id = ?'
      ).run('completed', 100, Date.now(), jobId);
    } catch {}
  });

  return { queue, queueEvents };
}

async function addJob(queue, data) {
  const opts = /** @type {JobsOptions} */ ({ removeOnComplete: 100, removeOnFail: 100 });
  return queue.add('text', data, opts);
}

function createWorker({ queueName, connectionString, db }) {
  const connection = new IORedis(connectionString, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
  const worker = new Worker(
    queueName,
    async (job) => {
      const { text } = job.data;

      // Update to active
      db.prepare(
        'UPDATE jobs SET status = ?, updated_at = ? WHERE id = ?'
      ).run('active', Date.now(), job.id);

      // progress 25
      job.updateProgress(25);
      db.prepare('UPDATE jobs SET progress = ?, updated_at = ? WHERE id = ?')
        .run(25, Date.now(), job.id);

      const result = await simulateLlmCall(text);

      // progress 90 prior to completion
      job.updateProgress(90);
      db.prepare('UPDATE jobs SET progress = ?, updated_at = ? WHERE id = ?')
        .run(90, Date.now(), job.id);

      // persist result
      db.prepare(
        'UPDATE jobs SET result_text = ?, updated_at = ? WHERE id = ?'
      ).run(result, Date.now(), job.id);

      return { result };
    },
    { connection }
  );

  worker.on('failed', (job, err) => {
    try {
      db.prepare(
        'UPDATE jobs SET status = ?, error = ?, updated_at = ? WHERE id = ?'
      ).run('failed', err.message, Date.now(), job.id);
    } catch {}
  });

  return worker;
}

async function getJob(queue, id) {
  return queue.getJob(id);
}

module.exports = { createQueue, createWorker, addJob, getJob };
