/* Fermi Fight: estimate daft numbers with a range. Narrow ranges score more, but only if the answer is inside.
   1–4 players pass the phone. Ends with a calibration check: were your "±10%" guesses right as often as they should be? */
"use strict";
const { $, $$, esc, num, pick, R, shuffle, clamp, sfx, buzz, toast, confetti, wait } = A;
const app = $("#app");
const NQ = 10;
// [question, answer, unit, fact/source]
const QS = [
  ["How many Supermac's restaurants are there?", 115, "restaurants", "Around 115 across the island of Ireland (counts vary between 114 and 118). The first opened in Ballinasloe in 1978."],
  ["How many pubs were there in the Republic of Ireland in 2024?", 6498, "pubs", "6,498, down from 8,617 in 2005. One in four pubs has closed in 20 years (Drinks Industry Group of Ireland, 2025)."],
  ["How many pubs were there in County Limerick in 2022?", 325, "pubs", "325, down from 358 in 2019. Limerick has lost a bigger share of its pubs since 2005 than any other county (DIGI)."],
  ["What was the population of County Limerick (city and county) in Census 2022?", 209536, "people", "209,536, the first time Limerick passed 200,000 (CSO, Census 2022)."],
  ["How many people speak Irish daily outside the education system?", 71968, "people", "71,968 in Census 2022, down slightly from 73,803 in 2016 (CSO)."],
  ["How many passengers went through Dublin Airport in 2025?", 36430000, "passengers", "36.43 million, a record, and over the 32 million planning cap (daa)."],
  ["What's the capacity of Thomond Park?", 25600, "people", "25,600 since the 2008 redevelopment (15,100 seated)."],
  ["What's the capacity of Croke Park?", 82300, "people", "82,300, one of the biggest stadiums in Europe."],
  ["What's the capacity of the Aviva Stadium?", 51700, "people", "51,700, all seated."],
  ["What was the population of the Republic of Ireland in Census 2022?", 5149139, "people", "5,149,139. The first time over 5 million since 1851 (CSO)."],
  ["What was the population of the island of Ireland in the 1841 census, before the Famine?", 8175124, "people", "8,175,124. The island still hasn't got back to that number."],
  ["How long is the River Shannon, in km?", 360, "km", "About 360 km, the longest river in Ireland and Britain."],
  ["How tall is Carrauntoohil, in metres?", 1039, "m", "1,039 m, Ireland's highest mountain."],
  ["How tall are the Cliffs of Moher at their highest point, in metres?", 214, "m", "214 m above the Atlantic."],
  ["How tall is the Spire on O'Connell Street, in metres?", 120, "m", "120 m. The locals have several names for it."],
  ["How many TDs sit in the Dáil?", 174, "TDs", "174 since the 2024 general election."],
  ["How many years was Arthur Guinness's lease on St James's Gate?", 9000, "years", "9,000 years, at £45 a year, signed in 1759. Confident man."],
  ["How many pints are in a standard 50-litre keg?", 88, "pints", "88. A pint is 568 ml, so 50,000 ÷ 568 ≈ 88."],
  ["How far is the Moon from the Earth, in km?", 384400, "km", "About 384,400 km on average."],
  ["How tall is Mount Everest, in metres?", 8849, "m", "8,849 m (the 2020 survey)."],
  ["How many litres of water are in an Olympic swimming pool?", 2500000, "litres", "At least 2.5 million: 50 m × 25 m × 2 m deep = 2,500 cubic metres."],
  ["How many seconds are there in a year?", 31536000, "seconds", "31,536,000 = 365 × 24 × 60 × 60. A Fermi classic."],
  ["How many times does your heart beat in a day?", 100000, "beats", "About 100,000: 70 a minute × 1,440 minutes ≈ 100,800."],
  ["How many people are there in the world?", 8200000000, "people", "About 8.2 billion."],
  ["What's the maximum number of Bitcoin that can ever exist?", 21000000, "BTC", "21 million, written into the code. Around 20 million already exist."],
  ["How many days is the US stock market open in a year?", 252, "days", "About 252: weekends and around 10 public holidays are off."],
  ["€1,000 invested at 7% a year for 40 years grows to how much (in €)?", 14974, "€", "€14,974. That's compound interest: 1.07⁴⁰ ≈ 15. Start early."],
  ["At 6% a year, how many years does it take your money to double?", 12, "years", "About 12 (11.9 exactly). The rule of 72: 72 ÷ 6 = 12."],
  ["How long is a Higher Level Leaving Cert Maths paper, in minutes?", 150, "minutes", "150 minutes (two and a half hours), per paper."],
  ["How fast does sound travel through air, in metres per second?", 343, "m/s", "About 343 m/s at 20°C. Roughly 1 km every 3 seconds, which is how you count the distance to lightning."],
];
const BANDS = [["±10%", 0.1, 100], ["±25%", 0.25, 60], ["±50%", 0.5, 35], ["×2", 2, 18], ["×10", 10, 6]];
const range = (g, b) => b[1] < 1 ? [g * (1 - b[1]), g * (1 + b[1])] : [g / b[1], g * b[1]];
const big = n => { const a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toFixed(a >= 1e10 ? 0 : 1) + " billion" : a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1) + " million" : num(n, n < 100 && n % 1 ? 1 : 0); };
const parse = s => { s = String(s).trim().toLowerCase().replace(/[,€\s]/g, ""); const m = s.match(/^([\d.]+)(k|m|bn|b)?$/); if (!m) return NaN; return parseFloat(m[1]) * ({ k: 1e3, m: 1e6, bn: 1e9, b: 1e9 }[m[2]] || 1); };

