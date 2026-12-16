// Tapwell Exchange engine: the shared market and the races. Pure functions of (secret seed, time).
// Everything random comes from hashing the seed with an index, so every server instance agrees on
// every price and every result, and nobody without the seed can predict them.

export const EPOCH = Date.UTC(2026, 11, 15); // launch day; tick 0
export const TICK_MS = 10_000; // one price per symbol every 10 seconds
export const TPH = 360; // ticks per hour
export const RACE_MS = 5 * 60_000; // a race every 5 minutes
export const BET_CLOSE_MS = 15_000; // betting closes 15 s before the off
export const START_CASH = 10_000;
export const FEE = 0.001; // 0.1% of the full position size, each way
export const MAINT = 0.9; // liquidated when losses reach 90% of the stake
export const LEVS = [1, 2, 5, 10, 25];

export const SYMS = [
  { s: "TUS", what: "The university", heat: "steady-ish", base: 18.4, dayVol: 0.035, hlHours: 72, news: 1 / 3600, jump: 0.05, dp: 2,
    hl: [[1, "TUS climbs the university rankings (again)"], [1, "Moylish canteen brings back €3 curry chips"], [1, "Record CAO demand for TUS courses"], [1, "TUS lands big research grant"],
      [-1, "Wi-Fi down across Moylish for three days"], [-1, "Car park charges double overnight"], [-1, "Exam timetable leaked (it's last year's)"], [-1, "Heating breaks in the library in December"]] },
  { s: "PINT", what: "Brewery", heat: "lively", base: 27.9, dayVol: 0.035, hlHours: 96, news: 1 / 4320, jump: 0.045, dp: 2,
    hl: [[1, "Pint sales up for Six Nations weekend"], [1, "$PINT beats profit forecasts"], [1, "Christmas trading 'very strong'"], [1, "Students' union bar reopens"],
      [-1, "Price of a pint in Dublin passes €8, drinkers revolt"], [-1, "Barley harvest ruined by rain"], [-1, "Dry January hits $PINT sales"], [-1, "Keg shortage hits Limerick pubs"]] },
  { s: "TAPWELL", what: "Limerick startup", heat: "spicy", base: 4.2, dayVol: 0.07, hlHours: 36, news: 1 / 2160, jump: 0.07, dp: 3,
    hl: [[1, "Tapwell signs another Limerick pub"], [1, "Influencer with 9 followers calls $TAPWELL 'the next Stripe'"], [1, "Tapwell launches an app nobody asked for, everyone downloads it"], [1, "Rumour: big tech sniffing around Tapwell"],
      [-1, "Tapwell's founders seen arguing over the Pinergy bill"], [-1, "Tapwell NFC card taps the wrong Google page"], [-1, "Tapwell server down during the busiest night of the year"], [-1, "Co-founder 'taking a break' to play GTA"]] },
  { s: "STUDY", what: "Study app token", heat: "wild", base: 1.0, dayVol: 0.065, hlHours: 48, news: 1 / 2880, jump: 0.06, dp: 3,
    hl: [[1, "Exam season: $STUDY downloads go vertical"], [1, "$STUDY listed on a 'major' exchange"], [1, "Lecturer recommends $STUDY in class"], [1, "Past papers added, students rejoice"],
      [-1, "Exams over, nobody opens $STUDY for a month"], [-1, "$STUDY hacked, flashcards replaced with memes"], [-1, "Whale dumps 30% of the $STUDY supply"], [-1, "Students discover the library instead"]] },
];
// once a week, one market gets a big story (12–25%). A rumour appears 24 hours before, without saying which way.
export const MAJOR = {
  TUS: [[1, "BREAKING: TUS wins €200m to build a new Moylish campus"], [-1, "BREAKING: Moylish floods, campus shut for a week"]],
  PINT: [[1, "BREAKING: Ireland win the Grand Slam, pubs drink the country dry"], [-1, "BREAKING: Government doubles the tax on a pint"]],
  TAPWELL: [[1, "BREAKING: Tapwell signs every pub in Limerick in one deal"], [-1, "BREAKING: Tapwell's server catches fire, all review cards down"]],
  STUDY: [[1, "BREAKING: Students using $STUDY all get Firsts"], [-1, "BREAKING: $STUDY app banned for leaking exam answers"]],
};
const NS = SYMS.length;
const SIG = SYMS.map(c => c.dayVol / Math.sqrt(8640));
const THETA = SYMS.map(c => Math.LN2 / (c.hlHours * TPH));
const MU = SYMS.map(c => Math.log(c.base));

