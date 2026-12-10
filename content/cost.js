// Source for data/cost-accounting-core.json
const tw = (head, rows) => `<div class="tablewrap"><table><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

const notes = {
class: `
<p>Costs are classified by <span class="k">nature</span> (materials, labour, expenses), <span class="k">behaviour</span> (fixed, variable, semi-variable) and <span class="k">function</span> (production, administration, selling and distribution).</p>
<ul><li><b>Direct</b> costs can be traced to a unit (direct materials, direct labour, direct expenses). <b>Indirect</b> costs can't, so they're overheads.</li>
<li><b>Prime cost</b> = all direct costs. <b>Conversion cost</b> = direct labour + direct expenses + production overheads.</li>
<li><b>Product costs</b> (materials, labour, factory overheads) vs <b>period costs</b> (marketing, admin).</li>
<li><b>Fixed</b>: constant within the relevant range (depreciation, rent). <b>Variable</b>: change with activity (materials). <b>Mixed / semi-variable</b>: both (phone: line rental + calls).</li>
<li><b>Sunk</b> costs are already incurred and unrecoverable, so they're irrelevant to decisions. <b>Opportunity</b> cost is the benefit forgone. <b>Relevant</b> costs are future and differ between options.</li>
<li><b>Cost centre</b>: a location or function costs are collected for (a department). <b>Cost unit</b>: a unit of product or service costed (a widget, a batch).</li></ul>`,
price: `
<div class="formula">Direct materials
+ Direct labour
+ Direct expenses
= PRIME COST
+ Production overheads
= PRODUCTION COST
+ Administration overheads
+ Selling & distribution overheads
= TOTAL COST
+ Profit (mark-up on total cost)
= SELLING PRICE</div>
<p><span class="k">TUS Widget (Q1):</span> materials 3m × €5 = 15 · labour: machine ½ hr × €20 = 10 + man 3 hrs × €12 = 36 · direct expenses 8 → <b>prime cost 69</b>. Production OH 20% of prime = 13.80 → <b>production cost 82.80</b>. Admin 10% of production = 8.28, S&amp;D 12.5% of production = 10.35 → <b>total cost 101.43</b>. Profit 25% = 25.36 → <b>selling price €126.79</b>.</p>
<div class="trap"><b>Trap:</b> read what each % is "of": prime cost, production cost, direct labour, materials, or a rate per machine hour. Each question mixes them on purpose.</div>
<p><span class="k">Production overheads:</span> factory rent, insurance, light and heat, rates, security, supervisors' wages, factory depreciation. <span class="k">Admin:</span> stationery, computers, postage, audit fees, clerical and managers' wages. <span class="k">S&amp;D:</span> sales wages, advertising, commission, discounts, transport, customs.</p>`,
inv: `
<p><span class="k">Why hold inventory:</span> meet expected demand, buffer between processes, cover future shortages, bulk discounts, seasonal swings, smooth production, maturing (cheese, alcohol), hedge against inflation.</p>
<p>Three types: raw materials, work in progress, finished goods. Holding costs: rent, security, insurance, light, staff, shelving, transport, refrigeration, interest on capital tied up, obsolescence, deterioration. <span class="k">Stockout costs:</span> lost contribution, lost future sales, lost goodwill, production stoppages, labour frustration, urgent small orders.</p>
<div class="formula">Re-order level   = Max usage × Max lead time
Minimum level    = ROL − (Normal usage × Normal lead time)
Maximum level    = ROL − (Min usage × Min lead time) + Re-order quantity
Average inventory = Minimum level + ½ × Re-order quantity
EOQ              = √(2 × Co × D ÷ Ch)
   Co = cost per order · D = annual demand · Ch = holding cost per unit</div>
<p>Normal lead time = the average of the min and max (11–15 days → 13). <b>Worked (Q1, Part SF525):</b> ROL 6,300 · min 6,300 − 350 × 13 = 1,750 · max 6,300 − 180 × 11 + 6,500 = 10,820.</p>
<p>Minimum level warns management that stock is dangerously low. Maximum level warns that stock is reaching a wasteful level.</p>
<p><span class="k">FIFO</span>: issues come from the oldest stock, so closing stock is valued at the most recent prices. <span class="k">LIFO</span>: issues come from the newest stock, so closing stock is at the oldest prices. <span class="k">Weighted average</span>: recalculate the average cost after each receipt (total value ÷ total units) and issue at that.</p>
${tw(["When prices are rising", "FIFO", "LIFO", "Weighted avg"], [["Closing stock value", "Highest", "Lowest", "Middle"], ["Cost of sales", "Lowest", "Highest", "Middle"], ["Gross profit", "Highest", "Lowest", "Middle"]])}
<p><span class="k">JIT</span> (Japanese philosophy): hold no inventory, suppliers deliver exactly when needed, aim for zero defects. Needs a few reliable suppliers, frequent small deliveries, quality materials. Benefits: frees cash and space, faster throughput, fewer defects (Dell). Risk: one supply disruption stops production (Toyota's brake-part fire). Hard and expensive to introduce.</p>`,
lab: `
<p><span class="k">Direct labour</span> is traceable to a product (assembler, toy painter). <span class="k">Indirect labour</span> isn't (supervisor, worker moving parts between products).</p>
<div class="formula">Time rate:  hours × rate
Piece rate: units × rate per unit (quality units only)
Overtime:   basic hours × rate + overtime hours × rate      → direct labour
            + premium: hrs × rate × 0.5 (time-and-a-half), hrs × rate × 1 (double) → normally production overhead
Labour turnover % = leavers replaced ÷ average workforce × 100
Average workforce = (opening + closing) ÷ 2</div>
<p><b>Overtime premium</b> is direct only if the customer asked for the rush job. Otherwise (inefficiency, another department's delay, general policy) it's an overhead, so overtime products don't look dearer.</p>
<p><b>Idle time</b>: controllable (machine breakdown, slept in, didn't turn machines on) → production overhead. Uncontrollable (power cut) → direct labour.</p>
<p><span class="k">Kevin Hennessy:</span> 52 hrs at €10, 7 Sat at time-and-a-half, 5 Sun at double. Basic 400 + overtime 120 + premium 35 + 50 = <b>€605</b>.</p>
<p><span class="k">Differential piecework:</span> pay higher rates on higher output bands. Samantha: 97 units → 80 × €1 + 10 × €1.20 + 7 × €1.30 = <b>€101.10</b>. <span class="k">Duggan Co. turnover:</span> 46 ÷ ((200 + 196) ÷ 2) × 100 = <b>23.23%</b>.</p>
<p>A good incentive scheme has clear attainable objectives, simple rules, full acceptance (including unions), is fair to both sides, is well communicated, pays promptly, and rewards only those who made the effort.</p>`,
ovh: `
<p>An <span class="k">overhead</span> is an indirect cost that can't be traced to a unit. It must still be charged to products so the total cost and selling price are right.</p>
<ul><li><b>Allocation</b>: charge a whole cost to the one cost centre that caused it.</li>
<li><b>Apportionment</b>: share a cost between centres on a fair basis.</li>
<li><b>Reapportionment</b>: move service department costs (stores, maintenance) into production departments.</li>
<li><b>Absorption</b>: charge production overheads to units with an absorption rate.</li></ul>
${tw(["Overhead", "Basis of apportionment"], [["Rent, rates, insurance, security, building depreciation", "Floor area"], ["Supervisors' salaries, PRSI, overtime premium, idle time", "Number of employees"], ["Machine depreciation, machine insurance", "Machine value or machine hours"], ["Power", "Machine hours / kWh"], ["Canteen", "Number of employees"]])}
<div class="formula">Overhead absorption rate (OAR) = Budgeted overheads ÷ Budgeted activity (labour hrs or machine hrs)
Absorbed = Actual activity × OAR
Absorbed < Actual overheads → UNDER-absorbed → Dr P&L (expense)
Absorbed > Actual overheads → OVER-absorbed  → Cr P&L (gain)</div>
<p><span class="k">X Ltd:</span> OAR €2 per labour hour, actual hours 220,000 → absorbed 440,000. Actual overheads 480,000 → <b>under-absorbed €40,000</b>.</p>
<p>Use labour hours for a labour-intensive department and machine hours for a machine-intensive one.</p>`,
};

