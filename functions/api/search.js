// GET /api/search?q=apple
import { getJSON, json, err } from "./_lib.js";
export async function onRequestGet({ request }) {
  const q = (new URL(request.url).searchParams.get("q") || "").slice(0, 40);
  if (!q) return json({ quotes: [] });
  try {
    const d = await getJSON(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`, { ttl: 600 });
    return json({ quotes: (d.quotes || []).filter((x) => x.symbol).map((x) => ({
      symbol: x.symbol, name: x.longname || x.shortname || "", exchange: x.exchDisp || x.exchange || "",
      type: x.typeDisp || x.quoteType || "", sector: x.sectorDisp || x.sector || "",
    })) });
  } catch (e) { return err(e); }
}
