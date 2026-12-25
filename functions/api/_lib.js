// Shared helpers. Delayed public data only; not investment advice.
export const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
export const SEC_UA = "HannahTerminal/1.0 (personal research; contact: daverheaultmuse@muse.ai)";

export async function getJSON(url, { ttl = 60, ua = UA } = {}) {
  const r = await fetch(url, {
    headers: { "User-Agent": ua, Accept: "application/json" },
    cf: { cacheTtl: ttl, cacheEverything: true },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).hostname}`);
  return r.json();
}
export async function getText(url, { ttl = 300, ua = UA } = {}) {
  const r = await fetch(url, { headers: { "User-Agent": ua }, cf: { cacheTtl: ttl, cacheEverything: true } });
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).hostname}`);
  return r.text();
}
export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30" } });
export const err = (e, status = 502) => json({ error: String(e?.message || e) }, status);
export const cleanSymbol = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9.^=\-]/g, "").slice(0, 15);

// One Yahoo chart call -> meta quote + OHLCV candles.
export async function yahooChart(symbol, range = "1d", interval = "5m") {
  const u = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;
  const d = await getJSON(u, { ttl: range === "1d" ? 30 : 300 });
  const r = d?.chart?.result?.[0];
  if (!r) throw new Error(`No data for ${symbol}`);
  const m = r.meta || {}, q = r.indicators?.quote?.[0] || {}, ts = r.timestamp || [];
  const candles = [];
  for (let i = 0; i < ts.length; i++) {
    if (q.close?.[i] == null) continue;
    candles.push({ time: ts[i], open: q.open[i], high: q.high[i], low: q.low[i], close: q.close[i], volume: q.volume?.[i] ?? 0 });
  }
  const prev = m.chartPreviousClose ?? m.previousClose ?? null;
  const price = m.regularMarketPrice ?? candles.at(-1)?.close ?? null;
  return {
    symbol: m.symbol || symbol, name: m.longName || m.shortName || symbol,
    exchange: m.fullExchangeName || m.exchangeName || "", currency: m.currency || "USD",
    price, prevClose: prev,
    change: price != null && prev ? price - prev : null,
    changePct: price != null && prev ? ((price - prev) / prev) * 100 : null,
    dayHigh: m.regularMarketDayHigh ?? null, dayLow: m.regularMarketDayLow ?? null,
    volume: m.regularMarketVolume ?? null,
    week52High: m.fiftyTwoWeekHigh ?? null, week52Low: m.fiftyTwoWeekLow ?? null,
    marketTime: m.regularMarketTime ?? null, candles,
  };
}
export const quoteOnly = ({ candles, ...rest }) => rest;
