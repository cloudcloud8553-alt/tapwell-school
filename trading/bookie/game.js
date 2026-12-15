/* The Bookie: set fractional odds on a 6-horse race at Ballybrit. Punters bet on what looks good,
   a sharp syndicate bets on anything you've priced too generously. Then the race.
   Lessons: odds -> implied probability, the overround (book %), value, liability. */
"use strict";
const { $, $$, esc, eur, sgn, num, pick, R, rnd, shuffle, clamp, gauss, sfx, buzz, toast, confetti, wait } = A;
const app = $("#app");
const RACES = 5, BANK0 = 15000;
const LADDER = ["1/5", "2/7", "1/3", "2/5", "1/2", "4/7", "4/6", "8/11", "4/5", "10/11", "Evens", "11/10", "6/5", "5/4", "11/8", "6/4", "13/8", "7/4", "15/8", "2/1", "9/4", "5/2", "11/4", "3/1", "10/3", "7/2", "4/1", "9/2", "5/1", "11/2", "6/1", "13/2", "7/1", "15/2", "8/1", "9/1", "10/1", "11/1", "12/1", "14/1", "16/1", "20/1", "25/1", "33/1", "40/1", "50/1", "66/1", "100/1"];
const dec = s => s === "Evens" ? 2 : (([a, b]) => a / b + 1)(s.split("/").map(Number));
const NAMES = ["Donkey Kong", "Mam's Taxi", "Notions", "Grand Soft Day", "Sure Look", "Craic Addict", "Leaving Cert Leap", "Free Gaff", "Spice Bag", "Rip The Jacks", "Two Pints", "The Late Bus", "Ah Here", "Shannon Breeze", "Penneys Princess", "Last Orders", "Cheeky Nandos", "Unpaid Intern", "Brown Envelope", "Mortgage Free", "Rent Strike", "Hun Bun", "Big Mickey", "Yer Wan", "Pinergy Pete", "Dolans Dancer", "Thomond Thunder", "Supermac Snack", "Galway Girl", "Moylish Mover", "Tayto Park", "Bus Eireann Bolt"];
const SILKS = ["#ffc83d", "#3ad7ff", "#ff5fd2", "#1fe28a", "#9479ff", "#ff8a3d"];
const GOING = [["Soft", "soft"], ["Good to soft", "soft"], ["Good", "good"], ["Good to firm", "firm"], ["Heavy", "soft"]];
const LIKES = { soft: "Loves a bit of cut in the ground", good: "Wants decent ground", firm: "Needs it fast and firm" };
const QUIPS = ["Ran like a donkey last time out", "Jockey's first ride, he's 'very excited'", "Trainer says 'he's in the form of his life'", "Owned by a syndicate of 40 accountants", "Fell asleep in the stalls last week", "Has been 'working well at home'",
  "Bit of a character, bites", "Won a bumper in Roscommon once", "Ate the trainer's sandwich this morning", "Massive fan of the crowd", "Hasn't been seen since Cheltenham", "Supposedly unbeatable on a Wednesday"];
const PUNTERS = ["Mick from Tuam", "A hen party", "Uncle Seán", "Two lads from Moylish", "A priest", "Bridie (87)", "A stag in mankinis", "A TD (off duty)", "Some fella in a Galway jersey", "The Dublin crowd", "A man who 'has a system'", "Your Mam", "Three nurses on a day off", "An Accounting & Finance student", "A lad who's 'never lost'", "The farmer from Athenry"];
const SYND = "🕶 The Ballinasloe Syndicate";
const CALLS = ["And they're off at Ballybrit!", "{L} breaks well and leads them away.", "{L} still in front as they swing round the turn.", "{C} making ground on the outside!", "Into the dip, {L} leads, {C} chasing!", "Final furlong! {L} and {C} fighting it out!", "{W} WINS IT AT BALLYBRIT!"];

let G = null;
intro();
function intro() {
  const b = A.store.get("best.bookie", null);
  app.innerHTML = A.bar("The Bookie") + `<section class="intro">
    <span class="eyebrow">Galway Races · ${RACES}-race card · ${eur(BANK0)} float</span>
    <h1 class="title">The<br>Bookie</h1>
    <p class="lead">It's festival week at Ballybrit and you're the bookie. Set the odds on every horse. The punters bet on whatever looks tempting. Then the race decides who gets paid.</p>
    <div class="how">
      <div><b>Odds = probability</b>5/1 means you think it wins about 1 time in 6 (17%). Evens means 50%. The board shows the % for each price.</div>
      <div><b>Your book</b>Add up every horse's %. Over 100% and you have a margin built in: that's how bookies always win. Too high and nobody bets.</div>
      <div><b>The form</b>Form figures, the going and the stars are real clues. Read them.</div>
      <div><b>The syndicate</b>Professional gamblers who know each horse's true chance. Price one too generously and they'll hammer it.</div>
    </div>
    ${b != null ? `<p class="note">Your best: <b class="mono" style="color:var(--amber)">${sgn(b)}</b></p>` : ""}
    <div class="row"><button class="btn big amber" id="go">Open the pitch ▸</button></div>
  </section>`;
  $("#go").onclick = () => { G = { race: 0, bank: BANK0, hist: [], names: shuffle(NAMES) }; sfx("bell"); newRace(); };
}

