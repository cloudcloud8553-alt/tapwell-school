/* Tapwell Exchange client. One shared live market + a race every 5 minutes + a class leaderboard.
   Talks to /trading/api/* (netlify/functions/exchange.mjs). Polls once per price tick (every 10 s, just after each new price
   is made), pauses when idle to save requests. New prices roll in smoothly but always land on the real server price. */
"use strict";
const { $, $$, esc, eur, sgn, num, pick, clamp, sfx, buzz, toast, confetti, wait } = A;
const app = $("#app");
const API = "/trading/api/", POLL = 10_000, IDLE = 4 * 60_000, START = 10_000;
const ICON = { market: "📈", races: "🐎", lb: "🏆", me: "👤" }, TABN = { market: "Market", races: "Races", lb: "Leaderboard", me: "Me" };
const TICK = 10_000, AFTER = 400, ROLL = 900; // prices are made every 10 s; ask 0.4 s after each one; numbers roll for 0.9 s
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const S = { tw: null, rng: null, token: A.store.get("ex.token", null), tab: A.store.get("ex.tab", "market"), sym: A.store.get("ex.sym2", "TAPWELL"), view: "1h", lev: A.store.get("ex.lev", 5),
  off: 0, k: null, h: null, syms: {}, news: [], race: null, me: null, season: null, lb: null, lbAt: 0, watchR: null, open: null, last: Date.now(), paused: false, timer: null, busy: false, anim: false, resultFor: null };

/* ---------- api ---------- */
async function api(path, body) {
  const r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", ...(S.token ? { "x-ex-token": S.token } : {}) }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  let j; try { j = await r.json(); } catch (e) { throw new Error("Your login to the site has expired. Reload the page."); }
  if (r.status === 401) { S.token = null; A.store.set("ex.token", null); S.me = null; authScreen(); throw new Error(j.error || "Please log in again."); }
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  return j;
}
const now = () => Date.now() + S.off;
const symOf = s => S.syms[s];
const fmtP = (p, s) => p == null ? "–" : p.toFixed((symOf(s) || { dp: 2 }).dp);
const pnlOf = (p, px) => p.dir * p.m * p.lev * (px - p.entry) / p.entry;
const ease = x => 1 - Math.pow(1 - x, 3);
// roll progress 0..1 (1 = settled on the real price)
const twE = () => { if (!S.tw || RM.matches) return 1; const x = (performance.now() - S.tw.t0) / ROLL; return x >= 1 ? 1 : ease(Math.max(0, x)); };
// the price shown for a symbol right now: rolling from the old real price to the new real price, then exactly the new one
const shownP = s => { const o = S.syms[s]; if (!o) return null; const e = twE(), a = S.tw && S.tw.from[s]; return e >= 1 || a == null ? o.p : a + (o.p - a) * e; };
const pc1 = v => { const r = Math.round(v * 1000) / 10; return (r === 0 ? 0 : r).toFixed(1); };
const mins = ms => { ms = Math.max(0, ms); const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; return `${m}:${String(s).padStart(2, "0")}`; };
const ago = t => { const d = (now() - t) / 1000; return d < 60 ? "now" : d < 3600 ? Math.floor(d / 60) + "m" : d < 86400 ? Math.floor(d / 3600) + "h" : Math.floor(d / 86400) + "d"; };

/* ---------- polling ---------- */
async function poll(full) {
  clearTimeout(S.timer); S.lastPoll = Date.now();
  try {
    const st = await api("state" + (!full && S.k != null ? `?since=${S.k}` : ""));
    ingest(st);
  } catch (e) { if (!/log in/i.test(e.message)) toast(esc(e.message)); }
  schedule();
}
function schedule() {
  clearTimeout(S.timer);
  if (document.hidden || S.paused || !S.token) return;
  if (Date.now() - S.last > IDLE) { S.paused = true; showPaused(); return; }
  S.timer = setTimeout(() => poll(false), nextPoll());
}
// wait until just after the next 10-second price tick (server clock), so each new price shows up the moment it exists.
// Never sooner than 2 s, so it's still one request per tick at most.
function nextPoll() { let d = TICK - (now() % TICK) + AFTER; if (d < 2000) d += TICK; return d; }
const msToTick = () => TICK - (now() % TICK);
function showPaused() { if ($(".paused")) return; const b = document.createElement("button"); b.className = "paused"; b.textContent = "⏸ Paused to save data · tap to go live"; b.onclick = () => { b.remove(); S.paused = false; S.last = Date.now(); poll(false); }; document.body.appendChild(b); }
["pointerdown", "keydown", "scroll"].forEach(ev => addEventListener(ev, () => { S.last = Date.now(); if (S.paused) { S.paused = false; const b = $(".paused"); if (b) b.remove(); poll(false); } }, { passive: true }));
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.me) { if (Date.now() - (S.lastPoll || 0) > 2000) poll(false); else schedule(); } else clearTimeout(S.timer); });

