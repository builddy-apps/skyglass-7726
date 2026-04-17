import express from 'express';
import cors from 'cors';
import { getAllFavorites, addFavorite, deleteFavorite, getPreferences, updatePreferences } from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

const getCacheKey = (url, params) => `${url}?${new URLSearchParams(params).toString()}`;

const withCache = (key, fn) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  const data = fn();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
};

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.path} - ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

app.get('/api/weather', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ success: false, error: 'Latitude and longitude required' });
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Weather API failed');

    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    console.error('Weather error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch weather data' });
  }
});

app.get('/api/geocode', async (req, res) => {
  try {
    const { name, count = 5 } = req.query;
    if (!name) {
      return res.status(400).json({ success: false, error: 'City name required' });
    }
    
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=${count}&language=en&format=json`;
    
    const cacheKey = getCacheKey(url, req.query);
    const data = withCache(cacheKey, async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Geocoding API failed');
      return response.json();
    });
    
    res.json({ success: true, data });
  } catch (err) {
    console.error('Geocoding error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch location data' });
  }
});

app.get('/api/favorites', (req, res) => {
  try {
    const favorites = getAllFavorites();
    res.json({ success: true, data: favorites });
  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch favorites' });
  }
});

app.post('/api/favorites', (req, res) => {
  try {
    const { city_name, lat, lon, country, region } = req.body;
    if (!city_name || lat === undefined || lon === undefined) {
      return res.status(400).json({ success: false, error: 'City name and coordinates required' });
    }
    
    const id = addFavorite(city_name, lat, lon, country || null, region || null);
    res.json({ success: true, data: { id } });
  } catch (err) {
    console.error('Add favorite error:', err);
    res.status(500).json({ success: false, error: 'Failed to add favorite' });
  }
});

app.delete('/api/favorites/:id', (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, error: 'Favorite ID required' });
    }
    
    deleteFavorite(id);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete favorite error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete favorite' });
  }
});

app.get('/api/preferences', (req, res) => {
  try {
    const preferences = getPreferences();
    res.json({ success: true, data: preferences });
  } catch (err) {
    console.error('Get preferences error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch preferences' });
  }
});

app.put('/api/preferences', (req, res) => {
  try {
    const { unit, theme, default_city } = req.body;
    updatePreferences(unit, theme, default_city);
    res.json({ success: true });
  } catch (err) {
    console.error('Update preferences error:', err);
    res.status(500).json({ success: false, error: 'Failed to update preferences' });
  }
});

app.listen(PORT, () => {
  console.log(`SkyGlass server running on port ${PORT}`);
});