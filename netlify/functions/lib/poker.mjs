// No-limit Texas Hold'em for the Tapwell Exchange. Pure functions on a table object; the API stores it.
// Rules: 3+ players to deal a hand, blinds 10/20, 6 seats. Minimum raise = the last full raise (or the big blind).
// A short all-in raise doesn't reopen betting for players who already acted. Side pots, split pots, odd chips
// to the first winner left of the button. Cards come from a crypto-random Fisher–Yates shuffle (rng passed in).

export const SEATS = 6, ACT_MS = 25_000, SITOUT_ACT_MS = 2_500, KICK_MS = 10 * 60_000, MIN_BUY = 1000, MAX_BUY = 5000;
export const TABLES = [{ id: "moylish", name: "Moylish Table" }, { id: "thomond", name: "Thomond Table" }, { id: "stables", name: "The Stables" }];
const RANKS = "23456789TJQKA", SUITS = "shdc";
export const cardStr = c => RANKS[c % 13] + SUITS[Math.floor(c / 13)];
const RN = ["Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Jack", "Queen", "King", "Ace"];
const plural = r => r === 4 ? "Sixes" : RN[r] + "s";

/* ---------- hand evaluation ---------- */
// score of exactly 5 cards: category * 15^5 + tiebreak ranks (higher is better)
export function score5(cs) {
  const r = cs.map(c => c % 13).sort((a, b) => b - a), s = cs.map(c => Math.floor(c / 13));
  const flush = s.every(x => x === s[0]);
  const uniq = [...new Set(r)];
  let straightHi = -1;
  if (uniq.length === 5) { if (r[0] - r[4] === 4) straightHi = r[0]; else if (r[0] === 12 && r[1] === 3) straightHi = 3; } // A-2-3-4-5 wheel
  const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const groups = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const enc = (cat, ks) => ks.reduce((a, k) => a * 15 + k, cat) * Math.pow(15, 5 - ks.length);
  if (straightHi >= 0 && flush) return { v: enc(8, [straightHi]), cat: 8, ks: [straightHi] };
  if (groups[0][0] === 4) return { v: enc(7, [groups[0][1], groups[1][1]]), cat: 7, ks: [groups[0][1], groups[1][1]] };
  if (groups[0][0] === 3 && groups[1][0] === 2) return { v: enc(6, [groups[0][1], groups[1][1]]), cat: 6, ks: [groups[0][1], groups[1][1]] };
  if (flush) return { v: enc(5, r), cat: 5, ks: r };
  if (straightHi >= 0) return { v: enc(4, [straightHi]), cat: 4, ks: [straightHi] };
  if (groups[0][0] === 3) { const k = [groups[0][1], ...r.filter(x => x !== groups[0][1])]; return { v: enc(3, k), cat: 3, ks: k }; }
  if (groups[0][0] === 2 && groups[1][0] === 2) { const k = [groups[0][1], groups[1][1], groups[2][1]]; return { v: enc(2, k), cat: 2, ks: k }; }
  if (groups[0][0] === 2) { const k = [groups[0][1], ...r.filter(x => x !== groups[0][1])]; return { v: enc(1, k), cat: 1, ks: k }; }
  return { v: enc(0, r), cat: 0, ks: r };
}
export function best7(cs) {
  let best = null, bestCards = null;
  for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) {
    const five = cs.filter((_, i) => i !== a && i !== b);
    const sc = score5(five); if (!best || sc.v > best.v) { best = sc; bestCards = five; }
  }
  return { ...best, cards: bestCards, name: handName(best) };
}
export function handName({ cat, ks }) {
  switch (cat) {
    case 8: return ks[0] === 12 ? "Royal flush" : `Straight flush, ${RN[ks[0]]} high`;
    case 7: return `Four ${plural(ks[0])}`;
    case 6: return `Full house, ${plural(ks[0])} full of ${plural(ks[1])}`;
    case 5: return `Flush, ${RN[ks[0]]} high`;
    case 4: return `Straight, ${RN[ks[0]]} high`;
    case 3: return `Three ${plural(ks[0])}`;
    case 2: return `Two pair, ${plural(ks[0])} and ${plural(ks[1])}`;
    case 1: return `Pair of ${plural(ks[0])}`;
    default: return `${RN[ks[0]]} high`;
  }
}

/* ---------- table ---------- */
export const newTable = (id, name) => ({ id, name, sb: 10, bb: 20, seats: Array(SEATS).fill(null), button: -1, hand: null, handNo: 0, next: 0, log: [] });
const L = (T, text) => { T.log.unshift({ t: Date.now(), text }); T.log.length = Math.min(T.log.length, 30); };
const eligible = s => s && !s.sitOut && !s.leaving && s.stack >= 20;
export const canStart = T => T.seats.filter(eligible).length >= 3;
const nextIdx = (from, ok) => { for (let k = 1; k <= SEATS; k++) { const i = (from + k + SEATS) % SEATS; if (ok(i)) return i; } return -1; };

