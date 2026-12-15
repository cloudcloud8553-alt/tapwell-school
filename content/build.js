// Builds data/<slug>.json for each content module, and data/<slug>.papers.json for past papers.
// Usage: node content/build.js
const fs = require("fs");
const path = require("path");
const DATA = path.join(__dirname, "..", "data");
for (const f of ["finacct", "cost", "busmgmt", "buscomms", "marketing"]) {
  const m = require(`./${f}.js`);
  fs.writeFileSync(path.join(DATA, `${m.slug}.json`), JSON.stringify(m));
  console.log(m.slug, "· questions", m.questions.length, "· cards", m.cards.length, "· written", m.written.length, "· calc", m.calc.length);
}
// past papers: content/papers/<slug>.js (module.exports) or <slug>.json
const PDIR = path.join(__dirname, "papers");
for (const f of fs.readdirSync(PDIR)) {
  const slug = f.replace(/\.(js|json)$/, "");
  const d = f.endsWith(".js") ? require(path.join(PDIR, f)) : JSON.parse(fs.readFileSync(path.join(PDIR, f), "utf8"));
  // check every paper's question totals add up
  for (const p of d.papers) for (const [n, Q] of Object.entries(p.qs)) {
    const got = d.parts.filter(x => x.y[p.id] && x.y[p.id].q === +n).reduce((s, x) => s + x.y[p.id].m, 0);
    if (got !== Q.total) console.warn(`  ! ${slug} ${p.label} Q${n}: parts add to ${got}, paper says ${Q.total}`);
  }
  const { slug: _, ...out } = d;
  fs.writeFileSync(path.join(DATA, `${slug}.papers.json`), JSON.stringify(out));
  console.log(slug, "· papers", d.papers.length, "· question types", d.parts.length);
}