const topics = [
  { id: "inv", name: "Inventory: valuation and control", modes: ["calc", "cards", "drill"], why: "The biggest topic on Moodle. FIFO/LIFO/WA and the stock-level formulas are pure method, so drill the numbers.", notes: notes.inv },
  { id: "lab", name: "Labour", modes: ["calc", "cards"], why: "Overtime, idle time, piecework and turnover all have one right method. Practise until the overhead split is automatic.", notes: notes.lab },
  { id: "ovh", name: "Overheads and absorption", modes: ["calc", "written", "cards"], why: "Apportionment bases are memory work. OAR and under/over absorption are calculations.", notes: notes.ovh },
  { id: "price", name: "Cost and selling price", modes: ["calc", "drill"], why: "One build-up layout. Get the order right and read what each % is of.", notes: notes.price },
  { id: "class", name: "Cost classification", modes: ["cards", "drill"], why: "Definitions. Flashcards are the fastest way.", notes: notes.class },
];

const Q = (t, q, o, a, e) => ({ t, q, o, a, e });
const questions = [
  Q("class", "Prime cost is:", ["Direct materials + direct labour + direct expenses", "Total production cost", "Fixed costs + variable costs", "Materials only"], 0, "All direct costs."),
  Q("class", "Wages of a supervisor in the production department are:", ["Direct labour", "Indirect labour (production overhead)", "Administration overhead", "Prime cost"], 1, "Can't be traced to a specific unit."),
  Q("class", "A cost that stays constant within the relevant range of output is:", ["Variable", "Fixed", "Semi-variable", "Direct"], 1, "e.g. depreciation, rent."),
  Q("class", "A phone bill with line rental plus call charges is:", ["Fixed", "Variable", "Semi-variable (mixed)", "Sunk"], 2, "Fixed part plus variable part."),
  Q("class", "A cost already incurred that can't be recovered is a:", ["Sunk cost", "Opportunity cost", "Relevant cost", "Variable cost"], 0, "Ignore sunk costs in decisions."),
  Q("class", "Conversion cost equals:", ["Materials + labour", "Direct labour + direct expenses + production overheads", "Prime cost + admin", "Total cost − profit"], 1, "The cost of converting raw materials into finished goods."),
  Q("class", "A 'cost unit' is:", ["A department costs are collected for", "A unit of product or service that's costed", "The accountant's office", "An overhead"], 1, "A cost centre is a location or department."),
  Q("price", "Production cost equals:", ["Prime cost + production overheads", "Prime cost + all overheads", "Total cost + profit", "Materials + labour"], 0, "Admin and S&D overheads come after production cost."),
  Q("price", "TUS Widget: prime cost €69, production overhead 20% of prime cost. Production cost:", ["€82.80", "€69.00", "€13.80", "€86.25"], 0, "69 + 13.80 = 82.80."),
  Q("price", "Total cost €101.43, mark-up 25% of cost. Selling price:", ["€126.79", "€125.00", "€135.24", "€76.07"], 0, "101.43 × 1.25 = 126.79."),
  Q("price", "Advertising is classified as:", ["Production overhead", "Administration overhead", "Selling and distribution overhead", "Direct expense"], 2, ""),
  Q("price", "Audit and accountancy fees are:", ["Production overhead", "Administration overhead", "S&D overhead", "Prime cost"], 1, ""),
  Q("inv", "Re-order level formula:", ["Normal usage × normal lead time", "Max usage × max lead time", "Min usage × min lead time", "EOQ ÷ 2"], 1, "Order when stock hits this, so you can't run out even in the worst case."),
  Q("inv", "Minimum (safety) level =", ["ROL − (normal usage × normal lead time)", "ROL + ROQ", "Max usage × max lead time", "ROL − (min usage × min lead time) + ROQ"], 0, "Normal lead time = average of min and max."),
  Q("inv", "Maximum level =", ["ROL + ROQ", "ROL − (min usage × min lead time) + ROQ", "ROL − (normal usage × normal lead time)", "Min level + ½ ROQ"], 1, ""),
  Q("inv", "Average inventory =", ["(Max + min) ÷ 2", "Minimum level + ½ × re-order quantity", "ROL ÷ 2", "EOQ × 2"], 1, ""),
  Q("inv", "ROL 6,300; normal usage 350/day; lead time 11–15 days. Minimum level:", ["1,750", "2,450", "4,550", "6,300"], 0, "6,300 − 350 × 13 = 1,750."),
  Q("inv", "EOQ with Co €32, D 25,000, Ch €6.40:", ["250", "500", "1,000", "5,000"], 1, "√(2 × 32 × 25,000 ÷ 6.40) = √250,000 = 500."),
  Q("inv", "In EOQ, 'Ch' is:", ["Cost of each order", "Holding cost per unit per year", "Annual demand", "Purchase price"], 1, "Co = ordering cost, D = demand."),
  Q("inv", "When prices are rising, which method gives the HIGHEST closing stock value?", ["FIFO", "LIFO", "Weighted average", "All the same"], 0, "FIFO leaves the newest (dearest) stock on hand."),
  Q("inv", "When prices are rising, LIFO gives:", ["Highest profit", "Lowest closing stock and lowest profit", "Highest closing stock", "Same profit as FIFO"], 1, "Issues at the latest (highest) prices → higher cost of sales."),
  Q("inv", "Under JIT, inventory levels are:", ["High to avoid stockouts", "Close to zero", "Set by EOQ", "Seasonal"], 1, "Goods arrive just as they're needed."),
  Q("inv", "The main risk of JIT is:", ["High storage costs", "Production stops if one supplier fails", "Obsolete stock", "Bulk discounts lost"], 1, "Toyota's brake-part fire."),
  Q("inv", "Which is a holding cost?", ["Lost sales", "Insurance on stock", "Urgent small orders", "Loss of goodwill"], 1, "The others are stockout costs."),
  Q("inv", "Which is a stockout cost?", ["Rent of warehouse", "Loss of customer goodwill", "Refrigeration", "Interest on capital tied up"], 1, ""),
  Q("lab", "Overtime premium is normally charged to:", ["Direct labour", "Production overhead", "Admin overhead", "The customer"], 1, "Unless the customer requested the overtime for their job."),
  Q("lab", "Overtime worked at the customer's special request: the premium is:", ["Production overhead", "A direct labour cost of that job", "Admin overhead", "Ignored"], 1, ""),
  Q("lab", "Idle time from a machine breakdown is:", ["Uncontrollable → direct labour", "Controllable → production overhead", "Ignored", "Admin overhead"], 1, "Controllable idle time goes to overhead."),
  Q("lab", "Idle time from a power cut is:", ["Controllable → overhead", "Uncontrollable → direct labour", "Deducted from wages", "S&D overhead"], 1, ""),
  Q("lab", "40 basic hrs at €10, plus 7 Saturday hrs (time-and-a-half) and 5 Sunday hrs (double). Gross wages:", ["€520", "€605", "€585", "€640"], 1, "400 + 120 + 35 + 50 = 605."),
  Q("lab", "Labour turnover: 46 leavers replaced, 200 employees at the start, 196 at the end:", ["23.00%", "23.23%", "25.25%", "23.47%"], 1, "46 ÷ 198 × 100."),
  Q("lab", "A differential piecework scheme pays:", ["A flat rate for all units", "Higher rates for higher output bands", "Hourly only", "A bonus to supervisors"], 1, ""),
  Q("lab", "A problem with straight piece rate is that workers:", ["Are paid for faulty units", "Only get paid for units meeting quality, even if rejects weren't their fault", "Earn too little", "Can't increase pay"], 1, "Poor materials or tools cause rejects, but the worker pays."),
  Q("ovh", "Sharing rent between departments on floor area is:", ["Allocation", "Apportionment", "Absorption", "Reapportionment"], 1, ""),
  Q("ovh", "Moving stores department costs into production departments is:", ["Allocation", "Absorption", "Reapportionment", "Apportionment"], 2, "Service department costs must end up in production departments."),
  Q("ovh", "The best basis for apportioning supervisors' salaries:", ["Floor area", "Number of employees", "Machine hours", "Value of machinery"], 1, ""),
  Q("ovh", "Budgeted overheads €500,000, budgeted labour hours 250,000. OAR:", ["€0.50", "€2.00", "€2.50", "€5.00"], 1, ""),
  Q("ovh", "OAR €2/hr, actual hours 220,000, actual overheads €480,000. Result:", ["€40,000 over-absorbed", "€40,000 under-absorbed", "€80,000 under-absorbed", "No difference"], 1, "Absorbed 440,000 < actual 480,000."),
  Q("ovh", "Under-absorbed overhead is:", ["Credited to the P&L as a gain", "Debited to the P&L as an expense", "Added to inventory", "Ignored"], 1, "We under-charged customers, which reduces profit."),
  Q("ovh", "A machine-intensive department should absorb overheads using:", ["Labour hours", "Machine hours", "Floor area", "Number of units sold"], 1, ""),
];

