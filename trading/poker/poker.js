/* Tapwell Poker Room: No-limit Texas Hold'em with your Exchange money. Buy in €1,000–€5,000, 3+ players to deal.
   The server shuffles and deals; this page only ever receives your own cards. Polls while you're looking. */
"use strict";
const { $, $$, esc, eur, num, clamp, sfx, buzz, toast, confetti } = A;
const app = $("#app"), API = "/trading/api/";
const S = { token: A.store.get("ex.token", null), table: null, v: null, off: 0, timer: null, cash: null, actKey: "", raise: null, busy: false, last: Date.now(), hand: 0, board: 0, result: 0, paused: false };
const SUIT = { s: "♠", h: "♥", d: "♦", c: "♣" }, RK = "23456789TJQKA";
const cardOf = c => ({ r: RK[c % 13] === "T" ? "10" : RK[c % 13], s: "shdc"[Math.floor(c / 13)] });
const card = (c, cls = "") => { if (c === "back") return `<div class="card back ${cls}"></div>`; if (c == null) return `<div class="card slot ${cls}"></div>`; const { r, s } = cardOf(c); return `<div class="card ${s === "h" || s === "d" ? "red" : ""} ${cls}"><span>${r}</span><span class="s">${SUIT[s]}</span></div>`; };
const now = () => Date.now() + S.off;

