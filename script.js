/* Fieldglass — Weather Station
   Data: Open-Meteo (https://open-meteo.com) — free, no API key required. */

const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const RECENTS_KEY = "fieldglass_recent_cities";
const UNIT_KEY = "fieldglass_unit";

const els = {
  citySearch: document.getElementById("citySearch"),
  searchBtn: document.getElementById("searchBtn"),
  geoBtn: document.getElementById("geoBtn"),
  suggestions: document.getElementById("suggestions"),
  recentRow: document.getElementById("recentRow"),
  statusPanel: document.getElementById("statusPanel"),
  report: document.getElementById("report"),
  unitToggle: document.getElementById("unitToggle"),
  placeName: document.getElementById("placeName"),
  placeMeta: document.getElementById("placeMeta"),
  updatedAt: document.getElementById("updatedAt"),
  currentTemp: document.getElementById("currentTemp"),
  currentUnit: document.getElementById("currentUnit"),
  conditionIcon: document.getElementById("conditionIcon"),
  conditionText: document.getElementById("conditionText"),
  feelsLike: document.getElementById("feelsLike"),
  statHumidity: document.getElementById("statHumidity"),
  statWind: document.getElementById("statWind"),
  statPressure: document.getElementById("statPressure"),
  statUv: document.getElementById("statUv"),
  hourlyChart: document.getElementById("hourlyChart"),
  hourlyScroll: document.getElementById("hourlyScroll"),
  dailyList: document.getElementById("dailyList"),
};

let state = {
  unit: localStorage.getItem(UNIT_KEY) || "celsius",
  lastQuery: null, // {latitude, longitude, name, admin1, country}
};

/* ---------------- Weather code → description + icon ---------------- */

function iconSvg(paths) {
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;
}

