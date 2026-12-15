/* Real or Random?: two charts, one is a real market, one is a random walk. Pick the real one.
   Level 1: the fake is a normal random walk with the same volatility and trend.
   Level 2 (after 5 right): the fake reshuffles the real chart's own moves, so it has the same jumps.
   Level 3 (after 12): shorter windows. 3 lives, 10 seconds a pick. */
"use strict";
const { $, $$, esc, num, pick, R, rnd, shuffle, clamp, gauss, sfx, buzz, toast, confetti, wait } = A;
const app = $("#app");
const SECS = 10;
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let D = null, G = null, tmr = null;

fetch("data.json").then(r => r.json()).then(d => { D = d; intro(); }).catch(() => { app.innerHTML = A.bar("Real or Random?") + `<div class="panel">Couldn't load the price data. Check your connection and try again.</div>`; });
function intro() {
  const b = A.store.get("best.real-or-random", null);
  app.innerHTML = A.bar("Real or Random?") + `<section class="intro">
    <span class="eyebrow">3 lives · ${SECS} seconds a pick</span>
    <h1 class="title">Real or<br>Random?</h1>
    <p class="lead">One chart is a real market: stocks, oil, gold, the S&amp;P 500 going back to 1871. The other is a coin being flipped over and over. Tap the real one.</p>
    <div class="how">
      <div><b>Easy, right?</b>Real markets have trends, crashes, bubbles. Coins don't. Surely.</div>
      <div><b>Levels</b>After 5 right, the fake starts using the real chart's own moves, shuffled. Good luck.</div>
      <div><b>Why bother?</b>If you can't tell a real chart from a coin, be careful about "seeing patterns" in one.</div>
    </div>
    ${b != null ? `<p class="note">Your best: <b class="mono" style="color:var(--amber)">${b} right</b></p>` : ""}
    <div class="row"><button class="btn big" id="go">Show me the charts ▸</button></div>
    <p class="note">Real data: S&amp;P 500 (Shiller), Brent oil, gold, the VIX, and US stocks including GameStop and AMC in 2021.</p>
  </section>`;
  $("#go").onclick = () => { G = { score: 0, lives: 3, round: 0, seen: [] }; sfx("bell"); next(); };
}
const level = () => G.score >= 12 ? 3 : G.score >= 5 ? 2 : 1;
const fmtD = (n, f) => { const y = Math.floor(n / 10000), mo = Math.floor(n / 100) % 100; return f === "daily" ? `${Math.floor(n % 100)} ${MON[mo - 1]} ${y}` : `${MON[mo - 1]} ${y}`; };

function makeRound() {
  const lv = level();
  let s, i, j, cap = null;
  if (Math.random() < 0.4) { const f = pick(D.famous.filter(f => !G.seen.includes(f.cap)) .concat([]) ) || pick(D.famous); s = D.series.find(x => x.id === f.s); i = f.i; j = f.j; cap = f.cap; G.seen.push(f.cap); }
  else { // skip windows with lots of flat (unchanged) prices, like gold before 1971 when it was pegged at $35
    for (let tries = 0; tries < 40; tries++) { s = pick(D.series); const L = clamp(lv === 3 ? R(45, 80) : R(60, 130), 30, s.p.length - 2); i = R(0, s.p.length - L - 1); j = i + L;
      const w = s.p.slice(i, j + 1); if (w.slice(1).filter((p, k) => p === w[k]).length / L < 0.06) break; } }
  const real = s.p.slice(i, j + 1), lr = real.slice(1).map((p, k) => Math.log(p / real[k]));
  const mu = lr.reduce((a, b) => a + b, 0) / lr.length, sd = Math.sqrt(lr.reduce((a, b) => a + (b - mu) ** 2, 0) / lr.length) || 0.01;
  const steps = lv >= 2 ? shuffle(lr) : lr.map(() => mu + sd * gauss());
  const fake = [real[0]]; steps.forEach(r => fake.push(fake[fake.length - 1] * Math.exp(r)));
  const realLeft = Math.random() < 0.5;
  const move = real[real.length - 1] / real[0] - 1, hi = Math.max(...real), lo = Math.min(...real);
  return { s, real, fake, realLeft, cap, from: fmtD(s.d[i], s.freq), to: fmtD(s.d[j], s.freq), move, dd: lo / Math.max(...real.slice(0, real.indexOf(lo) + 1)) - 1, lv };
}

