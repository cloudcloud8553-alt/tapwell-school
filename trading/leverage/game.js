/* Leverage Roulette: 90 seconds on a live chart with up to 100x leverage.
   Price: random walk with volatility regimes and news jumps. Liquidation when losses hit 90% of margin.
   The lesson is in the numbers: fees on notional, liquidation distance = ~1/leverage, "right but early". */
"use strict";
const { $, $$, esc, eur, sgn, num, pick, rnd, gauss, clamp, sfx, buzz, toast, shake, confetti, store } = A;
const app = $("#app");
const SECS = 90, TICK = 100, FEE = 0.0006, MAINT = 0.9, START = 1000;
const LEVS = [1, 2, 5, 10, 25, 50, 100], SIZES = [[0.1, "10%"], [0.25, "25%"], [0.5, "50%"], [1, "All in"]];
const ASSETS = [
  { sym: "$SPUD", what: "meme coin", heat: "spicy 🌶🌶🌶", sig: 0.0016, news: 1 / 130, jump: 1.4, p0: 0.42 },
  { sym: "$CHIPCOIN", what: "crypto", heat: "hot 🌶🌶", sig: 0.0011, news: 1 / 200, jump: 1.0, p0: 64.2 },
  { sym: "$GUINNESS", what: "blue chip", heat: "mild 🌶", sig: 0.0006, news: 1 / 380, jump: 0.6, p0: 27.9 },
];
const NEWS = [
  [+1, "Elon tweets a potato emoji 🥔"], [+1, "{A} now accepted for Ryanair priority boarding"], [+1, "Lidl middle aisle sells out of {A} merch"],
  [+1, "Influencer with 9 followers calls {A} 'the next big thing'"], [+1, "{A} short squeeze: shorts getting cooked"], [+1, "Rumour: Central Bank buying {A} (it isn't)"],
  [-1, "Your Mam just bought {A}. The top is in."], [-1, "Whale dumps 40% of {A} supply"], [-1, "Exchange 'temporarily' pauses withdrawals"],
  [-1, "Central Bank: 'we are watching {A}'"], [-1, "{A} founder seen leaving Shannon airport with a large bag"], [-1, "Bug found: {A} smart contract is just a spreadsheet"],
];
const LIQ = ["Liquidated. The exchange thanks you for your donation.", "That wasn't a dip. That was a cliff.", "Your position has gone to live on a farm.",
  "Rekt. Even Drunk Darragh is embarrassed.", "The liquidation engine sends its regards.", "Margin call? No call. Just gone."];
const WIN = ["Money printer go brrr.", "Banked it. Don't get cocky.", "Profit. Your Mam would be proud (she'd also say put it in the credit union).", "Nice trade. Now do it 100 more times."];

let S = null, timer = null, raf = 0, cv = null, g = null;
let lev = store.get("lev.lev", 10), size = store.get("lev.size", 0.25);

intro();
function intro() {
  clearInterval(timer);
  const b = store.get("best.leverage", null);
  app.innerHTML = A.bar("Leverage Roulette") + `<section class="intro">
    <span class="eyebrow">You start with ${eur(START)} · ${SECS} seconds</span>
    <h1 class="title">Leverage<br>Roulette</h1>
    <p class="lead">Go long or short on a live price with up to 100x leverage. Make as much as you can before the bell. Try not to get liquidated.</p>
    <div class="how">
      <div><b>Long or short</b>Long wins if the price goes up, short wins if it goes down. Close whenever you like to bank it.</div>
      <div><b>Leverage</b>10x means a 1% move makes or loses 10% of your stake. 100x means 1% wipes you out.</div>
      <div><b>The red line</b>That's your liquidation price. Touch it and your stake is gone for good.</div>
      <div><b>Fees</b>Every trade costs 0.06% of the full position size. At 100x that's 6% of your stake each way.</div>
    </div>
    ${b != null ? `<p class="note">Your best: <b class="mono" style="color:var(--amber)">${eur(b)}</b></p>` : ""}
    <div class="row"><button class="btn big" id="go">Open the market ▸</button></div>
    <p class="note">Keyboard: ↑ long · ↓ short · space to close.</p>
  </section>`;
  $("#go").onclick = start;
}

