// Source for data/business-management.json
const tw = (head, rows) => `<div class="tablewrap"><table><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
const std = `<p class="muted" style="font-size:13px">Written from standard management theory. Your Week 1–2 slides are PDFs, so check these terms against them.</p>`;

const notes = {
mgr: `${std}
<p><span class="k">Management</span> is getting things done efficiently and effectively through and with other people.</p>
<ul><li><b>Efficiency</b> = doing things right: getting the most output from the least input (resources).</li><li><b>Effectiveness</b> = doing the right things: achieving the organisation's goals.</li></ul>
${tw(["Level", "Who", "Focus"], [["Top", "CEO, MD, directors", "Strategy, long-term direction"], ["Middle", "Department and regional managers", "Turning strategy into plans, managing managers"], ["First-line", "Supervisors, team leaders", "Day-to-day operations, front-line staff"]])}
<p><span class="k">Katz's three skills:</span> technical (most needed at first-line level), human (needed at every level), conceptual (most needed at top level).</p>
<p><span class="k">Functions</span> (from Fayol): Planning, Organising, Leading (commanding/directing), Coordinating, Controlling.</p>
<p><span class="k">Mintzberg's 10 roles</span> (from watching what managers actually do: brief, fragmented, varied work, not neat planning):</p>
${tw(["Group", "Roles"], [["Interpersonal", "Figurehead, Leader, Liaison"], ["Informational", "Monitor, Disseminator, Spokesperson"], ["Decisional", "Entrepreneur, Disturbance handler, Resource allocator, Negotiator"]])}
<p>Apply it to a real manager, e.g. Elliott Hill (Nike CEO, from intern to CEO): figurehead at launches, spokesperson to investors, entrepreneur in strategy shifts, disturbance handler when sales fall.</p>`,
classic: `
<p><span class="k">Why early theory emerged when it did:</span> the Industrial Revolution brought rapid industrialisation, large factories, mass standardised production and a big unskilled workforce. Work was inconsistent and rule-of-thumb, with no formal way to organise, supervise and control it. Managers needed efficiency and consistency.</p>
<p><span class="k">Taylor: scientific management</span> asked "how do we do each <i>task</i> most efficiently?" Time-and-motion study to find the one best way, standardised tools and methods, scientific selection and training of workers, piece-rate pay, and a split between managers (plan) and workers (do). Standardisation fixed inconsistency, so products got better.</p>
<p><span class="k">Fayol: administrative theory</span> asked "how do we organise the whole <i>organisation</i>?" He was an engineer who rose to MD of a French mining company and turned it from near-insolvency to excellent condition. His managerial functions are planning, organising, commanding, coordinating and controlling. Of the 14 principles, the top 6 are division of work, unity of command, scalar chain, unity of direction, authority and responsibility, and equity. The rest: discipline, subordination of individual interest, remuneration, centralisation, order, stability of tenure, initiative, esprit de corps.</p>
<p><span class="k">Weber: bureaucracy.</span> Clear hierarchy of authority, division of labour, written rules and procedures, impersonality, selection and promotion on merit and qualifications, careers, and records.</p>
<p><span class="k">Taylor vs Fayol at TUS:</span> Taylor would time how fast staff process a registration. Fayol would ask how admissions are planned, how departments are organised, and whether there's a clear line of command.</p>
<p><span class="k">Who benefits (exam favourite):</span> organisations that need consistency and efficiency, such as hotel chains, Revenue, telecom call centres, Ryanair, banks and Revolut. <span class="k">Who doesn't:</span> creative organisations like Electric Picnic, the Rose of Tralee or gaming studios, where rigid rules restrict flexibility and innovation and put creative people off.</p>
<p><span class="k">Criticisms:</span> treats workers like machines, ignores social and psychological needs, which led to the behavioural school (Mayo).</p>`,
motiv: `
<p><span class="k">Maslow's hierarchy</span> (bottom up): physiological (pay for food and shelter) → safety (job security, safe conditions, pension) → social (teams, belonging) → esteem (recognition, status, promotion) → self-actualisation (challenge, growth). A satisfied need no longer motivates, so managers must find the employee's current level.</p>
<p><span class="k">Mayo: the Hawthorne Studies</span> (Western Electric, Chicago, 1924–33) began the behavioural (human relations) school, 1920–45.</p>
<ul><li>Productivity rose whatever the lighting change. Workers responded to the <b>attention</b>: the <b>Hawthorne effect</b>.</li>
<li>Informal groups exert strong social control over work habits. Workers act as a group, not as individuals.</li>
<li>Recognition, security and belonging matter more to morale than physical conditions.</li>
<li>Money isn't the only motivator. Supervisors have significant influence on output.</li>
<li>Group collaboration must be planned and developed.</li></ul>
<p><span class="k">Herzberg's two-factor theory</span> (motivation-hygiene), influenced by Maslow. Interviews with workers, engineers and accountants found satisfaction and dissatisfaction aren't on one scale.</p>
${tw(["Hygiene factors (extrinsic)", "Motivators (intrinsic)"], [["Pay, job security, working conditions, company policy, supervision, relationships with colleagues", "Achievement, recognition, the work itself, responsibility, advancement, growth"], ["Absent → dissatisfaction. Present → no dissatisfaction, but NOT motivation", "Present → real motivation and satisfaction"]])}
<p>Fixing a hygiene problem (low pay, bad supervision) removes complaints but rarely creates drive. Hygiene factors have a ceiling. This is why some HR programmes don't work.</p>`,
env: `${std}
<p><span class="k">PESTEL</span> scans the external macro-environment: <b>P</b>olitical (government stability, trade policy, Brexit), <b>E</b>conomic (interest rates, inflation, unemployment, exchange rates), <b>S</b>ocial (demographics, lifestyle trends), <b>T</b>echnological (AI, automation, e-commerce), <b>E</b>nvironmental (climate, carbon tax, sustainability), <b>L</b>egal (employment law, GDPR, consumer law).</p>
<p><span class="k">Globalisation</span> is the growing integration of economies through trade, investment, technology and the movement of people. Drivers: technology, falling transport costs, trade agreements (EU single market), multinationals. Opportunities: bigger markets, cheaper inputs, economies of scale. Threats: global competition, supply-chain risk, exposure to shocks elsewhere. Ireland is a small open economy that depends heavily on FDI.</p>
<p><span class="k">SWOT</span>: Strengths and Weaknesses are <b>internal</b>. Opportunities and Threats are <b>external</b> (they often come from the PESTEL). Match strengths to opportunities, and fix the weaknesses that expose you to threats.</p>
<p><span class="k">Porter's five forces</span> (industry competitiveness): threat of new entrants, bargaining power of suppliers, bargaining power of buyers, threat of substitutes, and rivalry among existing competitors. Strong forces mean lower industry profitability.</p>
<p><span class="k">When to use Porter rather than other tools:</span> Porter analyses one <b>industry's</b> competitiveness and attractiveness, so use it to decide whether to enter or invest in a market, or to see where power lies. PESTEL scans the wider <b>macro</b> environment. SWOT looks at <b>one firm</b>, internal and external. Porter suits a stable industry with clear boundaries, and is weaker for fast-changing digital markets or complementary partnerships.</p>
<p><span class="k">Scanning the macro environment</span> means systematically monitoring external forces (PESTEL) to spot opportunities and threats early, so strategy can adapt before competitors do.</p>
<p>Exam tip: apply every factor to the case company (Purcells in the case study). Generic lists score poorly.</p>`,
};

