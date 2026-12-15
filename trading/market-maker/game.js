/* Market Maker: quote a bid and an ask on a contract nobody knows the value of yet.
   Bots trade against you. Some know nothing (you earn the spread), some know everything (they pick you off).
   3 contracts x 8 quotes. Settles at the true value. Lessons: spread, adverse selection, inventory, fair value. */
"use strict";
const { $, $$, esc, eur, sgn, num, pick, R, shuffle, clamp, sfx, buzz, toast, confetti, wait } = A;
const app = $("#app");
const LOT = 10, LIMIT = 50, TURNS = 8, PEEK = 5;
const SUITS = ["♠", "♥", "♦", "♣"], FACE = { 1: "A", 11: "J", 12: "Q", 13: "K" };

const CONTRACTS = [
  { id: "dice", name: "Three Dice", em: "🎲", unit: 1, step: 0.5, widths: [1, 2, 3, 4, 6], mid0: 10,
    blurb: "Pays the total of three dice, rolled in secret. One die is shown after quote 3, another after quote 6.",
    tip: "Each die averages 3.5, so three dice are worth 10.5 before you see anything. After a 6 shows, it's 6 + 3.5 + 3.5 = 13.",
    gen: () => [R(1, 6), R(1, 6), R(1, 6)], shown: t => t >= 6 ? 2 : t >= 3 ? 1 : 0,
    ev: (v, k) => v.slice(0, k).reduce((a, b) => a + b, 0) + 3.5 * (v.length - k),
    item: (x, on) => `<div class="it ${on ? "on" : ""}">${on ? x : "?"}</div>` },
  { id: "cards", name: "Five Cards", em: "🃏", unit: 2, step: 1, widths: [2, 4, 6, 8, 12], mid0: 30,
    blurb: "Pays the total of five cards dealt from a fresh deck (A = 1 up to K = 13). One card is turned after quotes 2, 4 and 6.",
    tip: "A card averages 7, so five are worth 35. After you see some, the rest of the deck changes slightly: turn a King and the remaining cards average a touch less.",
    gen: () => { const d = []; for (let v = 1; v <= 13; v++) for (const s of SUITS) d.push({ v, s }); return shuffle(d).slice(0, 5); },
    shown: t => t >= 6 ? 3 : t >= 4 ? 2 : t >= 2 ? 1 : 0,
    ev: (c, k) => { const seen = c.slice(0, k).reduce((a, x) => a + x.v, 0); return seen + (364 - seen) / (52 - k) * (c.length - k); },
    val: c => c.reduce((a, x) => a + x.v, 0),
    item: (x, on) => `<div class="it ${on ? "on" : ""} ${on && (x.s === "♥" || x.s === "♦") ? "red" : ""}">${on ? (FACE[x.v] || x.v) + x.s : "?"}</div>` },
  { id: "rain", name: "Limerick Rain", em: "🌧", unit: 1, step: 0.5, widths: [1, 2, 3, 4, 6], mid0: 5,
    blurb: "Pays the number of rainy days in Limerick over the next 10. Each day has a 60% chance of rain (it's Limerick). Two days are revealed after quotes 2, 4 and 6.",
    tip: "10 days × 60% = 6 rainy days expected. After 4 days showed 3 rainy, it's 3 + 6 × 0.6 = 6.6.",
    gen: () => Array.from({ length: 10 }, () => Math.random() < 0.6 ? 1 : 0), shown: t => t >= 6 ? 6 : t >= 4 ? 4 : t >= 2 ? 2 : 0,
    ev: (d, k) => d.slice(0, k).reduce((a, b) => a + b, 0) + 0.6 * (d.length - k),
    item: (x, on) => `<div class="it wx ${on ? "on" : ""}">${on ? (x ? "🌧" : "☀️") : "?"}</div>` },
];
const valueOf = (c, items) => c.val ? c.val(items) : items.reduce((a, b) => a + b, 0);

