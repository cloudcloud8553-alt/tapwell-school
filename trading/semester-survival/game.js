/* Semester Survival: September to May in Limerick on a student budget. 24 weeks, one event card a week.
   Four meters: money, grades, craic, energy. Run out of money (twice), grades or craic and it's over.
   Lessons at the end: where the money went, what subscriptions cost, the price of working vs studying. Rough prices. */
"use strict";
const { $, $$, esc, eur, sgn, num, pick, R, rnd, shuffle, clamp, sfx, buzz, toast, confetti, wait } = A;
const app = $("#app");
const WEEKS = 24, WAGE = 14.15, RENT = 165, FOOD = 55;
const DATES = ["8 Sep", "15 Sep", "22 Sep", "29 Sep", "6 Oct", "13 Oct", "20 Oct", "27 Oct", "3 Nov", "10 Nov", "17 Nov", "24 Nov", "19 Jan", "26 Jan", "2 Feb", "9 Feb", "16 Feb", "23 Feb", "2 Mar", "9 Mar", "16 Mar", "23 Mar", "30 Mar", "6 Apr"];
const CAT = { rent: "Rent", food: "Food", out: "Nights out", takeaway: "Takeaways", subs: "Subscriptions", travel: "Travel", college: "College stuff", stuff: "Random stuff", bills: "Bills" };

