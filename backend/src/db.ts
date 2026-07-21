import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';
import { logger } from './utils/logger';

function resolveDatabasePath(): string {
  const configuredPath = process.env.DATABASE_PATH ?? './database/fleet.db';
  // Repo root is one level up from backend/ (this file lives in backend/src).
  const repoRoot = path.resolve(__dirname, '..', '..');
  return path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(repoRoot, configuredPath);
}

const dbPath = resolveDatabasePath();
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      registrationNumber TEXT NOT NULL UNIQUE,
      vehicleType TEXT NOT NULL,
      assignedDriver TEXT,
      status TEXT NOT NULL,
      lastUpdated TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      vehicleId TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      driverName TEXT NOT NULL,
      originCity TEXT NOT NULL,
      destinationCity TEXT NOT NULL,
      distanceKm REAL,
      status TEXT NOT NULL DEFAULT 'Planned',
      scheduledAt TEXT NOT NULL,
      completedAt TEXT,
      createdAt TEXT NOT NULL
    );
  `);
  logger.info('Database schema initialized', { dbPath });
}