function start() {
  sfx("bell");
  const a = pick(ASSETS);
  S = { a, p: a.p0, hist: [a.p0], t: 0, bal: START, pos: null, m: 1, jumpLeft: 0, jumpPer: 0, news: null, newsT: 0,
    trades: 0, wins: 0, liqs: [], fees: 0, peak: START, lowest: START, eqHist: [START], closed: [] };
  app.innerHTML = A.bar("Leverage Roulette") + `<div class="stack" style="padding-top:6px">
    <div class="hud"><div class="stat"><span>Equity</span><b id="eq">${eur(START)}</b></div><div class="stat"><span>Open P&amp;L</span><b id="pnl">–</b></div><div class="stat"><span>Time</span><b id="tm">${SECS}s</b></div></div>
    <div class="chartbox"><canvas id="cv" aria-label="Live price chart"></canvas><div id="newsbox"></div><div class="asset">${esc(a.sym)} · ${esc(a.what)} · ${a.heat}</div></div>
    <div id="posbox"></div>
    <div class="ctl" id="ctl"></div>
  </div>`;
  cv = $("#cv"); g = cv.getContext("2d"); sizeCanvas(); addEventListener("resize", sizeCanvas);
  drawControls(); timer = setInterval(tick, TICK); loop();
}
function sizeCanvas() { if (!cv) return; const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); g.setTransform(d, 0, 0, d, 0, 0); }

/* ---------- market ---------- */
function tick() {
  const a = S.a;
  if (Math.random() < 0.012) S.m = rnd(0.5, 2.2);
  let r = a.sig * S.m * gauss();
  if (!S.jumpLeft && Math.random() < a.news && S.t > 20) {
    const [dir, h] = pick(NEWS), size = dir * rnd(0.02, 0.055) * a.jump;
    S.jumpLeft = 6; S.jumpPer = Math.log(1 + size) / 6; S.news = { h: h.replace("{A}", a.sym), dir }; S.newsT = 28; showNews(); sfx(dir > 0 ? "coin" : "bad");
  }
  if (S.jumpLeft) { r += S.jumpPer; S.jumpLeft--; }
  S.p *= Math.exp(r); S.hist.push(S.p); S.t++;
  if (S.newsT && !--S.newsT) { S.news = null; showNews(); }
  const P = S.pos;
  if (P) {
    const pnl = pnlOf(P, S.p);
    if (pnl <= -MAINT * P.margin) liquidate();
  }
  const eq = equity(); S.peak = Math.max(S.peak, eq); S.lowest = Math.min(S.lowest, eq); if (S.t % 10 === 0) S.eqHist.push(eq);
  updateHud();
  if (S.t % 10 === 0 && S.t >= (SECS - 5) * 10 && S.t < SECS * 10) sfx("tick");
  if (S.t >= SECS * 10) return end("bell");
  if (!S.pos && S.bal < 5) return end("broke");
}
const pnlOf = (P, p) => P.dir * P.notional * (p - P.entry) / P.entry;
const equity = () => S.bal + (S.pos ? S.pos.margin + pnlOf(S.pos, S.p) : 0);
const liqPrice = P => P.entry * (1 - P.dir * MAINT / P.lev);

/* ---------- trading ---------- */
function open(dir) {
  if (!S || S.pos || S.done) return;
  const want = S.bal * size, margin = Math.min(want, S.bal / (1 + FEE * lev));
  if (margin < 1) return toast("Not enough left to trade.");
  const notional = margin * lev, fee = notional * FEE;
  S.bal -= margin + fee; S.fees += fee;
  S.pos = { dir, lev, margin, notional, entry: S.p, t: S.t, fee };
  S.trades++; sfx(dir > 0 ? "buy" : "sell"); buzz(15);
  drawControls(); updateHud();
}
function close(auto) {
  const P = S.pos; if (!P) return;
  const pnl = pnlOf(P, S.p), fee = P.notional * FEE;
  S.bal += P.margin + pnl - fee; S.fees += fee; S.pos = null;
  const net = pnl - fee - P.fee; S.closed.push(net); if (net > 0) S.wins++;
  if (!auto) { if (net > 0) { sfx("cash"); toast(`<span class="up">${sgn(net, 2)}</span> · ${esc(pick(WIN))}`); } else { sfx("sell"); toast(`<span class="down">${sgn(net, 2)}</span> · Fees included. Ouch.`); } }
  drawControls(); updateHud();
}
function liquidate() {
  const P = S.pos; S.pos = null;
  S.liqs.push({ dir: P.dir, entry: P.entry, t: S.t, lev: P.lev, lost: P.margin + P.fee }); S.closed.push(-(P.margin + P.fee));
  sfx("boom"); buzz([60, 40, 120]); shake($(".chartbox"));
  toast(`<span class="down">💥 −${eur(P.margin + P.fee, 2)}</span> · ${esc(pick(LIQ))}`, 3000);
  drawControls(); updateHud();
}

