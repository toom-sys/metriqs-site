/* Shared geometry. Circle area = dollars, one scale for the whole map: radius in map units = square root of $bn. */
const U = v => Math.sqrt(v);
const LAYS = /*LAYOUT*/;
let BOX = LAYS.phone.box; /* group boxes of the layout in use: size, then each member's place as [x, base line] from the box centre */
const DOT = 2.3, PITCH = 6.2;
const byId = {}; DATA.nodes.forEach(n => byId[n.id] = n);
const money = v => v >= 1000 ? "$" + (v / 1000).toFixed(1) + "tn" : v >= 100 ? "$" + Math.round(v) + "bn" : v >= 1 ? "$" + v.toFixed(1) + "bn" : "$" + Math.round(v * 1000) + "m";
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], longDate = d => { const q = new Date(d + "T00:00:00Z"); return `${q.getUTCDate()} ${MONTH[q.getUTCMonth()]} ${q.getUTCFullYear()}`; };
/* everything that follows from the market values is worked out here, never typed in */
/* how far behind the best US model the best Chinese one is, in months, on Epoch's index */
const cnGap = (() => { const R = DATA.boards.overall.rows, cn = r => !!DATA.labs[r.lab].cn, c = R.filter(cn).sort((a, b) => b.v - a.v)[0], f = R.filter(r => !cn(r) && r.v >= c.v).sort((a, b) => a.d < b.d ? -1 : 1)[0]; return { c, f, mo: Math.round((Date.parse(c.d) - Date.parse(f.d)) / 2.6298e9) }; })();
const VDATE = longDate(DATA.meta.values); DATA.steps = [...DATA.steps.slice(0, 4), VDATE];
DATA.totals = [0, 1, 2, 3, 4].map(i => Math.round(DATA.group18.reduce((a, k) => a + (byId[k].worth.w[i] || 0), 0) * 10) / 10);
DATA.links.forEach(l => { const s = l.stake; if (s && s.of) { s.v = Math.round(s.v * byId[s.of].worth.w[4] / s.ref / 10) * 10; s.t = `Worth about ${money(s.v)} at ${byId[s.of].name}'s price on ${VDATE}, worked out for this map.`; } });
DATA.nodes.forEach(n => { const s = n.worth && n.worth.kind === "market" && n.worth.steps && n.worth.steps[n.worth.steps.length - 1]; if (s && s[2] === "Market value") { s[0] = VDATE.replace(/^(\d+ \w{3})\w*/, "$1"); s[1] = n.worth.w[4]; } });
for (const k in DATA.sources) if (/^W_/.test(k)) DATA.sources[k].date = "market value at close, " + VDATE.replace(/^(\d+ \w{3})\w*/, "$1");
{
  const ov = m => String(Math.round(DATA.boards.overall.rows.find(r => r.m === m).v));
  const at = (k, i) => k.split("+").reduce((a, q) => a + (byId[q].worth.w[i] || 0), 0), live = t => t.replace(/\{(added|date|tot:\d|w:[\w]+(?::\d)?|chg:[\w+]+:\d|ov:[^}]+|cn:\w+)\}/g, (_, q) => { const [a, k, i] = q.split(":"); return a === "ov" ? ov(k) : a === "cn" ? (k === "m" ? cnGap.c.m : k === "v" ? String(Math.round(cnGap.c.v)) : String(cnGap.mo)) : a === "date" ? VDATE : a === "added" ? "$" + Math.round((DATA.totals[4] - DATA.totals[0]) / 1000) + "tn" : a === "tot" ? money(DATA.totals[+k]) : a === "w" ? money(at(k, i == null ? 4 : +i)) : (d => (d < 0 ? "fallen by " : "risen by ") + money(Math.abs(d)))(at(k, 4) - at(k, +i)); });
  const walk = o => { for (const k in o) if (typeof o[k] === "string") o[k] = live(o[k]); else if (o[k] && typeof o[k] === "object") walk(o[k]); }; [DATA.stories, DATA.nodes, DATA.links, DATA.game, DATA.news].forEach(walk);
}
const byN = {}; DATA.links.forEach(l => byN[l.n] = l);
const pairKey = l => [l.from, l.to].sort().join("|");
DATA.nodes.forEach(n => { const w = n.worth && n.worth.w.filter(v => v != null); n.v = w ? n.worth.w[4] : null; n.next = w && n.worth.next ? n.worth.next.v : 0; n.peak = w ? Math.max(n.next, ...w) : null; n.rp = w ? U(n.peak) : DOT; n.r = w ? U(n.v) : DOT; });
/* fund dots: a small grid for each cluster, centred on the group's place */
DATA.nodes.filter(n => n.funds).forEach(n => { const c = n.funds.length, cols = c > 20 ? 10 : c > 10 ? 6 : 3; n.grid = n.funds.map((f, i) => { const r = Math.floor(i / cols), q = i % cols, rows = Math.ceil(c / cols); return [(q - (cols - 1) / 2) * PITCH, (r - rows + .5) * PITCH, f]; }); n.gw = cols * PITCH; n.gh = Math.ceil(c / cols) * PITCH; });
/* places for one layout: every node gets x and the base line it stands on */
function place(L) {
  const at = {}; Object.keys(L.pos).forEach(k => { const [x, y] = L.pos[k], B = L.box[k];
    if (B) for (const i in B.in) at[i] = { x: x + B.in[i][0], b: y + B.in[i][1] };
    else if (byId[k]) at[k] = { x, b: y + byId[k].rp }; else at[k] = { x, b: y + U(DATA.moon) }; });
  return at;
}
/* the same places, with one group gathered together */
function gather(L, id, P) { const t = L.tight[id], at = { ...P }; for (const i in t.in) at[i] = { x: t.at[0] + t.in[i][0], b: t.at[1] + t.in[i][1] }; return at; }
/* worth at time t: 0 is the end of 2022, 4 is now. Between year ends the figure is only eased for the animation. */
function worthAt(n, t) {
  if (!n.worth) return null; const w = n.worth.w, i = Math.min(3, Math.floor(t)), f = t - i, a = w[i], b = w[i + 1];
  if (f === 0 && t <= 4) return w[Math.round(t)]; if (a != null && b != null) return a + (b - a) * f;
  if (b != null) { const g = Math.max(0, (f - .7) / .3); return g ? b * g * g * (3 - 2 * g) : null; } return null;
}
/* what the hit company has riding on this link: money owed to it or money it put in. null = it loses supply, or no figure exists. */
function atStake(l, who, failed) {
  if (l.type === "covers") return null;
  if (l.type === "pays") return who === l.to && failed === l.from ? l.v : null;
  if (l.type === "owns") return who === l.from ? (l.stake ? l.stake.v : l.v) : null;
  if (l.type === "funds") return who === l.from && failed === l.to ? l.v : null;
  if (l.type === "guarantees") return failed === l.via && who === l.from ? l.v : failed === l.from && who === l.to ? l.v : null;
  return null;
}
function hitsOf(x) {
  const h = {};
  DATA.links.forEach(l => { const add = e => e && e.hits.forEach(i => { if (i !== x) (h[i] = h[i] || []).push({ l, t: e.t, v: atStake(l, i, x) }); });
    if (l.from === x) add(l.ifFrom); if (l.to === x) add(l.ifTo); if (l.via === x) add(l.ifVia); });
  for (const i in h) h[i].sort((a, b) => (b.v || 0) - (a.v || 0));
  return h;
}
function cascade(x) {
  const direct = hitsOf(x), next = {};
  Object.keys(direct).forEach(k => Object.keys(hitsOf(k)).forEach(j => { if (j !== x && !direct[j]) (next[j] = next[j] || new Set()).add(k); }));
  Object.keys(next).forEach(j => next[j] = [...next[j]]); return { direct, next };
}
/* what each line is. Colour and style follow this, everywhere on the site */
const KIND = { equity: { t: "Equity", c: "#B87400", s: "a share of the company" }, credits: { t: "Cloud credits", c: "#B87400", s: "investment, much of which had to be spent on the investor's own cloud" }, compute: { t: "Compute", c: "#1C6DB5", s: "computers, rented or bought" }, backing: { t: "Loans and guarantees", c: "#12324A", s: "lending, or a promise to cover someone's bill" }, chips: { t: "Chips", c: "#5C7F9A", s: "who makes the chips, no figures published" }, power: { t: "Power", c: "#5C7F9A", s: "electricity and turbines" }, cover: { t: "Insurance", c: "#5C7F9A", s: "named in a public document" }, rest: { t: "Other", c: "#5C7F9A", s: "chips, power and insurance" } };
const kindOf = l => l.cloud ? "credits" : l.what;
const LW = .034; /* map units of line width for each $1bn */
const f1 = v => Math.round(v * 10) / 10;
const VERB = { pays: "pays", owns: "owns part of", guarantees: "guarantees", funds: "funds" };
const verb = l => l.supply ? "buys from" : l.type === "covers" ? (l.from === "marsh" ? "advises" : "insures customers of") : VERB[l.type];
const STATUS = { signed: "Signed", held: "Stake held", conditional: "Signed, conditional", statement: "Company statement", announced: "Announced" };
