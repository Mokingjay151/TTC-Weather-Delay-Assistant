import { RISK, fmtDay, n1 } from "../utils.js";

function Cell({ big, label }) {
  return (
    <div>
      <b>{big}</b>
      <span>{label}</span>
    </div>
  );
}

export default function HourDetail({ p }) {
  const w = p.weather || {};
  const r = p.route;
  return (
    <div className="detail" aria-live="polite">
      <Cell big={fmtDay(p.hour)}
            label={<span className="risk" style={{ background: RISK[p.risk_level] || RISK.normal }}>{p.risk_level} risk</span>} />
      {r ? (
        <>
          <Cell big={`${Math.round((r.probability_of_delay || 0) * 100)}%`} label="chance of a delay on this route" />
          <Cell big={n1(r.expected_delays)} label={`expected delays (typical ${n1(r.typical_expected_delays)})`} />
          <Cell big={`${n1(r.typical_delay_if_delayed_min)} min`}
                label={`typical delay when one occurs (worst 10%: ${n1(r.p90_delay_if_delayed_min)})`} />
          {r.downtown_game_nearby && <Cell big="Game nearby" label="a home game affects this hour" />}
          {r.active_alerts?.length > 0 && (
            <Cell big={r.active_alerts.length} label={`live service ${r.active_alerts.length === 1 ? "alert" : "alerts"}`} />
          )}
        </>
      ) : (
        <>
          <Cell big={n1(p.expected_delay_minutes)} label={`expected delay minutes (typical ${n1(p.typical_delay_minutes)})`} />
          <Cell big={n1(p.expected_delays)} label="incidents that delay service" />
          <Cell big={`${n1(p.weather_impact_ratio)}×`} label="weather impact on delay minutes" />
        </>
      )}
      {w.temp_c != null && <Cell big={`${n1(w.temp_c)} °C`} label="temperature" />}
      {w.snowfall_cm != null && <Cell big={`${n1(w.snowfall_cm)} cm`} label="snowfall this hour" />}
      {w.wind_kmh != null && <Cell big={`${n1(w.wind_kmh)} km/h`} label="wind" />}
      {w.precip_mm != null && !(w.snowfall_cm > 0) && <Cell big={`${n1(w.precip_mm)} mm`} label="precipitation" />}
    </div>
  );
}