/* ---------- hands: same maths as the server, so the badge always agrees with the dealer ---------- */
const RN = ["Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Jack", "Queen", "King", "Ace"];
const plural = r => r === 4 ? "Sixes" : RN[r] + "s";
function score5(cs) {
  const r = cs.map(c => c % 13).sort((a, b) => b - a), su = cs.map(c => Math.floor(c / 13)), flush = su.every(x => x === su[0]), uniq = [...new Set(r)];
  let hi = -1; if (uniq.length === 5) { if (r[0] - r[4] === 4) hi = r[0]; else if (r[0] === 12 && r[1] === 3) hi = 3; }
  const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const g = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const enc = (cat, ks) => ({ v: ks.reduce((a, k) => a * 15 + k, cat) * Math.pow(15, 5 - ks.length), cat, ks });
  if (hi >= 0 && flush) return enc(8, [hi]);
  if (g[0][0] === 4) return enc(7, [g[0][1], g[1][1]]);
  if (g[0][0] === 3 && g[1][0] === 2) return enc(6, [g[0][1], g[1][1]]);
  if (flush) return enc(5, r);
  if (hi >= 0) return enc(4, [hi]);
  if (g[0][0] === 3) return enc(3, [g[0][1], ...r.filter(x => x !== g[0][1])]);
  if (g[0][0] === 2 && g[1][0] === 2) return enc(2, [g[0][1], g[1][1], g[2][1]]);
  if (g[0][0] === 2) return enc(1, [g[0][1], ...r.filter(x => x !== g[0][1])]);
  return enc(0, r);
}
function bestOf(cs) { // best 5 of 5–7 cards
  let best = null; const n = cs.length;
  for (let m = 0; m < 1 << n; m++) { let b = 0; for (let k = 0; k < n; k++) if (m >> k & 1) b++; if (b !== 5) continue;
    const five = cs.filter((_, k) => m >> k & 1), sc = score5(five); if (!best || sc.v > best.v) best = { ...sc, cards: five }; }
  return best;
}
function hName({ cat, ks }) {
  return [`${RN[ks[0]]} high`, `Pair of ${plural(ks[0])}`, `Two pair, ${plural(ks[0])} and ${plural(ks[1])}`, `Three ${plural(ks[0])}`, `Straight, ${RN[ks[0]]} high`,
    `Flush, ${RN[ks[0]]} high`, `Full house, ${plural(ks[0])} full of ${plural(ks[1])}`, `Four ${plural(ks[0])}`, ks[0] === 12 ? "Royal flush" : `Straight flush, ${RN[ks[0]]} high`][cat];
}
// what your two cards + the board make right now, plus any draw worth knowing about
function myHandNow(hole, board) {
  if (!hole || hole.length < 2) return null;
  const all = [...hole, ...board];
  let cat, name, best = null;
  if (all.length >= 5) { best = bestOf(all); cat = best.cat === 8 && best.ks[0] === 12 ? 9 : best.cat; name = hName(best); }
  else { const [a, b] = hole.map(c => c % 13).sort((x, y) => y - x); cat = a === b ? 1 : 0; name = a === b ? `Pocket ${plural(a).toLowerCase()}` : `${RN[a]} high`; }
  const tags = [];
  if (board.length === 0) { const [a, b] = hole; if (Math.floor(a / 13) === Math.floor(b / 13)) tags.push("suited"); const d = Math.abs(a % 13 - b % 13); if (d === 1 || d === 12) tags.push("connected"); }
  if (board.length >= 3 && board.length < 5 && cat < 4) {
    const bySuit = [0, 0, 0, 0]; all.forEach(c => bySuit[Math.floor(c / 13)]++);
    const fs = bySuit.findIndex(n => n === 4); if (fs >= 0 && hole.some(c => Math.floor(c / 13) === fs)) tags.push("flush draw");
    const rs = new Set(all.map(c => c % 13)); if (rs.has(12)) rs.add(-1);
    for (let lo = -1; lo <= 8; lo++) { let n = 0; for (let k = lo; k < lo + 5; k++) if (rs.has(k)) n++; if (n === 4 && hole.some(c => { const r = c % 13; return (r >= lo && r < lo + 5) || (r === 12 && lo === -1); })) { tags.push("straight draw"); break; } }
  }
  // the cards that actually make it (the pair, the trips...), not the kickers
  let use = [];
  if (best) { const grp = { 1: [best.ks[0]], 2: [best.ks[0], best.ks[1]], 3: [best.ks[0]], 7: [best.ks[0]] }[best.cat]; use = grp ? best.cards.filter(c => grp.includes(c % 13)) : best.cat >= 4 ? best.cards : []; }
  return { cat, name, tags, cards: use };
}
const RANKS_INFO = [ // best first; cat 9 = royal flush. Chances: how often you end with it by the river (7 cards)
  [9, "Royal flush", "A K Q J 10, all the same suit. The best hand in poker.", [12, 11, 10, 9, 8].map(r => r + 13), "0.003%"],
  [8, "Straight flush", "Five in a row, all the same suit.", [7, 6, 5, 4, 3], "0.03%"],
  [7, "Four of a kind", "Four cards of the same rank.", [10, 23, 36, 49, 1], "0.17%"],
  [6, "Full house", "Three of a kind plus a pair.", [11, 24, 37, 5, 18], "2.6%"],
  [5, "Flush", "Any five cards of the same suit.", [12, 9, 6, 2, 0].map(r => r + 26), "3.0%"],
  [4, "Straight", "Five in a row, any suits. Ace can be high (10-J-Q-K-A) or low (A-2-3-4-5).", [8, 20, 32, 44, 4], "4.6%"],
  [3, "Three of a kind", "Three cards of the same rank.", [6, 19, 32, 11, 2], "4.8%"],
  [2, "Two pair", "Two different pairs.", [9, 22, 3, 42, 12], "23.5%"],
  [1, "One pair", "Two cards of the same rank.", [12, 25, 7, 43, 1], "43.8%"],
  [0, "High card", "Nothing else? Your highest card plays.", [12, 23, 33, 4, 40], "17.4%"],
];
function rankings(cur) {
  const box = document.createElement("div"); box.className = "avmodal"; document.body.appendChild(box); document.body.style.overflow = "hidden";
  const close = () => { box.remove(); document.body.style.overflow = ""; };
  box.innerHTML = `<div class="avpanel hrk" role="dialog" aria-label="Poker hand rankings"><div class="hrtop"><div><b>Hand rankings</b><span class="note">Best at the top. You play the best 5 cards out of your 2 + the 5 on the board.</span></div><button class="btn ghost sm" id="hrx">Close</button></div>
    <div class="avbody">${RANKS_INFO.map(([c, n, d, ex, p], i) => `<div class="hrow ${cur === c ? "cur" : ""}"><span class="hn">${10 - i}</span><div class="hx"><div class="hh"><b>${n}</b>${cur === c ? `<span class="you">YOU HAVE THIS</span>` : ""}<span class="hp" title="How often you finish with it by the river">${p}</span></div><span class="hd">${d}</span><div class="hc5">${ex.map(x => card(x, "xs")).join("")}</div></div></div>`).join("")}
    <p class="note" style="margin-top:12px">Same hand? The higher cards win (a pair of Kings beats a pair of Queens), then the next highest cards, called kickers. Suits never rank, so a true tie splits the pot. The % is how often a hand ends up that good by the river.</p></div></div>`;
  box.onclick = e => { if (e.target === box) close(); };
  box.querySelector("#hrx").onclick = close;
  const c = box.querySelector(".hrow.cur"), body = box.querySelector(".avbody"); if (c) body.scrollTop = Math.max(0, c.offsetTop - body.offsetTop - 60);
}
function badgeHTML(v) {
  const me = v.me, H = v.hand; if (me < 0 || !H) return "";
  const mine = v.seats[me] && Array.isArray(v.seats[me].cards) ? v.seats[me].cards : null; if (!mine) return "";
  const h = myHandNow(mine, H.board); if (!h) return "";
  const folded = v.seats[me].folded, lvl = h.cat + 1;
  return `<button class="hbadge ${folded ? "dim" : ""}" id="hbadge" data-cat="${h.cat}" aria-label="Your hand: ${esc(h.name)}. Tap for hand rankings">
    <span class="hl">YOUR HAND${folded ? " · folded" : ""}</span><b>${esc(h.name)}</b>${h.tags.length ? `<span class="ht">${h.tags.map(esc).join(" · ")}</span>` : ""}
    <span class="hm">${Array.from({ length: 10 }, (_, k) => `<i class="${k < lvl ? "on" : ""}"></i>`).join("")}</span><span class="hk">${10 - h.cat} of 10 · tap for rankings</span></button>`;
}
async function editFace(cur) {
  const st = await api("study").catch(() => null);
  AV.editor(cur, async av => { await api("profile", { av }); S.av = av; toast("Looking good 😎"); sfx("coin"); if (S.table) poll(); else lobby(); }, st || {});
}