const ICONS = {
  sun: iconSvg(`<circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.5"/>
    <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <line x1="12" y1="2" x2="12" y2="4.4"/><line x1="12" y1="19.6" x2="12" y2="22"/>
    <line x1="2" y1="12" x2="4.4" y2="12"/><line x1="19.6" y1="12" x2="22" y2="12"/>
    <line x1="4.9" y1="4.9" x2="6.6" y2="6.6"/><line x1="17.4" y1="17.4" x2="19.1" y2="19.1"/>
    <line x1="4.9" y1="19.1" x2="6.6" y2="17.4"/><line x1="17.4" y1="6.6" x2="19.1" y2="4.9"/>
    </g>`),
  moon: iconSvg(`<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`),
  partlyDay: iconSvg(`<circle cx="8.5" cy="9" r="3.4" stroke="currentColor" stroke-width="1.4"/>
    <path d="M4 20h13a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.2 10.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  partlyNight: iconSvg(`<path d="M9.5 8.2a4.3 4.3 0 0 0 5.6 5.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="9.8" cy="9" r="3.2" stroke="currentColor" stroke-width="1.4"/>
    <path d="M4 20h13a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.2 10.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  cloud: iconSvg(`<path d="M6 18h12a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 8 8.4 4.5 4.5 0 0 0 6 17.9Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`),
  fog: iconSvg(`<path d="M5 9h10M4 12.5h16M5 16h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="16.2" cy="8.6" r="2.4" stroke="currentColor" stroke-width="1.2"/>`),
  drizzle: iconSvg(`<path d="M6 14h12a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 8 8.3 4.5 4.5 0 0 0 6 13.9Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
    <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="9" y1="18" x2="8.3" y2="20.2"/><line x1="13" y1="18" x2="12.3" y2="20.2"/><line x1="17" y1="18" x2="16.3" y2="20.2"/></g>`),
  rain: iconSvg(`<path d="M6 13h12a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 8 7.3 4.5 4.5 0 0 0 6 12.9Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
    <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="8.5" y1="17" x2="7.3" y2="21"/><line x1="12.5" y1="17" x2="11.3" y2="21"/><line x1="16.5" y1="17" x2="15.3" y2="21"/></g>`),
  snow: iconSvg(`<path d="M6 12h12a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 8 6.3 4.5 4.5 0 0 0 6 11.9Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
    <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="8.5" y1="16.5" x2="8.5" y2="21"/><line x1="6.5" y1="18" x2="10.5" y2="19.5"/><line x1="10.5" y1="18" x2="6.5" y2="19.5"/>
    <line x1="15.5" y1="16.5" x2="15.5" y2="21"/><line x1="13.5" y1="18" x2="17.5" y2="19.5"/><line x1="17.5" y1="18" x2="13.5" y2="19.5"/></g>`),
  storm: iconSvg(`<path d="M6 11h12a4 4 0 0 0 .4-7.97A5.5 5.5 0 0 0 8 5.3 4.5 4.5 0 0 0 6 10.9Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M12.5 14.5 9.5 19h3.2l-1.7 4.3 5-6.3h-3.2l1.7-2.5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" fill="currentColor"/>`),
};

function weatherInfo(code, isDay) {
  const day = isDay !== 0;
  const table = {
    0: { desc: "Clear sky", icon: day ? ICONS.sun : ICONS.moon },
    1: { desc: "Mainly clear", icon: day ? ICONS.sun : ICONS.moon },
    2: { desc: "Partly cloudy", icon: day ? ICONS.partlyDay : ICONS.partlyNight },
    3: { desc: "Overcast", icon: ICONS.cloud },
    45: { desc: "Fog", icon: ICONS.fog },
    48: { desc: "Rime fog", icon: ICONS.fog },
    51: { desc: "Light drizzle", icon: ICONS.drizzle },
    53: { desc: "Drizzle", icon: ICONS.drizzle },
    55: { desc: "Dense drizzle", icon: ICONS.drizzle },
    56: { desc: "Freezing drizzle", icon: ICONS.drizzle },
    57: { desc: "Freezing drizzle", icon: ICONS.drizzle },
    61: { desc: "Slight rain", icon: ICONS.rain },
    63: { desc: "Rain", icon: ICONS.rain },
    65: { desc: "Heavy rain", icon: ICONS.rain },
    66: { desc: "Freezing rain", icon: ICONS.rain },
    67: { desc: "Freezing rain", icon: ICONS.rain },
    71: { desc: "Slight snow", icon: ICONS.snow },
    73: { desc: "Snow", icon: ICONS.snow },
    75: { desc: "Heavy snow", icon: ICONS.snow },
    77: { desc: "Snow grains", icon: ICONS.snow },
    80: { desc: "Rain showers", icon: ICONS.rain },
    81: { desc: "Rain showers", icon: ICONS.rain },
    82: { desc: "Violent showers", icon: ICONS.rain },
    85: { desc: "Snow showers", icon: ICONS.snow },
    86: { desc: "Snow showers", icon: ICONS.snow },
    95: { desc: "Thunderstorm", icon: ICONS.storm },
    96: { desc: "Thunderstorm, hail", icon: ICONS.storm },
    99: { desc: "Thunderstorm, hail", icon: ICONS.storm },
  };
  return table[code] || { desc: "Unknown", icon: ICONS.cloud };
}

/* ---------------- Status / helpers ---------------- */

function showStatus(message, type) {
  els.statusPanel.textContent = message;
  els.statusPanel.className = "status-panel " + type;
}
function hideStatus() {
  els.statusPanel.className = "status-panel hidden";
}
function round(n) { return Math.round(n); }

function fmtTemp(v) {
  return `${round(v)}°`;
}

function windUnitLabel() {
  return state.unit === "celsius" ? "km/h" : "mph";
}

/* ---------------- Recent cities ---------------- */

function getRecents() {
  try { return JSON.parse(localStorage.getItem(RECENTS_KEY)) || []; }
  catch { return []; }
}
function pushRecent(place) {
  let list = getRecents().filter(p => !(p.name === place.name && p.admin1 === place.admin1 && p.country === place.country));
  list.unshift(place);
  list = list.slice(0, 5);
  localStorage.setItem(RECENTS_KEY, JSON.stringify(list));
  renderRecents();
}
function renderRecents() {
  const list = getRecents();
  els.recentRow.innerHTML = "";
  list.forEach(place => {
    const chip = document.createElement("button");
    chip.className = "recent-chip";
    chip.type = "button";
    chip.textContent = place.name;
    chip.addEventListener("click", () => loadPlace(place));
    els.recentRow.appendChild(chip);
  });
}

/* ---------------- Geocoding ---------------- */

let suggestTimer = null;

els.citySearch.addEventListener("input", () => {
  clearTimeout(suggestTimer);
  const q = els.citySearch.value.trim();
  if (q.length < 2) { hideSuggestions(); return; }
  suggestTimer = setTimeout(() => fetchSuggestions(q), 300);
});

els.citySearch.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    hideSuggestions();
    runSearch(els.citySearch.value.trim());
  }
});
els.searchBtn.addEventListener("click", () => {
  hideSuggestions();
  runSearch(els.citySearch.value.trim());
});

function hideSuggestions() {
  els.suggestions.className = "suggestions hidden";
  els.suggestions.innerHTML = "";
}

async function fetchSuggestions(query) {
  try {
    const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    renderSuggestions(data.results || []);
  } catch {
    hideSuggestions();
  }
}

