/* Tapwell Study: past-paper engine.
   Data: data/<slug>.papers.json  { areas, papers, parts }
   Routes (inside a module): #<slug>--papers · --q-<partId> · --paper · --paper-<paperId> · --scores */
"use strict";
(function () {
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const r2 = x => Math.round(x * 100) / 100;
const f2 = x => Number(x).toLocaleString("en-IE", { maximumFractionDigits: 2 });
const eu = x => "€" + f2(x);
const num = v => parseFloat(String(v).replace(/[€,%\s]/g, "").replace("−", "-"));
const fmtT = s => { const n = Math.abs(s), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, x = n % 60; return (s < 0 ? "+" : "") + (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const KIND = { def: ["Definition", "Learn the words"], steps: ["Step by step", "A process in order"], calc: ["Calculation", "Do it yourself"], points: ["Points answer", "Name, explain, example"] };
const col = c => [`var(--${c})`, `var(--${c}2)`, `var(--${c}3)`];
const ink = c => c === "sun" ? "var(--sunink)" : "var(--onc)";
const DATA = {};
let timer = null; const stopT = () => { if (timer) { clearInterval(timer); timer = null; } };
function countdown(el, secs) { stopT(); let left = secs; const tk = () => { el.textContent = fmtT(left); el.classList.toggle("over", left < 0); left--; }; tk(); timer = setInterval(tk, 1000); }

/* ================= figures ================= */
const svg = (inner, label, h = 250, w = 340) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const AX = `<path class="ax" d="M50 15V220H320"/><text class="lb2" x="32" y="16">P</text><text class="lb2" x="314" y="242">Q</text>`;
const D0 = `<path class="cv" stroke="var(--sky)" d="M70 35L290 205"/><text class="lb" x="294" y="210" fill="var(--sky)">D</text>`;
const S0 = `<path class="cv" stroke="var(--coral)" d="M70 205L290 35"/><text class="lb" x="294" y="40" fill="var(--coral)">S</text>`;
const EQ = c => `<path class="dsh" d="M50 120H180V220"/><circle cx="180" cy="120" r="7" fill="${c || "var(--ink)"}"/><text class="lb" x="22" y="125">Pe</text><text class="lb" x="168" y="242">Qe</text>`;
const xD = p => 70 + (p - 35) * 220 / 170, xS = p => 70 + (205 - p) * 220 / 170;
const band = (p, lab, c, up) => { const a = xS(p), b = xD(p), l = Math.min(a, b), r = Math.max(a, b);
  return `<path d="M50 ${p}H305" stroke="var(--ink)" stroke-width="2.5"/><path class="dsh" d="M${a} ${p}V220M${b} ${p}V220"/><rect x="${l}" y="${up ? p - 30 : p + 6}" width="${r - l}" height="24" rx="8" fill="${c}" opacity=".18"/><text class="lb" x="${(l + r) / 2}" y="${up ? p - 12 : p + 23}" text-anchor="middle" fill="${c}">${lab}</text><text class="lb2" x="${a}" y="236" text-anchor="middle">${a < b ? "QS" : "QD"}</text><text class="lb2" x="${b}" y="236" text-anchor="middle">${a < b ? "QD" : "QS"}</text>`; };
const ARROW = `<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
function pcq(layer) {
  const X = q => 45 + q * 2.75, Y = v => 220 - v * 17, pl = a => a.map(([q, v], i) => (i ? "L" : "M") + X(q).toFixed(1) + " " + Y(v).toFixed(1)).join("");
  const MC = [[0, 4.5], [5, 3], [10, 2.2], [14, 2], [20, 2.2], [30, 3], [40, 4], [50, 5], [60, 6.3], [70, 8], [80, 10.2], [87, 12]], AC = [[10, 11], [20, 8.5], [30, 6.5], [40, 5.4], [50, 5], [60, 5.4], [70, 6], [80, 6.8], [90, 8], [100, 9.5]], AV = [[0, 7], [10, 5], [20, 3.9], [30, 3.5], [40, 3.6], [50, 3.9], [60, 4.3], [70, 5], [80, 6], [90, 7.3], [100, 8.9]];
  let g = ""; for (let q = 0; q <= 100; q += 10) g += `<path d="M${X(q)} ${Y(0)}V${Y(12)}" stroke="var(--line)"/><text class="lb2" x="${X(q)}" y="${Y(0) + 15}" text-anchor="middle">${q}</text>`;
  for (let v = 0; v <= 12; v += 2) g += `<path d="M${X(0)} ${Y(v)}H${X(100)}" stroke="var(--line)"/><text class="lb2" x="${X(0) - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  let o = "";
  if (layer >= 1) o += `<path d="M${X(0)} ${Y(8)}H${X(70)}" stroke="var(--violet)" stroke-width="3"/><text class="lb" x="${X(2)}" y="${Y(8) - 6}" fill="var(--violet)">P = MR = €8</text>`;
  if (layer >= 2) o += `<path d="M${X(70)} ${Y(8)}V${Y(0)}" stroke="var(--violet)" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${X(70)}" cy="${Y(8)}" r="6" fill="var(--violet)"/>`;
  if (layer >= 3) o += `<path d="M${X(0)} ${Y(6)}H${X(70)}" stroke="var(--sky)" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${X(70)}" cy="${Y(6)}" r="6" fill="var(--sky)"/>`;
  if (layer >= 4) o += `<rect x="${X(0)}" y="${Y(8)}" width="${X(70) - X(0)}" height="${Y(6) - Y(8)}" fill="var(--sun)" opacity=".55"/><text class="lb" x="${X(20)}" y="${Y(7) + 5}">Profit</text>`;
  return svg(`${g}<path class="ax" d="M${X(0)} ${Y(12)}V${Y(0)}H${X(100)}"/>${o}<path class="cv" stroke="var(--coral)" d="${pl(MC)}"/><path class="cv" stroke="var(--sky)" d="${pl(AC)}"/><path class="cv" stroke="var(--mint)" d="${pl(AV)}"/><text class="lb" x="${X(84) - 18}" y="${Math.max(Y(12) - 4, 16)}" fill="var(--coral)">MC</text><text class="lb" x="${X(100) - 22}" y="${Y(9.5) - 8}" fill="var(--sky)">AC</text><text class="lb" x="${X(100) - 30}" y="${Y(8.9) + 18}" fill="var(--mint)">AVC</text><text class="lb2" x="${X(0) - 16}" y="${Y(12) - 4}">€</text>`, "Perfect competition cost curves");
}
const tiles = (items, cols) => `<div style="display:grid;grid-template-columns:repeat(${cols || "auto-fit"},minmax(0,1fr));gap:8px">${items.map(([h, d, c]) => `<div style="background:var(--${c}2);border-radius:16px;padding:10px 12px"><b class="fr" style="color:var(--${c}3);font-size:17px">${h}</b><div style="font-size:14px;font-weight:600">${d}</div></div>`).join("")}</div>`;
const FIG = {
  dcurve: () => svg(AX + D0 + ARROW + `<path class="dsh" d="M50 70H115V220M50 160H232V220"/><circle cx="115" cy="70" r="6" fill="var(--sky)"/><circle cx="232" cy="160" r="6" fill="var(--sky)"/><path d="M135 85L205 140" stroke="var(--ink)" stroke-width="2" marker-end="url(#ar)"/><text class="lb2" x="8" y="74">high P</text><text class="lb2" x="12" y="164">low P</text><text class="lb2" x="100" y="236">low Q</text><text class="lb2" x="216" y="236">high Q</text>`, "Downward-sloping demand curve"),
  scurve: () => svg(AX + S0 + `<path class="dsh" d="M50 160H115V220M50 70H232V220"/><circle cx="115" cy="160" r="6" fill="var(--coral)"/><circle cx="232" cy="70" r="6" fill="var(--coral)"/><text class="lb2" x="8" y="74">high P</text><text class="lb2" x="12" y="164">low P</text><text class="lb2" x="100" y="236">low Q</text><text class="lb2" x="216" y="236">high Q</text>`, "Upward-sloping supply curve"),
  ceil: () => svg(AX + D0 + S0 + `<path class="dsh" d="M50 120H180"/><text class="lb" x="22" y="125">Pe</text>` + band(165, "Shortage", "var(--no)", false) + `<text class="lb2" x="56" y="159">Max price</text>`, "Price ceiling below equilibrium causing a shortage"),
  floor: () => svg(AX + D0 + S0 + `<path class="dsh" d="M50 120H180"/><text class="lb" x="22" y="125">Pe</text>` + band(75, "Surplus", "var(--sky)", true) + `<text class="lb2" x="56" y="92">Min price</text>`, "Price floor above equilibrium causing a surplus"),
  mc: () => svg(`<path class="ax" d="M50 15V220H320"/><path class="cv" stroke="var(--sky)" d="M75 50Q190 225 305 50"/><path class="cv" stroke="var(--coral)" d="M70 110C110 215 160 200 190 137S255 40 275 20"/><circle cx="190" cy="137" r="7" fill="var(--ink)"/><text class="lb" x="280" y="34" fill="var(--coral)">MC</text><text class="lb" x="298" y="72" fill="var(--sky)">AC</text><text class="lb2" x="334" y="168" text-anchor="end">MC cuts AC at its lowest point</text><text class="lb2" x="10" y="16">Cost</text><text class="lb2" x="312" y="242">Q</text>`, "U-shaped marginal cost cutting average cost at its minimum"),
  lrac: () => svg(`<path class="ax" d="M50 15V220H320"/><rect x="52" y="20" width="118" height="198" fill="var(--mint2)"/><rect x="230" y="20" width="88" height="198" fill="var(--coral2)"/><path class="cv" stroke="var(--mint3)" d="M60 50Q150 190 200 185T310 80"/><text class="lb" x="60" y="40" fill="var(--mint3)">Economies</text><text class="lb2" x="60" y="56">AC falling</text><text class="lb" x="236" y="40" fill="var(--coral3)">Diseconomies</text><text class="lb2" x="236" y="56">AC rising</text><text class="lb" x="288" y="74">LRAC</text><text class="lb2" x="4" y="14">Cost/unit</text><text class="lb2" x="276" y="242">Output</text>`, "Long-run average cost curve"),
  scale: () => svg(`<rect x="20" y="70" width="150" height="34" rx="17" fill="var(--mint2)"/><rect x="170" y="70" width="150" height="34" rx="17" fill="var(--coral2)"/><path d="M170 60V114" stroke="var(--ink)" stroke-width="3"/><text class="lb" x="95" y="92" text-anchor="middle" fill="var(--mint3)">Inelastic</text><text class="lb" x="245" y="92" text-anchor="middle" fill="var(--coral3)">Elastic</text><text class="lb" x="16" y="134">0</text><text class="lb" x="164" y="134">1</text><text class="lb" x="304" y="134">∞</text>${[[0.06, "Rugby: 0.06", 22], [0.43, "0.43", 46], [0.64, "0.64", 22]].map(([v, l, y]) => `<circle cx="${20 + v * 150}" cy="60" r="6" fill="var(--violet)"/><text class="lb2" x="${Math.max(20 + v * 150, 8)}" y="${y + 18}" text-anchor="${v < 0.2 ? "start" : "middle"}">${l}</text>`).join("")}<text class="lb2" x="20" y="164">Below 1: a price rise raises total revenue</text><text class="lb2" x="20" y="182">Above 1: a price rise cuts total revenue</text>`, "Elasticity scale from zero to infinity", 195),
  cafe: () => { const mp = [10, 15, 10, 5, 2, 0]; return svg(`<path class="ax" d="M40 20V200H320"/>${mp.map((v, i) => `<rect x="${56 + i * 44}" y="${200 - v * 11}" width="30" height="${Math.max(v * 11, 2)}" rx="6" fill="${i < 2 ? "var(--mint)" : "var(--coral)"}"/><text class="lb" x="${71 + i * 44}" y="${192 - v * 11}" text-anchor="middle">${v}</text><text class="lb2" x="${71 + i * 44}" y="216" text-anchor="middle">${i + 1}</text>`).join("")}<text class="lb2" x="110" y="236">Baristas (one coffee machine)</text><text class="lb2" x="4" y="14">Extra coffees per hour</text>`, "Marginal product of each extra barista rises then falls", 245); },
  pcq: () => pcq(0),
  ohflow: () => `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">${[["1", "Allocate", "whole cost to one dept"], ["2", "Apportion", "share on a fair basis"], ["3", "TCCO", "add each column"], ["4", "Reapportion", "empty service depts"], ["5", "OAR", "TCCO ÷ dept hours"], ["6", "Job", "job hours × OAR"]].map(([n, h, d], i) => `${i ? '<b class="fr" style="color:var(--a3);font-size:22px">→</b>' : ""}<div style="background:var(--a2);border-radius:16px;padding:8px 12px;flex:1 1 110px"><b class="fr" style="color:var(--a3)">${n}. ${h}</b><div style="font-size:13px;font-weight:700">${d}</div></div>`).join("")}</div>`,
  spstack: () => { const rows = [["Direct materials", 130, "coral"], ["Direct labour", 95, "coral"], ["Direct expenses", 20, "coral"], ["Production OH", 24.5, "violet"], ["Admin OH", 53.9, "sky"], ["S&D OH", 80.85, "sky"], ["Profit", 101.06, "mint"]]; let x = 0; const W = 300 / 505.31;
    return svg(rows.map(([n, v, c], i) => { const w = v * W, el = `<rect x="${20 + x}" y="${30 + i * 26}" width="${w}" height="20" rx="6" fill="var(--${c})"/><text class="lb2" x="${Math.min(20 + x + w + 6, 250)}" y="${44 + i * 26}">${n} ${f2(v)}</text>`; x += w; return el; }).join("") +
      `<path d="M${20 + 245 * W} 24V216" stroke="var(--coral3)" stroke-dasharray="4 4"/><path d="M${20 + 269.5 * W} 24V216" stroke="var(--violet3)" stroke-dasharray="4 4"/><path d="M${20 + 404.25 * W} 24V216" stroke="var(--sky3)" stroke-dasharray="4 4"/><text class="lb2" x="20" y="232" fill="var(--coral3)">Prime 245</text><text class="lb2" x="${20 + 269.5 * W - 10}" y="18" fill="var(--violet3)">Production 269.50</text><text class="lb2" x="${20 + 404.25 * W - 100}" y="246" fill="var(--sky3)">Total cost 404.25</text><text class="lb" x="330" y="246" text-anchor="end" fill="var(--mint3)">SP 505.31</text>`, "Selling price built up in layers", 255); },
  stock: () => svg(`<path class="ax" d="M40 15V215H325"/>` + [[45, "Max 15,000", "var(--coral)"], [105, "Re-order 10,000", "var(--violet)"], [165, "Min 4,000", "var(--sky)"]].map(([y, l, c]) => `<path d="M40 ${y}H325" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/><text class="lb2" x="236" y="${y - 5}" fill="${c}">${l}</text>`).join("") +
      `<path class="cv" stroke="var(--ink)" stroke-width="3" d="M40 60L120 120L120 60L200 120L200 60L280 120L280 60L320 90"/><path d="M95 105L120 120" stroke="var(--mint)" stroke-width="5"/><text class="lb2" x="64" y="136" fill="var(--mint3)">order placed</text><text class="lb2" x="122" y="54">delivery arrives</text><text class="lb2" x="4" y="12">Stock</text><text class="lb2" x="290" y="234">Time</text>`, "Inventory level falls, an order is placed at the re-order level and stock jumps back up", 240),
  layers: () => svg(`<text class="lb" x="40" y="20">Boxes in the store</text>` + [["Oldest: 100 @ €10", "var(--sky2)", "var(--sky3)"], ["Middle: 200 @ €12", "var(--violet2)", "var(--violet3)"], ["Newest: 100 @ €15", "var(--coral2)", "var(--coral3)"]].map(([t, bg, c], i) => `<rect x="40" y="${170 - i * 52}" width="170" height="44" rx="10" fill="${bg}" stroke="${c}" stroke-width="2"/><text class="lb" x="52" y="${197 - i * 52}" fill="${c}">${t}</text>`).join("") +
      `<path d="M225 192H300" stroke="var(--sky3)" stroke-width="3" marker-end="url(#ar)"/><text class="lb" x="228" y="182" fill="var(--sky3)">FIFO out</text><path d="M225 88H300" stroke="var(--coral3)" stroke-width="3" marker-end="url(#ar)"/><text class="lb" x="228" y="78" fill="var(--coral3)">LIFO out</text><text class="lb2" x="40" y="236">WA: mix every layer into one average price</text>` + ARROW, "Stock layers: FIFO issues the oldest, LIFO the newest", 245),
  pwbands: () => svg([[0, 200, "€3 each", "var(--mint)"], [200, 250, "€4", "var(--violet)"], [250, 260, "€5", "var(--coral)"]].map(([a, b, l, c]) => `<rect x="${20 + a}" y="60" width="${b - a}" height="50" rx="8" fill="${c}"/><text class="lbw" x="${20 + (a + b) / 2}" y="91" text-anchor="middle">${l}</text><text class="lb2" x="${20 + a}" y="128" text-anchor="middle">${a}</text>`).join("") + `<text class="lb2" x="280" y="128" text-anchor="middle">260</text><text class="lb" x="20" y="40">Martin: 260 units</text><text class="lb2" x="20" y="160">200 × €3 = 600</text><text class="lb2" x="20" y="178">50 × €4 = 200 (units 201–250)</text><text class="lb2" x="20" y="196">10 × €5 = 50 (units 251–260)</text><text class="lb" x="20" y="222">Total €850</text>`, "Differential piecework pays each band at its own rate", 235),
  wages: () => svg([["Basic: all 54 hrs × €15", 810, "var(--violet)"], ["Premium: 10 × 7.50 + 4 × 15", 135, "var(--coral)"], ["Bonus: 10% × 810", 81, "var(--mint)"]].map(([l, v, c], i) => `<rect x="20" y="${30 + i * 56}" width="${v * 0.34}" height="30" rx="8" fill="${c}"/><text class="lb" x="${28 + v * 0.34}" y="${51 + i * 56}">€${v}</text><text class="lb2" x="20" y="${24 + i * 56}">${l}</text>`).join("") + `<text class="lb" x="20" y="210">Gross pay €1,026</text><text class="lb2" x="20" y="228">Jobs get basic only. Premium and bonus: overhead</text>`, "Sean's pay split into basic, premium and bonus", 238),
  maslow: () => svg([["Self-actualisation", "growth, challenge", "var(--pink)"], ["Esteem", "recognition, status", "var(--violet)"], ["Social", "teams, belonging", "var(--sky)"], ["Safety", "job security, pension", "var(--mint)"], ["Physiological", "pay for food, shelter", "var(--sun)"]].map(([h, d, c], i) => { const top = 20 + i * 44, w = 70 + i * 60; return `<path d="M${170 - w / 2} ${top + 40}L${170 - w / 2 + 14} ${top}H${170 + w / 2 - 14}L${170 + w / 2} ${top + 40}Z" fill="${c}"/><text class="lbw" x="170" y="${top + 20}" text-anchor="middle">${h}</text><text class="lb2" x="170" y="${top + 34}" text-anchor="middle" style="fill:#fff">${d}</text>`; }).join(""), "Maslow's hierarchy of needs pyramid", 245),
  herzberg: () => tiles([["Hygiene factors", "Pay, job security, conditions, company policy, supervision, colleagues. Missing = unhappy. Present = not unhappy, but NOT motivated.", "coral"], ["Motivators", "Achievement, recognition, the work itself, responsibility, advancement, growth. Present = real motivation.", "mint"]], 2),
  five: () => svg(`<rect x="110" y="95" width="120" height="60" rx="16" fill="var(--violet)"/><text class="lbw" x="170" y="120" text-anchor="middle">Rivalry among</text><text class="lbw" x="170" y="138" text-anchor="middle">competitors</text>` +
      [[170, 30, "New entrants", "threat"], [40, 125, "Suppliers", "power"], [300, 125, "Buyers", "power"], [170, 220, "Substitutes", "threat"]].map(([x, y, a, b]) => `<rect x="${x - 58}" y="${y - 22}" width="116" height="44" rx="14" fill="var(--sky2)" stroke="var(--sky)" stroke-width="2"/><text class="lb" x="${x}" y="${y - 2}" text-anchor="middle" fill="var(--sky3)">${a}</text><text class="lb2" x="${x}" y="${y + 14}" text-anchor="middle">${b}</text>`).join("") +
      `<path d="M170 52V93M98 125H108M242 125H232M170 198V157" stroke="var(--ink)" stroke-width="2.5"/>`, "Porter's five forces around industry rivalry", 250),
  pestel: () => tiles([["P", "Political: stability, trade policy, tax", "coral"], ["E", "Economic: interest rates, inflation, wages", "sun"], ["S", "Social: demographics, lifestyle trends", "pink"], ["T", "Technological: AI, apps, automation", "violet"], ["E", "Environmental: climate, carbon tax, green rules", "mint"], ["L", "Legal: employment law, GDPR, safety rules", "sky"]], 2),
  mintz: () => tiles([["Interpersonal", "Figurehead, Leader, Liaison", "coral"], ["Informational", "Monitor, Disseminator, Spokesperson", "sky"], ["Decisional", "Entrepreneur, Disturbance handler, Resource allocator, Negotiator", "violet"]], 3),
  hawth: () => svg(`<path class="ax" d="M40 15V200H320"/><path class="cv" stroke="var(--violet)" d="M50 160L110 130L170 105L230 85L300 60"/><path class="cv" stroke="var(--coral)" d="M50 165L110 138L170 112L230 92L300 70" stroke-dasharray="8 6"/><text class="lb" x="190" y="58" fill="var(--violet)">Brighter lights</text><text class="lb" x="200" y="120" fill="var(--coral)">Lights dimmed</text><text class="lb2" x="4" y="12">Productivity</text><text class="lb2" x="258" y="220">Time</text><text class="lb2" x="40" y="238">Both rose: workers responded to the attention</text>`, "Hawthorne studies: productivity rose in both groups", 245)
};
const fig = (k, cap) => FIG[k] ? `<figure class="fig pop">${FIG[k]()}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>` : "";

/* price determination stepper */
const STEPPERS = {
  pd: [
    ["Draw the axes", "Price (P) up the side, quantity (Q) along the bottom. Label both.", () => AX],
    ["Add demand", "D slopes down: the law of demand. Higher price, less bought.", () => AX + D0],
    ["Add supply", "S slopes up: the law of supply. Higher price, more supplied.", () => AX + D0 + S0],
    ["Mark equilibrium", "Where they cross, QD = QS. Dash across to Pe and down to Qe. The market clears.", () => AX + D0 + S0 + EQ()],
    ["If price is too low: shortage", "Below Pe, QD > QS. Buyers compete for the goods and bid the price UP to Pe.", () => AX + D0 + S0 + `<path class="dsh" d="M50 120H180"/><text class="lb" x="22" y="125">Pe</text>` + band(165, "Shortage", "var(--no)", false)],
    ["If price is too high: surplus", "Above Pe, QS > QD. Sellers have unsold stock and cut the price DOWN to Pe.", () => AX + D0 + S0 + `<path class="dsh" d="M50 120H180"/><text class="lb" x="22" y="125">Pe</text>` + band(75, "Surplus", "var(--sky)", true)],
    ["Give an example of a shift", "Incomes rise, so demand shifts right (D2). New equilibrium: price AND quantity both rise.", () => AX + D0 + S0 + EQ("#b8b3cf") + `<path class="cv" stroke="var(--violet)" d="M120 35L320 189"/><text class="lb" x="298" y="182" fill="var(--violet)">D2</text><circle cx="212" cy="95" r="7" fill="var(--violet)"/><path class="dsh" d="M50 95H212V220"/><text class="lb" x="10" y="99" fill="var(--violet)">Pe2</text><text class="lb" x="200" y="242" fill="var(--violet)">Qe2</text>`]
  ]
};

/* ================= guided calculations ================= */
// a step: {t, d, f?, ans, show, tol?, hint, choices?, done?}
function runSteps(host, steps, onStep) {
  let i = 0;
  const paint = () => {
    host.innerHTML = `<div class="steps">${steps.map((s, j) => `<div class="st ${j === i ? "now" : j < i ? "done" : "later"}"><span class="sn">${j < i ? "✓" : j + 1}</span><div><h3>${s.t}</h3>${j <= i ? `<p>${s.d}</p>${s.f ? `<div class="pform" style="margin:10px 0 0;text-align:left">${s.f}</div>` : ""}${j < i ? `<p class="say good">${s.done || "= " + f2(s.show)}</p>` : s.choices ? `<div class="choice">${s.choices.map(c => `<button class="btn plain" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div><p class="say" id="say"></p>` : `<div class="inrow"><input id="inp" inputmode="decimal" autocomplete="off" placeholder="Your answer" aria-label="${esc(s.t)}"><button class="btn" id="chk">Check</button><button class="btn plain" id="shw">Show me</button></div><p class="say" id="say"></p>`}` : ""}</div></div>`).join("")}
      ${i >= steps.length ? `<div class="st done"><span class="sn">★</span><div><h3>Done! Every step right.</h3><p>That's the whole method. Run it again with other numbers, then try the real question below.</p></div></div>` : ""}</div>`;
    if (onStep) onStep(i);
    if (i >= steps.length) return;
    const s = steps[i], say = host.querySelector("#say"), pass = () => { i++; paint(); };
    if (s.choices) host.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      if (b.dataset.c === s.ans) { b.classList.add("right"); setTimeout(pass, 450); } else { b.classList.add("wrong"); say.className = "say bad"; say.textContent = s.hint; }
    });
    else {
      const inp = host.querySelector("#inp");
      const check = () => { const v = num(inp.value); if (isNaN(v)) { say.className = "say bad"; say.textContent = "Type a number first"; return; }
        if (Math.abs(v - s.ans) <= (s.tol == null ? 0.011 : s.tol) + Math.abs(s.ans) * 0.002) { inp.className = "right"; setTimeout(pass, 350); } else { inp.className = "wrong"; say.className = "say bad"; say.textContent = s.hint; } };
      host.querySelector("#chk").onclick = check; inp.onkeydown = e => { if (e.key === "Enter") check(); }; inp.oninput = () => { inp.className = ""; say.textContent = ""; };
      host.querySelector("#shw").onclick = () => { inp.value = f2(s.show); inp.className = "right"; say.className = "say"; say.textContent = "Here it is. Make sure you can see why, then carry on."; setTimeout(pass, 1500); };
    }
  };
  paint();
}
// shell: example buttons + optional "New numbers"; each example builds {formula, given[], steps[], side?(i)}
function calcShell(host, def) {
  let cur = 0;
  const go = (which) => {
    const ex = which === "gen" ? def.gen() : def.examples[which].build();
    host.innerHTML = `<div class="box">${def.examples.length > 1 || def.gen ? `<div class="exsw">${def.examples.map((e, i) => `<button class="btn ${which === i ? "" : "plain"} small" data-ex="${i}">${esc(e.name)}</button>`).join("")}${def.gen ? `<button class="btn ${which === "gen" ? "" : "sun"} small" data-ex="gen">New numbers</button>` : ""}</div>` : ""}
      ${ex.formula ? `<div class="pform">${ex.formula}</div>` : ""}${ex.given ? `<div class="given">${ex.given.map(g => `<span>${g}</span>`).join("")}</div>` : ""}
      ${ex.side ? `<div class="stepper"><div class="stickyfig" id="side"></div><div id="stp"></div></div>` : `<div id="stp"></div>`}${ex.note ? `<p class="pnote">${ex.note}</p>` : ""}</div>`;
    host.querySelectorAll("[data-ex]").forEach(b => b.onclick = () => { cur = b.dataset.ex === "gen" ? "gen" : +b.dataset.ex; go(cur); });
    if (ex.custom) ex.custom(host.querySelector("#stp"));
    else runSteps(host.querySelector("#stp"), ex.steps, ex.side ? i => { host.querySelector("#side").innerHTML = ex.side(i); } : null);
  };
  go(0);
}
const pct = x => r2(x * 100);
const CALC = {
  ped: () => { const mk = (P1, Q1, P2, Q2, tag) => () => { const dQ = Q2 - Q1, dP = P2 - P1, sl = r2(dQ / dP), sp = P1 + P2, sq = Q1 + Q2, ped = r2(dQ / dP * sp / sq), el = Math.abs(ped) > 1 ? "Elastic" : Math.abs(ped) < 1 ? "Inelastic" : "Unit elastic";
      return { formula: "PED = (ΔQ ÷ ΔP) × (P1 + P2) ÷ (Q1 + Q2)", given: [`At €${f2(P1)}: ${f2(Q1)} sold`, `At €${f2(P2)}: ${f2(Q2)} sold`].concat(tag ? [tag] : []), steps: [
        { t: "Change in quantity (ΔQ)", d: `Quantity at the higher price minus quantity at the lower price: ${f2(Q2)} − ${f2(Q1)}`, ans: dQ, show: dQ, hint: "It should come out negative: quantity fell." },
        { t: "Change in price (ΔP)", d: `${P2} − ${P1}`, ans: dP, show: dP, hint: "Higher price minus lower price." },
        { t: "Divide: ΔQ ÷ ΔP", d: `${dQ} ÷ ${dP} (2 decimal places)`, ans: sl, show: sl, tol: 0.011, hint: "Keep the minus sign." },
        { t: "Add the prices", d: `P1 + P2 = ${P1} + ${P2}`, ans: sp, show: sp, hint: "Just add the two prices." },
        { t: "Add the quantities", d: `Q1 + Q2 = ${f2(Q1)} + ${f2(Q2)}`, ans: sq, show: sq, hint: "Just add the two quantities." },
        { t: "Put it together", d: `(${dQ} ÷ ${dP}) × ${sp} ÷ ${f2(sq)} (2 decimal places)`, f: `PED = ${dQ}/${dP} × ${sp}/${f2(sq)}`, ans: ped, show: ped, tol: 0.011, hint: "Do it in one go on the calculator." },
        { t: "Does it follow the law of demand?", d: `PED = ${ped}. Look at the sign.`, choices: ["Yes, it's negative", "No, it's positive"], ans: "Yes, it's negative", done: "Yes: negative, so price and quantity move in opposite directions.", hint: "Price went up and quantity went down. That's the law of demand." },
        { t: "Elastic or inelastic?", d: `Ignore the sign. Is ${Math.abs(ped)} more or less than 1?`, choices: ["Elastic", "Inelastic", "Unit elastic"], ans: el, done: `${el}: ${el === "Inelastic" ? "raising the price raises total revenue." : el === "Elastic" ? "raising the price cuts total revenue." : "revenue stays the same."}`, hint: "Less than 1 = inelastic. More than 1 = elastic." }] }; };
    return { examples: [{ name: "2025/26 paper", build: mk(40, 55, 50, 50) }, { name: "2024/25 paper", build: mk(150, 60, 200, 50) }, { name: "2023/24 rugby", build: mk(60, 55000, 80, 54000) }],
      gen: () => { const P1 = R(2, 20) * 10, P2 = P1 + R(1, 5) * 10, Q1 = R(20, 120) * 5, Q2 = Q1 - R(1, Math.min(20, Q1 / 5 - 1)) * 5; return mk(P1, Q1, P2, Q2)(); } }; },
  ctab: () => { const mk = (mc, label) => () => { const tc = [0]; mc.forEach(m => tc.push(tc[tc.length - 1] + m)); const ac = tc.slice(1).map((t, i) => r2(t / (i + 1)));
      return { formula: "MC = TC this row − TC row above · AC = TC ÷ output", note: "On the paper, MC sits between the rows: write it between the two outputs it links.", custom: el => {
        el.innerHTML = `<div class="scroll"><table class="tbl"><tr><th>Output</th>${[0, 1, 2, 3, 4, 5].map(q => `<th>${q}</th>`).join("")}</tr><tr><th>TC</th>${tc.map(t => `<td>${t}</td>`).join("")}</tr><tr><th>MC</th><td>–</td>${mc.map((_, i) => `<td><input data-k="m${i}" inputmode="decimal" aria-label="MC at output ${i + 1}"></td>`).join("")}</tr><tr><th>AC</th><td>–</td>${ac.map((_, i) => `<td><input data-k="a${i}" inputmode="decimal" aria-label="AC at output ${i + 1}"></td>`).join("")}</tr></table></div>
          <div class="ctl"><button class="btn" id="ck">Check my table</button><button class="btn plain" id="sh">Show answers</button><span class="say" id="say"></span></div>`;
        const ins = [...el.querySelectorAll("input")], want = k => k[0] === "m" ? mc[+k[1]] : ac[+k[1]];
        el.querySelector("#ck").onclick = () => { let ok = 0; ins.forEach(i => { const v = num(i.value), g = !isNaN(v) && Math.abs(v - want(i.dataset.k)) < 0.011; i.className = g ? "right" : "wrong"; ok += g; }); const s = el.querySelector("#say"); s.className = "say " + (ok === 10 ? "good" : "bad"); s.textContent = ok === 10 ? "All 10 right!" : `${ok} / 10 right. Red ones: check the jump (MC) or the share (AC).`; };
        el.querySelector("#sh").onclick = () => ins.forEach(i => { i.value = f2(want(i.dataset.k)); i.className = "right"; });
      } }; };
    return { examples: [{ name: "2025/26 paper", build: mk([25, 20, 15, 20, 25]) }, { name: "2024/25 paper", build: mk([50, 40, 30, 40, 50]) }],
      gen: () => mk([[30, 24, 20, 24, 32], [40, 30, 25, 30, 45], [60, 45, 35, 40, 55], [20, 16, 14, 18, 26]][R(0, 3)].map(x => x * R(1, 3)))() }; },
  pcd: () => ({ examples: [{ name: "2024/25 paper", build: () => ({ side: i => `<div class="box">${pcq(Math.min(i + 1, 4))}<p class="pnote" style="text-align:center">Redrawn from the 2024/25 paper</p></div>`, steps: [
    { t: "Find the output", d: "In perfect competition P = MR. Go across from €8 until you hit MC. What quantity is that?", ans: 70, show: 70, tol: 0.5, hint: "Follow the purple line across to the red MC curve, then look straight down." },
    { t: "Read average cost", d: "Go up from 70 units to the blue AC curve. What's AC there?", ans: 6, show: 6, tol: 0.1, hint: "Read across from where 70 meets AC to the € axis." },
    { t: "Profit per unit", d: "Price − AC = 8 − 6", ans: 2, show: 2, hint: "Subtract average cost from price." },
    { t: "Supernormal profit", d: "Profit per unit × quantity = 2 × 70", ans: 140, show: 140, hint: "Multiply by 70 units." }] }) }] }),
  /* ----- Cost ----- */
  fifo: () => { const mk = (q1, p1, q2, p2, s1, q3, p3, s2) => () => { const v1 = q1 * p1, v2 = q2 * p2, v3 = q3 * p3, close = q1 + q2 + q3 - s1 - s2;
      let need = close, fifo = 0; for (const [q, p] of [[q3, p3], [q2, p2], [q1, p1]]) { const t = Math.min(need, q); fifo += t * p; need -= t; }
      const a1 = r2((v1 + v2) / (q1 + q2)), left = q1 + q2 - s1, vleft = r2(left * (v1 + v2) / (q1 + q2)), a2 = r2((vleft + v3) / (left + q3)), wa = r2(close * (vleft + v3) / (left + q3));
      return { given: [`Buy ${q1} for ${eu(v1)}`, `Buy ${q2} for ${eu(v2)}`, `Sell ${s1}`, `Buy ${q3} for ${eu(v3)}`, `Sell ${s2}`], note: "The paper gives total cost for each purchase and the selling price for each sale. Sales never go into the stores card at selling price: they go out at cost.", steps: [
        { t: "Price per unit", d: `The paper gives totals, so divide first. Purchase 2: ${eu(v2)} ÷ ${q2}`, ans: p2, show: p2, hint: "Total cost ÷ quantity." },
        { t: "Closing units", d: `Total bought − total sold = ${q1 + q2 + q3} − ${s1 + s2}`, ans: close, show: close, hint: "Add every purchase, take away every sale." },
        { t: "FIFO closing value", d: `FIFO issues the OLDEST first, so the ${close} left are the NEWEST. Value them from the latest purchase backwards.`, ans: fifo, show: fifo, hint: `Start with the last purchase (${q3} @ €${p3}). If you need more, take from the one before.` },
        { t: "WA: average after purchase 2", d: `(${eu(v1)} + ${eu(v2)}) ÷ (${q1} + ${q2}) units (2 d.p.)`, ans: a1, show: a1, tol: 0.011, hint: "Total value ÷ total units, every time stock comes IN." },
        { t: "WA: value left after the first sale", d: `${left} units left × €${f2(a1)}`, ans: vleft, show: vleft, tol: 2, hint: "Units remaining × the average price." },
        { t: "WA: new average after purchase 3", d: `(${eu(vleft)} + ${eu(v3)}) ÷ (${left} + ${q3}) (2 d.p.)`, ans: a2, show: a2, tol: 0.011, hint: "Value left plus the new purchase, over units left plus the new units." },
        { t: "WA closing value", d: `${close} units × €${f2(a2)}`, ans: wa, show: wa, tol: Math.max(2, close * 0.006), hint: "Closing units × the latest average." },
        { t: "Prices are rising. Which closing stock is higher?", d: `FIFO ${eu(fifo)} vs WA ${eu(wa)}`, choices: ["FIFO", "Weighted average"], ans: fifo >= wa ? "FIFO" : "Weighted average", done: "FIFO: the stock left is valued at the newest (dearest) prices, so FIFO gives the higher profit too.", hint: "Look at the two numbers." }] }; };
    return { examples: [{ name: "Warm-up", build: mk(100, 10, 200, 12, 150, 100, 15, 120) }, { name: "Petey Moran style", build: mk(1400, 10, 1700, 11, 1200, 1400, 12, 900) }],
      gen: () => { const p1 = R(8, 20), q1 = R(2, 8) * 100, q2 = R(2, 8) * 100, s1 = R(1, (q1 + q2) / 100 - 1) * 100, q3 = R(2, 6) * 100, s2 = R(1, (q1 + q2 - s1 + q3) / 100 - 1) * 100; return mk(q1, p1, q2, p1 + R(1, 3), s1, q3, p1 + R(4, 6), s2)(); } }; },
  np: () => { const mk = (sales, purch, close, exp, cap, label) => () => { const cos = r2(purch - close), gp = r2(sales - cos), np = r2(gp - exp);
      return { formula: "Sales − (Purchases − Closing inventory) = Gross profit − Expenses = Net profit", given: [`Sales ${eu(sales)}`, `Purchases ${eu(purch)}`, `Closing (${label}) ${eu(close)}`, `Expenses ${eu(exp)}`, `Invested ${eu(cap)}`], steps: [
        { t: "Cost of sales", d: `Purchases − closing inventory = ${eu(purch)} − ${eu(close)} (no opening stock)`, ans: cos, show: cos, hint: "Take the closing stock away from purchases." },
        { t: "Gross profit", d: `Sales − cost of sales = ${eu(sales)} − ${eu(cos)}`, ans: gp, show: gp, hint: "Sales minus cost of sales." },
        { t: "What about the money invested?", d: `${eu(cap)} was invested at the start.`, choices: ["Leave it out: it's capital", "Subtract it as an expense"], ans: "Leave it out: it's capital", done: "Leave it out. Capital isn't an expense.", hint: "Money the owner puts in is capital, not a cost of the business." },
        { t: "Net profit", d: `Gross profit − other expenses = ${eu(gp)} − ${eu(exp)}`, ans: np, show: np, hint: "Subtract the other expenses." }] }; };
    return { examples: [{ name: "Petey Moran: FIFO", build: mk(104000, 72900, 14300, 25000, 40000, "FIFO") }, { name: "Petey Moran: WA", build: mk(104000, 72900, 13381.95, 25000, 40000, "WA") }, { name: "Kate Jackson: FIFO", build: mk(260400, 186150, 23850, 21300, 40000, "FIFO") }] }; },
  levels: () => { const mk = (D, price, co, pc, lo, hi, mn, nm, mx, unit) => () => { const ch = r2(price * pc / 100), eoq = Math.round(Math.sqrt(2 * co * D / ch)), rol = mx * hi, nl = (lo + hi) / 2, min = rol - nm * nl, max = rol - mn * lo + eoq, avg = min + eoq / 2;
      return { formula: "ROL = max × max · Min = ROL − normal × normal · Max = ROL − min × min + ROQ · Avg = Min + ½ ROQ", given: [`Demand ${f2(D)} a year`, `Price €${f2(price)}`, `Order cost €${co}`, `Holding ${pc}% of cost`, `Lead time ${lo}–${hi} ${unit}s`, `Usage ${f2(mn)} / ${f2(nm)} / ${f2(mx)} per ${unit}`], steps: [
        { t: "Re-order level", d: `Max usage × max lead time = ${f2(mx)} × ${hi}`, ans: rol, show: rol, hint: "Worst case: the most you use for the longest wait." },
        { t: "Normal lead time", d: `(${lo} + ${hi}) ÷ 2`, ans: nl, show: nl, hint: "Halfway between the shortest and longest." },
        { t: "Minimum level (safety stock)", d: `ROL − (normal usage × normal lead time) = ${f2(rol)} − ${f2(nm)} × ${nl}`, ans: min, show: min, hint: "Normal × normal, taken off the ROL." },
        { t: "Holding cost per unit (Ch)", d: `${pc}% × €${f2(price)}`, ans: ch, show: ch, hint: "Holding cost is a % of the price here." },
        { t: "EOQ", d: `√(2 × Co × D ÷ Ch) = √(2 × ${co} × ${f2(D)} ÷ ${ch})`, f: "EOQ = √(2CoD ÷ Ch)", ans: eoq, show: eoq, tol: 1, hint: "Do the inside first, then the square root." },
        { t: "Maximum level", d: `ROL − (min usage × min lead time) + ROQ = ${f2(rol)} − ${f2(mn)} × ${lo} + ${f2(eoq)}`, ans: max, show: max, tol: 1, hint: "Min × min, then ADD the re-order quantity (the EOQ here)." },
        { t: "Average inventory", d: `Minimum + ½ × ROQ = ${f2(min)} + ½ × ${f2(eoq)}`, ans: avg, show: avg, tol: 1, hint: "Half the order quantity on top of the minimum." }] }; };
    return { examples: [{ name: "Trestegh 2024/25", build: mk(40000, 5, 200, 5, 3, 5, 1000, 1500, 2000, "week") }],
      gen: () => { let e, price, pc, co, D; for (;;) { e = R(2, 40) * 500; price = [2, 4, 5, 8, 10, 20][R(0, 5)]; pc = [5, 10, 20, 25][R(0, 3)]; co = [50, 100, 150, 200, 250, 400][R(0, 5)]; D = e * e * price * pc / 100 / (2 * co); if (Number.isInteger(D) && D >= 5000 && D <= 400000) break; }
        const nm = R(3, 30) * 50, lo = R(2, 5); return mk(D, price, co, pc, lo, lo + 2 * R(1, 2), nm - R(1, 4) * 50, nm, nm + R(1, 4) * 50, ["day", "week"][R(0, 1)])(); } }; },
  sp: () => { const mk = (dm, dl, de, poh, adm, admOf, sd, pr, label) => () => { const prime = dm + dl + de, ph = r2(prime * poh / 100), prod = r2(prime + ph), ad = r2((admOf === "prime" ? prime : prod) * adm / 100), sdo = sd ? r2(ad * sd / 100) : 0, unit = r2(prod + ad + sdo), profit = r2(unit * pr / 100), sp = r2(unit + profit);
      const steps = [
        { t: "Prime cost", d: `Direct materials + direct labour + direct expenses = ${f2(dm)} + ${f2(dl)} + ${f2(de)}`, ans: prime, show: prime, hint: "Add the three DIRECT costs." },
        { t: "Production overhead", d: `${poh}% × prime cost ${f2(prime)}`, ans: ph, show: ph, hint: "It's a % of PRIME cost." },
        { t: "Production cost", d: `Prime cost + production overhead`, ans: prod, show: prod, hint: "Add the overhead to prime cost." },
        { t: "Admin overhead", d: `${adm}% × ${admOf} cost`, ans: ad, show: ad, hint: `Read it carefully: it's a % of ${admOf} cost.` }];
      if (sd) steps.push({ t: "Selling and distribution overhead", d: `${sd}% × admin overhead ${f2(ad)}`, ans: sdo, show: sdo, hint: "A % of the ADMIN overhead, not of cost." });
      steps.push({ t: "Total (unit) cost", d: `Production cost + admin${sd ? " + S&D" : ""}`, ans: unit, show: unit, hint: "Add the overheads onto production cost." },
        { t: "Profit", d: `${pr}% × unit cost`, ans: profit, show: profit, hint: "Mark-up is a % of COST." },
        { t: "Selling price", d: "Unit cost + profit", ans: sp, show: sp, hint: "Add the profit to unit cost." });
      return { formula: "Prime → + production OH → Production cost → + admin + S&D → Unit cost → + profit → Selling price", given: [label], steps }; };
    return { examples: [{ name: "Kirest 2024/25", build: mk(130, 95, 20, 10, 20, "production", 150, 25, "DM 4×16 + 3×22 · DL 2×25 + 3×15 · DE 20") }, { name: "Unereg 2025/26", build: () => { const e = mk(170, 134, 20, 0, 10, "prime", 0, 30, "DM 170 · DL 4×16 + 5×14 · DE 20 · production OH from the OAR")(); e.steps.splice(1, 2, { t: "Production overhead from the OAR", d: "2 mh × €128.73 + 1 mh × €78.18", ans: 335.64, show: 335.64, hint: "Job hours in each department × that department's OAR." }, { t: "Production cost", d: "Prime cost 324 + 335.64", ans: 659.64, show: 659.64, hint: "Add the absorbed overhead." }); e.steps[3] = { t: "Admin overhead", d: "10% × PRIME cost 324", ans: 32.4, show: 32.4, hint: "Prime cost, not production cost!" }; e.steps[4] = { t: "Unit cost", d: "659.64 + 32.40", ans: 692.04, show: 692.04, hint: "Add admin to production cost." }; e.steps[5] = { t: "Profit", d: "30% × 692.04", ans: 207.61, show: 207.61, hint: "30% of unit cost." }; e.steps[6] = { t: "Selling price", d: "692.04 + 207.61", ans: 899.65, show: 899.65, hint: "Add them." }; return e; } }],
      gen: () => { const dm = R(2, 5) * R(5, 25), dl = R(1, 4) * R(10, 25) + R(1, 3) * R(12, 30), sd = [0, 0, 50, 100, 150][R(0, 4)]; return mk(dm, dl, R(1, 6) * 5, [10, 15, 20, 25][R(0, 3)], [10, 12, 15, 20][R(0, 3)], ["prime", "production"][R(0, 1)], sd, [20, 25, 30, 40][R(0, 3)], `DM ${dm} · DL ${dl}`)(); } }; },
  ohtab: () => ({ examples: [
    { name: "Festive 2026/27", build: () => ({ given: ["3 departments: Receiving, Making, Packing", "Absorb on labour hours"], steps: [
      { t: "A ratio line", d: "Indirect materials €50,000 in the ratio 30:50:20. Receiving's share?", ans: 15000, show: 15000, hint: "30% of 50,000." },
      { t: "Apportion on volume", d: "Light & heat €40,000 by volume (total 20,000). Making has 9,000.", f: "Cost ÷ total basis × dept's share", ans: 18000, show: 18000, hint: "40,000 ÷ 20,000 × 9,000." },
      { t: "Apportion on machine hours", d: "Machine maintenance €80,000 (25,000 machine hours). Receiving has 3,000.", ans: 9600, show: 9600, hint: "80,000 ÷ 25,000 × 3,000." },
      { t: "TCCO for Making", d: "Add Making's column: 25,000 + 9,000 + 18,000 + 12,000 + 64,000 + 23,000 + 16,000", ans: 167000, show: 167000, hint: "Just add the column." },
      { t: "Reapportion?", d: "The job spends hours in all three departments.", choices: ["No: they're all production departments", "Yes, on machine hours"], ans: "No: they're all production departments", done: "No service departments, so no reapportioning.", hint: "Test: does the job spend hours there? If yes, it keeps its own overhead." },
      { t: "OAR for Making", d: "TCCO ÷ the DEPARTMENT's labour hours: 167,000 ÷ 1,670", ans: 100, show: 100, hint: "Divide by Making's total hours, not the job's." },
      { t: "Overhead absorbed by the job", d: "Job hours × OAR: 10 × 200 + 20 × 100 + 5 × 50", ans: 4250, show: 4250, hint: "Each department's job hours × its own OAR, then add." },
      { t: "Total cost", d: "Prime cost 35,550 + overhead 4,250", ans: 39800, show: 39800, hint: "Add them." },
      { t: "Profit margin %", d: "(48,000 − 39,800) ÷ 48,000 × 100 (2 d.p.)", ans: 17.08, show: 17.08, tol: 0.011, hint: "Margin is profit ÷ SELLING PRICE." }] }) },
    { name: "Unereg 2025/26 (service depts)", build: () => ({ given: ["2 production + 2 service departments", "Reapportion on machine hours 2,000 : 3,000"], steps: [
      { t: "Apportion on book value of buildings", d: "Dep. of buildings €84,000. Total book value 1,176,000; Prod 1 has 630,000.", ans: 45000, show: 45000, hint: "84,000 ÷ 1,176,000 × 630,000." },
      { t: "Heating on volume", d: "Heating €54,000 (volume 27,000). Prod 2 has 11,250.", ans: 22500, show: 22500, hint: "54,000 ÷ 27,000 × 11,250." },
      { t: "Reapportion Service 1", d: "Service 1 TCCO €66,600. Prod 1 has 2,000 of the 5,000 machine hours.", ans: 26640, show: 26640, hint: "66,600 × 2,000 ÷ 5,000 (40%)." },
      { t: "OAR Prod 1", d: "Adjusted TCCO 257,460 ÷ 2,000 machine hours", ans: 128.73, show: 128.73, hint: "Department total ÷ department hours." },
      { t: "Job 381 overhead", d: "2 mh × 128.73 + 1 mh × 78.18", ans: 335.64, show: 335.64, hint: "Job hours × each OAR." }] }) }] }),
  pay: () => ({ examples: [
    { name: "Juerter: time rate", build: () => ({ given: ["40-hr week", "€16 an hour", "Overtime premium 50%", "Gerald worked 44 hours"], steps: [
      { t: "Basic pay for all hours", d: "44 × €16", ans: 704, show: 704, hint: "ALL hours at the basic rate first." },
      { t: "Overtime hours", d: "44 − 40", ans: 4, show: 4, hint: "Hours over the basic week." },
      { t: "Premium", d: "4 hours × (50% × €16)", ans: 32, show: 32, hint: "The premium is just the extra half: €8 an hour." },
      { t: "Gross pay", d: "704 + 32", ans: 736, show: 736, hint: "Basic plus premium." }] }) },
    { name: "Juerter: differential piecework", build: () => ({ side: () => `<div class="box">${FIG.pwbands()}</div>`, given: ["Up to 200: €3 each", "200–250: €4 each over 200", "Over 250: €5 each over 250", "Martin made 260"], steps: [
      { t: "First band", d: "200 × €3", ans: 600, show: 600, hint: "Every worker gets the first 200 at €3." },
      { t: "Second band", d: "Units 201–250: 50 × €4", ans: 200, show: 200, hint: "Only the units inside this band." },
      { t: "Third band", d: "Units 251–260: 10 × €5", ans: 50, show: 50, hint: "The 10 units over 250." },
      { t: "Total pay", d: "600 + 200 + 50", ans: 850, show: 850, hint: "Add the bands." }] }) },
    { name: "Shafal: 4 bands", build: () => ({ given: ["To 200: €1", "200–400: €1.50", "400–600: €2", "Over 600: €2.50", "Cathal made 650"], steps: [
      { t: "Band 1", d: "200 × €1", ans: 200, show: 200, hint: "First 200 units." },
      { t: "Band 2", d: "200 × €1.50", ans: 300, show: 300, hint: "Units 201–400." },
      { t: "Band 3", d: "200 × €2", ans: 400, show: 400, hint: "Units 401–600." },
      { t: "Band 4", d: "50 × €2.50", ans: 125, show: 125, hint: "The 50 over 600." },
      { t: "Total", d: "200 + 300 + 400 + 125", ans: 1025, show: 1025, hint: "Add the four bands." }] }) }],
    gen: () => { const u = R(120, 290); const b1 = Math.min(u, 200) * 3, b2 = Math.max(0, Math.min(u, 250) - 200) * 4, b3 = Math.max(0, u - 250) * 5;
      return { side: () => `<div class="box">${FIG.pwbands()}</div>`, given: ["Up to 200: €3", "200–250: €4 over 200", "Over 250: €5 over 250", `Made ${u} units`], steps: [
        { t: "First band", d: `Units up to 200 (${Math.min(u, 200)}) × €3`, ans: b1, show: b1, hint: "Only the first 200 at most." },
        { t: "Second band", d: "Units from 201 to 250 × €4", ans: b2, show: b2, hint: "Could be zero if they made 200 or fewer." },
        { t: "Third band", d: "Units over 250 × €5", ans: b3, show: b3, hint: "Could be zero." },
        { t: "Total", d: "Add the bands", ans: b1 + b2 + b3, show: b1 + b2 + b3, hint: "Add them up." }] }; } }),
  clock: () => ({ examples: [{ name: "Sean 2024/25", build: () => ({ side: i => i >= 6 ? `<div class="box">${FIG.wages()}</div>` : `<div class="box"><b class="fr">Clock card</b><div class="given" style="margin-top:8px">${["Mon 9–6", "Tue 9–6", "Wed 9–9", "Thu 9–8", "Fri 9–6", "Sat 8–1", "Sun 9–1"].map(x => `<span>${x}</span>`).join("")}</div><p class="pnote">1-hr unpaid lunch Mon–Fri. T½ Mon–Sat, double on Sunday. €15/hr. 10 units/hr expected.</p></div>`, steps: [
    { t: "Monday's paid hours", d: "9am to 6pm, minus the 1-hour lunch", ans: 8, show: 8, hint: "9 hours on the clock, 1 unpaid." },
    { t: "Wednesday's paid hours", d: "9am to 9pm, minus lunch", ans: 11, show: 11, hint: "12 hours minus 1." },
    { t: "Total hours for the week", d: "Mon 8 + Tue 8 + Wed 11 + Thu 10 + Fri 8 + Sat 5 + Sun 4", ans: 54, show: 54, hint: "Add every day." },
    { t: "Hours at time and a half", d: "Overtime Mon–Sat: Wed 3 + Thu 2 + Sat 5", ans: 10, show: 10, hint: "Hours after 6pm plus all of Saturday." },
    { t: "Basic earnings", d: "ALL 54 hours × €15", ans: 810, show: 810, hint: "Every hour at the basic rate first." },
    { t: "Overtime premium", d: "10 × €7.50 + 4 Sunday hours × €15", ans: 135, show: 135, hint: "Only the EXTRA part: half rate for T½, full rate extra for Sunday." },
    { t: "Bonus check", d: "Expected 54 × 10 = 540 units. He made 554. Bonus = 10% × basic earnings", ans: 81, show: 81, hint: "He beat the target, so 10% of 810." },
    { t: "Gross earnings", d: "810 + 135 + 81", ans: 1026, show: 1026, hint: "Basic + premium + bonus." },
    { t: "Where does the premium go?", d: "Overtime is a general requirement of the job.", choices: ["Production overhead", "Charged to each job"], ans: "Production overhead", done: "Production overhead. Jobs get charged at the basic €15 only.", hint: "General overtime isn't caused by any one job." }] }) }] }),
  turn: () => { const mk = (open, close, repl, left) => () => { const avg = (open + close) / 2, t = r2(repl / avg * 100);
      return { formula: "Labour turnover % = employees replaced ÷ average workforce × 100", given: [`Start ${open}`, `End ${close}`, `${left} left`, `${repl} replaced`], steps: [
        { t: "Average workforce", d: `(${open} + ${close}) ÷ 2`, ans: avg, show: avg, hint: "Start plus end, halved." },
        { t: "Labour turnover", d: `${repl} ÷ ${avg} × 100 (2 d.p.)`, ans: t, show: t, hint: "Use the number REPLACED, not the number who left." }] }; };
    return { examples: [{ name: "Shafal 2025/26", build: mk(400, 392, 92, 100) }], gen: () => { const o = R(40, 400), c = o + R(-20, 20), l = R(5, 60); return mk(o, c, l - R(0, 5), l)(); } }; },
  otdi: () => ({ examples: [{ name: "Shafal 2025/26", build: () => ({ steps: [
    { t: "The customer asked for a rush", d: "Overtime was worked at the customer's special request.", choices: ["Direct: charge that job", "Indirect: production overhead"], ans: "Direct: charge that job", done: "Direct, charged to that customer's job: the job caused it.", hint: "Who caused it? One specific customer's job." },
    { t: "The department was inefficient", d: "Overtime because of poor organisation in the department.", choices: ["Direct: charge that job", "Indirect: production overhead"], ans: "Indirect: production overhead", done: "Indirect: production overhead (and a cost of inefficiency to investigate).", hint: "It's not the job's fault." },
    { t: "Another department caused a delay", d: "Overtime because the job arrived late from another department.", choices: ["Direct: charge that job", "Indirect: production overhead"], ans: "Indirect: production overhead", done: "Indirect: overhead, ideally charged to the department that caused the delay.", hint: "The job didn't cause it." },
    { t: "General company policy", d: "Overtime is worked as normal policy, beyond shift hours.", choices: ["Direct: charge that job", "Indirect: production overhead"], ans: "Indirect: production overhead", done: "Indirect: spread across all production through overhead.", hint: "It applies to all work, not one job." }] }) }] })
};

/* ================= learn renderer ================= */
function learnHTML(p) {
  const L = p.learn || {}; let h = "";
  if (L.text) h += `<div class="box pop"><p class="defn" id="defn">${L.text}</p>${L.formula ? `<div class="pform" style="margin-top:14px">${L.formula}</div>` : ""}
    ${L.cmp ? `<div class="two" style="margin-top:14px">${L.cmp.map(([t, c, d]) => `<div class="pt3" style="border-color:var(--${c})"><h3 style="color:var(--${c}3)">${t}</h3><p>${d}</p></div>`).join("")}</div>` : ""}
    ${L.extra || (L.fig && !L.list) ? `<div class="${L.fig && !L.list ? "two" : ""}" style="margin-top:14px">${L.extra ? `<ul class="bullets">${L.extra.map(x => `<li>${x}</li>`).join("")}</ul>` : "<div></div>"}${L.fig && !L.list ? fig(L.fig, L.figcap) : ""}</div>` : ""}
    <div class="ctl"><button class="btn plain small" id="cover">Cover it and say it back</button></div></div>`;
  if (L.table) h += `<div class="box" style="margin-top:14px"><div class="scroll"><table class="tbl ltbl">${L.table.map((r, i) => `<tr>${r.map((c, j) => i === 0 ? `<th style="text-align:left">${c}</th>` : `<td class="cell" data-l="${esc(String(L.table[0][j]).replace(/<[^>]+>/g, ""))}" ${j === 0 ? 'style="background:none;font-weight:800"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</table></div></div>`;
  if (L.stepper) h += `<div class="stepper"><div class="box stickyfig"><div id="sfig"></div><div class="ctl"><button class="btn plain small" id="sb">Back</button><button class="btn" id="sn">Next step</button><div class="dots" id="sd"></div></div></div><div class="steps" id="sl"></div></div>`;
  if (L.list) h += `<div class="stepper"><div class="steps">${L.list.map(([t, d], i) => `<div class="st"><span class="sn">${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join("")}</div>${L.fig ? `<div class="box stickyfig">${fig(L.fig, L.figcap)}</div>` : ""}</div>`;
  if (L.plan) h += `<div class="box" style="margin:${L.text || L.list ? "16px" : "0"} 0 16px"><div class="colh">How to build the answer</div><div class="steps">${L.plan.map((t, i) => `<div class="st" style="padding:10px"><span class="sn">${i + 1}</span><div style="align-self:center;font-weight:700">${t}</div></div>`).join("")}</div></div>`;
  if (L.fig && !L.text && !L.list) h += `<div class="box" style="margin-bottom:16px">${fig(L.fig, L.figcap)}</div>`;
  if (L.figs) h += `<div class="two" style="margin-bottom:16px">${L.figs.map(([f, c]) => `<div class="box">${fig(f, c)}</div>`).join("")}</div>`;
  if (L.letters) h += `<div class="pgrid">${L.letters.map(([b, t, d, x]) => `<div class="pt3"><div class="big">${b}</div><h3>${t}</h3><p>${d}</p>${x ? `<div class="ex"><b>Example:</b> ${x}</div>` : ""}</div>`).join("")}</div>`;
  if (L.cols) h += `<div class="two">${L.cols.map(([t, c, items]) => `<div><div class="colh"><span class="tag" style="background:var(--${c}btn);color:${ink(c)}">${t}</span></div><div class="steps">${items.map(([n, d, x]) => `<div class="pt3" style="border-left:6px solid var(--${c})"><h3>${n}</h3><p>${d}</p>${x ? `<div class="ex">${x}</div>` : ""}</div>`).join("")}</div></div>`).join("")}</div>`;
  if (L.calc) h += `<div id="calc"></div>`;
  if (L.hook) h += `<div class="hook">${L.hook}</div>`;
  return h;
}
function wireLearn(v, p) {
  const L = p.learn || {};
  const cv = v.querySelector("#cover"); if (cv) { const d = v.querySelector("#defn"); cv.onclick = () => { d.classList.toggle("blurred"); cv.textContent = d.classList.contains("blurred") ? "Tap the blur to check" : "Cover it and say it back"; }; d.onclick = () => { if (d.classList.contains("blurred")) { d.classList.remove("blurred"); cv.textContent = "Cover it and say it back"; } }; }
  if (L.stepper) { const S = STEPPERS[L.stepper]; let i = 0;
    const draw = () => { v.querySelector("#sfig").innerHTML = `<figure class="fig pop">${svg(S[i][2](), "Diagram, step " + (i + 1))}</figure>`;
      v.querySelector("#sl").innerHTML = S.map(([t, d], j) => `<div class="st ${j === i ? "now" : j < i ? "done" : "later"}"><span class="sn">${j < i ? "✓" : j + 1}</span><div><h3>${t}</h3>${j <= i ? `<p>${d}</p>` : ""}</div></div>`).join("");
      v.querySelector("#sd").innerHTML = S.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join(""); v.querySelector("#sn").textContent = i === S.length - 1 ? "Start again" : "Next step"; };
    v.querySelector("#sn").onclick = () => { i = i === S.length - 1 ? 0 : i + 1; draw(); }; v.querySelector("#sb").onclick = () => { i = Math.max(0, i - 1); draw(); }; draw(); }
  if (L.calc && CALC[L.calc]) calcShell(v.querySelector("#calc"), CALC[L.calc]());
}

/* ================= state ================= */
const load = slug => { try { return Object.assign({ parts: {}, papers: [] }, JSON.parse(localStorage.getItem("pp." + slug) || "{}")); } catch (e) { return { parts: {}, papers: [] }; } };
const save = (slug, S) => { try { localStorage.setItem("pp." + slug, JSON.stringify(S)); } catch (e) {} };

/* ================= views ================= */
async function render(o) {
  const { mod, sub, banner, page, onCleanup } = o; stopT(); onCleanup(stopT);
  const D = await getData(mod.slug);
  const base = `${mod.slug}--papers`;
  if (!D) { page(banner({ title: "Past papers", crumbs: [["Library", "home"], [mod.name, mod.slug]] }), `<div class="emptystate"><h3>Couldn't load the past papers</h3><p class="muted">Check your connection and try again.</p></div>`); return; }
  const S = load(mod.slug), yrsOf = p => D.papers.filter(x => p.y[x.id]), bestOf = id => { const a = S.parts[id]; return a && a.length ? Math.max(...a.map(r => r.s / r.m)) : null; };
  const AREA = Object.fromEntries(D.areas.map(a => [a.id, a])), PART = Object.fromEntries(D.parts.map(p => [p.id, p]));
  // "current" papers are this module code's; "old" ones are the previous programme (shown under More practice)
  const CUR = D.papers.filter(x => !x.old), OLDP = D.papers.filter(x => x.old), curYrs = p => CUR.filter(x => p.y[x.id]);
  const latest = CUR[CUR.length - 1];
  const repPct = (() => { let all = 0, rep = 0; D.parts.forEach(p => { const v = p.y[latest.id]; if (!v) return; all += v.m; if (curYrs(p).length >= Math.min(3, CUR.length) && CUR.length > 1) rep += v.m; }); return all ? Math.round(rep / all * 100) : 0; })();
  const [view, ...rest] = (sub || "").split("-"); const arg = rest.join("-");
  const nav = cur => `<nav class="ppnav">${[["", "All questions"], ["paper", "Sit a full paper"], ["scores", "My scores"]].map(([k, l]) => `<button data-go="${base}${k ? "--" + k : ""}" aria-current="${cur === k ? "page" : "false"}">${l}</button>`).join("")}<button class="rnd" data-rnd="${mod.slug}">Random question</button></nav>`;
  const head = (title, chipsExtra, slim) => slim ? banner({ title, crumbs: [["Library", "home"], [mod.name, mod.slug]] }) : banner({ title, crumbs: [["Library", "home"], [mod.name, mod.slug]], chips: `<span class="chip">${esc(D.format)}</span><span class="chip"><strong>${CUR.length}</strong> papers mapped${OLDP.length ? ` + ${OLDP.length} older` : ""}</span>${CUR.length > 1 ? `<span class="chip"><strong>${repPct}%</strong> of the ${esc(latest.label)} paper came up before</span>` : ""}${chipsExtra || ""}` });
  const wire = () => { o.app.querySelectorAll("[data-go]").forEach(b => b.onclick = e => { e.preventDefault(); location.hash = b.dataset.go; }); };
  const chipYear = (p, x) => `${x.label} · Q${p.y[x.id].q}(${p.y[x.id].l}) · ${p.y[x.id].m} marks`;
  const ptitle = x => x.title || `${x.sitting || "Winter"} ${x.label}`;
  const TIER = { hot: ["🔥", "Almost certain"], likely: ["👍", "Likely"], maybe: ["🤏", "Could come up"] };
  const WHY = Object.fromEntries((D.likely || []).map(x => [x.id, x.why]));

  if (view === "q" && PART[arg]) return partView(PART[arg]);
  if (view === "paper") return paperView(arg);
  if (view === "scores") return scoresView();
  return mapView();

  function mapView() {
    document.title = `Past papers · ${mod.name}`;
    const card = (p, a) => { const c = col(a.color), n = curYrs(p).length, b = bestOf(p.id), yrsShown = p.old ? OLDP : CUR;
      return `<button class="pc" data-go="${base}--q-${p.id}"><span class="kind" style="background:${c[1]};color:${c[2]}">${KIND[p.k][0]}</span><h3>${esc(p.n)}</h3><div class="yrs">${yrsShown.map(x => `<span class="yb ${p.y[x.id] ? "on" : ""}" ${p.y[x.id] ? `style="background:var(--${a.color}btn);color:${ink(a.color)}"` : ""}>${esc(x.short || x.label.slice(2))}${p.y[x.id] ? ` · ${p.y[x.id].m}m` : ""}</span>`).join("")}</div>
        <div class="pcfoot"><span class="${!p.old && n === CUR.length && n > 1 ? "hot" : ""}">${p.old ? "Older papers only" : n === CUR.length && n > 1 ? "Every paper" : n + " of " + CUR.length + " papers"}</span>${b == null ? "<span>Not tried</span>" : `<span class="star">${Math.round(b * 100)}%</span>`}</div></button>`; };
    const likelyHTML = CUR.length > 1 ? `<section class="lkx">
      <div class="lkx-hd"><h2>Likely to come up</h2><p>Every question type ranked by its chance of being on your paper${D.lecturer ? `, weighted towards what <b>${esc(D.lecturer)}</b> sets` : ""} and towards recent years. An estimate from past papers, not a promise.</p></div>
      <div class="lkx-ctl"><div class="lkx-seg" id="lkmode" role="radiogroup" aria-label="Based on">${[["lect", D.lecturer ? "My lecturer" : "Recent papers"], ["all", "All recent"], ["old", "+ Older papers"]].filter((x, i) => D.lecturer || i).map(([k, l]) => `<button role="radio" data-m="${k}">${l}</button>`).join("")}</div>
        <div class="lkx-sl"><div class="lkx-sll"><span>Minimum chance</span><b id="lkv">0%</b></div><input type="range" id="lkmin" min="0" max="90" step="5" value="0" aria-label="Minimum chance"><div class="lkx-ticks"><span>All</span><span>25%</span><span>50%</span><span>75%</span><span>90%</span></div></div></div>
      <div class="lkx-cols" aria-hidden="true"><span>#</span><span>Question</span><span>Chance</span><span>Worth</span><span>Marks</span><span></span></div>
      <div id="lklist"></div><p class="lkx-foot" id="lkmore"></p></section>` : "";
    const olds = D.parts.filter(p => p.old);
    const moreHTML = olds.length || OLDP.length ? `<details class="more"><summary><span>📚 More practice</span><small>${olds.length} extra question type${olds.length === 1 ? "" : "s"} from ${OLDP.length} older paper${OLDP.length === 1 ? "" : "s"} (${esc(OLDP.map(x => x.short || x.label).join(", "))}). Only once you've done the list above.</small></summary>
      <p class="muted" style="font-weight:600;margin:4px 0 14px">These come from the old version of this module${OLDP[0] && OLDP[0].code ? ` (${esc(OLDP[0].code)})` : ""}. Older years of the question types above are in each question's year tabs too.</p>
      <div class="cards">${olds.map(p => card(p, AREA[p.a])).join("")}</div></details>` : "";
    page(head(`${mod.name}: past papers`), `<div class="pp">${nav("")}${D.intro ? `<p class="muted" style="margin:-8px 0 22px;font-weight:600;max-width:70ch">${D.intro}</p>` : ""}
      ${likelyHTML}${likelyHTML ? `<div class="sec" style="margin-top:8px"><span class="secn">★</span><h2>Every question type, by topic</h2></div>` : ""}
      ${D.areas.map(a => { const ps = D.parts.filter(p => p.a === a.id && !p.old); if (!ps.length) return "";
        return `<section class="area"><div class="ahead"><span class="adot" style="background:var(--${a.color}btn);color:${ink(a.color)}">${esc(a.letter)}</span><div><h2>${esc(a.name)}</h2><span>${ps.length} question type${ps.length > 1 ? "s" : ""}</span></div></div><div class="cards">${ps.map(p => card(p, a)).join("")}</div></section>`; }).join("")}
      ${moreHTML}</div>`);
    wire(); if (CUR.length > 1) wireLikely();
  }

  // chance a question type comes up: share of past papers it was on, weighted by recency (newest counts most),
  // by examiner (your lecturer's papers count double), plus a bump if it's a regular that skipped the last paper
  // marks you actually sit on a paper: compulsory questions + the rest you choose (answer X of Y)
  function sat(P) { const t = Object.entries(P.qs).map(([n, q]) => [+n, q.total]), req = P.required || [], R = t.filter(([n]) => req.includes(n)), O = t.filter(([n]) => !req.includes(n));
    const avgO = O.length ? O.reduce((a, [, v]) => a + v, 0) / O.length : 0, k = Math.max(0, (P.answer || t.length) - R.length);
    return R.reduce((a, [, v]) => a + v, 0) + avgO * Math.min(k, O.length) || 100; }
  function chances(mode) {
    const lect = (D.lecturer || "").toLowerCase(), pool = mode === "old" ? D.papers : CUR, n = pool.length;
    const wt = pool.map((x, i) => { const rec = Math.pow(0.75, n - 1 - i), mine = !lect || (x.examiner || "").toLowerCase().includes(lect);
      return (x.old ? 0.35 : 1) * rec * (mode === "lect" ? (mine ? 1 : 0.25) : mine ? 1.3 : 1); });
    const tot = wt.reduce((a, b) => a + b, 0), last = CUR[CUR.length - 1];
    return D.parts.filter(p => !p.old).map(p => {
      let c = pool.reduce((a, x, i) => a + (p.y[x.id] ? wt[i] : 0), 0) / tot;
      const hits = CUR.filter(x => p.y[x.id]).length, due = !p.y[last.id] && hits >= Math.ceil(CUR.length / 2);
      if (due) c = Math.min(1, c + 0.12);
      const inPool = pool.filter(x => p.y[x.id]), mineIn = mode === "lect" && lect ? inPool.filter(x => (x.examiner || "").toLowerCase().includes(lect)) : [];
      const use = mineIn.length ? mineIn : inPool.length ? inPool : D.papers.filter(x => p.y[x.id]);
      const marks = use.map(x => p.y[x.id].m), avg = marks.reduce((a, b) => a + b, 0) / marks.length;
      const worth = use.reduce((a, x) => a + p.y[x.id].m / sat(x), 0) / use.length;
      return { p, c: Math.min(0.97, c), due, avg, hits, worth, lo: Math.min(...marks), hi: Math.max(...marks) };
    });
  }
  function wireLikely() {
    const v = o.app, key = "lk:" + mod.slug, st = (() => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } })();
    st.mode = st.mode || (D.lecturer ? "lect" : "all"); st.min = st.min ?? 0; st.hint = st.hint || {};
    const keep = () => { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {} };
    const slider = v.querySelector("#lkmin"); slider.value = st.min;
    const draw = () => {
      v.querySelectorAll("#lkmode [data-m]").forEach(b => b.setAttribute("aria-checked", b.dataset.m === st.mode));
      v.querySelector("#lkv").textContent = st.min ? st.min + "%+" : "Show all"; slider.style.setProperty("--v", (st.min / 90 * 100) + "%");
      const all = chances(st.mode).sort((a, b) => b.c - a.c || b.avg - a.avg), tierOf = x => x.c >= 0.75 ? "hot" : x.c >= 0.4 ? "likely" : "maybe";
      const shown = all.filter(x => st.hint[x.p.id] || x.c * 100 >= st.min);
      const groups = [["hint", "📣", "Your lecturer hinted", shown.filter(x => st.hint[x.p.id])], ...["hot", "likely", "maybe"].map(t => [t, TIER[t][0], TIER[t][1], shown.filter(x => !st.hint[x.p.id] && tierOf(x) === t)])];
      let rank = 0;
      const row = x => { const p = x.p, a = AREA[p.a], b = bestOf(p.id), pc = Math.round(x.c * 100), t = tierOf(x), h = !!st.hint[p.id]; rank++;
        return `<div class="lkx-r ${t}${h ? " hinted" : ""}"><span class="lkx-n">${rank}</span>
          <button class="lkx-q" data-go="${base}--q-${p.id}"><span class="lkx-tag" style="background:var(--${a.color}btn);color:${ink(a.color)}">${esc(a.name)}</span><b>${esc(p.n)}</b><span class="lkx-why">${esc(WHY[p.id] || `On ${x.hits} of ${CUR.length} recent papers, about ${Math.round(x.avg)} marks`)}${x.due ? ` <em>Skipped last year, so it's due back.</em>` : ""}</span></button>
          <span class="lkx-s lkx-ch" title="Chance it comes up"><b>${pc}%</b><i><u style="width:${pc}%"></u></i><small>chance</small></span>
          <span class="lkx-s lkx-wo" title="Share of the marks you sit on the paper"><b>${Math.round(x.worth * 100)}%</b><small>of your paper</small></span>
          <span class="lkx-s lkx-mk" title="Marks it's been worth"><b>${x.lo === x.hi ? x.lo : x.lo + "–" + x.hi}</b><small>marks</small></span>
          <span class="lkx-a">${b == null ? `<button class="lkx-go" data-go="${base}--q-${p.id}">Practise</button>` : `<button class="lkx-go done" data-go="${base}--q-${p.id}">Best ${Math.round(b * 100)}%</button>`}<button class="lkx-h" data-h="${p.id}" aria-pressed="${h}" aria-label="${h ? "Remove lecturer hint" : "Mark as hinted by your lecturer"}" title="${h ? "Remove lecturer hint" : "Lecturer hinted this is coming up"}">📣</button></span></div>`; };
      v.querySelector("#lklist").innerHTML = groups.filter(g => g[3].length).map(([k, ic, name, list]) => `<div class="lkx-g ${k}"><h3><span>${ic}</span>${name}<small>${list.length}</small></h3>${list.map(row).join("")}</div>`).join("") || `<p class="lkx-empty">Nothing that likely. Drag the slider down to see more.</p>`;
      const hidden = all.length - shown.length;
      v.querySelector("#lkmore").textContent = hidden ? `${hidden} less likely question type${hidden === 1 ? "" : "s"} hidden. Drag the slider down to see them.` : "Tap 📣 on anything your lecturer hints at and it moves to the top.";
      v.querySelectorAll("#lklist [data-go]").forEach(b => b.onclick = e => { e.preventDefault(); location.hash = b.dataset.go; });
      v.querySelectorAll("#lklist [data-h]").forEach(b => b.onclick = () => { const id = b.dataset.h; st.hint[id] ? delete st.hint[id] : (st.hint[id] = 1); keep(); draw(); });
    };
    v.querySelectorAll("#lkmode [data-m]").forEach(b => b.onclick = () => { st.mode = b.dataset.m; keep(); draw(); });
    slider.oninput = () => { st.min = +slider.value; keep(); draw(); };
    draw();
  }

  function partView(p) {
    const a = AREA[p.a], c = a.color; o.setAccent(c);
    const ys = yrsOf(p); let yr = ys[ys.length - 1].id;
    document.title = `${p.n} · ${mod.name}`;
    try { localStorage.setItem("ts.last", JSON.stringify({ slug: mod.slug, id: p.id, n: p.n, at: Date.now() })); } catch (e) {}
    page(head(p.n, "", true), `<div class="pp"><button class="ppback" data-go="${base}">← All questions</button>
      <div class="phead"><span class="kind" style="background:var(--card);color:var(--a3)">${KIND[p.k][0]} · ${KIND[p.k][1]}</span><div class="pmeta">${ys.map(x => `<span class="pchip">${esc(chipYear(p, x))}</span>`).join("")}${ys.length === D.papers.length && ys.length > 1 ? '<span class="pchip" style="background:var(--no3);color:var(--onc)">Every paper</span>' : ""}</div></div>
      <div class="sec"><span class="secn">1</span><h2>Learn it</h2></div>${learnHTML(p)}
      <div class="sec"><span class="secn">2</span><h2>Try it</h2></div>
      <div class="yrtabs" id="yrt">${ys.map(x => `<button class="yrt${x.old ? " old" : ""}" data-y="${x.id}" aria-pressed="${x.id === yr}">${esc(x.label)} paper${x.old ? " · older" : ""}</button>`).join("")}</div><div id="try"></div></div>`);
    const v = o.app; wire(); wireLearn(v, p);
    const draw = () => { const q = p.y[yr], P = D.papers.find(x => x.id === yr), stem = (P.qs[q.q] || {}).stem, secs = Math.round(q.m * (D.minPerMark || 1.2) * 60);
      v.querySelector("#try").innerHTML = `<div class="paper">${stem ? `<div class="stem">${stem}</div>` : ""}<div class="qh"><span>Q ${q.q}(${esc(q.l)})</span><span>[${q.m} Marks]</span></div><p class="qt">${esc(q.t)}</p>${q.fig ? `<div style="max-width:420px">${FIG[q.fig] ? FIG[q.fig]() : ""}</div>` : ""}</div>
        <div class="ctl"><button class="btn" id="go">Start ${Math.round(secs / 60)}-min timer</button><span class="clock" id="clk">${fmtT(secs)}</span><span class="hint">Exam pace: about ${D.minPerMark || 1.2} min a mark</span></div>
        <textarea id="ans" placeholder="Write your answer here, or on paper. Draw diagrams on paper."></textarea>
        <div class="ctl"><button class="btn sun" id="mk">Mark my answer</button></div><div id="mkz"></div>`;
      v.querySelector("#go").onclick = () => countdown(v.querySelector("#clk"), secs);
      v.querySelector("#mk").onclick = () => mark(p, yr, q); };
    v.querySelector("#yrt").addEventListener("click", e => { const b = e.target.closest("[data-y]"); if (!b) return; yr = b.dataset.y; stopT(); v.querySelectorAll(".yrt").forEach(x => x.setAttribute("aria-pressed", x.dataset.y === yr)); draw(); });
    draw();
  }
  function mark(p, yr, q) {
    stopT(); const z = o.app.querySelector("#mkz"), pts = q.pts || p.pts, hit = new Set(), m = q.m, sc = () => Math.round(m * hit.size / pts.length * 2) / 2;
    z.innerHTML = `<div class="markbox pop"><h3><span>Tick what you wrote</span><span class="ppscore" id="sc">0 / ${m}</span></h3><ul class="mpts">${pts.map((t, i) => `<li><button class="mpt" data-i="${i}" aria-pressed="false"><span class="tk">✓</span><span>${esc(t)}</span></button></li>`).join("")}</ul>
      ${q.ans ? `<div class="model"><b>This paper's answer:</b> ${q.ans}</div>` : ""}<div class="ctl"><button class="btn" id="sv">Save my score</button><span class="hint" id="svh"></span></div></div>`;
    z.querySelector(".mpts").addEventListener("click", e => { const b = e.target.closest(".mpt"); if (!b) return; const i = +b.dataset.i; hit.has(i) ? hit.delete(i) : hit.add(i); b.setAttribute("aria-pressed", hit.has(i)); z.querySelector("#sc").textContent = `${sc()} / ${m}`; });
    z.querySelector("#sv").onclick = () => { (S.parts[p.id] = S.parts[p.id] || []).push({ y: yr, s: sc(), m, d: Date.now() }); save(mod.slug, S);
      const nx = D.parts.filter(x => x.id !== p.id).sort((a, b) => (bestOf(a.id) ?? -1) - (bestOf(b.id) ?? -1) || yrsOf(b).length - yrsOf(a).length)[0];
      z.querySelector("#svh").innerHTML = `Saved! Next up: <button class="btn plain small" data-go="${base}--q-${nx.id}">${esc(nx.n)}</button>`; wire(); };
    z.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function paperView(pid) {
    const P = D.papers.find(x => x.id === pid);
    if (!P) {
      document.title = `Full papers · ${mod.name}`;
      page(head("Sit a full paper"), `<div class="pp">${nav("paper")}<p class="muted" style="margin:-8px 0 18px;font-weight:600">Exam conditions: start the timer, pick your questions, then mark every part against the scheme.</p><div class="cards">${CUR.slice().reverse().concat(OLDP.slice().reverse()).map(x => { const d = S.papers.filter(r => r.y === x.id), b = d.length ? Math.max(...d.map(r => r.pct)) : null;
        return `<button class="pc" data-go="${base}--paper-${x.id}"><span class="kind" style="background:var(--a2);color:var(--a3)">${esc(ptitle(x))}${x.old ? " · older paper" : ""}</span><h3>${esc(x.examiner || "")}${x.mins ? ` · ${x.mins >= 60 ? x.mins / 60 + " hr" + (x.mins > 60 ? "s" : "") : x.mins + " min"}` : ""}</h3><div class="pcfoot"><span>${esc(x.rule || "")}</span>${b == null ? "<span>Not sat</span>" : `<span class="star">${b}%</span>`}</div></button>`; }).join("")}</div></div>`);
      wire(); return;
    }
    document.title = `${P.label} paper · ${mod.name}`;
    const qnums = Object.keys(P.qs).map(Number).sort((a, b) => a - b), chosen = new Set(); let marking = false;
    const draw = () => {
      page(head(`${ptitle(P)} paper`), `<div class="pp"><div class="sbar"><span class="clock" id="pclk">${fmtT(P.mins * 60)}</span><button class="btn" id="pgo">Start ${P.mins >= 60 ? P.mins / 60 + "-hour" : P.mins + "-min"} timer</button><span class="hint" id="pc">${marking ? "Tick what you wrote under each part." : `Tick the ${P.answer} questions you're answering.`}</span><button class="btn sun" id="pmk">${marking ? "Save this paper" : "Finish and mark"}</button></div>
        ${qnums.map(n => { const parts = D.parts.filter(p => p.y[P.id] && p.y[P.id].q === n).sort((a, b) => a.y[P.id].l.localeCompare(b.y[P.id].l)), Q = P.qs[n];
          if (!parts.length) return `<div class="qblock off"><div class="paper"><div class="qh"><span>QUESTION ${n}</span><span>[TOTAL MARKS: ${Q.total}]</span></div><p class="qt" style="font-style:italic">Not part of this module (it was on the old combined paper), so it's left out here.</p></div></div>`;
          return `<div class="qblock ${!marking || chosen.has(n) ? "" : "off"}">${marking ? "" : (P.required || []).includes(n) ? `<label class="pick"><input type="checkbox" checked disabled> Question ${n} is compulsory</label>` : `<label class="pick"><input type="checkbox" data-q="${n}" ${chosen.has(n) ? "checked" : ""}> Answer question ${n}</label>`}<div class="paper"><div class="qh"><span>QUESTION ${n}</span><span>[TOTAL MARKS: ${Q.total}]</span></div>${Q.stem ? `<div class="stem">${Q.stem}</div>` : ""}
            ${parts.map(p => { const q = p.y[P.id]; return `<div class="qh" style="margin-top:14px"><span>Q ${n}(${esc(q.l)})</span><span>[${q.m} Marks]</span></div><p class="qt">${esc(q.t)}</p>${q.fig && FIG[q.fig] ? `<div style="max-width:420px">${FIG[q.fig]()}</div>` : ""}
              ${marking && chosen.has(n) ? `<ul class="mpts" data-p="${p.id}" style="font-family:var(--body)">${(q.pts || p.pts).map((t, i) => `<li><button class="mpt" data-i="${i}" aria-pressed="false"><span class="tk">✓</span><span>${esc(t)}</span></button></li>`).join("")}</ul>` : ""}`; }).join("")}</div></div>`; }).join("")}<div id="ptot"></div></div>`);
      const v = o.app;
      v.querySelector("#pgo").onclick = () => countdown(v.querySelector("#pclk"), P.mins * 60);
      v.querySelectorAll("[data-q]").forEach(c => c.onchange = () => { c.checked ? chosen.add(+c.dataset.q) : chosen.delete(+c.dataset.q); });
      v.querySelectorAll(".mpts").forEach(u => u.addEventListener("click", e => { const b = e.target.closest(".mpt"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); }));
      v.querySelector("#pmk").onclick = () => {
        if (!marking) { (P.required || []).forEach(n => chosen.add(n)); if (chosen.size !== P.answer) { v.querySelector("#pc").innerHTML = `<span style="color:var(--no)">Pick exactly ${P.answer} questions first.</span>`; return; } stopT(); marking = true; draw(); window.scrollTo({ top: 0 }); return; }
        let got = 0, max = 0;
        v.querySelectorAll(".mpts").forEach(u => { const p = PART[u.dataset.p], q = p.y[P.id], n = (q.pts || p.pts).length, h = u.querySelectorAll('[aria-pressed="true"]').length, s = Math.round(q.m * h / n * 2) / 2; got += s; max += q.m; (S.parts[p.id] = S.parts[p.id] || []).push({ y: P.id, s, m: q.m, d: Date.now() }); });
        const pc = max ? Math.round(got / max * 100) : 0; S.papers.push({ y: P.id, got, max, pct: pc, d: Date.now() }); save(mod.slug, S);
        v.querySelector("#ptot").innerHTML = `<div class="markbox pop"><h3><span>${esc(P.label)}: your mark</span><span class="ppscore">${got} / ${max} · ${pc}%</span></h3><p class="hint">Saved. Your weakest question types are now at the top of My scores.</p><div class="ctl"><button class="btn" data-go="${base}--scores">See my scores</button></div></div>`;
        v.querySelector("#pmk").disabled = true; wire(); v.querySelector("#ptot").scrollIntoView({ behavior: "smooth" });
      };
    };
    draw();
  }

  function scoresView() {
    document.title = `My scores · ${mod.name}`;
    const rows = D.parts.map(p => [p, bestOf(p.id), (S.parts[p.id] || []).length]).filter(r => r[2]).sort((a, b) => a[1] - b[1]);
    const untried = D.parts.filter(p => !(S.parts[p.id] || []).length).sort((a, b) => yrsOf(b).length - yrsOf(a).length);
    page(head("My scores"), `<div class="pp">${nav("scores")}
      <div class="sec" style="margin-top:0"><span class="secn">★</span><h2>Full papers</h2></div>${S.papers.length ? S.papers.slice().reverse().map(r => { const P = D.papers.find(x => x.id === r.y) || { label: r.y }; return `<div class="srow"><span style="font-weight:700">${esc(P.label)} · ${new Date(r.d).toLocaleDateString("en-IE")}</span><span class="star" style="font-size:20px">${r.pct}%</span></div>`; }).join("") : '<p class="hint">No full papers sat yet.</p>'}
      <div class="sec"><span class="secn">!</span><h2>Weakest first</h2></div>${rows.length ? rows.map(([p, b, n]) => `<div class="srow"><button class="btn plain small" data-go="${base}--q-${p.id}">${esc(p.n)}</button><span style="font-weight:700"><span class="pbar"><i style="width:${b * 100}%"></i></span>${Math.round(b * 100)}% · ${n} tr${n > 1 ? "ies" : "y"}</span></div>`).join("") : '<p class="hint">Nothing marked yet. Open any question and press Mark my answer.</p>'}
      ${untried.length ? `<div class="sec"><span class="secn">?</span><h2>Not tried yet</h2></div><div class="row">${untried.map(p => `<button class="btn plain small" data-go="${base}--q-${p.id}">${esc(p.n)}</button>`).join("")}</div>` : ""}
      <div class="ctl" style="margin-top:26px"><button class="btn plain small" id="clr">Clear my scores for this module</button></div></div>`);
    wire(); o.app.querySelector("#clr").onclick = () => { if (o.app.querySelector("#clr").dataset.sure) { localStorage.removeItem("pp." + mod.slug); scoresView(); } else { o.app.querySelector("#clr").dataset.sure = 1; o.app.querySelector("#clr").textContent = "Tap again to clear"; } };
  }
}
async function getData(slug) {
  if (!(slug in DATA) || !DATA[slug]) { try { const r = await fetch(`data/${slug}.papers.json`); DATA[slug] = r.ok ? await r.json() : null; } catch (e) { DATA[slug] = null; } }
  return DATA[slug];
}
// progress for the home and module pages
async function progress(slug) {
  const D = await getData(slug); if (!D) return null; const S = load(slug);
  const best = D.parts.map(p => { const a = S.parts[p.id]; return a && a.length ? Math.max(...a.map(r => r.s / r.m)) : null; }).filter(b => b != null);
  return { tried: best.length, total: D.parts.length, avg: best.length ? best.reduce((x, y) => x + y, 0) / best.length : null, papers: S.papers.length };
}
// random question: untried first (weighted to ones that come up most), then the weakest
async function pick(slug) {
  const D = await getData(slug); if (!D) return null; const S = load(slug);
  const w = D.parts.map(p => { const a = S.parts[p.id], n = Object.keys(p.y).length, k = p.old ? 0.15 : 1; if (!a || !a.length) return k * (3 + n); const b = Math.max(...a.map(r => r.s / r.m)); return k * (0.2 + 2.5 * (1 - b)); });
  let t = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let i = 0; i < w.length; i++) { t -= w[i]; if (t <= 0) return D.parts[i].id; }
  return D.parts[D.parts.length - 1].id;
}
window.Papers = { render, progress, pick, getData };
window.PapersLib = { FIG, CALC, STEPPERS, svg, runSteps, calcShell, tiles, esc, R, r2, f2, eu, ARROW };
})();
