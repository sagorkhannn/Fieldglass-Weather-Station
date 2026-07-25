# Fieldglass — Weather Station

A clean weather lookup app with current conditions, an hourly strip chart, and a 7-day outlook. Built with vanilla HTML/CSS/JS — no build step, no framework, no API key.

## Run it

Just open `index.html` in a browser. That's it.

(A couple of browsers restrict `fetch()` on `file://` pages — if the search box doesn't return results, run a tiny local server instead:

```
cd weather-app
python3 -m http.server 8000
```

then visit `http://localhost:8000`.)

## What it does

- Search any city, or use "current location"
- Current temperature, feels-like, condition, humidity, wind, pressure, UV index
- Hourly strip chart for the next 24 hours
- 7-day forecast with min/max range bars
- °C / °F toggle
- Remembers your last 5 searched cities and preferred unit (stored only in your browser, via `localStorage`)

## Data source

Weather and geocoding data come from [Open-Meteo](https://open-meteo.com/) — free for non-commercial use, no API key required. If you outgrow the free tier or want a different provider, swap the two constants at the top of `script.js`:

```js
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
```

## Files

```
weather-app/
├── index.html
├── style.css
├── script.js
└── README.md
```
