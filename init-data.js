import Database from 'better-sqlite3';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'app.db'));
db.pragma('journal_mode = WAL');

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

const count = db.prepare('SELECT COUNT(*) as count FROM favorites').get();
if (count.count > 0) {
  console.log('Data already seeded, skipping...');
  db.close();
  process.exit(0);
}

const cities = [
  { city_name: 'Tokyo', lat: 35.6762, lon: 139.6503, country: 'Japan', region: 'Tokyo' },
  { city_name: 'Paris', lat: 48.8566, lon: 2.3522, country: 'France', region: 'Île-de-France' },
  { city_name: 'New York', lat: 40.7128, lon: -74.0060, country: 'United States', region: 'New York' },
  { city_name: 'Sydney', lat: -33.8688, lon: 151.2093, country: 'Australia', region: 'New South Wales' },
  { city_name: 'London', lat: 51.5074, lon: -0.1278, country: 'United Kingdom', region: 'England' },
  { city_name: 'São Paulo', lat: -23.5505, lon: -46.6333, country: 'Brazil', region: 'São Paulo' },
  { city_name: 'Dubai', lat: 25.2048, lon: 55.2708, country: 'United Arab Emirates', region: 'Dubai' },
  { city_name: 'Vancouver', lat: 49.2827, lon: -123.1207, country: 'Canada', region: 'British Columbia' },
  { city_name: 'Cape Town', lat: -33.9249, lon: 18.4241, country: 'South Africa', region: 'Western Cape' },
  { city_name: 'Singapore', lat: 1.3521, lon: 103.8198, country: 'Singapore', region: 'Central Region' },
  { city_name: 'Berlin', lat: 52.5200, lon: 13.4050, country: 'Germany', region: 'Berlin' },
  { city_name: 'Mumbai', lat: 19.0760, lon: 72.8777, country: 'India', region: 'Maharashtra' },
  { city_name: 'San Francisco', lat: 37.7749, lon: -122.4194, country: 'United States', region: 'California' },
  { city_name: 'Barcelona', lat: 41.3874, lon: 2.1686, country: 'Spain', region: 'Catalonia' },
  { city_name: 'Seoul', lat: 37.5665, lon: 126.9780, country: 'South Korea', region: 'Seoul' },
  { city_name: 'Reykjavik', lat: 64.1466, lon: -21.9426, country: 'Iceland', region: 'Capital Region' }
];

const insertAll = db.transaction(() => {
  const insertFavorite = db.prepare(
    'INSERT INTO favorites (city_name, lat, lon, country, region, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (const city of cities) {
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString();
    insertFavorite.run(city.city_name, city.lat, city.lon, city.country, city.region, createdAt);
  }

  const existingPref = db.prepare('SELECT COUNT(*) as count FROM preferences WHERE id = 1').get();
  if (existingPref.count === 0) {
    db.prepare('INSERT INTO preferences (id, unit, theme, default_city) VALUES (1, ?, ?, ?)').run(
      'celsius',
      'dark',
      'San Francisco'
    );
  } else {
    db.prepare('UPDATE preferences SET unit = ?, theme = ?, default_city = ? WHERE id = 1').run(
      'celsius',
      'dark',
      'San Francisco'
    );
  }
});

insertAll();

const favoriteCount = db.prepare('SELECT COUNT(*) as count FROM favorites').get().count;
const prefs = db.prepare('SELECT * FROM preferences WHERE id = 1').get();

console.log(`Seeded: ${favoriteCount} favorite cities`);
console.log(`Preferences: unit=${prefs.unit}, theme=${prefs.theme}, default_city=${prefs.default_city}`);
console.log('\nSample cities available: Tokyo, Paris, New York, Sydney, London, São Paulo, Dubai, Vancouver, Cape Town, Singapore, Berlin, Mumbai, San Francisco, Barcelona, Seoul, Reykjavik');

db.close();