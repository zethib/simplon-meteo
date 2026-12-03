// API endpoints
const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

// Refresh interval: 1 hour in milliseconds
const REFRESH_INTERVAL = 60 * 60 * 1000;

// Load the configuration file
async function loadConfig() {
    const response = await fetch("./conf.json");

    if (!response.ok) {
        throw new Error("Unable to load configuration.");
    }

    return await response.json();
}

// Get coordinates from the city name
async function getCoordinates(city, countryCode) {
    const params = new URLSearchParams({
        name: city,
        countryCode: countryCode,
        count: 1,
        language: "fr"
    });

    const response = await fetch(`${GEOCODING_API}?${params}`);

    if (!response.ok) {
        throw new Error("Geocoding request failed.");
    }

    const data = await response.json();

    // la fonction prend une ville et un code pays, elle demande à l'api de géocodage les coordonnées de la ville et retourne le premier résultat trouvé. 
    // Si aucun résultat n'est trouvé, elle lève une exception avec le message "city not found".

    if (!data.results?.length) {
        throw new Error("City not found.");
    }

    return data.results[0];
}

// Retrieve current weather data
async function getWeather(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: [
            "temperature_2m",
            "apparent_temperature",
            "relative_humidity_2m",
            "weather_code",
            "wind_speed_10m"
        ].join(","),
        timezone: "auto"
    });

    const response = await fetch(`${WEATHER_API}?${params}`);

    if (!response.ok) {
        throw new Error("Weather request failed.");
    }

    return await response.json();
}

// Initialize the application
async function init() {
    try {
        const config = await loadConfig();
        console.log("Configuration:", config);

        const location = await getCoordinates(
            config.city,
            config.countryCode
        );

        console.log("Location:", location);

        const weather = await getWeather(
            location.latitude,
            location.longitude
        );

        console.log("Weather:", weather);
        console.table(weather.current);
        displayWeather(location, weather);

    } catch (error) {
        console.error(error);
    }
}

// Convert weather codes into descriptions and icons
function getWeatherCondition(code) {

    const conditions = {
        0:  ["Ciel dégagé", "☀️"],
        1:  ["Principalement dégagé", "🌤️"],
        2:  ["Partiellement nuageux", "⛅"],
        3:  ["Couvert", "☁️"],

        45: ["Brouillard", "🌫️"],
        48: ["Brouillard givrant", "🌫️"],

        51: ["Bruine légère", "🌦️"],
        53: ["Bruine modérée", "🌦️"],
        55: ["Bruine forte", "🌧️"],
        56: ["Bruine verglaçante légère", "🌧️"],
        57: ["Bruine verglaçante forte", "🌧️"],

        61: ["Pluie légère", "🌦️"],
        63: ["Pluie modérée", "🌧️"],
        65: ["Pluie forte", "🌧️"],
        66: ["Pluie verglaçante légère", "🌧️"],
        67: ["Pluie verglaçante forte", "🌧️"],

        71: ["Neige légère", "🌨️"],
        73: ["Neige modérée", "🌨️"],
        75: ["Neige forte", "❄️"],
        77: ["Neige en grains", "❄️"],

        80: ["Averses légères", "🌦️"],
        81: ["Averses modérées", "🌧️"],
        82: ["Averses violentes", "🌧️"],

        85: ["Averses de neige légères", "🌨️"],
        86: ["Averses de neige fortes", "🌨️"],

        95: ["Orage", "⛈️"],
        96: ["Orage avec grêle légère", "⛈️"],
        97: ["Orage violent", "⛈️"],
        99: ["Orage avec forte grêle", "⛈️"]
    };

    return conditions[code] ?? ["Condition inconnue", "❔"];
}

// Display weather data in the interface
function displayWeather(location, weather) {

    const current = weather.current;

    const [description, icon] =
        getWeatherCondition(current.weather_code);

    document.getElementById("city").textContent =
        location.name;

    document.getElementById("temperature").textContent =
        `${current.temperature_2m} °C`;

    document.getElementById("feels-like").textContent =
        `${current.apparent_temperature} °C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m} %`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("weather-description").textContent =
        description;

    document.getElementById("weather-icon").textContent =
        icon;

    document.getElementById("last-update").textContent =
        new Date().toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: weather.timezone
        });
}

// Load weather data on page opening
init();

// Refresh weather data every hour
setInterval(init, REFRESH_INTERVAL);