function newRace() {
  const going = pick(GOING), names = G.names.splice(0, 6), tod = ["1:40", "2:15", "2:50", "3:25", "4:00", "4:35"][G.race];
  const H = names.map((n, i) => {
    let r = gauss(); const like = pick(["soft", "good", "firm"]), suits = like === going[1];
    const eff = r + (suits ? 0.55 : -0.25);
    const fig = () => { const x = eff + gauss() * 0.8; return x > 1.1 ? 1 : x > 0.5 ? 2 : x > 0 ? 3 : x > -0.6 ? R(4, 6) : pick(["P", "F", "U", 9, 8, 7]); };
    const stars = clamp(Math.round(3 + (r + gauss() * 0.45) * 1.1), 1, 5);
    return { n, i, r: eff, like, form: [fig(), fig(), fig(), fig()].join("-"), stars, quip: pick(QUIPS), silk: SILKS[i] };
  });
  const z = H.map(h => Math.exp(1.15 * h.r)), Z = z.reduce((a, b) => a + b, 0); H.forEach((h, i) => h.p = z[i] / Z);
  // the "early show": a rough tissue built only from the stars, with a 15% margin. The form and going are where you find the edge.
  const t = H.map(h => Math.exp(0.75 * (h.stars - 3))), Tt = t.reduce((a, b) => a + b, 0);
  H.forEach((h, i) => { const want = 1 / (t[i] / Tt * 1.15); let best = 0; LADDER.forEach((l, k) => { if (Math.abs(dec(l) - want) < Math.abs(dec(LADDER[best]) - want)) best = k; }); h.o = best; });
  G.R = { H, going, tod, name: `${tod} · ${pick(["Galway Plate Trial", "Ballybrit Handicap", "Hen Party Maiden", "Corrib Hurdle", "Salthill Sprint", "Festival Bumper", "Claddagh Chase"])}` };
  board();
}

function bookPct() { return G.R.H.reduce((s, h) => s + 1 / dec(LADDER[h.o]), 0); }
function board() {
  const X = G.R, bk = bookPct();
  app.innerHTML = A.bar("The Bookie") + `<div class="stack" style="padding-top:6px">
    <div class="btop"><div class="stat"><span>Race</span><b>${G.race + 1}/${RACES}</b></div><div class="stat"><span>Bank</span><b class="${G.bank >= BANK0 ? "up" : "down"}">${eur(G.bank)}</b></div><div class="stat"><span>Going</span><b style="font-size:16px">${esc(X.going[0])}</b></div></div>
    <div class="racehead"><h2>${esc(X.name)}</h2><p class="note">These are the early prices, based only on the tipsters' stars. Read the form and the going, then tap − to make a horse shorter (more likely) or + to make it bigger (less likely).</p></div>
    <div class="runners">${X.H.map(h => `<div class="rn"><span class="silk" style="background:${h.silk}">${h.i + 1}</span>
      <div><h3>${esc(h.n)}</h3><div class="form">Form ${esc(h.form)} · <span class="stars">${"★".repeat(h.stars)}${"☆".repeat(5 - h.stars)}</span></div><div class="cm">${esc(LIKES[h.like])}. ${esc(h.quip)}.</div></div>
      <div class="oddsel"><button data-h="${h.i}" data-d="-1" aria-label="Shorter odds">−</button><b id="o${h.i}">${LADDER[h.o]}</b><button data-h="${h.i}" data-d="1" aria-label="Bigger odds">+</button><small id="p${h.i}">${(100 / dec(LADDER[h.o])).toFixed(0)}%</small></div></div>`).join("")}</div>
    <div class="panel glow stack" id="bookp"></div>
    <button class="btn big amber wide" id="open">Take bets ▸</button>
  </div>`;
  $$(".oddsel button").forEach(b => {
    let hold = null; const step = () => { const h = X.H[+b.dataset.h]; h.o = clamp(h.o + +b.dataset.d, 0, LADDER.length - 1); $("#o" + h.i).textContent = LADDER[h.o]; $("#p" + h.i).textContent = (100 / dec(LADDER[h.o])).toFixed(0) + "%"; sfx("click"); bookPanel(); };
    b.onclick = step;
  });
  bookPanel(); $("#open").onclick = takeBets;
}
function bookPanel() {
  const bk = bookPct(), m = bk - 1, el = $("#bookp");
  const col = bk < 1 ? "var(--down)" : bk <= 1.25 ? "var(--up)" : "var(--amber)";
  const msg = bk < 1 ? "Under 100%: you're giving money away. The syndicate is licking its lips." : bk < 1.06 ? "Razor thin margin. Punters will love you. Your accountant won't." : bk <= 1.25 ? `A ${Math.round((1 - 1 / bk) * 100)}% margin. That's a healthy book.` : bk <= 1.45 ? "Greedy. Fewer punters will bother betting with you." : "Daylight robbery. The punters are walking to the next pitch.";
  el.innerHTML = `<div class="book"><span class="lab" style="margin:0">Your book</span><b style="color:${col}">${(bk * 100).toFixed(0)}%</b></div>
    <div class="meter"><i style="width:${clamp((bk - 0.7) / 0.9, 0, 1) * 100}%;background:${col}"></i></div><p class="note">${msg}</p>`;
}