const topics = [
  { id: "lead", name: "Leadership: Great Man and Trait Theory", modes: ["written", "cards", "drill"], why: "New since November, with an exam-prep deck. Kelly's practice question is on the core assumptions of both theories.", notes: `
<p><span class="k">Leadership</span> is the process of influencing others to achieve a common goal or shared vision. Kelly's components: it's a <b>process</b> (interactive, not one-way), it involves <b>influence</b> (without influence there's no leadership), it occurs in <b>groups</b> (needs followers), and it involves <b>common goals</b>.</p>
<p><span class="k">Leaders vs managers:</span> "Managers do things right; leaders do the right things." Management plans, organises and controls resources. Leadership inspires, influences and creates change. Kotter (1990): both are essential for an organisation to prosper. People <i>follow</i> leaders but <i>work for</i> managers.</p>
<p><span class="k">Assigned vs emergent leaders:</span> assigned through position or birthright (CEO, plant manager). Emergent leaders rise informally (Jim Larkin in the 1913 Dublin Lockout, Greta Thunberg). They communicate well, are informed, seek opinions, initiate ideas and are firm without being rigid (Smith and Foti, 1998). <b>Social Identity Theory</b> (Hogg, 2001): leaders emerge where they best fit the group's prototype.</p>
<p><span class="k">Power</span> (French and Raven, 1962; Raven, 1965), 6 sources: <b>referent, expert, legitimate, reward, coercive, informational</b>. Position power comes from the role (legitimate, reward, coercive). Personal power comes from the person (referent, expert).</p>
<h4>Great Man Theory (19th century)</h4>
<p>Associated with <b>Thomas Carlyle</b> ("The history of the world is but the biography of great men", <i>On Heroes</i>, 1841) and Francis Galton. It was the dominant view until the mid-20th century.</p>
<ul><li><b>Core assumptions:</b> leaders are <b>born, not made</b> (innate, inherited) · leadership belongs to a <b>rare few</b> with exceptional qualities (courage, intelligence, charisma, decisiveness) · they <b>emerge when circumstances call</b> for them · their actions <b>shape history</b> · leadership comes from the individual, not context or followers.</li>
<li><b>Examples:</b> Churchill, Alexander the Great, Lincoln, Napoleon, Caesar, Gandhi, Mandela.</li>
<li><b>Criticisms:</b> elitist and class-based · gender bias ("great <i>men</i>", contradicted by Mary Robinson, Merkel, Ardern) · Western cultural bias · ignores context and followers · unfalsifiable (if a great man fails, he "wasn't truly great") · not empirically validated.</li>
<li><b>Merit:</b> identified a core set of traits, and was the starting point that led to better theories.</li></ul>
<h4>Trait Theory (1930s–1940s onwards)</h4>
<ul><li><b>Core assumptions:</b> leaders have <b>identifiable, measurable personal traits</b> that <b>distinguish them from non-leaders</b> and can <b>predict who will lead</b>. Early versions said these are inherited. Modern research treats traits as <b>influences on potential, not a guarantee</b>, with skills, experience and the situation also mattering.</li>
<li><b>Difference from Great Man:</b> you don't need to be a historic figure. Leadership traits are spread more widely, and the approach is more scientific and empirical.</li>
<li><b>Stogdill (1948)</b> reviewed over 100 trait studies spanning 40 years. Trait categories: physiological, demographic, personality, intellective, task-related, social. His 1974 survey lists drive for responsibility, persistence, risk-taking and originality, initiative, self-confidence, accepting consequences, tolerating stress and frustration, influencing others.</li>
<li><b>Mann (1959):</b> intelligence, masculinity, adjustment, dominance, extraversion, conservatism.</li>
<li><b>Kirkpatrick and Locke (1991):</b> drive, leadership motivation, honesty and integrity, self-confidence, cognitive ability, knowledge of the business.</li>
<li><b>Criticisms:</b> no universal list of traits · the same traits don't work in every context or culture · <b>ignores the situation</b> · traits like integrity or charisma are hard to measure · describes who leaders are, not what they do.</li>
<li><b>Still relevant?</b> Largely replaced by more dynamic theories, but it laid the groundwork for understanding the personal attributes behind effective leadership.</li></ul>
<h4>Later theories and styles</h4>
<p><b>Behavioural</b> (environment and conditioning shape leaders) · <b>Situational/contingency</b> (adapt your style: commanding, coaching, persuading, participating, delegating) · <b>Transactional</b> (rewards and penalties, order and structure; most common in corporate workplaces) · <b>Transformational</b> (positive relationships and inspiration; often seen as the most effective today).</p>
<p><b>Styles:</b> coach, visionary, servant, autocratic, laissez-faire, democratic, pacesetter, bureaucratic.</p>
<p><b>Leadership myths</b> Kelly debunks: leadership is rare · leaders are charismatic · leaders exist only at the top · leaders control and direct (really, they empower) · leaders are born, not made.</p>` },
  { id: "mgr", name: "Managers and management", modes: ["cards", "drill", "written"], why: "Definitions, levels, skills and roles. Learn the lists, then practise applying them to a real manager.", notes: notes.mgr },
  { id: "classic", name: "Classical theory: Taylor, Fayol, Weber", modes: ["written", "cards", "drill"], why: "The sample exam question is on this. Practise the 'why then?' and 'which organisations benefit?' answers.", notes: notes.classic },
  { id: "motiv", name: "Motivation: Maslow, Mayo, Herzberg", modes: ["cards", "written", "drill"], why: "Three theories, each with findings to apply. Flashcards first, then exam answers.", notes: notes.motiv },
  { id: "env", name: "Business environment", modes: ["written", "cards"], why: "PESTEL, SWOT and five forces are frameworks you apply to a case. Practise writing, not just listing.", notes: notes.env },
];

