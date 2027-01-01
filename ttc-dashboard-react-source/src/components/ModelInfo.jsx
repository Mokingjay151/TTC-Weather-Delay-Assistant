import { apiGet } from "../api.js";
import { useAsync } from "../hooks.js";
import ErrorBox from "./ErrorBox.jsx";

export default function ModelInfo({ base }) {
  const { loading, data: m, error } = useAsync((signal) => apiGet(base, "/model", {}, signal), [base]);

  const rows = [];
  if (m) {
    if (m.train_start || m.data_through) rows.push(["Trained on", `${m.train_start || "?"} to ${m.data_through || "?"}`]);
    if (m.test_year) rows.push(["Held-out test year", m.test_year]);
    if (m.features) rows.push(["Features", Array.isArray(m.features) ? m.features.length : m.features]);
    if (m.line_model?.lines) rows.push(["Per-line models", `${m.line_model.lines.length} subway lines and busy routes`]);
  }

  return (
    <section id="model" aria-labelledby="mTitle">
      <h2 id="mTitle">About the model</h2>
      <div className="panel">
        {error ? <ErrorBox error={error} />
          : loading || !m ? <div className="skeleton">Loading…</div>
          : (
            <>
              <p className="lede">
                Predictions combine hourly weather with the historical pattern of TTC delay incidents. Hours are risk-rated by how far the expected delay is above a typical hour.
              </p>
              {rows.length > 0 && (
                <table>
                  <tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
                </table>
              )}
              <details>
                <summary>Full model details and holdout metrics</summary>
                <pre>{JSON.stringify(m, null, 2)}</pre>
              </details>
            </>
          )}
      </div>
    </section>
  );
}
