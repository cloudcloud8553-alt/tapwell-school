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
    ${S.token ? `<div class="wallet"><span class="mut">Your Exchange wallet</span><b>${L.cash != null ? eur(L.cash) : "…"}</b></div>` : `<div class="lesson" style="--g:var(--amber);--g2:var(--amber2)">Your chips come out of your <b>Tapwell Exchange</b> wallet. <a href="/trading/exchange/" style="color:var(--amber);font-weight:800">Make an account or log in ▸</a> then come back.</div>`}
    <div class="tbls">${L.tables.map(t => { const n = t.seats.filter(Boolean).length;
      return `<div class="tb"><h3>🃏 ${esc(t.name)}</h3><span class="st">${n}/6 seated · ${t.playing ? `hand #${t.handNo} in play` : n >= 3 ? "dealing soon" : `waiting for ${3 - n} more to start`}</span>
        <div class="who">${t.seats.filter(Boolean).map(x => `<span>${esc(x.name)} · ${eur(x.stack)}</span>`).join("") || `<span class="mut">Empty table</span>`}</div>
        <div class="row">${S.token && n < 6 ? `<button class="btn up sm" data-sit="${t.id}">Sit down</button>` : ""}<button class="btn ghost sm" data-watch="${t.id}">Watch</button></div><div id="buy-${t.id}"></div></div>`; }).join("")}</div>
    <div class="lesson">Buy in for €${num(L.min)} to €${num(L.max)} from your wallet. When you leave, your chips go back to your wallet, and chips on the table count towards your net worth on the leaderboard. A hand needs at least 3 players.</div>
    <p class="fair">Fair dealing: every hand is a fresh 52-card deck shuffled on the server with a cryptographically secure Fisher–Yates shuffle. Your browser only ever receives your own two cards (and other players' cards only if they reach a showdown).</p>
  </section>`;
  $$("[data-watch]").forEach(b => b.onclick = () => openTable(b.dataset.watch));
  $$("[data-sit]").forEach(b => b.onclick = () => buyIn(b.dataset.sit));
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
      <div class="av">${i === v.button ? `<span class="tag d">D</span>` : ""}${s.last && H && !H.ended ? `<span class="act ${lastCls}">${esc(s.last)}</span>` : ""}<span class="nm">${esc(s.name)}${i === me ? " (you)" : ""}</span><span class="sk">${s.sitOut ? "sitting out" : eur(s.stack)}</span>${turn ? `<span class="tmr"><i data-dl="${H.deadline}"></i></span>` : ""}</div></div>`;
  }).join("");
  const chipHTML = H ? v.seats.map((s, i) => { if (!s || !s.bet || H.ended) return ""; const [x, y] = P[rel(i)], cx = x + (50 - x) * 0.42, cy = y + (46 - y) * 0.42; return `<div class="chips" style="left:${cx}%;top:${cy}%"><i></i>${eur(s.bet)}</div>`; }).join("") : "";
  const boardHTML = [0, 1, 2, 3, 4].map(k => H && H.board[k] != null ? card(H.board[k], (k >= S.board ? "flip" : "") + (winnerBest.has(H.board[k]) ? " best" : "")) : card(null)).join("");
  const seated = v.seats.filter(Boolean).length;
  const stageTxt = !H || (H.ended && !v.canStart) ? (seated < 3 ? `Waiting for ${3 - seated} more player${3 - seated === 1 ? "" : "s"} to deal` : "Dealing soon") : H.ended ? `Next hand in ${Math.max(0, Math.ceil((v.next - now()) / 1000))}s` : `Hand #${H.no} · ${H.stage}`;
  const mine = me >= 0 && v.seats[me] && Array.isArray(v.seats[me].cards) ? v.seats[me].cards : null;
  app.innerHTML = A.bar("Poker room") + `<div class="room">
    <div class="roomtop"><div><h2>🃏 ${esc(v.name)}</h2><span class="note">Blinds €${v.sb}/€${v.bb} · ${seated}/6 seated${S.cash != null ? ` · wallet ${eur(S.cash)}` : ""}</span></div>
      <div class="row">${me >= 0 ? `${v.seats[me].sitOut ? `<button class="btn up sm" id="back">I'm back</button>` : ""}<button class="btn ghost sm" id="leave">Leave table · cash out</button>` : `<button class="btn ghost sm" id="lob">All tables</button>`}</div></div>
    <div class="felt">${seatHTML}${chipHTML}<div class="center"><div class="board">${boardHTML}</div>${H ? `<span class="pot" id="pot">${H.ended && H.result ? `🏆 ${esc(H.result.pots[0].winners.map(w => w.name).join(" & "))} · ${eur(H.pot)}` : `Pot ${eur(H.pot)}`}</span>` : ""}<span class="stage" id="stg">${esc(stageTxt)}</span></div></div>
    ${mine ? `<div class="mine">${mine.map(c => card(c, "big" + (newHand ? " deal" : "") + (winnerBest.has(c) ? " best" : ""))).join("")}${H && H.myHand ? `<span class="hn">${esc(H.myHand)}</span>` : ""}</div>` : ""}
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