let G = null;
intro();
function intro() {
  const b = A.store.get("best.fermi-fight", null), names = A.store.get("ff.names", ["", "", "", ""]);
  app.innerHTML = A.bar("Fermi Fight") + `<section class="intro">
    <span class="eyebrow">${NQ} questions · 1–4 players · pass the phone</span>
    <h1 class="title">Fermi<br>Fight</h1>
    <p class="lead">Daft questions. Nobody knows the exact answer. Give your best guess and pick how sure you are. Tight ranges score big, but only if you're right.</p>
    <div class="how">
      <div><b>±10%</b>100 points if the answer is within 10% of your guess. Brave.</div>
      <div><b>×10</b>6 points if you're within a factor of 10. Cowardly but safe.</div>
      <div><b>The point</b>Quant interviews love this. They're testing whether you know how much you don't know.</div>
    </div>
    <div class="panel stack"><div class="lab" style="font:700 12px var(--mono);letter-spacing:1.5px;color:var(--mut)">PLAYERS (leave blank to skip)</div>
      <div class="names">${[0, 1, 2, 3].map(i => `<input id="n${i}" maxlength="14" placeholder="${i ? `Player ${i + 1} (optional)` : "Your name"}" value="${esc(names[i] || "")}" autocomplete="off">`).join("")}</div></div>
    ${b != null ? `<p class="note">Best solo score: <b class="mono" style="color:var(--amber)">${num(b)} pts</b></p>` : ""}
    <div class="row"><button class="btn big" id="go">Start the fight ▸</button></div>
  </section>`;
  $("#go").onclick = () => {
    const raw = [0, 1, 2, 3].map(i => $("#n" + i).value.trim()); A.store.set("ff.names", raw);
    let ps = raw.filter(Boolean); if (!ps.length) ps = ["You"];
    G = { qs: shuffle(QS).slice(0, NQ), qi: 0, P: ps.map(n => ({ n, pts: 0, cal: {}, close: 0 })), guesses: [] };
    sfx("bell"); question();
  };
}

