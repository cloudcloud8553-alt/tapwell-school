// Daily 10: ten Semester 2 questions a day, set and marked here so the answers never reach the phone.
// €15 per right answer, plus a streak bonus for finishing (+€10 per day of streak, max €50): €200 a day at most.
// Study stats live in u.st and survive season resets, because face unlocks are forever.
import { BANK, MODULES } from "./bank-s2.mjs";
import { createHash } from "node:crypto";

export const PER = 10, PAY = 15, STREAK_STEP = 10, STREAK_MAX = 50, BONUS_MIN = 5;

const qid = q => createHash("sha1").update(q[0] + "|" + q[2]).digest("base64url").slice(0, 8);
const Q = BANK.map(q => ({ id: qid(q), m: q[0], t: q[1], q: q[2], o: q[3], a: q[4], e: q[5] }));
const BY_ID = new Map(Q.map(q => [q.id, q]));

// Irish calendar day, so the Daily 10 rolls over at midnight in Limerick
export const today = now => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Dublin", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
const dayBefore = d => new Date(Date.parse(d + "T12:00:00Z") - 864e5).toISOString().slice(0, 10);

// face items you earn by studying: f = which part of the face, v = which option
export const UNLOCKS = [
  { id: "grad", f: 2, v: 14, name: "Graduation cap", need: "Finish your first Daily 10", ok: s => s.days >= 1 },
  { id: "gold", f: 12, v: 12, name: "Gold background", need: "3-day streak", ok: s => s.best >= 3 },
  { id: "bow", f: 10, v: 9, name: "Bow tie", need: "25 right answers", ok: s => s.correct >= 25 },
  { id: "monocle", f: 10, v: 10, name: "Monocle", need: "3 perfect 10/10 days", ok: s => s.perfect >= 3 },
  { id: "crown", f: 2, v: 15, name: "Crown", need: "7-day streak", ok: s => s.best >= 7 },
  { id: "pencil", f: 10, v: 11, name: "Pencil behind the ear", need: "50 right answers", ok: s => s.correct >= 50 },
  { id: "chain", f: 10, v: 12, name: "Gold chain", need: "Finish 10 Daily 10s", ok: s => s.days >= 10 },
  { id: "galaxy", f: 12, v: 13, name: "Galaxy background", need: "14-day streak", ok: s => s.best >= 14 },
  { id: "tophat", f: 2, v: 16, name: "Top hat", need: "100 right answers", ok: s => s.correct >= 100 },
  { id: "diamond", f: 12, v: 14, name: "Diamond background", need: "30-day streak", ok: s => s.best >= 30 },
];

export const stats = u => (u.st ||= { streak: 0, best: 0, last: null, days: 0, correct: 0, answered: 0, perfect: 0, earned: 0 });
// a streak only counts if you finished today or yesterday
export const liveStreak = (u, now) => { const s = u.st; if (!s || !s.last) return 0; const d = today(now); return s.last === d || s.last === dayBefore(d) ? s.streak : 0; };
export const unlockList = u => { const s = stats(u); return UNLOCKS.map(x => ({ id: x.id, f: x.f, v: x.v, name: x.name, need: x.need, got: x.ok(s) })); };
// is this picture allowed? returns the first locked item used, or null
export function lockedIn(u, av) { const s = stats(u); return UNLOCKS.find(x => av[x.f] === x.v && !x.ok(s)) || null; }

