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
  { s: "SPUD", what: "Meme coin", heat: "spicy", base: 0.42, dayVol: 0.07, hlHours: 36, news: 1 / 2160, jump: 0.07, dp: 4,
    hl: [[1, "Influencer with 9 followers calls $SPUD 'the future of money'"], [1, "Elon tweets a potato emoji"], [1, "$SPUD listed on a dodgy exchange in the Seychelles"], [1, "$SPUD short squeeze: the bears are getting cooked"],
      [-1, "Whale dumps 30% of the $SPUD supply"], [-1, "Your Mam just bought $SPUD. The top is in."], [-1, "$SPUD founder seen leaving Shannon with a large bag"], [-1, "Bug found: the $SPUD smart contract is a spreadsheet"]] },
  { s: "CHIP", what: "Crypto", heat: "hot", base: 64.2, dayVol: 0.04, hlHours: 96, news: 1 / 4320, jump: 0.045, dp: 2,
    hl: [[1, "$CHIP ETF approved (by someone, somewhere)"], [1, "Supermac's to accept $CHIP for curry chips"], [1, "Big bank 'exploring' $CHIP"],
      [-1, "Exchange 'temporarily' pauses $CHIP withdrawals"], [-1, "Central Bank: 'we are watching $CHIP'"], [-1, "$CHIP hacked, again"]] },
  { s: "PINT", what: "Brewery, blue chip", heat: "mild", base: 27.9, dayVol: 0.011, hlHours: 240, news: 1 / 17280, jump: 0.025, dp: 2,
    hl: [[1, "Pint sales up for Six Nations weekend"], [1, "$PINT beats profit forecasts"], [1, "Christmas trading 'very strong'"],
      [-1, "Price of a pint in Dublin passes €8, drinkers revolt"], [-1, "Barley harvest ruined by rain"], [-1, "Dry January hits $PINT sales"]] },
  { s: "RAIN", what: "Limerick rain futures", heat: "wild", base: 100, dayVol: 0.05, hlHours: 24, news: 1 / 2880, jump: 0.05, dp: 2,
    hl: [[1, "Met Éireann: yellow rain warning for Limerick"], [1, "Shannon bursts its banks (again)"], [1, "Forecast: 'showers, merging to longer spells of showers'"],
      [-1, "Sun spotted over Moylish, students confused"], [-1, "Heatwave: it's 19 degrees"], [-1, "Dry week forecast, umbrella sales collapse"]] },
];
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

// the news, if any, at tick k for symbol si. Depends only on the hash, so it can be scanned cheaply.
export function newsAt(seed, si, k) {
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
  let r = THETA[si] * (muAt(seed, si, h) - x) + SIG[si] * regime(seed, si, h) * G(seed, 10, si, k);
  const n = newsAt(seed, si, k);
  if (n) r += n.dir * Math.log(1 + n.size);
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