/* effects: m = money, g = grades, h = craic, e = energy, cat = spending category, sub = weekly subscription {name, m, h, e, cat}, food = change to weekly food bill for n weeks */
const EVENTS = [
  { em: "🎂", t: "Flatmate's birthday", x: "It's your flatmate's birthday. The group chat is unhinged. Dolan's has been mentioned.", c: [
    ["Full send to Dolan's", { m: -45, h: 15, e: -15, g: -2, cat: "out" }, "Legendary night. Your bank app is not speaking to you."], ["Pres, then home by 1", { m: -15, h: 8, e: -5, cat: "out" }, "Perfectly balanced. Very mature. Slightly boring."], ["Stay in and study", { g: 4, h: -8 }, "Nobody will remember the night. Except you, who missed it."]] },
  { em: "⚡", t: "Pinergy is screaming", x: "The meter's beeping. €2.40 credit left. It's 11pm and the heating's on.", c: [
    ["Top up €20", { m: -20, cat: "bills" }, "Light. Heat. Civilisation."], ["Ignore it, it'll be grand", { risk: [0.6, { m: -25, h: -10, e: -5, cat: "bills" }, "It was not grand. Cold shower, dark flat, emergency top-up."], cat: "bills" }, "Somehow it lasted till payday. Living dangerously."]] },
  { em: "🧥", t: "Jacket emergency", x: "Your only jacket has given up. It's Limerick. It's raining sideways.", c: [
    ["Penneys, €25", { m: -25, cat: "stuff" }, "Penneys never lets you down."], ["Brown Thomas, €180", { m: -180, h: 10, cat: "stuff" }, "You look incredible. You're eating beans till Christmas."], ["Two hoodies and hope", { e: -8, h: -3 }, "Damp. Very damp."]] },
  { em: "👻", t: "The group project ghost", x: "One member of your group hasn't replied in 9 days. The deadline is Friday.", c: [
    ["Do his part yourself", { g: 6, e: -15 }, "Good mark, no thanks, deep resentment."], ["Email the lecturer", { g: 2, h: -3 }, "Awkward, but fair. He reappears with 'sorry lads'."], ["Let it slide", { g: -6 }, "The project was, generously, a C."]] },
  { em: "🍔", t: "2am Supermac's", x: "It's late, you're hungry, and the curry chips are calling.", c: [
    ["Curry chips and a burger, €12", { m: -12, h: 5, cat: "takeaway" }, "Worth every cent. You regret nothing."], ["Toast at home", { e: 3 }, "Sensible. Sad. Toast."]] },
  { em: "📱", t: "Cracked phone screen", x: "Face-down on the footpath outside Moylish. Spiderweb.", c: [
    ["Get it repaired, €90", { m: -90, cat: "stuff" }, "Good as new. Wallet less so."], ["Live with it", { h: -5 }, "You now read every message through a kaleidoscope."]] },
  { em: "💼", t: "Extra shifts going", x: "Work is short-staffed. Your manager wants you in all weekend.", c: [
    [`Take them (+${eur(16 * WAGE)})`, { m: Math.round(16 * WAGE), e: -18, g: -4, h: -4, income: true }, "Rich. Exhausted. Rich, though."], ["Say you're busy", { h: 2 }, "You were not busy. You watched three films."]] },
  { em: "🏋️", t: "Gym membership offer", x: "€30 a month, student rate. 'New year, new me' energy, in October.", c: [
    ["Sign up (€7/week)", { sub: { name: "Gym", m: -7, h: 1, e: 2, cat: "subs" } }, "Week one: motivated. We'll see about week six."], ["Run outside for free", { e: 2, h: -2 }, "Character-building. Wet."]] },
  { em: "📺", t: "Streaming temptation", x: "A new series dropped and everyone's talking about it. Netflix plus Spotify Premium?", c: [
    ["Subscribe to both (€5/week)", { sub: { name: "Streaming", m: -5, h: 2, cat: "subs" } }, "It's only €5 a week. (That's what they all say.)"], ["Borrow a flatmate's login", { h: 1 }, "Classic. Until they change the password."]] },
  { em: "📚", t: "Deadline tomorrow", x: "The assignment worth 20% is due at 9am. You have... an introduction.", c: [
    ["Library all-nighter", { g: 8, e: -22 }, "Submitted at 8:58. You saw the sunrise. It wasn't pretty."], ["Ask for an extension", { g: 3, h: -2 }, "Granted, with a look."], ["Submit what you have", { g: -6, e: 5 }, "Bold minimalism."]] },
  { em: "⏰", t: "9am Monday lecture", x: "It's raining, it's Monday, and it's Cost Accounting.", c: [
    ["Go", { g: 3, e: -4 }, "Turns out that was the one where she explained the exam."], ["Sleep in, watch the recording", { e: 6, g: 1 }, "You watched it at 2x speed. Mostly."], ["Sleep in, never watch it", { e: 8, g: -3 }, "Bliss. Followed by panic in week 11."]] },
  { em: "🚌", t: "Home for the weekend?", x: "Mam's doing a roast. The bus is €20 return.", c: [
    ["Go home", { m: -20, h: 10, e: 8, food: [-25, 1], cat: "travel" }, "Fed, rested, and sent back with a bag of leftovers."], ["Stay in Limerick", { h: -2 }, "Quiet weekend. Very quiet."]] },
  { em: "🍕", t: "Society freshers' stall", x: "Free pizza and a €2 membership. Somebody's very enthusiastic about board games.", c: [
    ["Join (€2)", { m: -2, h: 8, cat: "college" }, "You've made three new friends and learned what Catan is."], ["Take the pizza and run", { h: 2 }, "Free pizza is free pizza."]] },
  { em: "📕", t: "Textbook required", x: "The lecturer 'strongly recommends' a €95 textbook.", c: [
    ["Buy it new, €95", { m: -95, g: 3, cat: "college" }, "Beautiful book. You'll open it twice."], ["Second-hand, €35", { m: -35, g: 3, cat: "college" }, "Someone else's highlighting is included free."], ["Library copy", { g: 2, e: -3 }, "There's one copy, and 200 students."]] },
  { em: "✈️", t: "Ryanair sale", x: "€19.99 to Barcelona. (€140 all-in, after bags, the bus to Shannon and a seat.)", c: [
    ["Book it", { m: -140, h: 20, g: -4, e: -6, cat: "travel" }, "Sun, sangria, and a lecture you'll never catch up on."], ["Resist", { h: -3 }, "Strong. Your Instagram feed is a cruel place this week."]] },
  { em: "💻", t: "Laptop dies", x: "Black screen. Week before the deadline. Of course.", c: [
    ["Repair it, €150", { m: -150, cat: "college" }, "Fixed. The repair man said 'you'd want to stop eating over it'."], ["Borrow a flatmate's", { h: -6, g: -3 }, "Their keyboard has crumbs. Your essay has their autocorrect."], ["Library computers only", { e: -8, g: -2 }, "Moylish library at 8am is a vibe."]] },
  { em: "🥡", t: "Meal-prep Sunday", x: "Your flatmate swears by it. €15 on containers and a big shop could cut your food bill.", c: [
    ["Try it", { m: -15, food: [-15, 4], e: -3, cat: "food" }, "Chicken, rice and broccoli for four weeks. Your food bill drops €15 a week."], ["Nah", {}, "Freedom of choice. Mostly chosen by Supermac's."]] },
  { em: "🚀", t: "Crypto Ciara's tip", x: "'$SPUD is going to 10x, trust me.' She seems very sure. She's always very sure.", c: [
    ["Put €100 in", { m: -100, risk: [0.25, { m: 400, h: 10 }, "IT 5X'D. Ciara is unbearable now. You sell immediately."], cat: "stuff" }, "$SPUD went to zero. Ciara says it's 'a long-term play'."], ["Pass", {}, "Your €100 is safe. Ciara calls you a 'normie'."]] },
  { em: "📦", t: "Care package!", x: "A box arrives from home. Tea, biscuits, a tenner, and a note that says 'eat a vegetable'.", c: [
    ["Ah, Mam", { m: 10, h: 8, food: [-20, 1] }, "You ate the biscuits first. Not a vegetable in sight."]] },
  { em: "🤧", t: "Freshers' flu", x: "Half the campus is coughing. Now so are you.", c: [
    ["Lemsip and bed, €8", { m: -8, e: -10, g: -2, cat: "stuff" }, "Three days lost. You've watched all of Love Island."], ["Push through it", { e: -20, h: -5 }, "You're 'fine'. You are not fine."]] },
  { em: "🍕", t: "Takeaway night", x: "The flat wants Domino's. €12 each. Two for Tuesday, apparently.", c: [
    ["In", { m: -12, h: 6, cat: "takeaway" }, "Pizza and chaos. A good night."], ["Cook pasta instead", { m: -3, h: -2, cat: "food" }, "€3 of pasta, and the smell of their pizza."]] },
  { em: "☕", t: "The coffee habit", x: "A €3.50 coffee before every lecture has become... a thing.", c: [
    ["Keep it (€15/week)", { sub: { name: "Coffee", m: -15, h: 2, e: 2, cat: "subs" } }, "It's a personality now."], ["Bring a flask", { h: -1 }, "Your flask leaks into your bag. Every time."]] },
  { em: "🎫", t: "Lost student card", x: "It's somewhere between the Stables and your bed.", c: [
    ["Replace it, €15", { m: -15, cat: "college" }, "New card, same terrible photo."]] },
  { em: "🎉", t: "Big night in town", x: "Thursday night, everyone's going out. It's the 'last one before exams' (it isn't).", c: [
    ["Out till close", { m: -50, h: 14, e: -16, g: -3, cat: "out" }, "Tremendous. Friday's 9am does not exist for you."], ["A few and home", { m: -20, h: 6, e: -5, cat: "out" }, "The perfect night: you remember it."], ["Not tonight", { h: -4, e: 4 }, "FOMO hits hard around midnight."]] },
  { em: "🧾", t: "Fine from accommodation", x: "A noise complaint. Apparently 3am karaoke isn't 'reasonable use'.", c: [
    ["Pay the €50", { m: -50, h: -3, cat: "stuff" }, "Worth it for the Bohemian Rhapsody, honestly."], ["Appeal it", { risk: [0.5, { m: -75, h: -5, cat: "stuff" }, "Appeal rejected, fine increased. Brilliant."], e: -3 }, "Appeal successful! You argued it was 'cultural'."]] },
  { em: "🧑‍🏫", t: "Grinds offer", x: "A first year will pay you €25 an hour to help with their maths. 2 hours a week.", c: [
    ["Take it (+€50/week)", { sub: { name: "Grinds income", m: 50, e: -2, g: 1, cat: "income" } }, "Teaching it means you finally understand it."], ["No time", {}, "Fair enough."]] },
  { em: "🛒", t: "Lidl middle aisle", x: "A 'professional' panini maker for €19.99. You don't need it. You want it.", c: [
    ["Buy it", { m: -20, h: 4, cat: "stuff" }, "You'll use it twice. Both times were great."], ["Walk away", {}, "The middle aisle will be there next week. It always is."]] },
  { em: "📊", t: "Study group", x: "Some people from your class are starting a weekly study group in the library.", c: [
    ["Join", { g: 6, h: 3, e: -4 }, "You learn more in an hour than in a week of lectures."], ["Study alone", { g: 2 }, "Fine, but nobody to ask."]] },
];
const XMAS = { em: "🎄", t: "Christmas break", x: "Five weeks off. Smyths is hiring for the Christmas rush.", c: [
  ["Work in Smyths (+€700)", { m: 700, e: -10, h: -5, income: true }, "You've sold 40 Barbie Dreamhouses. You dream of them."], ["Rest and see everyone at home", { h: 20, e: 25 }, "Fully recharged. Fully skint."], ["Bit of both (+€350)", { m: 350, h: 8, e: 10, income: true }, "The sensible choice."]] };

