const state = {
  currentCity: null,
  weatherData: null,
  favorites: [],
  unit: 'celsius',
  darkMode: false,
  loading: false
};

const elements = {
  loading: document.getElementById('loading'),
  toast: document.getElementById('toast'),
  toastMsg: document.getElementById('toast-msg'),
  searchInput: document.getElementById('city-search'),
  autocomplete: document.getElementById('autocomplete'),
  cityName: document.getElementById('city-name'),
  cityLocation: document.getElementById('city-location'),
  currentTemp: document.getElementById('current-temp'),
  tempUnit: document.getElementById('temp-unit'),
  weatherIcon: document.getElementById('weather-icon'),
  weatherDesc: document.getElementById('weather-desc'),
  feelsLike: document.getElementById('feels-like'),
  humidity: document.getElementById('humidity'),
  wind: document.getElementById('wind'),
  uvIndex: document.getElementById('uv-index'),
  sunriseTime: document.getElementById('sunrise-time'),
  sunsetTime: document.getElementById('sunset-time'),
  addFavoriteBtn: document.getElementById('add-favorite-btn'),
  favoritesContainer: document.getElementById('favorites-container'),
  favoritesEmpty: document.getElementById('favorites-empty'),
  favoritesCount: document.getElementById('favorites-count'),
  unitToggle: document.getElementById('unit-toggle'),
  darkToggle: document.getElementById('dark-toggle')
};

function showToast(msg, isError = false) {
  elements.toastMsg.textContent = msg;
  const icon = document.getElementById('toast-icon');
  icon.innerHTML = isError ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>' : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>';
  icon.classList.toggle('text-emerald-500', !isError);
  icon.classList.toggle('text-red-500', isError);
  elements.toast.classList.remove('hidden');
  setTimeout(() => elements.toast.classList.add('hidden'), 3000);
}

function setLoading(loading) {
  state.loading = loading;
  elements.loading.classList.toggle('hidden', !loading);
}

async function fetchAPI(endpoint, options = {}) {
  try {
    const res = await fetch(`/api${endpoint}`, options);
    if (!res.ok) throw new Error('API request failed');
    return await res.json();
  } catch (err) {
    showToast(err.message, true);
    throw err;
  }
}

let searchTimeout;
elements.searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  const query = e.target.value.trim();
  if (query.length < 2) {
    elements.autocomplete.classList.add('hidden');
    return;
  }
  searchTimeout = setTimeout(async () => {
    try {
      const { data } = await fetchAPI(`/geocode?q=${encodeURIComponent(query)}`);
      elements.autocomplete.innerHTML = data.length ? data.map(city => `
        <button class="w-full px-4 py-3 text-left hover:bg-sky-50 dark:hover:bg-sky-900/30 transition-colors border-b border-slate-100 dark:border-slate-800/50 last:border-0" data-lat="${city.latitude}" data-lon="${city.longitude}" data-name="${city.name}" data-country="${city.country}" data-region="${city.admin1}">
          <p class="font-medium text-slate-900 dark:text-white">${city.name}</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">${city.admin1 ? city.admin1 + ', ' : ''}${city.country}</p>
        </button>
      `).join('') : '<p class="px-4 py-3 text-sm text-slate-500">No cities found</p>';
      elements.autocomplete.classList.remove('hidden');
      elements.autocomplete.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => loadCity(btn.dataset.name, btn.dataset.lat, btn.dataset.lon, btn.dataset.country, btn.dataset.region));
      });
    } catch {}
  }, 300);
});

document.addEventListener('click', (e) => {
  if (!elements.searchInput.contains(e.target)) elements.autocomplete.classList.add('hidden');
});

function toCelsius(f) { return Math.round((f - 32) * 5 / 9); }
function toFahrenheit(c) { return Math.round(c * 9 / 5 + 32); }