const C = (t, f, b) => ({ t, f, b });
const cards = [
  C("class", "Prime cost", "Direct materials + direct labour + direct expenses."),
  C("class", "Conversion cost", "Direct labour + direct expenses + production overheads."),
  C("class", "Three ways to classify costs", "Nature (materials, labour, expenses) · behaviour (fixed, variable, semi-variable) · function (production, admin, S&D)."),
  C("class", "Fixed vs variable vs semi-variable", "Constant within relevant range · changes with activity · both parts."),
  C("class", "Product vs period costs", "Manufacturing costs (in inventory until sold) vs marketing and admin (expensed now)."),
  C("class", "Sunk / opportunity / relevant", "Already spent and irrelevant · benefit forgone · future costs that differ between options."),
  C("class", "Cost centre vs cost unit", "Department where costs are collected vs unit of output that's costed."),
  C("price", "Selling price build-up", "Prime cost → + production OH = production cost → + admin + S&D = total cost → + profit = selling price."),
  C("price", "Examples of production overheads", "Factory rent, insurance, light and heat, rates, security, supervisors' wages, factory depreciation."),
  C("price", "Examples of admin overheads", "Stationery, computers, postage, audit fees, clerical and managers' wages."),
  C("price", "Examples of S&D overheads", "Sales wages, advertising, promotion, commission, discounts, transport, customs."),
  C("inv", "Re-order level", "Max usage × max lead time."),
  C("inv", "Minimum level", "ROL − (normal usage × normal lead time)."),
  C("inv", "Maximum level", "ROL − (min usage × min lead time) + re-order quantity."),
  C("inv", "Average inventory", "Minimum level + ½ re-order quantity."),
  C("inv", "EOQ", "√(2 × Co × D ÷ Ch). Co = order cost, D = annual demand, Ch = holding cost per unit."),
  C("inv", "Normal lead time", "Average of min and max (11–15 days → 13)."),
  C("inv", "FIFO", "Issue the oldest first. Closing stock at the latest prices. Highest profit when prices rise."),
  C("inv", "LIFO", "Issue the newest first. Closing stock at the oldest prices. Lowest profit when prices rise."),
  C("inv", "Weighted average", "Recalculate the average cost after every receipt. Issues at that average."),
  C("inv", "Reasons to hold inventory (5)", "Meet demand, buffer between processes, bulk discounts, seasonal fluctuations, smooth production (also maturing, inflation hedge)."),
  C("inv", "Holding costs", "Rent, security, insurance, staff, shelving, refrigeration, interest on capital, obsolescence, deterioration."),
  C("inv", "Stockout costs", "Lost contribution, lost future sales, lost goodwill, production stoppages, labour frustration, urgent small orders."),
  C("inv", "JIT characteristics", "Few reliable suppliers, good relationships, frequent small deliveries, quality materials, near-zero stock, zero defects."),
  C("inv", "JIT advantages and disadvantages", "Frees cash and space, faster throughput, fewer defects · supply disruption halts production, expensive to introduce."),
  C("inv", "Periodic vs continuous stocktaking", "Count everything once or twice a year (disruptive, inaccurate) vs random/selective checks all year (finds problems faster, deters theft)."),
  C("lab", "Direct vs indirect labour", "Traceable to the product (assembler) vs not (supervisor, materials handler)."),
  C("lab", "Overtime premium goes to…", "Production overhead, unless the customer requested the overtime (then direct)."),
  C("lab", "Controllable idle time", "Machine breakdown, late start → production overhead."),
  C("lab", "Uncontrollable idle time", "Power cut → direct labour."),
  C("lab", "Labour turnover", "Leavers replaced ÷ average workforce × 100. Average = (opening + closing) ÷ 2."),
  C("lab", "Conditions for a good incentive scheme", "Clear attainable objectives, simple rules, accepted by all, fair, communicated, paid promptly, rewards only extra effort."),
  C("lab", "Time rate vs piece rate", "Hours × rate vs good units × rate per unit."),
  C("ovh", "Allocation", "Whole cost charged to the one cost centre that caused it."),
  C("ovh", "Apportionment", "Cost shared between cost centres on a fair basis."),
  C("ovh", "Reapportionment", "Service department costs moved into production departments."),
  C("ovh", "Absorption", "Charging production overheads to units with an OAR (per unit, labour hour or machine hour)."),
  C("ovh", "Basis for rent, rates, insurance", "Floor area."),
  C("ovh", "Basis for supervisors, PRSI, canteen", "Number of employees."),
  C("ovh", "Under-absorbed overhead", "Absorbed < actual → Dr P&L (expense)."),
  C("ovh", "Over-absorbed overhead", "Absorbed > actual → Cr P&L (gain)."),
];