/* the bots. decide(q, ctx) returns "buy" (they buy from you at your ask), "sell" (they sell to you at your bid) or a reason to pass */
const TRADERS = [
  { id: "hugh", name: "Hedge Fund Hugh", av: "🦈", w: 22, kind: "Knows the answer",
    decide: (q, x) => q.ask < x.V ? "buy" : q.bid > x.V ? "sell" : "pass",
    say: { buy: ["I'll take those. Thanks very much.", "Lovely. Don't ask how I know.", "Buying. You'll find out why at settlement."], sell: ["Sell to you? Delighted.", "I'll hit that bid. No reason.", "Yours. Enjoy."], pass: ["Hmm. No. Fair price, annoyingly.", "Nothing for me there.", "Tight. I'll leave it."] } },
  { id: "quentin", name: "Quant Quentin", av: "🤓", w: 18, kind: "Does the maths",
    decide: (q, x) => q.ask < x.EV - 0.25 * x.c.unit ? "buy" : q.bid > x.EV + 0.25 * x.c.unit ? "sell" : "pass",
    say: { buy: ["Your ask is below fair value. Buying.", "Expected value says buy. I always listen to it."], sell: ["Your bid's above fair. Selling, obviously.", "Mispriced. Selling."], pass: ["You're priced around fair value. Respect.", "No edge. Next."] } },
  { id: "darragh", name: "Drunk Darragh", av: "🍺", w: 28, kind: "Knows nothing",
    decide: (q, x) => q.ask - q.bid > 4 * x.c.unit ? "wide" : Math.random() < 0.5 ? "buy" : "sell",
    say: { buy: ["Give us ten of them. What are they?", "BUYING. Ya only live once.", "Buy buy buy. Is the bar still open?"], sell: ["Sell! No wait. Yeah, sell.", "I'll sell ya mine. What did I buy?", "Selling. Feels right."], wide: ["That spread's a rip-off. I'm off to Dolan's.", "Are ya mad? Not at those prices."] } },
  { id: "ciara", name: "Crypto Ciara", av: "🚀", w: 16, kind: "Follows the crowd",
    decide: (q, x) => q.ask - q.bid > 3 * x.c.unit ? "wide" : x.last || (Math.random() < 0.5 ? "buy" : "sell"),
    say: { buy: ["Everyone's buying, so I'm buying. Momentum!", "Number go up. Buying."], sell: ["Everyone's selling, get me out!", "Vibes are off. Selling."], wide: ["Spread's too wide, no gains there.", "Not worth it, the fees, the vibes."] } },
  { id: "bernie", name: "Auntie Bernie", av: "👵", w: 16, kind: "Loves a bargain",
    decide: (q, x) => q.ask <= x.EV + 1.5 * x.c.unit ? "buy" : "dear",
    say: { buy: ["I'll get ten for the grandchildren.", "Ah go on, I'll buy a few.", "Buying. Your mother would want me to."], dear: ["Too dear, love. I'll wait for the sales.", "At that price? I'd rather buy a raffle ticket."] } },
];
const pickTrader = () => { let t = Math.random() * 100; for (const tr of TRADERS) { t -= tr.w; if (t <= 0) return tr; } return TRADERS[0]; };

let G = null;
intro();
function intro() {
  const b = A.store.get("best.market-maker", null);
  app.innerHTML = A.bar("Market Maker") + `<section class="intro">
    <span class="eyebrow">3 contracts · 8 quotes each</span>
    <h1 class="title">Market<br>Maker</h1>
    <p class="lead">You're the market. Quote a price to buy (bid) and a price to sell (ask) on something nobody knows the value of yet. Traders come to you one at a time. Make money on the gap. Don't get picked off.</p>
    <div class="how">
      <div><b>The spread</b>Buy at your bid, sell at your ask. A trader who knows nothing pays you the gap every time.</div>
      <div><b>The sharks</b>Hedge Fund Hugh knows the real answer. He only trades when your price is wrong.</div>
      <div><b>Too wide?</b>A huge spread is safe, but Drunk Darragh walks off to Dolan's and you earn nothing.</div>
      <div><b>Settlement</b>At the end everything you hold is valued at the real answer. Each trade is ${LOT} lots at €1 a point.</div>
    </div>
    ${b != null ? `<p class="note">Your best: <b class="mono" style="color:var(--amber)">${sgn(b)}</b></p>` : ""}
    <div class="row"><button class="btn big" id="go">Open the book ▸</button></div>
    <p class="note">This is the kind of game IMC, Optiver and SIG play in trading interviews, minus the free lunch.</p>
  </section>`;
  $("#go").onclick = () => { G = { ci: 0, total: 0, results: [] }; sfx("bell"); contractIntro(); };
}

function contractIntro() {
  const c = CONTRACTS[G.ci];
  app.innerHTML = A.bar("Market Maker") + `<section class="intro pop">
    <span class="eyebrow">Contract ${G.ci + 1} of ${CONTRACTS.length}</span>
    <h1 class="title" style="font-size:clamp(30px,8vw,48px)">${c.em} ${esc(c.name)}</h1>
    <p class="lead">${esc(c.blurb)}</p>
    <div class="panel"><div class="lab">Your limits</div><p>Each trade is ${LOT} lots. You can be at most ${LIMIT} long or ${LIMIT} short.${G.ci ? "" : ` You can ask the quant intern for fair value at any time, but he charges ${eur(PEEK)} per contract.`}</p></div>
    <div class="row"><button class="btn big" id="go">Start quoting ▸</button></div>
  </section>`;
  $("#go").onclick = () => { startContract(c); };
}