async function takeBets() {
  const X = G.R, bk = bookPct();
  // public money: less if you're greedy, more if you're generous. Opinion is a flattened, noisy version of the truth (longshots get overbet).
  const M = 2600 * Math.exp(-Math.max(0, bk - 1) * 3) * rnd(0.85, 1.15);
  const q = X.H.map(h => Math.pow(h.p, 0.72) * Math.exp(gauss() * 0.25)), Q = q.reduce((a, b) => a + b, 0);
  const w = X.H.map((h, i) => (q[i] / Q) * clamp(Math.pow(dec(LADDER[h.o]) * q[i] / Q, 0.8), 0.5, 1.8)), W = w.reduce((a, b) => a + b, 0);
  const bets = []; X.H.forEach((h, i) => { let left = M * w[i] / W; while (left > 8) { const s = Math.min(left, pick([5, 10, 10, 20, 20, 50, 50, 100, 200])); bets.push({ h: i, s, who: pick(PUNTERS) }); left -= s; } });
  X.H.forEach((h, i) => { const v = dec(LADDER[h.o]) * h.p - 1; if (v > 0.08) bets.push({ h: i, s: Math.max(50, Math.round(Math.min(1500, 6000 / dec(LADDER[h.o]), 3000 * v / (dec(LADDER[h.o]) - 1)) / 50) * 50), who: SYND, sharp: true }); });
  const show = shuffle(bets); X.bets = show; X.stake = X.H.map((h, i) => show.filter(b => b.h === i).reduce((a, b) => a + b.s, 0));
  app.innerHTML = A.bar("The Bookie") + `<div class="stack" style="padding-top:6px">
    <div class="racehead"><span class="eyebrow">Betting open</span><h2>${esc(X.name)}</h2></div>
    <div class="panel"><div class="lab">The punters</div><div class="feed" id="feed"></div></div>
    <div class="panel"><div class="lab">If this horse wins…</div><table class="tbl" id="liab"></table></div>
    <button class="btn big amber wide" id="race" disabled>They're under starter's orders ▸</button>
  </div>`;
  const feed = $("#feed"), small = show.filter(b => !b.sharp), big = show.filter(b => b.sharp);
  const shown = small.length > 14 ? shuffle(small).slice(0, 14) : small;
  for (const b of [...shown, ...big]) {
    const h = X.H[b.h], d = document.createElement("div"); if (b.sharp) d.className = "sharp";
    d.innerHTML = `<span>${esc(b.who)} → <b style="color:${h.silk}">${esc(h.n)}</b></span><b>${eur(b.s)}</b>`; feed.prepend(d);
    sfx(b.sharp ? "bad" : "coin"); if (b.sharp) { buzz(40); A.shake(d); } await wait(b.sharp ? 700 : 160);
  }
  if (small.length > shown.length) { const d = document.createElement("div"); d.innerHTML = `<span class="mut">…and ${small.length - shown.length} more small bets</span><b></b>`; feed.prepend(d); }
  const take = X.stake.reduce((a, b) => a + b, 0);
  $("#liab").innerHTML = `<tr><th>Horse</th><th>Staked</th><th>You pay</th><th>Your P&amp;L</th></tr>` + X.H.map((h, i) => { const pay = X.stake[i] * dec(LADDER[h.o]), pl = take - pay; return `<tr><td><span style="color:${h.silk}">●</span> ${esc(h.n)} <span class="mut mono">${LADDER[h.o]}</span></td><td>${eur(X.stake[i])}</td><td>${eur(pay)}</td><td class="${pl >= 0 ? "up" : "down"}">${sgn(pl)}</td></tr>`; }).join("") + `<tr><th>Total taken</th><th>${eur(take)}</th><th></th><th></th></tr>`;
  if (big.length) toast(`🕶 The syndicate is in on ${big.map(b => esc(X.H[b.h].n)).join(" and ")}. Uh oh.`, 2600);
  $("#race").disabled = false; $("#race").onclick = race;
}

