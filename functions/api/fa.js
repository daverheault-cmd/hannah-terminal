// GET /api/fa?symbol=AAPL — key financials/ratios from SEC XBRL companyconcept (keyless).
// Yahoo quoteSummary needs a crumb, so FA is computed from EDGAR filings instead.
import { cleanSymbol, json, err } from "./_lib.js";
import { cikFor, secJSON } from "./_sec.js";
const TAGS = {
  revenue: ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues", "SalesRevenueNet"],
  netIncome: ["NetIncomeLoss"], epsDiluted: ["EarningsPerShareDiluted"],
  grossProfit: ["GrossProfit"], operatingIncome: ["OperatingIncomeLoss"],
  assets: ["Assets"], liabilities: ["Liabilities"], equity: ["StockholdersEquity"],
  cash: ["CashAndCashEquivalentsAtCarryingValue"], shares: ["WeightedAverageNumberOfDilutedSharesOutstanding"],
};
async function latestAnnual(cik, tags) {
  for (const tag of tags) {
    try {
      const d = await secJSON(`https://data.sec.gov/api/xbrl/companyconcept/CIK${cik}/us-gaap/${tag}.json`);
      const units = Object.values(d.units || {})[0] || [];
      const annual = units.filter((x) => x.form === "10-K" && x.fp === "FY" && x.val != null)
        .sort((a, b) => b.end.localeCompare(a.end));
      // dedupe by period end, newest filing wins
      const seen = new Map();
      for (const x of annual) if (!seen.has(x.end)) seen.set(x.end, x);
      const rows = [...seen.values()].slice(0, 5).reverse()
        .map((x) => ({ end: x.end, fy: x.fy, val: x.val }));
      if (rows.length) return { tag, label: d.label, rows };
    } catch { /* try next tag */ }
  }
  return null;
}
export async function onRequestGet({ request }) {
  const symbol = cleanSymbol(new URL(request.url).searchParams.get("symbol") || "AAPL");
  try {
    const { cik, title } = await cikFor(symbol);
    const entries = await Promise.all(Object.entries(TAGS).map(async ([k, tags]) => [k, await latestAnnual(cik, tags)]));
    const data = Object.fromEntries(entries);
    const last = (k) => data[k]?.rows.at(-1)?.val ?? null;
    const rev = last("revenue"), ni = last("netIncome"), gp = last("grossProfit"),
      oi = last("operatingIncome"), eq = last("equity"), li = last("liabilities"), as = last("assets");
    const ratios = {
      netMarginPct: rev && ni != null ? (ni / rev) * 100 : null,
      grossMarginPct: rev && gp != null ? (gp / rev) * 100 : null,
      operatingMarginPct: rev && oi != null ? (oi / rev) * 100 : null,
      roePct: eq && ni != null ? (ni / eq) * 100 : null,
      debtToEquity: eq && li != null ? li / eq : null,
      equityRatioPct: as && eq != null ? (eq / as) * 100 : null,
    };
    return json({ symbol, cik, name: title, source: "SEC EDGAR XBRL (annual 10-K)", data, ratios });
  } catch (e) { return err(e); }
}
