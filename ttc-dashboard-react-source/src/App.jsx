import { useMemo, useState } from "react";
import { apiGet, loadStoredApi, storeApi, DEFAULT_API } from "./api.js";
import { useAsync } from "./hooks.js";
import { MODE_LABEL, fmtDay, n1, ratio } from "./utils.js";
import Forecast from "./components/Forecast.jsx";
import WeatherEffects from "./components/WeatherEffects.jsx";
import DailyHistory from "./components/DailyHistory.jsx";
import ModelInfo from "./components/ModelInfo.jsx";

function Header({ base, onConnect }) {
  const [draft, setDraft] = useState(base);
  const connect = () => onConnect(draft.trim().replace(/\/+$/, "") || DEFAULT_API);
  return (
    <header className="bar">
      <div className="wrap">
        <strong>TTC × Weather</strong>
        <label htmlFor="apiBase">API address</label>
        <input id="apiBase" type="url" spellCheck="false" autoComplete="off" value={draft}
               onChange={(e) => setDraft(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && connect()} />
        <button type="button" onClick={connect}>Connect</button>
      </div>
    </header>
  );
}

function Headline({ state, mode, route }) {
  const { loading, data, error } = state;
  const preds = data?.predictions || [];
  const label = route ? `${mode === "subway" ? "Line" : "Route"} ${route}` : MODE_LABEL[mode];

  if (error) return (<><h1>Can’t load delay forecasts</h1><p className="lede">{error.message}</p></>);
  if (!preds.length) return (<><h1>{loading ? "Loading the next 24 hours…" : "No forecast available"}</h1>
    <p className="lede">Delay forecasts for subway, bus and streetcar, built from TTC delay logs and Toronto weather.</p></>);

  const worst = preds.reduce((a, b) => (ratio(b) > ratio(a) ? b : a));
  const high = preds.filter((p) => p.risk_level === "high").length;
  const elev = preds.filter((p) => p.risk_level === "elevated").length;
  const title = high ? `${label}: high delay risk in ${high} ${high === 1 ? "hour" : "hours"} today`
    : elev ? `${label}: elevated delay risk in ${elev} ${elev === 1 ? "hour" : "hours"}`
    : `${label}: delays look normal for the next 24 hours`;
  return (
    <>
      <h1>{title}</h1>
      <p className="lede">
        Busiest hour is {fmtDay(worst.hour)}, at {n1(worst.weather_impact_ratio ?? ratio(worst))}× the delays of a typical hour.{" "}
        {preds[0].weather_source === "typical"
          ? "Weather forecast was unavailable, so typical weather is assumed."
          : "Based on the Open-Meteo forecast."}
      </p>
    </>
  );
}

export default function App() {
  const [base, setBase] = useState(loadStoredApi);
  const [mode, setMode] = useState("bus");
  const [route, setRoute] = useState("");

  const changeMode = (m) => { setMode(m); setRoute(""); };
  const connect = (b) => { storeApi(b); setBase(b); setRoute(""); };

  const forecast = useAsync((signal) => apiGet(base, "/predict/next24", { mode, route }, signal), [base, mode, route]);
  const routes = useAsync((signal) => apiGet(base, "/routes", { mode }, signal).catch((e) => {
    if (e.name === "AbortError") throw e;
    return []; // the route list is optional
  }), [base, mode]);

  const routeOptions = useMemo(() => {
    const r = routes.data || [];
    return r.filter((x) => x.line_model).concat(r.filter((x) => !x.line_model)).slice(0, 80);
  }, [routes.data]);
  const prefix = mode === "subway" ? "Line " : "Route ";

  return (
    <>
      <Header key={base} base={base} onConnect={connect} />
      <main className="wrap">
        <Headline state={forecast} mode={mode} route={route} />

        <div className="controls">
          <div className="field">
            Mode
            <div className="seg" role="group" aria-label="Mode">
              {Object.entries(MODE_LABEL).map(([m, label]) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => changeMode(m)}>{label}</button>
              ))}
            </div>
          </div>
          <label className="field" htmlFor="routeSel">
            Route or line
            <select id="routeSel" value={route} onChange={(e) => setRoute(e.target.value)}>
              <option value="">Whole mode</option>
              {routeOptions.map((x) => (
                <option key={x.route} value={x.route}>{prefix}{x.route}{x.line_model ? "" : " (estimated)"}</option>
              ))}
            </select>
          </label>
        </div>

        <Forecast state={forecast} />
        <WeatherEffects base={base} mode={mode} />
        <DailyHistory base={base} mode={mode} />
        <ModelInfo base={base} />
      </main>

      <footer>
        <div className="wrap">
          Data: City of Toronto Open Data (Open Government Licence – Toronto) and Open-Meteo (CC BY 4.0).
          Research and code: <a href="https://github.com/mosesdorri-gif/ttc-weather-research">mosesdorri-gif/ttc-weather-research</a>.
          Not an official TTC service.
        </div>
      </footer>
    </>
  );
}