async function race() {
  const X = G.R;
  // finishing order: winner by true chance, then the rest the same way (Plackett–Luce)
  const left = X.H.slice(), order = []; while (left.length) { let t = Math.random() * left.reduce((a, h) => a + h.p, 0), k = 0; for (; k < left.length - 1; k++) { t -= left[k].p; if (t <= 0) break; } order.push(left.splice(k, 1)[0]); }
  const T = 9000, fin = new Map(order.map((h, k) => [h.i, T * (1 + k * 0.035 + Math.random() * 0.012)]));
  const wig = X.H.map(() => [rnd(0.02, 0.07), rnd(1.5, 3.5), rnd(0, 6)]);
  app.innerHTML = A.bar("The Bookie") + `<div class="stack" style="padding-top:6px">
    <div class="racehead"><span class="eyebrow">Live from Ballybrit</span><h2>${esc(X.name)}</h2></div>
    <div class="track" id="trk">${X.H.map(h => `<div class="lane"><div class="runner" id="r${h.i}"><span class="silk" style="background:${h.silk}">${h.i + 1}</span><span class="nm">${esc(h.n)}</span></div></div>`).join("")}</div>
    <div class="panel comm" id="comm">${CALLS[0]}</div>
  </div>`;
  sfx("bell"); const trk = $("#trk"), lanes = X.H.map(h => $("#r" + h.i));
  const t0 = performance.now(); let call = 0, chaser = null;
  const pos = (i, t) => { const k = Math.min(1, t / fin.get(i)), [a, f, ph] = wig[i]; return clamp(k + a * Math.sin(k * f * Math.PI + ph) * k * (1 - k) * 2.2, 0, 1); };
  await new Promise(res => {
    (function frame(now) {
      const t = now - t0, Wd = trk.clientWidth - 54 - 130;
      const P = X.H.map(h => pos(h.i, t)); X.H.forEach((h, i) => lanes[i].style.transform = `translateX(${P[i] * Math.max(60, Wd)}px)`);
      const rank = X.H.map((h, i) => [i, P[i]]).sort((a, b) => b[1] - a[1]), L = X.H[rank[0][0]], C = X.H[rank[1][0]];
      const stage = t > T ? 6 : t > T * 0.85 ? 5 : t > T * 0.62 ? 4 : t > T * 0.42 ? 3 : t > T * 0.22 ? 2 : t > T * 0.06 ? 1 : 0;
      if (stage !== call && stage < 6) { call = stage; $("#comm").textContent = CALLS[stage].replace("{L}", L.n).replace("{C}", C.n); if (stage >= 4) sfx("tick"); }
      if (t < T * 1.22) requestAnimationFrame(frame); else res();
    })(t0);
  });
  const W = order[0]; $("#comm").textContent = CALLS[6].replace("{W}", W.n);
  await wait(900); settle(W, order);
}

