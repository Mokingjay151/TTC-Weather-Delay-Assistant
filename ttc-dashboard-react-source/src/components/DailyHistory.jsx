import { useState } from "react";
import { apiGet } from "../api.js";
import { useAsync } from "../hooks.js";
import ErrorBox from "./ErrorBox.jsx";
import { n1, niceMax } from "../utils.js";

const W = 720, H = 220, L = 48, R = 6, T = 10, B = 26;
const iso = (d) => d.toISOString().slice(0, 10);

async function fetchYear(base, mode, signal) {
  const root = await apiGet(base, "/", {}, signal);
  const end = new Date(root.period[1] + "T00:00:00");
  const start = new Date(end);
  start.setDate(start.getDate() - 364);
  const rows = await apiGet(base, "/daily", { start: iso(start), end: iso(end), mode }, signal);
  rows.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return { rows, start: iso(start), end: iso(end) };
}

function Chart({ rows }) {
  const [hover, setHover] = useState(null);
  const iw = W - L - R, ih = H - T - B, bw = iw / rows.length;
  const max = niceMax(Math.max(...rows.map((r) => r.delay_min_total || 0)));
  const months = [];
  let last = -1;
  rows.forEach((r, i) => {
    const d = new Date(String(r.date).slice(0, 10) + "T00:00:00");
    if (d.getMonth() !== last && d.getDate() <= 7) {
      last = d.getMonth();
      months.push({ i, label: d.toLocaleDateString("en-CA", { month: "short" }) });
    }
  });
  const hr = hover != null ? rows[hover] : null;

  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Daily delay minutes over the past year"
           onPointerLeave={() => setHover(null)}>
        {[0, 1, 2, 3, 4].map((k) => {
          const v = (max * k) / 4, yy = T + ih - (v / max) * ih;
          return (
            <g key={k}>
              <line x1={L} x2={W - R} y1={yy} y2={yy} stroke="var(--rule)" />
              <text x={L - 6} y={yy + 4} textAnchor="end">{n1(v)}</text>
            </g>
          );
        })}
        {rows.map((r, i) => {
          const h = ((r.delay_min_total || 0) / max) * ih;
          return (
            <rect key={r.date} x={L + i * bw} y={T + ih - h} width={Math.max(bw - 0.4, 0.6)} height={h}
                  fill={(r.snowfall_cm || 0) > 0 ? "var(--snow)" : "var(--normal)"}
                  onPointerEnter={() => setHover(i)} />
          );
        })}
        {months.map((m) => <text key={m.i} x={L + m.i * bw} y={H - 8}>{m.label}</text>)}
      </svg>
      <div className="legend">
        <span><i style={{ background: "var(--normal)" }} />No snow</span>
        <span><i style={{ background: "var(--snow)" }} />Snow fell</span>
      </div>
      <p className="lede hover" aria-live="polite">
        {hr && `${String(hr.date).slice(0, 10)}: ${n1(hr.delay_min_total)} delay minutes, ${n1(hr.n_incidents)} incidents` +
          (hr.snowfall_cm != null ? `, ${n1(hr.snowfall_cm)} cm snow` : "") +
          (hr.temp_mean_c != null ? `, ${n1(hr.temp_mean_c)} °C` : "")}
      </p>
    </>
  );
}

export default function DailyHistory({ base, mode }) {
  const { loading, data, error } = useAsync((signal) => fetchYear(base, mode, signal), [base, mode]);
  return (
    <section id="daily" aria-labelledby="dTitle">
      <h2 id="dTitle">The past year, day by day</h2>
      <p className="lede">
        {data ? `Total delay minutes per day, ${data.start} to ${data.end}. Blue bars are days with snowfall.`
              : "Total delay minutes per day. Blue bars are days with snowfall."}
      </p>
      <div className="panel">
        {error ? <ErrorBox error={error} />
          : loading || !data ? <div className="skeleton">Loading…</div>
          : data.rows.length ? <Chart rows={data.rows} />
          : <div className="skeleton">No daily data for this period.</div>}
      </div>
    </section>
  );
}