const W = (t, src, marks, q, points) => ({ t, src, marks, q, points });
const written = [
  W("price", "Revision: Coffee Cup Ltd (Moodle, Dec)", 10, "Coffee Cup Ltd: direct material 1.25kg @ €1.50/kg; machine 0.5 hrs @ €2/hr; manual 0.25 hrs @ €10/hr; direct expenses €3.75. Production overhead 35% of direct labour; admin 15% and S&D 7% of prime cost; profit 10% of total unit cost. What is the selling price?", [
    "Direct materials 1.875 · direct labour 1.00 + 2.50 = 3.50 · direct expenses 3.75",
    "Prime cost 9.125",
    "Production overhead 35% × 3.50 = 1.225 → production cost 10.35",
    "Admin 15% × 9.125 = 1.369 · S&D 7% × 9.125 = 0.639 (both on PRIME cost, not production cost)",
    "Total cost 12.3575 → profit 1.236 → selling price €13.59"]),
  W("price", "Cost + Selling Price Q1", 10, "TUS Co. makes a Widget: materials 3m @ €5; machine ½ hr @ €20; man hours 3 @ €12; direct expenses €8. Production overhead 20% of prime cost; admin 10% of production cost; S&D 12.5% of production cost; profit 25% of unit cost. Calculate the selling price.", [
    "Direct materials 15, direct labour 10 + 36 = 46, direct expenses 8",
    "Prime cost 69",
    "Production overhead 13.80 → production cost 82.80",
    "Admin 8.28 + S&D 10.35 → total cost 101.43",
    "Profit 25.36 → selling price €126.79"]),
  W("inv", "Re-order levels Q1 (Part SF525)", 10, "Normal consumption 350 units/day, minimum 180, maximum 420. Lead time 11–15 days. Re-order quantity 6,500; re-order level 6,300. Calculate the minimum and maximum inventory, and explain why both levels matter.", [
    "Normal lead time = (11 + 15) ÷ 2 = 13 days",
    "Minimum = 6,300 − (350 × 13) = 1,750 units",
    "Maximum = 6,300 − (180 × 11) + 6,500 = 10,820 units",
    "Minimum: warns management stock is dangerously low",
    "Maximum: warns stock is reaching a wasteful level (holding costs, obsolescence)"]),
  W("inv", "FIFO/LIFO/WA Q3 (Stephanie Muckell)", 15, "Outline the advantages and disadvantages of FIFO, LIFO and weighted average stock valuation.", [
    "FIFO: logical (matches physical flow), closing stock at up-to-date prices · but cost of sales at old prices, so profit is overstated when prices rise",
    "LIFO: cost of sales at current prices (realistic profit) · but closing stock at out-of-date prices, and not allowed under IAS 2 for financial statements",
    "WA: smooths price changes, easy to justify · but needs recalculating after every receipt, and issue prices aren't actual prices paid",
    "Rising prices: FIFO gives the highest profit and closing stock, LIFO the lowest",
    "Choice affects reported profit, tax and stock values in the SOFP"]),
  W("lab", "Labour notes, Example 3 (James Murphy)", 10, "Normal week 40 hrs at €5. James worked 52 hrs: 7 Saturday (time-and-a-half), 5 Sunday (double), as general company policy. 5 hours were lost to machine breakdowns. Calculate total wages, the direct labour charge and the production overhead charge.", [
    "Basic 40 × 5 = 200 · overtime 12 × 5 = 60",
    "Premium 7 × 5 × 0.5 = 17.50 + 5 × 5 × 1 = 25 → total wages 302.50",
    "Direct labour: (40 − 5 idle) × 5 = 175 + overtime 60 = 235",
    "Production overhead: controllable idle 25 + premium 42.50 = 67.50",
    "Check: 235 + 67.50 = 302.50"]),
  W("ovh", "Past paper 25/26 Q3 (Unereg Ltd)", 50, "Unereg Ltd: the same data as Carsha but every overhead HALVED (dep equipment 96,000; dep buildings 84,000; insurance of equipment 60,000; admin 108,000; canteen 72,000; heating 54,000; lighting 18,000 = 492,000). Same floor area, volume, employees and book values. Machine hours P1 2,000, P2 3,000 (swapped from Carsha). Service depts reapportioned on machine hours. Job 381: materials €170; manual 4 hrs @ €16; machine 5 hrs @ €14; direct expenses €20; 2 mh in P1, 1 mh in P2; admin 10% of prime cost; mark-up 30% of unit cost. (a) TCCO (b) OARs (c) Job 381 overhead (d) selling price.", [
    "(a) TCCO: P1 201,900 · P2 151,200 · S1 66,600 · S2 72,300 = 492,000 (Carsha ÷ 2)",
    "Reapportion on machine hours 2,000 : 3,000 = 40% / 60% (NOT 60/40 like Carsha): S1 → 26,640 / 39,960 · S2 → 28,920 / 43,380",
    "Adjusted TCCO: P1 257,460 · P2 234,540 (= 492,000)",
    "(b) OAR P1 257,460 ÷ 2,000 = €128.73/mh · P2 234,540 ÷ 3,000 = €78.18/mh",
    "(c) 2 × 128.73 + 1 × 78.18 = €335.64",
    "(d) Materials 170 + labour (64 + 70) 134 + expenses 20 = prime cost 324 · + 335.64 = production cost 659.64",
    "Admin 10% × 324 = 32.40 → unit cost 692.04 · profit 30% = 207.61 → selling price €899.65"]),
  W("ovh", "Past paper 23/24 Q3 (Ortha Ltd)", 50, "Ortha Ltd, three departments (Intake, Manufacturing, Assembly). Overheads: indirect materials 100,000 (ratio 20:40:40); indirect labour 150,000 (30:40:30); light & heat 125,000; rent & rates 75,000; plant insurance 135,000; plant depreciation 101,250; canteen 45,000 = 731,250. Volume 150k/250k/100k (500k); employees 60/140/100 (300); machine hours 10k/20k/5k (35k); floor 10k/30k/10k (50k); plant valuation 96k/544k/80k (720k). Job 245: materials 2,000 / 80,000 / 9,000; labour 2,000 / 6,000 / 3,000; machine hours 5 / 20 / 4. Sells for €120,000. (a) Define overhead and give the 3 categories. (b) Overhead analysis + profit margin % using machine hours.", [
    "(a) Overhead = an indirect cost that can't be traced to a unit · categories: production, administration, selling & distribution",
    "Ind. materials 20,000 / 40,000 / 40,000 · ind. labour 45,000 / 60,000 / 45,000 · light & heat (volume) 37,500 / 62,500 / 25,000",
    "Rent & rates (floor) 15,000 / 45,000 / 15,000 · plant insurance (plant valuation) 18,000 / 102,000 / 15,000 · plant dep (plant valuation) 13,500 / 76,500 / 11,250 · canteen (employees) 9,000 / 21,000 / 15,000",
    "TCCO: 158,000 / 407,000 / 166,250 = 731,250 · no service departments, so no reapportioning",
    "OAR (machine hours): 158,000 ÷ 10,000 = €15.80 · 407,000 ÷ 20,000 = €20.35 · 166,250 ÷ 5,000 = €33.25",
    "Job overhead: 5 × 15.80 + 20 × 20.35 + 4 × 33.25 = 79 + 407 + 133 = €619",
    "Prime cost 91,000 + 11,000 = 102,000 · total cost 102,619 · profit 17,381 · margin 17,381 ÷ 120,000 = 14.48%"]),
  W("price", "Past paper 24/25 Q2(e) (Kirest Ltd)", 20, "Kirest Ltd: material X 4m @ €16; material Y 3m @ €22; machine 2 hrs @ €25; manual 3 hrs @ €15; direct expenses €20. Production OH 10% of prime cost; admin 20% of production cost; S&D 150% of admin; mark-up 25% of unit cost. Calculate the selling price.", [
    "Materials 64 + 66 = 130 · labour 50 + 45 = 95 · expenses 20 → prime cost 245",
    "Production OH 10% × 245 = 24.50 → production cost 269.50",
    "Admin 20% × 269.50 = 53.90 · S&D 150% × 53.90 = 80.85",
    "Unit cost 404.25 · profit 25% = 101.06 → selling price €505.31"]),
  W("inv", "Past paper 25/26 Q1 (Petey Moran)", 50, "Petey Moran: 6 Jan bought 1,400 for €14,000 · 20 Jan sold 1,200 for €24,000 · 26 Feb bought 1,700 for €18,700 · 16 Mar sold 900 for €18,000 · 8 Apr bought 1,400 for €16,800 · 29 Apr bought 1,800 for €23,400 · 10 May sold 1,500 for €30,000 · 26 May sold 1,600 for €32,000. Expenses €25,000. (a) Closing inventory: FIFO and WA (b) net profit both ways (c) explain fixed, mixed, sunk and period cost.", [
    "Prices per box: €10, €11, €12, €13 · units in 6,300, out 5,200 → closing 1,100",
    "FIFO closing: 1,100 @ €13 = €14,300",
    "WA averages: 10.00 → after 26 Feb 20,700 ÷ 1,900 = 10.89 → after 8 Apr 11.54 → after 29 Apr 51,094.74 ÷ 4,200 = 12.17 · closing 1,100 @ 12.17 = €13,381.95 (small rounding differences are fine)",
    "Sales 104,000 · purchases 72,900",
    "FIFO: COS 72,900 − 14,300 = 58,600 · GP 45,400 · NP 45,400 − 25,000 = €20,400",
    "WA: COS 59,518.05 · GP 44,481.95 · NP €19,481.95",
    "(c) Fixed: constant within the relevant range (rent) · Mixed: fixed + variable part (phone) · Sunk: already spent, can't be recovered, ignore in decisions · Period: not part of the product, expensed in the period (admin, marketing)"]),
  W("inv", "Past paper 23/24 Q1 (Kate Jackson)", 50, "Kate Jackson: 10 Jan bought 400 for €10,000 · 7 Feb bought 1,200 for €32,400 · 8 Feb sold 800 for €32,000 · 5 Mar bought 2,000 for €52,000 · 9 Apr bought 1,000 for €25,500 · 11 Apr sold 3,200 for €136,000 · 12 Jun bought 2,500 for €66,250 · 25 Jun sold 2,200 for €92,400. Expenses €21,300. (a) Closing inventory: FIFO and WA (b) net profit both ways (c) five reasons to hold inventory.", [
    "Prices: €25, €27, €26, €25.50, €26.50 · in 7,100, out 6,200 → closing 900",
    "FIFO closing: 900 @ €26.50 = €23,850",
    "WA: 26.50 after 7 Feb → issue 800 = 21,200 · 26.14 after 5 Mar → 25.97 after 9 Apr → issue 3,200 = 83,115.79 · 26.40 after 12 Jun → issue 2,200 · closing 900 = €23,758.32",
    "Sales 260,400 · purchases 186,150",
    "FIFO: COS 162,300 · GP 98,100 · NP €76,800 · WA: COS 162,391.68 · GP 98,008.32 · NP €76,708.32",
    "(c) Meet demand · buffer between processes · bulk discounts · seasonal swings · smooth production (also maturing, inflation hedge)"]),
  W("inv", "Past paper 24/25 Q1 (Trestegh Ltd)", 50, "Trestegh: demand 40,000 kg a year; cost €5/kg; order cost €200; lead time 3–5 weeks; consumption min 1,000, max 2,000, normal 1,500 kg/week; holding cost 5% of cost; EOQ = re-order quantity. (a) ROL, minimum, EOQ, maximum, average (b) explain JIT (c) characteristics of JIT purchasing.", [
    "ROL = 2,000 × 5 = 10,000",
    "Min = 10,000 − 1,500 × 4 = 4,000 (normal lead time (3 + 5) ÷ 2 = 4)",
    "Ch = 5% × €5 = €0.25 · EOQ = √(2 × 200 × 40,000 ÷ 0.25) = 8,000",
    "Max = 10,000 − 1,000 × 3 + 8,000 = 15,000 · Average = 4,000 + ½ × 8,000 = 8,000",
    "(b) JIT: Japanese philosophy, near-zero inventory, materials arrive exactly when needed, aim for zero defects",
    "(c) Few reliable suppliers, long-term relationships, frequent small deliveries, guaranteed quality, suppliers close by, short lead times"]),
  W("lab", "Past paper 23/24 Q2(e) (Juerter Ltd)", 22, "Juerter: basic week 40 hrs, €16/hr, overtime premium 50%. Gerald 44 hrs, 240 units · Martin 40 hrs, 260 units · Ruth 43 hrs, 180 units. Differential piecework: up to 200 units €3 each; 200–250 €4 per unit over 200; over 250 €5 per unit over 250. Pay for each employee and the total under (i) time rate (ii) differential piecework.", [
    "(i) Gerald 44 × 16 = 704 + premium 4 × 8 = 32 → €736",
    "Martin 40 × 16 = €640 · Ruth 43 × 16 = 688 + 3 × 8 = 24 → €712 · total €2,088",
    "(ii) Gerald 200 × 3 + 40 × 4 = €760",
    "Martin 600 + 50 × 4 + 10 × 5 = €850 · Ruth 180 × 3 = €540 · total €2,150"]),
  W("lab", "Past paper 25/26 Q2 (Shafal Ltd)", 50, "Shafal: Aidan 40 hrs @ €12 (time) · Bethany 200 units @ €4 (piecework) · Cathal 650 units, differential: up to 200 €1, 200–400 €1.50, 400–600 €2, over 600 €2.50. (a) Gross wages (b) is overtime direct or indirect in 4 cases (customer request · inefficiency · delay by another dept · general policy) (c) labour turnover + formula (d) 400 at start, 392 at end, 100 left, 92 replaced (e) why turnover matters.", [
    "(a) Aidan €480 · Bethany €800 · Cathal 200 + 300 + 400 + 50 × 2.50 = €1,025",
    "(b) Customer request → DIRECT, charged to that job",
    "Inefficiency → INDIRECT, production overhead · delay by another department → INDIRECT, overhead (of the department causing it) · general policy → INDIRECT, production overhead",
    "(c) The rate staff leave and are replaced · turnover % = leavers replaced ÷ average workforce × 100",
    "(d) Average (400 + 392) ÷ 2 = 396 · 92 ÷ 396 × 100 = 23.23%",
    "(e) High turnover = recruitment and training costs, lost output, more mistakes, low morale: a sign of instability"]),
  W("lab", "Past paper 24/25 Q3 (Sean, clock card)", 50, "Sean: Mon–Fri basic 9am–6pm with a 1-hr unpaid lunch (40-hr week), €15/hr. Clock card: Mon 9–6 · Tue 9–6 · Wed 9–9 · Thu 9–8 · Fri 9–6 · Sat 8–1 · Sun 9–1. Overtime T½ Mon–Sat, double Sun, a general requirement. Expected 10 units/hr; bonus 10% of basic earnings (excl. premium) if output beats expected. Jobs: 10: 3 hrs (30) · 11: 5 + 5 hrs (45 + 60) · 12: 3 (27) · 13: 7 (70) · 14: 4 (42) · 15: 10 + 8 (110 + 75) · 16: 5 + 4 (45 + 50). (a) gross earnings (b) charge to each job and to production overhead (c) define direct labour, indirect labour, labour turnover.", [
    "Hours: Mon 8, Tue 8, Wed 11, Thu 10, Fri 8, Sat 5, Sun 4 = 54 · overtime: Wed 3 + Thu 2 + Sat 5 = 10 at T½, Sun 4 at double",
    "Basic earnings 54 × 15 = 810 · premium 10 × 7.50 + 4 × 15 = 135",
    "Expected 54 × 10 = 540 units · actual 554 → bonus 10% × 810 = 81",
    "Gross = 810 + 135 + 81 = €1,026",
    "(b) Jobs at €15/hr: 10 €45 · 11 €150 · 12 €45 · 13 €105 · 14 €60 · 15 €270 · 16 €135 = €810",
    "Production overhead: premium 135 (general requirement) + bonus 81 = €216 · check 810 + 216 = 1,026",
    "(c) Direct: traceable to a product · indirect: can't be traced (supervisor) · turnover: replaced ÷ average workforce × 100"]),
  W("ovh", "Overheads notes", 12, "Explain allocation, apportionment, reapportionment and absorption of overheads, and give a suitable basis of apportionment for three overheads.", [
    "Allocation: whole cost to the one cost centre that caused it",
    "Apportionment: shared fairly between cost centres using a basis",
    "Reapportionment: service department costs moved to production departments",
    "Absorption: charged to units with an OAR (per unit, labour hour or machine hour)",
    "Bases: rent and insurance → floor area · supervisors → number of employees · machine depreciation → machine value"]),
];

