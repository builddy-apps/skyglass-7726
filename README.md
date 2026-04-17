# SkyGlass

A cinematic weather dashboard with animated weather backgrounds and glassmorphism UI

Built with [Builddy](https://builddy.app) — AI-powered app builder using GLM 5.1.

## Features

- City search with autocomplete using Open-Meteo geocoding
- Animated weather backgrounds (rain, snow, sun, clouds, thunder)
- Current conditions hero card with comprehensive weather data
- 5-day forecast cards with weather icons
- Hourly forecast timeline for 24 hours
- Sunrise/sunset arc with real-time sun position
- Save and manage favorite cities with quick switching
- Auto-detect user location on first visit
- Temperature unit toggle (Celsius/Fahrenheit)
- Dark mode with glassmorphism UI design

## Quick Start

### Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000

### Docker

```bash
docker compose up
```

### Deploy to Railway/Render

1. Push this directory to a GitHub repo
2. Connect to Railway or Render
3. It auto-detects the Dockerfile
4. Done!

## Tech Stack

- **Frontend**: HTML/CSS/JS + Tailwind CSS
- **Backend**: Express.js
- **Database**: SQLite
- **Deployment**: Docker