// ---------- hashing ----------
export function h32(a, b, c, d) {
  let h = (a ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (b >>> 0), 0x85ebca6b); h ^= h >>> 13;
  h = Math.imul(h ^ (c >>> 0), 0xc2b2ae35); h ^= h >>> 16;
  h = Math.imul(h ^ (d >>> 0), 0x27d4eb2f); h ^= h >>> 15;
  h = Math.imul(h ^ (a >>> 7), 0x165667b1); h ^= h >>> 13;
  return h >>> 0;
}
const U = (seed, ch, i, j) => (h32(seed[0] ^ ch, seed[1] + i, seed[2] ^ j, seed[3]) + 0.5) / 4294967296;
const G = (seed, ch, i, j) => Math.sqrt(-2 * Math.log(U(seed, ch, i, j))) * Math.cos(2 * Math.PI * U(seed, ch + 1, i, j));

export const tickAt = t => Math.floor((t - EPOCH) / TICK_MS);
export const tickTime = k => EPOCH + k * TICK_MS;

// volatility regime for a symbol in an hour (calm hours and wild hours)
const regime = (seed, si, h) => Math.min(2.2, Math.max(0.5, Math.exp(0.45 * G(seed, 100, si, h))));

// the weekly big story
const WEEK = 168 * TPH, RAMP = 90, MJ = new Map();
export function majorOf(seed, w) {
  const key = seed[0] + ":" + w; if (MJ.has(key)) return MJ.get(key);
  const si = Math.floor(U(seed, 600, w, 0) * SYMS.length), day = Math.floor(U(seed, 601, w, 0) * 7), hour = 10 + Math.floor(U(seed, 602, w, 0) * 11);
  const pick = MAJOR[SYMS[si].s][U(seed, 603, w, 0) < 0.5 ? 0 : 1], size = 0.12 + 0.13 * U(seed, 604, w, 0);
  const k = w * WEEK + day * 24 * TPH + hour * TPH + Math.floor(U(seed, 605, w, 0) * TPH);
  const m = { w, si, k, dir: pick[0], text: pick[1], size, log: pick[0] * Math.log(1 + size) };
  if (MJ.size > 200) MJ.clear(); MJ.set(key, m); return m;
}
// one-off stories set by hand (always in the future when added, so past prices never change).
// The move is spread evenly over `mins` minutes so you can watch it climb, with the normal swings on top.
export const EVENTS = [
  { s: "TAPWELL", at: Date.UTC(2026, 11, 16, 13, 0), pct: 0.15, mins: 15, text: "BREAKING: Tapwell lands its biggest client yet. $TAPWELL is climbing." },
  { s: "PINT", at: Date.UTC(2026, 11, 16, 14, 15), pct: 0.20, mins: 15, text: "BREAKING: Students' Union announces €2 pints all week. $PINT is surging." },
].map(e => { const si = SYMS.findIndex(x => x.s === e.s), k = Math.floor((e.at - EPOCH) / TICK_MS), n = Math.max(1, Math.round(e.mins * 60000 / TICK_MS)); return { ...e, si, k, n, log: Math.log(1 + e.pct) }; });
const eventAt = (si, k) => EVENTS.find(e => e.si === si && k >= e.k && k < e.k + e.n);
// lasting effect of past big stories on where a market settles (fades by 30% a week)
function majorShift(seed, si, h) {
  const k = h * TPH, w = Math.floor(k / WEEK); let sh = 0;
  for (let j = Math.max(0, w - 12); j <= w; j++) { const m = majorOf(seed, j); if (m.si === si && k >= m.k + RAMP) sh += m.log * Math.pow(0.7, w - j); }
  for (const e of EVENTS) if (e.si === si && k >= e.k + e.n) sh += e.log * Math.pow(0.7, Math.max(0, Math.floor((k - e.k) / WEEK)));
  return sh;
}
// the news, if any, at tick k for symbol si. Depends only on the hash, so it can be scanned cheaply.
export function newsAt(seed, si, k) {
  for (const e of EVENTS) if (e.si === si && k === e.k) return { dir: 1, text: e.text, size: e.pct, big: true };
  const m = majorOf(seed, Math.floor(k / WEEK));
  if (m.si === si && k === m.k) return { dir: m.dir, text: m.text, size: m.size, big: true };
  if (m.si === si && k === m.k - 24 * TPH) return { dir: 0, text: `RUMOUR: something big is coming for $${SYMS[si].s} in the next day. Nobody knows which way.`, size: 0, teaser: true };
  const c = SYMS[si];
  if (U(seed, 200, si, k) >= c.news || k < 30) return null;
  const pick = c.hl[Math.floor(U(seed, 210, si, k) * c.hl.length)];
  const size = c.jump * (0.4 + 0.9 * U(seed, 220, si, k));
  return { dir: pick[0], text: pick[1], size };
}