function startContract(c) {
  const items = c.gen();
  G.C = { c, items, V: valueOf(c, items), t: 0, pos: 0, cash: 0, mid: c.mid0, w: c.widths[2], peek: false, last: null, log: [], by: {}, walked: 0, path: [] };
  render(); sfx("click");
}

function render(res) {
  const X = G.C, c = X.c, k = c.shown(X.t), EV = c.ev(X.items, k), q = quote();
  const mark = X.cash + X.pos * EV - (X.peek ? PEEK : 0);
  app.innerHTML = A.bar("Market Maker") + `<div class="stack" style="padding-top:6px">
    <div class="mmtop"><div class="stat"><span>Contract</span><b style="font-size:16px">${c.em} ${G.ci + 1}/3</b></div><div class="stat"><span>Quote</span><b>${Math.min(X.t + 1, TURNS)}/${TURNS}</b></div>
      <div class="stat"><span>Position</span><b class="${X.pos > 0 ? "up" : X.pos < 0 ? "down" : ""}">${X.pos > 0 ? "+" : ""}${X.pos}</b></div><div class="stat"><span>P&amp;L at fair</span><b class="${mark >= 0 ? "up" : "down"}">${sgn(mark)}</b></div></div>
    <div class="panel contract"><div class="row" style="justify-content:space-between"><h2>${c.em} ${esc(c.name)}</h2>${X.peek ? `<span class="peek">Fair value: ${num(EV, 2)}</span>` : `<button class="btn sm ghost" id="peek">🤓 Fair value? (${eur(PEEK)})</button>`}</div>
      <div class="items">${X.items.map((x, i) => c.item(x, i < k)).join("")}</div>
      <p class="note">${esc(c.blurb)}</p></div>
    <div class="panel glow stack">
      <div class="quote"><div class="qside bid"><span>YOU BUY AT</span><b>${fmt(q.bid, c)}</b></div><div class="qmid"><span>spread</span><b>${fmt(X.w, c)}</b></div><div class="qside ask"><span>YOU SELL AT</span><b>${fmt(q.ask, c)}</b></div></div>
      <div><div class="lab">Move your price</div><div class="step"><button data-d="${-2 * c.step}">−${2 * c.step}</button><button data-d="${-c.step}">−${c.step}</button><button data-d="${c.step}">+${c.step}</button><button data-d="${2 * c.step}">+${2 * c.step}</button></div></div>
      <div><div class="lab">Spread width</div><div class="seg" id="wd">${c.widths.map(w => `<button aria-pressed="${w === X.w}" data-w="${w}">${w}</button>`).join("")}</div></div>
      <button class="btn big wide" id="qt">Quote it ▸</button>
    </div>
    ${res ? res : `<div class="panel note">Set a price, then press <b>Quote it</b>. The next trader will look at it and decide.</div>`}
    ${X.log.length ? `<div class="panel"><div class="lab">Trades this contract</div><div class="log">${X.log.slice().reverse().map(l => `<div><span>${l.av} ${esc(l.who)}</span><span class="${l.side === "buy" ? "down" : "up"}">${l.side === "buy" ? "you sold" : "you bought"} ${LOT} @ ${fmt(l.px, c)}</span></div>`).join("")}</div></div>` : ""}
  </div>`;
  $$(".step button").forEach(b => b.onclick = () => { X.mid = Math.max(c.step, X.mid + +b.dataset.d); sfx("click"); render(res); });
  $$("#wd button").forEach(b => b.onclick = () => { X.w = +b.dataset.w; sfx("click"); render(res); });
  $("#qt").onclick = doQuote;
  const pk = $("#peek"); if (pk) pk.onclick = () => { X.peek = true; sfx("coin"); toast(`The intern does some maths. That'll be ${eur(PEEK)}.`); render(res); };
}
const quote = () => { const X = G.C; return { bid: X.mid - X.w / 2, ask: X.mid + X.w / 2 }; };
const fmt = (v, c) => c.step < 1 ? (Math.round(v * 2) / 2).toFixed(1) : String(Math.round(v * 10) / 10);

