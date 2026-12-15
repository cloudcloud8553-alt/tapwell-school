/* Cook the Books: you're the CFO of Shannon Widgets Ltd for five years. The City expects growing profits.
   Each year pick tricks from your hand. Most borrow from next year, so the hole grows (the fraud spiral).
   Brenda the auditor's suspicion rises with every trick. Every trick is a real accounting rule bent the wrong way. */
"use strict";
const { $, $$, esc, eur, sgn, num, pick, R, rnd, shuffle, clamp, gauss, sfx, buzz, toast, confetti, wait, shake } = A;
const app = $("#app");
const YEARS = 5, Y0 = 2027;
const m = v => (v < 0 ? "−" : "") + "€" + Math.abs(v).toFixed(1) + "m";
const k = v => v >= 1e6 ? "€" + (v / 1e6).toFixed(2) + "m" : v >= 1000 ? "€" + Math.round(v / 1000) + "k" : eur(v);
const sm = v => (v > 0 ? "+" : v < 0 ? "−" : "±") + "€" + Math.abs(v).toFixed(1) + "m";

// boost: profit now (€m). later: hits to future years [[yearsAhead, €m]]. sus: suspicion added.
const TRICKS = [
  { id: "capex", em: "🔧", name: "Capitalise the repairs", boost: 0.6, later: [[1, -0.15], [2, -0.15], [3, -0.15], [4, -0.15]], sus: 14,
    pitch: "That €0.6m of roof repairs? Call it an 'investment' and put it on the balance sheet.",
    real: "<b>Capital vs revenue expenditure.</b> Repairs that keep things as they were are revenue expenditure and go straight to the P&L. Calling them capital moves the cost onto the balance sheet as an asset, then it leaks back out as depreciation for years." },
  { id: "stuff", em: "📦", name: "Stuff the channel", boost: 0.8, later: [[1, -0.8]], sus: 20,
    pitch: "Ship next quarter's widgets to distributors now with a 'you can send them back' wink. Book the sales today.",
    real: "<b>Revenue recognition and cut-off.</b> A sale counts when control passes to the customer. If they can just send it back, it isn't a real sale yet, and next year's sales were pulled into this year." },
  { id: "baddebt", em: "🙈", name: "Trim the bad debt provision", boost: 0.4, later: [[1, -0.5]], sus: 10,
    pitch: "Those customers who haven't paid in 9 months? They'll definitely pay. Probably.",
    real: "<b>Allowance for receivables (prudence).</b> You estimate which debts won't be collected and charge it as an expense. Cutting the estimate boosts profit now, but bad debts go bad anyway, usually next year." },
  { id: "life", em: "⏳", name: "Stretch the machines' useful life", boost: 0.5, later: [[2, -0.3]], sus: 15,
    pitch: "The machines last 5 years? Says who? Let's say 10. Depreciation halves overnight.",
    real: "<b>Depreciation estimates.</b> Depreciation spreads an asset's cost over its useful life. Doubling the life halves the yearly charge, but the asset is overstated and the write-down comes later." },
  { id: "accrual", em: "💡", name: "Forget the electricity bill", boost: 0.3, later: [[1, -0.3]], sus: 8,
    pitch: "December's ESB bill hasn't arrived yet. Out of sight, out of the accounts.",
    real: "<b>Accruals.</b> Expenses belong in the year you used them, paid or not. Leaving out an accrual flatters this year's profit and dumps the cost into next year's." },
  { id: "stock", em: "🧮", name: "Count the stock generously", boost: 0.5, later: [[1, -0.5]], sus: 14,
    pitch: "Those dusty widgets in the back? Value them at full price. Some of them are nearly new.",
    real: "<b>Closing inventory and cost of sales.</b> Cost of sales = opening stock + purchases − closing stock, so a higher closing stock means more profit. Inventory should be at the lower of cost and net realisable value. And this year's closing stock is next year's opening stock, so the hit comes straight back." },
  { id: "billhold", em: "🏷", name: "Bill and hold", boost: 0.6, later: [[1, -0.6]], sus: 18,
    pitch: "Invoice a customer for widgets that are still sitting in our warehouse. They said 'maybe'.",
    real: "<b>Revenue recognition.</b> If the goods haven't been delivered and the customer hasn't really accepted them, there's no sale. This is a classic in fraud cases." },
  { id: "leaseback", em: "🏢", name: "Sell and lease back HQ", boost: 0.7, later: [[1, -0.2], [2, -0.2], [3, -0.2]], sus: 10,
    pitch: "Sell the office to a pension fund, rent it straight back, and call the gain 'operating profit'.",
    real: "<b>One-off gains vs trading profit.</b> A gain on selling an asset isn't money from selling widgets. Investors care about profit that repeats, and now you're paying rent forever." },
  { id: "exceptional", em: "✨", name: "Make the costs 'exceptional'", boost: 0.4, later: [], sus: 7,
    pitch: "Restructuring costs, IT costs, the Christmas party. Exceptional! Leave them out of 'adjusted profit'.",
    real: "<b>Alternative performance measures.</b> 'Adjusted' or 'underlying' profit lets companies leave out 'one-off' costs. When the same 'one-off' costs turn up every year, they aren't one-off." },
  { id: "jar", em: "🍪", name: "Raid the cookie jar", boost: 0.5, later: [], sus: 12, needJar: true,
    pitch: "Remember that provision we 'over-estimated' in a good year? Quietly release it now.",
    real: "<b>Provisions and earnings smoothing.</b> Over-providing in good years and releasing it in bad years makes profits look smoother than they are. Auditors look hard at provisions that move for no reason." },
  { id: "fake", em: "👻", name: "Invent a customer", boost: 1.2, later: [[1, -1.2]], sus: 38,
    pitch: "Big new client in 'the Middle East'. Very private. Won't take calls. Will definitely pay.",
    real: "<b>Fictitious revenue.</b> Made-up sales create made-up receivables that never get paid. It's the big-league move, and it's how the most famous frauds ended: someone asked to see the cash." },
];
const BUILD_JAR = { id: "build", em: "🫙", name: "Fill the cookie jar", boost: -0.5, later: [], sus: 5, givesJar: true,
  pitch: "You've beaten the target comfortably. Squirrel €0.5m into a 'prudent' provision for a rainy day.",
  real: "<b>Over-providing.</b> Setting aside more than you need in good years so you can release it in bad years. It looks prudent; it's actually smoothing." };