function ingest(st) {
  S.off = st.now - Date.now(); S.season = st.season;
  const m = st.market;
  const from = {}, grew = {}; for (const s in S.syms) { from[s] = shownP(s); grew[s] = S.syms[s].t.length; }
  for (const o of m.syms) {
    const cur = S.syms[o.s];
    if (m.full || !cur || o.from !== cur.from + cur.t.length) S.syms[o.s] = { ...o, t: o.t.slice() };
    else { cur.t.push(...o.t); cur.p = o.p; if (cur.t.length > 360) { cur.from += cur.t.length - 360; cur.t = cur.t.slice(-360); } if (cur.c && o.t.length) { const c = cur.c[cur.c.length - 1]; for (const v of o.t) { c[1] = Math.max(c[1], v); c[2] = Math.min(c[2], v); c[3] = v; } } }
  }
  if (m.full) S.news = m.news; else if (m.news.length) { S.news = [...m.news.reverse(), ...S.news].slice(0, 12); for (const n of m.news) { if (n.big) { toast(`🚨 <b>${esc(n.text)}</b>`, 7000); sfx("bell"); buzz([80, 60, 80]); } else if (n.teaser) { toast(`👀 ${esc(n.text)}`, 6000); sfx("tick"); } else { toast(`📰 ${esc(n.text)}`, 3500); sfx(n.dir > 0 ? "coin" : "bad"); } } }
  const lastK = S.k; S.k = m.k; S.h = m.h;
  // new price(s) since last time: roll from what's on screen to the real new price
  if (!m.full && lastK != null && m.k !== lastK) {
    const dir = {}; let any = false;
    for (const s in S.syms) { const o = S.syms[s]; if (from[s] != null && from[s] !== o.p) { dir[s] = o.p > from[s] ? 1 : -1; any = true; } }
    if (any) { S.tw = { from, dir, t0: performance.now(), slid: Object.fromEntries(Object.keys(S.syms).map(s => [s, grew[s] === S.syms[s].t.length])), range: S.rng }; startRoll(); }
  } else if (m.full) S.tw = null;
  // race finished since we last looked?
  const rc = st.race;
  if (S.watchR != null && rc.card.r > S.watchR) { const res = rc.last.find(x => x.r === S.watchR); if (res) raceFinished(res); }
  S.watchR = rc.card.r; S.race = rc;
  if (st.me) { const before = S.me; S.me = st.me; announce(before, st.me); }
  if (lastK !== null || m.full) update();
}
// toasts for things that happened while you weren't tapping (liquidations, race wins)
function announce(before, me) {
  if (!before) return;
  const seen = new Set(before.hist.map(h => h.t + h.text));
  for (const h of me.hist.slice().reverse()) {
    if (seen.has(h.t + h.text)) continue;
    if (h.type === "liq") { sfx("boom"); buzz([60, 40, 120]); toast(`💥 ${esc(h.text)}`, 4000); }
    if (h.type === "win" && !S.anim) { sfx("cash"); confetti(60); toast(`🏆 ${esc(h.text)} +${eur(h.amt)}`, 4000); }
  }
}

/* ---------- auth ---------- */
async function authScreen(mode = "join") {
  clearTimeout(S.timer);
  app.innerHTML = A.bar("Tapwell Exchange") + `<section class="intro">
    <span class="eyebrow">Live · one market for the whole class · ${S.season ? esc(S.season.label) + " season" : "semester seasons"}</span>
    <h1 class="title">Tapwell<br>Exchange</h1>
    <p class="lead">Everyone starts with €10,000 of fake money. Trade a live market that the whole class sees at once, bet on a race every 5 minutes, and climb the leaderboard. The leaderboard resets each semester.</p>
    <div class="panel glow auth">
      <div class="seg" role="tablist"><button aria-pressed="${mode === "join"}" data-m="join">New player</button><button aria-pressed="${mode === "login"}" data-m="login">I have an account</button></div>
      <label class="note" for="nm">Name on the leaderboard</label><input id="nm" maxlength="16" autocomplete="username" placeholder="e.g. Ciara K" value="${esc(A.store.get("ex.name", ""))}">
      <label class="note" for="pn">4-digit PIN</label><input id="pn" class="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="${mode === "join" ? "new-password" : "current-password"}" placeholder="••••">
      ${mode === "join" ? `<p class="note">Pick a new PIN just for this game. Don't use your bank card PIN.</p>` : ""}
      <p class="err" id="er"></p>
      <button class="btn big wide" id="go">${mode === "join" ? "Join the Exchange ▸" : "Log in ▸"}</button>
    </div>
    <div class="panel" id="prev"><div class="sec">Leaderboard</div><p class="note">Loading…</p></div>
    <p class="note">Fake money only. Nothing here is financial advice.</p>
  </section>`;
  $$("[data-m]").forEach(b => b.onclick = () => authScreen(b.dataset.m));
  const go = async () => {
    const name = $("#nm").value.trim(), pin = $("#pn").value.trim();
    if (name.length < 2) return ($("#er").textContent = "Pick a name (2–16 characters).");
    if (!/^\d{4}$/.test(pin)) return ($("#er").textContent = "Your PIN is 4 digits.");
    $("#go").disabled = true;
    try { const r = await api(mode === "join" ? "register" : "login", { name, pin }); S.token = r.token; A.store.set("ex.token", r.token); A.store.set("ex.name", name); S.me = r.me; sfx(mode === "join" ? "win" : "coin"); if (mode === "join") confetti(); start(); }
    catch (e) { $("#er").textContent = e.message; $("#go").disabled = false; sfx("bad"); }
  };
  $("#go").onclick = go; $("#pn").onkeydown = e => { if (e.key === "Enter") go(); };
  try { const lb = await api("leaderboard"); S.lb = lb; const p = $("#prev"); if (p) p.innerHTML = `<div class="sec">${esc(lb.season.label)} · ${lb.players} player${lb.players === 1 ? "" : "s"}</div>` + (lb.rows.length ? `<div class="lb">${lb.rows.slice(0, 5).map((r, i) => lbRow(r, i)).join("")}</div>` : `<p class="note">Nobody's joined yet. Be the first on the board.</p>`); } catch (e) {}
}