const Q = (t, q, o, a, e) => ({ t, q, o, a, e });
const questions = [
  Q("lead", "'Managers do things right; leaders…'", ["…do things fast", "…do the right things", "…control resources", "…follow rules"], 1, "Management plans and controls; leadership inspires and creates change."),
  Q("lead", "Great Man Theory is most associated with:", ["Stogdill", "Thomas Carlyle", "Kotter", "Mintzberg"], 1, "'The history of the world is but the biography of great men.'"),
  Q("lead", "A core assumption of Great Man Theory is that leaders are:", ["Made through training", "Born, not made", "Chosen by followers", "Defined by the situation"], 1, ""),
  Q("lead", "Which is a criticism of Great Man Theory?", ["Too scientific", "Gender bias and elitism", "Too focused on followers", "Too many traits"], 1, "It also ignores context and followers and can't be disproved."),
  Q("lead", "How does Trait Theory differ from Great Man Theory?", ["It says leaders are made", "Leaders needn't be historic figures, and traits are measured scientifically", "It ignores personality", "It focuses on followers"], 1, ""),
  Q("lead", "Stogdill (1948) reviewed:", ["10 CEOs", "Over 100 trait studies across four decades", "Military leaders only", "The Hawthorne plant"], 1, ""),
  Q("lead", "Which is one of Kirkpatrick and Locke's (1991) core traits?", ["Height", "Knowledge of the business", "Masculinity", "Wealth"], 1, "Also drive, leadership motivation, honesty and integrity, self-confidence, cognitive ability."),
  Q("lead", "The main criticism of Trait Theory is that it:", ["Ignores the situation and context", "Is too complex", "Focuses on followers", "Has too few studies"], 0, ""),
  Q("lead", "A leader who rises informally without a formal position, like Jim Larkin, is a(n):", ["Assigned leader", "Emergent leader", "Bureaucratic leader", "Transactional leader"], 1, ""),
  Q("lead", "Power based on being liked and admired is:", ["Legitimate", "Referent", "Coercive", "Reward"], 1, "French and Raven: referent, expert, legitimate, reward, coercive, informational."),
  Q("lead", "Power from specialist knowledge is:", ["Expert", "Legitimate", "Reward", "Referent"], 0, ""),
  Q("lead", "Leadership based on rewards, penalties, order and structure is:", ["Transformational", "Transactional", "Servant", "Laissez-faire"], 1, ""),
  Q("lead", "A leader who delegates and gives little supervision is:", ["Autocratic", "Laissez-faire", "Pacesetter", "Bureaucratic"], 1, ""),
  Q("lead", "Kotter (1990) argued that:", ["Leadership replaces management", "Both leadership and management are essential", "Management is outdated", "Only CEOs lead"], 1, ""),
  Q("mgr", "Efficiency means:", ["Doing the right things", "Doing things right: the most output from the least input", "Achieving goals at any cost", "Hiring more staff"], 1, "Effectiveness = doing the right things (achieving goals)."),
  Q("mgr", "Effectiveness means:", ["Minimising costs", "Achieving the organisation's goals", "Working faster", "Following rules"], 1, ""),
  Q("mgr", "Which skill matters MOST for top managers (Katz)?", ["Technical", "Conceptual", "Clerical", "Manual"], 1, "Technical matters most at first-line level. Human skills matter at every level."),
  Q("mgr", "A supervisor or team leader is a:", ["Top manager", "Middle manager", "First-line manager", "Non-manager"], 2, ""),
  Q("mgr", "Mintzberg's three groups of managerial roles:", ["Planning, organising, controlling", "Interpersonal, informational, decisional", "Technical, human, conceptual", "Top, middle, first-line"], 1, ""),
  Q("mgr", "A CEO cutting the ribbon at a new store opening is Mintzberg's:", ["Negotiator", "Figurehead", "Monitor", "Resource allocator"], 1, "Interpersonal role."),
  Q("mgr", "A manager dealing with a sudden strike is Mintzberg's:", ["Disturbance handler", "Entrepreneur", "Disseminator", "Liaison"], 0, "Decisional role."),
  Q("mgr", "Passing information from outside to staff inside is Mintzberg's:", ["Spokesperson", "Disseminator", "Monitor", "Figurehead"], 1, "Spokesperson passes information to outsiders."),
  Q("mgr", "Mintzberg found that managers' work is:", ["Neatly planned and reflective", "Brief, varied and fragmented", "Mostly paperwork", "Purely strategic"], 1, ""),
  Q("classic", "Early management theory developed mainly because of:", ["The internet", "Industrialisation, large factories and mass production", "Globalisation", "Trade unions"], 1, "A need for formal ways to organise, supervise and control work."),
  Q("classic", "Taylor's scientific management focused on:", ["The whole organisation's structure", "Finding the one best way to do each task", "Workers' social needs", "Strategy"], 1, "Time-and-motion study."),
  Q("classic", "Fayol's approach is known as:", ["Scientific management", "Administrative theory", "Bureaucracy", "Human relations"], 1, ""),
  Q("classic", "'Each employee should receive orders from one superior only' is Fayol's:", ["Scalar chain", "Unity of command", "Unity of direction", "Division of work"], 1, "The salesperson told 12% by marketing and 6% by finance breaks it."),
  Q("classic", "'A clear line of authority from top to bottom' is Fayol's:", ["Scalar chain", "Equity", "Centralisation", "Order"], 0, ""),
  Q("classic", "Which is NOT one of Fayol's management functions?", ["Planning", "Organising", "Motivating with piece rates", "Controlling"], 2, "Piece rates are Taylor. Fayol: plan, organise, command, coordinate, control."),
  Q("classic", "Weber's bureaucracy features:", ["Informal groups", "Clear hierarchy, written rules, impersonality, merit-based promotion", "Flexible roles", "Self-managed teams"], 1, ""),
  Q("classic", "Which organisation is LEAST suited to Taylorism?", ["A telecom call centre", "Ryanair", "A creative festival like Electric Picnic", "Revenue"], 2, "Rigid efficiency focus restricts creativity."),
  Q("classic", "A key criticism of classical theory is that it:", ["Was too focused on people", "Treated workers like machines and ignored social needs", "Had no principles", "Ignored efficiency"], 1, "This led to the behavioural school."),
  Q("motiv", "In Maslow's hierarchy, job security is a:", ["Physiological need", "Safety need", "Social need", "Esteem need"], 1, ""),
  Q("motiv", "The top of Maslow's hierarchy is:", ["Esteem", "Self-actualisation", "Social", "Safety"], 1, ""),
  Q("motiv", "Maslow argued that:", ["All needs motivate equally", "A satisfied need no longer motivates", "Money is the only motivator", "Needs have no order"], 1, ""),
  Q("motiv", "The Hawthorne Studies took place at:", ["Ford, Detroit", "Western Electric, Chicago", "Toyota, Japan", "General Motors"], 1, "1924–1933."),
  Q("motiv", "The Hawthorne effect is:", ["Productivity rising because workers feel observed and valued", "Pay increasing output", "Lighting improving output", "Fatigue lowering output"], 0, ""),
  Q("motiv", "A key finding of Mayo was that:", ["Money is the sole motivator", "Informal groups strongly influence worker behaviour", "Physical conditions matter most", "Supervisors have no effect"], 1, ""),
  Q("motiv", "Mayo's work began which school of thought?", ["Classical", "Behavioural (human relations)", "Quantitative", "Contingency"], 1, ""),
  Q("motiv", "In Herzberg's theory, salary is a:", ["Motivator", "Hygiene factor", "Self-actualisation need", "Esteem need"], 1, "Its absence causes dissatisfaction, but its presence doesn't motivate."),
  Q("motiv", "Which is a Herzberg MOTIVATOR?", ["Clean toilets", "Free parking", "Recognition and achievement", "Company policy"], 2, "Motivators are intrinsic."),
  Q("motiv", "Improving hygiene factors will:", ["Strongly motivate staff", "Remove dissatisfaction but not create motivation", "Have no effect at all", "Reduce productivity"], 1, ""),
  Q("motiv", "Intrinsic motivation comes from:", ["Rewards and punishments", "Within the person: the satisfaction of the work itself", "The manager", "Pay"], 1, ""),
  Q("env", "In SWOT, which are internal?", ["Opportunities and threats", "Strengths and weaknesses", "All four", "Threats only"], 1, ""),
  Q("env", "A rise in ECB interest rates is which PESTEL factor?", ["Political", "Economic", "Social", "Legal"], 1, ""),
  Q("env", "GDPR is which PESTEL factor?", ["Legal", "Technological", "Social", "Environmental"], 0, ""),
  Q("env", "Which is one of Porter's five forces?", ["Inflation", "Threat of substitutes", "Brand loyalty", "Interest rates"], 1, "New entrants, suppliers, buyers, substitutes, rivalry."),
  Q("env", "Globalisation means:", ["Firms only trading at home", "Growing integration of economies through trade, investment and technology", "Government ownership", "Higher tariffs"], 1, ""),
];

