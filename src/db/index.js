const Database = require('better-sqlite3');

function initDb(databasePath) {
  const db = new Database(databasePath);
  db.pragma('journal_mode = WAL');

  db.prepare(`
    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      input_text TEXT,
      result_text TEXT,
      error TEXT,
      progress INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `).run();

  return db;
}

module.exports = { initDb };