/* ---------- shell ---------- */
async function start() {
  S.k = null; S.syms = {};
  app.innerHTML = `<div id="paused"></div>` + A.bar("Tapwell Exchange") + `<div id="hd"></div><nav class="tabs" id="tabs" role="tablist">${Object.keys(TABN).map(t => `<button role="tab" data-t="${t}" aria-selected="${t === S.tab}"><span>${ICON[t]}</span>${TABN[t]}</button>`).join("")}<a href="/trading/poker/" class="tablink"><span>🃏</span>Poker</a></nav><main id="tab" class="stack"></main>`;
  $$("#tabs button[data-t]").forEach(b => b.onclick = () => { S.tab = b.dataset.t; A.store.set("ex.tab", S.tab); $$("#tabs button").forEach(x => x.setAttribute("aria-selected", x === b)); sfx("click"); S.anim = false; shell(); update(); if (S.tab === "lb") loadLb(true); scrollTo(0, 0); });
  await poll(true); shell(); update(); loadLb(true);
}
function shell() {
  const t = $("#tab"); if (!t) return;
  if (S.tab === "market") t.innerHTML = `<div id="brk"></div><div class="twocol"><div class="stack">
      <div class="syms" id="syms"></div>
      <div class="cbox"><canvas id="cv" aria-label="Live price chart"></canvas><span class="livedot" id="ldot" aria-hidden="true"></span><div class="nextbar" aria-hidden="true"><i id="nbf"></i></div><div class="ctop"><div class="nm" id="cnm"></div><div class="seg"><button data-v="1h" aria-pressed="${S.view === "1h"}">1H</button><button data-v="24h" aria-pressed="${S.view === "24h"}">24H</button></div></div></div>
      <div class="panel"><div class="sec">Newsflash</div><div class="newsline" id="news"></div></div></div>
    <div class="stack"><div class="panel glow ticket">
      <div class="sec" id="tsym"></div>
      <div><label>Leverage</label><div class="seg" id="lv">${[1, 2, 5, 10, 25].map(l => `<button data-l="${l}" aria-pressed="${l === S.lev}">${l}x</button>`).join("")}</div></div>
      <div><label for="stk">Stake (from your cash)</label><div class="stakein"><input id="stk" inputmode="decimal" placeholder="€" value="${A.store.get("ex.stk", 500)}"><span class="note" id="cash"></span></div></div>
      <div class="quick">${[[0.1, "10%"], [0.25, "25%"], [0.5, "50%"], [1, "Max"]].map(([v, l]) => `<button data-q="${v}">${l}</button>`).join("")}</div>
      <div class="summ" id="tsum"></div>
      <div class="lsb"><button class="btn up" id="bl">▲ Long</button><button class="btn down" id="bs">▼ Short</button></div></div>
      <div class="panel"><div class="sec">Your positions</div><div class="plist" id="pos"></div></div></div></div>`;
  if (S.tab === "races") t.innerHTML = `<div class="twocol"><div class="panel glow race" id="race"></div><div class="stack"><div class="panel"><div class="sec">Your bets</div><div id="rbets"></div></div><div class="panel"><div class="sec">All bets on this race</div><div id="allb"></div></div><div class="panel"><div class="sec">Last results</div><div class="results" id="res"></div></div>
      <div class="lesson">Every price has the bookie's margin built in, so random bets lose about 15% in the long run. To win you need to spot a horse whose odds are bigger than its real chance: read the form figures, the stars and whether it likes today's going.</div></div></div>`;
  if (S.tab === "lb") t.innerHTML = `<div class="panel" id="lbp"><p class="note">Loading the leaderboard…</p></div>`;
  if (S.tab === "me") t.innerHTML = `<div id="mep" class="stack"></div>`;
  wire();
}
function wire() {
  if (S.tab === "market") {
    $$(".ctop .seg button").forEach(b => b.onclick = () => { S.view = b.dataset.v; $$(".ctop .seg button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
    $$("#lv button").forEach(b => b.onclick = () => { S.lev = +b.dataset.l; A.store.set("ex.lev", S.lev); $$("#lv button").forEach(x => x.setAttribute("aria-pressed", x === b)); sfx("click"); ticketSumm(); });
    $$(".quick button").forEach(b => b.onclick = () => { const c = S.me ? S.me.cash : 0, v = +b.dataset.q; $("#stk").value = Math.max(0, Math.floor(v === 1 ? c / (1 + S.lev * 0.001) : c * v)); sfx("click"); ticketSumm(); });
    $("#stk").oninput = () => { A.store.set("ex.stk", $("#stk").value); ticketSumm(); };
    $("#bl").onclick = () => trade(1); $("#bs").onclick = () => trade(-1);
    const cv = $("#cv"); if (cv) new ResizeObserver(() => draw()).observe(cv);
  }
}

/* ---------- update (every poll) ---------- */
function update() {
  header();
  if (S.tab === "market") updMarket();
  if (S.tab === "races") updRaces();
  if (S.tab === "lb") updLb();
  if (S.tab === "me") updMe();
}
function header() {
  const me = S.me, h = $("#hd"); if (!me || !h) return;
  const ch = me.eq - START, rank = S.lb ? S.lb.rows.findIndex(r => r.name === me.name) + 1 : 0;
  h.innerHTML = `<div class="xhead"><div class="who"><small>${esc(me.name)} · net worth</small><span class="eq ${me.eq >= START ? "up" : "down"}">${eur(me.eq)}</span><span class="chg ${ch >= 0 ? "up" : "down"}">${sgn(ch)} (${pc1(ch / START)}%)</span></div>
    ${rank ? `<button class="rankb" id="rk" aria-label="Your rank">${rank === 1 ? "👑" : ""}<b>#${rank}</b><span>OF ${S.lb.players}</span></button>` : ""}</div>`;
  const rk = $("#rk"); if (rk) rk.onclick = () => $('#tabs [data-t="lb"]').click();
}

/* ---------- market ---------- */
function updMarket() {
  const sy = $("#syms"); if (!sy) return;
  const rolling = twE() < 1;
  sy.innerHTML = Object.values(S.syms).map(o => { const sp = shownP(o.s), ch = o.d0 ? sp / o.d0 - 1 : 0, fl = rolling && S.tw.dir[o.s] ? (S.tw.dir[o.s] > 0 ? " flup" : " fldn") : "";
    return `<button class="sy${fl}" data-s="${o.s}" aria-pressed="${o.s === S.sym}"><b>$${o.s}</b><span class="px" data-rs="${o.s}">${fmtP(sp, o.s)}</span><span class="ch ${ch >= 0 ? "up" : "down"}" data-rc="${o.s}">${ch >= 0 ? "▲" : "▼"}${Math.abs(ch * 100).toFixed(1)}%</span></button>`; }).join("");
  $$("#syms .sy").forEach(b => b.onclick = () => { S.sym = b.dataset.s; A.store.set("ex.sym2", S.sym); sfx("click"); updMarket(); });
  const o = symOf(S.sym); if (!o) return;
  const ch = o.d0 ? o.p / o.d0 - 1 : 0, fl = rolling && S.tw.dir[o.s] ? (S.tw.dir[o.s] > 0 ? " flup" : " fldn") : "";
  $("#cnm").innerHTML = `$${o.s} · ${esc(o.what)} · ${esc(o.heat)}<b class="${ch >= 0 ? "up" : "down"}${fl}" data-rs="${o.s}">${fmtP(shownP(o.s), o.s)}</b><span class="lv"><i></i><span id="nbt">${liveLabel()}</span></span>`;
  $("#tsym").textContent = `Trade $${o.s}`;
  $("#news").innerHTML = S.news.length ? S.news.map(n => `<div class="${n.big ? "big" : n.teaser ? "teaser" : ""}"><time>${ago(n.t)}</time><span>${esc(n.text)}</span><b class="${n.teaser ? "" : n.dir > 0 ? "up" : "down"}">$${n.s} ${n.teaser ? "👀" : (n.dir > 0 ? "▲" : "▼") + (n.size * 100).toFixed(0) + "%"}</b></div>`).join("") : `<div class="mut">Quiet day on the floor.</div>`;
  const bk = S.news.find(n => (n.big && now() - n.t < 6 * 3600000) || (n.teaser && now() - n.t < 24 * 3600000)), br = $("#brk");
  if (br) br.innerHTML = bk ? `<div class="breaking ${bk.teaser ? "rumour" : bk.dir > 0 ? "upb" : "downb"}"><span>${bk.teaser ? "👀 RUMOUR" : "🚨 BREAKING"} · ${ago(bk.t)}</span><b>${esc(bk.text.replace(/^(BREAKING|RUMOUR): /, ""))}</b>${bk.teaser ? "" : `<em>$${bk.s} ${bk.dir > 0 ? "▲" : "▼"}${(bk.size * 100).toFixed(0)}%</em>`}</div>` : "";
  const me = S.me;
  $("#cash").textContent = me ? `of ${eur(me.cash)}` : "";
  $("#pos").innerHTML = me && me.pos.length ? me.pos.map(p => { const px = (symOf(p.s) ? shownP(p.s) : null) ?? p.px, v = pnlOf(p, px), pc = v / p.m;
    return `<div class="pp"><div><div class="t"><span class="${p.dir > 0 ? "up" : "down"}">${p.dir > 0 ? "LONG" : "SHORT"}</span> $${p.s} ${p.lev}x</div><div class="s">${eur(p.m)} at ${fmtP(p.entry, p.s)} · liq ${fmtP(p.liq, p.s)}</div></div>
      <div class="v ${v >= 0 ? "up" : "down"}" data-pnl="${p.id}">${sgn(v)}<div class="s">${pc1(pc)}%</div></div><button class="btn sm amber" data-c="${p.id}" style="grid-column:1/-1">Close position</button></div>`; }).join("") : `<div class="empty">No open positions. Pick a market and go long (you think it'll rise) or short (you think it'll fall).</div>`;
  $$("#pos [data-c]").forEach(b => b.onclick = () => closePos(b.dataset.c, b));
  ticketSumm(); draw();
}
// the roll: for ~0.9 s after a new price, update the tagged numbers and the chart every frame, then settle on the real values
function startRoll() { if (RM.matches || S.rolling) return; S.rolling = true; const f = () => { paint(); if (twE() < 1) requestAnimationFrame(f); else { S.rolling = false; paint(); } }; requestAnimationFrame(f); }
function paint() {
  if (S.tab !== "market") return;
  $$("[data-rs]").forEach(el => { el.textContent = fmtP(shownP(el.dataset.rs), el.dataset.rs); });
  $$("[data-rc]").forEach(el => { const o = symOf(el.dataset.rc); if (!o) return; const ch = o.d0 ? shownP(o.s) / o.d0 - 1 : 0; el.className = "ch " + (ch >= 0 ? "up" : "down"); el.textContent = (ch >= 0 ? "▲" : "▼") + Math.abs(ch * 100).toFixed(1) + "%"; });
  if (S.me) $$("[data-pnl]").forEach(el => { const p = S.me.pos.find(q => String(q.id) === el.dataset.pnl); if (!p || !symOf(p.s)) return; const v = pnlOf(p, shownP(p.s)); el.className = "v " + (v >= 0 ? "up" : "down"); el.innerHTML = `${sgn(v)}<div class="s">${pc1(v / p.m)}%</div>`; });
  draw();
}
const liveLabel = () => S.paused ? "paused" : `LIVE · next price in ${Math.max(1, Math.ceil(msToTick() / 1000))}s`;
// the slim bar under the chart fills up over the 10 s until the next price
let nbLast = 0;
setInterval(() => {
  if (S.tab !== "market" || document.hidden) return;
  const f = $("#nbf"), t = $("#nbt"); if (!f) return;
  const frac = S.paused ? 0 : 1 - msToTick() / TICK;
  f.style.transition = frac < nbLast ? "none" : ""; f.style.width = (frac * 100).toFixed(1) + "%"; nbLast = frac;
  if (t) t.textContent = liveLabel();
}, 250);
function ticketSumm() {
  const o = symOf(S.sym), el = $("#tsum"); if (!o || !el) return;
  const m = +$("#stk").value || 0, lev = S.lev, fee = m * lev * 0.001, lq = 0.9 / lev;
  el.innerHTML = `<span>Size <b>${eur(m * lev)}</b></span><span>Fee <b>${eur(fee, 2)}</b> each way</span><span>Liquidated if it moves <b class="down">${(lq * 100).toFixed(lq < 0.1 ? 1 : 0)}%</b> against you</span>`;
}
async function trade(dir) {
  if (S.busy) return; const m = +$("#stk").value;
  if (!(m >= 10)) return toast("Minimum stake is €10.");
  S.busy = true; $("#bl").disabled = $("#bs").disabled = true;
  try { const r = await api("trade", { s: S.sym, dir, lev: S.lev, stake: m }); S.me = r.me; sfx(dir > 0 ? "buy" : "sell"); buzz(15); toast(`${dir > 0 ? "▲ Long" : "▼ Short"} $${S.sym} ${S.lev}x filled at <b>${fmtP(r.filled, S.sym)}</b>`); update(); }
  catch (e) { toast(esc(e.message)); sfx("bad"); }
  S.busy = false; const a = $("#bl"), b = $("#bs"); if (a) a.disabled = b.disabled = false;
}
async function closePos(id, btn) {
  if (S.busy) return; S.busy = true; if (btn) btn.disabled = true;
  try { const r = await api("close", { id }); S.me = r.me; if (r.net >= 0) { sfx("cash"); toast(`Banked <b class="up">${sgn(r.net, 2)}</b> after fees`); } else { sfx("sell"); toast(`Closed for <b class="down">${sgn(r.net, 2)}</b> after fees`); } update(); }
  catch (e) { toast(esc(e.message)); sfx("bad"); poll(false); }
  S.busy = false;
}
function draw() {
  const cv = $("#cv"), o = symOf(S.sym); if (!cv || !o) return;
  const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return;
  cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
  const W = r.width, H = r.height, pad = { l: 8, r: 62, t: 64, b: 22 };
  const pos = S.me ? S.me.pos.filter(p => p.s === o.s) : [];
  let lo, hi, n;
  if (S.view === "1h") { const t = o.t; lo = Math.min(...t); hi = Math.max(...t); n = t.length; }
  else { const c = o.c || []; lo = Math.min(...c.map(x => x[2])); hi = Math.max(...c.map(x => x[1])); n = c.length; }
  pos.forEach(p => { lo = Math.min(lo, p.entry); hi = Math.max(hi, p.entry); const span = hi - lo || o.p * 0.01; if (Math.abs(p.liq - o.p) < span * 1.5) { lo = Math.min(lo, p.liq); hi = Math.max(hi, p.liq); } });
  const mg = (hi - lo) * 0.1 || o.p * 0.005; lo -= mg; hi += mg;
  // while a new price rolls in, ease the scale from where it was so the chart doesn't jump
  const e = twE(), moving = e < 1 && S.tw && S.tw.dir[o.s] != null, sp = shownP(o.s), R0 = S.tw && S.tw.range;
  S.rng = { s: o.s, v: S.view, lo, hi };
  if (moving && R0 && R0.s === o.s && R0.v === S.view) { lo = R0.lo + (lo - R0.lo) * e; hi = R0.hi + (hi - R0.hi) * e; }
  const X = i => pad.l + (W - pad.l - pad.r) * (n <= 1 ? 1 : i / (n - 1)), Y = v => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
  g.clearRect(0, 0, W, H); g.font = "600 11px JetBrains Mono, monospace";
  for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3, y = Y(v); g.strokeStyle = "rgba(255,255,255,.05)"; g.beginPath(); g.moveTo(pad.l, y); g.lineTo(W - pad.r, y); g.stroke(); g.fillStyle = "#5d6785"; g.fillText(fmtP(v, o.s), W - pad.r + 6, y + 4); }
  if (S.view === "1h") {
    const t = o.t, up = t[t.length - 1] >= t[0], col = up ? "#1fe28a" : "#ff4d6d";
    // the newest point grows out of the previous one; if the window is full, everything slides left one slot as it does
    const sh = moving && S.tw.slid[o.s] ? 1 - e : 0, XS = i => X(i + sh), last = n - 1;
    let ex = X(last), ey = Y(t[last]);
    g.beginPath();
    if (moving && n > 1) { for (let i = 0; i < last; i++) i ? g.lineTo(XS(i), Y(t[i])) : g.moveTo(XS(i), Y(t[i])); ex = XS(last - 1) + (X(last) - X(last - 1)) * e; ey = Y(sp); g.lineTo(ex, ey); }
    else t.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)));
    g.lineWidth = 2.2; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 8; g.stroke(); g.shadowBlur = 0;
    liveDot(ex, ey, col);
    g.lineTo(ex, H); g.lineTo(moving ? XS(0) : X(0), H); g.closePath(); const gr = g.createLinearGradient(0, pad.t, 0, H); gr.addColorStop(0, up ? "rgba(31,226,138,.2)" : "rgba(255,77,109,.2)"); gr.addColorStop(1, "transparent"); g.fillStyle = gr; g.fill();
    g.fillStyle = "#5d6785"; g.fillText("60 min ago", pad.l + 2, H - 6); g.fillText("now", W - pad.r - 26, H - 6);
  } else {
    const c = o.c || [], bw = Math.max(3, (W - pad.l - pad.r) / n * 0.6);
    if (c.length) liveDot(X(n - 1), Y(sp), sp >= c[c.length - 1][0] ? "#1fe28a" : "#ff4d6d");
    c.forEach((k, i) => { if (i === c.length - 1 && moving) k = [k[0], Math.max(k[1], sp), Math.min(k[2], sp), sp]; const x = X(i), up = k[3] >= k[0]; g.strokeStyle = g.fillStyle = up ? "#1fe28a" : "#ff4d6d"; g.beginPath(); g.moveTo(x, Y(k[1])); g.lineTo(x, Y(k[2])); g.stroke(); const y1 = Y(Math.max(k[0], k[3])), y2 = Y(Math.min(k[0], k[3])); g.fillRect(x - bw / 2, y1, bw, Math.max(1.5, y2 - y1)); });
    g.fillStyle = "#5d6785"; g.fillText("24h ago", pad.l + 2, H - 6); g.fillText("now", W - pad.r - 26, H - 6);
  }
  const line = (v, c, lab, dash) => { const y = Y(v); if (y < pad.t - 10 || y > H) return; g.setLineDash(dash ? [6, 5] : []); g.strokeStyle = c; g.lineWidth = 1.3; g.beginPath(); g.moveTo(pad.l, y); g.lineTo(W - pad.r, y); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.fillRect(W - pad.r, y - 9, pad.r, 18); g.fillStyle = "#06121a"; g.font = "800 10px JetBrains Mono, monospace"; g.fillText(lab, W - pad.r + 4, y + 4); g.font = "600 11px JetBrains Mono, monospace"; };
  pos.forEach(p => { line(p.entry, "#3ad7ff", (p.dir > 0 ? "▲" : "▼") + p.lev + "x", false); line(p.liq, "#ff4d6d", "LIQ", true); });
  const y = Y(sp); g.fillStyle = "#ffc83d"; g.fillRect(W - pad.r + 6, y - 10, pad.r - 6, 20); g.fillStyle = "#1a1200"; g.font = "800 11px JetBrains Mono, monospace"; g.fillText(fmtP(sp, o.s), W - pad.r + 10, y + 4); // leaves room for the live dot
  function liveDot(x, y, col) { const d = $("#ldot"); if (!d) return; d.style.transform = `translate(${(cv.offsetLeft + x).toFixed(1)}px,${(cv.offsetTop + y).toFixed(1)}px)`; d.style.setProperty("--c", col); }
}

