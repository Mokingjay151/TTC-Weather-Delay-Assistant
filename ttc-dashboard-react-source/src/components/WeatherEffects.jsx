import { apiGet } from "../api.js";
import { useAsync } from "../hooks.js";
import BucketChart from "./BucketChart.jsx";
import ErrorBox from "./ErrorBox.jsx";

export default function WeatherEffects({ base, mode }) {
  const { loading, data, error } = useAsync((signal) => apiGet(base, "/summary", { mode }, signal), [base, mode]);

  const panel = (title, key, color) => (
    <div className="panel">
      <h3>{title}</h3>
      {error ? <ErrorBox error={error} />
        : loading || !data ? <div className="skeleton">Loading…</div>
        : <BucketChart rows={data[key] || []} labelKey={key} color={color} />}
    </div>
  );

  return (
    <section id="history" aria-labelledby="hTitle">
      <h2 id="hTitle">How weather changes delays</h2>
      <p className="lede">
        Average delay minutes per day, grouped by how much snow fell and how cold it was. Based on the full history for the selected mode.
      </p>
      <div className="two">
        {panel("By daily snowfall (cm)", "snowfall_bucket_cm", "var(--snow)")}
        {panel("By mean daily temperature (°C)", "temp_bucket_c", "var(--normal)")}
      </div>
    </section>
  );
}
