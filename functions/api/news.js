// GET /api/news?symbol=AAPL  — Yahoo Finance RSS headline feed, parsed.
import { getText, cleanSymbol, json, err } from "./_lib.js";
const decode = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").trim();
export async function onRequestGet({ request }) {
  const symbol = cleanSymbol(new URL(request.url).searchParams.get("symbol") || "AAPL");
  try {
    const xml = await getText(`https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(symbol)}&region=US&lang=en-US`, { ttl: 300 });
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 15).map(([, b]) => ({
      title: decode(b.match(/<title>([\s\S]*?)<\/title>/)?.[1] || ""),
      link: decode(b.match(/<link>([\s\S]*?)<\/link>/)?.[1] || ""),
      pubDate: b.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() || "",
    })).filter((i) => i.title);
    return json({ symbol, items });
  } catch (e) { return err(e); }
}
