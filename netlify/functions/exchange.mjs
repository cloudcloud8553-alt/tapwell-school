// Tapwell Exchange API: accounts, the shared live market, races and the class leaderboard.
// Lives at /trading/api/*, behind the site's password gate. Data is kept in Netlify Blobs (store "exchange").
// The market and race results come from a secret seed in the store, so the page can't predict them.
import { getStore } from "@netlify/blobs";
import { createHash, randomBytes, randomUUID, randomInt } from "node:crypto";
import * as E from "./lib/engine.mjs";
import * as P from "./lib/poker.mjs";
import * as D from "./lib/daily.mjs";

export const config = { path: "/trading/api/*" };

/* ---------- storage ---------- */
// Netlify gives every request its own short-lived storage token, so the store must be opened per request.
// (Keeping one from an earlier request fails about an hour later with "Token expired".)
let STORE = null, TEST_STORE = null;
export const useStore = s => { TEST_STORE = s; }; // the local test harness swaps in its own store
const wrap = s => ({
  async get(k) { const r = await s.getWithMetadata(k, { type: "json" }); return r ? { data: r.data, etag: r.etag } : null; },
  async set(k, v, o = {}) { return s.setJSON(k, v, o); },
  async del(k) { return s.delete(k); },
  async keys(prefix) { const { blobs } = await s.list({ prefix }); return blobs.map(b => b.key); },
});
const openStore = () => { STORE = TEST_STORE || wrap(getStore({ name: "exchange", consistency: "strong" })); };
const S = () => STORE || (openStore(), STORE);

let SECRET = null;
async function secret() {
  if (SECRET) return SECRET;
  let m = await S().get("meta/secret");
  if (!m) {
    const b = randomBytes(16);
    await S().set("meta/secret", { seed: [0, 4, 8, 12].map(i => b.readUInt32LE(i)), pepper: randomBytes(16).toString("hex"), created: Date.now() }, { onlyIfNew: true });
    m = await S().get("meta/secret");
  }
  return (SECRET = m.data);
}

