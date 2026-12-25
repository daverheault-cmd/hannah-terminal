// GET /api/filings?symbol=AAPL — recent SEC EDGAR filings (extension beyond Finch Terminal).
import { cleanSymbol, json, err } from "./_lib.js";
import { cikFor, secJSON } from "./_sec.js";
export async function onRequestGet({ request }) {
  const symbol = cleanSymbol(new URL(request.url).searchParams.get("symbol") || "AAPL");
  try {
    const { cik, title } = await cikFor(symbol);
    const d = await secJSON(`https://data.sec.gov/submissions/CIK${cik}.json`);
    const r = d.filings?.recent || {};
    const filings = (r.form || []).slice(0, 25).map((form, i) => ({
      form, filed: r.filingDate[i], reportDate: r.reportDate[i] || "",
      description: r.primaryDocDescription?.[i] || "",
      url: `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${(r.accessionNumber[i] || "").replaceAll("-", "")}/${r.primaryDocument[i]}`,
    }));
    return json({ symbol, cik, name: d.name || title, sic: d.sicDescription || "", filings });
  } catch (e) { return err(e); }
}