/* ---------- UI ---------- */
function drawControls() {
  const ctl = $("#ctl"), pb = $("#posbox"); if (!ctl) return;
  const P = S.pos;
  pb.innerHTML = P ? `<div class="panel glow pos" style="--g:${P.dir > 0 ? "var(--up)" : "var(--down)"}">
      <div class="stat"><span>Position</span><b class="${P.dir > 0 ? "up" : "down"}">${P.dir > 0 ? "LONG" : "SHORT"} ${P.lev}x</b></div>
      <div class="stat"><span>Stake</span><b>${eur(P.margin, 0)}</b></div>
      <div class="stat"><span>Size</span><b>${eur(P.notional, 0)}</b></div>
      <div class="stat"><span>Liq price</span><b class="down">${fmtP(liqPrice(P))}</b></div></div>` : "";
  ctl.innerHTML = P
    ? `<button class="btn big wide amber" id="cl">Close position · <span id="clp">${sgn(pnlOf(P, S.p), 2)}</span></button>`
    : `<div><label>Leverage</label><div class="seg" id="lv">${LEVS.map(l => `<button aria-pressed="${l === lev}" data-l="${l}">${l}x</button>`).join("")}</div></div>
       <div><label>Stake (of your ${eur(S.bal, 0)})</label><div class="seg" id="sz">${SIZES.map(([v, l]) => `<button aria-pressed="${v === size}" data-s="${v}">${l}</button>`).join("")}</div></div>
       <p class="note" id="liqnote"></p>
       <div class="lsbtns"><button class="btn up" id="lg">▲ Long</button><button class="btn down" id="sh">▼ Short</button></div>`;
  if (P) $("#cl").onclick = () => close();
  else {
    $$("#lv button").forEach(b => b.onclick = () => { lev = +b.dataset.l; store.set("lev.lev", lev); sfx("click"); drawControls(); });
    $$("#sz button").forEach(b => b.onclick = () => { size = +b.dataset.s; store.set("lev.size", size); sfx("click"); drawControls(); });
    $("#lg").onclick = () => open(1); $("#sh").onclick = () => open(-1);
    $("#liqnote").innerHTML = `At ${lev}x, a <b class="down">${(MAINT / lev * 100).toFixed(lev >= 50 ? 1 : 0)}%</b> move against you liquidates you. Fees: <b>${eur(S.bal * size * lev * FEE * 2, 2)}</b> round trip.`;
  }
}
const fmtP = p => p < 1 ? p.toFixed(4) : p < 100 ? p.toFixed(3) : p.toFixed(2);
function updateHud() {
  const eq = equity(), e = $("#eq"); if (!e) return;
  e.textContent = eur(eq, 0); e.className = eq >= START ? "up" : "down";
  const P = S.pos, pe = $("#pnl");
  if (P) { const v = pnlOf(P, S.p); pe.textContent = sgn(v, 0); pe.className = v >= 0 ? "up" : "down"; const c = $("#clp"); if (c) c.textContent = sgn(v, 2); }
  else { pe.textContent = "–"; pe.className = ""; }
  $("#tm").textContent = Math.max(0, Math.ceil(SECS - S.t / 10)) + "s";
}
function showNews() { const n = $("#newsbox"); if (!n) return; n.innerHTML = S.news ? `<div class="news ${S.news.dir < 0 ? "bad" : ""}">📰 ${esc(S.news.h)}</div>` : ""; }
document.addEventListener("keydown", e => {
  if (!S || S.done || e.target.closest("input")) return;
  if (e.key === "ArrowUp") { e.preventDefault(); open(1); } else if (e.key === "ArrowDown") { e.preventDefault(); open(-1); } else if (e.key === " ") { e.preventDefault(); close(); }
});

