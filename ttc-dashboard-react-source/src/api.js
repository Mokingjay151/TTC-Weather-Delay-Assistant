export const DEFAULT_API = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

export function loadStoredApi() {
  const fromUrl = new URLSearchParams(window.location.search).get("api");
  try {
    if (fromUrl) { localStorage.setItem("ttc_api", fromUrl); return fromUrl; }
    return localStorage.getItem("ttc_api") || DEFAULT_API;
  } catch {
    return fromUrl || DEFAULT_API;
  }
}

export function storeApi(base) {
  try { localStorage.setItem("ttc_api", base); } catch { /* storage unavailable */ }
}

export async function apiGet(base, path, params = {}, signal) {
  const url = new URL(base.replace(/\/+$/, "") + path);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    const mixed = window.location.protocol === "https:" && base.startsWith("http:");
    throw new Error(
      mixed
        ? "This page is served over HTTPS but the API address uses HTTP, so the browser blocks the request. Use an HTTPS address for the API."
        : `Could not reach the API at ${base}. Check that the server is running (uvicorn ttc_weather.api:app) and the address above is correct.`
    );
  }
  if (!res.ok) {
    let detail = "";
    try { detail = (await res.json()).detail || ""; } catch { /* not json */ }
    throw new Error(`The API returned ${res.status}${detail ? ": " + detail : ""} for ${path}.`);
  }
  return res.json();
}