// the level each symbol drifts back towards also wanders, a little each day, so "buy every dip" isn't a free lunch
const MUC = new Map();
function muAt(seed, si, h) {
  const d = Math.max(0, Math.floor(h / 24)), key = seed[0] + ":" + si;
  let a = MUC.get(key); if (!a) MUC.set(key, a = [MU[si]]);
  while (a.length <= d) { const v = a[a.length - 1] + 0.04 * G(seed, 500, si, a.length) - 0.03 * (a[a.length - 1] - MU[si]); a.push(v); }
  return a[d];
}
// one step of the log-price for symbol si at tick k (k is the tick being produced)
export function step(seed, si, k, x, h) {
  let r = THETA[si] * (muAt(seed, si, h) + majorShift(seed, si, h) - x) + SIG[si] * regime(seed, si, h) * G(seed, 10, si, k);
  const ev = eventAt(si, k);
  if (ev) { const hShift = majorShift(seed, si, h); r = THETA[si] * (muAt(seed, si, h) + hShift + ev.log * (k - ev.k) / ev.n - x) + SIG[si] * regime(seed, si, h) * G(seed, 10, si, k) + ev.log / ev.n; return x + r; }
  const m = majorOf(seed, Math.floor(k / WEEK));
  if (m.si === si && k >= m.k && k < m.k + RAMP) r += m.log * (k === m.k ? 0.6 : 0.4 / (RAMP - 1)); // 60% at once, the rest over 15 minutes
  else { const n = newsAt(seed, si, k); if (n && !n.teaser) r += n.dir * Math.log(1 + n.size); }
  return x + r;
}
export const x0 = () => MU.slice();

// all ticks of hour h, given the log-prices at the start of the hour. Returns per-symbol price arrays and the closing log-prices.
export function hourTicks(seed, h, xs, upto = TPH) {
  const x = xs.slice(), px = SYMS.map(() => new Array(upto));
  for (let i = 0; i < upto; i++) {
    const k = h * TPH + i;
    for (let s = 0; s < NS; s++) { x[s] = step(seed, s, k, x[s], h); px[s][i] = Math.exp(x[s]); }
  }
  return { px, x };
}
export function candleOf(px) { return px.map(a => [a[0], Math.max(...a), Math.min(...a), a[a.length - 1]]); }

// ---------- races ----------
export const NAMES = ["Donkey Kong", "Mam's Taxi", "Notions", "Grand Soft Day", "Sure Look", "Craic Addict", "Leaving Cert Leap", "Free Gaff", "Spice Bag", "Rip The Jacks", "Two Pints", "The Late Bus",
  "Ah Here", "Shannon Breeze", "Penneys Princess", "Last Orders", "Cheeky Nandos", "Unpaid Intern", "Brown Envelope", "Mortgage Free", "Rent Strike", "Hun Bun", "Big Mickey", "Yer Wan",
  "Pinergy Pete", "Dolans Dancer", "Thomond Thunder", "Supermac Snack", "Galway Girl", "Moylish Mover", "Tayto Park", "Bus Eireann Bolt", "Curry Chips", "Cost Accountant", "Overdraft",
  "Group Project", "Repeat Exam", "Leap Card", "Wet Week", "Mammy's Boy", "Notions Abroad", "Half Ten", "Grand Job", "Deadly Buzz", "Bold Thing", "Fierce Mild", "Session Head", "Kebab Run"];
export const SILKS = ["#ffc83d", "#3ad7ff", "#ff5fd2", "#1fe28a", "#9479ff", "#ff8a3d"];
const GOING = [["Soft", "soft"], ["Good to soft", "soft"], ["Good", "good"], ["Good to firm", "firm"], ["Heavy", "soft"]];
const LIKES = { soft: "Loves a bit of cut in the ground", good: "Wants decent ground", firm: "Needs it fast and firm" };
const QUIPS = ["Ran like a donkey last time out", "Jockey's first ride, he's 'very excited'", "Trainer says 'in the form of his life'", "Owned by 40 accountants", "Fell asleep in the stalls last week",
  "'Working well at home'", "Bit of a character, bites", "Won a bumper in Roscommon once", "Ate the trainer's sandwich this morning", "Loves the crowd", "Hasn't been seen since Cheltenham", "Unbeatable on a Wednesday, apparently"];
export const LADDER = ["1/2", "4/7", "4/6", "8/11", "4/5", "10/11", "Evens", "11/10", "6/5", "5/4", "11/8", "6/4", "13/8", "7/4", "15/8", "2/1", "9/4", "5/2", "11/4", "3/1", "10/3", "7/2", "4/1", "9/2", "5/1",
  "11/2", "6/1", "13/2", "7/1", "15/2", "8/1", "9/1", "10/1", "11/1", "12/1", "14/1", "16/1", "20/1", "25/1", "33/1", "40/1", "50/1"];