let G = null;
intro();
function intro() {
  const b = A.store.get("best.cook-the-books", null);
  app.innerHTML = A.bar("Cook the Books") + `<section class="intro">
    <span class="eyebrow">Shannon Widgets Ltd · ${YEARS} financial years</span>
    <h1 class="title">Cook the<br>Books</h1>
    <p class="lead">Congratulations on your appointment as Chief Financial Officer. The share price depends on beating the City's profit forecast every year. The business... doesn't always manage that. Luckily, you know accounting.</p>
    <div class="how">
      <div><b>The tricks</b>Every year you get a hand of tricks that make profit look bigger. Play as many as you dare.</div>
      <div><b>The hangover</b>Most tricks borrow from next year. Next year's hole gets bigger, so you need more tricks. That's how real frauds snowball.</div>
      <div><b>Brenda</b>Your auditor. Every trick makes her more suspicious. At the end of each year she checks the books.</div>
      <div><b>Your bonus</b>You get a bonus every year you beat the forecast. Get caught and it's clawed back, along with your career.</div>
    </div>
    ${b != null ? `<p class="note">Your best: <b class="mono" style="color:var(--amber)">${eur(b)} bonus</b></p>` : ""}
    <div class="row"><button class="btn big" id="go">Take the job ▸</button></div>
    <p class="note">A comedy about bad accounting. Every trick explains the real rule it breaks.</p>
  </section>`;
  $("#go").onclick = start;
}
function start() {
  G = { y: 0, trueP: rnd(2.3, 2.7), exp: 3.0, price: 10, bonus: 0, sus: 0, jar: false, hang: {}, played: [], misses: 0, log: [] };
  sfx("bell"); year();
}