function settle(W, order) {
  const X = G.R, take = X.stake.reduce((a, b) => a + b, 0), pay = X.stake[W.i] * dec(LADDER[W.o]), pl = take - pay;
  G.bank += pl; G.hist.push({ name: X.name, pl, bk: bookPct(), W });
  sfx(pl >= 0 ? "cash" : "lose"); if (pl > 600) confetti(70); if (pl < -1500) A.shake();
  const synd = X.bets.filter(b => b.sharp), bk = bookPct();
  const L = [];
  L.push(`<b>Your book was ${(bk * 100).toFixed(0)}%.</b> ${bk > 1 ? `That means about <b>${Math.round((1 - 1 / bk) * 100)}%</b> of the money is yours <i>if</i> bets come in proportion to your odds. They rarely do, which is why bookies watch their liabilities.` : "Under 100% means you were offering better than fair odds on the race as a whole. Over enough races, that's a guaranteed loss."}`);
  synd.forEach(b => { const h = X.H[b.h]; L.push(`<b>The syndicate</b> put ${eur(b.s)} on ${esc(h.n)}. You offered ${LADDER[h.o]} (${(100 / dec(LADDER[h.o])).toFixed(0)}%), but its real chance was <b>${(h.p * 100).toFixed(0)}%</b>. ${b.h === W.i ? "And it won. Ouch." : "It lost this time, but that bet makes them money in the long run."}`); });
  if (!synd.length) L.push(`<b>No syndicate money.</b> Every price was at least close to the horse's real chance. Sharp pricing.`);
  app.innerHTML = A.bar("The Bookie") + `<section class="intro pop">
    <span class="eyebrow">Result · ${esc(X.name)}</span>
    <h2 style="font:400 24px var(--display);color:var(--amber)">🏆 ${esc(W.n)} wins at ${LADDER[W.o]}</h2>
    <div class="row" style="align-items:flex-end;gap:12px"><span class="big-score ${pl >= 0 ? "up" : "down"}">${sgn(pl)}</span><span class="note">took ${eur(take)} · paid out ${eur(pay)}</span></div>
    <div class="panel"><table class="tbl"><tr><th>Horse</th><th>Your odds</th><th>Your %</th><th>Real %</th><th>Place</th></tr>
      ${X.H.map(h => `<tr class="${h.i === W.i ? "win" : ""}"><td><span style="color:${h.silk}">●</span> ${esc(h.n)}</td><td>${LADDER[h.o]}</td><td>${(100 / dec(LADDER[h.o])).toFixed(0)}%</td><td class="${1 / dec(LADDER[h.o]) < h.p - 0.03 ? "down" : ""}">${h.p < 0.005 ? "<1" : (h.p * 100).toFixed(0)}%</td><td>${order.indexOf(h) + 1}</td></tr>`).join("")}</table>
      <p class="note" style="margin-top:8px">Red = you made it look less likely than it really was. That's where value punters (and syndicates) attack.</p></div>
    <div class="stack">${L.map(l => `<div class="lesson">${l}</div>`).join("")}</div>
    <div class="stat"><span>Bank</span><b class="${G.bank >= BANK0 ? "up" : "down"}">${eur(G.bank)}</b></div>
    <div class="row"><button class="btn big amber" id="nx">${G.race < RACES - 1 && G.bank > 0 ? "Next race ▸" : "End of the day ▸"}</button></div>
  </section>`;
  scrollTo(0, 0);
  $("#nx").onclick = () => { G.race++; if (G.race < RACES && G.bank > 0) newRace(); else final(); };
}

function final() {
  const P = G.bank - BANK0, isBest = A.best("bookie", Math.round(P));
  const rank = G.bank <= 0 ? ["Bust", "The bailiffs have your satchel. Price the favourites shorter and keep the book over 100%."] : P < 0 ? ["Mug bookie", "The punters went home happy. That's not the job."] : P < 1500 ? ["Bookie's clerk", "A profit. Small, but bookies get rich slowly."] : P < 4000 ? ["Ballybrit regular", "Proper margins and mostly sharp prices. The syndicate respects you."] : ["Paddy Power wants a word", "Huge day. You read the form better than the punters did."];
  sfx(P >= 0 ? "win" : "lose"); if (P > 0) confetti();
  app.innerHTML = A.bar("The Bookie") + `<section class="intro pop">
    <span class="eyebrow">End of the card</span>
    <div class="row" style="align-items:flex-end;gap:14px"><span class="big-score ${P >= 0 ? "up" : "down"}" id="fin">€0</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>
    <h2 style="font:400 24px var(--display);color:var(--g)">${rank[0]}</h2><p class="lead">${rank[1]}</p>
    <div class="panel"><table class="tbl"><tr><th>Race</th><th>Book</th><th>Winner</th><th>P&amp;L</th></tr>${G.hist.map(h => `<tr><td>${esc(h.name.split(" · ")[0])}</td><td>${(h.bk * 100).toFixed(0)}%</td><td style="text-align:right;font-family:var(--body)">${esc(h.W.n)}</td><td class="${h.pl >= 0 ? "up" : "down"}">${sgn(h.pl)}</td></tr>`).join("")}</table></div>
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>Why bookies win:</b> every price has a little margin baked in, so the book adds up to more than 100%. They don't need to know who wins, only to price every horse close to its real chance and keep that margin. Punters who beat them do it by finding the prices that are wrong. That's called value, and it's the same idea behind every good trade.</div>
    <div class="row"><button class="btn big amber" id="again">Play again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  A.countUp($("#fin"), P, v => sgn(v)); scrollTo(0, 0);
  $("#again").onclick = () => { G = { race: 0, bank: BANK0, hist: [], names: shuffle(NAMES) }; sfx("bell"); newRace(); };
}