async function doQuote() {
  const X = G.C, c = X.c, k = c.shown(X.t), EV = c.ev(X.items, k), q = quote();
  $("#qt").disabled = true;
  X.path.push({ t: X.t, EV, bid: q.bid, ask: q.ask });
  const tr = pickTrader();
  let d = tr.decide(q, { V: X.V, EV, c, last: X.last });
  let blocked = false;
  if (d === "buy" && X.pos - LOT < -LIMIT) { blocked = true; } if (d === "sell" && X.pos + LOT > LIMIT) { blocked = true; }
  let res, line = pick(tr.say[d] || tr.say.pass || ["…"]);
  X.by[tr.id] = X.by[tr.id] || { n: 0, edge: 0, tr };
  if (blocked) {
    res = `<span class="mut">You're at your ${d === "buy" ? "short" : "long"} limit, so they couldn't trade.</span>`; line = "Ah, you're full. Never mind.";
  } else if (d === "buy" || d === "sell") {
    const px = d === "buy" ? q.ask : q.bid, edge = d === "buy" ? (px - X.V) * LOT : (X.V - px) * LOT;
    X.pos += d === "buy" ? -LOT : LOT; X.cash += d === "buy" ? px * LOT : -px * LOT;
    X.by[tr.id].n++; X.by[tr.id].edge += edge; X.last = d;
    X.log.push({ who: tr.name, av: tr.av, side: d, px, edge });
    res = d === "buy" ? `<span class="down">${esc(tr.name.split(" ").pop())} BUYS ${LOT} from you at ${fmt(px, c)}</span>` : `<span class="up">${esc(tr.name.split(" ").pop())} SELLS ${LOT} to you at ${fmt(px, c)}</span>`;
    sfx(d === "buy" ? "sell" : "buy"); buzz(12);
  } else {
    if (d === "wide") X.walked++;
    res = `<span class="mut">No trade.</span>`; sfx("click");
  }
  const panel = `<div class="panel pop"><div class="trader"><span class="av">${tr.av}</span><div><div class="tname" style="color:var(--g)">${esc(tr.name)}</div><div class="note">${esc(tr.kind)}</div>
    <div class="bub tline">“${esc(line)}”</div><div class="res">${res}</div></div></div></div>`;
  const before = c.shown(X.t); X.t++; const after = c.shown(X.t);
  if (X.t >= TURNS) { render(panel); $("#qt").disabled = true; await wait(1100); return settle(); }
  render(panel);
  if (after > before) { sfx("coin"); toast(`New information: ${after - before === 1 ? "one more is" : (after - before) + " more are"} showing.`); }
}

async function settle() {
  const X = G.C, c = X.c, pnl = X.cash + X.pos * X.V - (X.peek ? PEEK : 0);
  G.total += pnl; G.results.push({ c, pnl, X });
  sfx(pnl >= 0 ? "cash" : "lose"); if (pnl > 40) confetti(60);
  const rows = TRADERS.filter(t => X.by[t.id] && X.by[t.id].n).map(t => { const b = X.by[t.id]; return `<tr><td>${t.av} ${esc(t.name)}</td><td>${b.n} trade${b.n > 1 ? "s" : ""}</td><td class="${b.edge >= 0 ? "up" : "down"}">${sgn(b.edge)}</td></tr>`; }).join("");
  const L = [], hugh = X.by.hugh, quentin = X.by.quentin;
  if (hugh && hugh.n && hugh.edge < 0) L.push(`<b>Adverse selection:</b> Hugh traded with you ${hugh.n} time${hugh.n > 1 ? "s" : ""} and took ${eur(-hugh.edge)}. When someone who knows more than you wants to trade, that's bad news for your price.`);
  if (quentin && quentin.n && quentin.edge < 0) L.push(`<b>Mispriced:</b> Quentin only trades when your quote is on the wrong side of fair value. He made ${eur(-quentin.edge)} off you. Centre your quote on fair value.`);
  if (X.walked >= 2) L.push(`<b>Too wide:</b> traders walked off ${X.walked} times because your spread was too wide. Safe, but no customers means no money.`);
  if (Math.abs(X.pos) >= 30) L.push(`<b>Inventory risk:</b> you ended ${X.pos > 0 ? "long" : "short"} ${Math.abs(X.pos)}. When you're holding a lot, shift both prices ${X.pos > 0 ? "down, so more people buy from you and fewer sell to you" : "up, so more people sell to you and fewer buy from you"}. Real market makers "skew" like this all day.`);
  if (!L.length) L.push(`<b>Clean book.</b> You earned the spread from the uninformed and kept the sharks mostly at bay. That's the whole job.`);
  app.innerHTML = A.bar("Market Maker") + `<section class="intro pop">
    <span class="eyebrow">Contract ${G.ci + 1} settles</span>
    <div class="panel contract"><h2>${c.em} ${esc(c.name)} = ${num(X.V)}</h2><div class="items">${X.items.map(x => c.item(x, true)).join("")}</div></div>
    <div class="row" style="align-items:flex-end;gap:12px"><span class="big-score ${pnl >= 0 ? "up" : "down"}">${sgn(pnl)}</span><span class="note">on this contract${X.peek ? ` (incl. ${eur(PEEK)} intern fee)` : ""}</span></div>
    <p class="note">You ended ${X.pos === 0 ? "flat" : (X.pos > 0 ? "long " : "short ") + Math.abs(X.pos)} and it settled at ${num(X.V)}.</p>
    ${rows ? `<div class="panel"><table class="tbl"><tr><th>Trader</th><th>Trades</th><th>You made</th></tr>${rows}</table></div>` : `<div class="panel note">Nobody traded with you at all.</div>`}
    <div class="stack">${L.map(l => `<div class="lesson">${l}</div>`).join("")}<div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>Fair value:</b> ${esc(c.tip)}</div></div>
    <div class="row"><button class="btn big" id="nx">${G.ci < CONTRACTS.length - 1 ? "Next contract ▸" : "Final results ▸"}</button></div>
  </section>`;
  scrollTo(0, 0);
  $("#nx").onclick = () => { G.ci++; if (G.ci < CONTRACTS.length) contractIntro(); else final(); };
}