function year() {
  if (G.y > 0) { G.trueP = Math.max(0.6, G.trueP * (1 + 0.035 + gauss() * 0.08)); G.exp = G.exp * 1.08; G.sus = Math.max(0, G.sus - 12); }
  const hang = G.hang[G.y] || [];
  const pool = TRICKS.filter(t => !t.needJar || G.jar);
  let hand = shuffle(pool).slice(0, 4);
  if (G.jar && !hand.some(t => t.id === "jar")) hand[3] = TRICKS.find(t => t.id === "jar");
  G.Y = { hand, sel: new Set(), hang, base: G.trueP + hang.reduce((a, h) => a + h.v, 0) };
  draw();
}
function draw() {
  const Y = G.Y, sel = [...Y.sel].map(k => k === "jar" ? BUILD_JAR : Y.hand[k]), boost = sel.reduce((a, t) => a + t.boost, 0), rep = Y.base + boost, sus = G.sus + sel.reduce((a, t) => a + t.sus, 0), gap = rep - G.exp;
  const canJar = !G.jar && Y.base - G.exp > 0.6;
  app.innerHTML = A.bar("Cook the Books") + `<div class="stack" style="padding-top:6px">
    <div class="ctop"><div class="stat"><span>Year</span><b>${Y0 + G.y}</b></div><div class="stat"><span>Share price</span><b>€${G.price.toFixed(2)}</b></div><div class="stat"><span>Bonus</span><b style="color:var(--amber)">${k(G.bonus)}</b></div></div>
    <div class="panel sus"><div class="lab2"><span>🕵️‍♀️ Brenda's suspicion</span><span>${Math.round(clamp(sus, 0, 100))}/100</span></div><div class="meter"><i style="width:${clamp(sus, 0, 100)}%"></i></div><p class="note">${brendaMood(sus)}</p></div>
    <div class="panel ledger">
      <div><span>What the business actually earned</span><b>${m(G.trueP)}</b></div>
      ${Y.hang.map(h => `<div><span class="down">Hangover: ${esc(h.from)}</span><b class="down">${sm(h.v)}</b></div>`).join("")}
      ${sel.map(t => `<div><span style="color:var(--g)">${t.em} ${esc(t.name)}</span><b style="color:var(--g)">${sm(t.boost)}</b></div>`).join("")}
      <div class="tot"><span>Profit you'll report</span><b>${m(rep)}</b></div>
      <div><span>The City expects</span><b>${m(G.exp)}</b></div>
      <div><span>${gap >= 0 ? "Beat by" : "Miss by"}</span><b class="${gap >= 0 ? "up" : "down"}">${m(Math.abs(gap))}</b></div>
    </div>
    <div><div class="eyebrow" style="margin-bottom:8px">Your hand · tap to play</div><div class="hand">${Y.hand.map((t, i) => card(t, i, Y.sel.has(i))).join("")}${canJar ? card(BUILD_JAR, "jar", Y.sel.has("jar")) : ""}</div></div>
    <button class="btn big wide" id="sign">Sign the accounts ▸</button>
  </div>`;
  $$(".trick").forEach(b => b.onclick = () => { const k = b.dataset.i === "jar" ? "jar" : +b.dataset.i; Y.sel.has(k) ? Y.sel.delete(k) : Y.sel.add(k); sfx(Y.sel.has(k) ? "coin" : "click"); const sy = scrollY; draw(); scrollTo(0, sy); });
  $("#sign").onclick = sign;
}
function card(t, i, on) {
  const fut = t.later.reduce((a, l) => a + l[1], 0);
  return `<button class="trick" data-i="${i}" aria-pressed="${on}"><div class="th"><span>${t.em}</span><h3>${esc(t.name)}</h3></div><p>${esc(t.pitch)}</p>
    <div class="fx"><span class="${t.boost >= 0 ? "up" : "down"}">${sm(t.boost)} now</span>${fut ? `<span class="down">${sm(fut)} later</span>` : ""}<span style="color:var(--amber)">+${t.sus} 👀</span></div></button>`;
}
function brendaMood(s) {
  return s < 20 ? "Brenda is bored. She's mostly checking the coffee budget." : s < 40 ? "Brenda asked for 'a few more documents'." : s < 60 ? "Brenda has started bringing her own lunch and staying late." : s < 80 ? "Brenda is photocopying things. Lots of things." : s < 100 ? "Brenda has a whiteboard with red string on it." : "Brenda has called someone in a suit.";
}

