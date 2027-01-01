# TTC delays × Toronto weather dashboard (React)

A Vite + React front end for the `ttc_weather` API
(https://github.com/mosesdorri-gif/ttc-weather-research).

## Run locally
1. Start the API: `uvicorn ttc_weather.api:app`
2. In this folder: `npm install` then `npm run dev`
3. Open the address Vite prints. If your API is not at http://127.0.0.1:8000, type its address into the
   header and click Connect, open the page with `?api=https://your-api-host`, or set `VITE_API_BASE`
   (copy `.env.example` to `.env`).

## Deploy
`npm run build` writes a static site to `dist/`. Upload that folder to GitHub Pages, Netlify, Cloudflare Pages, etc.
If the site is served over HTTPS, the API address must also be HTTPS.

## Structure
- `src/api.js` fetch helper and stored API address
- `src/hooks.js` `useAsync` (cancels stale requests)
- `src/App.jsx` header, mode and route controls, headline
- `src/components/` Forecast, ForecastChart, HourDetail, WeatherEffects, BucketChart, DailyHistory, ModelInfo

Endpoints used: `/predict/next24`, `/routes`, `/summary`, `/daily`, `/`, `/model`.