let G = null;
intro();
function intro() {
  const b = A.store.get("best.semester-survival", null);
  app.innerHTML = A.bar("Semester Survival") + `<section class="intro">
    <span class="eyebrow">Sept → April · ${WEEKS} weeks · Limerick</span>
    <h1 class="title">Semester<br>Survival</h1>
    <p class="lead">You've €1,800 saved from the summer. Rent is ${eur(RENT)} a week, food is about ${eur(FOOD)}. Something happens every week. Make it to the end of the year with your money, your grades and your sanity.</p>
    <div class="how">
      <div><b>💶 Money</b>Hit −€200 and you have to ring home. Do it twice and you're going home.</div>
      <div><b>📚 Grades</b>Exams in week 12 and week 24. You need 40 to pass.</div>
      <div><b>🎉 Craic</b>All work and no play and you'll pack it in.</div>
      <div><b>⚡ Energy</b>Run on empty and your grades suffer and you get sick.</div>
    </div>
    <div class="panel setup"><div class="eyebrow">First: how are you paying for this?</div>
      <div class="choices">
        <button class="choice" data-f="0"><span class="t">Part-time job, 10 hours a week</span><span class="fx"><span class="up">+${eur(10 * WAGE)}/wk</span></span></button>
        <button class="choice" data-f="1"><span class="t">Part-time job, 20 hours a week</span><span class="fx"><span class="up">+${eur(20 * WAGE)}/wk</span><span class="down">📚▼ ⚡▼</span></span></button>
        <button class="choice" data-f="2"><span class="t">A grant, plus 5 hours of work</span><span class="fx"><span class="up">+${eur(100 + 5 * WAGE)}/wk</span></span></button>
      </div></div>
    ${b != null ? `<p class="note">Your best: <b class="mono" style="color:var(--amber)">${eur(b)} left over</b></p>` : ""}
    <p class="note">Rough Limerick student prices. Minimum wage is ${eur(WAGE, 2)} an hour (2026).</p>
  </section>`;
  $$("[data-f]").forEach(b => b.onclick = () => start(+b.dataset.f));
}
function start(f) {
  const inc = [10 * WAGE, 20 * WAGE, 100 + 5 * WAGE][f];
  G = { w: 0, m: 1800, g: 64, h: 65, e: 70, inc, hrs: [10, 20, 5][f], f, subs: [], foodAdj: [], spend: {}, earned: 0, calls: 0, deck: shuffle(EVENTS), log: [], repeat: false };
  sfx("bell"); week();
}
const meterCol = v => v < 25 ? "var(--down)" : v < 45 ? "var(--amber)" : "var(--up)";
function hud() {
  return `<div class="wk"><span>WEEK ${G.w + 1}/${WEEKS}</span><span class="prog"><i style="width:${G.w / WEEKS * 100}%"></i></span><span>${DATES[G.w]}</span></div>
    <div class="stop"><div class="cash"><span>BANK</span><b class="${G.m >= 0 ? "" : "down"}" id="money">${eur(G.m)}</b></div>
    <div class="meters">${[["📚 Grades", "g"], ["🎉 Craic", "h"], ["⚡ Energy", "e"]].map(([l, k]) => `<div class="mt"><span>${l}</span><span class="bar2"><i style="width:${clamp(G[k], 0, 100)}%;background:${meterCol(G[k])}"></i></span><b>${Math.round(G[k])}</b></div>`).join("")}</div></div>
    ${G.subs.length ? `<div class="subs">${G.subs.map(s => `<span>${esc(s.name)} ${s.m >= 0 ? "+" : "−"}€${Math.abs(s.m)}/wk</span>`).join("")}</div>` : ""}`;
}
function fxChips(e) {
  const out = []; const ar = (v, ic) => v ? `<span class="${v > 0 ? "up" : "down"}">${ic}${v > 0 ? "▲" : "▼"}</span>` : "";
  if (e.m) out.push(`<span class="${e.m > 0 ? "up" : "down"}">${sgn(e.m)}</span>`);
  if (e.sub) out.push(`<span class="${e.sub.m > 0 ? "up" : "down"}">${sgn(e.sub.m)}/wk</span>`);
  if (e.food) out.push(`<span class="up">food ▼</span>`);
  if (e.risk) out.push(`<span style="color:var(--amber)">🎲 risky</span>`);
  out.push(ar(e.g, "📚"), ar(e.h, "🎉"), ar(e.e, "⚡"));
  return out.filter(Boolean).join("");
}
function week() {
  if (G.w === 12 && !G.xmasDone) return event(XMAS, true);
  const ev = G.deck.length ? G.deck.pop() : pick(EVENTS);
  event(ev);
}
function event(ev, isX) {
  app.innerHTML = A.bar("Semester Survival") + `<div class="stack" style="padding-top:6px">${hud()}
    <div class="panel glow ev pop"><span class="em">${ev.em}</span><h2>${esc(ev.t)}</h2><p>${esc(ev.x)}</p>
      <div class="choices">${ev.c.map(([l, e], i) => `<button class="choice" data-c="${i}"><span class="t">${esc(l)}</span><span class="fx">${fxChips(e)}</span></button>`).join("")}</div></div>
    <div class="panel ledger2" id="led"><div><span>Every week</span><span></span></div><div><span>Rent</span><span class="down">−${eur(RENT)}</span></div><div><span>Food</span><span class="down">−${eur(foodBill())}</span></div><div><span>${G.f === 2 ? "Grant + wages" : "Wages"} (${G.hrs} hrs)</span><span class="up">+${eur(G.inc)}</span></div></div>
  </div>`;
  $$("[data-c]").forEach(b => b.onclick = () => choose(ev, +b.dataset.c, isX));
}
const foodBill = () => Math.max(20, FOOD + G.foodAdj.filter(f => f.n > 0).reduce((a, f) => a + f.v, 0));
const spend = (cat, v) => { if (v < 0) G.spend[cat] = (G.spend[cat] || 0) - v; };

