/**
 * Database initialization and schema.
 */

import sqlite from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';
import os from 'os';
import logger from '@utils/logger';

const dbPath = path.join(os.homedir(), '.sentry', 'sentry.db');

import type { Database as SQLiteDatabase } from 'sqlite';

/**
 * Initialize database connection and run migrations.
 */
export async function initializeDatabase(): Promise<SQLiteDatabase> {
  const db = await sqlite.open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  // Enable foreign keys
  await db.exec('PRAGMA foreign_keys = ON');

  // Run migrations
  await db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'READY',
      created_at DATETIME NOT NULL,
      updated_at DATETIME NOT NULL,
      input_tokens INTEGER DEFAULT 0,
      output_tokens INTEGER DEFAULT 0,
      total_cost REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS session_health (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      cpu_percent REAL DEFAULT 0,
      memory_mb INTEGER DEFAULT 0,
      latency_ms INTEGER DEFAULT 0,
      token_rate REAL DEFAULT 0,
      is_healthy INTEGER DEFAULT 1,
      timestamp DATETIME NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS costs (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      input_tokens INTEGER NOT NULL,
      output_tokens INTEGER NOT NULL,
      cost_usd REAL NOT NULL,
      timestamp DATETIME NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS approvals (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      plan_text TEXT NOT NULL,
      created_at DATETIME NOT NULL,
      expires_at DATETIME NOT NULL,
      response TEXT,
      response_at DATETIME,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      session_id TEXT,
      details TEXT,
      timestamp DATETIME NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_reports (
      date TEXT PRIMARY KEY,
      total_spend REAL NOT NULL,
      projected_monthly REAL NOT NULL,
      budget_status TEXT NOT NULL,
      generated_at DATETIME NOT NULL
    );

    -- Create indexes for common queries
    CREATE INDEX IF NOT EXISTS idx_session_health_session ON session_health(session_id);
    CREATE INDEX IF NOT EXISTS idx_costs_session ON costs(session_id);
    CREATE INDEX IF NOT EXISTS idx_costs_timestamp ON costs(timestamp);
    CREATE INDEX IF NOT EXISTS idx_approvals_session ON approvals(session_id);
    CREATE INDEX IF NOT EXISTS idx_audit_log_event ON audit_log(event_type);
  `);

  logger.info('Database initialized', { path: dbPath });
  return db;
}

export default initializeDatabase;
