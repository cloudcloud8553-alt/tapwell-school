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

The trading floor (Dec 2026 revamp) is an arcade of seven games plus the compound simulator. Shared look and helpers live in `trading/arcade.css` and `trading/arcade.js` (sound effects, mute, best scores in localStorage under `arc.`, toasts, confetti). Each game is `trading/<slug>/index.html` + `game.css` + `game.js`:

- `leverage` Leverage Roulette: live chart, 1–100x, liquidation, fees, "right but early".
- `market-maker` Market Maker: quote bid/ask on dice, cards and Limerick rain; bots with personalities.
- `bookie` The Bookie: set odds on a Galway race card; punters and a sharp syndicate; overround lessons.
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
