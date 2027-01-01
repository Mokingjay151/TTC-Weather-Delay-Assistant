import { useEffect, useState } from "react";
import ErrorBox from "./ErrorBox.jsx";
import ForecastChart from "./ForecastChart.jsx";
import HourDetail from "./HourDetail.jsx";
import { ratio } from "../utils.js";

export default function Forecast({ state }) {
  const { loading, data, error } = state;
  const preds = data?.predictions || [];
  const [picked, setPicked] = useState(null);

  // A new forecast clears the manual selection so the busiest hour is shown first.
  useEffect(() => setPicked(null), [data]);

  let body;
  if (error) body = <ErrorBox error={error} />;
  else if (loading && !preds.length) body = <div className="skeleton">Loading forecast…</div>;
  else if (!preds.length) body = <div className="skeleton">The API returned no predictions.</div>;
  else {
    const worst = preds.reduce((a, b, i) => (ratio(b) > ratio(preds[a]) ? i : a), 0);
    const sel = picked ?? worst;
    body = (
      <>
        <ForecastChart data={preds} selected={sel} onSelect={setPicked} />
        <HourDetail p={preds[sel]} />
      </>
    );
  }

  return (
    <section id="forecast" aria-labelledby="fTitle">
      <h2 id="fTitle">Next 24 hours</h2>
      <p className="lede">
        Each bar is the expected delay for that hour. The line marks a typical hour with normal weather for the month and time of day.
      </p>
      <div className="panel">{body}</div>
    </section>
  );
}
