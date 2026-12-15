# Tapwell School

Study library for US845 Accounting & Finance at TUS Moylish. Live at **study.tapwell.ie**.

Plain static site: no build step. Netlify deploys `main` automatically.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Page shell and all styles |
| `app.js` | Routing, study modes, calculation generators |
| `data/modules.json` | Every module by semester, plus test dates shown on the home page |
| `data/<slug>.json` | A module's study pack (only modules with `"pack": true`) |
| `content/*.js` | Readable source for the newer packs; `node content/build.js` regenerates their JSON |
| `netlify/edge-functions/gate.js` | Shared-password login |
| `trading/` | Trading simulation library (own password, see below) |

## Adding a study pack

1. Create `data/<slug>.json` with `topics`, `questions`, `cards`, `calc`, `written`, `tests` (copy `econ06029.json` as the template).
2. In `modules.json`, set `"pack": true` on that module and list its `tests` (id, title, date `YYYY-MM-DD` or `YYYY-MM`, weight).
3. Commit to `main`.

Each topic says which study modes suit it (`modes`) and why (`why`). Each test picks which tabs it shows (`modes`): `mock`, `drill`, `cards`, `calc`, `written`, `notes`. Calculation drills are generators in `app.js` (`GEN`), referenced by id from a pack's `calc` list.

## Password

Set `SITE_PASSWORD` under Netlify → Site configuration → Environment variables, then redeploy. Changing it logs everyone out. If it's unset, the site is open. `/logout` signs you out.

## Trading library

`/trading/` is a separate library of finance simulators. The password `TRADING` (any case) opens only `/trading/`; the class password opens everything, and the study home has a small "Trading" link at the bottom left. To change it, set `TRADING_PASSWORD` in Netlify's environment variables.

The trading floor is led by **Tapwell Exchange** (`trading/exchange/`), the live class game, with five practice games underneath. Shared look and helpers live in `trading/arcade.css` and `trading/arcade.js` (sound effects, mute, best scores in localStorage under `arc.`, toasts, confetti).

### Tapwell Exchange (live, shared)

- **Server:** `netlify/functions/exchange.mjs` at `/trading/api/*` (behind the site gate), with `netlify/functions/lib/engine.mjs`. Data lives in Netlify Blobs, store `exchange`: `u/<key>` players, `t/<token>` logins, `mk/*` hourly market candles, `lb/<season>` leaderboard snapshots, `hof` hall of fame, `meta/secret` (random seed + PIN pepper, created on first use; never exposed).
- **Market:** $TUS, $PINT, $TAPWELL, $STUDY, one price every 10 s, the same for everyone. Each can move 10–20% in a day; once a week one gets a BREAKING story (12–25%, rumour 24 h before). Markets were relaunched on 15 Dec 2026 (blob prefix `mk2/`, players below `v: 2` reset once). Prices and news come from hashing the secret seed, so the page can't predict them. Mean-reverting to a level that drifts daily. Leverage 1–25x, fee 0.1% of size each way, liquidated at 90% loss of stake (checked lazily from candles).
- **Races:** one every 5 minutes (everyone's bets on the current race are public, blob `rb/<race>`), betting closes 15 s before the off, €10–€1,000 a bet, €2,000 a race. The bookie prices with an 18% margin and some error (`BOOK_ERR`), so careful form readers roughly break even and random bets lose ~13%.
- **Accounts:** name + 4-digit PIN (salted SHA-256 with the pepper), 8 wrong PINs locks for 10 minutes. Writes use ETag conditional saves, so simultaneous requests can't double-spend.
- **Seasons:** Autumn (1 Sep to 15 Jan) and Spring (16 Jan to 31 Aug). Players reset to €10,000 on their first visit of a new season; the last leaderboard snapshot becomes the hall of fame.
- **Requests:** the page polls `state` every 10 s only while visible, and pauses after 4 idle minutes. Netlify's free plan pauses the whole site when credits run out, so keep an eye on usage in the Netlify dashboard.
- **Local testing:** `@netlify/blobs` is the only dependency (`npm install`). The function exports `useStore(store)` so a test harness can swap in its own store with `get/set/del/keys`.

### Practice games (no money)

- `market-maker` Market Maker: quote bid/ask on dice, cards and Limerick rain; bots with personalities.
- `cook-the-books` Cook the Books: CFO tricks that borrow from next year; each explains the real accounting rule.
- `real-or-random` Real or Random?: real price windows vs random walks. Data in `real-or-random/data.json` (S&P 500 Shiller monthly, Brent, gold, VIX, GME/AMC 2021, AAPL, TSLA, dot-com tech) from public GitHub datasets.
- `fermi-fight` Fermi Fight: estimation with ranges, 1–4 players. Answers checked against CSO, DIGI, daa and other sources in Dec 2026; update stale ones (e.g. Dublin Airport passengers) yearly.
- `semester-survival` Semester Survival: budget roguelike; rough Limerick prices, minimum wage €14.15 (2026).

Add a game: copy a game folder, then add an entry to `GAMES` in `trading/index.html` (`fmt` formats its saved best score).

## Past papers (added Dec 2026)
Modules with `"papers": true` in `data/modules.json` get a past-paper section at `#<slug>--papers`.
Content lives in `content/papers/<slug>.js` (or `.json`): `areas`, `papers` (with question stems) and `parts`
(each question type, its Learn-it walkthrough, marking points and the years it appeared).
`node content/build.js` writes `data/<slug>.papers.json` and warns if a paper's parts don't add up to the question total.
The engine is `papers.js` (figures, guided calculations, full-paper mode, scores in localStorage).
The site is installable on iPhone: Share → Add to Home Screen (manifest + icons are let through the password gate).

### Semester 2 past papers (added Dec 2026)
- Quantitative Methods (ACCT 06055): Summer 2023/24, 2024/25
- Cost Accounting Fundamentals (ACCT 06069): Summer 2023/24, 2024/25
- Financial Accounting Fundamentals (ACCT 06049): Summer 2023/24, 2024/25 (Q1 compulsory via `required:[1]`)
- Intro to Macroeconomics (ECON 06030, Richard Boylan): Summer 2023/24, 2024/25
- Summer 2025/26 papers not yet available. Entrepreneurship and IT & Data Analysis have no exam papers.

### Themes and extras (Dec 2026)
- Light / Dark / Auto switch in every header (stored as `ts.theme`; Auto follows the device). Palette in `index.html` under `html[data-theme="dark"]`; the login page follows the same choice.
- Accent helpers: `--ab` (banner shade), `--abtn` (button shade), `--aink` (text on accent; dark on yellow and in dark mode).
- Home: "Pick up where you left off" (`ts.last`) and per-module progress bars from `pp.<slug>`.
- Module pages and the papers nav have "Random question" (untried first, then weakest), via `Papers.pick`.