function renderSuggestions(results) {
  if (!results.length) { hideSuggestions(); return; }
  els.suggestions.innerHTML = "";
  results.forEach(r => {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    const region = [r.admin1, r.country].filter(Boolean).join(", ");
    item.innerHTML = `<span>${r.name}</span><span class="s-region">${region}</span>`;
    item.addEventListener("click", () => {
      hideSuggestions();
      els.citySearch.value = r.name;
      loadPlace({
        latitude: r.latitude, longitude: r.longitude,
        name: r.name, admin1: r.admin1, country: r.country
      });
    });
    els.suggestions.appendChild(item);
  });
  els.suggestions.className = "suggestions";
}

async function runSearch(query) {
  if (!query) return;
  showStatus("Searching station index…", "loading");
  els.report.className = "report hidden";
  try {
    const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data.results || !data.results.length) {
      showStatus(`No location found for "${query}". Try a different spelling or a nearby larger city.`, "error");
      return;
    }
    const r = data.results[0];
    await loadPlace({
      latitude: r.latitude, longitude: r.longitude,
      name: r.name, admin1: r.admin1, country: r.country
    });
  } catch (err) {
    showStatus("Couldn't reach the location index. Check your connection and try again.", "error");
  }
}

els.geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showStatus("Geolocation isn't available in this browser.", "error");
    return;
  }
  showStatus("Locating station…", "loading");
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      await loadPlace({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        name: "Current location", admin1: "", country: ""
      });
    },
    () => showStatus("Location access was denied. Search for a city instead.", "error")
  );
});

/* ---------------- Forecast ---------------- */

async function loadPlace(place) {
  state.lastQuery = place;
  showStatus(`Reading instruments for ${place.name}…`, "loading");
  els.report.className = "report hidden";
  try {
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,is_day",
      hourly: "temperature_2m,weather_code,precipitation_probability",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max",
      timezone: "auto",
      forecast_days: "7",
      temperature_unit: state.unit,
      wind_speed_unit: state.unit === "celsius" ? "kmh" : "mph",
    });
    const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
    if (!res.ok) throw new Error("bad response");
    const data = await res.json();
    renderReport(place, data);
    pushRecent(place);
    hideStatus();
  } catch (err) {
    showStatus("The forecast service didn't respond. Please try again in a moment.", "error");
  }
}

function renderReport(place, data) {
  els.report.className = "report";

  const region = [place.admin1, place.country].filter(Boolean).join(", ");
  els.placeName.textContent = place.name;
  els.placeMeta.textContent = region || `${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}`;

  const now = new Date();
  els.updatedAt.textContent = "Updated " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const cur = data.current;
  const info = weatherInfo(cur.weather_code, cur.is_day);
  const unitSuffix = state.unit === "celsius" ? "C" : "F";

  els.currentTemp.textContent = round(cur.temperature_2m);
  els.currentUnit.textContent = `°${unitSuffix}`;
  els.conditionIcon.innerHTML = info.icon;
  els.conditionText.textContent = info.desc;
  els.feelsLike.innerHTML = `<span>${round(cur.apparent_temperature)}°${unitSuffix}</span>`;

  els.statHumidity.textContent = `${round(cur.relative_humidity_2m)}%`;
  els.statWind.textContent = `${round(cur.wind_speed_10m)} ${windUnitLabel()}`;
  els.statPressure.textContent = `${round(cur.surface_pressure)} hPa`;
  els.statUv.textContent = data.daily.uv_index_max && data.daily.uv_index_max[0] != null
    ? data.daily.uv_index_max[0].toFixed(1) : "—";

  renderHourly(data.hourly, unitSuffix);
  renderDaily(data.daily, unitSuffix);
}

function renderHourly(hourly, unitSuffix) {
  const nowIdx = findNowIndex(hourly.time);
  const slice = {
    time: hourly.time.slice(nowIdx, nowIdx + 24),
    temp: hourly.temperature_2m.slice(nowIdx, nowIdx + 24),
    code: hourly.weather_code.slice(nowIdx, nowIdx + 24),
    precip: hourly.precipitation_probability.slice(nowIdx, nowIdx + 24),
  };

  drawChart(slice.time, slice.temp, unitSuffix);

  els.hourlyScroll.innerHTML = "";
  slice.time.forEach((t, i) => {
    const d = new Date(t);
    const card = document.createElement("div");
    card.className = "hour-card";
    const info = weatherInfo(slice.code[i], 1);
    card.innerHTML = `
      <span class="hour-time">${i === 0 ? "Now" : d.toLocaleTimeString([], { hour: "numeric" })}</span>
      <div class="hour-icon">${info.icon}</div>
      <span class="hour-temp">${round(slice.temp[i])}°</span>
      <span class="hour-precip">${slice.precip[i]}%</span>
    `;
    els.hourlyScroll.appendChild(card);
  });
}