async function choose(ev, i, isX) {
  let [, e, msg] = ev.c[i];
  if (e.risk) { const [p, alt, altMsg] = e.risk; if (Math.random() < p) { e = Object.assign({}, e, alt); msg = altMsg; delete e.risk; } }
  apply(e);
  if (isX) G.xmasDone = true;
  // the weekly basics (Christmas is a break, no rent week)
  if (!isX) { G.m -= RENT; spend("rent", -RENT); const fb = foodBill(); G.m -= fb; spend("food", -fb); G.m += G.inc; G.earned += G.inc;
    G.foodAdj.forEach(f => f.n--); G.subs.forEach(s => { G.m += s.m; if (s.m < 0) spend(s.cat, s.m); else G.earned += s.m; G.h += s.h || 0; G.e += s.e || 0; G.g += s.g || 0; });
    G.g -= 0.4 + (G.hrs >= 20 ? 0.6 : 0) + (G.e < 25 ? 1 : 0); G.h -= 1.5; G.e += 4 - (G.hrs >= 20 ? 3 : 0); }
  G.g = clamp(G.g, 0, 100); G.h = clamp(G.h, 0, 100); G.e = clamp(G.e, 0, 100);
  G.log.push(ev.t);
  sfx((e.m || 0) > 0 ? "cash" : (e.m || 0) < -60 ? "bad" : "click"); toast(esc(msg), 2600);
  // trouble
  if (G.e <= 0) { G.e = 25; G.g -= 4; G.h -= 4; await wait(300); toast("🤒 You crashed. A week in bed. Grades and craic took a hit.", 2600); }
  if (G.m < -200) {
    G.calls++;
    if (G.calls >= 2) return end("broke");
    G.m += 400; G.h -= 8; spend("bills", 0); sfx("bad");
    await wait(200); toast("📞 You rang home. €400 arrived, along with a long chat about budgeting.", 3200);
  }
  if (G.h <= 0) return end("craic");
  if (!isX) {
    G.w++;
    if (G.w === 12) { const r = G.g + rnd(-6, 6); if (r < 40) { G.repeat = true; G.h -= 10; toast(`📝 Christmas exams: ${Math.round(r)}%. You've repeats in August. Pull it back in semester 2.`, 3600); } else toast(`📝 Christmas exams: ${Math.round(r)}%. Passed!`, 3000); sfx(r < 40 ? "lose" : "win"); }
    if (G.w >= WEEKS) return end("done");
  }
  week();
}
function apply(e) {
  if (e.m) { G.m += e.m; if (e.m < 0) spend(e.cat || "stuff", e.m); else G.earned += e.m; }
  G.g += e.g || 0; G.h += e.h || 0; G.e += e.e || 0;
  if (e.sub && !G.subs.some(s => s.name === e.sub.name)) G.subs.push(e.sub);
  if (e.food) G.foodAdj.push({ v: e.food[0], n: e.food[1] });
}

