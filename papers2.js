/* Tapwell Study: semester 2 figures and guided calculations (QM, Cost Fundamentals, FA Fundamentals, Macro). */
"use strict";
(function () {
const L = window.PapersLib; if (!L) return;
const { FIG, CALC, svg, tiles, R, r2, f2, eu, ARROW } = L;
const r4 = x => Math.round(x * 10000) / 10000;
const ex = (name, build) => ({ name, build });

/* ================= figures ================= */
function hist(classes, f, label) {
  const max = Math.max(...f), W = 260 / classes.length, top = Math.ceil(max / 10) * 10;
  return svg(`<path class="ax" d="M50 15V210H320"/>` + [0, top / 2, top].map(v => `<text class="lb2" x="44" y="${214 - v / top * 190}" text-anchor="end">${v}</text><path d="M50 ${210 - v / top * 190}H320" stroke="var(--line)"/>`).join("") +
    f.map((v, i) => `<rect x="${55 + i * W}" y="${210 - v / top * 190}" width="${W}" height="${v / top * 190}" fill="var(--a)" stroke="var(--card)" stroke-width="2"/><text class="lb" x="${55 + i * W + W / 2}" y="${204 - v / top * 190}" text-anchor="middle">${v}</text><text class="lb2" x="${55 + i * W}" y="228" text-anchor="middle">${classes[i][0]}</text>`).join("") +
    `<text class="lb2" x="${55 + classes.length * W}" y="228" text-anchor="middle">${classes[classes.length - 1][1]}</text><text class="lb2" x="4" y="12">Frequency</text><text class="lb2" x="200" y="246" text-anchor="middle">${label}</text>`, "Histogram", 252);
}
FIG.hist23 = () => hist([[0, 3], [3, 6], [6, 9], [9, 12], [12, 15]], [5, 11, 15, 27, 33], "Hours watched (no gaps between bars)");
FIG.hist24 = () => hist([[0, 4], [4, 8], [8, 12], [12, 16], [16, 20]], [6, 10, 18, 30, 36], "Hours watched (no gaps between bars)");
FIG.normal = () => { const X = x => 20 + (x - 20) * 300 / 70, Y = x => 200 - 170 * Math.exp(-((x - 55) ** 2) / 200); let p = "", sh = `M${X(50)} 200`;
  for (let x = 20; x <= 90; x += 1) p += (x === 20 ? "M" : "L") + X(x).toFixed(1) + " " + Y(x).toFixed(1);
  for (let x = 50; x <= 70; x += 1) sh += "L" + X(x).toFixed(1) + " " + Y(x).toFixed(1); sh += `L${X(70)} 200Z`;
  return svg(`<path d="${sh}" fill="var(--a)" opacity=".3"/><path class="cv" stroke="var(--a3)" d="${p}"/><path class="ax" d="M15 200H330"/>` + [[45, "45", "z = −1"], [50, "50", "z = −0.5"], [55, "55 (mean)", ""], [70, "70", "z = 1.5"]].map(([v, l, z]) => `<path d="M${X(v)} 200V${Y(v)}" stroke="var(--mut)" stroke-dasharray="4 4"/><text class="lb2" x="${X(v)}" y="216" text-anchor="middle">${l}</text>${z ? `<text class="lb2" x="${X(v)}" y="232" text-anchor="middle" fill="var(--a3)">${z}</text>` : ""}`).join("") + `<text class="lb" x="${X(60)}" y="150" text-anchor="middle">62.47%</text><text class="lb2" x="20" y="20">z = (x − mean) ÷ SD</text>`, "Normal curve, mean 55, SD 10, shaded between 50 and 70", 240); };
FIG.tree = () => { const n = (x, y, t, c) => `<text class="lb2" x="${x}" y="${y + 4}" ${c ? `fill="${c}" style="font-weight:800"` : ""}>${t}</text>`, br = (x1, y1, x2, y2, p, hot) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${hot ? "var(--coral)" : "var(--mut)"}" stroke-width="${hot ? 3 : 1.5}"/><text class="lb2" x="${(x1 + x2) / 2 - 4}" y="${(y1 + y2) / 2 - 4}" ${hot ? 'fill="var(--coral3)"' : ""}>${p}</text>`;
  return svg(br(10, 130, 80, 60, "0.4", 1) + br(10, 130, 80, 200, "0.6") + n(84, 60, "Cinema", "var(--coral3)") + n(84, 200, "Concert") +
    br(130, 60, 190, 25, "0.3", 1) + br(130, 60, 190, 95, "0.7") + n(194, 25, "Horror", "var(--coral3)") + n(194, 95, "Rom-com") +
    br(130, 200, 190, 165, "0.6") + br(130, 200, 190, 235, "0.4") + n(194, 165, "Seen before") + n(194, 235, "First time") +
    br(236, 25, 280, 10, "0.05", 1) + br(236, 25, 280, 42, "0.95") + n(284, 10, "Scared", "var(--coral3)") + n(284, 42, "Not") +
    br(262, 165, 290, 152, ".65") + br(262, 165, 290, 180, ".35") + n(294, 152, "Better") + n(294, 180, "Not") +
    `<text class="lb" x="10" y="20" fill="var(--coral3)">0.4 × 0.3 × 0.05 = 0.006</text>`, "Probability tree for the cinema and concert example", 250, 345); };
FIG.breakeven = () => svg(`<path class="ax" d="M50 15V210H325"/><path d="M50 150H320" stroke="var(--sky)" stroke-width="3"/><path d="M50 150L320 60" stroke="var(--coral)" stroke-width="3"/><path d="M50 210L320 20" stroke="var(--mint)" stroke-width="3"/><circle cx="188" cy="113" r="6" fill="var(--ink)"/><path class="dsh" d="M188 113V210"/><text class="lb" x="188" y="226" text-anchor="middle">BEP</text><path d="M270 205V215M188 205V215M188 210H270" stroke="var(--violet)" stroke-width="2.5"/><text class="lb2" x="229" y="240" text-anchor="middle" fill="var(--violet3)">Margin of safety</text><text class="lb2" x="276" y="226">Budget</text><text class="lb" x="254" y="22" fill="var(--mint3)">Sales</text><text class="lb" x="236" y="70" fill="var(--coral3)">Total cost</text><text class="lb" x="236" y="168" fill="var(--sky3)">Fixed cost</text><text class="lb2" x="80" y="178" fill="var(--no)">Loss</text><text class="lb2" x="270" y="52" fill="var(--ok)">Profit</text><text class="lb2" x="6" y="12">€</text><text class="lb2" x="292" y="238">Units</text>`, "Breakeven chart: sales line crosses total cost at the breakeven point", 248);
FIG.procacct = () => `<div class="scroll"><table class="tbl" style="min-width:300px"><tr><th colspan="3" style="text-align:left">Process A account (Dr)</th><th colspan="3" style="text-align:left">(Cr)</th></tr><tr><th></th><th>Litres</th><th>€</th><th></th><th>Litres</th><th>€</th></tr>
  <tr><td class="cell">Materials</td><td>40,000</td><td>200,000</td><td class="cell">Normal loss</td><td>2,000</td><td>4,000</td></tr><tr><td class="cell">Conversion</td><td></td><td>51,000</td><td class="cell">Abnormal loss</td><td>1,000</td><td>6,500</td></tr><tr><td class="cell"></td><td></td><td></td><td class="cell">To Process B</td><td>37,000</td><td>240,500</td></tr><tr><th></th><th>40,000</th><th>251,000</th><th></th><th>40,000</th><th>251,000</th></tr></table></div><p class="pnote">Normal loss goes out at SCRAP value. Abnormal loss and transfers go out at full cost per unit (€6.50).</p>`;
FIG.circflow = () => svg(`<rect x="20" y="85" width="100" height="50" rx="14" fill="var(--coral2)" stroke="var(--coral)" stroke-width="2"/><text class="lb" x="70" y="115" text-anchor="middle" fill="var(--coral3)">Households</text><rect x="220" y="85" width="100" height="50" rx="14" fill="var(--sky2)" stroke="var(--sky)" stroke-width="2"/><text class="lb" x="270" y="115" text-anchor="middle" fill="var(--sky3)">Firms</text>` + ARROW +
  `<path d="M120 95Q170 60 220 95" stroke="var(--ink)" stroke-width="2.5" fill="none" marker-end="url(#ar)"/><text class="lb2" x="170" y="66" text-anchor="middle">Spending (C)</text><path d="M220 125Q170 160 120 125" stroke="var(--ink)" stroke-width="2.5" fill="none" marker-end="url(#ar)"/><text class="lb2" x="170" y="166" text-anchor="middle">Income (Y)</text>` +
  `<rect x="8" y="8" width="124" height="42" rx="12" fill="var(--no2)"/><text class="lb" x="70" y="28" text-anchor="middle" fill="var(--no)">Leakages</text><text class="lb2" x="70" y="43" text-anchor="middle">Savings, Tax, Imports</text><path d="M70 85V52" stroke="var(--no)" stroke-width="2.5" marker-end="url(#ar)"/>` +
  `<rect x="196" y="175" width="138" height="42" rx="12" fill="var(--ok2)"/><text class="lb" x="265" y="193" text-anchor="middle" fill="var(--ok)">Injections</text><text class="lb2" x="265" y="208" text-anchor="middle">Investment, Gov, Exports</text><path d="M270 175V137" stroke="var(--ok)" stroke-width="2.5" marker-end="url(#ar)"/><text class="lb2" x="170" y="240" text-anchor="middle">Injections > leakages: the economy grows.</text><text class="lb2" x="170" y="256" text-anchor="middle">Leakages > injections: it shrinks.</text>`, "Circular flow of income with leakages and injections", 264);
FIG.kcross = () => svg(`<path class="ax" d="M50 15V210H320"/><path d="M50 210L300 20" stroke="var(--mut)" stroke-width="2" stroke-dasharray="6 5"/><text class="lb2" x="262" y="24" text-anchor="end">Y = AD (45°)</text><path d="M50 150L300 85" stroke="var(--violet)" stroke-width="3"/><text class="lb" x="292" y="80" fill="var(--violet)">AD1</text><path d="M50 120L300 55" stroke="var(--coral)" stroke-width="3"/><text class="lb" x="292" y="50" fill="var(--coral)">AD2</text><circle cx="156" cy="129" r="5" fill="var(--violet)"/><circle cx="210" cy="88" r="5" fill="var(--coral)"/><path class="dsh" d="M156 129V210M210 88V210"/><text class="lb" x="156" y="226" text-anchor="middle">Y1</text><text class="lb" x="210" y="226" text-anchor="middle">Y2</text><path d="M60 150V120" stroke="var(--ink)" stroke-width="2"/><text class="lb2" x="64" y="140">ΔAD</text><path d="M156 198H210" stroke="var(--ink)" stroke-width="2"/><text class="lb2" x="160" y="194">ΔY (bigger)</text><text class="lb2" x="6" y="12">AD</text><text class="lb2" x="332" y="240" text-anchor="end">National income (Y)</text>`, "Keynesian cross: a rise in AD raises income by more", 248);
FIG.phillips = () => svg(`<path class="ax" d="M50 15V210H320"/><path class="cv" stroke="var(--violet)" d="M70 30Q110 170 300 190"/><circle cx="105" cy="95" r="6" fill="var(--coral)"/><circle cx="190" cy="168" r="6" fill="var(--mint)"/><text class="lb2" x="112" y="90">Low unemployment, high inflation</text><text class="lb2" x="334" y="150" text-anchor="end">High unemployment, low inflation</text><text class="lb2" x="6" y="12">Inflation %</text><text class="lb2" x="332" y="230" text-anchor="end">Unemployment %</text>`, "Phillips curve: inverse relationship between inflation and unemployment", 238);
FIG.cycle = () => svg(`<path class="ax" d="M20 120H325"/><path class="cv" stroke="var(--violet)" d="M20 120C60 40 100 40 140 120S220 200 260 120S300 60 325 70"/><text class="lb" x="80" y="40" text-anchor="middle" fill="var(--coral3)">Boom</text><text class="lb2" x="80" y="20" text-anchor="middle">raise taxes, cut spending</text><text class="lb" x="200" y="214" text-anchor="middle" fill="var(--sky3)">Recession</text><text class="lb2" x="200" y="232" text-anchor="middle">cut taxes, spend more</text><text class="lb2" x="250" y="112">trend</text>`, "Business cycle with counter-cyclical fiscal policy", 240);
FIG.fxsd = () => svg(`<path class="ax" d="M50 15V210H320"/><path class="cv" stroke="var(--sky)" d="M70 35L290 195"/><path class="cv" stroke="var(--coral)" d="M70 195L290 35"/><circle cx="180" cy="115" r="7" fill="var(--ink)"/><path class="dsh" d="M50 115H180V210"/><text class="lb" x="236" y="214" fill="var(--sky)">D for €</text><text class="lb" x="236" y="40" fill="var(--coral)">S of €</text><text class="lb2" x="4" y="12">Value of € (e.g. $ per €)</text><text class="lb2" x="200" y="236">Quantity of €</text><text class="lb2" x="8" y="119">rate</text>`, "Currency market: demand and supply set the exchange rate", 244);
FIG.taccount = () => `<div class="scroll"><table class="tbl" style="min-width:300px"><tr><th colspan="2" style="text-align:left">Debit (Dr)</th><th colspan="2" style="text-align:left">Credit (Cr)</th></tr><tr><td class="cell">Balance b/d (prepaid)</td><td>5,000</td><td class="cell">Balance b/d (accrued)</td><td>3,600</td></tr><tr><td class="cell">Bank: every payment</td><td>39,750</td><td class="cell">P&L: the year's charge</td><td>39,150</td></tr><tr><td class="cell">Balance c/d (accrued)</td><td>4,000</td><td class="cell">Balance c/d (prepaid)</td><td>6,000</td></tr><tr><th></th><th>48,750</th><th></th><th>48,750</th></tr></table></div><p class="pnote">Mr Cook's rent and rates account. Prepaid balances sit on the debit side; accrued balances on the credit side.</p>`;
FIG.money = () => tiles([["Acceptable", "Everyone takes it", "violet"], ["Durable", "Doesn't wear out", "sky"], ["Portable", "Easy to carry", "mint"], ["Divisible", "Splits into small amounts", "coral"], ["Scarce / limited", "Hard to forge or over-supply", "pink"], ["Uniform", "Every €10 is the same", "sun"]], 2);

/* ================= QM ================= */
CALC.grouped = () => { const mk = (classes, f, fig) => () => { const mids = classes.map(([a, b]) => (a + b) / 2), n = f.reduce((s, x) => s + x, 0), sfx = mids.reduce((s, m, i) => s + m * f[i], 0), mean = sfx / n, sfx2 = mids.reduce((s, m, i) => s + m * m * f[i], 0), v = (sfx2 - n * mean * mean) / (n - 1);
    return { side: () => `<div class="box">${FIG[fig]()}</div>`, formula: "Mean = Σfx ÷ n · Variance (sample) = (Σfx² − n × mean²) ÷ (n − 1) · SD = √variance", given: classes.map(([a, b], i) => `${a}–${b}: ${f[i]}`), steps: [
      { t: "Total frequency (n)", d: "Add up the frequency column", ans: n, show: n, hint: "Just add the frequencies." },
      { t: "Midpoint of the middle class", d: `The class ${classes[2][0]} to ${classes[2][1]}: (${classes[2][0]} + ${classes[2][1]}) ÷ 2`, ans: mids[2], show: mids[2], hint: "Midpoint = (lower + upper) ÷ 2." },
      { t: "Σfx", d: `Each midpoint × its frequency, then add: ${mids.map((m, i) => `${m}×${f[i]}`).join(" + ")}`, ans: sfx, show: sfx, hint: "Multiply each midpoint by its frequency first." },
      { t: "Mean", d: `Σfx ÷ n = ${f2(sfx)} ÷ ${n} (2 d.p.)`, ans: r2(mean), show: r2(mean), tol: 0.011, hint: "Divide by the total frequency." },
      { t: "Σfx²", d: `Each midpoint SQUARED × its frequency, then add`, ans: sfx2, show: sfx2, tol: 0.5, hint: `e.g. ${mids[0]}² × ${f[0]} = ${f2(mids[0] * mids[0] * f[0])}.` },
      { t: "Variance (sample)", d: `(${f2(sfx2)} − ${n} × ${f2(r4(mean))}²) ÷ ${n - 1} (2 d.p.)`, ans: r2(v), show: r2(v), tol: 0.06, hint: "It's a SAMPLE, so divide by n − 1. Keep the mean unrounded." },
      { t: "Standard deviation", d: `√${r2(v)} (2 d.p.)`, ans: r2(Math.sqrt(v)), show: r2(Math.sqrt(v)), tol: 0.011, hint: "Square root of the variance." }] }; };
  return { examples: [ex("2023/24 Apple TV", mk([[0, 3], [3, 6], [6, 9], [9, 12], [12, 15]], [5, 11, 15, 27, 33], "hist23")), ex("2024/25 Netflix", mk([[0, 4], [4, 8], [8, 12], [12, 16], [16, 20]], [6, 10, 18, 30, 36], "hist24"))] }; };
CALC.freq = () => { const mk = (data) => () => { const n = data.length, mn = Math.min(...data), mx = Math.max(...data), k = Math.ceil(Math.log2(n)), w = Math.ceil((mx - mn) / k / 5) * 5, counts = Array.from({ length: k }, (_, i) => data.filter(x => x >= i * w && x < (i + 1) * w).length);
    return { formula: "Classes: smallest k with 2^k ≥ n · Width ≥ (max − min) ÷ k, rounded up to a tidy number", given: [`Data: ${data.join(", ")}`], steps: [
      { t: "How many values (n)?", d: "Count them", ans: n, show: n, hint: "Count every number in the table." },
      { t: "Number of classes (k)", d: `Smallest k where 2^k ≥ ${n}`, ans: k, show: k, hint: `2³ = 8, 2⁴ = 16…` },
      { t: "Range", d: `Largest − smallest = ${mx} − ${mn}`, ans: mx - mn, show: mx - mn, hint: "Find the biggest and smallest values." },
      { t: "Class width", d: `${mx - mn} ÷ ${k} = ${f2((mx - mn) / k)}, rounded UP to a tidy number`, ans: w, show: w, hint: "Round up so every value fits (to 10 here)." },
      ...counts.map((c, i) => ({ t: `Frequency for ${i * w} to under ${(i + 1) * w}`, d: "Count the values in this class", ans: c, show: c, hint: "Tick them off one by one." })),
      { t: "Check", d: "The frequencies should add to n", ans: n, show: n, hint: "Add your frequency column." }] }; };
  return { examples: [ex("2023/24 social media", mk([19, 1, 5, 35, 4, 18, 11, 26, 15, 12, 22, 9, 13, 4, 0])), ex("2024/25 exercise", mk([20, 2, 3, 39, 4, 18, 11, 25, 15, 12, 22, 10, 13, 4, 0]))] }; };
CALC.ungrouped = () => { const mk = data => () => { const s = data.slice().sort((a, b) => a - b), n = s.length, sum = s.reduce((a, b) => a + b, 0), cnt = {}; s.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const mode = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], at = p => s[p - 1];
    return { formula: "Sort first · Median at position (n+1)/2 · Q1 at (n+1)/4 · Q3 at 3(n+1)/4 · IQR = Q3 − Q1", given: [`Data: ${data.join(", ")}`, `Sorted: ${s.join(", ")}`], steps: [
      { t: "Mean", d: `Sum ${sum} ÷ ${n} (2 d.p.)`, ans: r2(sum / n), show: r2(sum / n), tol: 0.011, hint: "Add everything, divide by how many." },
      { t: "Median", d: `Position (${n} + 1) ÷ 2 = ${(n + 1) / 2} in the sorted list`, ans: at((n + 1) / 2), show: at((n + 1) / 2), hint: "Count along the SORTED list." },
      { t: "Mode", d: "The value that appears most often", ans: mode, show: mode, hint: "Look for the repeat." },
      { t: "Q1 (lower quartile)", d: `Position (${n} + 1) ÷ 4 = ${(n + 1) / 4}`, ans: at((n + 1) / 4), show: at((n + 1) / 4), hint: "Count along the sorted list." },
      { t: "Q3 (upper quartile)", d: `Position 3 × (${n} + 1) ÷ 4 = ${3 * (n + 1) / 4}`, ans: at(3 * (n + 1) / 4), show: at(3 * (n + 1) / 4), hint: "Count along the sorted list." },
      { t: "Interquartile range", d: "Q3 − Q1", ans: at(3 * (n + 1) / 4) - at((n + 1) / 4), show: at(3 * (n + 1) / 4) - at((n + 1) / 4), hint: "Subtract Q1 from Q3." }] }; };
  return { examples: [ex("2023/24 bus wait", mk([6, 10, 6, 5, 9, 12, 4, 3, 11, 20, 19])), ex("2024/25 ticket queue", mk([15, 20, 6, 5, 9, 27, 18, 3, 33, 20, 25]))], gen: () => { const pool = []; while (pool.length < 10) { const x = R(1, 40); if (!pool.includes(x)) pool.push(x); } pool.push(pool[R(0, 9)]); return mk(pool)(); } }; };
CALC.interest = () => { const mk = (P, r, n, label) => () => { const fac = r4((1 + r / 100) ** n), A = r2(P * (1 + r / 100) ** n);
    return { formula: "Future value = P × (1 + r)ⁿ", given: [label || `€${f2(P)} at ${r}% for ${n} years`], steps: [
      { t: "The growth factor", d: `(1 + ${r / 100})^${n} (4 d.p.)`, ans: fac, show: fac, tol: 0.0002, hint: `${1 + r / 100} to the power of ${n}.` },
      { t: "Future value", d: `€${f2(P)} × ${fac}`, ans: A, show: A, tol: 0.06, hint: "Multiply the amount by the factor." },
      { t: "Interest earned", d: `${eu(A)} − ${eu(P)}`, ans: r2(A - P), show: r2(A - P), tol: 0.06, hint: "Future value minus what you put in." }] }; };
  return { examples: [ex("€900, 7%, 4 yrs", mk(900, 7, 4)), ex("€1,500, 8%, 2 yrs", mk(1500, 8, 2)), ex("€1,000, 6%, 3 yrs", mk(1000, 6, 3))], gen: () => mk(R(5, 40) * 100, R(2, 9), R(2, 6))() }; };
CALC.index = () => { const mk = rows => () => { const s = (a, b) => rows.reduce((t, r) => t + r[a] * r[b], 0), P0Q0 = s(0, 1), PnQ0 = s(2, 1), PnQn = s(2, 3), P0Qn = s(0, 3);
    return { formula: "Laspeyres = ΣPnQ0 ÷ ΣP0Q0 × 100 (BASE quantities) · Paasche = ΣPnQn ÷ ΣP0Qn × 100 (CURRENT quantities)", given: rows.map(r => `P0 ${r[0]}, Q0 ${r[1]} → Pn ${r[2]}, Qn ${r[3]}`), steps: [
      { t: "ΣP0Q0", d: "Base price × base quantity, added up", ans: P0Q0, show: P0Q0, hint: "Old price × old quantity for every row." },
      { t: "ΣPnQ0", d: "NEW price × BASE quantity, added up", ans: PnQ0, show: PnQ0, hint: "Current price, old quantity." },
      { t: "Laspeyres index", d: `${PnQ0} ÷ ${P0Q0} × 100 (2 d.p.)`, ans: r2(PnQ0 / P0Q0 * 100), show: r2(PnQ0 / P0Q0 * 100), tol: 0.011, hint: "Laspeyres keeps the BASE year's basket." },
      { t: "ΣPnQn", d: "New price × new quantity", ans: PnQn, show: PnQn, hint: "Current price, current quantity." },
      { t: "ΣP0Qn", d: "Base price × new quantity", ans: P0Qn, show: P0Qn, hint: "Old price, current quantity." },
      { t: "Paasche index", d: `${PnQn} ÷ ${P0Qn} × 100 (2 d.p.)`, ans: r2(PnQn / P0Qn * 100), show: r2(PnQn / P0Qn * 100), tol: 0.011, hint: "Paasche uses the CURRENT basket." }] }; };
  return { examples: [ex("2023/24", mk([[18, 10, 27, 6], [21, 17, 33, 18], [27, 22, 42, 14], [36, 27, 51, 19]])), ex("2024/25", mk([[15, 9, 30, 6], [18, 18, 38, 12], [27, 27, 45, 14], [45, 30, 66, 18]]))] }; };
CALC.npv = () => { const mk = (cost, rets, scrap, df, rate) => () => { const pv = rets.map((x, i) => r2(x * df[i])), tot = r2(pv.reduce((a, b) => a + b, 0)), ps = r2(scrap * df[4]), all = r2(tot + ps), npv = r2(all - cost);
    return { formula: "PV = cash × discount factor · NPV = total PV (returns + scrap) − cost", given: [`Cost ${eu(cost)}`, ...rets.map((x, i) => `Yr ${i + 1}: ${eu(x)} × ${df[i]}`), `Scrap ${eu(scrap)}`, `${rate}% table`], steps: [
      { t: "PV of year 1", d: `${eu(rets[0])} × ${df[0]}`, ans: pv[0], show: pv[0], tol: 0.6, hint: "Cash × the year's factor from the table." },
      { t: "Total PV of the returns", d: "Do every year the same way, then add", ans: tot, show: tot, tol: 2, hint: pv.map(f2).join(" + ") },
      { t: "PV of the scrap value", d: `${eu(scrap)} × ${df[4]} (it arrives at the end of year 5)`, ans: ps, show: ps, tol: 0.6, hint: "Use the year-5 factor." },
      { t: "NPV", d: `${eu(all)} − ${eu(cost)}`, ans: npv, show: npv, tol: 2, hint: "Total PV minus the cost." },
      { t: "Should they invest?", d: `NPV = ${eu(npv)}`, choices: ["Yes: NPV is positive", "No: NPV is negative"], ans: npv >= 0 ? "Yes: NPV is positive" : "No: NPV is negative", done: npv >= 0 ? "Yes. A positive NPV means it earns more than the cost of capital." : "No. It doesn't cover the cost of capital.", hint: "Positive NPV = accept." }] }; };
  return { examples: [ex("2023/24 at 5%", mk(45000, [15000, 14000, 10000, 9000, 3000], 5000, [0.952, 0.907, 0.864, 0.823, 0.784], 5)), ex("2024/25 at 4%", mk(25000, [12000, 10000, 9000, 6500, 2500], 3000, [0.962, 0.925, 0.889, 0.855, 0.822], 4))] }; };
CALC.uniform = () => { const mk = (a, b) => () => ({ formula: "Mean = (a + b) ÷ 2 · SD = (b − a) ÷ √12", given: [`Uniform from ${a} to ${b}`], steps: [
    { t: "Mean", d: `(${a} + ${b}) ÷ 2`, ans: (a + b) / 2, show: (a + b) / 2, hint: "Halfway between the two ends." },
    { t: "Standard deviation", d: `(${b} − ${a}) ÷ √12 (2 d.p.)`, ans: r2((b - a) / Math.sqrt(12)), show: r2((b - a) / Math.sqrt(12)), tol: 0.011, hint: "√12 ≈ 3.4641." }] });
  return { examples: [ex("2023/24 cinema wait 0–30", mk(0, 30))], gen: () => { const a = R(0, 10); return mk(a, a + R(5, 40))(); } }; };
CALC.normal = () => ({ examples: [ex("2024/25 exam scores", () => ({ side: () => `<div class="box">${FIG.normal()}</div>`, formula: "z = (x − mean) ÷ SD, then read the z-table", given: ["Mean 55", "SD 10", "Table: z = −1 → 0.1587 · z = −0.5 → 0.3085 · z = 1.5 → 0.9332"], steps: [
  { t: "z for a score of 45", d: "(45 − 55) ÷ 10", ans: -1, show: -1, hint: "Subtract the mean, divide by the SD." },
  { t: "P(score < 45)", d: "Read the table for z = −1 (4 d.p.)", ans: 0.1587, show: 0.1587, tol: 0.0006, hint: "It's below the mean, so less than 0.5." },
  { t: "z for 50", d: "(50 − 55) ÷ 10", ans: -0.5, show: -0.5, hint: "Same formula." },
  { t: "z for 70", d: "(70 − 55) ÷ 10", ans: 1.5, show: 1.5, hint: "Same formula." },
  { t: "P(50 < score < 70)", d: "Area up to z = 1.5 minus area up to z = −0.5 (4 d.p.)", ans: 0.6247, show: 0.6247, tol: 0.0006, hint: "0.9332 − 0.3085." }] }))] });
CALC.counting = () => { const fact = n => n <= 1 ? 1 : n * fact(n - 1), P = (n, r) => fact(n) / fact(n - r), C = (n, r) => P(n, r) / fact(r);
  const mk = (pn, pr, cn, cr, tot, bad) => () => ({ formula: "Permutations nPr = n! ÷ (n − r)! (order matters) · Combinations nCr = n! ÷ (r!(n − r)!) (order doesn't)", steps: [
    { t: `Permutations: ${pr} digits from ${pn}`, d: `${pn}P${pr} = ${pn}! ÷ ${pn - pr}!`, ans: P(pn, pr), show: P(pn, pr), hint: `${Array.from({ length: pr }, (_, i) => pn - i).join(" × ")}.` },
    { t: `Combinations: choose ${cr} from ${cn}`, d: `${cn}C${cr} = ${cn}! ÷ (${cr}! × ${cn - cr}!)`, ans: C(cn, cr), show: C(cn, cr), hint: "Work out the permutations, then divide by r!." },
    { t: "Without replacement", d: `First two of ${tot} are both faulty (${bad} faulty): ${bad}/${tot} × ${bad - 1}/${tot - 1} (3 d.p.)`, ans: Math.round(bad / tot * (bad - 1) / (tot - 1) * 1000) / 1000, show: Math.round(bad / tot * (bad - 1) / (tot - 1) * 1000) / 1000, tol: 0.0006, hint: "After one is sold, there's one fewer faulty AND one fewer in total." },
    { t: "Why more permutations than combinations?", d: "For the same n and r…", choices: ["Each combination can be arranged in r! orders", "Combinations allow repeats"], ans: "Each combination can be arranged in r! orders", done: "Every combination can be ordered r! ways, so nPr = nCr × r!.", hint: "Think about ABC vs CBA." }] });
  return { examples: [ex("2023/24", mk(12, 3, 10, 4, 30, 3)), ex("2024/25", mk(12, 4, 10, 3, 40, 5))] }; };
CALC.tree = () => ({ examples: [
  ex("2023/24 cinema", () => ({ side: () => `<div class="box">${FIG.tree()}</div>`, formula: "Multiply ALONG a branch path · Branches from one point add to 1", steps: [
    { t: "Probability of cinema", d: "40% go to the cinema", ans: 0.4, show: 0.4, hint: "Write it as a decimal." },
    { t: "Horror, given cinema", d: "30% of cinema-goers watch horror", ans: 0.3, show: 0.3, hint: "As a decimal." },
    { t: "Scared, given horror", d: "95% are NOT scared", ans: 0.05, show: 0.05, hint: "1 − 0.95." },
    { t: "Cinema AND horror AND scared", d: "0.4 × 0.3 × 0.05 (3 d.p.)", ans: 0.006, show: 0.006, tol: 0.0006, hint: "Multiply along the path." }] })),
  ex("2024/25 books", () => ({ formula: "Multiply along the path", steps: [
    { t: "Irish author", d: "65%", ans: 0.65, show: 0.65, hint: "As a decimal." },
    { t: "Non-fiction, given Irish", d: "40%", ans: 0.4, show: 0.4, hint: "As a decimal." },
    { t: "“Dogs and their Humans”, given Irish non-fiction", d: "80%", ans: 0.8, show: 0.8, hint: "As a decimal." },
    { t: "All three", d: "0.65 × 0.4 × 0.8 (3 d.p.)", ans: 0.208, show: 0.208, tol: 0.0006, hint: "Multiply along the path." }] }))] });

/* ================= Cost Accounting Fundamentals ================= */
CALC.highlow = () => ({ examples: [ex("2023/24 flexible budget", () => ({ formula: "Variable cost per unit = change in cost ÷ change in units · Fixed = total − (VC/unit × units)", given: ["40,000 / 50,000 / 60,000 units", "Use the highest and lowest levels"], steps: [
  { t: "Direct materials: VC per unit", d: "(600,000 − 400,000) ÷ (60,000 − 40,000)", ans: 10, show: 10, hint: "Change in cost ÷ change in units." },
  { t: "Is direct materials fixed, variable or semi-variable?", d: "400,000 at 40,000 units = €10 × 40,000 exactly", choices: ["Variable", "Fixed", "Semi-variable"], ans: "Variable", done: "Variable: no fixed part.", hint: "Does 10 × 40,000 explain ALL of the cost?" },
  { t: "Production overhead: VC per unit", d: "(320,000 − 280,000) ÷ 20,000", ans: 2, show: 2, hint: "Same high-low method." },
  { t: "Production overhead: fixed part", d: "280,000 − (2 × 40,000)", ans: 200000, show: 200000, hint: "Total cost minus the variable part." },
  { t: "Marketing: fixed part", d: "VC = 60,000 ÷ 20,000 = 3 per unit. Fixed = 200,000 − 3 × 40,000", ans: 80000, show: 80000, hint: "Work out VC per unit first." },
  { t: "Admin overhead", d: "100,000 at every level", choices: ["Fixed", "Variable", "Semi-variable"], ans: "Fixed", done: "Fixed: it doesn't move with output.", hint: "Does it change?" },
  { t: "Flexed total cost at 70,000 units", d: "Variable 21 × 70,000 + fixed (200,000 + 80,000 + 100,000)", ans: 1850000, show: 1850000, hint: "VC/unit = 10 + 6 + 2 + 3 = 21." },
  { t: "Flexed profit", d: "Sales 35 × 70,000 − 1,850,000", ans: 600000, show: 600000, hint: "Selling price = 1,400,000 ÷ 40,000 = €35." }] }))] });
CALC.process = () => ({ examples: [
  ex("2023/24 Process A", () => ({ side: () => `<div class="box">${FIG.procacct()}</div>`, formula: "Cost per unit = (total cost − scrap value of normal loss) ÷ (input − normal loss)", given: ["40,000 L @ €5", "Conversion €51,000", "Normal loss 5%, scrap €2/L", "Output 37,000 L"], steps: [
    { t: "Total input cost", d: "40,000 × 5 + 51,000", ans: 251000, show: 251000, hint: "Materials plus conversion." },
    { t: "Normal loss (litres)", d: "5% × 40,000", ans: 2000, show: 2000, hint: "% of INPUT." },
    { t: "Scrap value of normal loss", d: "2,000 × €2", ans: 4000, show: 4000, hint: "Normal loss is valued at scrap." },
    { t: "Cost per litre", d: "(251,000 − 4,000) ÷ (40,000 − 2,000)", ans: 6.5, show: 6.5, hint: "Take scrap off the cost and normal loss off the units." },
    { t: "Abnormal loss or gain?", d: "Expected output 38,000 L; actual 37,000 L", choices: ["Abnormal loss", "Abnormal gain"], ans: "Abnormal loss", done: "Abnormal loss of 1,000 L: less came out than expected.", hint: "Actual < expected means a loss." },
    { t: "Value of the abnormal loss", d: "1,000 × €6.50", ans: 6500, show: 6500, hint: "Abnormal loss is valued at FULL cost per unit." },
    { t: "Transfer to Process B", d: "37,000 × €6.50", ans: 240500, show: 240500, hint: "Good output at cost per unit." }] })),
  ex("2024/25 with WIP", () => ({ formula: "Equivalent units: materials and conversion separately · Cost per EU = cost ÷ EU", given: ["40,000 L input", "Materials €152,000, conversion €100,500", "Normal loss 10%, scrap €2", "Output 30,000; WIP 5,000 (100% mat, 50% conv)"], steps: [
    { t: "Abnormal loss (litres)", d: "Expected good = 40,000 − 4,000 = 36,000. Actual = 30,000 + 5,000 WIP", ans: 1000, show: 1000, hint: "Expected minus what's accounted for." },
    { t: "Equivalent units: materials", d: "Output 30,000 + abnormal loss 1,000 + WIP 5,000 × 100%", ans: 36000, show: 36000, hint: "WIP is 100% complete for materials." },
    { t: "Equivalent units: conversion", d: "30,000 + 1,000 + 5,000 × 50%", ans: 33500, show: 33500, hint: "WIP is only half done for conversion." },
    { t: "Cost per EU: materials", d: "(152,000 − scrap 8,000) ÷ 36,000", ans: 4, show: 4, hint: "Scrap of normal loss comes off materials." },
    { t: "Cost per EU: conversion", d: "100,500 ÷ 33,500", ans: 3, show: 3, hint: "Labour + overhead ÷ conversion EU." },
    { t: "Closing WIP value", d: "5,000 × 4 + 2,500 × 3", ans: 27500, show: 27500, hint: "Value each element at its own EU." },
    { t: "Finished output value", d: "30,000 × (4 + 3)", ans: 210000, show: 210000, hint: "Full cost of €7 a litre." }] }))] });
CALC.breakeven = () => { const mk = (name, sales, units, vc, fc, prPct, extra) => () => { const sp = sales / units, v = vc / units, c = sp - v, bep = fc / c, profit = sales - vc - fc, tgt = (fc + profit * (1 + prPct / 100)) / c;
    const steps = [
      { t: "Selling price per unit", d: `${eu(sales)} ÷ ${f2(units)}`, ans: r2(sp), show: r2(sp), hint: "Sales ÷ units." },
      { t: "Variable cost per unit", d: `Total variable costs ${eu(vc)} ÷ ${f2(units)}`, ans: r2(v), show: r2(v), hint: "Only the VARIABLE costs." },
      { t: "Contribution per unit", d: "Selling price − variable cost", ans: r2(c), show: r2(c), hint: "SP − VC." },
      { t: "Fixed costs", d: "Everything that isn't variable", ans: fc, show: fc, hint: "Total costs − variable costs." },
      { t: "Breakeven (units)", d: `${eu(fc)} ÷ ${f2(r2(c))} (round UP)`, ans: Math.ceil(bep - 1e-9), show: Math.ceil(bep - 1e-9), tol: 1, hint: "Fixed costs ÷ contribution per unit." },
      { t: "Breakeven (€)", d: "Breakeven units × selling price (or fixed ÷ C/S ratio)", ans: r2(bep * sp), show: r2(bep * sp), tol: Math.max(1, sp), hint: "Units × price." },
      { t: `Units for a ${prPct}% profit increase`, d: `(Fixed ${eu(fc)} + target profit ${eu(profit * (1 + prPct / 100))}) ÷ contribution`, ans: Math.ceil(tgt - 1e-9), show: Math.ceil(tgt - 1e-9), tol: 1, hint: "Add the target profit to the fixed costs first." }];
    return { side: () => `<div class="box">${FIG.breakeven()}</div>`, formula: "BEP units = fixed costs ÷ contribution per unit · Target units = (fixed + target profit) ÷ contribution", given: [name], steps: steps.concat(extra || []) }; };
  return { examples: [ex("Mitel 2023/24", mk("Mitel: 15,000 units, sales €1,080,000", 1080000, 15000, 522000, 458000, 10)), ex("Black 2024/25", mk("Black: 80,000 units, sales €1,000,000", 1000000, 80000, 680000, 92000, 20, [{ t: "What-if profit", d: "Price €11.50, units 88,000, VC €8.00, fixed +20% = €110,400", ans: 197600, show: 197600, hint: "(11.50 − 8.00) × 88,000 − 110,400." }]))] }; };
CALC.funcbud = () => ({ examples: [ex("Roscoff 2024/25", () => ({ formula: "Production = sales + closing stock − opening stock · Purchases = usage + closing − opening", given: ["X: sell 10,000 @ €100", "Y: sell 5,000 @ €150", "X stock 100 → 200", "Y stock 280 → 320"], steps: [
  { t: "Sales budget (€)", d: "10,000 × 100 + 5,000 × 150", ans: 1750000, show: 1750000, hint: "Units × price for each model." },
  { t: "Production: Model X", d: "10,000 + 200 closing − 100 opening", ans: 10100, show: 10100, hint: "Sales + closing − opening." },
  { t: "Production: Model Y", d: "5,000 + 320 − 280", ans: 5040, show: 5040, hint: "Same formula." },
  { t: "Material A usage (kg)", d: "X: 10,100 × 2 + Y: 5,040 × 4", ans: 40360, show: 40360, hint: "Use PRODUCTION units, not sales." },
  { t: "Material A purchases (kg)", d: "Usage 40,360 + closing 550 − opening 500", ans: 40410, show: 40410, hint: "Usage + closing − opening." },
  { t: "Material A purchases (€)", d: "40,410 kg × €4", ans: 161640, show: 161640, hint: "Kg × cost per kg." },
  { t: "Labour: Dept 1 hours", d: "X: 10,100 × 2 + Y: 5,040 × 3", ans: 35320, show: 35320, hint: "Production units × hours each." },
  { t: "Labour: Dept 1 cost", d: "35,320 × €14", ans: 494480, show: 494480, hint: "Hours × rate." }] }))] });

/* ================= Financial Accounting Fundamentals ================= */
CALC.ratios = () => { const mk = (name, s, g, o, c, rcv, pay, ca, cl) => () => { const cos = s - g, avg = (o + c) / 2, purch = cos - o + c;
    return { formula: "GP% = GP ÷ sales · Inventory turnover = COS ÷ average inventory · Current = CA ÷ CL · Acid test = (CA − inventory) ÷ CL · Days = balance ÷ credit sales or purchases × 365", given: [name], steps: [
      { t: "Gross profit %", d: `${f2(g)} ÷ ${f2(s)} × 100 (2 d.p.)`, ans: r2(g / s * 100), show: r2(g / s * 100), tol: 0.011, hint: "GP ÷ sales × 100." },
      { t: "Cost of sales", d: "Sales − gross profit", ans: cos, show: cos, hint: "Sales minus GP." },
      { t: "Average inventory", d: `(${f2(o)} + ${f2(c)}) ÷ 2`, ans: avg, show: avg, hint: "Opening + closing, halved." },
      { t: "Inventory turnover (times)", d: "COS ÷ average inventory (2 d.p.)", ans: r2(cos / avg), show: r2(cos / avg), tol: 0.011, hint: "How many times stock is sold and replaced." },
      { t: "Current ratio", d: `${f2(ca)} ÷ ${f2(cl)} (2 d.p.) : 1`, ans: r2(ca / cl), show: r2(ca / cl), tol: 0.011, hint: "CA ÷ CL. About 2:1 is comfortable." },
      { t: "Acid test", d: `(${f2(ca)} − ${f2(c)}) ÷ ${f2(cl)} (2 d.p.) : 1`, ans: r2((ca - c) / cl), show: r2((ca - c) / cl), tol: 0.011, hint: "Leave out inventory. About 1:1 is safe." },
      { t: "Receivables days", d: `${f2(rcv)} ÷ ${f2(s)} × 365 (2 d.p.)`, ans: r2(rcv / s * 365), show: r2(rcv / s * 365), tol: 0.02, hint: "All sales are on credit." },
      { t: "Credit purchases", d: `COS − opening + closing inventory`, ans: purch, show: purch, hint: "Rearrange COS = opening + purchases − closing." },
      { t: "Payables days", d: `${f2(pay)} ÷ ${f2(purch)} × 365 (2 d.p.)`, ans: r2(pay / purch * 365), show: r2(pay / purch * 365), tol: 0.02, hint: "Payables ÷ credit purchases × 365." }] }; };
  return { examples: [ex("Store A 2023/24", mk("Furniture Store A", 2367000, 1656900, 248900, 380000, 205000, 320000, 730000, 355000)), ex("Store B 2023/24", mk("Furniture Store B", 2678000, 1488500, 285000, 390000, 190000, 275000, 647000, 284000)), ex("Joe Fixer 2025", mk("Joe Fixer, year to 30/04/25", 142690, 98600, 10000, 12000, 3000, 7900, 23500, 7900))] }; };
const CH = ["Control account only", "Schedule (list) only", "Both"];
CALC.ctrl = () => ({ examples: [
  ex("Payables: Ellen Roche", () => ({ formula: "Daybook or total errors → control account · Personal-account or listing errors → schedule · Missed completely → both", given: ["Control: Cr 62,890, Dr 428 (net 62,462)"], steps: [
    { t: "(i) Invoice correct in the daybook, posted to Larry Ryan as 4,890 not 4,980", d: "Which needs fixing?", choices: CH, ans: CH[1], done: "Schedule only: +90 to Larry Ryan.", hint: "The daybook (which feeds the control) was right." },
    { t: "(ii) Discount received of 321 left out completely", d: "Which needs fixing?", choices: CH, ans: CH[2], done: "Both: Dr control 321, and reduce the schedule by 321. (Discount allowed is receivables, so ignore it.)", hint: "Missed entirely = missed everywhere." },
    { t: "(v) Cheque correct in the cheque book, credited to Joe Foley as 249 instead of debited 2,490", d: "Which needs fixing?", choices: CH, ans: CH[1], done: "Schedule only: −2,739 (undo the 249 credit and post the 2,490 debit).", hint: "The cash book was right." },
    { t: "(vi) Invoice of 5,779 entered twice in the daybook, and debited to Ray Daly as 579", d: "Which needs fixing?", choices: CH, ans: CH[2], done: "Both: Dr control 5,779; schedule +6,358 (+579 + 5,779).", hint: "The daybook AND the personal account are wrong." },
    { t: "Adjusted control account balance", d: "62,462 − 321 + 60.40 (restocking charge) + 189 (refund) − 5,779", ans: 56611.4, show: 56611.4, hint: "Credits increase payables, debits reduce them." },
    { t: "Original schedule total", d: "Adjusted balance 56,611.40 minus the net schedule changes (+2,407.40)", ans: 54204, show: 54204, hint: "Work backwards: original + changes = adjusted." }] })),
  ex("Receivables: Shirley Fahy", () => ({ formula: "Same rules, mirror image: receivables are DEBIT balances", given: ["Control: Dr 79,554, Cr 129 (net 79,425)"], steps: [
    { t: "(i) Invoice of 3,498 entered in the daybook as 3,948, and credited to the customer as 3,948", d: "Which needs fixing?", choices: CH, ans: CH[2], done: "Both: Cr control 450; schedule +7,446 (+3,948 + 3,498).", hint: "Both the daybook and the personal account are wrong." },
    { t: "(iii) A debit balance of 1,980 left off the list", d: "Which needs fixing?", choices: CH, ans: CH[1], done: "Schedule only: +1,980.", hint: "The books are fine; the list missed it." },
    { t: "(v) Refund cheque of 37 only entered in the personal ledger", d: "Which needs fixing?", choices: CH, ans: CH[0], done: "Control only: Dr 37.", hint: "Which side already has it?" },
    { t: "(vii) Interest of 85 only entered in the customer's account", d: "Which needs fixing?", choices: CH, ans: CH[0], done: "Control only: Dr 85.", hint: "The personal account already has it." },
    { t: "Adjusted control account balance", d: "79,425 − 450 − 387 + 37 + 125 + 85", ans: 78835, show: 78835, hint: "Debits increase receivables, credits reduce them." },
    { t: "Original schedule total", d: "Adjusted 78,835 minus the net schedule changes (+6,609)", ans: 72226, show: 72226, hint: "Work backwards." }] }))] });
CALC.bankrec = () => ({ examples: [ex("Rose Beary 2024/25", () => ({ formula: "Fix the bank ACCOUNT first (items and errors only on the statement) · Then reconcile: statement + outstanding lodgements − unpresented cheques = adjusted account", given: ["Bank account balance €8,504 Dr", "Statement balance €3,806"], steps: [
  { t: "Lodgement 389 difference", d: "Account 1,239, statement 1,329. The statement is right.", ans: 90, show: 90, hint: "Add the 90 to the account." },
  { t: "Cheque 921 difference", d: "Account 397, statement 977", ans: -580, show: -580, hint: "The payment was bigger: reduce the account by 580." },
  { t: "Statement-only items", d: "Bank charges 33, returned (dishonoured) cheque 870, credit transfer 641: net effect", ans: -262, show: -262, hint: "−33 − 870 + 641." },
  { t: "Adjusted bank account", d: "8,504 + 90 − 88 (lodgement 390) − 580 + 90 (cheque 925) − 262", ans: 7754, show: 7754, hint: "Apply every correction." },
  { t: "Outstanding lodgements", d: "In the account, not on the statement: 392 (1,856) + 393 (4,720)", ans: 6576, show: 6576, hint: "Lodgements the bank hasn't recorded yet." },
  { t: "Unpresented cheques", d: "Cheques 924 (1,888) + 926 (740)", ans: 2628, show: 2628, hint: "Cheques written but not yet cashed." },
  { t: "Reconciled balance", d: "3,806 + 6,576 − 2,628", ans: 7754, show: 7754, hint: "It must equal the adjusted account." }] }))] });
CALC.rentrates = () => ({ examples: [ex("Mr Cook 2023/24", () => ({ side: () => `<div class="box">${FIG.taccount()}</div>`, formula: "Charge to P&L = the cost for the 12 months of the accounting year, whatever was actually paid", given: ["Year 1 May 2023 – 30 Apr 2024", "Rates prepaid b/f €5,000 (4 months)", "Rent accrued b/f €3,600 (2 months)"], steps: [
  { t: "Old rates per month", d: "€5,000 ÷ 4 months", ans: 1250, show: 1250, hint: "The prepayment covered 4 months." },
  { t: "New rates per month (from 1 Oct)", d: "(1,250 × 12 + 3,000) ÷ 12", ans: 1500, show: 1500, hint: "Annual rate up by €3,000." },
  { t: "Rates charge for the year", d: "May–Sep 5 × 1,250 + Oct–Apr 7 × 1,500", ans: 16750, show: 16750, hint: "Count the months at each rate." },
  { t: "Rates prepaid c/f", d: "Paid to 31 Aug 2024: May–Aug 4 × 1,500", ans: 6000, show: 6000, hint: "Months paid for beyond 30 April." },
  { t: "Rent charge for the year", d: "Old rent 3,600 ÷ 2 = 1,800/month. May–Dec 8 × 1,800 + Jan–Apr 4 × 2,000", ans: 22400, show: 22400, hint: "Rent rose by 2,400 a year (200/month) from January." },
  { t: "Rent accrued c/f", d: "Paid only to 28 Feb: Mar–Apr 2 × 2,000", ans: 4000, show: 4000, hint: "Months used but not yet paid." },
  { t: "Total to P&L", d: "16,750 + 22,400", ans: 39150, show: 39150, hint: "Rates + rent." }] }))] });
CALC.finacc = () => ({ examples: [
  ex("Mark Lynch 2024/25", () => ({ formula: "Every adjustment hits TWO places: the P&L and the statement of financial position", steps: [
    { t: "Net sales", d: "Sales 890,800 − returns in 19,400", ans: 871400, show: 871400, hint: "Returns inwards come off sales." },
    { t: "Closing inventory", d: "67,500, but stock costing 2,380 is now worth only 845", ans: 65965, show: 65965, hint: "Lower of cost and NRV: take off the 1,535 loss." },
    { t: "Cost of sales", d: "Opening 36,000 + purchases 224,789 − returns out 4,870 + carriage in (70% × 30,000) − closing 65,965", ans: 210954, show: 210954, hint: "Carriage IN goes into cost of sales." },
    { t: "Gross profit", d: "871,400 − 210,954", ans: 660446, show: 660446, hint: "Net sales − COS." },
    { t: "Loan interest for the year", d: "120,000 × 6.25%. Paid 4,970, so the rest is accrued.", ans: 7500, show: 7500, hint: "Charge the full year's interest." },
    { t: "Depreciation of motor vehicles", d: "12.5% reducing balance: 12.5% × (44,000 − 14,000)", ans: 3750, show: 3750, hint: "Reducing balance = % of NET book value." },
    { t: "Increase in allowance for receivables", d: "3% × 44,540 = 1,336.20, less the existing 485", ans: 851.2, show: 851.2, hint: "Only the INCREASE goes to the P&L." },
    { t: "Net profit", d: "GP + discount received 1,890 + investment income 187.50 − expenses 579,746.20", ans: 82777.3, show: 82777.3, tol: 0.06, hint: "PAYE/PRSI/USC is a liability (credit balance), not an expense." },
    { t: "Current liabilities", d: "Payables 8,991 + stationery invoice 1,300 + light & heat due 285 + loan interest due 2,530 + PAYE 35,900", ans: 49006, show: 49006, hint: "Accruals and the omitted invoice are liabilities too." },
    { t: "Closing capital", d: "40,000 + net profit 82,777.30 − drawings 52,000", ans: 70777.3, show: 70777.3, tol: 0.06, hint: "Capital + profit − drawings. It equals net assets." }] })),
  ex("Jim Hayes 2023/24", () => ({ formula: "Watch VAT and PAYE: both are CREDIT balances (liabilities)", steps: [
    { t: "Net sales", d: "963,998 − 26,760", ans: 937238, show: 937238, hint: "Sales − returns in." },
    { t: "Cost of sales", d: "75,475 + 304,980 − 11,880 + carriage in (65% × 36,700) − drawings of stock 2,450 − closing 102,600", ans: 287380, show: 287380, hint: "Goods taken for personal use come OFF purchases." },
    { t: "Insurance expense", d: "31,750 paid for 15 months: charge 12 months", ans: 25400, show: 25400, hint: "31,750 ÷ 15 × 12. The other 6,350 is prepaid." },
    { t: "Salaries and wages", d: "321,756 + 26,900 owing", ans: 348656, show: 348656, hint: "Add the accrual." },
    { t: "Net profit", d: "GP 649,858 + discount received 3,600 + investment income 125 − expenses 642,280.15", ans: 11302.85, show: 11302.85, tol: 0.06, hint: "Don't include VAT or PAYE as expenses." },
    { t: "Closing capital", d: "170,000 + 11,302.85 − drawings (82,000 + 2,450)", ans: 96852.85, show: 96852.85, tol: 0.06, hint: "Stock taken counts as drawings." }] }))] });

/* ================= Macroeconomics ================= */
CALC.mult = () => { const mk = (label, mps, mpm, mpt, inj) => () => { const lk = r2(mps + mpm + mpt), m = 1 / lk;
    return { formula: "Multiplier = 1 ÷ (MPS + MPM + MPT) · Change in income = injection × multiplier", given: [label], steps: [
      { t: "Total leakages", d: `MPS ${mps} + MPM ${mpm} + MPT ${mpt}`, ans: lk, show: lk, hint: "If you're given the MPC, MPS = 1 − MPC." },
      { t: "Multiplier", d: `1 ÷ ${lk} (2 d.p.)`, ans: r2(m), show: r2(m), tol: 0.011, hint: "One over the leakages." },
      { t: "Increase in national income (€bn)", d: `€${inj}bn × ${f2(r2(m))}`, ans: r2(inj * m), show: r2(inj * m), tol: 0.06, hint: "Injection × multiplier." }] }; };
  return { examples: [ex("2023/24: MPC 0.85", mk("€12bn injection, MPC 0.85 (so MPS 0.15), MPM 0.2, MPT 0.4", 0.15, 0.2, 0.4, 12)), ex("2024/25: MPS 0.1", mk("€11bn injection, MPS 0.1, MPM 0.3, MPT 0.2", 0.1, 0.3, 0.2, 11))],
    gen: () => { const s = R(1, 3) / 10, mm = R(1, 4) / 10, t = R(1, 4) / 10, inj = R(2, 20); return mk(`€${inj}bn injection, MPS ${s}, MPM ${mm}, MPT ${t}`, s, mm, t, inj)(); } }; };
CALC.gdp = () => ({ examples: [ex("Ireland 2023 (2024/25)", () => ({ formula: "GDP = C + I + G + X − M · GNP = GDP + net factor income from abroad", given: ["C 153", "I 118", "G 53", "X 689", "M 521", "NFI −122 (€bn)"], steps: [
  { t: "GDP at market prices", d: "153 + 118 + 53 + 689 − 521", ans: 492, show: 492, hint: "Add spending, subtract imports." },
  { t: "GNP at market prices", d: "492 + (−122)", ans: 370, show: 370, hint: "Ireland's NFI is negative: multinational profits flow out." },
  { t: "Why is Ireland's GNP so much lower?", d: "", choices: ["Multinationals send profits home", "Irish people earn more abroad"], ans: "Multinationals send profits home", done: "Profits of foreign multinationals are counted in GDP but leave the country, so GNP (and GNI*) is a better measure for Ireland.", hint: "NFI is negative." }] }))] });
})();
