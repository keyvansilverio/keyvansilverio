const fs = require('node:fs');
const path = require('node:path');
const Mustache = require('mustache');
const { getSaoPauloWeather } = require('./services/weather.service');
const { getRecentActivity } = require('./services/github.service');

const TEMPLATE_PATH = path.join(__dirname, 'main.mustache');
const OUTPUT_PATH = path.join(__dirname, 'README.md');

function formatRefreshTimestamp(date = new Date()) {
  const formatted = date.toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Sao_Paulo',
  });
  return `${formatted} BRT`;
}

async function buildReadme() {
  const [weather, recentRepos] = await Promise.all([
    getSaoPauloWeather(),
    getRecentActivity('keyvansilverio'),
  ]);

  const data = {
    weather_icon: weather.icon,
    city_temperature: weather.temperature,
    city_weather: weather.description,
    sun_rise: weather.sunrise,
    sun_set: weather.sunset,
    recent_repos: recentRepos,
    refresh_date: formatRefreshTimestamp(),
  };

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const rendered = Mustache.render(template, data).trimEnd() + '\n';

  fs.writeFileSync(OUTPUT_PATH, rendered, 'utf8');
  console.log(`Generated ${OUTPUT_PATH} (${data.refresh_date})`);
}

buildReadme().catch((error) => {
  console.error('Failed to build README.md:', error);
  process.exitCode = 1;
});
