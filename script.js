// Week 3: JavaScript Logic & APIs - Weather App
const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusMessage = document.getElementById("status-message");
const weatherCard = document.getElementById("weather-card");
const apiKeyInput = document.getElementById("api-key");
const keyMessage = document.getElementById("key-message");

const API_KEY_STORAGE = "weathernow_openweather_api_key";
apiKeyInput.value = localStorage.getItem(API_KEY_STORAGE) || "";

document.getElementById("save-key").addEventListener("click", () => {
  const key = apiKeyInput.value.trim();
  if (!key) {
    keyMessage.textContent = "Please paste your API key first.";
    keyMessage.style.color = "#c45151";
    return;
  }
  localStorage.setItem(API_KEY_STORAGE, key);
  keyMessage.textContent = "API key saved in this browser.";
  keyMessage.style.color = "#16865e";
});

document.getElementById("clear-key").addEventListener("click", () => {
  localStorage.removeItem(API_KEY_STORAGE);
  apiKeyInput.value = "";
  keyMessage.textContent = "Saved API key cleared.";
  keyMessage.style.color = "#16865e";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  const apiKey = apiKeyInput.value.trim() || localStorage.getItem(API_KEY_STORAGE);

  if (!city) {
    showStatus("Please enter a city name.", true);
    return;
  }
  if (!apiKey) {
    showStatus("Add your OpenWeatherMap API key in API key settings first.", true);
    document.querySelector(".api-settings").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  showStatus("Fetching current weather...");
  weatherCard.classList.add("hidden");

  try {
    // Fetch API sends a request to OpenWeatherMap.
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${encodeURIComponent(apiKey)}&units=metric`;
    const response = await fetch(url);

    // Check HTTP response before converting JSON.
    const data = await response.json();

    if (!response.ok) {
      if (response.status === 404) throw new Error("City not found. Check the spelling and try again.");
      if (response.status === 401) throw new Error("Invalid or not-yet-active API key. Check your key and try again.");
      throw new Error(data.message || "Unable to get weather data. Please try again.");
    }

    // JSON data is displayed in the weather card.
    displayWeather(data);
    showStatus("Weather updated successfully.");
  } catch (error) {
    showStatus(error.message || "Network error. Check your internet connection.", true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
});

function displayWeather(data) {
  document.getElementById("city-name").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("date-line").textContent = new Date().toLocaleString(undefined, {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  document.getElementById("temperature").textContent = `${Math.round(data.main.temp)}°`;
  document.getElementById("condition").textContent = data.weather[0].description;
  document.getElementById("feels-like").textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("wind").textContent = `${data.wind.speed} m/s`;
  document.getElementById("pressure").textContent = `${data.main.pressure} hPa`;

  const iconCode = data.weather[0].icon;
  const icon = document.getElementById("weather-icon");
  icon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  icon.alt = data.weather[0].description;

  weatherCard.classList.remove("hidden");
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#c45151" : "#748099";
}