const C = (t, f, b) => ({ t, f, b });
const cards = [
  C("lead", "Definition of leadership", "A process whereby an individual influences a group to achieve a common goal. Process · influence · groups · common goals."),
  C("lead", "Leaders vs managers", "Managers do things right (plan, organise, control); leaders do the right things (inspire, influence, change). Kotter: both essential."),
  C("lead", "Great Man Theory: core assumptions", "Born not made · rare few with exceptional qualities · emerge when needed · shape history · individual, not context."),
  C("lead", "Great Man Theory: who and when", "Thomas Carlyle (and Galton), 19th century. Churchill, Alexander the Great, Lincoln."),
  C("lead", "Great Man Theory: criticisms", "Elitist, gender and cultural bias, ignores context and followers, unfalsifiable, no empirical evidence."),
  C("lead", "Trait Theory: core assumptions", "Identifiable, measurable traits distinguish leaders and predict who leads. Modern view: traits influence potential, not destiny."),
  C("lead", "Stogdill (1948)", "Reviewed 100+ trait studies. Categories: physiological, demographic, personality, intellective, task-related, social."),
  C("lead", "Kirkpatrick and Locke (1991)", "Drive, leadership motivation, honesty and integrity, self-confidence, cognitive ability, knowledge of the business."),
  C("lead", "Mann (1959)", "Intelligence, masculinity, adjustment, dominance, extraversion, conservatism."),
  C("lead", "Trait Theory: criticisms", "No universal trait list, ignores situation, hard to measure, says who leaders are, not what they do."),
  C("lead", "Assigned vs emergent leader", "Formal position (CEO) vs rises informally (Jim Larkin, Greta Thunberg)."),
  C("lead", "French and Raven: 6 sources of power", "Referent, expert, legitimate, reward, coercive, informational."),
  C("lead", "Transactional vs transformational", "Rewards and penalties, order (most common at work) vs inspiration and relationships (often most effective)."),
  C("lead", "Leadership myths", "Rare · charismatic · only at the top · leaders control (they empower) · born, not made."),
  C("mgr", "Efficiency vs effectiveness", "Doing things right (least input per output) vs doing the right things (achieving goals)."),
  C("mgr", "Three levels of management", "Top (strategy) · middle (turn strategy into plans) · first-line (day-to-day, supervise staff)."),
  C("mgr", "Katz's three skills", "Technical (first-line), human (all levels), conceptual (top)."),
  C("mgr", "Management functions", "Planning, organising, leading/commanding, coordinating, controlling."),
  C("mgr", "Mintzberg: interpersonal roles", "Figurehead, leader, liaison."),
  C("mgr", "Mintzberg: informational roles", "Monitor, disseminator, spokesperson."),
  C("mgr", "Mintzberg: decisional roles", "Entrepreneur, disturbance handler, resource allocator, negotiator."),
  C("mgr", "Mintzberg's finding about managerial work", "Brief, fragmented and varied, not the neat planning of classical theory."),
  C("classic", "Why early management theory emerged", "Industrial Revolution: big factories, mass standardised production, large unskilled workforce, inconsistent work. A need to organise, supervise and control."),
  C("classic", "Taylor's key question", "How do we do each TASK most efficiently? (time-and-motion, one best way)"),
  C("classic", "Taylor's principles", "Scientific study of tasks, standardised methods and tools, scientific selection and training, piece-rate incentives, managers plan / workers do."),
  C("classic", "Fayol's key question", "How do we organise the WHOLE organisation so the tasks fit together?"),
  C("classic", "Fayol's top 6 principles", "Division of work, unity of command, scalar chain, unity of direction, authority and responsibility, equity."),
  C("classic", "Unity of command vs unity of direction", "One boss per employee vs one plan and leader per objective."),
  C("classic", "Weber's bureaucracy", "Hierarchy, division of labour, written rules, impersonality, merit-based selection and promotion, records."),
  C("classic", "Organisations that benefit from Taylorism", "Need consistency and efficiency: hotel chains, Revenue, call centres, Ryanair, banks, Revolut."),
  C("classic", "Organisations that DON'T benefit", "Creative ones (Electric Picnic, Rose of Tralee, gaming). Rigidity kills flexibility and innovation."),
  C("classic", "Main criticism of classical theory", "Treats people like machines and ignores social and psychological needs."),
  C("motiv", "Maslow's hierarchy (bottom to top)", "Physiological → safety → social → esteem → self-actualisation."),
  C("motiv", "Maslow at work: examples", "Pay (physiological), security/pension (safety), teams (social), recognition/promotion (esteem), challenge (self-actualisation)."),
  C("motiv", "Hawthorne Studies", "Elton Mayo, Western Electric, Chicago, 1924–33. The start of the behavioural school."),
  C("motiv", "Hawthorne effect", "Output rises because workers feel observed and valued, not because of physical changes."),
  C("motiv", "Mayo's findings (4)", "Informal groups control behaviour · belonging and recognition beat physical conditions · money isn't the only motivator · supervisors influence output."),
  C("motiv", "Herzberg's hygiene factors", "Pay, security, conditions, policy, supervision, co-worker relations. They prevent dissatisfaction but don't motivate."),
  C("motiv", "Herzberg's motivators", "Achievement, recognition, the work itself, responsibility, advancement, growth."),
  C("motiv", "Intrinsic vs extrinsic motivation", "From the satisfaction of the task itself vs from external rewards or avoiding punishment."),
  C("motiv", "Why some HR programmes fail (Herzberg)", "They improve hygiene factors (bonuses, parking) that only remove complaints. They don't add motivators."),
  C("env", "PESTEL", "Political, economic, social, technological, environmental, legal."),
  C("env", "SWOT", "Strengths and weaknesses (internal) · opportunities and threats (external)."),
  C("env", "Porter's five forces", "New entrants, supplier power, buyer power, substitutes, competitive rivalry."),
  C("env", "Globalisation: opportunities and threats", "Bigger markets, cheaper inputs, scale · global competition, supply-chain risk, external shocks."),
];

