// SEC EDGAR helpers (public, keyless; EDGAR requires a descriptive User-Agent).
import { getJSON, SEC_UA } from "./_lib.js";
let tickerMap = null, tickerMapAt = 0;
export async function cikFor(ticker) {
  if (!tickerMap || Date.now() - tickerMapAt > 86400000) {
    const d = await getJSON("https://www.sec.gov/files/company_tickers.json", { ttl: 86400, ua: SEC_UA });
    tickerMap = new Map(Object.values(d).map((c) => [c.ticker.toUpperCase(), c]));
    tickerMapAt = Date.now();
  }
  const hit = tickerMap.get(ticker.toUpperCase());
  if (!hit) throw new Error(`${ticker} not found in SEC ticker map (US filers only)`);
  return { cik: String(hit.cik_str).padStart(10, "0"), title: hit.title };
}
export const secJSON = (url) => getJSON(url, { ttl: 3600, ua: SEC_UA });