async function api(path, body) {
  const r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", ...(S.token ? { "x-ex-token": S.token } : {}) }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  let j; try { j = await r.json(); } catch (e) { throw new Error("Couldn't reach the poker room. Check your connection."); }
  if (r.status === 401) { S.token = null; A.store.set("ex.token", null); }
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  if (j.now) S.off = j.now - Date.now();
  return j;
}

/* ---------- lobby ---------- */
async function lobby() {
  S.table = null; clearTimeout(S.timer);
  let L; try { L = await api("poker/tables"); } catch (e) { app.innerHTML = A.bar("Poker room") + `<div class="panel">${esc(e.message)}</div>`; return; }
  S.cash = L.cash;
  if (L.atTable && !S.skipAuto) { S.skipAuto = true; return openTable(L.atTable); }
  app.innerHTML = A.bar("Poker room") + `<section class="stack" style="padding-top:6px">
    <div><span class="eyebrow"><span style="color:var(--down)">●</span> Live · No-limit Texas Hold'em · blinds €10/€20</span><h1 class="title" style="font-size:clamp(30px,8vw,48px);margin-top:6px">Poker room</h1></div>
    ${S.token ? `<div class="face"><button class="facebtn" id="face" aria-label="Edit your profile picture">${AV.svg(AV.of(L.av, L.name), 64)}<span class="pen">✏️</span></button><div class="wallet" style="flex:1"><span class="mut">${esc(L.name || "")}<br><button class="lnk" id="face2">Edit your poker face ▸</button></span><b>${L.cash != null ? eur(L.cash) : "…"}</b></div></div>` : `<div class="lesson" style="--g:var(--amber);--g2:var(--amber2)">Your chips come out of your <b>Tapwell Exchange</b> wallet. <a href="/trading/exchange/" style="color:var(--amber);font-weight:800">Make an account or log in ▸</a> then come back.</div>`}
    <div class="tbls">${L.tables.map(t => { const n = t.seats.filter(Boolean).length;
      return `<div class="tb"><h3>🃏 ${esc(t.name)}</h3><span class="st">${n}/6 seated · ${t.playing ? `hand #${t.handNo} in play` : n >= 3 ? "dealing soon" : `waiting for ${3 - n} more to start`}</span>
        <div class="who">${t.seats.filter(Boolean).map(x => `<span>${AV.svg(AV.of(x.av, x.name), 20)}${esc(x.name)} · ${eur(x.stack)}</span>`).join("") || `<span class="mut">Empty table</span>`}</div>
        <div class="row">${S.token && n < 6 ? `<button class="btn up sm" data-sit="${t.id}">Sit down</button>` : ""}<button class="btn ghost sm" data-watch="${t.id}">Watch</button></div><div id="buy-${t.id}"></div></div>`; }).join("")}</div>
    <button class="btn ghost" id="hrk" style="justify-self:start">📖 Hand rankings: what beats what</button>
    <div class="lesson">Buy in for €${num(L.min)} to €${num(L.max)} from your wallet. When you leave, your chips go back to your wallet, and chips on the table count towards your net worth on the leaderboard. A hand needs at least 3 players.</div>
    <p class="fair">Fair dealing: every hand is a fresh 52-card deck shuffled on the server with a cryptographically secure Fisher–Yates shuffle. Your browser only ever receives your own two cards (and other players' cards only if they reach a showdown).</p>
  </section>`;
  $$("[data-watch]").forEach(b => b.onclick = () => openTable(b.dataset.watch));
  $$("[data-sit]").forEach(b => b.onclick = () => buyIn(b.dataset.sit));
  S.av = L.av; ["#face", "#face2"].forEach(q => { const b = $(q); if (b) b.onclick = () => editFace(AV.of(L.av, L.name)); });
  $("#hrk").onclick = () => rankings(-1);
}
function buyIn(id, seat) {
  const box = $("#buy-" + id) || $("#buyhere"); if (!box) return;
  const max = Math.min(L_MAX(), S.cash || 0);
  if (max < 1000) { box.innerHTML = `<p class="note" style="color:var(--down)">You need at least €1,000 in your wallet to sit down.</p>`; return; }
  let v = Math.min(max, Math.max(1000, A.store.get("pk.buy", 2000)));
  box.innerHTML = `<div class="buy"><span class="mut">Buy in</span><b id="bv">${eur(v)}</b><input type="range" id="br" min="1000" max="${Math.floor(max)}" step="50" value="${v}"><button class="btn up wide" id="bgo">Sit down with <span id="bv2">${eur(v)}</span> ▸</button></div>`;
  $("#br").oninput = e => { v = +e.target.value; $("#bv").textContent = $("#bv2").textContent = eur(v); };
  $("#bgo").onclick = async () => { $("#bgo").disabled = true; A.store.set("pk.buy", v);
    try { await api("poker/join", { id, buyin: v, seat }); sfx("coin"); openTable(id); } catch (e) { toast(esc(e.message)); sfx("bad"); $("#bgo").disabled = false; } };
}
const L_MAX = () => 5000;