/* ---------- chart ---------- */
function loop() { draw(); if (S && !S.done) raf = requestAnimationFrame(loop); }
function draw() {
  if (!g || !cv) return;
  const W = cv.clientWidth, H = cv.clientHeight, N = clamp(S.hist.length, 60, 300), pad = { l: 8, r: 64, t: 54, b: 30 };
  const d = S.hist.slice(-N);
  let lo = Math.min(...d), hi = Math.max(...d);
  const P = S.pos;
  if (P) { lo = Math.min(lo, P.entry); hi = Math.max(hi, P.entry); const lq = liqPrice(P), span = Math.max(hi - lo, S.p * 0.004); if (Math.abs(lq - S.p) < span * 2.5) { lo = Math.min(lo, lq); hi = Math.max(hi, lq); } }
  const m = (hi - lo) * 0.12 || S.p * 0.002; lo -= m; hi += m;
  const X = i => pad.l + (W - pad.l - pad.r) * (i / (N - 1)), Y = v => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
  g.clearRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.05)"; g.lineWidth = 1; g.font = "600 11px JetBrains Mono, monospace"; g.fillStyle = "#5d6785";
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4, y = Y(v); g.beginPath(); g.moveTo(pad.l, y); g.lineTo(W - pad.r, y); g.stroke(); g.fillText(fmtP(v), W - pad.r + 6, y + 4); }
  const off = N - d.length, up = d[d.length - 1] >= d[0], col = up ? "#1fe28a" : "#ff4d6d";
  g.beginPath(); d.forEach((v, i) => { const x = X(i + off), y = Y(v); i ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.lineWidth = 2.5; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
  g.lineTo(X(N - 1), H - pad.b); g.lineTo(X(off), H - pad.b); g.closePath();
  const gr = g.createLinearGradient(0, pad.t, 0, H); gr.addColorStop(0, up ? "rgba(31,226,138,.22)" : "rgba(255,77,109,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fill();
  const line = (v, c, lab, dash) => { const y = Y(v); if (y < 0 || y > H) return; g.setLineDash(dash ? [6, 5] : []); g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(pad.l, y); g.lineTo(W - pad.r, y); g.stroke(); g.setLineDash([]);
    g.fillStyle = c; g.fillRect(W - pad.r, y - 9, pad.r, 18); g.fillStyle = "#06121a"; g.font = "800 10px JetBrains Mono, monospace"; g.fillText(lab, W - pad.r + 4, y + 4); };
  if (P) { line(P.entry, "#3ad7ff", "ENTRY", false); line(liqPrice(P), "#ff4d6d", "LIQ", true); }
  S.liqs.forEach(L => { const i = L.t - (S.t - d.length) - 1 + off; if (i >= 0 && i < N) { g.font = "16px sans-serif"; g.fillText("💥", X(i) - 8, Y(S.hist[L.t]) + 6); } });
  const lx = X(N - 1), ly = Y(S.p); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 16; g.beginPath(); g.arc(lx, ly, 4.5, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = col; g.fillRect(W - pad.r, ly - 10, pad.r, 20); g.fillStyle = "#06121a"; g.font = "800 11px JetBrains Mono, monospace"; g.fillText(fmtP(S.p), W - pad.r + 4, ly + 4);
}

/* ---------- end ---------- */
function end(why) {
  if (S.done) return; S.done = true; clearInterval(timer); cancelAnimationFrame(raf); draw();
  if (S.pos) close(true);
  const fin = S.bal, isBest = A.best("leverage", Math.round(fin)), pl = fin - START;
  const hold = (S.p / S.a.p0 - 1);
  // right but early: after a liquidation, did the price later go past the entry in the trade's favour?
  const early = S.liqs.filter(L => S.hist.slice(L.t).some(p => L.dir * (p - L.entry) / L.entry > 0.003)).length;
  const lostToLiq = S.liqs.reduce((s, L) => s + L.lost, 0), lossesTotal = -S.closed.filter(x => x < 0).reduce((s, x) => s + x, 0);
  const moved1 = (() => { let n = 0, base = S.hist[0]; for (const p of S.hist) if (Math.abs(p / base - 1) >= 0.01) { n++; base = p; } return n ? (S.hist.length / 10 / n) : null; })();
  sfx(pl > 0 ? "win" : why === "broke" ? "boom" : "lose"); if (pl > 0) confetti();
  const lessons = [];
  if (S.liqs.length) lessons.push(`You got liquidated <b>${S.liqs.length}</b> time${S.liqs.length > 1 ? "s" : ""}, losing <b>${eur(lostToLiq)}</b>.${early ? ` In <b>${early}</b> of those, the price later moved your way. You were right, just too early. With leverage, being early is the same as being wrong.` : ""}`);
  if (moved1) lessons.push(`${esc(S.a.sym)} moved 1% roughly every <b>${moved1.toFixed(0)} seconds</b>. At 100x, that's a liquidation every ${moved1.toFixed(0)} seconds you're on the wrong side.`);
  if (S.fees > 5) lessons.push(`You paid <b>${eur(S.fees, 2)}</b> in fees${lossesTotal > 0 ? `, which is ${Math.round(S.fees / lossesTotal * 100)}% of everything you lost` : ""}. Fees are charged on the full leveraged size, not your stake.`);
  lessons.push(`Doing nothing clever (buying at 1x and holding the whole round) would have made <b class="${hold >= 0 ? "up" : "down"}">${(hold * 100).toFixed(1)}%</b>.`);
  app.innerHTML = A.bar("Leverage Roulette") + `<section class="intro pop">
    ${why === "broke" ? `<div class="rekt">REKT</div><p class="lead" style="text-align:center">You ran out of money with ${Math.max(0, Math.ceil(SECS - S.t / 10))} seconds left.</p>` : `<span class="eyebrow">🔔 Closing bell</span>`}
    <div class="row" style="align-items:flex-end;gap:14px"><span class="big-score ${pl >= 0 ? "up" : "down"}" id="fin">${eur(0)}</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>
    <p class="lead">${pl >= 0 ? `Up <b class="up">${sgn(pl)}</b> from ${eur(START)}.` : `Down <b class="down">${sgn(pl)}</b> from ${eur(START)}.`} ${verdict(pl, S)}</p>
    <div class="stats"><div class="stat"><span>Trades</span><b>${S.trades}</b></div><div class="stat"><span>Winners</span><b>${S.wins}</b></div><div class="stat"><span>Liquidated</span><b class="${S.liqs.length ? "down" : ""}">${S.liqs.length}</b></div><div class="stat"><span>Fees</span><b>${eur(S.fees, 0)}</b></div><div class="stat"><span>Peak</span><b>${eur(S.peak, 0)}</b></div></div>
    <div class="stack">${lessons.map(l => `<div class="lesson">${l}</div>`).join("")}</div>
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>The real lesson:</b> leverage doesn't make you a better trader, it makes the same trade bigger. Liquidation distance is roughly 1 ÷ leverage, so at high leverage it's the <i>noise</i> that kills you, not being wrong about direction.</div>
    <div class="row"><button class="btn big" id="again">Play again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  A.countUp($("#fin"), fin, v => eur(v)); $("#again").onclick = start; scrollTo(0, 0);
}
function verdict(pl, S) {
  if (S.trades === 0) return "You didn't trade at all. Technically the best risk management on the floor.";
  if (pl > 1000) return "Absolute degenerate genius. Do not try this with real money.";
  if (pl > 200) return "Solid. The house didn't get you this time.";
  if (pl >= 0) return "Survived with your shirt on.";
  if (pl > -300) return "Paper cuts. The fees probably did more damage than the market.";
  if (pl > -900) return "That's going to leave a mark.";
  return "Total wipeout. This is why exchanges love 100x.";
}