function next() {
  clearInterval(tmr);
  G.round++; const X = G.X = makeRound(); X.done = false;
  const lv = level();
  app.innerHTML = A.bar("Real or Random?") + `<div class="stack" style="padding-top:6px">
    <div class="rtop"><div class="stat"><span>Right</span><b>${G.score}</b></div><div class="stat"><span>Lives</span><b class="lives">${[0, 1, 2].map(k => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="${k < G.lives ? "#ff4d6d" : "#2a3350"}"/></svg>`).join("")}<span class="sr">${G.lives} lives</span></b></div><div class="stat"><span>Level</span><b>${lv}</b></div><div class="stat"><span>Time</span><b id="tm">${SECS}</b></div></div>
    <div class="tbar"><i id="tb" style="width:100%"></i></div>
    ${lv > 1 && G.lvShown !== lv ? `<div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>Level ${lv}!</b> ${lv === 2 ? "The fake now uses the real chart's own daily moves, just shuffled into a random order. Same jumps, same crashes, no memory." : "Shorter windows. Less to go on."}</div>` : ""}
    <p class="note" style="text-align:center">Which one is a real market?</p>
    <div class="pair"><button class="ch" id="c0"><canvas></canvas><span class="lbl">A</span></button><button class="ch" id="c1"><canvas></canvas><span class="lbl">B</span></button></div>
    <div id="after"></div>
  </div>`;
  G.lvShown = lv;
  const [a, b] = X.realLeft ? [X.real, X.fake] : [X.fake, X.real];
  drawChart($("#c0 canvas"), a); drawChart($("#c1 canvas"), b);
  $("#c0").onclick = () => answer(X.realLeft); $("#c1").onclick = () => answer(!X.realLeft);
  const t0 = Date.now();
  tmr = setInterval(() => { const left = SECS - (Date.now() - t0) / 1000; const tm = $("#tm"), tb = $("#tb"); if (!tm) return clearInterval(tmr);
    tm.textContent = Math.max(0, Math.ceil(left)); tb.style.width = clamp(left / SECS * 100, 0, 100) + "%"; tb.style.background = left < 3 ? "var(--down)" : "";
    if (left <= 3 && Math.abs(left - Math.round(left)) < 0.06) sfx("tick");
    if (left <= 0) { clearInterval(tmr); answer(null); } }, 100);
}

function answer(ok) {
  const X = G.X; if (X.done) return; X.done = true; clearInterval(tmr);
  const realEl = $(X.realLeft ? "#c0" : "#c1"), fakeEl = $(X.realLeft ? "#c1" : "#c0");
  realEl.classList.add("real"); fakeEl.classList.add(ok === false ? "wrong" : "fake");
  realEl.insertAdjacentHTML("beforeend", `<div class="tag"><b class="up">REAL: ${esc(X.s.name)}</b>${esc(X.from)} – ${esc(X.to)} · ${X.move >= 0 ? "+" : ""}${(X.move * 100).toFixed(0)}%</div>`);
  fakeEl.insertAdjacentHTML("beforeend", `<div class="tag"><b>🪙 RANDOM</b>${X.lv >= 2 ? "The real chart's moves, shuffled" : "A coin-flip walk with the same wobble"}</div>`);
  if (ok) { G.score++; sfx("coin"); buzz(15); } else { G.lives--; sfx(ok === null ? "bad" : "lose"); buzz([40, 30, 40]); A.shake($(".pair")); }
  const msg = ok ? pick(["Correct. Markets have memory, sometimes.", "Nailed it.", "Right! Your pattern-spotting works. This time.", "Correct. Bit of luck in there, be honest."]) : ok === null ? "Too slow! Hesitation is also a decision." : pick(["Nope. That was a coin.", "Wrong. The coin fooled you.", "That chart was pure randomness. Tells you something.", "The coin wins this round."]);
  $("#after").innerHTML = `<div class="panel pop stack"><p style="font-weight:700">${msg}</p>${X.cap ? `<div class="lesson">${esc(X.cap)}${X.dd < -0.25 ? ` Peak to bottom in this window: <b class="down">${(X.dd * 100).toFixed(0)}%</b>.` : ""}</div>` : `<p class="note">${esc(X.s.what)} · ${esc(X.s.freq)} prices.</p>`}
    <button class="btn big wide" id="nx">${G.lives > 0 ? "Next ▸" : "See how you did ▸"}</button></div>`;
  $("#nx").onclick = () => G.lives > 0 ? next() : end();
  $("#nx").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function drawChart(cv, d) {
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height, pad = 14, lo = Math.min(...d), hi = Math.max(...d);
  const X = i => pad + (W - 2 * pad) * i / (d.length - 1), Y = v => pad + 28 + (H - 2 * pad - 28) * (1 - (v - lo) / ((hi - lo) || 1));
  g.strokeStyle = "rgba(255,255,255,.05)"; for (let k = 1; k < 4; k++) { const y = pad + 28 + (H - 2 * pad - 28) * k / 4; g.beginPath(); g.moveTo(pad, y); g.lineTo(W - pad, y); g.stroke(); }
  g.beginPath(); d.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)));
  g.lineWidth = 2.2; g.strokeStyle = "#3ad7ff"; g.shadowColor = "#3ad7ff"; g.shadowBlur = 8; g.stroke(); g.shadowBlur = 0;
  g.lineTo(X(d.length - 1), H); g.lineTo(X(0), H); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(58,215,255,.18)"); gr.addColorStop(1, "rgba(58,215,255,0)"); g.fillStyle = gr; g.fill();
}

function end() {
  const S = G.score, played = G.round, isBest = A.best("real-or-random", S);
  const rate = played ? S / played : 0;
  sfx(S >= 8 ? "win" : "lose"); if (isBest) confetti();
  const verdict = rate >= 0.8 ? "Genuinely good. You can see the fingerprints of real markets: volatility that clusters, and trends that persist." : rate >= 0.62 ? "Better than a coin, but not by miles. Real markets are surprisingly close to random over short periods." : "About as good as flipping a coin to guess the coin. Which is the point.";
  app.innerHTML = A.bar("Real or Random?") + `<section class="intro pop">
    <span class="eyebrow">Out of lives</span>
    <div class="row" style="align-items:flex-end;gap:14px"><span class="big-score" id="fin">0</span><span class="note">right out of ${played}</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>
    <p class="lead">${(rate * 100).toFixed(0)}% hit rate. A blindfolded guess gets 50%. ${verdict}</p>
    <div class="lesson"><b>Random walk theory</b> says short-term price moves are close to unpredictable. That's why "head and shoulders" and "support levels" show up in coin-flip charts too, and why most active traders don't beat the index.</div>
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>But not totally random:</b> real markets have <i>volatility clustering</i> (calm periods and wild periods bunch together) and fat tails (crashes happen more often than a coin would allow). That's what level 2 tests: same moves, shuffled, so the clustering disappears.</div>
    <div class="row"><button class="btn big" id="again">Play again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  A.countUp($("#fin"), S, v => Math.round(v)); scrollTo(0, 0);
  $("#again").onclick = () => { G = { score: 0, lives: 3, round: 0, seen: [] }; sfx("bell"); next(); };
}