function question() {
  G.guesses = []; G.pi = 0; turn();
}
function turn() {
  const P = G.P[G.pi];
  if (G.P.length > 1) {
    app.innerHTML = A.bar("Fermi Fight") + `<section class="pass pop"><div class="stack" style="align-items:center"><span class="qn">QUESTION ${G.qi + 1} OF ${NQ}</span><h2>Pass to ${esc(P.n)}</h2><p class="note">No peeking, everyone else.</p><button class="btn big" id="me">I'm ${esc(P.n)} ▸</button></div></section>`;
    $("#me").onclick = ask;
  } else ask();
}
function ask() {
  const [q, , unit] = G.qs[G.qi], P = G.P[G.pi];
  let band = 1;
  app.innerHTML = A.bar("Fermi Fight") + `<div class="stack" style="padding-top:6px">
    <div class="ftop"><div class="stat"><span>Question</span><b>${G.qi + 1}/${NQ}</b></div><div class="stat"><span>${esc(P.n)}</span><b>${num(P.pts)}</b></div><div class="stat"><span>Players</span><b>${G.P.length}</b></div></div>
    <div class="panel glow stack"><span class="qn">QUESTION ${G.qi + 1}</span><p class="q">${esc(q)}</p>
      <div class="guess"><input id="g" inputmode="decimal" autocomplete="off" placeholder="Your guess" aria-label="Your guess in ${esc(unit)}"></div>
      <div class="prev" id="pv">Type a number. Add k, m or bn, or use the buttons.</div>
      <div class="mult"><button data-m="1e3">×1,000</button><button data-m="1e6">×1m</button><button data-m="0.1">÷10</button><button data-m="0">Clear</button></div></div>
    <div class="panel stack"><div class="lab" style="font:700 12px var(--mono);letter-spacing:1.5px;color:var(--mut)">HOW SURE ARE YOU?</div>
      <div class="bands">${BANDS.map((b, i) => `<button data-b="${i}" aria-pressed="${i === band}"><b>${b[0]}</b><span>${b[2]} pts</span></button>`).join("")}</div>
      <div class="range" id="rg"></div></div>
    <button class="btn big wide" id="lock" disabled>Lock it in ▸</button>
  </div>`;
  const inp = $("#g"), upd = () => { const v = parse(inp.value), ok = isFinite(v) && v > 0; $("#lock").disabled = !ok;
    $("#pv").textContent = ok ? `= ${num(v, v < 100 && v % 1 ? 2 : 0)} ${unit}${v >= 1e6 ? ` (${big(v)})` : ""}` : inp.value ? "That's not a number I understand." : "Type a number. Add k, m or bn, or use the buttons.";
    $("#rg").textContent = ok ? `Your range: ${big(range(v, BANDS[band])[0])} to ${big(range(v, BANDS[band])[1])}` : ""; };
  inp.oninput = upd; setTimeout(() => inp.focus(), 50);
  $$(".mult button").forEach(b => b.onclick = () => { const m = +b.dataset.m, v = parse(inp.value); inp.value = m === 0 || !isFinite(v) ? "" : String(+(v * m).toPrecision(6)); sfx("click"); upd(); });
  $$(".bands button").forEach(b => b.onclick = () => { band = +b.dataset.b; $$(".bands button").forEach(x => x.setAttribute("aria-pressed", x === b)); sfx("click"); upd(); });
  inp.onkeydown = e => { if (e.key === "Enter" && !$("#lock").disabled) $("#lock").click(); };
  $("#lock").onclick = () => { G.guesses[G.pi] = { g: parse(inp.value), b: band }; sfx("coin"); G.pi++; if (G.pi < G.P.length) turn(); else reveal(); };
}

