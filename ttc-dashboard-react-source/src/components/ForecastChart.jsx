import { RISK, fmtDay, fmtHour, parseHour, metric, n1, niceMax } from "../utils.js";

const W = 720, H = 250, L = 44, R = 8, T = 12, B = 34;

export default function ForecastChart({ data, selected, onSelect }) {
  const iw = W - L - R, ih = H - T - B, n = data.length, bw = iw / n;
  const ms = data.map(metric);
  const maxV = niceMax(Math.max(...ms.map((m) => Math.max(m.v || 0, m.typ || 0, (m.iv && m.iv[1]) || 0))));
  const y = (v) => T + ih - (v / maxV) * ih;
  const unit = ms[0].unit;

  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Hourly expected delays for the next 24 hours">
        {[0, 1, 2, 3, 4].map((i) => {
          const v = (maxV * i) / 4;
          return (
            <g key={i}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--rule)" />
              <text x={L - 6} y={y(v) + 4} textAnchor="end">{n1(v)}</text>
            </g>
          );
        })}
        {data.map((p, i) => {
          const m = ms[i], x = L + i * bw, h = Math.max(1, ih - (y(m.v) - T));
          const pick = () => onSelect(i);
          return (
            <g key={p.hour} className="bar" tabIndex={0} role="button"
               aria-label={`${fmtDay(p.hour)}, ${p.risk_level} risk, ${n1(m.v)} ${m.unit}`}
               onClick={pick}
               onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } }}>
              <rect x={x} y={T} width={bw} height={ih} fill="transparent" />
              <rect x={x + 3} y={y(m.v)} width={bw - 6} height={h} fill={RISK[p.risk_level] || RISK.normal}
                    stroke={i === selected ? "var(--ink)" : "none"} strokeWidth="2.5" />
              {m.iv && <line x1={x + bw / 2} x2={x + bw / 2} y1={y(m.iv[0])} y2={y(m.iv[1])} stroke="var(--ink)" strokeWidth="1" opacity=".55" />}
              {m.typ != null && <line x1={x + 1} x2={x + bw - 1} y1={y(m.typ)} y2={y(m.typ)} stroke="var(--ink)" strokeWidth="2" />}
              {i % 3 === 0 && <text x={x + bw / 2} y={H - 12} textAnchor="middle">{fmtHour(p.hour)}</text>}
            </g>
          );
        })}
        <text x={L} y={H - 1}>
          {parseHour(data[0].hour).toLocaleDateString("en-CA", { weekday: "long", month: "short", day: "numeric" })}
        </text>
      </svg>
      <div className="legend">
        <span><i style={{ background: "var(--low)" }} />Low</span>
        <span><i style={{ background: "var(--normal)" }} />Normal</span>
        <span><i style={{ background: "var(--elevated)" }} />Elevated</span>
        <span><i style={{ background: "var(--high)" }} />High</span>
        <span><i className="tick" />Typical hour</span>
        <span>Thin line: 80% range</span>
        <span>Vertical axis: {unit} per hour</span>
      </div>
    </>
  );
}