const W = (t, src, marks, q, points) => ({ t, src, marks, q, points });
const written = [
  W("motiv", "Autumn 2025/26 Q1 (25 marks)", 25, "(a) Explain the Hawthorne Effect. [5] (b) Based on it, suggest an initiative managers could introduce to improve productivity. [10] (c) Critics argue the Hawthorne studies were too narrow, based on one industry, limiting generalisability. Discuss this criticism and its implications for modern organisations. [10]", [
    "(a) Output rises because workers feel observed and valued (Mayo, Western Electric, Chicago, 1924–33), not because of the physical change",
    "(b) A concrete initiative: e.g. regular one-to-one check-ins, recognition schemes, team huddles, involving staff in decisions. Say why it works (attention, belonging, informal groups)",
    "(c) Criticism: one factory, one country, mostly women assemblers in the 1920s, weak controls, so results may not transfer",
    "(c) Implications: test initiatives in your own context, measure results over time, don't assume attention alone sustains productivity",
    "(c) Balance: the core finding (social needs matter) is still supported, e.g. modern engagement and wellbeing programmes"]),
  W("motiv", "Autumn 2025/26 Q2 + Winter 2025/26 Q4 (25 marks)", 25, "(a) Explain Maslow's theory of motivation. [5] (b) Describe how managers can apply it to enhance productivity. [10] (c) Compare and contrast Maslow's and Herzberg's theories, outlining key similarities and differences. [10]", [
    "(a) Five levels: physiological, safety, social, esteem, self-actualisation. Lower needs first; a satisfied need no longer motivates",
    "(b) One workplace action per level: fair pay, secure contracts and pensions, team events, recognition and promotion, challenging projects and training",
    "(c) Similar: both content theories; Herzberg's hygiene factors ≈ Maslow's lower needs, motivators ≈ esteem and self-actualisation",
    "(c) Different: Maslow is a hierarchy (one scale, in order); Herzberg is two separate scales (dissatisfaction vs satisfaction)",
    "(c) Different: Herzberg is work-specific and research-based (interviews); Maslow is a general human theory. Herzberg says pay doesn't motivate; Maslow says it meets basic needs"]),
  W("env", "Autumn 2025/26 Q3 (25 marks)", 25, "Your client wishes to invest €100,000 in a Limerick business but can't decide between a restaurant and a supermarket. Apply Porter's Five Forces to the Irish supermarket sector and the Irish restaurant sector. Identify which is more competitive, and decide which your client should invest in, with a rationale and industry examples.", [
    "Supermarkets: very high entry barriers (scale, supplier deals: Tesco, Dunnes, SuperValu, Aldi, Lidl); high buyer power (price-sensitive); strong supplier leverage held by chains; intense rivalry",
    "Restaurants: low entry barriers but high failure rate; buyers have many choices; substitutes (takeaway, Deliveroo, cooking at home); rivalry high locally; rising costs (rent, wages, energy)",
    "Verdict on which is more competitive, with reasons per force",
    "Recommendation for €100k: a supermarket can't realistically be entered at that scale (a franchise like Centra/Spar could be); a restaurant is enterable but riskier",
    "Clear rationale and Limerick or Irish examples throughout"]),
  W("env", "Autumn 2025/26 Q4 (25 marks)", 25, "EasyScoot, a small Irish e-scooter company, plans to expand into Portugal. Using a strategic framework of your choice, analyse the key external factors that could influence the decision. Give examples for each factor and conclude with the potential risks and opportunities.", [
    "Name the framework (PESTEL) and say why it suits a macro-environment decision",
    "Political/Legal: EU single market (no tariffs), Portuguese e-scooter rules (speed limits, helmet and licensing rules), city permits",
    "Economic: euro (no currency risk), Portuguese incomes and tourism demand, competitor pricing (Lime, Bolt)",
    "Social: tourism in Lisbon and Porto, attitudes to micromobility, safety concerns · Technological: battery tech, apps, charging infrastructure",
    "Environmental: green transport push, EU climate targets, hilly cities affecting range",
    "Conclusion weighing risks (regulation, strong competitors) against opportunities (tourism, EU green funding)"]),
  W("classic", "Autumn 2025/26 Q5 (25 marks)", 25, "(a) Explain the main principles of classical management theory. [5] (b) Discuss how they have influenced modern organisational practices. [10] (c) Critically evaluate one key limitation of applying classical theory in today's dynamic business environment. [10]", [
    "(a) Taylor (scientific management, one best way), Fayol (5 functions, 14 principles), Weber (bureaucracy: hierarchy, rules, merit)",
    "(b) Modern links: standard operating procedures, KPIs and time targets (call centres, Amazon warehouses), org charts and job descriptions, merit-based HR",
    "(c) Pick ONE limitation and go deep: e.g. treats workers as machines, so it ignores motivation and creativity",
    "(c) Why it matters now: knowledge work, innovation, fast change, gig and remote work need flexibility and empowerment",
    "(c) Evaluate: still useful for routine, high-volume work; a limitation, not a total failure"]),
  W("mgr", "Winter 2025/26 Q1 (25 marks)", 25, "(a) Discuss Mintzberg's managerial roles and the inspiration behind his research. Explain how his work challenged traditional views of management. [10] (b) Evaluate what modern managers can learn from his findings about real-world practice, including leadership, teamwork and day-to-day operations. Use industry examples. [15]", [
    "(a) He observed real executives (structured observation of CEOs) instead of theorising: what do managers actually do?",
    "(a) 10 roles in 3 groups: interpersonal (figurehead, leader, liaison), informational (monitor, disseminator, spokesperson), decisional (entrepreneur, disturbance handler, resource allocator, negotiator)",
    "(a) Challenged Fayol's neat planning-organising-controlling: real work is brief, fragmented, varied, and verbal",
    "(b) Lessons: managers need to switch roles fast, prioritise (Eisenhower matrix), value informal communication and networking",
    "(b) Industry examples, e.g. Elliott Hill at Nike as figurehead and disturbance handler, a hospital ward manager juggling roles"]),
  W("classic", "Winter 2025/26 Q2 (25 marks)", 25, "The Industrial Revolution gave birth to a variety of management theories, many still relevant and essential today. Discuss this statement, referring to classical management theories.", [
    "Context: industrialisation, big factories, mass production, unskilled workforce, so a need to organise, supervise and control",
    "Taylor: scientific management, time-and-motion, standardisation, piece rates. Today: lean, fast food, logistics",
    "Fayol: functions and 14 principles (unity of command, scalar chain). Today: org structures, management training",
    "Weber: bureaucracy (rules, hierarchy, merit). Today: public sector, banks, compliance",
    "Balanced conclusion: still relevant for efficiency and structure, but softened by behavioural theory (Mayo) and modern flexible working"]),
  W("env", "Winter 2025/26 Q3 (25 marks)", 25, "(a) Explain the business macro-environment. [5] (b) Define 'scanning the macro environment' and explain why organisations need to do it. [10] (c) For an industry of your choice, conduct an environmental scan identifying at least four key external influences. [10]", [
    "(a) Wide external forces the firm can't control, as opposed to the micro-environment (customers, suppliers, competitors)",
    "(b) Systematically monitoring PESTEL forces to spot opportunities and threats early",
    "(b) Why: anticipate change, inform strategy, reduce risk, find opportunities before competitors",
    "(c) Pick one industry (e.g. Irish hospitality) and give at least four specific influences with impact, e.g. VAT rate changes, minimum wage rises, staycation trends, booking technology",
    "(c) Say whether each is an opportunity or a threat"]),
  W("motiv", "Winter 2025/26 Q4(b) (15 marks)", 15, "Choose an industry (e.g. healthcare, education, banking and finance, gaming, hospitality) and suggest how management could apply ONE motivational theory (Maslow or Herzberg) to increase employee performance and retention.", [
    "Name the industry and the theory clearly",
    "Diagnose the industry's motivation problem (e.g. hospitality: low pay, burnout, high turnover)",
    "Herzberg route: fix hygiene (fair pay, rosters, conditions), then add motivators (recognition, responsibility, progression)",
    "Or Maslow route: one action per level for that industry",
    "Link explicitly to performance AND retention, with a realistic example"]),
  W("env", "Winter 2025/26 Q5 (25 marks)", 25, "(a) Explain when and why a business might use Porter's Five Forces rather than other strategic tools. [10] (b) Apply Porter's Five Forces to an industry of your choice (tech, media, healthcare, hospitality, fast fashion). Explain how each force affects profitability and long-term sustainability.", [
    "(a) Porter = industry attractiveness and where power lies; use it when deciding to enter or invest in an industry",
    "(a) Contrast with PESTEL (macro) and SWOT (one firm)",
    "(b) Each of the five forces for the chosen industry, e.g. fast fashion: low entry barriers online (Shein), high buyer power, many substitutes (second-hand, Vinted), supplier power low, intense rivalry",
    "(b) For each force, say whether it raises or lowers profitability",
    "(b) Long-term sustainability: e.g. regulation and sustainability pressure on fast fashion, and how firms respond"]),
  W("lead", "Kelly's exam-prep slide (Leadership)", 15, "Outline the core assumptions of Great Man Theory and Trait Theory.", [
    "Name each theory clearly, with its origin (Carlyle, 19th century; Stogdill and trait researchers, 1930s–40s)",
    "Great Man: leaders are born, not made; a rare few; emerge when needed; shape history",
    "Trait: identifiable, measurable traits distinguish leaders and predict who will lead",
    "Show how Trait Theory moved on: no need to be historic, more scientific, later research adds learning and context",
    "Distinguish an assumption (a belief about how leadership works) from an example trait (e.g. self-confidence)"]),
  W("lead", "Leadership slides", 15, "Critically evaluate Trait Theory of leadership. Is it still relevant today?", [
    "Explain the theory and give trait lists (Stogdill 1948/1974, Kirkpatrick and Locke 1991)",
    "Strength: more empirical than Great Man; identifies desirable traits leaders can develop",
    "Criticism: no universal list of traits; ignores situation and context",
    "Criticism: traits hard to measure; says who leaders are, not what they do",
    "Relevance: largely replaced by situational and transformational theories, but laid the groundwork; modern view treats traits as potential, not destiny"]),
  W("mgr", "Week 2 slides (Managers & Management)", 15, "Using Mintzberg's managerial roles, analyse the work of a manager you know or have researched (e.g. Elliott Hill, CEO of Nike). Distinguish efficiency from effectiveness in your answer.", [
    "Mintzberg observed what managers actually do: brief, varied, fragmented work",
    "Interpersonal roles with examples: figurehead, leader, liaison",
    "Informational roles with examples: monitor, disseminator, spokesperson",
    "Decisional roles with examples: entrepreneur, disturbance handler, resource allocator, negotiator",
    "Efficiency (doing things right) vs effectiveness (doing the right things), linked to the manager's decisions",
    "Mention level of management and the skills needed (Katz: conceptual at the top)"]),
  W("classic", "Sample exam question (Moodle)", 10, "Explain why 'early management theory' developed when it did. Identify and explain two factors that created a need for more formal approaches to organising, supervising and controlling work.", [
    "Context: Industrial Revolution, rapid industrialisation, economic growth",
    "Factor 1: large factories and mass standardised production needed coordination",
    "Factor 2: large, often unskilled workforce needed supervision and training",
    "Work before was rule-of-thumb and inconsistent, so it was inefficient with poor quality",
    "Link each factor to the need to organise, supervise AND control"]),
  W("classic", "Sample exam question (Moodle)", 15, "Analyse how organisations could benefit from early management theory. Apply your answer to two contrasting types of organisation, and explain which organisations would benefit from this approach, giving reasons.", [
    "Benefits: efficiency, consistency, standardisation, clear structure and lines of authority",
    "Organisation 1 (benefits): e.g. Ryanair or a call centre needs standard, fast, repeatable processes",
    "Organisation 2 (contrasting, doesn't benefit): e.g. Electric Picnic or a games studio needs creativity and flexibility",
    "Name specific principles: Taylor's standardisation, Fayol's unity of command, scalar chain",
    "Conclusion: suits stable, high-volume, routine work, not innovation-driven work"]),
  W("classic", "Exam preparation slide (Week 4)", 15, "What was Taylor's contribution to management theory? Explain his principles and the problem each one solved.", [
    "Scientific study of tasks (time and motion) replaced rule-of-thumb",
    "Standardisation fixed inconsistency, so quality improved",
    "Scientific selection and training put the right worker on the right job",
    "Piece-rate incentive pay increased output",
    "Managers plan, workers execute: a clear division of responsibility",
    "Legacy: efficiency thinking in modern operations (fast food, logistics)"]),
  W("classic", "Week 4 slides", 15, "Distinguish between Taylor's scientific management and Fayol's administrative theory. Explain four of Fayol's principles with examples.", [
    "Taylor: task level, the efficiency of individual work · Fayol: the whole organisation and top managers",
    "TUS example: Taylor times registrations, Fayol designs departments and lines of command",
    "Division of work: specialisation (bank tellers vs loan officers)",
    "Unity of command: one boss (the 12% vs 6% discount conflict)",
    "Scalar chain: a clear line of authority from top to bottom",
    "Authority and responsibility: a foreman given a target needs the authority to draw materials"]),
  W("motiv", "Motivation slides", 15, "Explain Herzberg's two-factor theory and use it to advise a manager whose pay rise didn't improve staff motivation.", [
    "Two separate scales: satisfaction vs dissatisfaction",
    "Hygiene factors (pay, conditions, policy, supervision) prevent dissatisfaction only",
    "Motivators (achievement, recognition, responsibility, growth) create motivation",
    "A pay rise is hygiene: it removes complaints but doesn't create drive",
    "Advice: job enrichment, more responsibility, recognition schemes, progression pathways"]),
  W("motiv", "Motivation slides", 15, "Outline the findings of Elton Mayo's Hawthorne Studies and their importance for managers today.", [
    "Western Electric, Chicago, 1924–33, the start of the behavioural school",
    "Hawthorne effect: output rose because workers felt observed and valued",
    "Informal groups exert strong social control over work habits",
    "Recognition, belonging and security matter more than physical conditions, and money isn't the only motivator",
    "Today: teamwork, employee engagement, supervisors' influence, wellbeing initiatives"]),
  W("motiv", "Motivation slides", 10, "Explain Maslow's hierarchy of needs and how a manager could use it to motivate staff.", [
    "Five levels, bottom up: physiological, safety, social, esteem, self-actualisation",
    "Lower needs must be met first, and a satisfied need no longer motivates",
    "Workplace example for each level (pay, contract security, team events, recognition, challenging projects)",
    "Manager should identify where each employee is and target the next level",
    "Limitation: people differ, and needs aren't always in strict order"]),
  W("env", "Reading the Business Landscape (Purcells case)", 15, "Using PESTEL and SWOT, analyse the business environment of an Irish business of your choice.", [
    "PESTEL: at least one specific factor for each letter, applied to THAT business",
    "Distinguish internal (S, W) from external (O, T)",
    "Opportunities and threats drawn from the PESTEL findings",
    "Link: use strengths to exploit opportunities, address weaknesses exposed to threats",
    "A recommendation or conclusion for management"]),
];