function end(why) {
  const t = document.querySelector(".toast"); if (t) t.remove();
  const final = G.g + rnd(-5, 5), pass = final >= 40 && why === "done";
  const grade = final >= 70 ? "First class honours" : final >= 60 ? "Second class honours, grade 1" : final >= 50 ? "Second class honours, grade 2" : final >= 40 ? "Pass" : "Fail";
  const ok = why === "done" && pass, score = ok ? Math.round(G.m) : null, isBest = ok && A.best("semester-survival", score);
  sfx(ok ? "win" : "lose"); if (ok) confetti();
  const head = why === "broke" ? ["SKINT", "You hit the overdraft limit twice. You're moving home and commuting from now on."]
    : why === "craic" ? ["PACKED IT IN", "All grind and no craic. You've had enough and gone home for a while. (Moral: the nights out count too.)"]
    : !pass ? ["REPEATS IN AUGUST", `Final exams: ${Math.round(final)}%. Money's fine, but the books lost.`]
    : [`SURVIVED: ${grade.toUpperCase()}`, `You made it to April with ${eur(G.m)} in the bank and ${Math.round(final)}% in your exams.`];
  const S = Object.entries(G.spend).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), top = S.length ? S[0][1] : 1, total = S.reduce((a, [, v]) => a + v, 0);
  const subsTot = G.spend.subs || 0, fun = (G.spend.out || 0) + (G.spend.takeaway || 0);
  const L = [];
  if (subsTot > 60) L.push(`<b>Subscriptions</b> quietly cost you ${eur(subsTot)}. Small weekly costs are the easiest to forget and the hardest to notice.`);
  if (fun > 100) L.push(`<b>Nights out and takeaways</b> came to ${eur(fun)}. That's ${(fun / RENT).toFixed(1)} weeks of rent. Worth it? Only you can say. (It probably was.)`);
  if (G.hrs >= 20) L.push(`<b>Working 20 hours</b> earned you more, but it cost grades and energy every single week. That trade-off has a name: <b>opportunity cost</b>.`);
  L.push(`<b>Rent</b> was ${eur(G.spend.rent || 0)}, ${Math.round((G.spend.rent || 0) / Math.max(1, total) * 100)}% of everything you spent. For most students, housing is the whole budget.`);
  app.innerHTML = A.bar("Semester Survival") + `<section class="intro pop">
    <span class="eyebrow">${why === "done" ? "End of the year" : "Game over · week " + (G.w + 1)}</span>
    <h2 style="font:400 clamp(26px,7vw,40px)/1.1 var(--display);color:var(--g)">${esc(head[0])}</h2><p class="lead">${esc(head[1])}</p>
    ${ok ? `<div class="row" style="align-items:flex-end;gap:12px"><span class="big-score up" id="fin">€0</span><span class="note">left over</span>${isBest ? `<span class="newbest">NEW BEST</span>` : ""}</div>` : ""}
    <div class="stats"><div class="stat"><span>Spent</span><b>${eur(total)}</b></div><div class="stat"><span>Earned</span><b class="up">${eur(G.earned)}</b></div><div class="stat"><span>Calls home</span><b>${G.calls}</b></div><div class="stat"><span>Grades</span><b>${Math.round(G.g)}</b></div></div>
    <div class="panel"><div class="eyebrow" style="margin-bottom:10px">Where the money went</div><div class="spend">${S.map(([k, v]) => `<div><span>${esc(CAT[k] || k)}</span><i style="width:${v / top * 100}%"></i><b>${eur(v)}</b></div>`).join("")}</div></div>
    <div class="stack">${L.map(l => `<div class="lesson">${l}</div>`).join("")}</div>
    <div class="row"><button class="btn big" id="again">Another year ▸</button><a class="btn ghost" href="/trading/">Back to the floor</a></div>
  </section>`;
  if (ok) A.countUp($("#fin"), score, v => eur(v)); scrollTo(0, 0); $("#again").onclick = intro;
}