const sheet = `
<h2>Cost exam: everything on one sheet</h2>
<p class="muted">Fri 11 Dec · 9:30–11:30 · 70%. To learn it: turn on <b>Recall mode</b>, read a heading, write the layout or formula on paper from memory, then tap the blurred box to check.</p>

<h3>0. The paper</h3>
<ul><li><b>1.5 hours · answer 2 of 3 questions · 50 marks each</b>, so about 45 minutes per question. If you answer all 3, the best 2 count.</li>
<li>Every year so far: <b>one overheads or selling-price question</b> (Ortha 23/24, Kirest 24/25, Unereg 25/26) · <b>one inventory question</b> (FIFO + WA + net profit in 23/24 and 25/26; stock levels, EOQ and JIT in 24/25) · <b>one labour question</b> (time vs differential piecework, clock card and bonus, overtime direct or indirect, turnover).</li>
<li><b>Plan:</b> overheads is your banker. Unereg 25/26 is Carsha with every figure halved. Then pick inventory or labour, whichever one looks cleaner on the day.</li>
<li>Theory parts are worth 5–10 marks inside each question. Short definitions + an example get the marks.</li></ul>

<h3>1. Overhead analysis layout</h3>
<div class="formula">Overhead       Basis           Total   Prod 1  Prod 2  Serv 1  Serv 2
                                 €       €       €       €       €
STEP 1  Allocated (given straight to one dept)
STEP 2  Apportioned:  Cost ÷ total basis × dept's share
STEP 3  TCCO  (column totals: must add to the overhead total)
STEP 4  Reapportion Serv 1  →  x / y    (Serv 1)  in brackets
        Reapportion Serv 2  →  x / y            (Serv 2)
        ADJUSTED TCCO        ____  ____    0       0
STEP 5  OAR = Adjusted TCCO ÷ dept's hours  =  €__ per machine/labour hour</div>
<div class="formula">Job overhead:  job's hrs in Prod 1 × OAR 1  +  job's hrs in Prod 2 × OAR 2
Under/over:    Absorbed = actual hrs × OAR
               Absorbed &lt; actual overheads → UNDER-absorbed → Dr P&amp;L
               Absorbed &gt; actual overheads → OVER-absorbed  → Cr P&amp;L</div>
${tw(["Overhead", "Basis"], [
  ["Rent, rates, factory repairs, lighting, building insurance", "Floor area"],
  ["Depreciation of buildings", "Book value of buildings if given, otherwise floor area"],
  ["Heating, or light and heat combined", "Volume (cubic metres)"],
  ["Depreciation or insurance of equipment or plant", "Book value of equipment / plant valuation"],
  ["Machine maintenance, power", "Machine hours (or kWh)"],
  ["Canteen, factory admin, supervisors, PRSI", "Number of employees"],
  ["Indirect labour or materials with a ratio given", "The ratio (20:40:40 = 20% / 40% / 40%)"],
  ["Service departments (reapportioning)", "Whatever the question says, usually machine hours"]])}
<ul><li><b>Reapportion only if there are service departments.</b> Test: does the job spend hours there? If not, it's a service department and must be emptied. In Ryan Group all three departments did, so there was no reapportioning.</li>
<li><b>OAR</b>: divide by the <b>department's</b> total hours. Use the <b>job's</b> hours afterwards to charge the job.</li>
<li>Machine-intensive department → machine hours. Labour-intensive → labour hours. If the question names one, use it.</li>
<li><b>Checks</b>: the TCCO row adds to the total overheads · after reapportioning, the service columns are 0 and the production columns still add to the total.</li>
<li>Use fractions, not rounded percentages, when a split is in thirds (180 employees, 6,000 hours), or the totals won't add.</li></ul>
<div class="trap"><b>Definitions:</b> <b>Allocation</b> = whole cost to the one centre that caused it · <b>Apportionment</b> = shared on a fair basis · <b>Reapportionment</b> = service department costs into production departments · <b>Absorption</b> = charged to units with an OAR.</div>

<h3>2. Job cost and selling price layout</h3>
<div class="formula">Direct materials
+ Direct labour     (hrs × rate, each type)
+ Direct expenses
= PRIME COST
+ Production overhead   (job hrs × OAR, or a % given)
= PRODUCTION COST
+ Admin overhead        (read what the % is OF)
+ Selling &amp; distribution overhead
= TOTAL (UNIT) COST
+ Profit
= SELLING PRICE

Mark-up %      = Profit ÷ COST × 100
Profit margin % = Profit ÷ SELLING PRICE × 100</div>
<div class="trap"><b>Trap:</b> every % is "of" something different: prime cost, production cost, direct labour or unit cost. Underline what each one is of before you start (Carsha: admin 12% of <b>prime</b> cost, profit 40% of <b>unit</b> cost).</div>

<h3>3. FIFO / LIFO / weighted average: stores ledger card</h3>
<div class="formula">Date | RECEIPTS  Qty  Price  € | ISSUES  Qty  Price  € | BALANCE  Qty  Price  €</div>
<p>Same example for all three: 1 Jan receive 100 @ €5 · 5 Jan receive 100 @ €6 · 10 Jan issue 150.</p>
<div class="formula">FIFO (oldest out first)
1 Jan  R 100 @ 5 = 500                      Bal 100 @ 5 = 500
5 Jan  R 100 @ 6 = 600                      Bal 100 @ 5 + 100 @ 6 = 1,100
10 Jan             I 100 @ 5 + 50 @ 6 = 800  Bal  50 @ 6 = 300

LIFO (newest out first)
10 Jan             I 100 @ 6 + 50 @ 5 = 850  Bal  50 @ 5 = 250

WEIGHTED AVERAGE (new average after every receipt)
5 Jan  avg = 1,100 ÷ 200 = €5.50
10 Jan             I 150 @ 5.50 = 825        Bal  50 @ 5.50 = 275</div>
<ul><li>Balance column under FIFO/LIFO: list each layer separately (qty @ price).</li>
<li>WA: <b>total € ÷ total units</b> every time stock comes <b>in</b>. Issues don't change the average.</li>
<li>Check: issues € + closing € = total received €. (800 + 300 = 850 + 250 = 825 + 275 = 1,100 ✓)</li></ul>
<p><b>Past-paper version (Kate Jackson, Petey Moran):</b> you're given total € for each purchase. Get the price per box first (18,700 ÷ 1,700 = €11). Then run the stores card. Sales lines are <b>selling prices</b>: they go in the profit statement, never in the stores card. Issues go out at <b>cost</b>.</p>
<div class="formula">NET PROFIT STATEMENT                     FIFO        WA
Sales (add up all the "Sold" €)          ____       ____
Less cost of sales:
   Opening inventory                        0          0
 + Purchases (add up all the "Bought" €)  ____       ____
 − Closing inventory (from stores card)   (____)     (____)
   = Cost of sales                        ____       ____
GROSS PROFIT                              ____       ____
Less other expenses                       (____)     (____)
NET PROFIT                                ____       ____</div>
<div class="trap"><b>Trap:</b> the "€40,000 invested" is capital. It's a distraction, so leave it out of profit. Closing units = total bought − total sold. FIFO closing stock is just the newest boxes at the newest price.</div>
${tw(["Rising prices", "FIFO", "LIFO", "WA"], [["Closing stock", "Highest", "Lowest", "Middle"], ["Cost of sales", "Lowest", "Highest", "Middle"], ["Profit", "Highest", "Lowest", "Middle"]])}
<ul><li><b>FIFO</b> + matches physical flow, closing stock at current prices, allowed under IAS 2 · − cost of sales at old prices, so profit is overstated when prices rise.</li>
<li><b>LIFO</b> + cost of sales at current prices (realistic profit) · − closing stock at out-of-date prices, <b>not allowed under IAS 2</b>.</li>
<li><b>WA</b> + smooths out price changes, easy to justify · − recalculate after every receipt, and issue prices aren't prices actually paid.</li></ul>

<h3>4. Labour layouts</h3>
<div class="formula">GROSS WAGES  (James Murphy: 52 hrs, €5/hr, 7 Sat ×1½, 5 Sun ×2, 5 hrs machine breakdown)
Basic       40 hrs × €5                      200.00
Overtime    12 hrs × €5   (at BASIC rate)     60.00
Premium     7 × €5 × ½ = 17.50
            5 × €5 × 1 = 25.00                42.50
TOTAL WAGES                                  302.50

SPLIT
Direct labour     (40 − 5 idle) × €5 + overtime 60   = 235.00
Prod. overhead    idle 5 × €5 = 25 + premium 42.50   =  67.50
CHECK                                                 302.50</div>
<div class="formula">CLOCK CARD + BONUS  (Sean, 24/25: €15/hr, 40-hr week, 10 units/hr expected)
1. Hours each day = clock time − unpaid lunch   (Wed 9am–9pm = 12 − 1 = 11)
2. Hours over the basic day = overtime (T½ Mon–Sat, double Sun)
3. Basic earnings  = ALL hours × basic rate        54 × 15 = 810
4. Premium         = T½ hrs × 15 × ½ + Sun hrs × 15    10 × 7.50 + 4 × 15 = 135
5. Bonus test      = actual units vs hours × 10      554 > 540 → bonus 10% × 810 = 81
GROSS = 810 + 135 + 81 = 1,026
Charge to jobs: each job's hours × €15  ·  Premium (general requirement) + bonus → production overhead</div>
<div class="formula">Time rate          = hours × rate
Piece rate         = GOOD units × rate per unit
Differential piece = band 1 units × rate 1 + band 2 units × rate 2 + …
   (Samantha 97 units: 80 × 1.00 + 10 × 1.20 + 7 × 1.30 = €101.10)
Labour turnover %  = leavers REPLACED ÷ average workforce × 100
Average workforce  = (opening + closing) ÷ 2
   (Duggan: 46 ÷ ((200 + 196) ÷ 2) × 100 = 23.23%)</div>
<ul><li><b>Overtime premium</b> → production overhead (general policy, inefficiency, another department's delay). It's <b>direct</b> only if the customer asked for the rush job.</li>
<li><b>Idle time</b>: controllable (machine breakdown, late start) → production overhead. Uncontrollable (power cut) → direct labour.</li>
<li>Overtime hours at the <b>basic</b> rate are always direct labour. Only the <b>premium</b> part gets moved.</li></ul>

<h3>5. Inventory formulas</h3>
<div class="formula">Re-order level    = Max usage × Max lead time
Minimum level     = ROL − (Normal usage × Normal lead time)
Maximum level     = ROL − (Min usage × Min lead time) + Re-order quantity
Average inventory = Minimum level + ½ × Re-order quantity
EOQ               = √(2 × Co × D ÷ Ch)
   Co = cost per order · D = annual demand (units) · Ch = holding cost per unit per year
Normal lead time  = (min + max) ÷ 2</div>
<div class="formula">SF525: usage 180 / 350 / 420 per day · lead time 11–15 days · ROQ 6,500
ROL  = 420 × 15                      = 6,300
Min  = 6,300 − (350 × 13)            = 1,750
Max  = 6,300 − (180 × 11) + 6,500    = 10,820
Avg  = 1,750 + ½ × 6,500             = 5,000
EOQ: Co €32, D 25,000, Ch €6.40 → √(2 × 32 × 25,000 ÷ 6.40) = √250,000 = 500</div>
<ul><li>Memory trick: <b>ROL = max × max</b> (worst case). <b>Min</b> uses <b>normal × normal</b>. <b>Max</b> uses <b>min × min</b> and adds the ROQ.</li>
<li>Minimum level warns that stock is dangerously low. Maximum level warns that stock is reaching a wasteful level.</li>
<li><b>Trestegh (24/25):</b> usage is per <b>week</b> and lead time is in <b>weeks</b>. Keep everything in weeks. Holding cost "5% of cost" = 5% × €5 = <b>€0.25</b> per kilo, and that's your Ch. If the question says EOQ = re-order quantity, use the EOQ in max and average.</li></ul>
<div class="formula">Trestegh: D 40,000 · Co €200 · Ch 0.25 · lead 3–5 wks · usage 1,000 / 1,500 / 2,000 per wk
ROL = 2,000 × 5                       = 10,000
Min = 10,000 − (1,500 × 4)            = 4,000
EOQ = √(2 × 200 × 40,000 ÷ 0.25)      = √64,000,000 = 8,000
Max = 10,000 − (1,000 × 3) + 8,000    = 15,000
Avg = 4,000 + ½ × 8,000               = 8,000</div>

<h3>6. Theory: Just in Time (JIT)</h3>
<ul><li><b>What:</b> a Japanese philosophy of holding (close to) zero inventory. Suppliers deliver exactly when materials are needed, with the aim of zero defects.</li>
<li><b>Needs:</b> few reliable suppliers, good supplier relationships, frequent small deliveries, high-quality materials, a factory close to suppliers.</li>
<li><b>Advantages:</b> frees cash tied up in stock · frees storage space · lower holding costs · faster throughput · fewer defects · less obsolete stock (Dell).</li>
<li><b>Disadvantages:</b> one supplier failure stops production (Toyota's brake-part factory fire) · no buffer for a demand spike · bulk discounts lost · expensive and hard to introduce.</li></ul>

<h3>7. Theory: inventory</h3>
<ul><li><b>Three types:</b> raw materials, work in progress, finished goods.</li>
<li><b>Why hold it:</b> meet expected demand · buffer between processes · cover future shortages · bulk discounts · seasonal swings · smooth production · maturing (cheese, whiskey) · hedge against inflation.</li>
<li><b>Holding costs:</b> rent, security, insurance, light, staff, shelving, refrigeration, interest on capital tied up, obsolescence, deterioration.</li>
<li><b>Stockout costs:</b> lost contribution · lost future sales · lost goodwill · production stoppages · labour frustration · urgent small orders at higher prices.</li>
<li><b>Periodic stocktaking:</b> count everything once or twice a year. It disrupts work and is less accurate. <b>Continuous:</b> random or selective counts all year round. It finds problems faster and deters theft.</li></ul>

<h3>8. Theory: cost classification</h3>
<ul><li>Classify by <b>nature</b> (materials, labour, expenses) · <b>behaviour</b> (fixed, variable, semi-variable) · <b>function</b> (production, admin, selling and distribution).</li>
<li><b>Direct</b> = traceable to a unit. <b>Indirect</b> = can't be traced, so it's an overhead.</li>
<li><b>Prime cost</b> = direct materials + direct labour + direct expenses. <b>Conversion cost</b> = direct labour + direct expenses + production overheads.</li>
<li><b>Fixed</b>: constant within the relevant range (rent). <b>Variable</b>: changes with output (materials). <b>Semi-variable</b>: both (phone: line rental + calls).</li>
<li><b>Product costs</b> (manufacturing; held in stock until sold) vs <b>period costs</b> (admin, marketing; expensed straight away).</li>
<li><b>Sunk</b> = already spent, so ignore it in decisions · <b>Opportunity</b> = benefit given up · <b>Relevant</b> = future and differs between options.</li>
<li><b>Cost centre</b> = department costs are collected in. <b>Cost unit</b> = unit of output being costed.</li>
<li><b>Production overheads:</b> factory rent, insurance, light and heat, supervisors, factory depreciation. <b>Admin:</b> stationery, audit fees, office wages. <b>S&amp;D:</b> advertising, sales wages, commission, delivery.</li></ul>

<h3>9. Theory: labour</h3>
<ul><li><b>Direct labour</b> works on the product (assembler, painter). <b>Indirect</b> doesn't (supervisor, storeman, cleaner).</li>
<li><b>Time rate</b>: + simple, guaranteed pay, no rush so quality holds · − no incentive to work faster, needs supervision.</li>
<li><b>Piece rate</b>: + pay linked to output, an incentive · − quality can suffer, and workers lose pay for rejects that weren't their fault (bad materials or tools).</li>
<li><b>Good incentive scheme:</b> clear attainable targets · simple to understand · accepted by everyone, unions included · fair to both sides · well communicated · paid promptly · rewards only real extra effort.</li>
<li><b>High labour turnover costs:</b> recruitment and training, lost output while new staff learn, more mistakes and waste, lower morale.</li></ul>

<h3>10. Before you hand up</h3>
<ul><li>Every overhead question: does TCCO = total? Are the service columns 0?</li>
<li>OAR has units (€ per machine hour). The job charge uses the <b>job's</b> hours.</li>
<li>Stores card: issues + closing = total in.</li>
<li>Show the formula line before the numbers. Method marks come even if the arithmetic slips.</li></ul>`;

module.exports = {
  slug: "cost-accounting-core",
  topics, questions, cards, written, sheet,
  sheetLabel: "Revision sheet",
  sheetNote: "Turn on Recall mode, write each box from memory on paper, then tap it to check.",
  calc: [
    { id: "stock-levels", t: "inv" }, { id: "eoq", t: "inv" }, { id: "fifo-lifo-wa", t: "inv" },
    { id: "overtime", t: "lab" }, { id: "diff-piece", t: "lab" }, { id: "turnover", t: "lab" },
    { id: "oar", t: "ovh" }, { id: "selling-price", t: "price" },
  ],
  tests: [
    { id: "final", title: "Christmas exam", date: "2026-12-11", when: "Fri 11 Dec · 9:30–11:30", weight: "70%",
      format: "1.5 hours · answer 2 of 3 questions · 50 marks each · non-programmable calculator",
      modes: ["sheet", "calc", "written", "cards", "drill", "notes"] },
  ],
  sources: "Cost Accounting – Core Moodle: syllabus, inventory, JIT, labour, overheads, cost and selling price and cost classification notes, plus tutorial questions and solutions, and the Winter 2023/24, 2024/25 and 2025/26 exam papers (worked answers in Exam questions).",
};