/* ---------- table ---------- */
function openTable(id) { S.table = id; S.actKey = ""; S.hand = 0; S.board = 0; S.result = 0; scrollTo(0, 0); poll(); }
async function poll() {
  clearTimeout(S.timer); if (!S.table) return;
  try { const j = await api("poker/table?id=" + S.table); S.cash = j.cash; S.v = j.table; if (!S.dragging) render(); } catch (e) { toast(esc(e.message)); }
  schedule();
}
function schedule() {
  clearTimeout(S.timer); if (!S.table || document.hidden || S.paused) return;
  const v = S.v, myTurn = v && v.hand && !v.hand.ended && v.hand.toAct === v.me;
  if (!myTurn && Date.now() - S.last > 5 * 60_000) { S.paused = true; const b = document.createElement("button"); b.className = "btn amber"; b.style.cssText = "position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:50"; b.textContent = "⏸ Paused · tap to rejoin the action"; b.onclick = () => { b.remove(); S.paused = false; S.last = Date.now(); poll(); }; document.body.appendChild(b); return; }
  const active = v && v.hand && !v.hand.ended;
  S.timer = setTimeout(poll, active ? 1500 : 3000);
}
["pointerdown", "keydown"].forEach(ev => addEventListener(ev, () => { S.last = Date.now(); }, { passive: true }));
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.table) poll(); });

