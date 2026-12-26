const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const searchButton = document.getElementById('searchButton');
const message = document.getElementById('message');
const weatherContent = document.getElementById('weatherContent');

const weatherCodes = {
  0: ['Clear sky', '☀️'], 1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'],
  3: ['Overcast', '☁️'], 45: ['Fog', '🌫️'], 48: ['Rime fog', '🌫️'],
  51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'],
  61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'],
  71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'], 77: ['Snow grains', '🌨️'],
  80: ['Rain showers', '🌦️'], 81: ['Rain showers', '🌧️'], 82: ['Heavy showers', '⛈️'],
  85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Thunderstorm with hail', '⛈️']
};

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}
function weatherInfo(code) {
  return weatherCodes[code] || ['Weather conditions', '🌡️'];
}
function dayName(dateString, index) {
  if (index === 0) return 'Today';
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
}
function showDate() {
  return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

async function getWeather(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) throw new Error('Could not connect to location service. Please try again.');
  const geoData = await geoResponse.json();
  if (!geoData.results || !geoData.results.length) throw new Error('City not found. Check the spelling and try again.');

  const place = geoData.results[0];
  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
  forecastUrl.search = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '5'
  });
  const forecastResponse = await fetch(forecastUrl);
  if (!forecastResponse.ok) throw new Error('Weather data is temporarily unavailable. Please try again.');
  const data = await forecastResponse.json();
  return { place, data };
}

function renderWeather({ place, data }) {
  const current = data.current;
  const info = weatherInfo(current.weather_code);
  document.getElementById('placeName').textContent = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
  document.getElementById('currentDate').textContent = showDate();
  document.getElementById('currentIcon').textContent = current.is_day ? info[1] : (current.weather_code === 0 ? '🌙' : info[1]);
  document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
  document.getElementById('conditionText').textContent = info[0];
  document.getElementById('feelsLike').textContent = Math.round(current.apparent_temperature);
  document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById('pressure').textContent = `${Math.round(current.pressure_msl)} hPa`;
  document.getElementById('cloud').textContent = `${current.cloud_cover}%`;

  const grid = document.getElementById('forecastGrid');
  grid.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const dayInfo = weatherInfo(data.daily.weather_code[index]);
    const card = document.createElement('article');
    card.className = 'forecast-day';
    const day = document.createElement('div'); day.className = 'day'; day.textContent = dayName(date, index);
    const icon = document.createElement('span'); icon.className = 'icon'; icon.textContent = dayInfo[1];
    const temps = document.createElement('div');
    const high = document.createElement('span'); high.className = 'high'; high.textContent = `${Math.round(data.daily.temperature_2m_max[index])}°`;
    const low = document.createElement('span'); low.className = 'low'; low.textContent = `${Math.round(data.daily.temperature_2m_min[index])}°`;
    temps.append(high, low);
    const rain = document.createElement('span'); rain.className = 'rain';
    rain.textContent = `💧 ${data.daily.precipitation_probability_max[index] ?? 0}% rain`;
    card.append(day, icon, temps, rain);
    grid.appendChild(card);
  });
  weatherContent.hidden = false;
}

searchForm.addEventListener('submit', async event => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) { setMessage('Please enter a city name.', true); return; }
  searchButton.disabled = true;
  searchButton.textContent = 'Loading…';
  setMessage(`Getting the latest forecast for ${city}…`);
  try {
    const result = await getWeather(city);
    renderWeather(result);
    setMessage(`Showing live weather for ${result.place.name}.`);
  } catch (error) {
    setMessage(error.message || 'Something went wrong. Please try again.', true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span>→</span>';
  }
});

// Load a useful default city on first visit.
getWeather('Delhi').then(result => {
  renderWeather(result);
  setMessage('Showing live weather for Delhi. Search another city anytime.');
}).catch(() => {
  setMessage('Search for a city to get started.');
});