function reveal() {
  const [q, ans, unit, fact] = G.qs[G.qi];
  const res = G.P.map((P, i) => { const { g, b } = G.guesses[i], [lo, hi] = range(g, BANDS[b]), hit = ans >= lo && ans <= hi, pts = hit ? BANDS[b][2] : 0;
    P.cal[b] = P.cal[b] || [0, 0]; P.cal[b][0]++; if (hit) P.cal[b][1]++; return { P, g, b, lo, hi, hit, pts, err: Math.abs(Math.log(g / ans)) }; });
  if (res.length > 1) { const c = res.slice().sort((a, b) => a.err - b.err)[0]; c.closest = true; c.pts += 10; c.P.close++; }
  res.forEach(r => r.P.pts += r.pts);
  const any = res.some(r => r.hit); sfx(any ? "cash" : "lose"); if (res.some(r => r.hit && r.b === 0)) confetti(50);
  // log-scale number line
  const all = res.flatMap(r => [r.lo, r.hi]).concat(ans), L = Math.log10(Math.min(...all)) - 0.15, H = Math.log10(Math.max(...all)) + 0.15, X = v => (Math.log10(v) - L) / (H - L) * 100;
  const cols = ["var(--pink)", "var(--cyan)", "var(--up)", "var(--violet)"];
  app.innerHTML = A.bar("Fermi Fight") + `<section class="intro pop">
    <span class="qn">QUESTION ${G.qi + 1} OF ${NQ}</span><p class="q">${esc(q)}</p>
    <div class="ans" id="an">0</div><p class="note">${esc(unit)}</p>
    <div class="panel"><div class="line"><div class="ax"></div>${res.map((r, i) => `<div class="rg" style="left:${X(r.lo)}%;width:${Math.max(1.5, X(r.hi) - X(r.lo))}%;background:${cols[i]};top:${16 + i * 9}px;height:8px"></div>`).join("")}<div class="tr" style="left:calc(${X(ans)}% - 1px)"></div></div>
      <p class="note" style="text-align:center">Log scale: each bar is a player's range, the gold line is the answer.</p></div>
    <div class="res">${res.map((r, i) => `<div class="r" style="border-left:4px solid ${cols[i]}"><div>${esc(r.P.n)} ${r.closest ? "🎯" : ""}<small>guessed ${big(r.g)} ${BANDS[r.b][0]} · ${big(r.lo)} to ${big(r.hi)}</small></div><b class="${r.pts ? "up" : "down"}">${r.pts ? "+" + r.pts : "0"}</b></div>`).join("")}</div>
    <div class="lesson fact">${esc(fact)}</div>
    ${res.length > 1 ? `<p class="note">🎯 Closest guess gets +10.</p>` : ""}
    <div class="row"><button class="btn big" id="nx">${G.qi < NQ - 1 ? "Next question ▸" : "Final scores ▸"}</button></div>
  </section>`;
  A.countUp($("#an"), ans, v => big(v)); scrollTo(0, 0);
  $("#nx").onclick = () => { G.qi++; G.qi < NQ ? question() : end(); };
}

function end() {
  const P = G.P.slice().sort((a, b) => b.pts - a.pts), solo = G.P.length === 1, isBest = solo && A.best("fermi-fight", G.P[0].pts);
  sfx("win"); confetti();
  const calib = p => { const rows = BANDS.map((b, i) => p.cal[i] ? `${b[0]}: right ${p.cal[i][1]} of ${p.cal[i][0]}` : null).filter(Boolean).join(" · ");
    const [n0, h0] = p.cal[0] || [0, 0], [n1, h1] = p.cal[1] || [0, 0], n = n0 + n1, h = h0 + h1, wide = (p.cal[3] || [0])[0] + (p.cal[4] || [0])[0];
    const v = n >= 3 && h / n < 0.4 ? "Overconfident: your tight ranges missed most of the time."
      : n >= 3 && h / n >= 0.85 ? (n0 >= n1 ? "Deadly accurate. Your tight ranges kept landing." : "Your ±25% ranges nearly always hit. Try going tighter.")
      : wide >= 5 ? "Very cautious. Wide ranges are safe but barely score." : n >= 3 ? "Nicely calibrated." : "";
    return `${rows}${v ? `<span class="verdict">${v}</span>` : ""}`; };
  app.innerHTML = A.bar("Fermi Fight") + `<section class="intro pop">
    <span class="eyebrow">Final scores</span>
    ${solo ? `<div class="row" style="align-items:flex-end;gap:14px"><span class="big-score" id="fin">0</span><span class="note">points</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>`
      : `<h2 style="font:400 clamp(26px,7vw,40px) var(--display);color:var(--g)">🏆 ${esc(P[0].n)} wins</h2>`}
    <div class="res">${P.map((p, i) => `<div class="r"><div>${i === 0 && !solo ? "🏆 " : ""}${esc(p.n)}<small>${calib(p)}</small></div><b>${num(p.pts)}</b></div>`).join("")}</div>
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>Calibration</b> is the skill being tested: when you say you're 90% sure, you should be right about 9 times in 10. Most people's "sure" ranges are far too narrow. Traders and forecasters train this on purpose, because knowing how wrong you might be is worth more than one good guess.</div>
    <div class="row"><button class="btn big" id="again">Play again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  if (solo) A.countUp($("#fin"), G.P[0].pts, v => num(v)); scrollTo(0, 0);
  $("#again").onclick = intro;
}
