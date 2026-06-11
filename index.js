const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const card = document.querySelector(".card");
const apikey = "b6f20ccec3ef9f7f6159c0105b8c1a50";
const locationOption = document.querySelector(".location-option");
const dropdown = document.querySelector(".dropdown");
const savedCitiesContainer = document.querySelector(".savedCities");
const loader = document.querySelector(".loader");

//load krooo SAVEDCITIES ko
function loadSavedCities() {

    const savedCities =
        JSON.parse(localStorage.getItem("cities")) || [];

    savedCitiesContainer.innerHTML = "";

    savedCities.forEach(city => {

        const cityCard =
            document.createElement("div");

        cityCard.textContent = city;

        cityCard.classList.add("saved-city-card");


        cityCard.addEventListener("click", async () => {

            try {

                // cityInput.value = city;

                const weatherData =
                    await getWeatherData(city);

                displayWeatherInfo(weatherData);

            }
            catch (error) {

                displayError(error.message);

            }

        });
        savedCitiesContainer.appendChild(cityCard);
    });

}

//save city
function saveCity(city) {

    let savedCities =
        JSON.parse(localStorage.getItem("cities")) || [];

    savedCities = savedCities.filter(
        savedCity => savedCity !== city
    );

    savedCities.unshift(city);

    savedCities = savedCities.slice(0, 4);

    localStorage.setItem(
        "cities",
        JSON.stringify(savedCities)
    );

    loadSavedCities();
}

// DROPDOWN
cityInput.addEventListener("focus", () => {
    dropdown.style.display = "block";
});

document.addEventListener("click", (e) => {
    if (!e.target.closest(".searchContainer")) {
        dropdown.style.display = "none";
    }
});

// LOCATION WEATHER
locationOption.addEventListener("click", () => {

    navigator.geolocation.getCurrentPosition(
        showPosition,
        showError
    );

    dropdown.style.display = "none";
});

// Current location
async function showPosition(position) {

    loader.style.display = "block";
    card.style.display = "none";

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    try {

        const apiUrl =
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apikey}`;

        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error("Could not fetch weather data");
        }

        const data = await response.json();
        saveCity(data.name);

        displayWeatherInfo(data);

    }
    catch (error) {
        displayError(error.message);
    }
}

function showError() {
    displayError("Location access denied");
}

// User will enter location manually 
weatherForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        displayError("Please enter a city");
        return;
    }

    try {

        const weatherData = await getWeatherData(city);
        saveCity(city);

        displayWeatherInfo(weatherData);

    }
    catch (error) {
        displayError(error.message);
    }

});

async function getWeatherData(city) {

    const apiUrl =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apikey}`;

    const response = await fetch(apiUrl);

    if (!response.ok) {
        throw new Error("Could not fetch weather data");
    }

    return await response.json();
}

// DISPLAY WEATHER
function displayWeatherInfo(data) {
    loader.style.display = "none";
    const {
        name: city,
        main: { temp, humidity },
        weather: [{ description, id }]
    } = data;

    card.textContent = "";
    card.style.display = "flex";

    const cityDisplay = document.createElement("h1");
    const tempDisplay = document.createElement("p");
    const humidityDisplay = document.createElement("p");
    const descDisplay = document.createElement("p");
    const weatherEmoji = document.createElement("p");

    cityDisplay.textContent = city;

    tempDisplay.textContent =
        `${((temp - 273.15) * 9 / 5 + 32).toFixed(1)}°F`;

    humidityDisplay.textContent =
        `Humidity: ${humidity}%`;

    descDisplay.textContent = description;

    weatherEmoji.textContent = getWeatherEmoji(id);

    cityDisplay.classList.add("cityDisplay");
    tempDisplay.classList.add("tempDisplay");
    humidityDisplay.classList.add("humidityDisplay");
    descDisplay.classList.add("descDisplay");
    weatherEmoji.classList.add("weatherEmoji");

    if (id === 800) {
        document.body.style.backgroundImage = "url('clear.jpeg')";
    }
    else if (id >= 801 && id <= 804) {
        document.body.style.backgroundImage = "url('cloudy.jpeg')";
    }

    card.append(
        cityDisplay,
        tempDisplay,
        humidityDisplay,
        descDisplay,
        weatherEmoji
    );
    cityInput.value = "";
}

// EMOJI
function getWeatherEmoji(weatherId) {

    switch (true) {

        case weatherId >= 200 && weatherId < 300:
            return "⛈️";

        case weatherId >= 300 && weatherId < 400:
            return "🌦️";

        case weatherId >= 500 && weatherId < 600:
            return "🌧️";

        case weatherId >= 600 && weatherId < 700:
            return "❄️";

        case weatherId >= 700 && weatherId < 800:
            return "🌫️";

        case weatherId === 800:
            return "☀️";

        case weatherId >= 801 && weatherId <= 804:
            return "☁️";

        default:
            return "❓";
    }
}

// ERROR
function displayError(message) {
    loader.style.display = "none";

    card.textContent = "";
    console.log(card);
    card.style.display = "flex";

    const errorDisplay = document.createElement("p");

    errorDisplay.textContent = message;

    card.appendChild(errorDisplay);
}


loadSavedCities();