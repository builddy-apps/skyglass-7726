const weatherIcons = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌧️', 53: '🌧️', 55: '🌧️', 61: '🌧️', 63: '🌧️', 65: '🌧️',
  66: '🌨️', 67: '🌨️', 71: '❄️', 73: '❄️', 75: '❄️', 77: '❄️',
  80: '🌦️', 81: '🌦️', 82: '🌦️', 85: '🌨️', 86: '🌨️',
  95: '⛈️', 96: '⛈️', 99: '⛈️'
};

function getWeatherIcon(code) {
  return weatherIcons[code] || '🌡️';
}

function formatTemp(celsius, unit) {
  if (unit === 'fahrenheit') {
    return Math.round((celsius * 9 / 5) + 32);
  }
  return Math.round(celsius);
}

function getWindDirection(deg) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(deg / 45) % 8];
}

function renderCurrentWeather(data, unit) {
  const { current, daily } = data;
  if (!current) return;

  const temp = formatTemp(current.temperature_2m, unit);
  const feels = formatTemp(current.apparent_temperature, unit);
  const windDeg = current.wind_direction_10m;
  const windSpeed = current.wind_speed_10m;
  const uv = daily?.uv_index_max?.[0] || 0;

  const elements = {
    temp: document.getElementById('current-temp'),
    unit: document.getElementById('temp-unit'),
    feels: document.getElementById('feels-like'),
    humidity: document.getElementById('humidity'),
    wind: document.getElementById('wind'),
    uv: document.getElementById('uv-index'),
    icon: document.getElementById('weather-icon'),
    desc: document.getElementById('weather-desc'),
    sunrise: document.getElementById('sunrise-time'),
    sunset: document.getElementById('sunset-time')
  };

  if (elements.temp) elements.temp.textContent = temp;
  if (elements.unit) elements.unit.textContent = unit === 'fahrenheit' ? '°F' : '°C';
  if (elements.feels) elements.feels.textContent = `${feels}°`;
  if (elements.humidity) elements.humidity.textContent = `${current.relative_humidity_2m}%`;
  
  if (elements.wind) {
    const arrowRotation = windDeg;
    elements.wind.innerHTML = `
      <div class="flex items-center justify-center gap-2">
        <svg class="w-5 h-5" style="transform: rotate(${arrowRotation}deg)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
        <span>${windSpeed} <span class="text-xs font-normal opacity-75">km/h</span></span>
      </div>
    `;
  }

  if (elements.uv) {
    const uvColor = uv >= 8 ? 'text-red-500' : uv >= 6 ? 'text-orange-500' : uv >= 3 ? 'text-yellow-500' : 'text-emerald-500';
    const uvLabel = uv >= 8 ? 'Extreme' : uv >= 6 ? 'High' : uv >= 3 ? 'Moderate' : 'Low';
    elements.uv.innerHTML = `<span class="${uvColor}">${uv} ${uvLabel}</span>`;
  }

  if (elements.icon) elements.icon.textContent = getWeatherIcon(current.weather_code);
  
  const descriptions = {
    0: 'Clear Sky', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Depositing Rime Fog',
    51: 'Light Drizzle', 61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
    71: 'Slight Snow', 73: 'Moderate Snow', 75: 'Heavy Snow',
    95: 'Thunderstorm'
  };
  if (elements.desc) elements.desc.textContent = descriptions[current.weather_code] || 'Unknown';

  if (elements.sunrise && daily?.sunrise) {
    const date = new Date(daily.sunrise[0]);
    elements.sunrise.textContent = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  if (elements.sunset && daily?.sunset) {
    const date = new Date(daily.sunset[0]);
    elements.sunset.textContent = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
}

function renderHourlyForecast(hourly, unit) {
  const container = document.getElementById('hourly-container');
  if (!container || !hourly?.time) return;

  const now = new Date();
  const currentHour = now.getHours();
  let startIndex = hourly.time.findIndex(t => new Date(t).getHours() === currentHour);
  if (startIndex === -1) startIndex = 0;

  let html = '';
  for (let i = 0; i < 24; i++) {
    const idx = startIndex + i;
    if (idx >= hourly.time.length) break;

    const date = new Date(hourly.time[idx]);
    const hour = date.getHours();
    const timeLabel = i === 0 ? 'Now' : `${hour}:00`;
    const temp = formatTemp(hourly.temperature_2m[idx], unit);
    const icon = getWeatherIcon(hourly.weather_code[idx]);

    html += `
      <div class="flex-shrink-0 w-20 glass-card rounded-2xl p-3 text-center hover:scale-105 transition-transform duration-200 animate-slide-up cursor-default" style="animation-delay: ${i * 25}ms">
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium">${timeLabel}</p>
        <div class="text-2xl mb-2 drop-shadow-sm">${icon}</div>
        <p class="text-sm font-bold text-slate-900 dark:text-white">${temp}°</p>
      </div>
    `;
  }
  container.innerHTML = html;
}

function renderDailyForecast(daily, unit) {
  const container = document.getElementById('forecast-grid');
  if (!container || !daily?.time) return;

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = '';

  for (let i = 1; i <= 5; i++) {
    if (i >= daily.time.length) break;

    const date = new Date(daily.time[i]);
    const dayName = days[date.getDay()];
    const high = formatTemp(daily.temperature_2m_max[i], unit);
    const low = formatTemp(daily.temperature_2m_min[i], unit);
    const icon = getWeatherIcon(daily.weather_code[i]);

    html += `
      <div class="glass-card rounded-2xl p-4 hover:scale-105 transition-transform duration-200 animate-slide-up cursor-default" style="animation-delay: ${i * 50}ms">
        <p class="text-sm font-semibold text-slate-900 dark:text-white mb-3">${dayName}</p>
        <div class="text-4xl text-center mb-3 filter drop-shadow-md">${icon}</div>
        <div class="flex justify-center items-center gap-3 text-sm">
          <span class="font-bold text-slate-900 dark:text-white text-base">${high}°</span>
          <span class="text-slate-400">${low}°</span>
        </div>
      </div>
    `;
  }
  container.innerHTML = html;
}

function renderFavorites(favorites) {
  const container = document.getElementById('favorites-container');
  const emptyState = document.getElementById('favorites-empty');
  const countBadge = document.getElementById('favorites-count');

  if (!container) return;

  if (!favorites || favorites.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    if (countBadge) countBadge.textContent = '0 saved';
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  if (countBadge) countBadge.textContent = `${favorites.length} saved`;

  let html = '';
  favorites.forEach((fav, idx) => {
    html += `
      <div class="group flex items-center justify-between p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors animate-slide-up" style="animation-delay: ${idx * 50}ms">
        <button class="flex-1 text-left" data-action="switch-favorite" data-id="${fav.id}" data-lat="${fav.lat}" data-lon="${fav.lon}" data-name="${fav.city_name}" data-country="${fav.country}">
          <p class="font-medium text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">${fav.city_name}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400">${fav.region ? fav.region + ', ' : ''}${fav.country || ''}</p>
        </button>
        <button class="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all active:scale-95" data-action="delete-favorite" data-id="${fav.id}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    `;
  });
  container.innerHTML = html;
}