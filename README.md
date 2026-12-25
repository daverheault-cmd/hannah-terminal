# Hannah Terminal

David's own Bloomberg-style terminal — extension of Finch Terminal. Free, no login,
public/read-only **delayed** data (Yahoo Finance + SEC EDGAR), labeled not investment advice.

## Layout (same pattern as kalshi-cloudflare)
- `public/index.html` — single-page amber terminal UI (Lightweight Charts via CDN)
- `functions/api/` — Cloudflare Pages Functions proxying public APIs server-side
  - `chart.js` GP candlesticks+volume 1D–5Y · `quotes.js` batch quotes · `search.js` ticker search
  - `markets.js` WEI indices / GC yield curve / FX / commodities / crypto
  - `news.js` TOP headlines (Yahoo RSS) · `filings.js` FIL SEC EDGAR filings
  - `fa.js` FA financials + ratios from SEC XBRL (Yahoo quoteSummary needs a crumb, so EDGAR instead)

## Commands
`AAPL GP` · `MSFT FA` · `NVDA FIL` · `AAPL TOP` · `WEI` · `GC` — or type a company name for search.
Watchlist persists in browser localStorage. Auto-refresh 60s, news 5min.

## Deploy (needs David's go-ahead — not deployed yet)
1. Create GitHub repo (e.g. `daverheault-cmd/hannah-terminal`), push this folder.
2. Cloudflare Pages → Connect to Git → that repo; build command empty,
   build output directory `public`, production branch `main`, automatic deployments on.
3. Site goes live at `https://hannah-terminal.pages.dev` (name permitting); pushes to `main` auto-deploy.

## Future options (skipped: need keys/accounts)
- FRED macro series (free API key) · ntfy price alerts (topic setup) · FinanceToolkit ratios (Python, server-side)
