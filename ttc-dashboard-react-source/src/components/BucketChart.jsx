import { n1, niceMax } from "../utils.js";

const W = 360, RH = 34, L = 64, R = 54;

export default function BucketChart({ rows, labelKey, color }) {
  if (!rows.length) return <div className="skeleton">No data.</div>;
  const H = rows.length * RH + 8;
  const max = niceMax(Math.max(...rows.map((r) => r.mean_delay_min_per_day)));
  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img">
        {rows.map((r, i) => {
          const yy = i * RH + 4, w = (r.mean_delay_min_per_day / max) * (W - L - R);
          return (
            <g key={r[labelKey]}>
              <text x={L - 8} y={yy + RH / 2 + 1} textAnchor="end">{r[labelKey]}</text>
              <rect x={L} y={yy + 4} width={Math.max(w, 1)} height={RH - 12} fill={color}>
                <title>{`${r[labelKey]}: ${n1(r.mean_delay_min_per_day)} min/day over ${r.days} days`}</title>
              </rect>
              <text x={L + w + 6} y={yy + RH / 2 + 1} style={{ fill: "var(--ink)", fontWeight: 600 }}>
                {n1(r.mean_delay_min_per_day)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="lede small">Minutes of delay per day. Hover a bar for the number of days in each group.</p>
    </>
  );
}