function final() {
  const T = G.total, isBest = A.best("market-maker", Math.round(T));
  const rank = T < 0 ? ["Picked off", "The sharks ate well today. Centre on fair value, then widen a bit."] : T < 60 ? ["Junior trader", "Profitable. The desk will keep you another week."] : T < 160 ? ["Market maker", "You earned the spread and dodged most of Hugh. Proper job."] : ["Optiver's on the phone", "Seriously good. Tight where it's safe, careful where it isn't."];
  const all = {}; G.results.forEach(r => Object.values(r.X.by).forEach(b => { all[b.tr.id] = all[b.tr.id] || { tr: b.tr, n: 0, edge: 0 }; all[b.tr.id].n += b.n; all[b.tr.id].edge += b.edge; }));
  const best = Object.values(all).sort((a, b) => b.edge - a.edge)[0], worst = Object.values(all).sort((a, b) => a.edge - b.edge)[0];
  sfx(T >= 0 ? "win" : "lose"); if (T > 0) confetti();
  app.innerHTML = A.bar("Market Maker") + `<section class="intro pop">
    <span class="eyebrow">End of day</span>
    <div class="row" style="align-items:flex-end;gap:14px"><span class="big-score ${T >= 0 ? "up" : "down"}" id="fin">€0</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>
    <h2 style="font:400 24px var(--display);color:var(--g)">${rank[0]}</h2><p class="lead">${rank[1]}</p>
    <div class="stats">${G.results.map(r => `<div class="stat"><span>${r.c.em} ${esc(r.c.name)}</span><b class="${r.pnl >= 0 ? "up" : "down"}">${sgn(r.pnl)}</b></div>`).join("")}</div>
    ${best && best.edge > 0 ? `<div class="lesson" style="--g:var(--up);--g2:var(--up2)">Your best customer: <b>${best.tr.av} ${esc(best.tr.name)}</b> <span style="white-space:nowrap">(${sgn(best.edge)})</span>. ${best.tr.id === "darragh" || best.tr.id === "bernie" || best.tr.id === "ciara" ? "Uninformed flow is where market makers earn their living." : "Beating an informed trader takes good pricing. Nice."}</div>` : ""}
    ${worst && worst.edge < 0 ? `<div class="lesson" style="--g:var(--down);--g2:var(--down2)">Your nemesis: <b>${worst.tr.av} ${esc(worst.tr.name)}</b> <span style="white-space:nowrap">(${sgn(worst.edge)})</span>.</div>` : ""}
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>How real market makers think:</b> work out fair value, quote either side of it, earn the spread from people who just want to trade, and widen or skew when you think someone knows more than you, or when you're holding too much.</div>
    <div class="row"><button class="btn big" id="again">Play again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  A.countUp($("#fin"), T, v => sgn(v)); $("#again").onclick = () => { G = { ci: 0, total: 0, results: [] }; sfx("bell"); contractIntro(); }; scrollTo(0, 0);
}