module.exports = {
  slug: "business-management",
  topics, questions, cards, written,
  calc: [],
  info: {
    a2: `<p><b>Assessment 2 (20%), Mon 23 Nov.</b> Kelly hands out a <b>case study on Wed 18 Nov</b>, and the questions are based on the current class topic: <b>Reading the Business Landscape</b> (scanning the environment, globalisation, SWOT and industry competitive analysis, using the Purcells case study as the model).</p>
<ul><li class="todo">Wed 18 Nov: get the case. Read it twice the same evening and highlight every external factor.</li>
<li>Before Monday: run the case through PESTEL, then SWOT, then Porter's five forces. One page each, specific to that company.</li>
<li>Practise the "Business environment" exam question below, timed.</li>
<li>Re-read the Purcells case analysis on Moodle to see the structure Kelly expects.</li></ul>`,
  },
  tests: [
    { id: "a2", title: "Assessment 2: case study", date: "2026-11-23", when: "Mon 23 Nov · case given Wed 18 Nov", weight: "20%",
      format: "Case study questions on the current topic: Reading the Business Landscape", info: "a2",
      modes: ["info", "written", "cards", "notes"], topics: ["env"] },
    { id: "final", title: "Christmas exam", date: "2026-12-09", when: "Wed 9 Dec · 14:00–16:00", weight: "70%",
      format: "2 hours · answer 4 of 5 questions · 25 marks each (about 30 min per question)",
      modes: ["written", "cards", "drill", "notes"] },
  ],
  sources: "Business Management Moodle: classical theory, Mayo and Herzberg slides, Taylorism exam-prep slide and the sample exam question. Week 1–3, Maslow and business-environment slides are PDFs, so those notes follow standard theory.",
};
