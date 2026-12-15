// Cost Accounting – Core: past papers 2023/24, 2024/25, 2025/26 (Conor Foley) and 2026/27 (Alma Devaney)
const tbl = rows => `<table>${rows.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
const Y = (q, l, m, t, ans, pts) => Object.assign({ q, l, m, t }, ans ? { ans } : {}, pts ? { pts } : {});

const stems = {
  "2324": {
    1: "On 1 January Kate Jackson started a business buying and selling large bags of flour for the bakery market. She invested €40,000 in the business and, during the next six months, the following transactions occurred." +
      tbl([["Date", "Transaction", "Boxes", "Total cost / selling price €"], ["10 Jan", "Bought", "400", "10,000"], ["7 Feb", "Bought", "1,200", "32,400"], ["8 Feb", "Sold", "800", "32,000"], ["5 Mar", "Bought", "2,000", "52,000"], ["9 Apr", "Bought", "1,000", "25,500"], ["11 Apr", "Sold", "3,200", "136,000"], ["12 Jun", "Bought", "2,500", "66,250"], ["25 Jun", "Sold", "2,200", "92,400"]]) +
      "Other expenses incurred, and paid in cash, during the six-month period amounted to €21,300.",
    3: "Ortha Limited manufactures dental products. It has the following overheads: indirect materials €100,000 (ratio 20:40:40), indirect labour €150,000 (ratio 30:40:30), light & heat €125,000, rent & rates €75,000, plant insurance €135,000, plant depreciation €101,250, factory canteen €45,000. Total €731,250." +
      tbl([["", "Total", "Intake", "Manufacturing", "Assembly"], ["Volume (m³)", "500,000", "150,000", "250,000", "100,000"], ["Employees", "300", "60", "140", "100"], ["Machine hours", "35,000", "10,000", "20,000", "5,000"], ["Floor space (m²)", "50,000", "10,000", "30,000", "10,000"], ["Plant valuations", "720,000", "96,000", "544,000", "80,000"]]) +
      "Job No. 245:" + tbl([["", "Direct materials €", "Direct labour €", "Machine hours"], ["Intake", "2,000", "2,000", "5"], ["Manufacturing", "80,000", "6,000", "20"], ["Assembly", "9,000", "3,000", "4"]]) + "The company sells this product for €120,000."
  },
  "2425": {
    1: "Trestegh Limited has decided to set inventory levels for material 184Y. Demand = 40,000 kilos per annum. Cost = €5.00 per kilo. Cost of placing one order = €200. Re-order period = 3–5 weeks. Minimum consumption = 1,000 kilos per week. Maximum consumption = 2,000 kilos per week. Normal consumption = 1,500 kilos per week. Holding cost is estimated at 5% of cost. (Assume the economic order quantity is the re-order quantity.)",
    3: "The following records are available for Sean for the week ended 12 March 2024." +
      tbl([["Day", "Clock card", "Time sheet"], ["Monday", "9am–6pm", "Job 10: 3 hrs (30 units) · Job 11: 5 hrs (45)"], ["Tuesday", "9am–6pm", "Job 11: 5 hrs (60) · Job 12: 3 hrs (27)"], ["Wednesday", "9am–9pm", "Job 13: 7 hrs (70) · Job 14: 4 hrs (42)"], ["Thursday", "9am–8pm", "Job 15: 10 hrs (110)"], ["Friday", "9am–6pm", "Job 15: 8 hrs (75)"], ["Saturday", "8am–1pm", "Job 16: 5 hrs (45)"], ["Sunday", "9am–1pm", "Job 16: 4 hrs (50)"]]) +
      "One-hour unpaid lunch Monday to Friday. Basic week Monday–Friday 9am–6pm (40 hours). Overtime: time and a half Monday–Saturday, double time Sunday; a general requirement of the job. Basic rate €15 per hour. Expected output 10 units per hour. Bonus of 10% of basic earnings (excluding overtime premium) if weekly output exceeds expected output in the time available."
  },
  "2526": {
    1: "On 1 January Petey Moran started a business purchasing and selling boxes of food to wholesalers throughout Munster. He invested €40,000 in the business and, during the next five months, the following transactions occurred." +
      tbl([["Date", "Transaction", "Boxes", "Total cost / selling price €"], ["6 Jan", "Purchased", "1,400", "14,000"], ["20 Jan", "Sold", "1,200", "24,000"], ["26 Feb", "Purchased", "1,700", "18,700"], ["16 Mar", "Sold", "900", "18,000"], ["8 Apr", "Purchased", "1,400", "16,800"], ["29 Apr", "Purchased", "1,800", "23,400"], ["10 May", "Sold", "1,500", "30,000"], ["26 May", "Sold", "1,600", "32,000"]]) +
      "Other expenses incurred, and paid in cash, during the five-month period amounted to €25,000.",
    2: "Shafal Limited pays its workers in different ways. Warehouse: Aidan Arnold worked 40 hours at €12 an hour (time basis). Assembly: Bethany Brennan produced 200 units at €4 a unit (piecework). Machining: Cathal Casey produced 650 units on differential piecework: up to 200 units €1.00 per unit; 200–400 units €1.50; 400–600 units €2.00; over 600 units €2.50.",
    3: "The budgeted overheads of Unereg Limited: depreciation of equipment €96,000; depreciation of factory buildings €84,000; insurance of equipment €60,000; factory administration €108,000; canteen €72,000; factory heating €54,000; factory lighting €18,000. Total €492,000." +
      tbl([["", "Prod 1", "Prod 2", "Service 1", "Service 2"], ["Floor area (m²)", "7,200", "9,600", "4,800", "2,400"], ["Volume (m³)", "9,000", "11,250", "4,500", "2,250"], ["Employees", "90", "63", "36", "27"], ["Book value of buildings", "630,000", "420,000", "63,000", "63,000"], ["Book value of equipment", "360,000", "240,000", "120,000", "240,000"], ["Machine hours", "2,000", "3,000", "", ""]]) +
      "Service departments are reapportioned to the production departments on machine hours. Job 381: direct materials €170; direct labour 4 manual hours at €16 and 5 machine hours at €14; direct expenses €20; 2 machine hours in Prod 1 and 1 in Prod 2; administrative overhead 10% of prime cost; profit mark-up 30% of unit cost."
  },
  "2627": {
    2: "Winters Limited has a product with the following costs: direct material 2 metres at €15 per metre; direct labour: machine 1 hour at €20, manual 2 hours at €15; direct expenses €10 per product; production overhead 20% of prime cost; administration overheads 15% of production cost; selling and distribution overheads 30% of unit cost.",
    3: "Festive Limited manufactures plastic decorations. Overheads: indirect materials €50,000 (ratio 30:50:20), indirect labour €30,000 (ratio 40:30:30), light & heat €40,000, rent & rates €20,000, machine maintenance €80,000, plant depreciation €30,000, factory canteen €24,000. Total €274,000." +
      tbl([["", "Total", "Receiving", "Making", "Packing"], ["Volume (m³)", "20,000", "7,000", "9,000", "4,000"], ["Machine hours", "25,000", "3,000", "20,000", "2,000"], ["Employees", "15", "2", "10", "3"], ["Labour hours", "2,883", "309", "1,670", "904"], ["Floor space (m²)", "10,000", "2,000", "6,000", "2,000"], ["Plant valuations", "90,000", "12,000", "69,000", "9,000"]]) +
      "Job No. 982:" + tbl([["", "Direct materials €", "Direct labour €", "Labour hours"], ["Receiving", "300", "500", "10"], ["Making", "26,000", "8,000", "20"], ["Packing", "200", "550", "5"]]) + "The company sells this product for €48,000."
  }
};

const parts = [
  /* ---------------- inventory ---------------- */
  { id: "fifo", a: "inv", n: "FIFO and weighted average valuation", k: "calc",
    learn: { list: [["Price per unit", "The paper gives totals. Divide each purchase: 18,700 ÷ 1,700 = €11 a box."], ["Set up a stores card", "Columns: Date · Receipts (qty, price, €) · Issues (qty, price, €) · Balance (qty, €)."], ["FIFO", "Issue from the OLDEST layer first. Closing stock = the newest boxes at the newest prices."], ["Weighted average", "Every time stock comes IN: new average = total € ÷ total units. Issues go out at that average."], ["Check", "Issues at cost + closing stock = total purchases."]], fig: "layers", calc: "fifo",
      hook: "<b>First In, First Out: the oldest leave first.</b> So whatever's left is the newest. Sales go out at COST, never at selling price." },
    pts: ["Price per unit worked out for each purchase", "Stores card layout: receipts, issues, balance", "FIFO: issues from the oldest layers first", "FIFO closing stock correct", "WA: new average after every receipt", "WA: issues at the current average", "WA closing stock correct"],
    y: { "2324": Y(1, "a", 30, "Calculate the Inventory Valuation at the end of June using (i) the FIFO (First In First Out) method and (ii) the Weighted Average method.", "FIFO: 900 boxes @ €26.50 = €23,850 · WA: about €23,758"), "2526": Y(1, "a", 30, "Calculate the Inventory Valuation at the end of May using (i) the First In First Out (FIFO) method and (ii) the Weighted Average method.", "FIFO: 1,100 boxes @ €13 = €14,300 · WA: about €13,382") } },
  { id: "np", a: "inv", n: "Net profit using both methods", k: "calc",
    learn: { text: "Net profit = <mark>Sales − Cost of sales − Expenses</mark>, where cost of sales = <mark>Purchases − Closing inventory</mark>.", extra: ["One column for FIFO, one for WA.", "Sales and purchases are the totals from the question, not from your stores card.", "The money invested is <b>capital</b>: leave it out completely.", "<b>Check:</b> FIFO profit − WA profit = FIFO closing − WA closing."], calc: "np",
      hook: "<b>Sales, minus what the sold stuff cost, minus the bills.</b>" },
    pts: ["Sales total", "Purchases total", "Cost of sales = purchases − closing inventory", "Gross profit", "Other expenses deducted", "Net profit for both methods", "Capital invested left out"],
    y: { "2324": Y(1, "b", 10, "Calculate the net profit for the six months to 30 June using both methods of valuation.", "FIFO €76,800 · WA €76,708"), "2526": Y(1, "b", 12, "Calculate the Net Profit for the period 1 January to 31 May using both methods of valuation.", "FIFO €20,400 · WA €19,482") } },
  { id: "hold", a: "inv", n: "Reasons to hold inventory", k: "points",
    learn: { plan: ["Pick 5 reasons", "Name each one", "Explain it in a sentence, with an example: 2 marks each"],
      letters: [["1", "Meet demand", "Customers can be served straight away instead of waiting.", "A bakery supplier always has flour in stock"], ["2", "Buffer between processes", "Production keeps running if one stage is slow.", "Parts waiting between machining and assembly"], ["3", "Bulk discounts", "Buying more at once lowers the price per unit.", "Ordering a lorry-load instead of a van"], ["4", "Seasonal swings", "Build stock before a busy season.", "Toys before Christmas"], ["5", "Smooth production", "Keep making at a steady rate even when sales vary.", ""], ["6", "Protect against shortages and price rises", "Stock bought now is safe from supply problems and inflation.", ""]],
      hook: "<b>Demand, Buffer, Bulk, Season, Smooth.</b>" },
    pts: ["Meet expected demand", "Buffer between processes", "Bulk-buying discounts", "Seasonal demand", "Smooth production / protect against shortages or price rises"],
    y: { "2324": Y(1, "c", 10, "Explain FIVE reasons why a company should hold inventory.") } },
  { id: "levels", a: "inv", n: "Stock levels and EOQ", k: "calc",
    learn: { table: [["Level", "Formula", "Meaning"], ["Re-order level", "Max usage × max lead time", "Order now, so it arrives before you run out, even in the worst case"], ["Minimum (margin of safety)", "ROL − (normal usage × normal lead time)", "Safety stock: never let it fall below this"], ["Maximum", "ROL − (min usage × min lead time) + ROQ", "Never let it rise above this: overstocking costs money"], ["Average inventory", "Minimum + ½ × ROQ", "Typical stock held"], ["EOQ", "√(2 × Co × D ÷ Ch)", "Order size with the lowest total ordering + holding cost"]], fig: "stock", figcap: "Trestegh's levels: stock falls, you order at the re-order level, it jumps back up", calc: "levels",
      hook: "<b>ROL = max × max. Min uses normal × normal. Max uses min × min, plus the order.</b> If holding cost is a %, Ch = % × price." },
    pts: ["Re-order level correct", "Minimum level correct", "Holding cost per unit correct (% × price)", "EOQ correct", "Maximum level correct", "Average inventory correct"],
    y: { "2425": Y(1, "a", 30, "Calculate (i) the re-order level, (ii) the minimum level, (iii) the economic order quantity, (iv) the maximum level and (v) average inventory.", "ROL 10,000 · Min 4,000 · EOQ 8,000 · Max 15,000 · Average 8,000"),
      "2627": Y(1, "c", 12, "In relation to inventory explain the following using formula: Reorder Point; Margin of Safety; Maximum Inventory.", "ROP = max usage × max lead time · Margin of safety = ROL − normal usage × normal lead time · Max = ROL − min usage × min lead time + ROQ", ["Reorder point = max usage × max lead time", "Explains it: order at this level so stock arrives before you run out", "Margin of safety (minimum) = ROL − normal usage × normal lead time", "Explains it: buffer stock shouldn't fall below this", "Maximum = ROL − min usage × min lead time + ROQ", "Explains it: stock shouldn't rise above this"]) } },
  { id: "jit", a: "inv", n: "What Just in Time means", k: "def",
    learn: { text: "Just in Time is a <mark>Japanese philosophy</mark> of holding <mark>zero or near-zero inventory</mark>: materials arrive <mark>exactly when they're needed</mark> for production, and goods are made only when ordered.",
      extra: ["It's a <b>pull</b> system: customer orders pull production through.", "The aim: cut holding costs (storage, insurance, obsolescence) and free up cash and space.", "It needs <b>zero defects</b>, because there's no spare stock to cover bad parts.", "<b>Example:</b> Dell builds computers only after they're ordered. <b>Risk:</b> one supplier fire stopped Toyota's factories."],
      hook: "<b>Just in time, not just in case.</b> For 10 marks write 5 of these points." },
    pts: ["Japanese philosophy", "Zero / near-zero inventory", "Materials arrive exactly when needed", "Pull system: produce only when ordered", "Aim: cut holding costs, zero defects", "Example or a risk"],
    y: { "2425": Y(1, "b", 10, "Explain what is meant by the term ‘Just in Time’.") } },
  { id: "jitp", a: "inv", n: "Characteristics of JIT purchasing", k: "points",
    learn: { plan: ["Five or six characteristics", "Name it, explain it in one sentence"],
      letters: [["1", "Few, reliable suppliers", "The company relies on a small number of trusted suppliers.", ""], ["2", "Long-term relationships", "Contracts and partnership, not shopping around for the cheapest.", ""], ["3", "Frequent, small deliveries", "Little and often, straight to the production line.", ""], ["4", "Guaranteed quality", "Goods arrive defect-free, so no inspection is needed.", ""], ["5", "Short, reliable lead times", "Suppliers are often located close to the factory.", ""], ["6", "Close communication", "Suppliers see production schedules in advance.", ""]],
      hook: "<b>Few, Long, Little, Perfect, Close.</b> JIT purchasing is planned and reliable, never last-minute." },
    pts: ["Few reliable suppliers", "Long-term supplier relationships", "Frequent small deliveries", "Guaranteed quality, no inspection", "Short reliable lead times / suppliers nearby"],
    y: { "2425": Y(1, "c", 10, "Outline the characteristics of Just in Time purchasing."), "2627": Y(1, "e", 10, "Outline the characteristics of Just In Time (JIT) purchasing.") } },
  { id: "maint", a: "inv", n: "Costs of maintaining inventory", k: "points",
    learn: { cols: [["Holding costs", "sky", [["Storage", "Warehouse rent, rates, light and heat, refrigeration.", ""], ["Insurance and security", "Covering and guarding the stock.", ""], ["Stores staff", "Wages of people handling stock.", ""], ["Capital tied up", "Interest, or the money's opportunity cost.", ""], ["Obsolescence and spoilage", "Stock that expires, goes out of date or is stolen.", ""]]], ["Other inventory costs", "coral", [["Ordering costs", "Admin, delivery and inspecting goods received.", ""], ["Stock-taking", "Counting and checking the stock.", ""], ["Stockout costs", "Lost sales, lost goodwill, idle production, rush orders.", ""]]]],
      hook: "<b>Holding, ordering, running out.</b> Five holding costs is a strong 10-mark answer." },
    pts: ["Storage costs (rent, light, heat)", "Insurance and security", "Stores staff wages", "Capital tied up / interest", "Obsolescence, spoilage, theft", "Ordering or stockout costs"],
    y: { "2627": Y(1, "a", 10, "Identify the costs involved in maintaining inventory.") } },
  { id: "store", a: "inv", n: "Objectives of store-keeping", k: "points",
    learn: { letters: [["1", "Protect stock", "From theft, damage and deterioration.", "Locked stores, right temperature"], ["2", "Always available", "Materials ready when production needs them, so work never stops.", ""], ["3", "No overstocking", "Keep holding costs down by not holding too much.", ""], ["4", "Accurate records", "Bin cards and the stores ledger match the physical stock.", ""], ["5", "Controlled issues", "Materials only leave on an authorised requisition.", ""], ["6", "Rotate stock", "Use the oldest first so nothing expires.", ""]],
      hook: "<b>Safe, Available, Not too much, Recorded.</b> 4 objectives × 2 marks." },
    pts: ["Protect stock from theft and damage", "Have materials available when needed", "Avoid overstocking / keep costs down", "Accurate records", "Issue only on authorised requisitions / rotate stock"],
    y: { "2627": Y(1, "b", 8, "Describe FOUR (4) objectives of store-keeping.") } },
  { id: "cont", a: "inv", n: "Continuous stocktaking cuts costs", k: "points",
    learn: { cmp: [["Periodic", "coral", "Count everything once or twice a year. Production often stops, staff work overtime, and mistakes or theft go unnoticed for months."], ["Continuous", "mint", "Count a few items every day or week, all year round, as part of normal work."]],
      text: "Continuous stocktaking <mark>counts a few lines all year round</mark> instead of everything at once.",
      plan: ["No shutdown: production doesn't stop for a big count", "No overtime or temporary staff for year-end counts", "Theft and errors are found quickly, and checks deter theft", "Accurate records mean less over-ordering and fewer stockouts", "Slow-moving and obsolete stock gets spotted early"],
      hook: "<b>Little and often beats all at once.</b> Each point should say how it SAVES money." },
    pts: ["No production shutdown", "No overtime / extra staff for the count", "Theft and errors found quickly (deterrent)", "Accurate records: less over-ordering, fewer stockouts", "Obsolete or slow stock spotted early"],
    y: { "2627": Y(1, "d", 10, "Continuous inventory taking can overcome the disadvantage of periodic inventory taking. Explain how continuous inventory taking can cut costs for a company.") } },

  /* ---------------- cost classification ---------------- */
  { id: "cats", a: "cls", n: "Categories of cost classification", k: "points",
    learn: { letters: [["N", "Nature (element)", "Materials, labour, expenses.", ""], ["T", "Traceability", "Direct (traced to a unit) or indirect (overheads).", ""], ["F", "Function", "Production, administration, selling and distribution.", ""], ["B", "Behaviour", "Fixed, variable or semi-variable (mixed) as output changes.", ""], ["P", "Product vs period", "Held in stock until sold, or expensed straight away.", ""], ["D", "For decisions", "Relevant, sunk and opportunity costs.", ""]],
      hook: "<b>Nature, Traceability, Function, Behaviour.</b> Name the category, then give its types." },
    pts: ["By nature: materials, labour, expenses", "By traceability: direct and indirect", "By function: production, admin, S&D", "By behaviour: fixed, variable, mixed", "Product vs period / decision-making costs"],
    y: { "2324": Y(2, "a", 10, "Identify the different categories into which costs are classified.") } },
  { id: "prodper", a: "cls", n: "Product costs vs period costs", k: "def",
    learn: { text: "<mark>Product costs</mark> are the costs of making the product. They're held in inventory until it's sold. <mark>Period costs</mark> aren't part of making it, so they're expensed in the period they happen.",
      cmp: [["Product costs", "violet", "Direct materials, direct labour, direct expenses, production overheads."], ["Period costs", "sky", "Administration, selling and distribution, finance costs."]],
      hook: "<b>Product = made it. Period = ran the business.</b>" },
    pts: ["Product costs: costs of making the product", "Held in inventory until sold", "Period costs: not part of production", "Expensed in the period, e.g. admin, selling"],
    y: { "2324": Y(2, "b", 4, "Explain the difference between Product Costs and Period Costs."), "2425": Y(2, "a", 4, "Explain what is meant by the terms ‘Product Costs’ and ‘Period Costs’.") } },
  { id: "prodcost", a: "cls", n: "Items that make up product costs", k: "def",
    learn: { text: "Product cost = <mark>direct materials + direct labour + direct expenses + production overheads</mark>.",
      extra: ["<b>Direct materials:</b> materials that become part of the product (wood in a table).", "<b>Direct labour:</b> wages of the people making it (the assembler).", "<b>Direct expenses:</b> other costs traced to the unit (royalties per unit).", "<b>Production overheads:</b> indirect factory costs (factory rent, supervisor)."], fig: "spstack", figcap: "The first two layers (prime + production OH) are product cost",
      hook: "<b>Prime cost + production overhead = product (production) cost.</b>" },
    pts: ["Direct materials, explained", "Direct labour, explained", "Direct expenses, explained", "Production overheads, explained"],
    y: { "2425": Y(2, "b", 6, "Identify and explain the items that make up Product Costs.") } },
  { id: "prime", a: "cls", n: "Explain prime cost", k: "def",
    learn: { text: "Prime cost is the <mark>total of all direct costs</mark>: <mark>direct materials + direct labour + direct expenses</mark>.",
      extra: ["Direct costs can be traced to one unit of output.", "It leaves out ALL overheads.", "It's the first line of a job cost sheet, and overheads are added on top of it.", "<b>Example:</b> Winters: 30 + 50 + 10 = €90."],
      hook: "<b>Prime = the direct stuff only.</b>" },
    pts: ["Total of direct costs", "Direct materials + direct labour + direct expenses", "Excludes overheads", "Example"],
    y: { "2627": Y(2, "a", 6, "Explain the term ‘Prime Cost’.") } },
  { id: "fvm", a: "cls", n: "Fixed, variable, mixed, sunk and period costs", k: "def",
    learn: { text: "Costs classified by <mark>how they behave</mark> when output changes, plus two terms for decisions.",
      cmp: [["Fixed", "violet", "Stays the same as output changes, within the relevant range. Factory rent."], ["Variable", "coral", "Rises and falls with output. Raw materials."], ["Mixed (semi-variable)", "sky", "A fixed part plus a variable part. Phone bill: line rental + calls."], ["Sunk", "mint", "Already spent and can't be recovered, so ignore it in decisions. Market research already paid for."], ["Period", "pink", "Not part of making the product, expensed in the period. Admin salaries."]],
      hook: "<b>Each term: one sentence + one example.</b> That's the full 2 marks." },
    pts: ["Fixed: constant within the relevant range, with example", "Variable: changes with output, with example", "Mixed: fixed + variable parts, with example"],
    y: { "2324": Y(2, "c", 6, "Explain what is meant by the following terms: (i) Fixed Costs; (ii) Variable Costs; (iii) Mixed Costs."),
      "2526": Y(1, "c", 8, "Explain what is meant by the following: (i) Fixed Cost (ii) Mixed Cost (iii) Sunk Cost (iv) Period Cost.", "", ["Fixed: constant within the relevant range, example", "Mixed: fixed + variable parts, example", "Sunk: already spent, ignore in decisions", "Period: not product, expensed in the period"]) } },
  { id: "dirind", a: "cls", n: "Direct vs indirect costs (with examples)", k: "points",
    learn: { cols: [["Direct costs", "violet", [["Direct materials", "Wood in a table, flour in bread.", ""], ["Direct labour", "Wages of the assembler or baker.", ""], ["Direct expenses", "Royalties per unit, hiring special equipment for one job.", ""]]], ["Indirect costs (overheads)", "coral", [["Factory rent and rates", "Shared by everything made.", ""], ["Supervisors' salaries", "They oversee all the work.", ""], ["Depreciation of machinery", "Machines used on many products.", ""], ["Indirect materials", "Cleaning supplies, lubricants.", ""]]]],
      text: "A <mark>direct</mark> cost can be <mark>traced to one unit</mark> of output. An <mark>indirect</mark> cost <mark>can't</mark>, so it's an overhead and gets shared out.",
      hook: "<b>Can you point at it in the product?</b> Yes = direct. No = indirect." },
    pts: ["Direct: traced to a unit", "Three direct examples", "Indirect: can't be traced, an overhead", "Three indirect examples"],
    y: { "2425": Y(2, "d", 8, "Explain the difference between (i) direct and indirect costs and (ii) fixed and variable costs.", "", ["Direct: traced to a unit, with example", "Indirect: can't be traced, with example", "Fixed: constant as output changes, with example", "Variable: changes with output, with example"]),
      "2627": Y(2, "b", 12, "Identify THREE (3) costs that can be classified under each of the following: Direct Costs; and Indirect Costs.", "", ["Direct example 1 (direct materials)", "Direct example 2 (direct labour)", "Direct example 3 (direct expenses)", "Indirect example 1", "Indirect example 2", "Indirect example 3"]) } },
  { id: "ohdef", a: "cls", n: "Define an overhead and its 3 categories", k: "def",
    learn: { text: "An overhead is an <mark>indirect cost</mark>: it <mark>can't be traced to a unit</mark> of output, so it has to be shared out.",
      cmp: [["Production", "violet", "Factory costs: rent, light and heat, supervisors, machine depreciation."], ["Administration", "sky", "Running the office: office salaries, stationery, audit fees."], ["Selling and distribution", "coral", "Getting it sold and delivered: advertising, sales commission, delivery vans."]],
      hook: "<b>Make it, run it, sell it.</b>" },
    pts: ["Indirect cost, can't be traced to a unit", "Production overheads", "Administration overheads", "Selling and distribution overheads"],
    y: { "2324": Y(3, "a", 5, "Define what an overhead is and provide the THREE main categories of overheads.") } },
  { id: "ohex", a: "cls", n: "Examples of overheads by category", k: "points",
    learn: { cols: [["Production", "violet", [["Factory rent and rates", "", ""], ["Factory light and heat", "", ""], ["Supervisors' wages", "", ""], ["Depreciation of machinery", "", ""], ["Factory insurance, machine maintenance, canteen, indirect materials", "", ""]]], ["Admin and S&D", "sky", [["Admin: office salaries", "Stationery, postage, audit fees, office rent, accountants.", ""], ["S&D: advertising", "Sales wages and commission, delivery and transport, promotions, warehouse.", ""]]]],
      hook: "<b>Production = anything in the FACTORY that isn't direct.</b>" },
    pts: ["Production overheads (4)", "Administration overheads (4)", "Selling and distribution overheads (4)"],
    y: { "2425": Y(2, "c", 12, "Provide FOUR (4) expenses of each of the following overhead categories: (i) production overheads; (ii) administration overheads; (iii) selling & distribution overheads."),
      "2627": Y(2, "c", 10, "Provide FIVE (5) examples of expenses/costs which can be classified as Production Overheads.", "", ["Factory rent / rates", "Factory light and heat / insurance", "Supervisors' wages", "Depreciation of factory machinery", "Machine maintenance / canteen / indirect materials"]) } },

  /* ---------------- overheads and job costing ---------------- */
  { id: "ohtab", a: "job", n: "Overhead analysis table (TCCO)", k: "calc",
    learn: { fig: "ohflow", table: [["Overhead", "Basis"], ["Rent, rates, repairs, lighting", "Floor area"], ["Heating, or light and heat", "Volume"], ["Depreciation of buildings", "Book value of buildings (or floor area)"], ["Equipment or plant depreciation and insurance", "Book value of equipment / plant valuation"], ["Machine maintenance, power", "Machine hours"], ["Canteen, admin, supervision", "Number of employees"], ["Indirect materials or labour with a ratio", "The ratio given"], ["Service departments", "What the question says (usually machine hours)"]], calc: "ohtab",
      hook: "<b>Cost ÷ total basis × the department's share.</b> Check: TCCO adds to the total, and service columns end at 0." },
    pts: ["Layout: overhead, basis, total, one column per department", "Correct basis for each overhead", "Apportionment arithmetic correct", "TCCO totals correct and add to the total", "Service departments reapportioned (if any)"],
    y: { "2324": Y(3, "b", 30, "Prepare an overhead analysis table which apportions all overheads to each relevant department.", "TCCO: Intake €158,000 · Manufacturing €407,000 · Assembly €166,250"),
      "2526": Y(3, "a", 22, "Allocate the appropriate amount of overhead to each department in order to calculate the Total Cost Centre Overhead (TCCO).", "TCCO: 201,900 / 151,200 / 66,600 / 72,300 · after reapportioning (40:60): Prod 1 €257,460, Prod 2 €234,540"),
      "2627": Y(3, "a", 30, "Prepare an overhead analysis table which apportions all overheads to each relevant department.", "TCCO: Receiving €61,800 · Making €167,000 · Packing €45,200") } },
  { id: "oar", a: "job", n: "OAR, job overhead and profit margin", k: "steps",
    learn: { list: [["OAR for each department", "Adjusted TCCO ÷ the DEPARTMENT's total hours (machine or labour, whatever the question says). Write it as €__ per hour."], ["Overhead absorbed by the job", "The JOB's hours in each department × that department's OAR. Add them."], ["Total cost", "Direct materials + direct labour (prime cost) + absorbed overhead."], ["Profit", "Selling price − total cost."], ["Profit margin %", "Profit ÷ SELLING PRICE × 100. (Mark-up would be ÷ cost.)"]], fig: "ohflow",
      hook: "<b>The rate uses the department's hours. The charge uses the job's hours.</b>" },
    pts: ["OAR formula: TCCO ÷ department hours", "OARs correct, with units", "Job overhead: job hours × OAR for each department", "Total cost correct", "Profit margin % on selling price"],
    y: { "2324": Y(3, "b", 15, "…and calculate the Profit Margin Percentage for Job No. 245 using Machine Hours as the basis of allocation.", "OARs €15.80 / €20.35 / €33.25 per mh · job overhead €619 · total cost €102,619 · margin 14.48%"),
      "2526": Y(3, "b", 18, "Calculate a machine hour overhead absorption rate for Production Department 1 and Production Department 2, and how much production overhead will be absorbed by Job Number 381.", "€128.73 and €78.18 per machine hour · Job 381 absorbs €335.64"),
      "2627": Y(3, "b", 20, "Calculate the Profit Margin Percentage for job no. 982 using Labour Hours as the basis of allocation.", "OARs €200 / €100 / €50 per labour hour · job overhead €4,250 · total cost €39,800 · margin 17.08%") } },
  { id: "sp", a: "job", n: "Selling price build-up", k: "calc",
    learn: { fig: "spstack", figcap: "Kirest 2024/25: each layer is a % of a layer below it", calc: "sp",
      hook: "<b>Underline what each % is OF</b> before you start: prime cost, production cost, admin overhead or unit cost." },
    pts: ["Direct materials and labour worked out", "Prime cost", "Production overhead on the right base", "Production cost", "Admin (and S&D) on the right base", "Unit cost", "Profit and selling price"],
    y: { "2425": Y(2, "d", 20, "Kirest Limited: direct material X 4 metres @ €16; Y 3 metres @ €22; machine 2 hours @ €25; manual 3 hours @ €15; direct expenses €20; production overhead 10% of prime cost; administration 20% of production cost; S&D 150% of administration overheads; profit mark-up 25% of unit cost. Calculate the selling price and present it in a suitable form.", "Prime €245 · production €269.50 · admin €53.90 · S&D €80.85 · unit cost €404.25 · selling price €505.31"),
      "2526": Y(3, "d", 10, "Calculate the selling price for Job Number 381.", "Prime €324 · + OH €335.64 · + admin €32.40 · unit cost €692.04 · selling price €899.65"),
      "2627": Y(2, "d", 22, "Calculate the selling price of the above product and present it in a suitable form.", "Prime €90 · production €108 · admin €16.20 · unit cost €124.20 · + 30% €37.26 · selling price €161.46") } },

  /* ---------------- labour ---------------- */
  { id: "labdef", a: "lab", n: "Labour terms explained", k: "points",
    learn: { letters: [["T", "Time rate", "Paid per hour worked, whatever the output. Simple, but no incentive to work faster.", "€16 an hour"], ["P", "Piece rate", "Paid per GOOD unit produced. Rewards effort, but quality can suffer.", "€4 a unit"], ["I", "Idle time", "Paid time when no work is done. Controllable (breakdown) goes to overhead.", "Waiting for a repair"], ["O", "Overtime", "Hours beyond the normal week, paid at a premium. The premium is usually overhead.", "Time and a half"], ["D", "Direct labour", "Wages of people working on the product.", "Assembler"], ["N", "Indirect labour", "Wages of people who don't work on the product.", "Supervisor, cleaner, storeman"], ["L", "Labour turnover", "The rate staff leave and are replaced: replaced ÷ average workforce × 100.", ""]],
      hook: "<b>One sentence and one example per term.</b>" },
    pts: ["Term 1 explained", "Term 2 explained", "Term 3 explained", "Term 4 explained"],
    y: { "2324": Y(2, "d", 8, "Explain the following terms: (i) Time Rate; (ii) Piece Rate; (iii) Idle Time; (iv) Overtime.", "", ["Time rate: paid per hour", "Piece rate: paid per good unit", "Idle time: paid but not working", "Overtime: beyond normal hours at a premium"]),
      "2425": Y(3, "c", 10, "Explain what is meant by the following terms: (i) Direct labour cost; (ii) Indirect labour cost; and (iii) Labour turnover.", "", ["Direct labour: works on the product, example", "Indirect labour: doesn't, example", "Labour turnover: rate of leavers replaced", "Formula: replaced ÷ average workforce × 100"]) } },
  { id: "pay", a: "lab", n: "Time rate and differential piecework pay", k: "calc",
    learn: { fig: "pwbands", calc: "pay",
      hook: "<b>Time rate: all hours × rate, plus the premium on overtime hours. Piecework: each band at its own rate.</b>" },
    pts: ["Time rate: basic for all hours", "Overtime premium on the extra hours", "Time-rate total for each employee", "Piecework: first band", "Piecework: higher bands only on units inside them", "Totals for each employee and overall"],
    y: { "2324": Y(2, "e", 22, "Juerter Limited: basic week 40 hours, €16 an hour, overtime premium 50%. Gerald 44 hours, 240 units; Martin 40 hours, 260 units; Ruth 43 hours, 180 units. Differential piecework: up to 200 units €3.00 each; 200–250 units €4.00 per unit over 200; over 250 units €5 per unit over 250. Calculate the pay for each employee and the total for week 1 using (i) the time-based system and (ii) the differential piecework system.", "Time: Gerald €736, Martin €640, Ruth €712 = €2,088 · Piecework: €760, €850, €540 = €2,150"),
      "2526": Y(2, "a", 18, "Calculate the Gross Wage Paid to each Employee.", "Aidan €480 · Bethany €800 · Cathal €1,025") } },
  { id: "clock", a: "lab", n: "Clock card, overtime and bonus", k: "calc",
    learn: { calc: "clock", hook: "<b>All hours at basic first. Then add only the EXTRA for overtime. Then check the bonus.</b>" },
    pts: ["Paid hours for each day (lunch taken off)", "Total hours 54", "Basic earnings: all hours × €15", "Overtime premium calculated", "Bonus test: actual vs expected output", "Gross earnings €1,026"],
    y: { "2425": Y(3, "a", 20, "Calculate the gross earnings for Sean for the week.", "54 hours: basic €810 + premium €135 + bonus €81 = €1,026") } },
  { id: "jobchg", a: "lab", n: "Labour cost charged to each job", k: "steps",
    learn: { list: [["Hours per job", "Add each job's hours from the time sheet (Job 15: 10 + 8 = 18 hours)."], ["Charge jobs at the BASIC rate", "Job hours × €15. Job 15 = €270."], ["Premium to overhead", "Overtime was a general requirement, so the €135 premium goes to production overhead."], ["Bonus to overhead", "The €81 bonus can't be traced to one job: production overhead."], ["Check", "Jobs €810 + overhead €216 = gross pay €1,026."]], fig: "wages",
      hook: "<b>Jobs get basic. Overhead gets the extras.</b>" },
    pts: ["Each job's hours", "Jobs charged at the basic rate", "Premium charged to production overhead (general requirement)", "Bonus charged to production overhead", "Totals reconcile to gross pay"],
    y: { "2425": Y(3, "b", 20, "Calculate the total labour cost chargeable to each job and any charge to the production overhead account.", "Jobs at €15/hr: 10 €45 · 11 €150 · 12 €45 · 13 €105 · 14 €60 · 15 €270 · 16 €135 = €810 · production overhead €216 (premium 135 + bonus 81)") } },
  { id: "otdi", a: "lab", n: "Overtime: direct or indirect?", k: "calc",
    learn: { text: "Overtime premium is <mark>direct</mark> only if <mark>one specific job caused it</mark>. Otherwise it's <mark>indirect</mark>: production overhead.", calc: "otdi",
      hook: "<b>Who caused it?</b> A customer's rush job = direct to that job. Anything else = overhead." },
    pts: ["Customer request: direct, charged to that job", "Inefficiency: indirect, production overhead", "Another department's delay: indirect, overhead (of the department responsible)", "General policy: indirect, production overhead"],
    y: { "2526": Y(2, "b", 16, "Indicate whether the overtime is a direct or indirect labour cost and how it should be accounted for: (1) at the special request of the customer; (2) because of lack of efficiency within the department; (3) because of a delay caused by another department; (4) as part of general company policy.") } },
  { id: "turn", a: "lab", n: "Labour turnover: meaning and calculation", k: "calc",
    learn: { text: "Labour turnover is the <mark>rate at which employees leave and are replaced</mark> over a period.", formula: "Labour turnover % = number replaced ÷ average workforce × 100", calc: "turn",
      hook: "<b>Use the number REPLACED, not the number who left.</b> Average = (start + end) ÷ 2." },
    pts: ["Meaning: rate staff leave and are replaced", "Formula", "Average workforce (400 + 392) ÷ 2 = 396", "92 ÷ 396 × 100 = 23.23%"],
    y: { "2526": Y(2, "c/d", 12, "Explain the term ‘Labour Turnover’ and provide the formula (6 marks). Calculate the labour turnover: 400 employees at the start of the year, 392 at the end; 100 left and 92 were replaced (6 marks).", "Average workforce 396 · 92 ÷ 396 × 100 = 23.23%") } },
  { id: "turnwhy", a: "lab", n: "Why labour turnover matters", k: "points",
    learn: { letters: [["€", "Recruitment and training costs", "Every leaver has to be replaced and trained.", ""], ["↓", "Lost output", "New staff are slower while they learn.", ""], ["!", "More mistakes and waste", "Inexperienced staff make more errors.", ""], ["?", "A warning sign", "High turnover suggests poor pay, morale or management: an unstable company.", ""]],
      hook: "<b>High turnover = cost + instability.</b>" },
    pts: ["Recruitment and training costs", "Lost output / more mistakes", "Signals low morale or poor management", "Shows how stable the workforce is"],
    y: { "2526": Y(2, "d(ii)", 4, "Outline why labour turnover is an important statistic in trying to establish the stability of a company.") } }
];

const P = (id, label, short, examiner, mins) => ({ id, label, short, sitting: "Winter", examiner, mins, answer: 2, rule: "Answer 2 of 3", qs: Object.fromEntries([1, 2, 3].map(n => [n, Object.assign({ total: 50 }, stems[id] && stems[id][n] ? { stem: stems[id][n] } : {})])) });
module.exports = {
  slug: "cost-accounting-core",
  format: "Answer 2 of 3 · 50 marks each · 1.5–2 hours", minPerMark: 1.2,
  intro: "Every paper has an overheads or selling-price question, an inventory question and a labour or cost-classification question. Overheads came up in three of the four papers: make it your banker.",
  areas: [{ id: "job", name: "Overheads and job costing", letter: "O", color: "coral" }, { id: "inv", name: "Inventory", letter: "I", color: "sky" }, { id: "lab", name: "Labour", letter: "L", color: "mint" }, { id: "cls", name: "Cost classification", letter: "C", color: "violet" }],
  papers: [P("2324", "2023/24", "23/24", "Conor Foley", 90), P("2425", "2024/25", "24/25", "Conor Foley", 90), P("2526", "2025/26", "25/26", "Conor Foley", 90), P("2627", "2026/27", "26/27", "Alma Devaney", 120)],
  parts
};