export function startHand(T, now, rand) {
  const H = { no: ++T.handNo, stage: "preflop", board: [], dealt: Array(SEATS).fill(false), hole: Array(SEATS).fill(null), names: Array(SEATS).fill(null),
    bet: Array(SEATS).fill(0), contrib: Array(SEATS).fill(0), folded: Array(SEATS).fill(false), allIn: Array(SEATS).fill(false), acted: Array(SEATS).fill(false),
    mayRaise: Array(SEATS).fill(true), last: Array(SEATS).fill(null), curBet: 0, minRaise: T.bb, toAct: -1, deadline: 0, ended: false, result: null };
  T.seats.forEach((s, i) => { if (eligible(s)) { H.dealt[i] = true; H.names[i] = s.name; } });
  T.button = nextIdx(T.button, i => H.dealt[i]);
  // shuffle a fresh deck: Fisher–Yates with a cryptographically secure random integer
  const deck = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) { const j = rand(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  H.deck = deck;
  const sbI = nextIdx(T.button, i => H.dealt[i]), bbI = nextIdx(sbI, i => H.dealt[i]);
  H.sbI = sbI; H.bbI = bbI;
  T.hand = H;
  post(T, sbI, T.sb); H.last[sbI] = `SB €${H.bet[sbI]}`; post(T, bbI, T.bb); H.last[bbI] = `BB €${H.bet[bbI]}`;
  H.curBet = T.bb;
  for (let r = 0; r < 2; r++) for (let k = 1; k <= SEATS; k++) { const i = (T.button + k) % SEATS; if (H.dealt[i]) (H.hole[i] ||= []).push(H.deck.pop()); }
  L(T, `Hand #${H.no}: ${H.names.filter(Boolean).length} players. ${T.seats[T.button].name} has the button.`);
  H.toAct = nextIdx(bbI, i => canAct(H, i));
  if (H.toAct < 0 || everyoneDone(H)) return runOut(T, now);
  H.deadline = now + actMs(T, H.toAct);
  return T;
}
function post(T, i, amt) { const H = T.hand, s = T.seats[i], x = Math.min(amt, s.stack); s.stack -= x; H.bet[i] += x; H.contrib[i] += x; if (s.stack === 0) H.allIn[i] = true; }
const live = (H, i) => H.dealt[i] && !H.folded[i];
const canAct = (H, i) => live(H, i) && !H.allIn[i];
const actMs = (T, i) => T.seats[i] && T.seats[i].sitOut ? SITOUT_ACT_MS : ACT_MS;
// the betting round is over when every player who can still act has acted and matched the current bet
const roundDone = H => H.dealt.every((d, i) => !canAct(H, i) || (H.acted[i] && H.bet[i] === H.curBet));
// nobody left who can bet against anyone (all-in, or only one player with chips and they've matched)
const everyoneDone = H => { const actors = H.dealt.map((d, i) => i).filter(i => canAct(H, i)); return actors.length === 0 || (actors.length === 1 && H.bet[actors[0]] >= H.curBet && roundDone(H)); };

export function legal(T, i) {
  const H = T.hand; if (!H || H.ended || H.toAct !== i) return null;
  const s = T.seats[i], toCall = Math.max(0, H.curBet - H.bet[i]), max = H.bet[i] + s.stack;
  const minTo = H.curBet === 0 ? Math.min(T.bb, max) : H.curBet + H.minRaise;
  const canRaise = H.mayRaise[i] && s.stack > toCall;
  return { fold: true, check: toCall === 0, call: toCall > 0 ? Math.min(toCall, s.stack) : 0, raise: canRaise ? { min: Math.min(minTo, max), max } : null, toCall, betting: H.curBet === 0 };
}

// apply an action by seat i. action: fold | check | call | raise (to = total bet this street). Returns an error string or null.
export function act(T, i, action, to, now) {
  const H = T.hand, g = legal(T, i); if (!g) return "It's not your turn.";
  const s = T.seats[i], name = s.name;
  if (action === "fold") { H.folded[i] = true; H.last[i] = "Fold"; L(T, `${name} folds`); }
  else if (action === "check") { if (!g.check) return "You can't check, there's a bet to call."; H.last[i] = "Check"; L(T, `${name} checks`); }
  else if (action === "call") { if (!g.call) return "Nothing to call."; post(T, i, g.call); H.last[i] = H.allIn[i] ? "All-in" : `Call €${g.call}`; L(T, `${name} calls €${g.call}${H.allIn[i] ? " (all-in)" : ""}`); }
  else if (action === "raise") {
    if (!g.raise) return "You can't raise here.";
    to = Math.round(+to); if (!(to >= g.raise.min && to <= g.raise.max)) return `Raise to between €${g.raise.min} and €${g.raise.max}.`;
    const inc = to - H.curBet; post(T, i, to - H.bet[i]);
    if (inc >= H.minRaise) { H.minRaise = inc; H.dealt.forEach((d, j) => { if (j !== i && canAct(H, j)) { H.acted[j] = false; H.mayRaise[j] = true; } }); }
    else H.dealt.forEach((d, j) => { if (j !== i && canAct(H, j) && H.bet[j] < to) H.acted[j] = false; }); // short all-in: others must respond but can't re-raise unless they hadn't acted
    const verb = g.betting ? "bets" : "raises to"; H.curBet = to;
    H.last[i] = H.allIn[i] ? `All-in €${to}` : `${g.betting ? "Bet" : "Raise"} €${to}`; L(T, `${name} ${verb} €${to}${H.allIn[i] ? " (all-in)" : ""}`);
  } else return "Unknown action.";
  H.acted[i] = true; H.mayRaise[i] = false;
  return advance(T, i, now);
}

function advance(T, from, now) {
  const H = T.hand;
  const left = H.dealt.map((d, i) => i).filter(i => live(H, i));
  if (left.length === 1) return finish(T, now, false);
  if (roundDone(H)) {
    if (everyoneDone(H) || H.stage === "river") return H.stage === "river" ? finish(T, now, true) : runOut(T, now);
    nextStreet(T);
    H.toAct = nextIdx(T.button, i => canAct(H, i));
    if (H.toAct < 0 || everyoneDone(H)) return runOut(T, now);
  } else H.toAct = nextIdx(from, i => canAct(H, i) && (!H.acted[i] || H.bet[i] < H.curBet));
  H.deadline = now + actMs(T, H.toAct);
  return null;
}
function nextStreet(T) {
  const H = T.hand, n = H.stage === "preflop" ? 3 : 1;
  H.deck.pop(); // burn
  for (let k = 0; k < n; k++) H.board.push(H.deck.pop());
  H.stage = H.stage === "preflop" ? "flop" : H.stage === "flop" ? "turn" : "river";
  H.bet.fill(0); H.acted.fill(false); H.mayRaise.fill(true); H.curBet = 0; H.minRaise = T.bb; H.last = H.last.map((x, i) => H.folded[i] ? "Fold" : H.allIn[i] ? "All-in" : null);
  L(T, `${H.stage[0].toUpperCase() + H.stage.slice(1)}: ${H.board.map(cardStr).join(" ")}`);
}
function runOut(T, now) { const H = T.hand; while (H.stage !== "river") nextStreet(T); return finish(T, now, true); }

// split the pot(s). Each level is capped by a live player's total contribution; folded money counts but can't win.
function finish(T, now, showdown) {
  const H = T.hand; H.toAct = -1; H.ended = true; H.stage = showdown ? "showdown" : H.stage;
  const ids = H.dealt.map((d, i) => i).filter(i => H.dealt[i]), liveIds = ids.filter(i => live(H, i));
  const hands = {}; if (showdown) liveIds.forEach(i => { hands[i] = best7([...H.hole[i], ...H.board]); });
  const levels = [...new Set(liveIds.map(i => H.contrib[i]))].sort((a, b) => a - b);
  const pots = []; let prev = 0;
  levels.forEach((lv, li) => {
    let amt = 0; ids.forEach(i => { amt += Math.max(0, Math.min(H.contrib[i], lv) - prev); });
    if (li === levels.length - 1) ids.forEach(i => { amt += Math.max(0, H.contrib[i] - lv); }); // folded players' money above the top live level
    const elig = liveIds.filter(i => H.contrib[i] >= lv);
    if (amt > 0) pots.push({ amt, elig }); prev = lv;
  });
  const won = Array(SEATS).fill(0), res = [];
  pots.forEach((p, pi) => {
    let winners = p.elig;
    if (showdown && p.elig.length > 1) { const top = Math.max(...p.elig.map(i => hands[i].v)); winners = p.elig.filter(i => hands[i].v === top); }
    const share = Math.floor(p.amt / winners.length); let odd = p.amt - share * winners.length;
    // odd chips go to the first winner clockwise from the button
    const ordered = winners.slice().sort((a, b) => ((a - T.button - 1 + SEATS) % SEATS) - ((b - T.button - 1 + SEATS) % SEATS));
    ordered.forEach(i => { const x = share + (odd > 0 ? 1 : 0); if (odd > 0) odd--; won[i] += x; });
    res.push({ amt: p.amt, side: pi > 0, winners: ordered.map(i => ({ i, name: H.names[i], hand: showdown && p.elig.length > 1 ? hands[i].name : null })) });
  });
  won.forEach((x, i) => { if (x && T.seats[i]) T.seats[i].stack += x; });
  H.result = { showdown, pots: res, won, hands: Object.fromEntries(Object.entries(hands).map(([i, h]) => [i, { name: h.name, cards: h.cards }])) };
  res.forEach(p => p.winners.forEach(w => L(T, `${w.name} wins €${won[w.i]}${p.side ? " (side pot)" : ""}${w.hand ? ` with ${w.hand}` : ""}`)));
  T.next = now + (showdown ? 8000 : 3500);
  return null;
}

// time passing: auto-check/fold for slow players, kick long sit-outs, deal the next hand. Returns { changed, payouts }
export function tick(T, now, rand) {
  let changed = false; const payouts = [];
  const H = T.hand;
  if (H && !H.ended && H.toAct >= 0 && now > H.deadline) {
    const i = H.toAct, s = T.seats[i], g = legal(T, i);
    s.timeouts = (s.timeouts || 0) + 1; if (s.timeouts >= 2 && !s.sitOut) { s.sitOut = true; s.sitSince = now; L(T, `${s.name} is sitting out`); }
    act(T, i, g.check ? "check" : "fold", 0, now); changed = true;
  }
  if (!T.hand || T.hand.ended) {
    // tidy up seats between hands: leavers, busted players, long sit-outs
    T.seats.forEach((s, i) => {
      if (!s) return;
      if (s.leaving || (s.sitOut && now - (s.sitSince || now) > KICK_MS) || s.stack < T.bb) {
        if (s.stack > 0) payouts.push({ key: s.key, amt: s.stack });
        if (!s.leaving) L(T, s.stack === 0 ? `${s.name} is out of chips` : s.stack < T.bb ? `${s.name} is short of the big blind and cashes out €${s.stack}` : `${s.name} was sat out too long and has left`);
        T.seats[i] = null; changed = true;
      }
    });
    if (now >= T.next && canStart(T)) { startHand(T, now, rand); changed = true; }
  }
  return { changed, payouts };
}

// what one player sees: their own cards, everyone else's only at showdown
export function view(T, key, now) {
  const H = T.hand, me = T.seats.findIndex(s => s && s.key === key);
  const showCards = i => !H ? null : i === me ? H.hole[i] : H.ended && H.result && H.result.showdown && live(H, i) ? H.hole[i] : null;
  return {
    id: T.id, name: T.name, sb: T.sb, bb: T.bb, button: T.button, me, now, next: T.next, canStart: canStart(T),
    seats: T.seats.map((s, i) => s ? { name: s.name, av: s.av || null, stack: s.stack, sitOut: !!s.sitOut,
      dealt: !!(H && H.dealt[i]), folded: !!(H && H.folded[i]), allIn: !!(H && H.allIn[i]), bet: H ? H.bet[i] : 0, last: H ? H.last[i] : null,
      cards: H && H.dealt[i] ? (showCards(i) || "back") : null } : null),
    hand: H ? { no: H.no, stage: H.stage, board: H.board, pot: H.contrib.reduce((a, b) => a + b, 0), curBet: H.curBet, toAct: H.toAct, deadline: H.deadline, ended: H.ended, sbI: H.sbI, bbI: H.bbI,
      result: H.ended ? H.result : null, legal: me >= 0 ? legal(T, me) : null, myHand: me >= 0 && H.hole[me] && H.board.length >= 3 ? best7([...H.hole[me], ...H.board]).name : null } : null,
    log: T.log.slice(0, 14),
  };
}
// chips a player has on this table (stack plus whatever they've put in the current hand)
export function chipsOf(T, key) { const i = T.seats.findIndex(s => s && s.key === key); if (i < 0) return 0; const H = T.hand; return T.seats[i].stack + (H && !H.ended && H.dealt[i] ? H.contrib[i] : 0); }
// leaving: fold now if in a hand, cash out the rest of the stack
export function leave(T, key, now) {
  const i = T.seats.findIndex(s => s && s.key === key); if (i < 0) return { amt: 0 };
  const H = T.hand, s = T.seats[i];
  if (H && !H.ended && live(H, i)) {
    if (H.toAct === i) act(T, i, "fold", 0, now);
    else { H.folded[i] = true; H.last[i] = "Fold"; L(T, `${s.name} folds and leaves`); const left = H.dealt.map((d, j) => j).filter(j => live(H, j)); if (left.length === 1) finish(T, now, false); else if (roundDone(H)) advance(T, H.toAct, now); }
  }
  const amt = s.stack; s.stack = 0; s.leaving = true;
  if (!H || H.ended || !H.dealt[i]) T.seats[i] = null;
  L(T, `${s.name} left the table with €${amt}`);
  return { amt };
}