function formatTemp(celsius) {
  return state.unit === 'celsius' ? `${celsius}°` : `${toFahrenheit(celsius)}°`;
}

async function loadCity(name, lat, lon, country, region) {
  elements.autocomplete.classList.add('hidden');
  elements.searchInput.value = '';
  setLoading(true);
  try {
    const { data } = await fetchAPI(`/weather?lat=${lat}&lon=${lon}`);
    state.currentCity = { name, lat, lon, country, region };
    state.weatherData = data;
    updateUI();
  } catch {}
  setLoading(false);
}

function getWeatherCode(code) {
  const codes = { 0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Depositing Rime Fog', 51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle', 61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain', 71: 'Slight Snow', 73: 'Moderate Snow', 75: 'Heavy Snow', 80: 'Slight Showers', 81: 'Moderate Showers', 82: 'Violent Showers', 95: 'Thunderstorm', 96: 'Thunderstorm with Hail', 99: 'Thunderstorm with Heavy Hail' };
  return codes[code] || 'Unknown';
}

function getWeatherIcon(code) {
  if (code <= 1) return '☀️'; if (code <= 3) return '⛅'; if (code <= 48) return '🌫️';
  if (code <= 55) return '🌧️'; if (code <= 65) return '🌧️'; if (code <= 75) return '❄️';
  if (code <= 82) return '🌦️'; if (code >= 95) return '⛈️'; return '🌤️';
}

function updateUI() {
  if (!state.weatherData) return;
  const { current, daily, hourly } = state.weatherData;
  elements.cityName.textContent = state.currentCity.name;
  elements.cityLocation.textContent = `${state.currentCity.region || ''}, ${state.currentCity.country}`;
  elements.currentTemp.textContent = formatTemp(current.temperature_2m);
  elements.tempUnit.textContent = state.unit === 'celsius' ? '°C' : '°F';
  elements.weatherIcon.textContent = getWeatherIcon(current.weather_code);
  elements.weatherDesc.textContent = getWeatherCode(current.weather_code);
  elements.feelsLike.textContent = formatTemp(current.apparent_temperature);
  elements.humidity.textContent = `${current.relative_humidity_2m}%`;
  elements.wind.textContent = `${current.wind_speed_10m} km/h`;
  elements.uvIndex.textContent = daily.uv_index_max[0];
  elements.sunriseTime.textContent = daily.sunrise[0].split('T')[1].slice(0, 5);
  elements.sunsetTime.textContent = daily.sunset[0].split('T')[1].slice(0, 5);
  window.renderForecast?.(daily, state.unit);
  window.renderHourly?.(hourly, state.unit);
  window.updateSunArc?.(daily.sunrise[0], daily.sunset[0]);
  window.setWeatherAnimation?.(current.weather_code);
  updateFavoriteButton();
}

async function loadFavorites() {
  try {
    const { data } = await fetchAPI('/favorites');
    state.favorites = data;
    renderFavorites();
  } catch {}
}

function renderFavorites() {
  elements.favoritesCount.textContent = `${state.favorites.length} saved`;
  if (state.favorites.length === 0) {
    elements.favoritesContainer.innerHTML = '';
    elements.favoritesEmpty.classList.remove('hidden');
    return;
  }
  elements.favoritesEmpty.classList.add('hidden');
  elements.favoritesContainer.innerHTML = state.favorites.map(fav => `
    <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors group">
      <button class="flex-1 text-left" onclick="loadCity('${fav.city_name}', ${fav.lat}, ${fav.lon}, '${fav.country}', '${fav.region}')">
        <p class="font-medium text-slate-900 dark:text-white">${fav.city_name}</p>
        <p class="text-xs text-slate-500">${fav.region || fav.country}</p>
      </button>
      <button class="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all" onclick="removeFavorite(${fav.id})">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>
  `).join('');
}

async function toggleFavorite() {
  if (!state.currentCity) return;
  const existing = state.favorites.find(f => f.city_name.toLowerCase() === state.currentCity.name.toLowerCase());
  if (existing) {
    await removeFavorite(existing.id);
    return;
  }
  try {
    await fetchAPI('/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city_name: state.currentCity.name, lat: state.currentCity.lat, lon: state.currentCity.lon, country: state.currentCity.country, region: state.currentCity.region })
    });
    showToast('City added to favorites');
    loadFavorites();
    updateFavoriteButton();
  } catch {}
}