// seat positions around the oval, with you at the bottom
const POS = { wide: [[50, 89], [13, 70], [13, 27], [50, 9], [87, 27], [87, 70]], tall: [[50, 91], [15, 70], [15, 31], [50, 9], [85, 31], [85, 70]] };
function render() {
  const v = S.v; if (!v) return;
  const tall = innerWidth <= 640, P = POS[tall ? "tall" : "wide"], me = v.me, H = v.hand;
  const rel = i => me >= 0 ? (i - me + 6) % 6 : i;
  const newHand = H && H.no !== S.hand, boardN = H ? H.board.length : 0, firstResult = H && H.ended && H.result && S.result !== H.no;
  const won = H && H.ended && H.result ? H.result.won : null;
  const winners = new Set(won ? won.map((x, i) => x > 0 ? i : -1).filter(i => i >= 0) : []);
  const best = new Set(H && H.ended && H.result && H.result.showdown ? Object.values(H.result.hands).flatMap(h => h.cards) : []);
  const winnerBest = new Set(H && H.ended && H.result && H.result.showdown ? [...winners].flatMap(i => (H.result.hands[i] || { cards: [] }).cards) : []);
  const seatHTML = v.seats.map((s, i) => {
    const [x, y] = P[rel(i)];
    if (!s) return me < 0 && S.token ? `<div class="empty-seat" style="left:${x}%;top:${y}%" data-seat="${i}">Sit here</div>` : `<div class="empty-seat" style="left:${x}%;top:${y}%;cursor:default">Empty</div>`;
    const turn = H && !H.ended && H.toAct === i, cls = ["seat", turn ? "turn" : "", s.folded ? "folded" : "", winners.has(i) ? "win" : "", i === me ? "me" : ""].join(" ");
    const cards = s.cards == null ? "" : s.cards === "back" ? (s.folded ? "" : card("back", "sm" + (newHand ? " deal" : "")) + card("back", "sm" + (newHand ? " deal" : ""))) : (i === me ? "" : s.cards.map(c => card(c, "sm" + (firstResult ? " flip" : "") + (winnerBest.has(c) ? " best" : ""))).join(""));
    const lastCls = !s.last ? "" : /fold/i.test(s.last) ? "fold" : /all-in/i.test(s.last) ? "allin" : /raise|bet/i.test(s.last) ? "raise" : "";
    return `<div class="${cls}" style="left:${x}%;top:${y}%">
      <div class="hc">${cards}</div>
      <div class="av">${i === v.button ? `<span class="tag d">D</span>` : ""}${s.last && H && !H.ended ? `<span class="act ${lastCls}">${esc(s.last)}</span>` : ""}<div class="pf">${AV.svg(AV.of(s.av, s.name), tall ? 28 : 36)}<div class="pt"><span class="nm">${esc(s.name)}${i === me ? " (you)" : ""}</span><span class="sk">${s.sitOut ? "sitting out" : eur(s.stack)}</span></div></div>${turn ? `<span class="tmr"><i data-dl="${H.deadline}"></i></span>` : ""}</div></div>`;
  }).join("");
  const chipHTML = H ? v.seats.map((s, i) => { if (!s || !s.bet || H.ended) return ""; const [x, y] = P[rel(i)], cx = x + (50 - x) * 0.42, cy = y + (46 - y) * 0.42; return `<div class="chips" style="left:${cx}%;top:${cy}%"><i></i>${eur(s.bet)}</div>`; }).join("") : "";
  const mine = me >= 0 && v.seats[me] && Array.isArray(v.seats[me].cards) ? v.seats[me].cards : null;
  // while a hand is live, softly outline the 5 cards making your hand (gold outline is for the winner at showdown)
  const mh = mine && H && !H.ended && H.board.length >= 3 ? myHandNow(mine, H.board) : null, useSet = new Set(mh ? mh.cards : []);
  const boardHTML = [0, 1, 2, 3, 4].map(k => H && H.board[k] != null ? card(H.board[k], (k >= S.board ? "flip" : "") + (winnerBest.has(H.board[k]) ? " best" : useSet.has(H.board[k]) ? " use" : "")) : card(null)).join("");
  const seated = v.seats.filter(Boolean).length;
  const stageTxt = !H || (H.ended && !v.canStart) ? (seated < 3 ? `Waiting for ${3 - seated} more player${3 - seated === 1 ? "" : "s"} to deal` : "Dealing soon") : H.ended ? `Next hand in ${Math.max(0, Math.ceil((v.next - now()) / 1000))}s` : `Hand #${H.no} · ${H.stage}`;
  app.innerHTML = A.bar("Poker room") + `<div class="room ${me >= 0 ? "seated" : ""}">
    <div class="roomtop"><div><h2>🃏 ${esc(v.name)}</h2><span class="note">Blinds €${v.sb}/€${v.bb} · ${seated}/6 seated${S.cash != null ? ` · wallet ${eur(S.cash)}` : ""}</span></div>
      <div class="row"><button class="btn ghost sm" id="hrk">📖 Hands</button>${me >= 0 ? `<button class="btn ghost sm" id="face">🎨 Face</button>` : ""}${me >= 0 ? `${v.seats[me].sitOut ? `<button class="btn up sm" id="back">I'm back</button>` : ""}<button class="btn ghost sm" id="leave">Leave table · cash out</button>` : `<button class="btn ghost sm" id="lob">All tables</button>`}</div></div>
    <div class="felt">${seatHTML}${chipHTML}<div class="center"><div class="board">${boardHTML}</div>${H ? `<span class="pot" id="pot">${H.ended && H.result ? `🏆 ${esc(H.result.pots[0].winners.map(w => w.name).join(" & "))} · ${eur(H.pot)}` : `Pot ${eur(H.pot)}`}</span>` : ""}<span class="stage" id="stg">${esc(stageTxt)}</span></div></div>
    ${mine ? `<div class="mine">${badgeHTML(v)}${mine.map(c => card(c, "big" + (newHand ? " deal" : "") + (winnerBest.has(c) ? " best" : useSet.has(c) ? " use" : ""))).join("")}</div>` : ""}
    <div id="resbox">${H && H.ended && H.result ? resultHTML(v, firstResult) : ""}</div>
    <div id="actbar"></div>
    <div id="buyhere"></div>
    <div class="panel"><div class="sec" style="font:700 12px var(--mono);letter-spacing:2px;color:var(--up);margin-bottom:6px">TABLE LOG</div><div class="plog">${v.log.map(l => `<div>${esc(l.text)}</div>`).join("")}</div></div>
    <p class="fair">Shuffled on the server with a cryptographically secure Fisher–Yates shuffle. Nobody at the table can see your cards. 25 seconds to act, or you auto-check/fold; twice and you're sat out.</p>
  </div>`;
  // sounds and little moments
  if (newHand) { S.hand = H.no; S.board = 0; sfx("click"); if (me >= 0) buzz(10); }
  if (H && boardN > S.board) { sfx("tick"); S.board = boardN; }
  if (H && H.ended && H.result && S.result !== H.no) { S.result = H.no; if (me >= 0 && won[me] > 0) { sfx("cash"); confetti(70); } else sfx("coin"); }
  wire(); renderActions(); tickTimers(false);
}
function resultHTML(v, anim) {
  const R = v.hand.result;
  return `<div class="result ${anim ? "pop" : ""}">${R.pots.map(p => p.winners.map(w => `🏆 <b>${esc(w.name)}</b> wins ${eur(R.won[w.i])}${p.side ? " (side pot)" : ""}${w.hand ? ` with ${esc(w.hand)}` : ""}`).join(" · ")).join("<br>")}</div>`;
}
function renderActions() {
  const v = S.v, H = v.hand, box = $("#actbar"); if (!box) return;
  const g = H && !H.ended && H.legal;
  const key = g ? `${H.no}-${H.stage}-${H.curBet}-${H.toAct}` : "none";
  if (!g) { S.actKey = key; box.innerHTML = v.me >= 0 && H && !H.ended ? `<div class="wait">${H.toAct >= 0 && v.seats[H.toAct] ? `Waiting for ${esc(v.seats[H.toAct].name)}…` : ""}</div>` : ""; return; }
  if (S.actKey !== key) { S.actKey = key; S.raise = g.raise ? g.raise.min : null; sfx("bell"); buzz([30, 40, 30]); }
  const pot = H.pot, rz = g.raise;
  box.innerHTML = `<div class="bar2"><div class="row" style="justify-content:space-between"><b style="color:var(--amber)">Your turn</b><span class="mono" id="mytime"></span></div>
    <div class="acts"><button class="btn down" data-a="fold">Fold</button>${g.check ? `<button class="btn ghost" data-a="check">Check</button>` : `<button class="btn" data-a="call">Call ${eur(g.call)}</button>`}${rz ? `<button class="btn amber" data-a="raise" id="rzb">${g.betting ? "Bet" : "Raise to"} ${eur(S.raise)}</button>` : `<span></span>`}</div>
    ${rz ? `<div class="rz"><input type="range" id="rzs" min="${rz.min}" max="${rz.max}" step="10" value="${S.raise}"><div class="q">${[["Min", rz.min], ["½ pot", H.curBet + Math.round(pot / 2)], ["Pot", H.curBet + pot], ["All-in", rz.max]].map(([l, x]) => `<button data-q="${clamp(Math.round(x), rz.min, rz.max)}">${l}</button>`).join("")}</div></div>` : ""}</div>`;
  const setR = x => { S.raise = clamp(Math.round(x), rz.min, rz.max); const b = $("#rzb"); if (b) b.textContent = `${S.raise === rz.max ? "All-in" : g.betting ? "Bet" : "Raise to"} ${eur(S.raise)}`; const sl = $("#rzs"); if (sl) sl.value = S.raise; };
  if (rz) { $("#rzs").oninput = e => setR(+e.target.value); $("#rzs").onpointerdown = () => { S.dragging = true; }; addEventListener("pointerup", () => { S.dragging = false; }, { once: true }); $$(".rz .q button").forEach(b => b.onclick = () => { setR(+b.dataset.q); sfx("click"); }); setR(S.raise); }
  $$("[data-a]").forEach(b => b.onclick = () => send(b.dataset.a));
}
async function send(action) {
  if (S.busy) return; S.busy = true; $$("[data-a]").forEach(b => b.disabled = true);
  try { await api("poker/act", { id: S.table, action, to: action === "raise" ? S.raise : 0 }); sfx(action === "fold" ? "click" : action === "check" ? "tick" : "coin"); }
  catch (e) { toast(esc(e.message)); sfx("bad"); }
  S.busy = false; S.actKey = ""; poll();
}
function wire() {
  const hk = $("#hrk"); if (hk) hk.onclick = () => rankings(-1);
  const hb = $("#hbadge"); if (hb) hb.onclick = () => rankings(+hb.dataset.cat);
  const fc = $("#face"); if (fc) fc.onclick = () => { const s = S.v.seats[S.v.me]; editFace(AV.of(s && s.av, s && s.name)); };
  const lv = $("#leave"); if (lv) lv.onclick = async () => { if (!confirmLeave()) return; try { const r = await api("poker/leave", { id: S.table }); sfx("cash"); toast(`Cashed out ${eur(r.cashed)} to your wallet`); lobby(); } catch (e) { toast(esc(e.message)); } };
  const bk = $("#back"); if (bk) bk.onclick = async () => { try { await api("poker/back", { id: S.table }); poll(); } catch (e) { toast(esc(e.message)); } };
  const lb = $("#lob"); if (lb) lb.onclick = lobby;
  $$("[data-seat]").forEach(b => b.onclick = async () => { try { const L = await api("poker/tables"); S.cash = L.cash; } catch (e) {} buyIn(S.table, +b.dataset.seat); $("#buyhere").scrollIntoView({ behavior: "smooth", block: "center" }); });
}
let leaveArmed = 0;
function confirmLeave() { // tap twice so you don't leave by accident (no browser pop-ups)
  if (Date.now() - leaveArmed < 4000) return true;
  leaveArmed = Date.now(); const b = $("#leave"); if (b) b.textContent = "Tap again to leave"; toast("Tap again to leave the table. If you're in a hand, you'll fold."); return false;
}
function tickTimers(sound = true) {
  $$("[data-dl]").forEach(el => { const left = +el.dataset.dl - now(); el.style.width = clamp(left / 25000 * 100, 0, 100) + "%"; el.style.background = left < 6000 ? "var(--down)" : ""; });
  const mt = $("#mytime"), H = S.v && S.v.hand; if (mt && H) { const s = Math.max(0, Math.ceil((H.deadline - now()) / 1000)); mt.textContent = `${s}s`; mt.style.color = s <= 6 ? "var(--down)" : "var(--mut)"; if (sound && s <= 5 && s > 0) sfx("tick"); }
  const st = $("#stg"); if (st && H && H.ended) st.textContent = S.v.canStart ? `Next hand in ${Math.max(0, Math.ceil((S.v.next - now()) / 1000))}s` : `Waiting for more players`;
}
setInterval(tickTimers, 1000);
addEventListener("resize", () => { if (S.v && S.table) render(); });

(async () => { const q = new URLSearchParams(location.search).get("t"); if (q) { try { await lobby(); } catch (e) {} openTable(q); } else lobby(); })();