/* ---------- market ---------- */
const MK = "mk2/"; // v2 markets ($TUS, $PINT, $TAPWELL, $STUDY)
const HC = new Map(); // hour -> { c: candles per symbol, xs: log-prices at the start, x: at the end }
const TK = new Map(); // hour -> price arrays per symbol
let PTR = null; // last complete hour stored
const dayOf = h => Math.floor(h / 24);
async function loadDay(d) {
  const r = await S().get(`${MK}d${d}`);
  if (r) for (const [h, v] of Object.entries(r.data)) HC.set(+h, v);
}
async function ensureMarket(now) {
  const { seed } = await secret(), hNow = Math.floor(E.tickAt(now) / E.TPH);
  if (!PTR || PTR.h < hNow - 1) PTR = (await S().get(MK + "ptr"))?.data || { h: -1, x: E.x0() };
  if (PTR.h < hNow - 1) {
    const days = {}; let x = PTR.x;
    for (let h = PTR.h + 1; h <= hNow - 1; h++) {
      const { px, x: xe } = E.hourTicks(seed, h, x), v = { c: E.candleOf(px), xs: x, x: xe };
      HC.set(h, v); TK.set(h, px); (days[dayOf(h)] ||= {})[h] = v; x = xe;
    }
    for (const [d, hours] of Object.entries(days)) await mergeDay(d, hours);
    PTR = { h: hNow - 1, x };
    // never move the stored pointer backwards (two requests can be catching up at once)
    for (let i = 0; i < 6; i++) { const cur = await S().get(MK + "ptr"); if (cur && cur.data.h >= PTR.h) break;
      const w = await S().set(MK + "ptr", PTR, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); if (w.modified !== false) break; }
  }
  return hNow;
}
// add hours to a day's file without overwriting hours another request saved at the same moment
async function mergeDay(d, hours) {
  for (let i = 0; i < 6; i++) {
    const cur = await S().get(`${MK}d${d}`);
    const w = await S().set(`${MK}d${d}`, { ...(cur?.data || {}), ...hours }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (w.modified !== false) return;
  }
}
// an hour's candles; if one ever went missing from storage, rebuild it (the market is deterministic, so it comes out identical)
async function hourInfo(h) {
  if (!HC.has(h)) await loadDay(dayOf(h));
  if (!HC.has(h) && h >= 0 && PTR && h <= PTR.h) {
    const { seed } = await secret(), xs = h === 0 ? E.x0() : (await hourInfo(h - 1)).x;
    const { px, x } = E.hourTicks(seed, h, xs), v = { c: E.candleOf(px), xs, x };
    HC.set(h, v); await mergeDay(dayOf(h), { [h]: v }); await logErr("repair", new Error(`rebuilt missing market hour ${h}`));
  }
  return HC.get(h);
}
// all 360 prices of hour h (the current hour is computed in full but only ever served up to now)
async function hourPx(h, hNow) {
  if (TK.has(h) && h < hNow) return TK.get(h);
  const { seed } = await secret();
  const xs = h === hNow ? (PTR.h === h - 1 ? PTR.x : (await hourInfo(h - 1))?.x || E.x0()) : (await hourInfo(h)).xs;
  const { px } = E.hourTicks(seed, h, xs);
  if (h < hNow) { TK.set(h, px); if (TK.size > 60) TK.delete(TK.keys().next().value); }
  else TK.set("cur", { h, px });
  return px;
}
async function curPx(hNow) { const c = TK.get("cur"); return c && c.h === hNow ? c.px : hourPx(hNow, hNow); }
async function priceAt(si, k, hNow) { const h = Math.floor(k / E.TPH); const px = h === hNow ? await curPx(hNow) : await hourPx(h, hNow); return px[si][k - h * E.TPH]; }
// first tick in (from, to] where the price touches level (long: at or below, short: at or above)
async function firstCross(si, from, to, level, dir, hNow) {
  for (let h = Math.floor((from + 1) / E.TPH); h <= Math.floor(to / E.TPH); h++) {
    const a = Math.max(from + 1, h * E.TPH), b = Math.min(to, h * E.TPH + E.TPH - 1);
    if (h < hNow && a === h * E.TPH && b === a + E.TPH - 1) { const c = (await hourInfo(h)).c[si]; if (dir > 0 ? c[2] > level : c[1] < level) continue; }
    const px = h === hNow ? await curPx(hNow) : await hourPx(h, hNow);
    for (let k = a; k <= b; k++) { const p = px[si][k - h * E.TPH]; if (dir > 0 ? p <= level : p >= level) return k; }
  }
  return null;
}
async function marketView(now, since, hNow) {
  const { seed } = await secret(), k = E.tickAt(now), px = await curPx(hNow), off = k - hNow * E.TPH;
  const from = Math.max(0, since != null && since >= k - 359 && since <= k ? since + 1 : k - 359);
  const prev = hNow > 0 && from < hNow * E.TPH ? await hourPx(hNow - 1, hNow) : null;
  const full = since == null || Math.floor(since / E.TPH) !== hNow;
  const syms = [];
  for (let si = 0; si < E.SYMS.length; si++) {
    const t = []; for (let j = from; j <= k; j++) { const h = Math.floor(j / E.TPH); if (h < 0) continue; t.push(+(h === hNow ? px[si][j - h * E.TPH] : prev[si][j - h * E.TPH]).toPrecision(7)); }
    const o = { s: E.SYMS[si].s, what: E.SYMS[si].what, heat: E.SYMS[si].heat, dp: E.SYMS[si].dp, p: px[si][off], from, t };
    if (full) {
      const c = []; for (let h = Math.max(0, hNow - 24); h < hNow; h++) c.push((await hourInfo(h)).c[si].map(v => +v.toPrecision(7)));
      const cur = px[si].slice(0, off + 1); c.push([cur[0], Math.max(...cur), Math.min(...cur), cur[off]].map(v => +v.toPrecision(7)));
      o.c = c; o.d0 = hNow >= 24 ? (await hourInfo(hNow - 24)).c[si][0] : (hNow > 0 ? (await hourInfo(0)).c[si][0] : cur[0]);
    }
    syms.push(o);
  }
  // news from the last 24 hours (newest first)
  let news = null;
  if (full || since == null) { news = []; for (let j = k; j > k - 8640 && j >= 0 && news.length < 12; j--) for (let si = 0; si < E.SYMS.length; si++) { const n = E.newsAt(seed, si, j); if (n) news.push({ t: E.tickTime(j), s: E.SYMS[si].s, text: n.text, dir: n.dir, size: n.size, big: !!n.big, teaser: !!n.teaser }); } }
  else { news = []; for (let j = Math.max(since + 1, 0); j <= k; j++) for (let si = 0; si < E.SYMS.length; si++) { const n = E.newsAt(seed, si, j); if (n) news.push({ t: E.tickTime(j), s: E.SYMS[si].s, text: n.text, dir: n.dir, size: n.size, big: !!n.big, teaser: !!n.teaser }); } }
  return { k, h: hNow, full, syms, news };
}

/* ---------- races ---------- */
const RC = new Map();
async function card(r) { if (!RC.has(r)) { const { seed } = await secret(); const c = E.raceCard(seed, r); c.order = E.raceOrder(seed, c); RC.set(r, c); if (RC.size > 200) RC.delete(RC.keys().next().value); } return RC.get(r); }
async function raceView(now) {
  const r = E.raceIndex(now), c = await card(r), last = [], all = (await S().get(`rb/${r}`))?.data || [];
  for (let j = r - 1; j >= Math.max(0, r - 6); j--) { const p = await card(j); const w = p.H[p.order[0]]; last.push({ r: j, name: p.name, start: p.start, winner: w.n, silk: w.silk, odds: w.odds, order: p.order, H: p.H.map(h => ({ n: h.n, silk: h.silk, odds: h.odds })) }); }
  return { card: E.publicCard(c), closes: c.start - E.BET_CLOSE_MS, last, all };
}

/* ---------- poker tables ---------- */
const rand = n => randomInt(n); // cryptographically secure
const TBC = new Map();
async function readTable(id) { const r = await S().get(`pk/${id}`); const meta = P.TABLES.find(t => t.id === id); return { T: r ? r.data : P.newTable(id, meta.name), etag: r ? r.etag : null }; }
async function tableCached(id) { const c = TBC.get(id); if (c && Date.now() - c.t < 1500) return c.T; const { T } = await readTable(id); TBC.set(id, { t: Date.now(), T }); return T; }
// change a table safely: re-read and retry if someone else changed it at the same moment. fn returns a value, or { error }.
async function withTable(id, now, fn, { saveIfTicked = true } = {}) {
  for (let i = 0; i < 8; i++) {
    const { T, etag } = await readTable(id);
    let tk, out;
    try { tk = P.tick(T, now, rand); out = fn ? await fn(T) : null; } catch (e) { e.engine = true; throw e; }
    if (out && out.error) { if (tk.changed && saveIfTicked) await save(T, etag, tk); return out; }
    const dirty = tk.changed || (out && out.dirty);
    if (!dirty) { TBC.set(id, { t: Date.now(), T }); return out || {}; }
    if (await save(T, etag, tk)) { TBC.set(id, { t: Date.now(), T }); return out || {}; }
  }
  return { error: "The table is busy, try again." };
}
async function save(T, etag, tk) {
  const w = await S().set(`pk/${T.id}`, T, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
  if (w.modified === false) return false;
  for (const p of tk.payouts) await credit(p.key, p.amt, `Cashed out €${p.amt} from ${T.name}`);
  return true;
}
// pay chips back into a player's wallet (retrying if their record is busy)
async function credit(key, amt, text) {
  for (let i = 0; i < 8; i++) {
    const r = await loadUser(key); if (!r) return; const u = r.data;
    u.cash = Math.round((u.cash + amt) * 100) / 100; u.atTable = null; hist(u, { type: "poker", text, amt });
    if (await saveUser(u, r.etag)) return;
  }
}
const pokerChips = async u => { if (!u.atTable) return 0; try { return P.chipsOf(await tableCached(u.atTable), u.key); } catch (e) { await logErr("chips", e); return 0; } };
// a table whose state the engine can't handle: hand everyone back what they had on it (stack plus anything in an unfinished hand) and start it fresh
async function rescueTable(id, e) {
  await logErr(`table ${id}`, e);
  const meta = P.TABLES.find(t => t.id === id);
  for (let i = 0; i < 8; i++) {
    const r = await S().get(`pk/${id}`); if (!r) return;
    const T = r.data, H = T.hand, pay = [];
    (T.seats || []).forEach((s, j) => { if (!s || !s.key) return; let amt = +s.stack || 0;
      try { if (H && !H.ended && H.dealt && H.dealt[j]) amt += +H.contrib[j] || 0; } catch (x) {}
      if (amt > 0) pay.push({ key: s.key, amt }); });
    const F = P.newTable(id, meta.name); F.handNo = +T.handNo || 0; F.log = [{ t: Date.now(), text: "The table was reset after a glitch. Everyone's chips went back to their wallets." }];
    const w = await S().set(`pk/${id}`, F, { onlyIfMatch: r.etag }); if (w.modified === false) continue;
    TBC.delete(id);
    for (const p of pay) await credit(p.key, p.amt, `€${p.amt} back from ${meta.name} (table reset)`);
    return;
  }
}
// run a table operation; if the engine itself throws, rescue the table and try once more on the fresh one
async function safeTable(id, f) { try { return await f(); } catch (e) { if (!e.engine) throw e; await rescueTable(id, e); return f(); } }

/* ---------- users ---------- */
const keyOf = n => String(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
async function pinHash(pin, salt) { const { pepper } = await secret(); return createHash("sha256").update(`${salt}:${pin}:${pepper}`).digest("hex"); }
async function loadUser(key) { return S().get(`u/${key}`); }
async function saveUser(u, etag) { const r = await S().set(`u/${u.key}`, u, etag ? { onlyIfMatch: etag } : {}); return r.modified !== false; }
const hist = (u, e) => { u.hist.unshift({ t: Date.now(), ...e }); u.hist.length = Math.min(u.hist.length, 40); };
const fresh = (u, season) => { u.season = season; u.cash = E.START_CASH; u.pos = []; u.bets = []; u.stats = { trades: 0, liqs: 0, wins: 0, best: 0, races: 0, raceWins: 0 }; u.bk = { n: 0, last: 0 }; };

// bring a user up to date: new season, liquidations, settled races. Returns true if anything changed.
async function settle(u, now, hNow) {
  let ch = false; const sea = E.seasonOf(now), k = E.tickAt(now);
  if ((u.v || 1) < 2) { fresh(u, sea.id); u.v = 2; hist(u, { type: "season", text: "The Exchange relaunched with new markets: $TUS, $PINT, $TAPWELL and $STUDY. Everyone's back to €10,000." }); return true; }
  if (u.season !== sea.id) { (u.past ||= []).push({ season: u.season, eq: Math.round(await equity(u, now, hNow, true)) }); fresh(u, sea.id); hist(u, { type: "season", text: `New season: ${sea.label}. Everyone's back to €${E.START_CASH.toLocaleString("en-IE")}.` }); return true; }
  if (u.atTable && now - (u.atSince || 0) > 20000) { try { const T = await tableCached(u.atTable); if (!T.seats.some(x => x && x.key === u.key)) { u.atTable = null; ch = true; } } catch (e) { await logErr("settle-table", e); } }
  for (const p of u.pos.slice()) {
    const si = E.SYMS.findIndex(s => s.s === p.s), kx = await firstCross(si, p.chk ?? p.t0, k, p.liq, p.dir, hNow);
    if (kx != null) { u.pos = u.pos.filter(q => q !== p); u.stats.liqs++; hist(u, { type: "liq", text: `Liquidated: ${p.dir > 0 ? "long" : "short"} $${p.s} ${p.lev}x`, amt: -(p.m + p.fee), at: E.tickTime(kx) }); ch = true; }
    else if (p.chk !== k) { p.chk = k; ch = true; }
  }
  for (const b of u.bets.slice()) {
    if (E.raceStart(b.r) > now) continue;
    const c = await card(b.r), won = c.order[0] === b.h; u.bets = u.bets.filter(x => x !== b); u.stats.races++;
    if (won) { const pay = Math.round(b.s * E.dec(b.odds) * 100) / 100; u.cash += pay; u.stats.raceWins++; u.stats.best = Math.max(u.stats.best, pay - b.s); hist(u, { type: "win", text: `${c.H[b.h].n} won at ${b.odds}!`, amt: pay }); }
    else hist(u, { type: "lose", text: `${c.H[b.h].n} lost (${c.H[c.order[0]].n} won)`, amt: -b.s });
    ch = true;
  }
  return ch;
}
async function posValue(p, hNow, k) { const si = E.SYMS.findIndex(s => s.s === p.s), px = await priceAt(si, k, hNow); return { px, pnl: p.dir * p.m * p.lev * (px - p.entry) / p.entry }; }
async function equity(u, now, hNow, noSettle) {
  const k = E.tickAt(now); let eq = u.cash;
  for (const p of u.pos) { const { pnl } = await posValue(p, hNow, k); eq += Math.max(0, p.m + pnl); }
  for (const b of u.bets) eq += b.s;
  eq += await pokerChips(u);
  return eq;
}
async function meView(u, now, hNow) {
  const k = E.tickAt(now), pos = [];
  for (const p of u.pos) { const { px, pnl } = await posValue(p, hNow, k); pos.push({ ...p, px, pnl }); }
  return { name: u.name, av: u.av || null, cash: u.cash, eq: await equity(u, now, hNow), pos, bets: u.bets, hist: u.hist.slice(0, 25), stats: u.stats, bk: u.bk, past: u.past || [], atTable: u.atTable || null, chips: await pokerChips(u), streak: D.liveStreak(u, now) };
}

/* ---------- http ---------- */
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const bad = (msg, status = 400) => json({ error: msg }, status);
const errInfo = e => ({ msg: String((e && e.message) || e).slice(0, 300), at: String((e && e.stack) || "").split("\n").slice(1, 6).map(x => x.trim().replace(/^at /, "").replace(/\(?\/var\/task\//, "(")) });
// keep the last 25 problems so they can be read at /trading/api/diag
async function logErr(where, e) { console.error(where, e); try { const cur = await S().get("diag/err"); await S().set("diag/err", [{ t: Date.now(), where, ...errInfo(e) }, ...(cur?.data || [])].slice(0, 25)); } catch (x) {} }
async function auth(req) {
  const t = req.headers.get("x-ex-token"); if (!t || t.length > 64) return null;
  const ti = await S().get(`t/${t}`); if (!ti) return null;
  const u = await loadUser(ti.data.key); return u ? { u: u.data, etag: u.etag, token: t } : null;
}
// run a change against a user with optimistic locking, retrying if two requests collide
async function mutate(req, now, hNow, fn) {
  for (let i = 0; i < 4; i++) {
    const a = await auth(req); if (!a) return bad("Please log in again.", 401);
    const u = a.u; await settle(u, now, hNow);
    const out = await fn(u); if (out instanceof Response) return out;
    if (await saveUser(u, a.etag)) { const { _after, ...rest } = out || {}; if (_after) await _after(); return json({ ok: true, ...rest, me: await meView(u, now, hNow) }); }
  }
  return bad("Busy, try that again.", 409);
}

export default async function handler(req, context) {
  openStore(); // fresh token for this request
  const url = new URL(req.url), route = url.pathname.replace(/^\/trading\/api\/?/, "").replace(/\/$/, "");
  const now = Date.now();
  let body = {};
  if (req.method === "POST") { try { body = await req.json(); } catch (e) { return bad("Bad request."); } }
  if (route === "diag") return diag(now);
  try {
    const hNow = await ensureMarket(now);
    const season = E.seasonOf(now);

    if (route === "state") {
      const since = url.searchParams.has("since") ? +url.searchParams.get("since") : null;
      const out = { now, season, market: await marketView(now, since, hNow), race: await raceView(now) };
      const a = await auth(req);
      if (a) { if (await settle(a.u, now, hNow)) await saveUser(a.u, a.etag); out.me = await meView(a.u, now, hNow); }
      return json(out);
    }

    if (route === "register") {
      const name = String(body.name || "").trim().replace(/\s+/g, " "), pin = String(body.pin || ""), key = keyOf(name);
      if (!/^[\p{L}0-9 _.'-]{2,16}$/u.test(name) || key.length < 2) return bad("Names are 2–16 letters or numbers.");
      if (!/^\d{4}$/.test(pin)) return bad("Your PIN is 4 digits.");
      // the games are public now: at most 3 new accounts per network per day (the address is stored only as a hash)
      const ip = context?.ip || req.headers.get("x-nf-client-connection-ip");
      if (ip) { const { pepper } = await secret(), ik = `ip/${createHash("sha256").update(ip + pepper).digest("hex").slice(0, 20)}/${Math.floor(now / 86400000)}`, c = await S().get(ik);
        if ((c?.data?.n || 0) >= 3) return bad("Too many new accounts from this network today. Log in to an existing one.", 429);
        await S().set(ik, { n: (c?.data?.n || 0) + 1 }); }
      const salt = randomBytes(8).toString("hex"), token = randomUUID();
      const u = { v: 2, key, name, pin: { salt, h: await pinHash(pin, salt) }, created: now, tokens: [token], hist: [], fails: 0, lock: 0 };
      fresh(u, season.id); hist(u, { type: "join", text: `Welcome to the Exchange. Here's €${E.START_CASH.toLocaleString("en-IE")} to start.` });
      const w = await S().set(`u/${key}`, u, { onlyIfNew: true });
      if (w.modified === false) return bad("That name's taken. Pick another, or log in if it's you.", 409);
      await S().set(`t/${token}`, { key });
      return json({ ok: true, token, me: await meView(u, now, hNow) });
    }

    if (route === "login") {
      const key = keyOf(body.name || ""), r = key && await loadUser(key);
      if (!r) return bad("No account with that name.", 404);
      const u = r.data;
      if (u.lock > now) return bad(`Too many wrong PINs. Try again in ${Math.ceil((u.lock - now) / 60000)} min.`, 429);
      if (await pinHash(String(body.pin || ""), u.pin.salt) !== u.pin.h) {
        u.fails = (u.fails || 0) + 1; if (u.fails >= 8) { u.lock = now + 10 * 60000; u.fails = 0; }
        await saveUser(u, r.etag); return bad("Wrong PIN.", 403);
      }
      const token = randomUUID(); u.fails = 0; u.tokens = [token, ...(u.tokens || [])];
      for (const old of u.tokens.splice(5)) await S().del(`t/${old}`);
      await settle(u, now, hNow); await saveUser(u); await S().set(`t/${token}`, { key: u.key });
      return json({ ok: true, token, me: await meView(u, now, hNow) });
    }

    if (route === "logout") { const t = req.headers.get("x-ex-token"); if (t) await S().del(`t/${t}`); return json({ ok: true }); }

    if (route === "trade") return mutate(req, now, hNow, async u => {
      const si = E.SYMS.findIndex(s => s.s === body.s), lev = +body.lev, dir = +body.dir > 0 ? 1 : -1, m = Math.round(+body.stake * 100) / 100;
      if (si < 0 || !E.LEVS.includes(lev)) return bad("Pick a market and a leverage.");
      if (!(m >= 10)) return bad("Minimum stake is €10.");
      if (u.pos.length >= 8) return bad("Max 8 open positions. Close one first.");
      const fee = Math.round(m * lev * E.FEE * 100) / 100;
      if (m + fee > u.cash + 0.001) return bad("Not enough cash for that stake plus the fee.");
      const k = E.tickAt(now), px = await priceAt(si, k, hNow);
      const p = { id: randomBytes(4).toString("hex"), s: body.s, dir, lev, m, entry: px, t0: k, chk: k, liq: px * (1 - dir * E.MAINT / lev), fee };
      u.cash = Math.round((u.cash - m - fee) * 100) / 100; u.pos.push(p); u.stats.trades++;
      hist(u, { type: "open", text: `${dir > 0 ? "Long" : "Short"} $${p.s} ${lev}x at ${px.toPrecision(5)}`, amt: -(m + fee) });
      return { filled: px };
    });

    if (route === "close") return mutate(req, now, hNow, async u => {
      const p = u.pos.find(q => q.id === body.id); if (!p) return bad("That position is already closed (maybe liquidated).", 404);
      const k = E.tickAt(now), { px, pnl } = await posValue(p, hNow, k), fee = Math.round(p.m * p.lev * E.FEE * 100) / 100;
      const back = Math.max(0, p.m + pnl - fee), net = back - p.m - p.fee;
      u.cash = Math.round((u.cash + back) * 100) / 100; u.pos = u.pos.filter(q => q !== p);
      if (net > 0) { u.stats.wins++; u.stats.best = Math.max(u.stats.best, net); }
      hist(u, { type: "close", text: `Closed $${p.s} ${p.lev}x at ${px.toPrecision(5)} (${net >= 0 ? "+" : "−"}€${Math.abs(net).toFixed(2)} after fees)`, amt: back });
      return { closed: px, net };
    });

    if (route === "bet") return mutate(req, now, hNow, async u => {
      const r = E.raceIndex(now), c = await card(r), h = +body.h, s = Math.round(+body.stake);
      if (+body.r !== r) return bad("That race has gone. Bet on the next one.");
      if (now > c.start - E.BET_CLOSE_MS) return bad("Betting's closed. They're going behind the stalls.");
      if (!(h >= 0 && h < 6)) return bad("Pick a horse.");
      if (!(s >= 10 && s <= 1000)) return bad("Bets are €10 to €1,000.");
      const onRace = u.bets.filter(b => b.r === r).reduce((a, b) => a + b.s, 0);
      if (onRace + s > 2000) return bad("Max €2,000 on one race.");
      if (s > u.cash) return bad("Not enough cash.");
      u.cash -= s; u.bets.push({ r, h, s, odds: c.H[h].odds });
      hist(u, { type: "bet", text: `€${s} on ${c.H[h].n} at ${c.H[h].odds}`, amt: -s });
      return { _after: async () => { // add it to the race's public list of bets
        for (let i = 0; i < 5; i++) { const cur = await S().get(`rb/${r}`), list = cur?.data || []; list.push({ n: u.name, h, s, t: now });
          const w = await S().set(`rb/${r}`, list, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); if (w.modified !== false) break; } } };
    });

    if (route === "bankrupt") return mutate(req, now, hNow, async u => {
      if (u.pos.length || u.bets.length || u.atTable) return bad("Close your positions, leave any poker table and wait for your bets to finish first.");
      if (u.cash >= 500) return bad("You've still got money. Bankruptcy is for €500 or less.");
      if (now - (u.bk.last || 0) < 86400000) return bad("One bailout a day. Come back tomorrow.");
      u.cash = 2000; u.bk = { n: (u.bk.n || 0) + 1, last: now };
      hist(u, { type: "bankrupt", text: "Declared bankruptcy. The Exchange lends you €2,000. Everyone can see the 💸.", amt: 2000 });
      return {};
    });

    // profile picture: 13 small numbers (skin, face, hair, ...), drawn by /trading/avatar.js
    if (route === "profile") {
      const av = body.av;
      if (!Array.isArray(av) || av.length !== 13 || !av.every(x => Number.isInteger(x) && x >= 0 && x < 32)) return bad("That picture didn't save. Try again.");
      let table = null;
      const r = await mutate(req, now, hNow, async u => { const lk = D.lockedIn(u, av); if (lk) return bad(`🔒 ${lk.name} unlocks with: ${lk.need}.`); u.av = av; table = u.atTable || null; return {}; });
      if (r.status === 200 && table) { const a = await auth(req); if (a) await safeTable(table, () => withTable(table, now, T => { const s = T.seats.find(x => x && x.key === a.u.key); if (!s) return null; s.av = av; return { dirty: true }; })); }
      return r;
    }

    // what you've unlocked and your streak, for the face maker (no writes)
    if (route === "study") {
      const a = await auth(req); if (!a) return bad("Please log in again.", 401);
      const s = D.stats(a.u);
      const dq = a.u.dq && a.u.dq.day === D.today(now) ? a.u.dq : null;
      return json({ name: a.u.name, av: a.u.av || null, cash: a.u.cash, streak: D.liveStreak(a.u, now), best: s.best, days: s.days, correct: s.correct, perfect: s.perfect, unlocks: D.unlockList(a.u),
        today: dq ? { answered: dq.qs.filter(x => x.c != null).length, right: dq.right, earned: dq.earned, done: dq.done } : { answered: 0, right: 0, earned: 0, done: false } });
    }

    // Daily 10: today's questions (made on first visit of the day)
    if (route === "daily") {
      const { pepper } = await secret();
      return mutate(req, now, hNow, async u => { D.ensure(u, now, pepper); return { daily: D.view(u, now) }; });
    }
    if (route === "daily/answer") {
      const { pepper } = await secret(), i = body.i, c = body.c;
      let result = null;
      return mutate(req, now, hNow, async u => {
        if (D.ensure(u, now, pepper) || body.day !== u.dq.day) return json({ error: "It's a new day, so here's a fresh Daily 10.", daily: D.view(u, now) }, 409);
        const r = D.answer(u, now, i, c); if (r.error) return bad(r.error);
        if (r.pay) u.cash += r.pay;
        if (r.finished) hist(u, { type: "study", text: `Daily 10: ${u.dq.right}/${D.PER} right. +€${u.dq.earned}${u.dq.bonus ? ` (incl. €${u.dq.bonus} streak bonus)` : ""}`, amt: u.dq.earned });
        result = { correct: r.correct, pay: r.pay, fresh: r.fresh, finished: r.finished, again: !!r.again };
        return { result, daily: D.view(u, now) };
      });
    }

    if (route === "poker/tables") {
      const out = [];
      for (const t of P.TABLES) { await safeTable(t.id, () => withTable(t.id, now, null)); const T = await tableCached(t.id);
        out.push({ id: t.id, name: t.name, sb: T.sb, bb: T.bb, seats: T.seats.map(x => x ? { name: x.name, stack: x.stack, av: x.av || null } : null), playing: !!(T.hand && !T.hand.ended), handNo: T.handNo }); }
      const a = await auth(req);
      return json({ now, tables: out, min: P.MIN_BUY, max: P.MAX_BUY, cash: a ? a.u.cash : null, atTable: a ? a.u.atTable || null : null, av: a ? a.u.av || null : null, name: a ? a.u.name : null });
    }
    if (route === "poker/table") {
      const id = url.searchParams.get("id"); if (!P.TABLES.some(t => t.id === id)) return bad("No such table.", 404);
      const a = await auth(req); let T;
      const view = await safeTable(id, async () => { await withTable(id, now, t => { T = t; return null; }); try { return P.view(T, a ? a.u.key : null, now); } catch (e) { e.engine = true; throw e; } });
      return json({ now, table: view, cash: a ? a.u.cash : null });
    }
    if (route === "poker/join") {
      const id = body.id, buy = Math.round(+body.buyin);
      if (!P.TABLES.some(t => t.id === id)) return bad("No such table.", 404);
      if (!(buy >= P.MIN_BUY && buy <= P.MAX_BUY)) return bad(`Buy in for €${P.MIN_BUY.toLocaleString("en-IE")} to €${P.MAX_BUY.toLocaleString("en-IE")}.`);
      const r1 = await mutate(req, now, hNow, async u => {
        if (u.atTable) return bad("You're already sitting at a table. Leave it first.");
        if (buy > u.cash) return bad("Not enough cash in your wallet for that buy-in.");
        u.cash = Math.round((u.cash - buy) * 100) / 100; u.atTable = id; u.atSince = now; hist(u, { type: "poker", text: `Sat down at ${P.TABLES.find(t => t.id === id).name} with €${buy}`, amt: -buy });
        return {};
      });
      if (r1.status !== 200) return r1;
      const a = await auth(req), key = a.u.key, name = a.u.name;
      const out = await safeTable(id, () => withTable(id, now, T => {
        if (T.seats.some(x => x && x.key === key)) return { error: "You're already at this table." };
        let i = Number.isInteger(body.seat) && body.seat >= 0 && body.seat < P.SEATS && !T.seats[body.seat] ? body.seat : T.seats.findIndex(x => !x);
        if (i < 0) return { error: "That table's full." };
        T.seats[i] = { key, name, av: a.u.av || null, stack: buy, joined: now, timeouts: 0 }; T.log.unshift({ t: now, text: `${name} sits down with €${buy}` });
        if (!T.hand || T.hand.ended) T.next = Math.max(T.next, now + 2500);
        return { dirty: true, seat: i };
      }));
      if (out.error) { await credit(key, buy, `Buy-in refunded: ${out.error}`); return bad(out.error, 409); }
      return json({ ok: true, seat: out.seat });
    }
    if (route === "poker/act" || route === "poker/leave" || route === "poker/back") {
      const a = await auth(req); if (!a) return bad("Please log in again.", 401);
      const id = body.id, key = a.u.key; if (!P.TABLES.some(t => t.id === id)) return bad("No such table.", 404);
      let cash = 0;
      const out = await safeTable(id, () => withTable(id, now, T => {
        const i = T.seats.findIndex(x => x && x.key === key); if (i < 0) return { error: "You're not at this table." };
        if (route === "poker/act") { T.seats[i].timeouts = 0; const e = P.act(T, i, body.action, body.to, now); return e ? { error: e } : { dirty: true }; }
        if (route === "poker/back") { T.seats[i].sitOut = false; T.seats[i].timeouts = 0; return { dirty: true }; }
        const { amt } = P.leave(T, key, now); cash = amt; return { dirty: true };
      }));
      if (out.error) return bad(out.error, 409);
      if (route === "poker/leave") await credit(key, cash, `Left the table with €${cash}`);
      return json({ ok: true, cashed: route === "poker/leave" ? cash : undefined });
    }

    if (route === "leaderboard") {
      const key = `lb/${season.id}`, snap = await S().get(key);
      if (snap && now - snap.data.ts < 45000) return json({ ...snap.data, hof: (await S().get("hof"))?.data || [] });
      const rows = [];
      for (const k of await S().keys("u/")) {
        const r = await loadUser(k.slice(2)); if (!r) continue; const u = r.data;
        try {
          await settle(u, now, hNow); // evaluated for ranking only; each player saves their own record
          rows.push({ name: u.name, av: u.av || null, streak: D.liveStreak(u, now), eq: Math.round(await equity(u, now, hNow)), trades: u.stats.trades, liqs: u.stats.liqs, bk: u.bk.n || 0, best: Math.round(u.stats.best || 0), races: u.stats.races, open: u.pos.length });
        } catch (e) { await logErr(`leaderboard ${u.key}`, e); }
      }
      rows.sort((a, b) => b.eq - a.eq);
      const data = { ts: now, season, rows: rows.slice(0, 100), players: rows.length };
      await S().set(key, data);
      // hall of fame: the final standings of finished seasons
      const hof = (await S().get("hof"))?.data || [];
      for (const lk of await S().keys("lb/")) { const id = lk.slice(3); if (id === season.id || hof.some(x => x.id === id)) continue; const old = (await S().get(lk))?.data; if (old) hof.unshift({ id, label: old.season.label, top: old.rows.slice(0, 3) }); await S().set("hof", hof); }
      return json({ ...data, hof });
    }

    return bad("Not found.", 404);
  } catch (e) {
    await logErr(route, e);
    return bad(`Something went wrong on the Exchange. Try again. (${String((e && e.message) || e).slice(0, 90)})`, 500);
  }
}

// health check: runs every part of the Exchange on copies and reports what fails (no PINs, tokens or cards are shown)
async function diag(now) {
  const out = { now: new Date(now).toISOString(), checks: [] };
  const chk = async (name, f) => { try { out.checks.push({ name, ok: true, ...((await f()) || {}) }); } catch (e) { out.checks.push({ name, ok: false, ...errInfo(e) }); } };
  let hNow = null;
  await chk("secret", async () => { await secret(); });
  await chk("market clock", async () => { hNow = await ensureMarket(now); return { hour: hNow, ptr: PTR && PTR.h }; });
  if (hNow != null) {
    for (let d = 0; d <= dayOf(Math.max(0, hNow - 1)); d++) await chk(`market day ${d}`, async () => {
      const r = await S().get(`${MK}d${d}`), have = new Set(Object.keys(r?.data || {}).map(Number)), missing = [];
      for (let h = d * 24; h < Math.min(d * 24 + 24, hNow); h++) if (!have.has(h)) missing.push(h);
      return { hours: have.size, missing };
    });
    await chk("market view", async () => { await marketView(now, null, hNow); });
    await chk("races", async () => { await raceView(now); });
  }
  for (const t of P.TABLES) await chk(`table ${t.id}`, async () => {
    const { T } = await readTable(t.id), C = JSON.parse(JSON.stringify(T));
    P.tick(C, now, rand); P.view(C, null, now); C.seats.forEach(s => s && P.chipsOf(C, s.key));
    return { seated: T.seats.filter(Boolean).length, hand: T.hand ? { no: T.hand.no, stage: T.hand.stage, ended: T.hand.ended, toAct: T.hand.toAct } : null };
  });
  if (hNow != null) {
    let keys = []; await chk("user list", async () => { keys = await S().keys("u/"); return { users: keys.length }; });
    for (const k of keys) await chk(`user ${k.slice(2)}`, async () => {
      const r = await loadUser(k.slice(2)); if (!r) return { gone: true };
      const u = JSON.parse(JSON.stringify(r.data)); await settle(u, now, hNow); await equity(u, now, hNow);
      return { v: u.v || 1, pos: (u.pos || []).length, bets: (u.bets || []).length, atTable: u.atTable || null };
    });
  }
  await chk("error log", async () => ({ recent: (await S().get("diag/err"))?.data || [] }));
  out.ok = out.checks.every(c => c.ok);
  return json(out);
}
