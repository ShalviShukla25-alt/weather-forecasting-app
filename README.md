# Weatherly — Weather Forecasting App

A responsive weather forecasting web app made with **HTML, CSS and vanilla JavaScript**. It uses the free Open-Meteo geocoding and forecast APIs, so no API key is required.

## Features
- Search weather by city name
- Current temperature and feels-like temperature
- Weather condition and matching weather icon
- Humidity, wind speed, pressure and cloud cover
- Five-day forecast with high/low temperatures and rain probability
- Automatically detects the location's timezone
- Responsive design for mobile, tablet and desktop
- Loading and error messages for invalid city names or network issues
- Loads Delhi as the default city on first visit

## Project files
- `index.html` — page structure
- `style.css` — layout and responsive styling
- `script.js` — API requests and weather display

## Run locally
Open `index.html` in a modern browser. For best results, use VS Code Live Server or another local static server.

## API
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Provider: [Open-Meteo](https://open-meteo.com/)

No API key is needed for this project. An internet connection is required to retrieve weather data.

## Deploy with GitHub Pages
1. Create a repository named `weather-forecasting-app`.
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository root.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish the website.