window.removeFavorite = async (id) => {
  try {
    await fetchAPI(`/favorites?id=${id}`, { method: 'DELETE' });
    showToast('City removed from favorites');
    loadFavorites();
    updateFavoriteButton();
  } catch {}
};

function updateFavoriteButton() {
  const isFav = state.favorites?.find(f => f.city_name.toLowerCase() === state.currentCity?.name.toLowerCase());
  elements.addFavoriteBtn.innerHTML = isFav ? `
    <span class="flex items-center gap-2">
      <svg class="w-4 h-4" fill="currentColor" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
      Saved
    </span>` : `
    <span class="flex items-center gap-2">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
      Add to Favorites
    </span>`;
  elements.addFavoriteBtn.classList.toggle('bg-sky-500', !isFav);
  elements.addFavoriteBtn.classList.toggle('bg-rose-500', isFav);
  elements.addFavoriteBtn.classList.toggle('hover:bg-sky-600', !isFav);
  elements.addFavoriteBtn.classList.toggle('hover:bg-rose-600', isFav);
}

elements.addFavoriteBtn.addEventListener('click', toggleFavorite);

elements.unitToggle.addEventListener('click', async () => {
  state.unit = state.unit === 'celsius' ? 'fahrenheit' : 'celsius';
  elements.unitToggle.textContent = state.unit === 'celsius' ? '°C' : '°F';
  try {
    await fetchAPI('/preferences', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ unit: state.unit }) });
  } catch {}
  updateUI();
});

elements.darkToggle.addEventListener('click', async () => {
  state.darkMode = !state.darkMode;
  document.documentElement.classList.toggle('dark', state.darkMode);
  localStorage.setItem('darkMode', state.darkMode);
  try {
    await fetchAPI('/preferences', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ theme: state.darkMode ? 'dark' : 'light' }) });
  } catch {}
});

async function detectLocation() {
  const cached = localStorage.getItem('userLocation');
  if (cached) {
    const loc = JSON.parse(cached);
    if (Date.now() - loc.timestamp < 3600000) return loadCity(loc.name, loc.lat, loc.lon, loc.country, loc.region);
  }
  if (!navigator.geolocation) return showToast('Geolocation not supported', true);
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const { data } = await fetchAPI(`/geocode?q=${pos.coords.latitude.toFixed(2)},${pos.coords.longitude.toFixed(2)}`);
      if (data?.[0]) {
        const city = data[0];
        localStorage.setItem('userLocation', JSON.stringify({ ...city, timestamp: Date.now() }));
        loadCity(city.name, city.latitude, city.longitude, city.country, city.admin1);
      }
    } catch {}
  }, () => showToast('Location access denied', true));
}

async function init() {
  const savedDark = localStorage.getItem('darkMode');
  if (savedDark !== null) {
    state.darkMode = savedDark === 'true';
    document.documentElement.classList.toggle('dark', state.darkMode);
  }
  try {
    const { data } = await fetchAPI('/preferences');
    if (data) {
      state.unit = data.unit;
      elements.unitToggle.textContent = state.unit === 'celsius' ? '°C' : '°F';
      if (data.theme === 'dark' && !state.darkMode) elements.darkToggle.click();
      if (data.default_city) {
        const [name, lat, lon] = data.default_city.split('|');
        loadCity(name, parseFloat(lat), parseFloat(lon), '', '');
        return;
      }
    }
  } catch {}
  loadFavorites();
  detectLocation();
}

init();