/* ---------- races ---------- */
let cdTimer = null;
function updRaces() {
  const box = $("#race"); if (!box || !S.race) return;
  if (!S.anim && (!box.dataset.r || +box.dataset.r !== S.race.card.r)) buildCard();
  const me = S.me, rb = $("#rbets");
  if (rb) { const bets = me ? me.bets : []; rb.innerHTML = bets.length ? `<div class="mybets">${bets.map(b => { const c = b.r === S.race.card.r ? S.race.card.H[b.h] : null; return `<span>${eur(b.s)} on ${c ? esc(c.n) : "#" + (b.h + 1)} @ ${b.odds}</span>`; }).join("")}</div>` : `<div class="empty">No bets on this race yet. Tap a horse.</div>`; }
  allBets(); results(); countdown();
}
function allBets() {
  const el = $("#allb"); if (!el || !S.race) return;
  const all = S.race.all || [], c = S.race.card, pot = all.reduce((a, b) => a + b.s, 0);
  if (!all.length) { el.innerHTML = `<div class="empty">Nobody's bet on this race yet. Be first.</div>`; return; }
  const by = c.H.map(h => ({ h, s: all.filter(b => b.h === h.i).reduce((a, b) => a + b.s, 0), n: all.filter(b => b.h === h.i).length })).filter(x => x.s).sort((a, b) => b.s - a.s);
  const top = by[0].s;
  el.innerHTML = `<p class="note" style="margin-bottom:8px">${all.length} bet${all.length === 1 ? "" : "s"} · <b style="color:var(--ink)">${eur(pot)}</b> in the pot</p>
    <div class="money">${by.map(x => `<div><span><span style="color:${x.h.silk}">●</span> ${esc(x.h.n)}</span><i style="width:${x.s / top * 100}%;background:${x.h.silk}"></i><b>${eur(x.s)}</b></div>`).join("")}</div>
    <div class="who">${all.slice().reverse().map(b => `<div><span>${esc(b.n)}${S.me && b.n === S.me.name ? " (you)" : ""}</span><span><span style="color:${c.H[b.h].silk}">●</span> ${esc(c.H[b.h].n)}</span><b>${eur(b.s)}</b></div>`).join("")}</div>`;
}
function results() {
  const rs = $("#res"); if (rs && S.race) rs.innerHTML = S.race.last.filter(l => !(S.anim && l.r === S.animR)).map(l => `<div><time>${new Date(l.start).toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" })}</time><span><span style="color:${l.silk}">●</span> <b>${esc(l.winner)}</b></span><span class="mono" style="color:var(--amber)">${l.odds}</span></div>`).join("");
}
function buildCard() {
  const box = $("#race"), c = S.race.card; box.dataset.r = c.r; S.open = null;
  box.innerHTML = `<div class="rhead"><div><span class="eyebrow">Ballybrit · going: ${esc(c.going)}</span><h2>${esc(c.name)}</h2></div><div class="cd" id="cd"></div></div>
    <div class="runners">${c.H.map(h => `<button class="rn" data-h="${h.i}" aria-expanded="false"><span class="silk" style="background:${h.silk}">${h.i + 1}</span>
      <div><h3>${esc(h.n)}</h3><div class="f">Form ${esc(h.form)} · <span class="st">${"★".repeat(h.stars)}${"☆".repeat(5 - h.stars)}</span></div><div class="nt">${esc(h.note)}</div></div>
      <div class="od">${h.odds}<small>${(100 / dec(h.odds)).toFixed(0)}%</small></div></button><div class="betslot" id="bs${h.i}"></div>`).join("")}</div>`;
  $$(".rn").forEach(b => b.onclick = () => openBet(+b.dataset.h));
}
const dec = s => s === "Evens" ? 2 : (([a, b]) => a / b + 1)(s.split("/").map(Number));
function openBet(i) {
  const c = S.race.card, h = c.H[i];
  $$(".rn").forEach(b => b.setAttribute("aria-expanded", +b.dataset.h === i && S.open !== i));
  $$(".betslot").forEach(x => x.innerHTML = "");
  if (S.open === i) { S.open = null; return; }
  S.open = i; sfx("click");
  let stake = A.store.get("ex.bet", 50);
  const slot = $("#bs" + i);
  const paint = () => { slot.innerHTML = `<div class="betbox"><div class="quick">${[10, 50, 100, 250, 500, 1000].map(v => `<button data-b="${v}" style="${v === stake ? "background:var(--g);color:#06121a;border-color:var(--g)" : ""}">€${v}</button>`).join("")}</div>
    <p class="note">€${stake} on ${esc(h.n)} at ${h.odds} returns <b style="color:var(--ink)">${eur(stake * dec(h.odds))}</b> if it wins.</p><button class="btn wide" id="pb">Place bet ▸</button></div>`;
    $$("[data-b]", slot).forEach(b => b.onclick = () => { stake = +b.dataset.b; A.store.set("ex.bet", stake); sfx("click"); paint(); });
    $("#pb").onclick = async () => { if (S.busy) return; S.busy = true; $("#pb").disabled = true;
      try { const r = await api("bet", { r: c.r, h: i, stake }); S.me = r.me; if (S.race.card.r === c.r) (S.race.all ||= []).push({ n: r.me.name, h: i, s: stake, t: now() }); sfx("coin"); toast(`Bet placed: €${stake} on ${esc(h.n)} at ${h.odds}`); S.open = null; $$(".betslot").forEach(x => x.innerHTML = ""); $$(".rn").forEach(b => b.setAttribute("aria-expanded", "false")); update(); }
      catch (e) { toast(esc(e.message)); sfx("bad"); const pb = $("#pb"); if (pb) pb.disabled = false; }
      S.busy = false; }; };
  paint();
}
function countdown() {
  const el = $("#cd"); if (!el || !S.race) return;
  const t = now(), c = S.race.card, toOff = c.start - t, toClose = S.race.closes - t;
  el.innerHTML = toClose > 0 ? `${mins(toOff)}<small>TO THE OFF</small>` : toOff > 0 ? `${mins(toOff)}<small>BETTING CLOSED</small>` : `<small>THEY'RE OFF</small>`;
  if (toClose <= 0) $$(".rn").forEach(b => b.disabled = true);
  if (toOff < -1500 && S.resultFor !== c.r) { S.resultFor = c.r; poll(false); } // fetch the result as soon as it's in
}
setInterval(() => { if (S.tab === "races") countdown(); }, 1000);

async function raceFinished(res) {
  const mine = (S.me ? S.me.bets : []).filter(b => b.r === res.r); // captured before the new state replaces them
  const won = mine.filter(b => b.h === res.order[0]).reduce((a, b) => a + b.s * dec(b.odds), 0), lost = mine.filter(b => b.h !== res.order[0]).reduce((a, b) => a + b.s, 0);
  if (S.tab !== "races") { if (S.me && S.me.bets.some(b => b.r === res.r)) toast(`🏇 ${esc(res.winner)} won the ${esc(res.name.split(" · ")[1] || "race")}`); return; }
  S.anim = true; S.animR = res.r; const box = $("#race"); if (!box) { S.anim = false; return; }
  const H = res.H.map((h, i) => ({ ...h, i })), order = res.order, T = 11000;
  // each horse's finishing time follows the real result; a bit of wobble gives lead changes on the way
  const fin = new Map(order.map((i, k) => [i, T * (1 + k * 0.05 + Math.random() * 0.012)]));
  const wig = H.map(() => [0.03 + Math.random() * 0.06, 1.2 + Math.random() * 2.2, Math.random() * 6]);
  const photo = fin.get(order[1]) - fin.get(order[0]) < T * 0.04;
  box.dataset.r = "";
  box.innerHTML = `<div class="rhead"><div><span class="eyebrow"><span class="livedot">●</span> Live from Ballybrit</span><h2>${esc(res.name)}</h2></div><div class="cd" id="rt">0.0<small>SECONDS</small></div></div>
    <div class="rtrack" id="trk">${H.map(h => `<div class="rl" id="rl${h.i}"><div class="rlab"><span class="silk" style="background:${h.silk}">${h.i + 1}</span><span class="rnm">${esc(h.n)}</span><span class="place" id="pl${h.i}"></span></div>
      <div class="rrun"><div class="rgrass"></div><div class="fline"></div><div class="rhorse" id="rh${h.i}"><span class="hs">🏇</span><span class="nb" style="background:${h.silk}">${h.i + 1}</span></div></div></div>`).join("")}</div>
    <div class="rpos" id="rpos"></div>
    <div class="panel comm" id="comm">And they're off at Ballybrit!</div>`;
  sfx("bell");
  const trk = $("#trk"), t0 = performance.now(), placed = []; let stage = 0;
  trk.classList.add("running");
  const posAt = (i, t) => { const k = Math.min(1, t / fin.get(i)), [a, f, ph] = wig[i]; return clamp(k + a * Math.sin(k * f * Math.PI + ph) * k * (1 - k) * 2.2, 0, 1); };
  await new Promise(done => { (function fr(nw) {
    if (!$("#trk")) return done();
    const t = nw - t0, P = H.map(h => posAt(h.i, t));
    H.forEach((h, j) => { const el = $("#rh" + h.i); if (!el) return; const run = el.parentElement, maxX = run.clientWidth - el.offsetWidth - 6;
      el.style.transform = `translateX(${P[j] * maxX}px)`;
      if (P[j] >= 1 && !placed.includes(h.i)) { placed.push(h.i); const k = placed.length; const lab = $("#pl" + h.i); lab.textContent = ["🥇 1st", "🥈 2nd", "🥉 3rd"][k - 1] || `${k}th`; lab.className = "place p" + k;
        $("#rl" + h.i).classList.add(k === 1 ? "win" : "placed"); el.classList.add("done");
        if (k === 1) { sfx("bell"); $("#comm").innerHTML = photo ? `📸 Photo finish... it's <b>${esc(h.n)}</b> by a nose!` : `🏆 <b>${esc(h.n)}</b> wins it at Ballybrit!`; } else if (k <= 3) sfx("tick"); }
    });
    const rk = H.map((h, j) => [h, P[j], placed.indexOf(h.i)]).sort((a, b) => (a[2] >= 0 && b[2] >= 0) ? a[2] - b[2] : a[2] >= 0 ? -1 : b[2] >= 0 ? 1 : b[1] - a[1]);
    $("#rpos").innerHTML = rk.map((x, k) => `<span class="${k === 0 ? "lead" : ""}"><b>${k + 1}</b> <i style="background:${x[0].silk}"></i>${esc(x[0].n)}</span>`).join("");
    $("#rt").innerHTML = `${Math.min(t, fin.get(order[0])) / 1000 < 10 ? "" : ""}${(Math.min(t, fin.get(order[0])) / 1000).toFixed(1)}<small>SECONDS</small>`;
    if (!placed.length) { const L = rk[0][0].n, C = rk[1][0].n, st = t > T * .8 ? 4 : t > T * .6 ? 3 : t > T * .38 ? 2 : t > T * .12 ? 1 : 0;
      if (st !== stage) { stage = st; $("#comm").textContent = [, `${L} breaks well and leads them round the turn.`, `${C} is making ground on the outside!`, `Into the final two furlongs, ${L} from ${C}!`, `Final furlong! ${L} and ${C} going head to head!`][st]; if (st >= 3) sfx("tick"); } }
    if (placed.length < H.length) requestAnimationFrame(fr); else setTimeout(done, 700); })(t0); });
  if (!$("#trk")) { S.anim = false; return; }
  trk.classList.remove("running");
  const w = H[order[0]]; S.animR = null; results();
  if (won) { sfx("cash"); confetti(); } else if (lost) sfx("lose");
  box.insertAdjacentHTML("beforeend", `<div class="podium pop">${order.slice(0, 3).map((i, k) => `<div class="pd p${k + 1}"><span>${["🥇", "🥈", "🥉"][k]}</span><span class="silk" style="background:${H[i].silk}">${i + 1}</span><b>${esc(H[i].n)}</b><em>${H[i].odds}</em></div>`).join("")}</div>
    <div class="stack pop">${won || lost ? `<div class="big-score ${won - lost >= 0 ? "up" : "down"}" style="font-size:40px">${won ? "+" + eur(won) : "−" + eur(lost)}</div>${won && lost ? `<p class="note">You also lost ${eur(lost)} on other horses.</p>` : ""}` : `<p class="note">You didn't have a bet on this one.</p>`}<button class="btn wide" id="nxr">Next race ▸</button></div>`);
  $("#nxr").onclick = () => { S.anim = false; box.dataset.r = ""; updRaces(); };
}

/* ---------- leaderboard ---------- */
async function loadLb(force) {
  if (!force && Date.now() - S.lbAt < 45000) return;
  S.lbAt = Date.now();
  try { S.lb = await api("leaderboard"); header(); if (S.tab === "lb") updLb(); } catch (e) {}
}
setInterval(() => { if (S.me && !document.hidden && !S.paused && (S.tab === "lb" || Date.now() - S.lbAt > 120000)) loadLb(false); }, 15000);
function lbRow(r, i) {
  const ch = r.eq - START, me = S.me && r.name === S.me.name;
  const badges = [r.liqs ? `💥${r.liqs}` : "", r.bk ? `💸${r.bk}` : "", r.trades ? `${r.trades} trade${r.trades === 1 ? "" : "s"}` : "", r.races ? `${r.races} bet${r.races === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
  return `<div class="lr ${me ? "me" : ""}"><span class="pos">${i + 1}</span><div class="lw">${AV.svg(AV.of(r.av, r.name), 36)}<div style="min-width:0"><div class="nm">${esc(r.name)}${me ? " (you)" : ""}</div><div class="bd">${r.streak ? `<span class="stk" title="${r.streak}-day Daily 10 streak">🔥${r.streak}</span> ` : ""}${badges || "Hasn't traded yet"}</div></div></div><div class="v">${eur(r.eq)}<small class="${ch >= 0 ? "up" : "down"}">${ch >= 0 ? "+" : ""}${pc1(ch / START)}%</small></div></div>`;
}
function updLb() {
  const p = $("#lbp"); if (!p || !S.lb) return; const lb = S.lb;
  const left = lb.season.ends - now(), days = Math.ceil(left / 86400000);
  p.innerHTML = `<div class="rhead"><div><span class="eyebrow">${lb.players} player${lb.players === 1 ? "" : "s"} · updates every minute</span><h2 style="font:400 24px var(--display);color:var(--g)">${esc(lb.season.label)} season</h2></div><div class="cd">${days}d<small>UNTIL RESET</small></div></div>
    <div class="lb" style="margin-top:12px">${lb.rows.map(lbRow).join("") || `<div class="empty">Nobody here yet.</div>`}</div>
    ${lb.hof && lb.hof.length ? `<div class="sec" style="margin-top:18px">Hall of fame</div>${lb.hof.map(h => `<div class="lr"><span class="pos">🏆</span><div><div class="nm">${esc(h.label)}</div><div class="bd">${h.top.map((r, i) => `${["🥇", "🥈", "🥉"][i]} ${esc(r.name)} ${eur(r.eq)}`).join(" · ")}</div></div><span></span></div>`).join("")}` : ""}`;
}

/* ---------- me ---------- */
function updMe() {
  const p = $("#mep"), me = S.me; if (!p || !me) return;
  const posVal = me.pos.reduce((a, q) => a + q.m + pnlOf(q, symOf(q.s)?.p ?? q.px), 0), betVal = me.bets.reduce((a, b) => a + b.s, 0), st = me.stats;
  const canBk = me.eq < 500 && !me.pos.length && !me.bets.length;
  p.innerHTML = `<div class="panel"><div class="face"><button class="facebtn" id="face" aria-label="Edit your profile picture">${AV.svg(AV.of(me.av, me.name), 64)}<span class="pen">✏️</span></button><div><b style="font:400 20px var(--display)">${esc(me.name)}</b><br><button class="lnk" id="face2">Edit your profile picture ▸</button></div></div>
      <a class="earn" href="/#daily"><i class="ei">📚</i><div class="et"><b>Earn with the Daily 10${me.streak ? ` · 🔥 ${me.streak}` : ""}</b><small>10 Semester 2 questions a day in the study library: €15 per right answer, streak bonuses and face unlocks.</small></div><i class="ea">▸</i></a></div>
    <div class="panel stack"><div class="sec">Your money</div>
      <div class="stats"><div class="stat"><span>Cash</span><b>${eur(me.cash)}</b></div><div class="stat"><span>In positions</span><b>${eur(posVal)}</b></div><div class="stat"><span>On races</span><b>${eur(betVal)}</b></div><div class="stat"><span>Net worth</span><b class="${me.eq >= START ? "up" : "down"}">${eur(me.eq)}</b></div></div>
      <div class="stats"><div class="stat"><span>Trades</span><b>${st.trades}</b></div><div class="stat"><span>Winning closes</span><b>${st.wins}</b></div><div class="stat"><span>Liquidated</span><b class="${st.liqs ? "down" : ""}">${st.liqs}</b></div><div class="stat"><span>Race bets</span><b>${st.races}</b></div><div class="stat"><span>Races won</span><b>${st.raceWins}</b></div><div class="stat"><span>Best win</span><b class="up">${eur(st.best)}</b></div></div>
      ${canBk ? `<div class="lesson" style="--g:var(--down);--g2:var(--down2)"><b>Skint?</b> You can declare bankruptcy once a day: the Exchange lends you €2,000 to keep playing, and everyone sees a 💸 next to your name.</div><button class="btn down" id="bk">Declare bankruptcy</button>` : ""}</div>
    <div class="panel"><div class="sec">History</div><div class="hist">${me.hist.map(h => `<div><span>${esc(h.text)}<time>${new Date(h.at || h.t).toLocaleString("en-IE", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</time></span>${h.amt != null ? `<b class="${h.amt >= 0 ? "up" : "down"}">${sgn(h.amt)}</b>` : "<b></b>"}</div>`).join("")}</div></div>
    ${me.past.length ? `<div class="panel"><div class="sec">Past seasons</div>${me.past.map(x => `<div class="summ"><span>${esc(x.season)}</span><b>${eur(x.eq)}</b></div>`).join("")}</div>` : ""}
    <div class="row"><button class="btn ghost" id="lo">Log out</button><a class="btn ghost" href="/trading/">Practice games</a></div>`;
  ["#face", "#face2"].forEach(q => $(q).onclick = async () => { const st = await api("study").catch(() => null);
    AV.editor(AV.of(me.av, me.name), async av => { const r = await api("profile", { av }); S.me = r.me; S.lbAt = 0; toast("Looking good 😎"); sfx("coin"); update(); }, st || {}); });
  const bk = $("#bk"); if (bk) bk.onclick = async () => { try { const r = await api("bankrupt", {}); S.me = r.me; sfx("coin"); toast("💸 €2,000 bailout received. Go easy this time."); update(); } catch (e) { toast(esc(e.message)); } };
  $("#lo").onclick = async () => { try { await api("logout", {}); } catch (e) {} S.token = null; A.store.set("ex.token", null); S.me = null; authScreen("login"); };
}

/* ---------- go ---------- */
(async () => {
  if (S.token) { try { await start(); return; } catch (e) {} }
  try { const st = await api("state"); S.season = st.season; } catch (e) {}
  authScreen(A.store.get("ex.name", "") ? "login" : "join");
})();
