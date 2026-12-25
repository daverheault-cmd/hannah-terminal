// GET /api/markets — WEI world indices, yield curve, FX, commodities, crypto (delayed Yahoo).
import { yahooChart, quoteOnly, json } from "./_lib.js";
const GROUPS = {
  indices: [["^GSPC", "S&P 500"], ["^DJI", "Dow Jones"], ["^IXIC", "Nasdaq Comp"], ["^RUT", "Russell 2000"],
    ["^VIX", "VIX"], ["^FTSE", "FTSE 100"], ["^GDAXI", "DAX"], ["^FCHI", "CAC 40"], ["^N225", "Nikkei 225"],
    ["^HSI", "Hang Seng"], ["000001.SS", "Shanghai Comp"], ["^GSPTSE", "TSX Comp"]],
  yields: [["^IRX", "3M T-Bill"], ["^FVX", "5Y Treasury"], ["^TNX", "10Y Treasury"], ["^TYX", "30Y Treasury"]],
  fx: [["EURUSD=X", "EUR/USD"], ["GBPUSD=X", "GBP/USD"], ["USDJPY=X", "USD/JPY"], ["USDCAD=X", "USD/CAD"],
    ["AUDUSD=X", "AUD/USD"], ["DX-Y.NYB", "Dollar Index"]],
  commodities: [["GC=F", "Gold"], ["SI=F", "Silver"], ["CL=F", "WTI Crude"], ["BZ=F", "Brent Crude"],
    ["NG=F", "Nat Gas"], ["HG=F", "Copper"]],
  crypto: [["BTC-USD", "Bitcoin"], ["ETH-USD", "Ethereum"], ["SOL-USD", "Solana"]],
};
export async function onRequestGet() {
  const out = {};
  await Promise.all(Object.entries(GROUPS).map(async ([g, list]) => {
    out[g] = await Promise.all(list.map(async ([sym, label]) => {
      try { return { label, ...quoteOnly(await yahooChart(sym, "1d", "5m")) }; }
      catch { return { label, symbol: sym, error: true }; }
    }));
  }));
  return json({ ...out, asOf: new Date().toISOString(), note: "Delayed data. Not investment advice." });
}
