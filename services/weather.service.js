const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-23.5505&longitude=-46.6333&current=temperature_2m,weather_code,is_day&daily=sunrise,sunset&timezone=America%2FSao_Paulo&forecast_days=1';

function mapWmoWeather(code, isDay) {
  if (code === 0) {
    return { description: 'clear sky', icon: isDay ? '☀️' : '🌙' };
  }
  if (code === 1) {
    return { description: 'mainly clear', icon: isDay ? '🌤️' : '🌙' };
  }
  if (code === 2) {
    return { description: 'partly cloudy', icon: isDay ? '⛅' : '☁️' };
  }
  if (code === 3) {
    return { description: 'overcast clouds', icon: '☁️' };
  }
  if (code === 45 || code === 48) {
    return { description: 'foggy', icon: '🌫️' };
  }
  if (code >= 51 && code <= 57) {
    return { description: 'light drizzle', icon: '🌦️' };
  }
  if (code >= 61 && code <= 67) {
    return { description: 'rain', icon: '🌧️' };
  }
  if (code >= 71 && code <= 77) {
    return { description: 'snowfall', icon: '❄️' };
  }
  if (code >= 80 && code <= 82) {
    return { description: 'rain showers', icon: '🌧️' };
  }
  if (code >= 95 && code <= 99) {
    return { description: 'thunderstorm', icon: '⛈️' };
  }
  return { description: 'variable conditions', icon: '☁️' };
}

function extractTime(isoString) {
  if (typeof isoString !== 'string' || !isoString.includes('T')) {
    return '--:--';
  }
  return isoString.split('T')[1].slice(0, 5);
}

/**
 * Fetches current São Paulo weather and sunrise/sunset times from Open-Meteo.
 * Returns clean fallback values if the request fails so CI never breaks.
 */
async function getSaoPauloWeather() {
  const fallback = {
    temperature: '--',
    description: 'unavailable',
    icon: '☁️',
    sunrise: '--:--',
    sunset: '--:--',
  };

  try {
    const response = await fetch(OPEN_METEO_URL, {
      headers: { 'User-Agent': 'keyvansilverio-profile-readme' },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const payload = await response.json();
    const current = payload.current || {};
    const daily = payload.daily || {};

    const temp =
      typeof current.temperature_2m === 'number'
        ? Math.round(current.temperature_2m)
        : fallback.temperature;
    const isDay = current.is_day === 1;
    const mapped = mapWmoWeather(current.weather_code, isDay);

    return {
      temperature: temp,
      description: mapped.description,
      icon: mapped.icon,
      sunrise: extractTime(daily.sunrise?.[0]),
      sunset: extractTime(daily.sunset?.[0]),
    };
  } catch (error) {
    console.warn(`[weather.service] Falling back due to error: ${error.message}`);
    return fallback;
  }
}

module.exports = { getSaoPauloWeather };