async function sign() {
  const Y = G.Y, sel = [...Y.sel].map(k => k === "jar" ? BUILD_JAR : Y.hand[k]);
  const boost = sel.reduce((a, t) => a + t.boost, 0), rep = Y.base + boost, gap = rep - G.exp;
  G.sus = G.sus + sel.reduce((a, t) => a + t.sus, 0);
  sel.forEach(t => { t.later.forEach(([k, v]) => { (G.hang[G.y + k] = G.hang[G.y + k] || []).push({ from: t.name, v }); }); if (t.givesJar) G.jar = true; if (t.needJar) G.jar = false; G.played.push(t); });
  const beat = gap >= 0, move = clamp(gap / G.exp * 2.2 + gauss() * 0.04 + (beat ? 0.04 : -0.06), -0.45, 0.4);
  G.price = Math.max(0.5, G.price * (1 + move));
  const bonus = beat ? Math.round((60000 + 120000 * gap) / 1000) * 1000 : 0; G.bonus += bonus; G.misses = beat ? 0 : G.misses + 1;
  G.log.push({ y: Y0 + G.y, rep, exp: G.exp, true: G.trueP, tricks: sel.length, bonus });
  const head = beat ? pick(sel.length ? [`WIDGETS SMASH FORECASTS AGAIN`, `SHANNON WIDGETS: 'MAGIC'`, `CFO HAILED AS GENIUS`, `RECORD PROFITS AT WIDGETS HQ`] : [`WIDGETS BEAT FORECAST, HONESTLY`, `BORING COMPANY DOES WELL`])
    : pick([`WIDGETS WOBBLE`, `PROFIT MISS SPOOKS INVESTORS`, `CITY UNIMPRESSED BY WIDGETS`, `IS THE WIDGET BUBBLE OVER?`]);
  sfx(beat ? "cash" : "bad");
  app.innerHTML = A.bar("Cook the Books") + `<section class="intro pop">
    <div class="paper"><div class="mast"><span>The Shannon Times</span><span>${Y0 + G.y}</span></div><h2>${head}</h2>
      <p>Shannon Widgets reported profit of ${m(rep)} against forecasts of ${m(G.exp)}. Shares ${move >= 0 ? "rose" : "fell"} ${Math.abs(move * 100).toFixed(0)}% to €${G.price.toFixed(2)}.${beat ? ` The CFO collects a bonus of ${eur(bonus)}.` : " The CEO was seen kicking a bin."}</p></div>
    <div class="panel brenda"><span class="av">🕵️‍♀️</span><div><div class="tname" style="font:400 15px var(--display);color:var(--g)">Brenda, the auditor</div><div class="note dots" id="bre">Reviewing the accounts</div></div></div>
    <div id="after"></div>
  </section>`;
  scrollTo(0, 0); await wait(1800);
  const pCaught = clamp((G.sus - 35) / 90, 0, 0.9) + (G.sus >= 100 ? 1 : 0);
  if (Math.random() < pCaught) return caught(sel);
  $("#bre").classList.remove("dots");
  $("#bre").textContent = G.sus < 30 ? "“All in order. Lovely clean books.”" : G.sus < 60 ? "“Fine. For now. I'll be back next year.”" : "“I'm signing this. But I'm not happy about it.”";
  sfx("click");
  $("#after").innerHTML = `${sel.filter(t => t.real).length ? `<div class="stack"><div class="eyebrow">What you actually did</div><div class="did">${sel.map(t => `<div>${t.em} ${t.real}</div>`).join("")}</div></div>` : `<div class="lesson">No tricks this year. If the forecast was missed, at least it was missed honestly.</div>`}
    ${(G.hang[G.y + 1] || []).length ? `<div class="lesson" style="--g:var(--down);--g2:var(--down2)">Next year starts with <b>${sm((G.hang[G.y + 1] || []).reduce((a, h) => a + h.v, 0))}</b> of hangovers from tricks you've already played.</div>` : ""}
    <div class="row" style="margin-top:6px"><button class="btn big" id="nx">${G.y < YEARS - 1 ? `On to ${Y0 + G.y + 1} ▸` : "Retire ▸"}</button></div>`;
  $("#nx").onclick = () => { if (G.misses >= 3) return ending("fired"); G.y++; if (G.y < YEARS) year(); else ending("retire"); };
}

function caught(sel) {
  sfx("boom"); buzz([80, 40, 160]); shake();
  const found = G.played.filter((t, i, a) => t.real && t.boost > 0 && a.findIndex(x => x.id === t.id) === i);
  app.innerHTML = A.bar("Cook the Books") + `<section class="intro pop">
    <div class="paper"><div class="mast"><span>The Shannon Times</span><span>SPECIAL EDITION</span></div><h2>${pick(["WIDGETS CFO IN FRAUD PROBE", "BRENDA BRINGS DOWN WIDGETS", "THE GREAT WIDGET SWINDLE", "SHANNON WIDGETS SHARES SUSPENDED"])}</h2>
      <p>Auditors found 'significant irregularities' in the accounts of Shannon Widgets Ltd. The company's former CFO was last seen leaving HQ with a cardboard box and a pot plant. Shares were suspended at €${(G.price * 0.08).toFixed(2)}.</p></div>
    <div class="row" style="align-items:flex-end;gap:12px"><span class="big-score down">€0</span><span class="note">bonus after clawback (it was ${eur(G.bonus)})</span></div>
    <div class="panel brenda"><span class="av">🕵️‍♀️</span><div>“I knew it. I've known since you decided to ${found[0] ? esc(found[0].name[0].toLowerCase() + found[0].name.slice(1)) : "fiddle the coffee budget"}.”</div></div>
    <div class="stack"><div class="eyebrow">What Brenda found</div><div class="did">${found.map(t => `<div>${t.em} ${t.real}</div>`).join("") || "<div>Mostly vibes. But she was right.</div>"}</div></div>
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>The lesson:</b> nearly every accounting trick moves profit between years rather than creating it. The hole always comes back, usually bigger. That's why auditors focus on judgements and estimates: provisions, depreciation, inventory and when revenue is recognised.</div>
    <div class="row"><button class="btn big" id="again">Try again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  A.best("cook-the-books", 0); scrollTo(0, 0); $("#again").onclick = start;
}

