import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'app.db'));
db.pragma('journal_mode = WAL');

const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      city_name TEXT NOT NULL,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      country TEXT,
      region TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS preferences (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      unit TEXT DEFAULT 'celsius',
      theme TEXT DEFAULT 'auto',
      default_city TEXT
    );
  `);

  const row = db.prepare('SELECT COUNT(*) as count FROM preferences WHERE id = 1').get();
  if (row.count === 0) {
    db.prepare('INSERT INTO preferences (id, unit, theme, default_city) VALUES (1, "celsius", "auto", NULL)').run();
  }
};

initDb();

export const getAllFavorites = () => {
  return db.prepare('SELECT * FROM favorites ORDER BY created_at DESC').all();
};

export const getFavoriteById = (id) => {
  return db.prepare('SELECT * FROM favorites WHERE id = ?').get(id);
};

export const addFavorite = (city_name, lat, lon, country, region) => {
  const stmt = db.prepare('INSERT INTO favorites (city_name, lat, lon, country, region) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(city_name, lat, lon, country || null, region || null);
  return result.lastInsertRowid;
};

export const deleteFavorite = (id) => {
  const stmt = db.prepare('DELETE FROM favorites WHERE id = ?');
  return stmt.run(id);
};

export const getPreferences = () => {
  return db.prepare('SELECT * FROM preferences WHERE id = 1').get();
};

export const updatePreferences = (unit, theme, default_city) => {
  const stmt = db.prepare('UPDATE preferences SET unit = COALESCE(?, unit), theme = COALESCE(?, theme), default_city = COALESCE(?, default_city) WHERE id = 1');
  return stmt.run(unit || null, theme || null, default_city || null);
};

export default db;