function rng(seed) { let s = seed >>> 0; return n => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0; s = (s ^ (s >>> 13)) >>> 0; s = Math.imul(s, 3266489909) >>> 0; s = (s ^ (s >>> 16)) >>> 0; return s % n; }; }
const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// today's ten for this player: different for everyone (so copying a mate's letters doesn't work), spread across the
// four modules, avoiding questions they've already had until they've seen the whole bank
function build(u, day, pepper) {
  const h = createHash("sha256").update(`${pepper}|${u.key}|${day}`).digest(), r = rng(h.readUInt32LE(0));
  const seen = new Set(u.seenQ || []);
  let pool = Q.filter(q => !seen.has(q.id));
  if (pool.length < PER) { u.seenQ = []; pool = Q; }
  const mods = shuffle(Object.keys(MODULES), r), lists = Object.fromEntries(mods.map(m => [m, shuffle(pool.filter(q => q.m === m), r)]));
  const pick = [];
  for (let k = 0; pick.length < PER && k < 200; k++) { const l = lists[mods[k % mods.length]]; if (l.length) pick.push(l.shift()); }
  return { day, qs: pick.map(q => ({ id: q.id, p: shuffle([0, 1, 2, 3], r), c: null })), right: 0, earned: 0, bonus: 0, done: false };
}

export function ensure(u, now, pepper) {
  const d = today(now); stats(u);
  if (!u.dq || u.dq.day !== d) { u.dq = build(u, d, pepper); return true; }
  return false;
}

// what the phone sees: questions with shuffled options; the answer and explanation only once you've answered
export function view(u, now) {
  const dq = u.dq, s = stats(u);
  return {
    day: dq.day, done: dq.done, right: dq.right, earned: dq.earned, bonus: dq.bonus, per: PER, pay: PAY, bonusMin: BONUS_MIN,
    qs: dq.qs.map((x, i) => {
      const q = BY_ID.get(x.id); if (!q) return { i, gone: true };
      const o = x.p.map(k => q.o[k]), out = { i, mod: MODULES[q.m], q: q.q, o };
      if (x.c != null) { out.c = x.c; out.a = x.p.indexOf(q.a); out.e = q.e; }
      return out;
    }),
    streak: liveStreak(u, now), best: s.best, days: s.days, correct: s.correct, perfect: s.perfect,
    nextBonus: Math.min(STREAK_MAX, STREAK_STEP * ((s.last === dayBefore(dq.day) || s.last === dq.day ? s.streak : 0) + (dq.done ? 0 : 1))),
    unlocks: unlockList(u),
  };
}

// mark one answer. Returns { pay, fresh: [newly unlocked items], finished } or { error }
export function answer(u, now, i, c) {
  const dq = u.dq, x = dq.qs[i];
  if (!x) return { error: "That question isn't in today's set." };
  if (!Number.isInteger(c) || c < 0 || c > 3) return { error: "Pick one of the four answers." };
  if (x.c != null) { const q0 = BY_ID.get(x.id); return { pay: 0, fresh: [], finished: false, again: true, correct: !!q0 && x.p.indexOf(q0.a) === x.c }; }
  const q = BY_ID.get(x.id), s = stats(u), before = new Set(unlockList(u).filter(z => z.got).map(z => z.id));
  x.c = c; s.answered++;
  (u.seenQ ||= []).push(x.id); if (u.seenQ.length > Q.length) u.seenQ = u.seenQ.slice(-Q.length);
  let pay = 0; const correct = !!q && x.p.indexOf(q.a) === c;
  if (correct) { dq.right++; s.correct++; pay = PAY; }
  let finished = false;
  if (!dq.done && dq.qs.every(z => z.c != null)) {
    dq.done = true; finished = true;
    s.streak = s.last === dayBefore(dq.day) ? s.streak + 1 : s.last === dq.day ? s.streak : 1;
    s.last = dq.day; s.best = Math.max(s.best, s.streak); s.days++; if (dq.right === PER) s.perfect++;
    // the bonus needs a real effort (5+ right), so tapping randomly doesn't farm it; the streak itself still counts
    dq.bonus = dq.right >= BONUS_MIN ? Math.min(STREAK_MAX, STREAK_STEP * s.streak) : 0; pay += dq.bonus;
  }
  dq.earned += pay; s.earned += pay;
  const fresh = unlockList(u).filter(z => z.got && !before.has(z.id));
  return { pay, fresh, finished, correct };
}

export const BANK_SIZE = Q.length;
