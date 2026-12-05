const countryInput = document.getElementById('countryInput');
const searchBtn = document.getElementById('searchBtn');
const statusMessage = document.getElementById('statusMessage');
const dashboard = document.getElementById('dashboard');

const flagImg = document.getElementById('flagImg');
const countryName = document.getElementById('countryName');
const capitalEl = document.getElementById('capital');
const regionEl = document.getElementById('region');
const populationEl = document.getElementById('population');
const currencyEl = document.getElementById('currency');
const languagesEl = document.getElementById('languages');

const weatherCity = document.getElementById('weatherCity');
const temperatureEl = document.getElementById('temperature');
const weatherDesc = document.getElementById('weatherDesc');
const windSpeedEl = document.getElementById('windSpeed');
const humidityEl = document.getElementById('humidity');

function getWeatherDescription(code) {
  const weatherCodes = {
    0: 'Clear Sky',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing Rime Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    61: 'Slight Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    80: 'Slight Rain Showers',
    81: 'Moderate Rain Showers',
    82: 'Violent Rain Showers',
    95: 'Thunderstorm'
  };
  return weatherCodes[code] || 'Variable Weather';
}

async function fetchDashboardData(query) {
  if (!query) {
    statusMessage.textContent = 'Mag-type muna ng pangalan ng bansa.';
    return;
  }

  statusMessage.style.color = '#2a5298';
  statusMessage.textContent = 'Loading data...';
  dashboard.classList.add('hidden');

  try {
    const countryUrl =
      'https://restcountries.com/v3.1/name/' +
      encodeURIComponent(query) +
      '?fields=name,capital,capitalInfo,latlng,region,subregion,population,currencies,languages,flags';

    const countryRes = await fetch(countryUrl);
    if (!countryRes.ok) {
      throw new Error('Hindi mahanap ang bansa. Subukan ulit.');
    }

    const countryData = await countryRes.json();
    const country = countryData[0];

    const capital = country.capital && country.capital.length > 0 ? country.capital[0] : 'N/A';
    const coords = (country.capitalInfo && country.capitalInfo.latlng) || country.latlng;
    const lat = coords[0];
    const lng = coords[1];

    const weatherUrl =
      'https://api.open-meteo.com/v1/forecast?latitude=' +
      lat +
      '&longitude=' +
      lng +
      '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m';

    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) {
      throw new Error('Hindi makuha ang weather data.');
    }

    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    flagImg.src = (country.flags && (country.flags.svg || country.flags.png)) || '';
    flagImg.alt = 'Flag of ' + country.name.common;
    countryName.textContent = country.name.common;
    capitalEl.textContent = capital;
    regionEl.textContent = country.region + ' (' + (country.subregion || 'N/A') + ')';
    populationEl.textContent = Number(country.population).toLocaleString();

    currencyEl.textContent = country.currencies
      ? Object.values(country.currencies)
          .map(function (c) {
            return c.name + ' (' + (c.symbol || '') + ')';
          })
          .join(', ')
      : 'N/A';

    languagesEl.textContent = country.languages
      ? Object.values(country.languages).join(', ')
      : 'N/A';

    weatherCity.textContent = capital !== 'N/A' ? capital : country.name.common;
    temperatureEl.textContent = Math.round(current.temperature_2m);
    weatherDesc.textContent = getWeatherDescription(current.weather_code);
    windSpeedEl.textContent = current.wind_speed_10m + ' km/h';
    humidityEl.textContent = current.relative_humidity_2m + '%';

    statusMessage.textContent = '';
    dashboard.classList.remove('hidden');
  } catch (error) {
    statusMessage.style.color = '#d9534f';
    statusMessage.textContent = error.message;
  }
}

searchBtn.addEventListener('click', function () {
  fetchDashboardData(countryInput.value.trim());
});

countryInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') {
    fetchDashboardData(countryInput.value.trim());
  }
});

window.addEventListener('DOMContentLoaded', function () {
  countryInput.value = 'Philippines';
  fetchDashboardData('Philippines');
});