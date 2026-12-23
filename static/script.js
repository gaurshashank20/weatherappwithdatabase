const API_KEY = "f0536c6ef493c347966a6d2f3e856e70";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("weather-result");

const cityNameEl = document.getElementById("city-name");
const iconEl = document.getElementById("weather-icon");
const tempEl = document.getElementById("temperature");
const descEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

async function fetchWeather(city) {
  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("API key invalid or not yet activated.");
    }
    if (response.status === 404) {
      throw new Error("City not found. Check the spelling and try again.");
    }
    throw new Error(`Request failed (${response.status}).`);
  }

  return response.json();
}

function renderWeather(data) {
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  tempEl.textContent = `${Math.round(data.main.temp)}°C`;
  descEl.textContent = data.weather[0].description;
  humidityEl.textContent = `${data.main.humidity}%`;
  windEl.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;

  const iconCode = data.weather[0].icon;
  iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  iconEl.alt = data.weather[0].main;
  iconEl.classList.remove("hidden");

  resultEl.classList.remove("hidden");
}

async function saveSearch(city) {
  try {
    await fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city }),
    });
  } catch {
    // Keep the weather card working even if logging fails
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  statusEl.textContent = "Loading...";
  resultEl.classList.add("hidden");

  try {
    const data = await fetchWeather(city);
    renderWeather(data);
    await saveSearch(data.name || city);
    statusEl.textContent = "";
  } catch (error) {
    statusEl.textContent = error.message;
  }
});