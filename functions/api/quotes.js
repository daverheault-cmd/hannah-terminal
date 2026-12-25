// GET /api/quotes?symbols=AAPL,MSFT,^GSPC  (max 40, parallel chart-meta quotes)
import { yahooChart, quoteOnly, cleanSymbol, json } from "./_lib.js";
export async function onRequestGet({ request }) {
  const syms = (new URL(request.url).searchParams.get("symbols") || "")
    .split(",").map(cleanSymbol).filter(Boolean).slice(0, 40);
  const out = await Promise.all(syms.map(async (s) => {
    try { return quoteOnly(await yahooChart(s, "1d", "5m")); }
    catch (e) { return { symbol: s, error: String(e.message || e) }; }
  }));
  return json({ quotes: out, asOf: new Date().toISOString() });
}