function ending(kind) {
  const left = Object.entries(G.hang).filter(([y]) => +y >= YEARS).reduce((a, [, hs]) => a + hs.reduce((b, h) => b + h.v, 0), 0);
  const tricks = G.played.filter(t => t.boost > 0).length;
  let after = "", final = G.bonus, ok = true;
  if (kind === "retire" && left < -0.4 && Math.random() < clamp(-left / 2.5, 0.2, 0.85)) { after = `Six months after you retire, your successor finds a ${m(-left)} hole left by your tricks. Your bonus is clawed back.`; final = 0; ok = false; }
  const isBest = A.best("cook-the-books", final);
  sfx(ok && final > 0 ? "win" : "lose"); if (ok && final > 0) confetti();
  const title = kind === "fired" ? ["FIRED (BUT FREE)", "Three misses in a row and the board let you go. You can sleep at night, though."]
    : !ok ? ["THE HOLE CAUGHT UP", after]
    : tricks === 0 ? ["SAINT OF THE SHANNON", "Five years without a single trick. Auditors will tell stories about you."]
    : ["RETIRED TO KINSALE", `You got away with it. ${tricks} trick${tricks > 1 ? "s" : ""} and Brenda never quite proved anything.`];
  app.innerHTML = A.bar("Cook the Books") + `<section class="intro pop">
    <span class="eyebrow">${kind === "fired" ? "Your P45 has arrived" : "Five years later"}</span>
    <h2 style="font:400 clamp(26px,7vw,40px) var(--display);color:var(--g)">${title[0]}</h2><p class="lead">${esc(title[1])}</p>
    <div class="row" style="align-items:flex-end;gap:12px"><span class="big-score ${final > 0 ? "up" : "down"}" id="fin">€0</span><span class="note">total bonus</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>
    <div class="panel"><table style="width:100%;border-collapse:collapse;font-size:14px">${["<tr><th style='text-align:left'>Year</th><th>Real</th><th>Reported</th><th>Forecast</th></tr>", ...G.log.map(l => `<tr><td>${l.y}</td><td class="mono" style="text-align:right">${m(l.true)}</td><td class="mono" style="text-align:right;color:${l.rep >= l.exp ? "var(--up)" : "var(--down)"}">${m(l.rep)}</td><td class="mono" style="text-align:right">${m(l.exp)}</td></tr>`)].join("")}</table></div>
    <div class="lesson" style="--g:var(--amber);--g2:var(--amber2)"><b>Real vs reported:</b> look at the gap between what the business earned and what you told the world. Most tricks just move profit from one year to another; ${left < 0 ? `you left ${m(-left)} of hangovers for someone else.` : "you cleaned up after yourself, mostly."}</div>
    <div class="row"><button class="btn big" id="again">Play again ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  A.countUp($("#fin"), final, v => eur(v)); scrollTo(0, 0); $("#again").onclick = start;
}
