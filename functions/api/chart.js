// GET /api/chart?symbol=AAPL&range=1D|5D|1M|3M|6M|YTD|1Y|5Y
import { yahooChart, quoteOnly, cleanSymbol, json, err } from "./_lib.js";
const RANGES = { "1D": ["1d", "5m"], "5D": ["5d", "15m"], "1M": ["1mo", "1d"], "3M": ["3mo", "1d"], "6M": ["6mo", "1d"], YTD: ["ytd", "1d"], "1Y": ["1y", "1d"], "5Y": ["5y", "1wk"] };
export async function onRequestGet({ request }) {
  const u = new URL(request.url);
  const symbol = cleanSymbol(u.searchParams.get("symbol") || "AAPL");
  const [range, interval] = RANGES[(u.searchParams.get("range") || "6M").toUpperCase()] || RANGES["6M"];
  try {
    const d = await yahooChart(symbol, range, interval);
    if (range !== "1d") {
      // chartPreviousClose on longer ranges is the range-start close, not yesterday's.
      // Overlay the true day quote from a 1d call so change/% are day moves.
      const q = quoteOnly(await yahooChart(symbol, "1d", "5m"));
      Object.assign(d, q, { candles: d.candles });
    }
    return json(d);
  } catch (e) { return err(e); }
}