export const dec = s => s === "Evens" ? 2 : (([a, b]) => a / b + 1)(s.split("/").map(Number));
const TIMES = ["Ballybrit Handicap", "Galway Plate Trial", "Hen Party Maiden", "Corrib Hurdle", "Salthill Sprint", "Festival Bumper", "Claddagh Chase", "Eyre Square Stakes", "Moylish Mile", "Thomond Novice"];

export let BOOK_ERR = 0.25; export const setBookErr = v => { BOOK_ERR = v; };
export const raceIndex = t => Math.floor((t - EPOCH) / RACE_MS);
export const raceStart = r => EPOCH + (r + 1) * RACE_MS; // race r goes off here
export function raceCard(seed, r) {
  const used = new Set(), H = [];
  const gv = GOING[Math.floor(U(seed, 300, r, 0) * GOING.length)];
  for (let i = 0; H.length < 6; i++) {
    const n = NAMES[Math.floor(U(seed, 301, r, i) * NAMES.length)]; if (used.has(n)) continue; used.add(n);
    const j = H.length, rt = G(seed, 302, r, j), like = ["soft", "good", "firm"][Math.floor(U(seed, 304, r, j) * 3)];
    const eff = rt + (like === gv[1] ? 0.55 : -0.25);
    const fig = q => { const v = eff + G(seed, 306 + q * 2, r, j) * 0.8; return v > 1.1 ? 1 : v > 0.5 ? 2 : v > 0 ? 3 : v > -0.6 ? 4 + Math.floor(U(seed, 320 + q, r, j) * 3) : ["P", "F", "U", 9, 8, 7][Math.floor(U(seed, 330 + q, r, j) * 6)]; };
    const stars = Math.min(5, Math.max(1, Math.round(3 + (rt + G(seed, 340, r, j) * 0.45) * 1.1)));
    H.push({ i: j, n, eff, like, form: [0, 1, 2, 3].map(fig).join("-"), stars, quip: QUIPS[Math.floor(U(seed, 350, r, j) * QUIPS.length)], silk: SILKS[j] });
  }
  const z = H.map(h => Math.exp(1.15 * h.eff)), Z = z.reduce((a, b) => a + b, 0); H.forEach((h, i) => h.p = z[i] / Z);
  // the bookie's prices: a decent read of each horse's real chance with some error, plus an 18% margin.
  // Sharp readers of the form and going can find the odd mispriced horse; most bets lose about 15%.
  const t = H.map((h, i) => Math.exp(1.15 * (h.eff + BOOK_ERR * G(seed, 360, r, i)))), T = t.reduce((a, b) => a + b, 0);
  H.forEach((h, i) => { const want = 1 / (t[i] / T * 1.18); let b = 0; LADDER.forEach((l, k) => { if (Math.abs(dec(l) - want) < Math.abs(dec(LADDER[b]) - want)) b = k; }); h.odds = LADDER[b]; });
  return { r, name: `${new Date(raceStart(r)).toISOString().slice(11, 16)} · ${TIMES[Math.floor(U(seed, 370, r, 0) * TIMES.length)]}`, going: gv[0], start: raceStart(r),
    H: H.map(h => ({ i: h.i, n: h.n, form: h.form, stars: h.stars, note: `${LIKES[h.like]}. ${h.quip}.`, silk: h.silk, odds: h.odds, p: h.p })) };
}
// finishing order: winner by true chance, then the rest the same way
export function raceOrder(seed, card) {
  const left = card.H.map(h => ({ i: h.i, p: h.p })), order = [];
  let k = 0;
  while (left.length) { let u = U(seed, 400, card.r, k++) * left.reduce((a, h) => a + h.p, 0), j = 0; for (; j < left.length - 1; j++) { u -= left[j].p; if (u <= 0) break; } order.push(left.splice(j, 1)[0].i); }
  return order;
}
// public view of a card: no true chances
export const publicCard = c => ({ r: c.r, name: c.name, going: c.going, start: c.start, H: c.H.map(({ p, ...h }) => h) });

// ---------- seasons: autumn (1 Sep to 15 Jan) and spring (16 Jan to 31 Aug) ----------
export function seasonOf(t) {
  const d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate();
  if (m >= 8) return { id: `${y}-autumn`, label: `Autumn ${y}`, ends: Date.UTC(y + 1, 0, 16) };
  if (m === 0 && day <= 15) return { id: `${y - 1}-autumn`, label: `Autumn ${y - 1}`, ends: Date.UTC(y, 0, 16) };
  return { id: `${y}-spring`, label: `Spring ${y}`, ends: Date.UTC(y, 8, 1) };
}