function findNowIndex(times) {
  const now = new Date();
  for (let i = 0; i < times.length; i++) {
    if (new Date(times[i]) >= now) return Math.max(0, i - 1);
  }
  return 0;
}

function drawChart(times, temps, unitSuffix) {
  const svg = els.hourlyChart;
  const w = 960, h = 180, padX = 20, padY = 26;
  const min = Math.min(...temps), max = Math.max(...temps);
  const range = (max - min) || 1;

  const points = temps.map((t, i) => {
    const x = padX + (i / (temps.length - 1)) * (w - padX * 2);
    const y = padY + (1 - (t - min) / range) * (h - padY * 2 - 20);
    return [x, y];
  });

  const linePath = points.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  const fillPath = `${linePath} L${points[points.length - 1][0]},${h - padY} L${points[0][0]},${h - padY} Z`;

  let gridLines = "";
  for (let g = 0; g < 4; g++) {
    const y = padY + (g / 3) * (h - padY * 2 - 20);
    gridLines += `<line class="grid-line" x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" />`;
  }

  let dots = "";
  points.forEach((p, i) => {
    if (i % 3 === 0 || i === points.length - 1) {
      dots += `<circle class="temp-dot" cx="${p[0]}" cy="${p[1]}" r="2.6" />`;
      dots += `<text class="temp-label" x="${p[0]}" y="${p[1] - 8}" text-anchor="middle">${round(temps[i])}°</text>`;
    }
  });

  svg.innerHTML = `
    <defs>
      <linearGradient id="chartFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4F6D8C" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#4F6D8C" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${gridLines}
    <path class="temp-fill" d="${fillPath}"/>
    <path class="temp-path" d="${linePath}"/>
    ${dots}
  `;
}

function renderDaily(daily, unitSuffix) {
  const allTemps = [...daily.temperature_2m_min, ...daily.temperature_2m_max];
  const globalMin = Math.min(...allTemps), globalMax = Math.max(...allTemps);
  const globalRange = (globalMax - globalMin) || 1;

  els.dailyList.innerHTML = "";
  daily.time.forEach((t, i) => {
    const d = new Date(t + "T00:00:00");
    const isToday = i === 0;
    const info = weatherInfo(daily.weather_code[i], 1);
    const lo = daily.temperature_2m_min[i], hi = daily.temperature_2m_max[i];
    const left = ((lo - globalMin) / globalRange) * 100;
    const width = ((hi - lo) / globalRange) * 100;

    const row = document.createElement("div");
    row.className = "daily-row";
    row.innerHTML = `
      <div class="day-name">${isToday ? "Today" : d.toLocaleDateString([], { weekday: "short" })}
        <span class="day-date">${d.toLocaleDateString([], { month: "short", day: "numeric" })}</span>
      </div>
      <div class="day-icon">${info.icon}</div>
      <div>
        <div class="range-bar"><div class="range-fill" style="left:${left}%; width:${Math.max(width, 3)}%"></div></div>
      </div>
      <div class="range-nums">
        <span class="lo">${round(lo)}°</span>
        <span class="day-precip">${daily.precipitation_probability_max[i]}%</span>
        <span class="hi">${round(hi)}°</span>
      </div>
    `;
    els.dailyList.appendChild(row);
  });
}

/* ---------------- Unit toggle ---------------- */

els.unitToggle.addEventListener("click", () => {
  state.unit = state.unit === "celsius" ? "fahrenheit" : "celsius";
  localStorage.setItem(UNIT_KEY, state.unit);
  document.querySelector(".unit-c").classList.toggle("active", state.unit === "celsius");
  document.querySelector(".unit-f").classList.toggle("active", state.unit === "fahrenheit");
  if (state.lastQuery) loadPlace(state.lastQuery);
});

/* ---------------- Init ---------------- */

(function init() {
  document.querySelector(".unit-c").classList.toggle("active", state.unit === "celsius");
  document.querySelector(".unit-f").classList.toggle("active", state.unit === "fahrenheit");
  renderRecents();

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-panel")) hideSuggestions();
  });

  const recents = getRecents();
  if (recents.length) {
    loadPlace(recents[0]);
  } else if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => loadPlace({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, name: "Current location", admin1: "", country: "" }),
      () => showStatus("Search for a city to get started, or allow location access.", "loading")
    );
  } else {
    showStatus("Search for a city to get started.", "loading");
  }
})();
