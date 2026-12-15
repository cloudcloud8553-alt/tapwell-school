// Cost Accounting Fundamentals (ACCT06069): Summer 2023/24 and 2024/25, Gillian Cunneen
const Y = (q, l, m, t, ans, pts) => Object.assign({ q, l, m, t }, ans ? { ans } : {}, pts ? { pts } : {});
const tbl = rows => `<table>${rows.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
const stems = {
  "2324": {
    1: "A business making a single product has prepared cost budgets for three possible sales volumes." + tbl([["", "40,000 units", "50,000 units", "60,000 units"], ["Direct materials", "400,000", "500,000", "600,000"], ["Direct labour", "240,000", "300,000", "360,000"], ["Production overheads", "280,000", "300,000", "320,000"], ["Marketing overheads", "200,000", "230,000", "260,000"], ["Administration overheads", "100,000", "100,000", "100,000"], ["Total cost", "1,220,000", "1,430,000", "1,640,000"], ["Profit", "180,000", "320,000", "460,000"], ["Sales", "1,400,000", "1,750,000", "2,100,000"]]),
    2: "The Perfect Mix Limited makes paint through two processes.\nProcess A: direct materials 40,000 litres @ €5; conversion costs €51,000; normal loss 5% of input; output to Process B 37,000 litres; no WIP; losses scrap at €2.00 per litre.\nProcess B: materials added 10,000 litres @ €2.50; conversion costs €9,450; normal loss 5% of input; transfers to finished goods 42,650 litres; no WIP; losses scrap at €3.00 per litre.",
    3: "Mitel Limited makes and sells 15,000 units. Budget for 2024: sales €1,080,000; manufacturing €600,000; selling and distribution €300,000; administrative €80,000; profit €100,000. 50% of manufacturing, 70% of selling and distribution and 15% of administrative costs are variable."
  },
  "2425": {
    1: "Roscoff Limited makes Model X and Model Y dog crates." + tbl([["", "Model X", "Model Y"], ["Budgeted sales (units)", "10,000", "5,000"], ["Selling price", "€100", "€150"], ["Material A per unit (€4/kg)", "2 kg", "4 kg"], ["Material B per unit (€6/kg)", "3 kg", "2 kg"], ["Dept 1 hours (€14/hr)", "2", "3"], ["Dept 2 hours (€16/hr)", "2", "4"], ["Opening / closing inventory", "100 / 200 units", "280 / 320 units"]]) + "Material A opening 500 kg, closing 550 kg. Material B opening 650 kg, closing 750 kg.",
    2: "TK Limited makes paint stripper (March): input materials 40,000 litres €152,000; direct labour €48,000; production overhead €52,500; normal loss 10% of input; actual output 30,000 litres; loss scraps at €2 per unit; closing WIP 5,000 litres, 100% complete for materials and 50% for conversion.",
    3: "Black Limited makes plastic lunch boxes. Budget 2025: sales 80,000 units €1,000,000; direct material €290,000 (100% variable); direct labour €240,000 (100% variable); production overhead €100,000 (€60,000 variable, €40,000 fixed); administration €62,000 (€42,000 variable, €20,000 fixed); selling overhead €80,000 (60% variable); profit €228,000."
  }
};
const parts = [
  /* ---------- budgeting ---------- */
  { id: "highlow", a: "bud", n: "Classify costs as fixed or variable (high-low)", k: "calc",
    learn: { calc: "highlow", hook: "<b>Change in cost ÷ change in units = variable cost per unit.</b> Whatever's left over is fixed." },
    pts: ["High-low method used", "Direct materials and labour: variable", "Production overhead split (€2/unit + €200,000)", "Marketing split (€3/unit + €80,000)", "Admin: fixed", "Workings shown"],
    y: { "2324": Y(1, "a", 25, "Classify all costs into fixed and variable (including all relevant calculations).", "DM €10/unit · DL €6/unit · production OH €2/unit + €200,000 fixed · marketing €3/unit + €80,000 · admin €100,000 fixed") } },
  { id: "flex", a: "bud", n: "Flex a budget to a new activity level", k: "steps",
    learn: { list: [["Split each cost", "Use the high-low results: variable per unit and fixed amount."], ["Variable costs × new units", "DM 10 × 70,000 = 700,000; DL 420,000; production OH variable 140,000; marketing variable 210,000."], ["Add fixed costs unchanged", "Production 200,000, marketing 80,000, admin 100,000."], ["Sales at the new level", "Selling price €35 × 70,000 = 2,450,000."], ["Profit", "2,450,000 − 1,850,000 = €600,000."]],
      calc: "highlow", hook: "<b>Variable costs move with units. Fixed costs stay put.</b>" },
    pts: ["Variable costs at 70,000 units", "Fixed costs unchanged", "Total cost €1,850,000", "Sales €2,450,000", "Profit €600,000"],
    y: { "2324": Y(1, "b", 12, "Prepare a budget flexed to an activity level of 70,000 units.", "Costs: DM 700,000 · DL 420,000 · production OH 340,000 · marketing 290,000 · admin 100,000 = 1,850,000 · sales 2,450,000 · profit 600,000") } },
  { id: "budadv", a: "bud", n: "Advantages of budgeting", k: "points",
    learn: { letters: [["P", "Planning", "Forces managers to think ahead and set targets.", ""], ["C", "Control", "Compare actual to budget and act on variances.", ""], ["Co", "Coordination", "Gets departments working to the same plan.", "Production budget matches the sales budget"], ["Cm", "Communication", "Tells staff what's expected of them.", ""], ["M", "Motivation", "Clear targets give people something to aim for.", ""], ["R", "Responsibility", "Each manager is accountable for their own budget.", ""]],
      hook: "<b>Plan, Control, Coordinate, Communicate, Motivate.</b>" },
    pts: ["Planning", "Control (variances)", "Coordination", "Communication / motivation / responsibility"],
    y: { "2324": Y(1, "c", 8, "Outline FOUR advantages of budgeting.") } },
  { id: "zbb", a: "bud", n: "Zero-based budgeting", k: "def",
    learn: { text: "Zero-based budgeting starts <mark>every budget from zero</mark> each period. Every cost has to be <mark>justified from scratch</mark>, instead of just adding a % to last year.",
      extra: ["<b>Advantage:</b> cuts out waste and old spending habits.", "<b>Disadvantage:</b> very time-consuming and expensive to prepare, and managers may lack the skills to justify everything."],
      hook: "<b>Zero = start from nothing, justify everything.</b>" },
    pts: ["Starts from zero each period", "Every cost must be justified", "One disadvantage (time-consuming / costly)"],
    y: { "2324": Y(1, "d", 5, "Outline what is meant by ‘Zero-based Budgeting’ and provide a disadvantage of it.") } },
  { id: "funcbud", a: "bud", n: "Functional budgets: sales, production, materials, labour", k: "calc",
    learn: { calc: "funcbud", hook: "<b>Sales → Production → Materials usage → Materials purchases → Labour.</b> Production = sales + closing − opening." },
    pts: ["Sales budget in units and €", "Production budget (stock adjusted)", "Materials usage from PRODUCTION units", "Materials purchases (stock adjusted) in kg and €", "Labour budget in hours and €"],
    y: { "2425": Y(1, "a", 42, "Prepare: (i) Sales budget in units and euro; (ii) Production budget; (iii) Materials usage budget; (iv) Materials purchases budget; (v) Labour budget.", "Sales €1,750,000 · production X 10,100, Y 5,040 · usage A 40,360 kg, B 40,380 kg · purchases A 40,410 kg (€161,640), B 40,480 kg (€242,880) · labour Dept 1 35,320 hrs (€494,480), Dept 2 40,360 hrs (€645,760)") } },
  { id: "compbud", a: "bud", n: "Computerised vs manual budgeting", k: "points",
    learn: { letters: [["1", "Speed", "Spreadsheets recalculate instantly.", ""], ["2", "Accuracy", "Fewer arithmetic errors.", ""], ["3", "What-if analysis", "Change one figure and see the effect straight away.", "Sales down 10%?"], ["4", "Easy to update and share", "One file, linked budgets, quick reports and charts.", ""]],
      hook: "<b>Faster, fewer errors, what-if, easy to share.</b>" },
    pts: ["Speed", "Accuracy", "What-if / sensitivity analysis", "Easier to update and share"],
    y: { "2425": Y(1, "b", 8, "List FOUR advantages of using a computerised system over a manual system for budgeting.") } },

  /* ---------- process costing ---------- */
  { id: "process", a: "proc", n: "Process account", k: "calc",
    learn: { calc: "process", hook: "<b>Normal loss at scrap value. Everything else at cost per unit.</b> Cost per unit = (cost − scrap of normal loss) ÷ (input − normal loss)." },
    pts: ["Inputs: materials and conversion costs", "Normal loss at scrap value", "Cost per unit correct", "Abnormal loss/gain at cost per unit", "Transfer out at cost per unit", "Both sides balance (litres and €)"],
    y: { "2324": Y(2, "a(i)", 32, "Prepare the Process Account for Process A and Process B.", "A: cost/litre €6.50, abnormal loss 1,000 L (€6,500), transfer 37,000 L (€240,500) · B: cost/litre €6.00, abnormal loss 2,000 L (€12,000), to finished goods 42,650 L (€255,900)"),
      "2425": Y(2, "a(i)", 32, "Prepare the Process Account.", "EU materials 36,000, conversion 33,500 · €4 + €3 = €7/litre · output €210,000 · abnormal loss 1,000 L €7,000 · closing WIP €27,500 · normal loss scrap €8,000") } },
  { id: "abnorm", a: "proc", n: "Abnormal gain/loss account", k: "steps",
    learn: { list: [["Debit the abnormal loss", "From each process account, at full cost per unit (A €6,500 + B €12,000)."], ["Credit its scrap value", "The lost units can still be sold as scrap (A 1,000 × €2 + B 2,000 × €3 = €8,000)."], ["Balance to P&L", "The rest is a cost written off: €10,500. (An abnormal GAIN works the other way round.)"]],
      hook: "<b>Loss in at cost, scrap out, the rest hits profit.</b>" },
    pts: ["Abnormal loss debited at cost", "Scrap value credited", "Balance to P&L"],
    y: { "2324": Y(2, "a(ii)", 6, "Prepare the Abnormal Gain/Loss Account.", "Dr Process A 6,500 + Process B 12,000 · Cr Scrap 8,000 · P&L 10,500"), "2425": Y(2, "a(ii)", 6, "Prepare the Abnormal Gain/Loss Account.", "Dr Process 7,000 · Cr Scrap 2,000 · P&L 5,000") } },
  { id: "scrap", a: "proc", n: "Scrap account", k: "steps",
    learn: { list: [["Debit normal loss scrap", "From the process accounts (A €4,000 + B €7,050)."], ["Debit abnormal loss scrap", "From the abnormal loss account (€8,000)."], ["Credit cash/bank", "The total actually received from selling the scrap (€19,050)."]],
      hook: "<b>All lost units end up sold for scrap: in from both, out to cash.</b>" },
    pts: ["Normal loss scrap value", "Abnormal loss scrap value", "Cash received / balance"],
    y: { "2324": Y(2, "a(iii)", 6, "Prepare the Scrap Account.", "Dr normal loss 4,000 + 7,050, abnormal loss 8,000 = 19,050 · Cr Bank 19,050"), "2425": Y(2, "a(iii)", 6, "Prepare the Scrap Account.", "Dr normal loss 8,000 + abnormal loss 2,000 · Cr Bank 10,000") } },
  { id: "procdef", a: "proc", n: "What process costing is", k: "def",
    learn: { text: "Process costing is used where <mark>identical units</mark> are made in a <mark>continuous flow</mark> through a series of processes. Costs are collected <mark>per process</mark> and shared equally across the units produced.",
      extra: ["Output of one process becomes the input of the next.", "Losses (evaporation, waste) are normal in these industries.", "<b>Industries:</b> paint, oil refining, chemicals, brewing, food and drink, cement, paper."],
      hook: "<b>Same product, poured through stages.</b>" },
    pts: ["Identical units, continuous production", "Costs collected per process, averaged per unit", "Example industry"],
    y: { "2324": Y(2, "b", 6, "Define what is meant by “Process Costing” and give an example of an industry that would use it."), "2425": Y(2, "b", 6, "Briefly explain what you understand by the term Process Costing, and list areas where it may be used.") } },

  /* ---------- marginal costing ---------- */
  { id: "mcs", a: "mc", n: "Marginal costing statement", k: "calc",
    learn: { table: [["Line", "Mitel 2023/24", "Per unit"], ["Sales (15,000)", "1,080,000", "72.00"], ["Less variable costs", "(522,000)", "(34.80)"], ["Contribution", "558,000", "37.20"], ["Less fixed costs", "(458,000)", ""], ["Profit", "100,000", ""]], calc: "breakeven",
      hook: "<b>Sales − variable costs = contribution − fixed costs = profit.</b> Show totals AND per unit." },
    pts: ["Variable costs split out correctly", "Contribution", "Fixed costs", "Profit agrees with the budget", "Per-unit column"],
    y: { "2324": Y(3, "a", 10, "Prepare a Marginal Costing Statement.", "Sales 1,080,000 − VC 522,000 = contribution 558,000 (€37.20/unit) − fixed 458,000 = profit 100,000"), "2425": Y(3, "a", 12, "Prepare a Marginal Costing Statement.", "Sales 1,000,000 − VC 680,000 = contribution 320,000 (€4/unit) − fixed 92,000 = profit 228,000") } },
  { id: "bep", a: "mc", n: "Breakeven point in units and value", k: "calc",
    learn: { calc: "breakeven", fig: "breakeven", hook: "<b>BEP = fixed costs ÷ contribution per unit.</b> Value = units × price." },
    pts: ["Formula", "BEP in units", "BEP in €"],
    y: { "2324": Y(3, "b", 10, "Calculate the breakeven point in units and value.", "458,000 ÷ 37.20 = 12,312 units · €886,452"), "2425": Y(3, "b", 10, "Calculate the breakeven point in units and value.", "92,000 ÷ 4 = 23,000 units · €287,500") } },
  { id: "target", a: "mc", n: "Units needed for a target profit", k: "calc",
    learn: { calc: "breakeven", hook: "<b>(Fixed costs + target profit) ÷ contribution per unit.</b>" },
    pts: ["Target profit worked out", "Formula", "Units (rounded up)"],
    y: { "2324": Y(3, "c", 10, "Calculate the number of units that must be sold to achieve a 10% increase in profits.", "(458,000 + 110,000) ÷ 37.20 = 15,269 units"), "2425": Y(3, "c", 10, "Calculate the number of units that must be sold to achieve a 20% increase in profits.", "(92,000 + 273,600) ÷ 4 = 91,400 units") } },
  { id: "whatif", a: "mc", n: "What-if: changing prices and costs", k: "steps",
    learn: { list: [["Work out the new figures", "New selling price, variable cost per unit, fixed costs and units: each part of the question changes one."], ["New contribution per unit", "New price − new variable cost."], ["Then either…", "Profit = contribution × units − fixed costs, or units = (fixed + target profit) ÷ contribution."]], calc: "breakeven",
      hook: "<b>Treat each part separately, starting from the ORIGINAL budget.</b>" },
    pts: ["New fixed costs", "New variable cost / price per unit", "New contribution per unit", "Correct answer"],
    y: { "2324": Y(3, "d", 10, "Calculate the units needed for a profit of €150,000 if fixed costs rise by 10% and variable costs per unit fall by €1.80.", "Fixed 503,800 · contribution 37.20 + 1.80 = 39 · (503,800 + 150,000) ÷ 39 = 16,765 units"),
      "2425": Y(3, "d", 12, "Prepare a marginal costing statement for: selling price down €1, units up 10%, variable cost down €0.50 per unit, fixed costs up 20%.", "88,000 units × (11.50 − 8.00) = 308,000 − fixed 110,400 = profit €197,600") } },
  { id: "mos", a: "mc", n: "Margin of safety", k: "def",
    learn: { text: "The margin of safety is <mark>how far sales can fall before the business makes a loss</mark>: <mark>budgeted sales − breakeven sales</mark>.", formula: "MOS = budgeted sales − breakeven sales (units or €), or ÷ budgeted sales × 100 as a %", fig: "breakeven",
      extra: ["Mitel: 15,000 − 12,312 = 2,688 units (17.9%).", "Black: 80,000 − 23,000 = 57,000 units (71.25%).", "A bigger margin means less risk."],
      hook: "<b>The cushion between where you are and breakeven.</b>" },
    pts: ["Definition: budgeted sales − breakeven", "Formula, in units / € / %", "Meaning: how far sales can drop before a loss", "Example worked from the question"],
    y: { "2324": Y(3, "e", 10, "Explain what is meant by the term ‘Margin of Safety’ in relation to breakeven analysis."), "2425": Y(3, "e", 6, "Explain what the Margin of safety means.") } }
];
const P = (id, label, short) => ({ id, label, short, sitting: "Summer", examiner: "Gillian Cunneen", mins: 90, answer: 2, rule: "Answer 2 of 3", qs: Object.fromEntries([1, 2, 3].map(n => [n, { total: 50, stem: stems[id][n] }])) });
module.exports = {
  slug: "cost-accounting-fundamentals",
  format: "1.5 hours · answer 2 of 3 · 50 marks each", minPerMark: 0.9,
  intro: "The same three questions came up both years: budgeting, process costing and marginal costing (breakeven). Process costing and breakeven are pure method with almost no theory, so learn those two and you've got the paper.",
  areas: [{ id: "mc", name: "Marginal costing and breakeven", letter: "B", color: "coral" }, { id: "proc", name: "Process costing", letter: "P", color: "sky" }, { id: "bud", name: "Budgeting", letter: "€", color: "mint" }],
  papers: [P("2324", "2023/24", "23/24"), P("2425", "2024/25", "24/25")],
  parts
};
