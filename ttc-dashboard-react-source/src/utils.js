export const RISK = {
  low: "var(--low)", normal: "var(--normal)", elevated: "var(--elevated)", high: "var(--high)",
};
export const MODE_LABEL = { subway: "Subway", bus: "Bus", streetcar: "Streetcar" };

export const parseHour = (s) => new Date(String(s).replace(" ", "T"));
export const fmtHour = (s) => parseHour(s).toLocaleTimeString("en-CA", { hour: "numeric" });
export const fmtDay = (s) => parseHour(s).toLocaleDateString("en-CA", { weekday: "short", hour: "numeric" });
export const n1 = (x) =>
  x == null || Number.isNaN(Number(x)) ? "–" : Number(x).toLocaleString("en-CA", { maximumFractionDigits: 1 });

export function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

/** Pick the value shown for an hour: route-level delays if a route is chosen, else mode-level delay minutes. */
export function metric(p) {
  if (p.route) {
    const r = p.route;
    return { v: r.expected_delays, typ: r.typical_expected_delays, iv: r.interval_80, unit: "delays on this route" };
  }
  const iv = p.intervals_80 &&
    (p.intervals_80.delay_minutes || p.intervals_80[Object.keys(p.intervals_80).find((k) => /minute/i.test(k))]);
  return { v: p.expected_delay_minutes, typ: p.typical_delay_minutes, iv, unit: "delay minutes" };
}

export const ratio = (p) => {
  const m = metric(p);
  return (m.v || 0) / (m.typ || 1);
};
