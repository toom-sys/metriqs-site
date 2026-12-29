/* Metriqs. All figures live in the files under data/. This code only draws them. */
(async () => {
  let DATA; const wait = document.getElementById("wait"), late = setTimeout(() => wait.hidden = false, 900);
  try { const r = await fetch(window.METRIQS_DATA); if (!r.ok) throw new Error("data " + r.status); DATA = await r.json(); }
  catch (e) { clearTimeout(late); wait.hidden = false; wait.textContent = "The figures did not load. Refresh the page to try again."; throw e; }
  /* the drawings measure their words, so the typefaces have to be here first. Never wait more than a second and a half */
  try { await Promise.race([Promise.all(["700 24px Besley", "500 16px 'Schibsted Grotesk'", "700 16px 'Schibsted Grotesk'"].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  clearTimeout(late); wait.remove();
/* Shared geometry. Circle area = dollars, one scale for the whole map: radius in map units = square root of $bn. */
const U = v => Math.sqrt(v);
const LAYS = {"phone":{"w":500,"h":537,"turn":1,"bands":[["models",3,219],["cloud",223,277],["chips",281,425],["power",429,473],["money",477,534]],"pos":{"google":[140.2,147.2],"microsoft":[434.6,74],"amazon":[353.5,160.4],"spacex":[226.4,75.5],"anthropic":[249.6,168.5],"meta":[322.1,55.6],"openai":[445.9,179.6],"oracle":[464.9,249.9],"nvidia":[356.7,352.9],"broadcom":[243.4,328.2],"tsmc":[73.6,377.9],"samsung":[457.6,385.2],"micron":[165,341.6],"amd":[464.2,314.9],"skhynix":[107.4,313.7],"asml":[54.1,308.2],"china":[116.2,45.3],"moon":[138.2,401.5],"neoclouds":[247.3,250],"cerebras":[225,409],"gev":[53.8,451],"constellation":[266.3,451],"vistra":[170.3,451],"talen":[426,451],"lenders":[422,505.5],"funds":[280.7,505.5],"insurers":[120.4,505.5]},"box":{"china":{"w":112,"h":66,"in":{"tencent":[28.5,30.2],"alibaba":[-18,30.2],"cambricon":[-44,7],"zai":[-46,22],"minimax":[-37,30.4]}},"neoclouds":{"w":372,"h":46,"names":1,"fs":12.4,"in":{"coreweave":[-147,8.5],"crusoe":[-84.5,8.5],"nebius":[-32.5,8.5],"nscale":[29.5,8.5],"lambda":[84,8.5],"fluidstack":[148,8.5]}},"lenders":{"w":118,"h":48,"in":{"blackrock":[-42,20.8],"softbank":[-12,20.8],"apollo":[15,20.8],"blueowl":[38,20.8]}},"funds":{"w":150,"h":48,"in":{"f_both":[-50,14],"f_oai":[-17,14],"f_ant":[36,14]}},"insurers":{"w":100,"h":48,"in":{"chubb":[-34,20],"munichre":[-9,20],"beazley":[11,20],"marsh":[32,20]}}},"tight":{"neoclouds":{"at":[247.3,250],"w":104,"h":40,"in":{"coreweave":[-41,14.5],"crusoe":[-24.5,14.5],"nebius":[-8,14.5],"nscale":[8.5,14.5],"lambda":[25,14.5],"fluidstack":[41.5,14.5]}},"power":{"at":[263,451],"w":106,"h":42,"in":{"gev":[-35,16],"constellation":[-5,16],"vistra":[18,16],"talen":[38,16]}}}},"wide":{"w":620,"h":501,"bands":[["models",3,190],["cloud",194,248],["chips",252,396],["power",400,438],["money",442,498]],"pos":{"google":[131.9,124.3],"microsoft":[452.2,123.1],"amazon":[326,61.8],"spacex":[217.9,52.9],"anthropic":[257.1,140.2],"meta":[558.2,142.2],"openai":[356.4,150.6],"oracle":[333.2,220.9],"nvidia":[434.8,324.8],"broadcom":[251.2,298.7],"tsmc":[549.2,341.6],"samsung":[114.7,294.2],"micron":[174.5,316.7],"amd":[329.7,288.9],"skhynix":[136.3,362.9],"asml":[589.1,283.7],"china":[557.4,44],"moon":[267,368.2],"neoclouds":[471.8,221],"cerebras":[516.3,265.1],"gev":[151.9,419],"constellation":[453,419],"vistra":[529.8,419],"talen":[255.4,419],"lenders":[384.4,470],"funds":[539.7,470],"insurers":[161,470]},"box":{"china":{"w":112,"h":66,"in":{"tencent":[28.5,30.2],"alibaba":[-18,30.2],"cambricon":[-44,7],"zai":[-46,22],"minimax":[-37,30.4]}},"neoclouds":{"w":216,"h":46,"names":2,"fs":6.7,"in":{"coreweave":[-84.5,5],"crusoe":[-48,5],"nebius":[-17,5],"nscale":[14,5],"lambda":[46.5,5],"fluidstack":[84.5,5]}},"lenders":{"w":150,"h":48,"names":1,"fs":6.7,"in":{"blackrock":[-51.5,14.5],"softbank":[-13,14.5],"apollo":[20.5,14.5],"blueowl":[53.5,14.5]}},"funds":{"w":150,"h":48,"in":{"f_both":[-50,14],"f_oai":[-17,14],"f_ant":[36,14]}},"insurers":{"w":136,"h":48,"names":1,"fs":6.7,"in":{"chubb":[-51.5,14.5],"munichre":[-16,14.5],"beazley":[21.5,14.5],"marsh":[52.5,14.5]}}},"tight":{"power":{"at":[342,419],"w":106,"h":38,"in":{"gev":[-35,16],"constellation":[-5,16],"vistra":[18,16],"talen":[38,16]}}}}};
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

/* Addresses. Every view has a plain name, such as company-nvidia. On metriqs.io that becomes /company/nvidia/. In a private preview it sits after the #. */
const addrOf = s => s.mode === "home" ? (s.seat ? (s.view === "contagion" ? "fold-" : "seat-") + s.seat : s.view && s.view !== DATA.table.front.view ? "table-" + s.view : "home") : s.mode === "company" ? "company-" + s.id : s.mode === "link" ? "link-" + s.n : s.mode === "group" ? "group-" + s.id : s.mode === "level" ? "level-" + s.id : s.mode === "story" ? "story-" + DATA.stories[s.i].id : s.mode === "map" ? "money" : s.mode === "news" ? (s.id ? "news-" + s.id : "news") : s.mode === "explained" ? (s.id ? "explained-" + s.id : "explained") : s.mode === "help" ? "reading" : s.mode === "frontier" ? (s.lab ? "lab-" + s.lab : s.board && s.board !== DATA.meta.open ? "frontier-" + s.board : "frontier") : s.mode;
/* the reverse. An unknown name opens the home page. */
function parse(x) {
  const j = x.indexOf("-"), a = j < 0 ? x : x.slice(0, j), b = j < 0 ? "" : x.slice(j + 1);
  if (a === "company" && byId[b]) return { mode: "company", id: b }; if (a === "link" && byN[b]) return { mode: "link", n: +b }; if (a === "group" && DATA.groups[b]) return { mode: "group", id: b }; if (a === "level" && DATA.tiers.some(t => t[0] === b)) return { mode: "level", id: b };
  if (a === "story") { const i = DATA.stories.findIndex(s => s.id === b); if (i >= 0) return { mode: "story", i }; } if (a === "lab" && DATA.labs[b]) return { mode: "frontier", lab: b }; if (a === "frontier" && (!b || DATA.boards[b])) return { mode: "frontier", board: b || DATA.meta.open };
  if (a === "news" && b && DATA.news.some(n => n.id === b)) return { mode: "news", id: b };
  if (a === "explained" && b && DATA.explained.some(n => n.id === b)) return { mode: "explained", id: b };
  if (a === "table" && DATA.table.views.some(v => v.id === b)) return { mode: "home", view: b }; if (a === "seat" && DATA.table.seats.some(q => q.id === b)) return { mode: "home", seat: b }; if (a === "fold" && DATA.table.seats.some(q => q.id === b)) return { mode: "home", view: "contagion", seat: b };
  if (!b) { if (a === "money") return { mode: "map" }; if (a === "reading") return { mode: "help" }; if (["news", "explained", "words", "flows", "stories", "worth", "game", "goal", "sources"].includes(a)) return { mode: a }; } return { mode: "home" };
}
/* every address the site has, the main pages first */
const allAddrs = () => ["home", ...DATA.table.views.filter(v => v.id !== DATA.table.front.view).map(v => "table-" + v.id), ...DATA.table.seats.map(q => "seat-" + q.id), ...DATA.table.seats.map(q => "fold-" + q.id), "news", ...DATA.news.map(n => "news-" + n.id), "explained", ...DATA.explained.map(n => "explained-" + n.id), "flows", "words", "frontier", ...DATA.meta.boards.filter(b => b !== DATA.meta.open).map(b => "frontier-" + b), "money", "game", "goal", "sources", "stories", "worth", "reading", ...DATA.tiers.map(t => "level-" + t[0]), ...Object.keys(DATA.groups).map(g => "group-" + g), ...DATA.nodes.map(n => "company-" + n.id), ...DATA.stories.map(s => "story-" + s.id), ...Object.keys(DATA.labs).map(l => "lab-" + l), ...DATA.links.map(l => "link-" + l.n)];
const pathOf = x => x === "home" ? "/" : "/" + x.replace("-", "/") + "/";

/* The title and one-line description of every address: used in the browser tab, in search results and on preview cards. */
const wJoin = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const wCut = (t, n) => { if (t.length <= n) return t; const s = t.match(/[^.!?]+[.!?]+(?=\s|$)/g) || []; let o = ""; for (const q of s) { if ((o + q).length > n) break; o += q; } o = o.trim(); return o || t.slice(0, t.lastIndexOf(" ", n - 1)).replace(/[,;:]$/, "") + "\u2026"; };
const wScore = (B, v) => B.id === "puzzles" ? v.toFixed(1) + "%" : B.id === "tasks" ? (m => m < 1 ? Math.round(m * 60) + " seconds" : m < 60 ? Math.round(m) + " minutes" : (m / 60 < 9.95 ? +(m / 60).toFixed(1) : Math.round(m / 60)) + " hours")(v) : Math.round(v).toLocaleString("en-GB");
const wTop = id => DATA.boards[id].rows.slice().sort((a, b) => b.v - a.v)[0];
const wFirst = B => B.rows.slice().sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : b.v - a.v))[0];
const WB = { puzzles: "ARC-AGI-3", overall: "Epoch's index", tasks: "METR's test of long tasks", votes: "Arena's public vote" };
const wVerb = l => l.supply ? "buys from" : l.type === "covers" ? (l.from === "marsh" ? "advises" : "insures customers of") : VERB[l.type];
function metaOf(x) {
  const s = parse(x), P = DATA.boards.puzzles, T = wTop("puzzles"), nm = i => byId[i].name;
  switch (s.mode) {
    case "home": { const T = DATA.table, v = T.views.find(q => q.id === (s.view || T.front.view)), c = s.seat && T.seats.find(q => q.id === s.seat);
      if (c && s.view === "contagion") return { t: `If ${coName(c.id)} folded, who would feel it?`, d: seatPost(c, "contagion") };
      if (c) return { t: `${chairT(c)}: ${coName(c.id)} in the race to AGI`, d: seatPost(c, "closest") };
      return s.view ? { t: v.q.replace(/\?$/, "") + "? The race to AGI, as a poker table", d: viewH(v) } : { t: "Who is winning the race to AGI, and can they pay for it?", d: `The race as a poker table: ${T.seats.length} players, their hands and their money. ${viewH(v)}` }; }
    case "news": { const n = s.id && DATA.news.find(q => q.id === s.id); return n ? { t: n.title, d: n.sum } : { t: "All stories", d: "Every Metriqs story on the race to AGI, newest first: what happened, how it fits, and the game behind it." }; }
    case "explained": { const n = s.id && DATA.explained.find(q => q.id === s.id); return n ? { t: n.title, d: n.sum } : { t: "Explained", d: "Longer pieces on how the race to AGI is paid for, written for people who have never read about it." }; }
    case "words": return { t: "Every term, in plain words", d: "Compute, equity, cloud credits, the prisoner's dilemma and more: the words of the AI race, each explained in a sentence or two." };
    case "flows": return { t: "Money in, money out: who funds the AI labs, and who they pay", d: "Equity, compute and cloud credits, drawn to one scale. Who has bought a share of OpenAI and Anthropic, and what the two labs have promised to pay." };
    case "frontier": {
      if (s.lab) { const l = DATA.labs[s.lab], b = DATA.meta.boards.map(i => [DATA.boards[i], DATA.boards[i].rows.filter(r => r.lab === s.lab).sort((p, q) => q.v - p.v)[0]]).filter(q => q[1]); return { t: `${l.name}: its models, its money and its place in the race`, d: "Best scores: " + wJoin(b.map(([B, r]) => `${r.m} at ${wScore(B, r.v)} on ${WB[B.id]}`)) + "." }; }
      const B = DATA.boards[s.board || DATA.meta.open], L = wTop(B.id); return { t: B.id === "puzzles" ? "How good the best AI models are now" : { overall: "Which AI model is best all round", tasks: "How long a job AI can finish", votes: "Which AI model people prefer" }[B.id], d: `${L.m} leads ${WB[B.id]} with ${wScore(B, L.v)}. ` + (B.id === "puzzles" ? "People score 100%. In June the best was " + wFirst(P).v + "%." : "The full leaderboard, and how the record has moved.") }; }
    case "map": return { t: `The money behind AGI: ${money(DATA.totals[4])}, drawn to scale`, d: `${DATA.nodes.filter(n => !n.funds).length} companies, 52 funds and ${DATA.links.length} contracts, stakes and guarantees between them. Pick one to see who it would hit.` };
    case "game": return { t: "Race or slow: the game the AI labs are in", d: "Two labs choose at the same moment. Move the levers and see when both would slow down, and when neither will." };
    case "goal": return { t: "No agreed finish line: the dates given for AGI", d: "The dates lab leaders have given for AGI and superintelligence, what each one means by it, and who says it is already here." };
    case "sources": return { t: "Sources and updates", d: `Every story, link, score and value on Metriqs with the document it came from. ${Object.keys(DATA.sources).length} sources.` };
    case "stories": return { t: "Stories from the money map", d: "Fourteen short stories about who depends on whom in the race to AGI." };
    case "worth": return { t: "What each company in the race is worth", d: `Value at the end of 2022, 2023, 2024, 2025 and on ${VDATE}.` };
    case "help": return { t: "How to read the money map", d: "What the circles, lines and colours mean." };
    case "level": { const t = DATA.tiers.find(t => t[0] === s.id), n = DATA.nodes.filter(n => n.tier === s.id && !n.funds); return { t: `${t[1]}: ${t[2].charAt(0).toLowerCase() + t[2].slice(1)}`.replace("dC", "DC"), d: `One of five levels on the money map. ${wJoin(n.sort((a, b) => (b.v || 0) - (a.v || 0)).slice(0, 6).map(n => n.name).concat(n.length > 6 ? [`${n.length - 6} more`] : []))}.` }; }
    case "group": return { t: DATA.groups[s.id][0], d: wCut(DATA.groups[s.id][1], 190) };
    case "company": { const n = byId[s.id], hit = Object.keys(cascade(s.id).direct), val = n.v ? `Worth ${money(n.v)}. ` : ""; if (n.funds) return { t: n.name, d: wCut(wJoin(n.funds) + ".", 190) }; if (n.group === "insurers") return { t: `${n.name}: where it is named`, d: wCut(DATA.links.filter(l => l.from === n.id).map(l => l.fact).join(" "), 190) };
      return hit.length ? { t: `Who depends on ${n.name}`, d: `${val}If it failed, ${hit.length === 1 ? "one other company" : hit.length + " others"} on this map would feel it directly: ${wJoin(hit.slice(0, 5).map(nm).concat(hit.length > 5 ? [`${hit.length - 5} more`] : []))}.` } : { t: `${n.name} in the race to AGI`, d: wCut(val + n.role, 190) }; }
    case "story": { const q = DATA.stories[s.i]; return { t: q.title, d: wCut(q.facts.length ? q.facts[0].t : q.read, 200) }; }
    case "link": { const l = byN[s.n]; return { t: `${nm(l.from)} ${wVerb(l)} ${nm(l.to)}: ${l.amt}`, d: wCut(l.fact, 200) }; }
  }
}
const titleOf = x => x === "home" ? "Metriqs: who is winning the race to AGI, and can they pay for it?" : metaOf(x).t + " | Metriqs";

/* The words and markup of the news pages. Used twice: when the site is built, so every story is real text in the page, and in the browser. No drawing here. */
let HREF = x => pathOf(x);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* headlines never break inside a short pair such as 14-day */
const nb = s => esc(s).replace(/(?<!\S)[^\s-]{1,8}-[^\s]{1,8}(?!\S)/g, m => `<span class="nb">${m}</span>`);
const ARW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13.4M11 4.6 16.4 10 11 15.4"/></svg>';
/* a link with an arrow that moves on when you point at it */
const arw = (to, text, cls) => `<a class="arw${cls ? " " + cls : ""}" href="${esc(HREF(to))}" data-go="${to}"><span>${esc(text)}</span><i class="arb" aria-hidden="true">${ARW}${ARW}</i></a>`;
const lk = (to, text, cls) => `<a${cls ? ` class="${cls}"` : ""} href="${esc(HREF(to))}" data-go="${to}">${text}</a>`;
/* [[key|words]] becomes a word with an explainer. Without scripts it is a plain link to the list of terms */
const rich = s => esc(s).replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => `<a class="term" data-term="${k}" href="${esc(HREF("words"))}">${t || DATA.glossary[k].t}</a>`);
const plain = s => String(s).replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => t || DATA.glossary[k].t);
const paras = a => a.map(p => `<p>${rich(p)}</p>`).join("");
const fig = (kind, id, cls) => `<div class="fig${cls ? " " + cls : ""}" data-fig="${kind}"${id ? ` data-id="${id}"` : ""}></div>`;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dNews = d => { const q = new Date(d + "T00:00:00Z"); return `${q.getUTCDate()} ${MONTH[q.getUTCMonth()]}`; }, dWeek = d => DAYS[new Date(d + "T00:00:00Z").getUTCDay()];
const NEWS = DATA.news, newsBy = {}; NEWS.forEach(n => newsBy[n.id] = n);
/* longer pieces. They share the stories' drawings, posts and pictures, so they sit in the same look-up under their full address */
const GUIDES = DATA.explained.slice().sort((a, b) => a.d < b.d ? 1 : -1); GUIDES.forEach(n => newsBy["explained-" + n.id] = n);
const pieceOf = s => s.id && (s.mode === "news" ? newsBy[s.id] : s.mode === "explained" ? newsBy["explained-" + s.id] : null) || null;
const newest = NEWS.slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0), LEAD = newsBy[DATA.meta.lead];
const coming = NEWS.find(n => n.next);
const whenOf = n => n.next ? n.when : dNews(n.d);
const cite = (key, loc) => { const s = DATA.sources[key]; return `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>, ${esc(s.date)}${loc ? ". " + esc(loc.charAt(0).toUpperCase() + loc.slice(1)) : ""}`; };
const say1 = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* ---------- the menu ---------- */
const bestOf = id => DATA.boards[id].rows.slice().sort((a, b) => b.v - a.v)[0];
function menuItems() {
  const p = bestOf("puzzles"), o = bestOf("overall"), t = bestOf("tasks"), v = bestOf("votes"), rest = newest.filter(n => n !== LEAD && !n.next).slice(0, 3);
  return [
    ["home", "The table", "Who leads, and can they pay", viewH(viewBy[TB.front.view]), "home", TB.views.map(q => [q.id === TB.front.view ? "home" : "table-" + q.id, q.q])],
    ["news", "News", "What just happened, and why", LEAD.title, "news-" + LEAD.id, [...rest.map(n => ["news-" + n.id, n.title]), ["explained", "Explained: the longer pieces"], ["news", "All stories"]]],
    ["frontier", "Models", "Who has the best AI today", `${DATA.labs[o.lab].name} leads the all-round test`, "frontier-overall", [["frontier", `Puzzle games: ${wScore(DATA.boards.puzzles, p.v)}`], ["frontier-overall", `All-round: ${wScore(DATA.boards.overall, o.v)}`], ["frontier-tasks", `Long tasks: ${wScore(DATA.boards.tasks, t.v)}`], ["frontier-votes", `People's votes: ${wScore(DATA.boards.votes, v.v)}`]]],
    ["money", "Money", "Who pays whom", "Money in, money out", "flows", [["money", "The full money map"], ["worth", "What each company is worth"], ["group-neoclouds", "Neoclouds, up close"], ["stories", "Fourteen stories in the money"]]],
    ["game", "The game", "Why nobody slows down first", "Race or slow", "game", [["game", "Play it yourself"], ["story-exit", "Who can walk away"], ["story-both", "Who backs both labs"], ["story-china", "China runs its own track"]]],
    ["goal", "The goal", "When AGI is meant to arrive", "Ten dates, one line", "goal", [["goal", "Every date given"], ["story-contract", "When AGI left the contract"], ["words", "Every term, in plain words"]]],
  ];
}
const PV = { home: "table", news: "lead", frontier: "stand", money: "flow", game: "board", goal: "dates" };
function menuHtml(part) {
  return `<ul>${menuItems().map(([a, n, d, pt, pto, subs]) => `<li data-menu="${a}"><a class="ml" href="${esc(HREF(a))}" data-go="${a}"${part === a ? ' aria-current="page"' : ""}><span>${n}</span><small>${d}</small></a><button class="dd" type="button" aria-expanded="false" aria-controls="m-${a}" aria-label="${n}: show what is inside"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button><div class="drop" id="m-${a}"><a class="pv" href="${esc(HREF(pto))}" data-go="${pto}" tabindex="-1"><i class="pvf" data-pv="${PV[a]}"></i><b>${nb(pt)}</b><span>${d}</span></a><div class="dl">${subs.map(([to, t]) => arw(to, t)).join("")}</div></div></li>`).join("")}</ul>`;
}

/* ---------- pieces ---------- */
/* the day, the question it moved, and the figure that changed */
const dateRow = n => `<p class="when">${n.view ? `<b>${viewBy[n.view].tab}</b>` : ""}${whenOf(n)}${n.now ? `<em>${n.was ? `<s>${esc(n.was)}</s> ` : ""}${esc(n.now)}</em>` : ""}</p>`;
const cardHtml = n => `<article class="card"><a href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}">${fig(n.fig || "table", n.id, "mini")}${dateRow(n)}<h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
const item = n => `<article class="item"><a href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}">${dateRow(n)}<h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
/* space for an advert. Nothing is drawn, and no space is taken, until meta.ads is switched on */
const slot = k => DATA.meta.ads ? `<aside class="slot slot-${k}" aria-label="Advertisement"><span>Advertisement</span></aside>` : "";
/* a headline: each sentence on its own line, each word ready to rise */
const words1 = t => { let i = 0; return t.split(/(?<=[.?!]) /).map(s => `<span class="sn">${s.split(" ").map(w => `<span class="w" style="--i:${i++}"><span>${esc(w)}</span></span>`).join(" ")}</span>`).join(" "); };
const footHtml = () => `<footer class="sf"><div><b>Metriqs</b><p>Who is winning the race to AGI, and can they pay for it? The players, the money and the risk, each figure traced to its source. Free to read. This is not investment advice, and it does not predict that any company will fail.</p><p>Built with Claude, which is made by Anthropic, one of the companies we cover.</p></div><nav aria-label="More">${[["news", "All stories"], ["explained", "Explained"], ["words", "Every term, explained"], ["sources", "Sources and updates"], ["reading", "How to read the map"], ["worth", "Company values"]].map(([a, t]) => lk(a, t)).join("")}<a href="https://x.com/t_p_cameron" rel="me noopener" target="_blank">Follow on X</a></nav></footer>`;

/* ---------- the table: six questions, nine chairs ---------- */
const tableTo = v => v === TB.front.view ? "home" : "table-" + v;
const tabsHtml = v => `<nav class="tabs" aria-label="Questions about the table"><ul>${TB.views.map(q => `<li><a href="${esc(HREF(tableTo(q.id)))}" data-go="${tableTo(q.id)}" data-view="${q.id}"${q.id === v ? ' aria-current="true"' : ""}>${q.tab}</a></li>`).join("")}</ul></nav>`;
const srcLine = a => a.map(([k, l]) => cite(k, l)).join("; ");
/* what goes on X: the words, and the address that carries the picture */
const xText = (x, v) => { const s = parse(x), n = pieceOf(s); return n ? n.post || n.title : s.seat ? seatPost(seatBy[s.seat], v || s.view || TB.front.view) : live1(viewBy[s.view || TB.front.view].post); };
const xLink = (x, v) => `https://x.com/intent/post?text=${encodeURIComponent(xText(x, v) + "\n\n")}&url=${encodeURIComponent("https://metriqs.io" + pathOf(x))}`;
const shareHtml = (x, v) => `<div class="shr"><a class="x" href="${esc(xLink(x, v))}" target="_blank" rel="noopener">Post on X</a><button class="x" type="button" data-pic="${x}"${v ? ` data-v="${v}"` : ""}>Share the picture</button></div>`;
const rowHtml = r => `<li${r.kind ? ` class="k-${r.kind}"` : ""}><div class="ra"><span>${esc(r.a)}</span>${r.tag ? `<strong class="tg t-${r.tag}">${esc(r.v)}</strong>` : r.v ? `<strong>${esc(r.v)}</strong>` : ""}</div><p>${esc(r.t)}${r.s ? ` <a class="sr" href="${esc(DATA.sources[r.s.k].url)}" target="_blank" rel="noopener" title="${esc(DATA.sources[r.s.k].name + ", " + DATA.sources[r.s.k].date + (r.s.loc ? ". " + r.s.loc : ""))}">${esc(DATA.sources[r.s.k].name.replace(/, quarter to .*$/, "").replace(/^S&P Global Ratings, .*$/, "S&P").replace(/ final prospectus \(424B4\)/, " prospectus").replace(/, press report/, " (press)"))}</a>` : ""}</p></li>`;
const ladderHtml = () => { const on = g => [...SEATS.filter(s => s.rating && gradeRow(s.rating.g)[0] === g).map(s => coName(s.id)), ...TB.desk.filter(i => TB.neo[i].rating && gradeRow(TB.neo[i].rating.g)[0] === g).map(coName)]; return `<div class="lad"><h3>What a grade has meant</h3><p>Of every 100 companies with each S&amp;P grade, how many defaulted within ten years. This is history from 1981 to 2024, not a forecast.</p><ol>${TB.ladder.rows.map(([g, v]) => `<li><b>${g.split(" ")[0]}</b><i><u style="width:${Math.max(1, v / 50.43 * 100).toFixed(1)}%"></u></i><span>${v < 1 ? "under 1" : Math.round(v)}</span><small>${esc([g.split(" ").slice(1).join(" "), ...on(g)].filter(Boolean).join(", "))}</small></li>`).join("")}</ol><p class="note">${cite(TB.ladder.src, TB.ladder.loc)}.</p></div>`; };
const deskHtml = () => `<div class="desk"><h3>The six on our map</h3><ul>${TB.desk.map(i => { const q = TB.neo[i], n = byId[i]; return `<li><div class="ra"><span>${lk("company-" + i, esc(n.name))}</span><strong>${n.v ? "worth " + money(n.v) : ""}</strong></div><p>${esc(q.t)}${q.rating ? ` S&amp;P grades it ${esc(q.rating.g)}.` : ""} <a class="sr" href="${esc(DATA.sources[q.src].url)}" target="_blank" rel="noopener">${esc(DATA.sources[q.src].name.replace(/, quarter to .*$/, "").replace(/ final prospectus \(424B4\)/, " prospectus").replace(/, press report/, " (press)"))}</a></p></li>`; }).join("")}</ul></div>`;
const lastFor = v => { const n = newest.find(n => !n.next && n.view === v.id); return n ? `<a class="lm" href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}"><small>Last move, ${dNews(n.d)}</small><b>${esc(n.title)}</b></a>` : ""; };
function tableAnswer(v) {
  return `${v.p.map(p => `<p>${rich(live1(p))}</p>`).join("")}${v.note ? `<p class="note">${esc(v.note)}</p>` : ""}${lastFor(v)}${v.id === "default" ? ladderHtml() : v.id === "neoclouds" ? deskHtml() : ""}<p class="note">Sources: ${srcLine(v.src)}.</p><div class="pl1">${v.to.map(([a, t]) => arw(a, t)).join("")}</div>`;
}
const lastMove = i => { const n = newest.find(n => !n.next && (n.seat === i || n.nodes[0] === i)); return n ? `<a class="lm" href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}"><small>Latest news, ${dNews(n.d)}</small><b>${esc(n.title)}</b></a>` : ""; };
const seatAnswer = (s, v) => { const a = askOf(s, v.id); return `<ul class="rows">${a.rows.map(rowHtml).join("")}</ul>${a.more ? `<p>${esc(a.more)}</p>` : ""}${a.note ? `<p class="note">${esc(a.note)}</p>` : ""}`; };
/* the words beside the table. A built page for one chair holds all six answers, so it reads without scripts */
function panelHtml(s, all) {
  const v = viewBy[s.view || TB.front.view], c = s.seat && seatBy[s.seat]; if (!c) return tableAnswer(v);
  const body = all ? TB.views.map(q => `<h3>${esc(q.q)}</h3><p><b>${esc(askOf(c, q.id).h)}</b></p>${seatAnswer(c, q)}`).join("") : seatAnswer(c, v);
  return `<div class="ch"><h2>${esc(chairT(c))}</h2><a class="bk1" href="${esc(HREF(tableTo(v.id)))}" data-go="${tableTo(v.id)}" data-view="${v.id}">Whole table</a></div>${body}${lastMove(c.id)}<div class="pl1">${arw("company-" + c.id, `${coName(c.id)} on the money map`)}${c.lab ? arw("lab-" + c.lab, `All of ${DATA.labs[c.lab].name}'s models`) : ""}</div>`;
}
const keyHtml = (v, seat) => `Tap a player to take their chair. ${esc(seat && v.key2 || v.key)} <span class="nb"><i class="k1"></i>a layer it owns</span> <span class="nb"><i class="k2"></i>$${TB.chip}bn of cash</span>`;
const shareNowHtml = s => { const v = s.view || TB.front.view; return shareHtml(s.seat ? addrOf({ mode: "home", view: v, seat: s.seat }) : tableTo(v), v); };
const topQ = s => s.seat ? `${esc(viewBy[s.view || TB.front.view].q)} <b>${esc(seatBy[s.seat].boss)}, ${esc(coName(s.seat))}</b>` : esc(viewBy[s.view || TB.front.view].q), topH = s => s.seat ? askOf(seatBy[s.seat], s.view || TB.front.view).h : viewH(viewBy[s.view || TB.front.view]);
function tableHtml(s, all) {
  return `<section class="tbl" id="tbl">${tabsHtml(s.view || TB.front.view)}<div class="tgr wrap"><div class="tside"><header class="tq" aria-live="polite"><p class="q" id="tq">${topQ(s)}</p><h1 class="hero" id="th">${words1(topH(s))}</h1></header><div class="felt" id="felt"></div><p class="tk" id="tk">${keyHtml(viewBy[s.view || TB.front.view], s.seat)}</p><div id="tshr">${shareNowHtml(s)}</div></div><div class="panel" id="panel">${panelHtml(s, all)}</div></div></section>`;
}
/* ---------- front page ---------- */
const nextWhen = n => n.when || dNews(n.d);
const nextHtml = () => `<section class="wrap sec nx"><div class="sh"><h2>Next cards</h2></div><p class="intro">Dates already in the calendar. Each one can move the table.</p><ol>${TB.next.filter(n => n.d >= DATA.meta.asOf).map(n => { const w = n.when ? [n.when.split(" ").pop().slice(0, 3), n.when.replace(/ ?\w+$/, "")] : [MONTH[+n.d.slice(5, 7) - 1].slice(0, 3), String(+n.d.slice(8))]; return `<li data-due="${n.d}"><a href="${esc(HREF(n.to))}" data-go="${n.to}"><i class="dcd" aria-hidden="true">${w[1] && /^\d/.test(w[1]) ? `<b>${w[1]}</b><span>${w[0]}</span>` : `<b class="sm">${w[0]}</b>`}</i><div><p class="when">${esc(nextWhen(n))}</p><h3>${esc(n.t)}</h3><p>${esc(n.x)}</p></div></a></li>`; }).join("")}</ol></section>`;
const sixHtml = () => `<section class="wrap sec six"><div class="sh"><h2>The table in six lines</h2></div><ol>${TB.views.map(v => `<li><a href="${esc(HREF(tableTo(v.id)))}" data-go="${tableTo(v.id)}" data-view="${v.id}"><small>${esc(v.q)}</small><b>${esc(viewH(v))}</b></a></li>`).join("")}</ol></section>`;
const deepTile = (to, f, t, x) => `<article class="card"><a href="${esc(HREF(to))}" data-go="${to}">${fig(f, "", "mini")}<h3>${t}</h3><p>${x}</p></a></article>`;
function homeHtml(s, all) {
  s = s || {}; const rest = newest.filter(n => !n.next);
  return `<div class="home">${tableHtml(s, all)}
${sixHtml()}
${slot("a")}<section class="wrap sec" id="moves"><div class="sh"><h2 id="mvh">Latest moves</h2>${arw("news", "All stories")}</div><div class="cards">${rest.slice(0, 3).map(cardHtml).join("")}</div><div class="items">${rest.slice(3, 6).map(item).join("")}</div></section>
${nextHtml()}
${slot("b")}<section class="wrap sec"><div class="sh"><h2>Go deeper</h2></div><div class="cards four">${deepTile("flows", "flow", "Money in, money out", "Who bought a share of the two leaders, and who the leaders have promised to pay.")}${deepTile("frontier", "stand", "Every model, ranked", "Four tests, and how the record has moved on each.")}${deepTile("game", "board", "Race or slow", "Why nobody slows down first. Change the rules and see.")}${deepTile("goal", "dates", "When AGI is due", "Ten dates, each on the speaker's own meaning of the word.")}</div></section>
<div class="wrap">${footHtml()}</div></div>`;
}
/* the two leading labs, in a sentence */
const ranks = () => { const seen = {}, R = DATA.boards.overall.rows.slice().sort((a, b) => b.v - a.v).filter(r => !seen[r.lab] && (seen[r.lab] = 1)); return R; };
function standSay() { const [a, b] = ranks(), n = r => DATA.labs[r.lab].name, tie = a.lo != null && b.hi >= a.lo; return `${n(a)} leads on [[epoch|Epoch's index]], ${Math.round(a.v)} to ${Math.round(b.v)} for ${n(b)}. ${tie ? "Their ranges overlap, so it is close to a tie." : "The gap is wider than the margin of error."}`; }

/* ---------- one story ---------- */
function storyHtml(n) {
  const i = newest.indexOf(n), others = newest.filter(m => m !== n), nx = [...others.slice(Math.max(0, i), i + 3), ...others].slice(0, 3), G = DATA.glossary[n.key], co = n.nodes.map(k => byId[k]).filter(Boolean);
  return `<article class="story"><header class="wrap"><p class="when">${esc(n.when)}</p><h1>${nb(n.title)}</h1><p class="stand">${esc(n.sum)}</p></header>
<div class="band"><div class="wrap">${fig(n.fig || "table", n.id, "live")}</div></div>
<div class="wrap cols"><div class="text"><section><h2>What happened</h2>${paras(n.what)}</section>${n.big ? `<section><h2>The big picture</h2>${paras(n.big)}</section>` : ""}${n.view ? `<section class="qv"><h2>What it moves</h2><p>${arw(tableTo(n.view), viewBy[n.view].q)}</p></section>` : ""}${slot("c")}${n.game ? `<section class="ga1"><h2>The game</h2><p class="note">Our own reading, not a sourced fact.</p>${paras(n.game)}</section>` : ""}</div>
<aside><h2>In this story</h2><ul class="who">${co.map(c => `<li>${lk("company-" + c.id, `<b>${esc(c.name)}</b><span>${c.v ? money(c.v) : ""}</span>`)}</li>`).join("")}</ul><h2>Sources</h2><ul class="srcs">${n.src.map(([k, l]) => `<li>${cite(k, l)}</li>`).join("")}</ul>${n.press ? "<p class=\"note\">Some of this comes from press reports, and we say so where it does. The money map only changes when a company or a regulator puts the figure in writing.</p>" : ""}${n.nodes.includes("anthropic") ? "<p class=\"note\">Metriqs is built with Claude, which Anthropic makes.</p>" : ""}${shareHtml("news-" + n.id)}</aside></div>
<section class="wrap sec"><div class="sh"><h2>More stories</h2>${arw("news", "All stories")}</div><div class="cards">${nx.map(cardHtml).join("")}</div></section><div class="wrap">${footHtml()}</div></article>`;
}
/* ---------- explained: longer pieces that stay true for months ---------- */
const guideCard = n => `<article class="card"><a href="${esc(HREF("explained-" + n.id))}" data-go="explained-${n.id}">${fig(n.fig, "explained-" + n.id, "mini")}<p class="when">${esc(n.when)}</p><h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
function guideHtml(n) {
  const co = n.nodes.map(k => byId[k]).filter(Boolean), more = GUIDES.filter(m => m !== n).slice(0, 3);
  return `<article class="story"><header class="wrap"><p class="when"><b>Explained</b>${esc(n.when)}</p><h1>${nb(n.title)}</h1><p class="stand">${esc(n.sum)}</p></header>
<div class="band"><div class="wrap">${fig(n.fig, "explained-" + n.id, "live")}</div></div>
<div class="wrap cols"><div class="text">${n.body.map(([t, p]) => `<section><h2>${esc(t)}</h2>${paras(p)}</section>`).join("")}<section class="qv"><h2>See it at the table</h2><p>${arw(tableTo(n.view), viewBy[n.view].q)}</p></section></div>
<aside><h2>In this piece</h2><ul class="who">${co.map(c => `<li>${lk("company-" + c.id, `<b>${esc(c.name)}</b><span>${c.v ? money(c.v) : ""}</span>`)}</li>`).join("")}</ul><h2>Sources</h2><ul class="srcs">${n.src.map(([k, l]) => `<li>${cite(k, l)}</li>`).join("")}</ul><p class="note">Metriqs is built with Claude, which Anthropic makes.</p>${shareHtml("explained-" + n.id)}</aside></div>
${more.length ? `<section class="wrap sec"><div class="sh"><h2>More explained</h2></div><div class="cards">${more.map(guideCard).join("")}</div></section>` : ""}<section class="wrap sec"><div class="sh"><h2>Latest stories</h2>${arw("news", "All stories")}</div><div class="cards">${newest.filter(m => !m.next).slice(0, 3).map(cardHtml).join("")}</div></section><div class="wrap">${footHtml()}</div></article>`;
}
function guidesHtml() {
  return `<div class="wrap list"><header class="ph"><h1>Explained</h1><p class="stand">Longer pieces on how the race is paid for, written for people who have never read about it.</p></header><div class="cards">${GUIDES.map(guideCard).join("")}</div>${footHtml()}</div>`;
}
/* ---------- every story ---------- */
function newsHtml() {
  return `<div class="wrap list"><header class="ph"><h1>All stories</h1><p class="stand">Newest first. Each one says what happened, how it fits, and the game behind it.</p></header><div class="cards">${newest.map(cardHtml).join("")}</div>${footHtml()}</div>`;
}
/* ---------- every term ---------- */
function wordsHtml() {
  const G = DATA.glossary, az = k => (/^\d/.test(G[k].t) ? "~" : "") + G[k].t.toLowerCase(), K = Object.keys(G).sort((a, b) => az(a) < az(b) ? -1 : 1);
  return `<div class="wrap list"><header class="ph"><h1>Every term, in plain words</h1><p class="stand">These are the words with a dotted line under them. Point at one, or tap it, and the meaning appears.</p></header><div class="gloss">${K.map(k => `<article id="t-${k}"><i class="tf" data-tf="${G[k].fig}"></i><h2>${esc(G[k].t)}</h2><p>${esc(G[k].x)}</p>${G[k].to ? arw(G[k].to, "See it at work") : ""}</article>`).join("")}</div>${footHtml()}</div>`;
}
/* ---------- money in, money out ---------- */
function flowsHtml() {
  const both = loopers(), nm = i => byId[i].name;
  return `<div class="wrap list"><header class="ph"><h1>Money in, money out</h1><p class="stand">On the left, who has bought a share of OpenAI and Anthropic. On the right, who the two labs have promised to pay for computing.</p></header></div>
<div class="deep"><div class="wrap">${fig("flow", "", "live")}</div></div>
<div class="wrap three"><section><h2>Equity</h2><p>An investor puts in cash and gets part of the lab. That is [[equity]]. If the lab grows, so does the stake.</p></section><section><h2>Compute</h2><p>The lab signs for computers, often years ahead. That is [[compute]]. These are promises to pay, and they are far bigger than the money that came in.</p></section><section><h2>Cloud credits</h2><p>Some of the money never leaves home. In January 2025 the US regulator found that three big partnerships required the lab to spend a large part of the investment on the investor's own cloud. We call that [[credits|cloud credits]]. The regulator published no split, so we mark those bands and put no figure on them.</p></section></div>
<section class="wrap sec"><div class="sh"><h2>Who is on both sides</h2></div><p class="intro">${NUMW[both.length] || both.length} companies own part of a lab and also get paid by one.</p><div class="items">${both.map(b => `<article class="item"><a href="${esc(HREF("company-" + b.id))}" data-go="company-${b.id}"><h3>${esc(nm(b.id))}</h3><p>${esc(b.t)}</p></a></article>`).join("")}</div>
<p class="note">Do not add the bands together. Some are minimums, some are maximums, and some are owed only as the computers arrive. Every one opens to its source on the <a href="${esc(HREF("sources"))}" data-go="sources">sources page</a>. On cloud credits: ${cite("FTC25", "section 4.3, pages 19 and 20")}.</p></section><div class="wrap">${footHtml()}</div>`.replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => rich(`[[${k}|${t || DATA.glossary[k].t.toLowerCase()}]]`));
}
const NUMW = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
/* every share bought in the two labs, and every promise they have made for computing */
const LABS2 = ["openai", "anthropic"];
function flowData() {
  const inn = DATA.links.filter(l => l.what === "equity" && LABS2.includes(l.to)), out = DATA.links.filter(l => l.what === "compute" && LABS2.includes(l.from)); return { inn, out };
}
/* companies that own part of a lab and are paid by one */
function loopers() {
  const { inn, out } = flowData(), nm = i => byId[i].name, ids = [...new Set(inn.map(l => l.from))].filter(i => out.some(l => l.to === i));
  const amtIn = (l, i) => l.v ? `${i ? "" : "put "}${money(l.v)} into ${nm(l.to)}` : /%/.test(l.amt) ? `owns ${l.amt} of ${nm(l.to)}` : `is a named investor in ${nm(l.to)}`, amtOut = l => l.v ? `${nm(l.from)} has promised it ${l.amt.replace(/^\$38\.0bn \+ \$100\.0bn$/, "$138bn").replace("over $20.0bn if all is bought", "over $20bn, if it buys everything")}` : `${nm(l.from)} has signed for ${l.amt}`;
  return ids.map(i => ({ id: i, v: Math.max(...out.filter(l => l.to === i).map(l => l.v || 0)), t: `${nm(i)} ${say1(inn.filter(l => l.from === i).map(amtIn))}. ${out.filter(l => l.to === i).sort((a, b) => LABS2.indexOf(b.from) < LABS2.indexOf(a.from) ? 1 : -1).map(amtOut).join(". ")}.` })).sort((a, b) => b.v - a.v);
}

/* The table in words: who sits where, what each one holds, and the answer to every question from every chair.
   Used twice, like text.js: when the site is built and in the browser. All figures come from data/table.json, or are worked out from the money map and the boards. */
const TB = DATA.table, SEATS = TB.seats, seatBy = {}, viewBy = {}; SEATS.forEach(s => seatBy[s.id] = s); TB.views.forEach(v => viewBy[v.id] = v);
const coName = i => byId[i].name, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), W1 = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], wd = n => W1[n] || String(n), up1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const plur = (n, a, b) => `${wd(n)} ${n === 1 ? a : b || a + "s"}`;
/* the best score of each lab, and how long ago the front of the race stood there */
const IDX = DATA.boards.overall, bestOfLab = l => IDX.rows.filter(r => r.lab === l).sort((a, b) => b.v - a.v)[0], topRow = IDX.rows.slice().sort((a, b) => b.v - a.v)[0];
const inRange = (r, v) => r.lo != null && v >= r.lo && v <= r.hi;
/* level: each one's score sits inside the other's margin of error */
const levelWith = (a, b) => inRange(a, b.v) && inRange(b, a.v);
const passedBy = l => { const r = bestOfLab(l); return IDX.rows.filter(q => q.lab !== l && q.v >= r.v).sort((a, b) => a.d < b.d ? -1 : 1)[0]; };
const behind = l => { const r = bestOfLab(l); if (!r) return null; if (r === topRow || levelWith(r, topRow)) return 0; return Math.max(1, days(passedBy(l).d, IDX.asOf)); };
const ago = d => d < 60 ? plur(Math.max(1, Math.round(d / 7)), "week") : plur(Math.round(d / 30.44), "month");
const hitN = i => Object.keys(cascade(i).direct).length;
const labSeats = () => SEATS.filter(s => s.lab && bestOfLab(s.lab)).sort((a, b) => bestOfLab(b.lab).v - bestOfLab(a.lab).v);
/* the front of the race, in words. It follows the scores by itself, whoever leads */
function frontSay(k) {
  const L = labSeats(), F = L.filter(s => behind(s.lab) === 0), B = L.filter(s => behind(s.lab) > 0), nx = B[0], R = B.slice(1), nm = s => coName(s.id), best = s => bestOfLab(s.lab), sc = s => String(Math.round(best(s).v)), lvl = F.length > 1 ? `${wJoin(F.map(nm))} are level` : `${nm(F[0])} is in front`, back = nx ? ` ${nm(nx)} is ${ago(behind(nx.lab))} back.` : "";
  const D = R.map(s => behind(s.lab)), lo = Math.min(...D), hi = Math.max(...D), m = d => wd(Math.round(d / 30.44)), rest = R.length ? ` ${wJoin(R.map(nm))} ${R.length === 1 ? "is" : "are"} ${m(lo) === m(hi) || lo < 60 ? (lo === hi || m(lo) === m(hi) ? ago(hi) : `${ago(lo)} to ${ago(hi)}`) : `${m(lo)} to ${m(hi)} months`} back.` : "";
  if (k === "h") return lvl + "." + back;
  if (k === "post") return `${F.length > 1 ? `${lvl} at the front of the AI race: ${F.map(sc).join(" v ")} on Epoch's index, inside each other's margin of error` : `${nm(F[0])} leads the AI race, with ${sc(F[0])} on Epoch's index`}.${back}${rest}`;
  return `On [[epoch|Epoch's index]], which blends more than fifty tests, ${nm(F[0])}'s best model scores ${sc(F[0])}${F.length > 1 ? ` and ${wJoin(F.slice(1).map(s => `${nm(s)}'s ${sc(s)}`))}. Each score sits inside the other's margin of error, so call it a tie` : ""}.${nx ? ` ${nm(nx)} scores ${sc(nx)}${best(nx).hi != null && best(nx).hi >= Math.min(...F.map(s => best(s).lo == null ? best(s).v : best(s).lo)) ? ", and its range still overlaps theirs" : ""}. The front was there ${ago(behind(nx.lab))} ago.` : ""}${rest}`;
}
/* the next date given for AGI that has not passed */
function dueSay() { const d = DATA.goal.dates.filter(d => d.due && d.due >= DATA.meta.asOf).sort((a, b) => a.due < b.due ? -1 : 1)[0]; return d ? `The next one to fall due is ${d.s}'s, ${/^End /.test(d.when) ? "at the end " + d.when.slice(4) : /^\d/.test(d.when) || /^[A-Z][a-z]+ \d{4}$/.test(d.when) && !/^Early/.test(d.when) ? "in " + d.when : "in " + d.when.charAt(0).toLowerCase() + d.when.slice(1)}.` : ""; }
/* figures inside a sentence: {front:h} is the headline on the race, {due} the next AGI date, {hit:id} the names tied to a company */
const live1 = t => String(t).replace(/\{(due|front:\w+|hit:\w+)\}/g, (_, q) => { const [a, k] = q.split(":"); return a === "due" ? dueSay() : a === "front" ? frontSay(k) : String(hitN(k)); });
const cents = v => v >= 1 ? "$" + v.toFixed(2) : Math.round(v * 100) + "c", centsSay = v => v >= 1 ? "$" + v.toFixed(2) : Math.round(v * 100) + " cents";
const ratioOf = s => s.cover.k === "ratio" ? s.cover.in / s.cover.out : null;
const cardsOf = s => TB.layers.filter(l => s.hand[l.id][0] === "own").length;
/* the share of companies with this grade that defaulted within ten years, from S&P's own count */
const gradeRow = g => { const k = g.replace(/[+-]/g, ""); return TB.ladder.rows.find(r => r[0] === k || (k.startsWith("CCC") && r[0].startsWith("CCC"))); };
const inTen = p => p < 1 ? "fewer than one in a hundred" : p < 1.5 ? "about one in a hundred" : p < 8 ? `about ${wd(Math.round(p))} in a hundred` : p < 15 ? "about one in ten" : p < 30 ? "about one in five" : "about one in two";
const eqOf = i => DATA.links.filter(l => l.what === "equity" && l.from === i), eqIn = i => DATA.links.filter(l => l.what === "equity" && l.to === i), LEADERS = ["openai", "anthropic"];
const deskOf = i => DATA.links.filter(l => (l.from === i && TB.desk.includes(l.to)) || (l.to === i && TB.desk.includes(l.from)));
const srcA = (k, loc) => ({ k, loc });

/* one answer: a headline, then rows of [label, words, figure, tag, source] */
const ANSWER = {
  closest(s) {
    const c = coName(s.id), said = DATA.goal.dates.filter(d => d.node === s.id).map(d => ({ a: d.now ? "AGI" : "Date given", v: d.when, t: `${d.who}, ${d.now ? "on" : "for"} ${d.what}. ${d.t}`, s: srcA(d.src, d.loc) }));
    if (!s.lab || !bestOfLab(s.lab)) return { h: s.closeH, rows: [{ a: "Its role", t: s.close[0], s: srcA(s.close[1], s.close[2]) }, ...said] };
    const r = bestOfLab(s.lab), b = behind(s.lab), two = labSeats(), p = b ? passedBy(s.lab) : null, pz = DATA.boards.puzzles.rows.filter(q => q.lab === s.lab).sort((x, y) => y.v - x.v)[0];
    return { h: b ? `${c} is ${ago(b)} behind the front.` : r === topRow && !levelWith(r, bestOfLab(two[1].lab)) ? `${c} is in front, by ${Math.round(r.v) - Math.round(bestOfLab(two[1].lab).v)} points.` : `${c} is level with ${coName(two[r === topRow ? 1 : 0].id)} at the front.`,
      rows: [{ a: "Best model", v: String(Math.round(r.v)), t: `${r.m}, on Epoch's index.${b ? ` ${DATA.labs[p.lab].name} was already there on ${longDate(p.d).replace(/ \d{4}$/, "")}, with ${p.m}.` : r.lo ? ` The true figure is likely between ${Math.round(r.lo)} and ${Math.round(r.hi)}.` : ""}`, s: srcA("EPOCH", "read " + longDate(IDX.asOf)) }, pz && { a: "New puzzles", v: wScore(DATA.boards.puzzles, pz.v), t: `${pz.m}, on games it has never seen. People clear them all.`, s: srcA("ARC3") }, ...said].filter(Boolean) };
  },
  layers(s) {
    const n = cardsOf(s), soon = TB.layers.filter(l => s.hand[l.id][0] === "soon").length;
    return { h: `${coName(s.id)} holds ${n === 5 ? "all five cards" : `${wd(n)} of the five cards`}${soon ? `, with ${wd(soon)} on the way` : ""}.`, rows: TB.layers.map(l => { const [k, t, src, loc] = s.hand[l.id]; return { a: l.n, tag: k, v: TB.held[k][0], t, s: srcA(src, loc) }; }) };
  },
  backers(s) {
    const own = eqOf(s.id), row = (l, i) => ({ a: coName(i), v: l.v ? money(l.v) : /%/.test(l.amt) ? l.amt : "", t: l.fact + (l.cloud ? " Much of a stake like this has had to be spent on the investor's own cloud." : ""), s: srcA(l.src, l.loc), kind: kindOf(l) });
    if (LEADERS.includes(s.id)) { const I = eqIn(s.id), firms = I.filter(l => !byId[l.from].funds), funds = I.filter(l => byId[l.from].funds).reduce((a, l) => a + byId[l.from].funds.length, 0); firms.sort((a, b) => (b.stake && b.stake.v || b.v || 0) - (a.stake && a.stake.v || a.v || 0)); return { h: `${coName(s.id)} is backed by ${plur(firms.length, "company", "companies")} and ${funds} funds.`, rows: firms.slice(0, 6).map(l => row(l, l.from)), more: firms.length > 6 ? `Smaller stakes: ${wJoin(firms.slice(6).map(l => coName(l.from)))}.` : "" }; }
    const L = LEADERS.filter(i => own.some(l => l.to === i)), pay = DATA.links.filter(l => l.to === s.id && l.type === "pays" && LEADERS.includes(l.from) && l.v);
    const rows = [s.kind === "dealer" && { a: "Shares bought", v: "$" + TB.stake.now + "bn", t: `Spent on shares in other companies in nine months. A year earlier it was $${TB.stake.then.toFixed(1)}bn.`, s: srcA(TB.stake.src, TB.stake.loc), kind: "equity" }, ...own.filter(l => LEADERS.includes(l.to) || s.kind === "dealer").map(l => row(l, l.to)), ...pay.map(l => ({ a: coName(l.from) + " pays it", v: cap1(l.amt), t: l.fact, s: srcA(l.src, l.loc), kind: "compute" }))].filter(Boolean);
    return { h: L.length === 2 ? `${coName(s.id)} owns part of both leaders.` : L.length ? `${coName(s.id)} owns part of ${coName(L[0])}.` : `We found no ${coName(s.id)} stake in either leader.`, rows: rows.length ? rows : [{ a: "Our search", t: "In the documents we could open, it owns no part of OpenAI or Anthropic, and neither of them pays it.", s: null }] };
  },
  neoclouds(s) {
    const D = deskOf(s.id), rent = D.filter(l => l.from === s.id && l.what === "compute"), own = D.filter(l => l.from === s.id && l.what === "equity"), rows = [];
    if (s.kind === "dealer") rows.push({ a: "Rent-back promise", v: "$" + TB.back.v + "bn", t: "The most it has agreed to rent back from neoclouds that buy its chips. It counts only once they have raised the money and the computers run. Most of it has not started.", s: srcA(TB.back.src, TB.back.loc) });
    rent.forEach(l => rows.push({ a: coName(l.to), v: l.v ? cap1(l.amt) : "", t: l.fact, s: srcA(l.src, l.loc), kind: "compute" })); own.forEach(l => rows.push({ a: coName(l.to), v: l.v ? money(l.v) : "", t: l.fact, s: srcA(l.src, l.loc), kind: "equity" }));
    if (s.desk) rows.push({ a: "Its role", t: s.desk[0], s: srcA(s.desk[1], s.desk[2]) }); if (!rows.length) rows.push({ a: "Our search", t: "We found no contract with a neocloud in a document we could open.", s: null });
    return { h: own.length && !rent.length ? `${coName(s.id)} has backed ${wd(own.length)} of the six neoclouds.` : rent.length ? `${coName(s.id)} rents from ${plur(rent.length, "neocloud")}.` : `We found no neocloud deal for ${coName(s.id)}.`, rows };
  },
  default(s) {
    const c = s.cover, r = ratioOf(s), g = s.rating, src = srcA(c.src, c.loc), rows = (c.rows || []).map(([a, v, t]) => ({ a, v, t, s: src }));
    if (r) rows.push({ a: "Brought in", v: money(c.in), t: `Cash from running the business. ${c.inT ? c.inT + " " : ""}${c.when}.`, s: src }, { a: "Spent on building", v: money(c.out), t: "Over the same months.", s: src });
    if (c.extra) rows.push({ a: c.extra[0], v: c.extra[1], t: c.extra[2], s: src }); if (c.k !== "bill") rows.push({ a: "To hand", v: money(s.cash.v), t: s.cash.t, s: srcA(s.cash.src, s.cash.loc) });
    rows.push(g ? { a: "S&P's grade", v: g.g, t: `Outlook ${g.o}. ${g.t ? g.t + " " : ""}Of all the companies S&P has graded ${gradeRow(g.g)[0]}, ${inTen(gradeRow(g.g)[1])} defaulted within ten years. That is history, not a forecast.`, s: srcA(g.src) } : { a: "S&P's grade", v: "None found", t: "We found no public grade from S&P.", s: null });
    return { h: r ? `${coName(s.id)} brings in ${centsSay(r)} for each $1 it spends on building.` : c.k === "bill" ? `${coName(s.id)} has ${money(c.have)} to hand and ${money(c.due)} due within a year.` : `${coName(s.id)} publishes no accounts.`, rows };
  },
  contagion(s) {
    const C = cascade(s.id), D = Object.keys(C.direct).sort((a, b) => (C.direct[b][0].v || 0) - (C.direct[a][0].v || 0)), nx = Object.keys(C.next).length, rest = D.slice(5);
    return { h: `If ${coName(s.id)} folded, ${wd(D.length)} ${D.length === 1 ? "other" : "others"} on our map would feel it directly.`, rows: D.slice(0, 5).map(i => { const q = C.direct[i][0], l = q.l; return { a: coName(i), v: q.v ? `${l.type === "owns" ? "about " : /^capped/.test(l.amt) ? "up to " : (/^(up to|at least|over|about) /.exec(l.amt) || [""])[0]}${money(q.v)} ${{ owns: "stake", funds: "loan", guarantees: "guarantee" }[l.type] || "contract"}` : "", t: q.t + (q.v && l.status === "announced" ? " The deal has only been announced so far." : q.v && l.status === "conditional" ? " The promise comes with conditions." : ""), s: srcA(l.src, l.loc) }; }), more: `${rest.length ? `Then ${wJoin(rest.map(coName))}. ` : ""}${nx ? `${up1(plur(nx, "more name"))} would feel it at one remove.` : ""}`, note: viewBy.contagion.note };
  }
};
/* the words for a post from one chair. The page adds the address */
const itSay = (h, s) => h.startsWith(coName(s.id) + " ") ? "It" + h.slice(coName(s.id).length) : h;
function seatPost(s, v) {
  const h = ANSWER[v](s).h, c = coName(s.id), R = (k, w) => { const a = TB.layers.filter(l => k.includes(s.hand[l.id][0])).map(l => l.n.toLowerCase()); return a.length ? ` ${w}: ${wJoin(a)}.` : ""; }, search = " That is from the documents we could open.";
  if (v === "layers") return `${s.two ? c : s.boss}'s hand:${R(["own"], "").slice(2)}${R(["soon"], "On the way")}${R(["rent", "none"], "Rented or missing")} ${h}`;
  if (v === "default") return `${h}${s.cover.k === "none" ? ` Its finance chief has put its cash at about ${money(s.cash.v)}.` : ` It ${s.cover.k === "bill" ? "has no public credit grade that we could find" : `has ${money(s.cash.v)} in cash and securities, and S&P grades it ${s.rating.g}`}.`}`;
  if (v === "contagion") { const C = cascade(s.id), n = Object.keys(C.direct).length, D = Object.keys(C.direct).filter(i => !byId[i].funds).sort((a, b) => (C.direct[b][0].v || 0) - (C.direct[a][0].v || 0)); return `${h.replace(/\.$/, "")}: ${D.length > 5 ? `${D.slice(0, 5).map(coName).join(", ")} and ${n - 5} more` : wJoin(D.map(coName))}. This is a map of ties, not a forecast.`; }
  if (v === "backers") { if (LEADERS.includes(s.id)) return `${h} Among them: ${wJoin(eqIn(s.id).filter(l => !byId[l.from].funds).sort((a, b) => (b.stake && b.stake.v || b.v || 0) - (a.stake && a.stake.v || a.v || 0)).slice(0, 5).map(l => coName(l.from)))}.`; const own = eqOf(s.id).some(l => LEADERS.includes(l.to)), pay = LEADERS.filter(i => DATA.links.some(l => l.from === i && l.to === s.id && l.type === "pays")); return `${h}${pay.length === 2 ? ` ${own ? "It also gets" : "It gets"} paid by both.` : pay.length ? ` ${own ? "It also gets" : "It gets"} paid by ${coName(pay[0])}.` : search}`; }
  if (v === "neoclouds") { const D = [...new Set(deskOf(s.id).map(l => l.from === s.id ? l.to : l.from))].map(coName); return D.length ? `${h.replace(/\.$/, "")}: ${wJoin(D)}.${s.kind === "dealer" ? ` It has also promised to rent back up to $${TB.back.v}bn of the computers they buy its chips for, on conditions.` : ""}` : h + search; }
  return [h, ANSWER.layers(s).h, ANSWER.default(s).h].map((t, i) => i ? itSay(t, s) : t).join(" ");
}
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const askOf = (s, v) => ANSWER[v](s);
/* the short figure under each name on the table */
const MARK = {
  closest: s => s.lab && bestOfLab(s.lab) ? [String(Math.round(bestOfLab(s.lab).v)), `best score ${Math.round(bestOfLab(s.lab).v)}`] : ["", "no score kept"],
  layers: s => [`${cardsOf(s)} of 5`, `owns ${cardsOf(s)} of five layers`],
  backers: s => { if (LEADERS.includes(s.id)) { const n = eqIn(s.id).reduce((a, l) => a + (byId[l.from].funds ? byId[l.from].funds.length : 1), 0); return [String(n), n + " backers"]; } const n = LEADERS.filter(i => eqOf(s.id).some(l => l.to === i)).length; return [["none", "one", "both"][n], ["owns part of neither leader", "owns part of one leader", "owns part of both leaders"][n]]; },
  neoclouds: s => { const n = new Set(deskOf(s.id).map(l => l.from === s.id ? l.to : l.from)).size; return [n ? String(n) : "", n ? `tied to ${n} of the six neoclouds` : "no neocloud deal found"]; },
  default: s => { const r = ratioOf(s); return r ? [cents(r), `brings in ${centsSay(r)} for each dollar spent on building`, r < 1] : [s.cover.k === "bill" ? "rents" : "?", s.cover.k === "bill" ? "rents, so it has bills and not buildings" : "publishes no accounts"]; },
  contagion: s => [String(hitN(s.id)), `${plur(hitN(s.id), "other name")} would feel it directly`]
};
/* the fixed headlines make claims. When a figure moves and a claim stops being true, the build stops until the words are changed */
function brokenHeads() {
  const ids = a => a.map(s => s.id).sort().join(), out = [], say = (ok, t) => { if (!ok) out.push(t); }, both = SEATS.filter(s => LEADERS.every(i => eqOf(s.id).some(l => l.to === i))), tied = new Set(LEADERS.flatMap(i => Object.keys(cascade(i).direct))), B = SEATS.filter(s => s.kind === "builder" && ratioOf(s));
  say(ids(labSeats().slice(0, 2)) === LEADERS.slice().sort().join(), "the two leaders are no longer OpenAI and Anthropic: change LEADERS in src/seat.js and every line that says \"the two leaders\"");
  say(cardsOf(seatBy.google) === 5 && LEADERS.every(i => cardsOf(seatBy[i]) === 2), "layers: the headline says Google holds five cards and the leaders two each"); say(both.length === 3 && both.some(s => s.kind === "dealer"), "backers: the headline says three players own part of both leaders, the dealer among them");
  say(viewBy.neoclouds.h.includes(`$${TB.back.v}bn`), "neoclouds: the headline has a different figure for Nvidia's rent-back promise"); say(B.length === 6 && ids(B.filter(s => ratioOf(s) >= 1)) === "meta,microsoft", "default: the headline says that of six builders only Microsoft and Meta bring in enough");
  say(ids(SEATS.filter(s => !LEADERS.includes(s.id) && !tied.has(s.id))) === "meta", "contagion: the headline says everyone but Meta is tied to the two leaders"); return out;
}
/* what a hit company stands to lose, in one word */
const hitWord = (l, who) => l.type === "owns" ? "stake" : l.type === "funds" ? "loan" : l.type === "guarantees" ? "backing" : l.type === "covers" ? "cover" : who === l.to ? "sales" : l.supply ? "chips" : "host";
const viewH = v => live1(v.h), oneName = s => s.last.split(", ")[0], chairT = s => `The view from ${s.two ? coName(s.id) : oneName(s)}'s chair`;

/* The money map: drawing, gestures and cards. */
const CARD = /[?&]card/.test(location.search), STILL = CARD || /[?&]still/.test(location.search); /* used when taking pictures: no motion */
const $ = s => document.querySelector(s), NS = "http://www.w3.org/2000/svg";
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { const v = props[k]; if (v == null) continue;
    if (k === "on") e.addEventListener("click", v); else if (k === "cls") e.className = v; else if (k === "css") e.style.cssText = v; else e.setAttribute(k, v); }
  kids.flat(9).forEach(c => c != null && c !== false && e.append(c.nodeType ? c : document.createTextNode(c)));
  return e;
}
const S = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
const set = (el, o) => { for (const k in o) { const v = typeof o[k] === "number" ? (k === "r" ? Math.round(o[k] * 100) / 100 : f1(o[k])) : o[k]; if (el["_" + k] !== v) { el["_" + k] = v; el.setAttribute(k, v); } } };
const show = (el, on) => { if (el._s !== on) { el._s = on; el.style.display = on ? "" : "none"; } };
const at = (el, x, y) => { el.style.transform = `translate(${f1(x)}px,${f1(y)}px)`; };
const name = i => byId[i].name, cap = s => s[0].toUpperCase() + s.slice(1);
const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
const srcEl = (key, loc) => { const s = DATA.sources[key]; return h("span", {}, h("a", { href: s.url, target: "_blank", rel: "noopener" }, s.name), ", " + s.date + (loc ? ". " + (/^pp?\./.test(loc) ? loc : cap(loc)) : "")); };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- view state ---------- */
const stage = $("#stage"), svg = $("#svg"), lab = $("#lab"), sheet = $("#sheet"), body = $("#body"), foot = $("#foot"), cv = $("#dots"), ctx = cv.getContext("2d");
let W = 0, H = 0, wide = false, IDLE = 160, cam = { k: 1, x: 0, y: 0 }, kFit = 1, sel = { mode: "map" }, anim = 0, T = 4, LY = LAYS.phone, PL = {}, sheetH = IDLE, raf = 0, showNext = false;
let hl = null; /* { sel, hit:{id:{v,rows}}, next:Set, focus:Set, on:Set of link numbers } */
const headH = () => $("header").offsetHeight;
const sheetPx = () => wide ? 0 : sheet.classList.contains("idle") ? IDLE : sheetH;
const ask = () => { if (!raf && view === "money") raf = requestAnimationFrame(() => { raf = 0; draw(); }); };

/* ---------- colours: deep for the models, mid for what they run on, light for the money. Claret only for the company that fails and whoever it hits ---------- */
const COL = { racing: ["#12324A", "rgba(180,209,229,.24)"], supplying: ["#7DADCD", "rgba(255,255,255,.34)"], backing: ["#B4D1E5", "rgba(255,255,255,.6)"] };
const CORAL = "#A80F3C";
const MAPT = { china: "China", neoclouds: "Neoclouds", lenders: "Lenders", funds: "Funds", insurers: "Insurance" };

/* ---------- build the drawing once ---------- */
const gBand = S("g", {}), gLine = S("g", {}), gNode = S("g", {}), gHot = S("g", {});
svg.append(gBand, gLine, gHot, gNode); /* lines run behind the circles, so names stay readable */
const bands = DATA.tiers.map(([id, t, sub]) => { const r = S("rect", { fill: "#EEF6FB", rx: 14 }); gBand.append(r); const l = h("button", { cls: "bl3", "data-level": id, "aria-label": t + ", open this level" }, h("b", {}, t), h("span", {}, sub)); lab.append(l); return { id, r, l }; });
const boxes = Object.keys(BOX).map(id => { const r = S("rect", { fill: id === "china" ? "#E4F0F8" : "#fff", rx: 10 }); if (id === "china") { r.setAttribute("stroke", "#12324A"); r.setAttribute("stroke-dasharray", "4 4"); r.setAttribute("stroke-width", 1.2); } gBand.append(r);
  const l = h("button", { cls: "gt", "data-group": id, "aria-label": MAPT[id] + ", open group" }, MAPT[id]); lab.append(l); return { id, r, l }; });
const moonC = S("circle", { fill: "#fff", stroke: "#7DADCD", "stroke-width": 1.4, "stroke-dasharray": "3 3" }); gBand.append(moonC);
const moonL = h("button", { cls: "nd", "data-help": 1, "aria-label": "The Moon landings cost $309bn, drawn to the same scale" }, h("span", { cls: "nm" }, "Moon landings", h("em", {}, "$309bn"))); lab.append(moonL);
const ND = DATA.nodes.map(n => {
  const g = S("g", {}), c = COL[n.layer], under = S("circle", { fill: CORAL }), main = S("circle", { fill: n.worth ? c[0] : "#fff" }), seed = S("circle", { fill: c[1], "stroke-width": 1.2 }), disc = S("circle", { fill: CORAL }), ring = S("circle", { fill: "none", stroke: CORAL }), ghost = S("circle", { fill: "rgba(23,63,92,.09)", stroke: "#12324A", "stroke-width": 1.6, "stroke-dasharray": "5 4" });
  if (!n.worth && !n.funds) { main.setAttribute("stroke", "#12324A"); main.setAttribute("stroke-width", 1.3); main.setAttribute("stroke-dasharray", "2.5 2"); }
  const dots = n.funds ? n.funds.map(() => { const d = S("circle", { fill: n.id === "f_both" ? "#12324A" : "#7DADCD" }); return d; }) : null;
  g.append(ghost, under, main, seed, disc, ring); if (dots) { g.append(...dots); main.style.display = seed.style.display = "none"; }
  gNode.append(g);
  const nmT = h("span", { cls: "t" }, n.funds ? n.short : n.name), em = h("em", {}), nm = h("span", { cls: "nm" }, nmT, em), el = h("button", { cls: "nd", "data-node": n.id, "aria-label": n.funds ? n.name : n.name + (n.v ? ", worth " + money(n.v) : ", no published value") }, nm); lab.append(el);
  const gl = h("div", { cls: "gl3" }, h("span", {})); lab.append(gl); show(gl, false);
  const fd = n.funds ? n.funds.map(f => { const e = h("span", { cls: "fd" }, f); lab.append(e); show(e, false); return e; }) : null;
  return { n, gl, g, ghost, under, main, seed, disc, ring, dots, fd, el, nm, nmT, em, x: 0, b: 0, R: 0 };
});
const nd = {}; ND.forEach(o => nd[o.n.id] = o);
const pairs = {}; DATA.links.forEach(l => { const k = pairKey(l); (pairs[k] = pairs[k] || { k, a: l.from, z: l.to, ls: [] }).ls.push(l); });
/* the guarantee is drawn from guarantor to beneficiary; it is found through any of the three companies */
const LK = Object.values(pairs).flatMap(p => {
  const K = {}; p.ls.forEach(l => (K[kindOf(l)] = K[kindOf(l)] || []).push(l)); const sib = Object.keys(K).map(k => ({ k, a: p.a, z: p.z, ls: K[k] }));
  return sib.map(o => { const own = o.k === "equity" || o.k === "credits"; o.sib = sib; o.v = Math.max(0, ...o.ls.map(l => l.v || 0)); o.stake = Math.max(0, ...o.ls.map(l => l.stake ? l.stake.v : 0)); o.soft = o.ls.every(l => l.status === "announced" || l.status === "conditional"); o.lvl = own ? (o.v >= 10 || o.stake >= 100 ? 0 : o.v >= 1 ? 1 : 2) : o.v >= 60 ? 0 : o.v >= 20 ? 1 : 2;
    o.cas = S("path", { fill: "none", stroke: "#fff", "stroke-linecap": "round" }); o.el = S("path", { fill: "none", stroke: KIND[o.k].c }); o.el2 = o.k === "credits" ? S("path", { fill: "none", stroke: KIND.compute.c, "stroke-linecap": "butt" }) : null; gLine.append(o.el); if (o.el2) gLine.append(o.el2); o.hot = false; o.q = null; return o; });
});
const loc3 = i => { const o = nd[i]; return o.n.funds ? [o.x, o.b - o.n.gh * cam.k / 2, o.n.gw * cam.k / 2] : [o.x, o.b - o.R, o.R]; };

/* a dashed line always starts and ends on a dash, however short it is */
const dash = (len, w) => { const n = Math.max(2, Math.round(len / (w * 2.4 + 7))), u = len / (n - .4); return `${f1(u * .6)} ${f1(u * .4)}`; };
/* real text widths, so a label only goes inside a circle when it fits */
const mc = document.createElement("canvas").getContext("2d"), TW = {};
const tw = t => { if (TW[t] == null) { mc.font = '700 100px "Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif'; TW[t] = mc.measureText(t).width / 100; } return TW[t]; };

/* ---------- draw ---------- */
let tId = "", tG = 0, tTo = 0, tL = 0, PL0 = PL;
function gatherTo(id) { const on = id && LY.tight[id] ? id : ""; if (on) { if (on !== tId) tG = 0; tId = on; tTo = 1; } else tTo = 0; tL = performance.now(); if (reduce || STILL) { tG = tTo; PL = target(); } }
const target = () => tId && tTo ? gather(LY, tId, PL0) : PL0;
function morph() { if (!tId || tG === tTo) return; const n = performance.now(), d = (n - tL) / 480; tL = n; tG = tTo ? Math.min(1, tG + d) : Math.max(0, tG - d); const e = tG * tG * (3 - 2 * tG), a = PL0, b = gather(LY, tId, PL0); PL = { ...PL0 }; for (const i in LY.tight[tId].in) PL[i] = { x: a[i].x + (b[i].x - a[i].x) * e, b: a[i].b + (b[i].b - a[i].b) * e }; if (tG !== tTo) ask(); else if (!tTo) tId = ""; }
const boxNow = id => { const B = BOX[id]; if (id !== tId || !tG) return B; const t = LY.tight[id], e = tG * tG * (3 - 2 * tG); return { w: B.w + (t.w - B.w) * e, h: B.h + (t.h - B.h) * e }; };
function draw() {
  morph();
  const k = cam.k, L = LY, X = x => x * k + cam.x, Y = y => y * k + cam.y, busy = !!hl, lv = k < 2 ? 0 : k < 4.2 ? 1 : 2;
  stage.className = (stage.classList.contains("drag") ? "drag " : "") + "lv" + lv + (busy ? " busy" : "");
  bands.forEach((o, i) => { const [, y0, y1] = L.bands[i], bh = (y1 - y0) * k, t = DATA.tiers[i][1]; set(o.r, { x: X(3), y: Y(y0), width: (L.w - 6) * k, height: bh });
    const fs = f1(L.turn ? Math.min(24, 17.6 * k, (bh - 3) / tw(t)) : Math.max(12, Math.min(34, 13.4 * k))); if (o.fs !== fs) { o.fs = fs; o.l.style.fontSize = fs + "px"; } o.l.classList.toggle("turn", !!L.turn); o.l.classList.toggle("sm", fs < 18);
    if (L.turn) { show(o.l, k < 2.6); o.l.style.transform = `translate(${f1(X(16.5))}px,${f1(Y((y0 + y1) / 2))}px) rotate(-90deg)`; } else { at(o.l, X(3) + 6 * k, Y(y0) + 4.5 * k); const lw = f1(70 * k); if (o.lw !== lw) { o.lw = lw; o.l.style.width = lw + "px"; } show(o.l, Y(y1) > 0 && Y(y0) < H); } });
  boxes.forEach(o => { const [x, y] = L.pos[o.id], B = boxNow(o.id); set(o.r, { x: X(x - B.w / 2), y: Y(y - B.h / 2), width: B.w * k, height: B.h * k }); at(o.l, X(x - B.w / 2) + 6, Y(y - B.h / 2) + Math.min(6, 1.5 * k)); const fs = f1(Math.max(8.5, Math.min(k < 2 ? (wide ? 13 : B.names ? 11 : 12.5) : 14.5, (B.w * k - 9) / tw(MAPT[o.id])))); if (o.fs !== fs) { o.fs = fs; o.l.style.fontSize = fs + "px"; } });
  const mr = U(DATA.moon) * k, mp = PL.moon; set(moonC, { cx: X(mp.x), cy: Y(mp.b) - mr, r: mr, opacity: busy ? .3 : 1 });
  ND.forEach(o => {
    const n = o.n, p = PL[n.id], v = worthAt(n, T); o.x = X(p.x); o.b = Y(p.b); o.v = v; o.R = n.worth ? (v ? U(v) * k : 0) : Math.max(3.2, DOT * Math.min(k, 6)); o.on = !n.worth || !!v;
    const st = !busy ? "" : hl.sel === n.id ? "sel" : hl.hit[n.id] ? "hit" : showNext && hl.next.has(n.id) ? "next" : hl.focus.has(n.id) ? "in" : "off"; o.st = st;
    o.g.style.opacity = st === "off" ? .2 : 1;
    if (n.funds) { o.dots.forEach((d, i) => { const g = n.grid[i]; set(d, { cx: X(p.x + g[0]), cy: Y(p.b + g[1]), r: Math.max(1.5, DOT * .82 * Math.min(k, 7)) }); d.style.fill = st === "sel" || st === "hit" ? CORAL : ""; });
      show(o.under, false); show(o.disc, false); show(o.ring, false); show(o.ghost, false); return; }
    set(o.main, { cx: o.x, cy: o.b - o.R, r: o.R }); o.main.style.fill = st === "sel" ? CORAL : "";
    const w0 = n.worth && n.worth.w[0], r0 = w0 ? U(w0) * k : 0; show(o.seed, !!w0 && T > .02 && st !== "sel"); if (w0) { const fell = r0 > o.R + .3; set(o.seed, { cx: o.x, cy: o.b - r0, r: r0, stroke: fell ? "#12324A" : "none", fill: fell ? "none" : COL[n.layer][1] }); }
    const hv = st === "hit" ? hl.hit[n.id].v : 0, hr = hv ? U(hv) * k : 0, big = hr > o.R; show(o.under, !!hv && big); show(o.disc, !!hv && !big); if (hv) set(big ? o.under : o.disc, { cx: o.x, cy: o.b - hr, r: hr }); o.hr = hr;
    const gv = busy ? hl.ghost && hl.ghost[n.id] : T > 3.97 && n.next, gr = gv ? U(gv) * k : 0; show(o.ghost, !!gv); if (gv) { set(o.ghost, { cx: o.x, cy: o.b - gr, r: gr }); if (busy) o.hr = gr; }
    const rg = st === "next" || (st === "hit"); show(o.ring, rg); if (rg) set(o.ring, { cx: o.x, cy: o.b - o.R, r: o.R + 2.5, "stroke-width": st === "next" ? 1.8 : 2.2, "stroke-dasharray": st === "next" ? "4 4" : "none" });
  });
  /* lines */
  const quiet = T > 3.97 ? 1 : 0;
  LK.forEach(o => { o._h = busy && o.ls.some(l => hl.on.has(l.n)); o.on = o._h || (!busy && quiet && (kSel === "all" ? o.lvl <= lv : inKind(o.k))); if (o.on) o.w = Math.max(o._h ? 2.5 : o.k === "credits" ? 3 : 2, Math.min(30, o.v * LW * k)); });
  LK.forEach(o => {
    const hot = o._h; o.q = null; show(o.el, o.on); if (o.el2) show(o.el2, o.on); show(o.cas, hot); if (!o.on) return;
    /* two kinds of deal between the same companies run side by side */
    const sib = o.sib.filter(q => q.on), w = o.w, g = 1.5; let off = -(sib.reduce((t, q) => t + q.w, 0) + (sib.length - 1) * 3) / 2; for (const q of sib) { if (q === o) { off += q.w / 2; break; } off += q.w + 3; }
    const a = loc3(o.a), b = loc3(o.z), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ed = r => Math.min(Math.sqrt(Math.max(0, r * r - off * off)) + g, d * .45), ra = ed(a[2]), rb = ed(b[2]);
    const p0 = [a[0] + ux * ra - uy * off, a[1] + uy * ra + ux * off], p1 = [b[0] - ux * rb - uy * off, b[1] - uy * rb + ux * off], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const bend = hot && len > 40 ? Math.min(34, len * .09) * (dx > 0 ? -1 : 1) : 0, c = [(p0[0] + p1[0]) / 2 - uy * bend, (p0[1] + p1[1]) / 2 + ux * bend], path = `M${f1(p0[0])} ${f1(p0[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(p1[0])} ${f1(p1[1])}`;
    if (hot !== o.hot) { o.hot = hot; if (hot) gHot.append(o.cas, o.el); else { gLine.append(o.el); o.cas.remove(); } if (o.el2) (hot ? gHot : gLine).append(o.el2); }
    const bare = !o.v && !o.stake; set(o.el, { d: path, "stroke-width": w, "stroke-opacity": hot ? 1 : .85, "stroke-dasharray": bare ? `.1 ${f1(w * 2.4)}` : o.soft ? dash(len, w) : "none", "stroke-linecap": bare ? "round" : "butt" });
    if (o.el2) set(o.el2, { d: path, "stroke-width": w, "stroke-dasharray": `${f1(Math.max(4, w * 1.4))} ${f1(Math.max(4, w * 1.4))}` });
    if (hot) set(o.cas, { d: path, "stroke-width": w + 3, "stroke-opacity": .85 }); o.q = { p0, c, p1, w };
  });
  dots(k); labels(k, lv, busy);
  /* on a phone the zoom buttons wait until there is room for them, or until you have zoomed in */
  if (!wide) document.body.classList.toggle("nozoom", k < kFit * 1.08 && H - sheetPx() - (LY.h * k + cam.y) < 62); else document.body.classList.remove("nozoom");
  scale(k);
}
/* close up, every dot is one billion dollars */
const GA = Math.PI * (3 - Math.sqrt(5)), SP = Array.from({ length: 3700 }, (_, i) => { const r = Math.sqrt(i + .5), a = i * GA; return [r * Math.cos(a), r * Math.sin(a)]; });
let dotsOn = false;
function dots(k) {
  const on = k >= 5; if (!on && !dotsOn) return; dotsOn = on; const dp = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
  ctx.setTransform(dp, 0, 0, dp, 0, 0); ctx.clearRect(0, 0, W, H); if (!on) return; ctx.globalAlpha = Math.min(1, (k - 5) / 1.2) * .5;
  ND.forEach(o => { if (!o.n.worth || !o.v || o.st === "off") return; const cy = o.b - o.R; if (o.x + o.R < 0 || o.x - o.R > W || cy + o.R < 0 || cy - o.R > H) return; ctx.fillStyle = o.n.layer === "racing" || o.st === "sel" ? "#B4D1E5" : "#12324A"; const n = Math.min(3700, Math.round(o.v)), r = Math.min(o.R / Math.sqrt(n) * .46, 9), s = Math.max(0, o.R - r - 2) / Math.sqrt(n); ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = o.x + SP[i][0] * s, y = cy + SP[i][1] * s; if (x < -9 || x > W + 9 || y < -9 || y > H + 9) continue; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.fill(); });
  ctx.globalAlpha = 1;
}
/* labels: inside when they fit, otherwise beside the circle where there is room */
const PR = { oracle: 5, moon: 8, cerebras: 2 };
function labels(k, lv, busy) {
  const gb = hl && hl.group && (hl.group in BOX || hl.group === "power") ? hl.group : "", TR = {}; const R = [], hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], X = x => x * k + cam.x, Y = y => y * k + cam.y;
  boxes.forEach(o => { const [x, y] = LY.pos[o.id], B = boxNow(o.id), x0 = X(x - B.w / 2) + 4, y0 = Y(y - B.h / 2) + 2; TR[o.id] = [x0, y0, x0 + tw(MAPT[o.id]) * o.fs + 5, y0 + o.fs * 1.3]; TR[o.id][4] = busy ? .5 : 4; R.push(TR[o.id]); o.l.classList.toggle("dim", busy && !DATA.nodes.some(n => n.group === o.id && nd[n.id].st !== "off")); });
  if (!LY.turn) LY.bands.forEach(([, y0, y1]) => R.push([X(3), Y(y0), X(68), Y(y1)])); else if (k < 2.6) bands.forEach((o, i) => { const [, y0, y1] = LY.bands[i], q = tw(DATA.tiers[i][1]) * o.fs / 2, m = (Y(y0) + Y(y1)) / 2; R.push([X(16.5) - o.fs * .6, m - q, X(16.5) + o.fs * .6, m + q]); });
  if (!wide && !sheet.classList.contains("idle")) R.push([W - 58, H - sheetPx() - 162, W, H - sheetPx()]);
  const out = [];
  ND.forEach(o => {
    const n = o.n, st = o.st, r = o.R, vis = o.on && !(o.x + r < -60 || o.x - r > W + 60 || o.b < -30 || o.b - 2 * r > H + 30); if (!vis) { show(o.el, false); return; }
    const hot = st === "sel" || st === "hit" || st === "next", must = st === "sel" || (hl && hl.top && hl.top.has(n.id)) || (st === "in" && (hl.pair || (hl.group && !(n.group in BOX && gb !== n.group && lv === 0)) || (hl.ghost && hl.ghost[n.id]))), hv = st === "hit" && hl.hit[n.id].v, gv = busy && hl.ghost && hl.ghost[n.id];
    const val = st === "off" ? "" : st === "hit" ? (hv ? money(hv) : wide || r >= 34 ? hl.hit[n.id].word : "") : gv && !hl.group ? `${money(gv)} contract` : o.v ? money(o.v) : "";
    if (n.funds) { if (lv === 0 && !hot) show(o.el, false); else out.push([o, 4, n.short + ": " + n.funds.length, "", 0]); return; }
    const nb = BOX[n.group] && BOX[n.group].names && lv === 0 && !hl;
    if (!nb && !gv && r >= 12 && !(gb && (r < 24 || gb === "neoclouds"))) {
      const words = n.name.split(" "), white = n.layer === "racing" || st === "sel", lim = r * (white ? 1.7 : 1.84), lo = CARD ? 6 : st === "sel" || n.id === "anthropic" || n.id === "openai" ? 7.8 : n.id === "oracle" && !wide ? 8.8 : wide && H > 500 ? 10.5 : busy ? 9.2 : 9.8, one = Math.min(32, Math.max(lo, r * .42), lim / tw(n.name)), two = words.length > 1 ? Math.min(30, Math.max(lo, r * .38), lim / Math.max(...words.map(tw))) : 0, fs = one >= lo ? one : two >= lo ? two : 0;
      if (fs) { const nl = one >= lo ? 1 : words.length, sv = val && r > fs * (nl + .92) * .72 && tw(val) * fs * .84 < lim; put(o, "in", o.x, o.b - r, fs, n.name, sv || hot ? val : "", st, nl > 1 ? lim : 0); if (st !== "off") { const hw = Math.min(r, Math.max(tw(n.name) / nl, tw(val) * .84) * fs / 2 + 3); R.push([o.x - hw, o.b - r - fs * 1.2, o.x + hw, o.b - r + fs * 1.2]); } return; }
    }
    if (nb) { const B = BOX[n.group], fs = Math.min(12, B.fs * k), v2 = B.names > 1 ? val : "", ht = (v2 ? 2 : 1) * fs * 1.12, nmS = n.id === "apollo" ? "Apollo" : n.name; if (fs < 8.4) { show(o.el, false); return; } R.push([o.x - tw(nmS) * fs / 2 - 2, o.b, o.x + tw(nmS) * fs / 2 + 2, o.b + 1.6 * k + ht]); put(o, "out", o.x, o.b + 1.6 * k + ht / 2, fs, n.id === "apollo" ? "Apollo" : n.name, v2, st, 0); return; }
    if (n.group in BOX && lv === 0 && !hot && st !== "in") { show(o.el, false); return; }
    out.push([o, hot ? (st === "next" ? 6 : 9) + (hv || 0) / 1000 : (PR[n.id] || 1) + (o.v || 0) / 1e4, n.name, val, must]);
  });
  /* the contract outline carries its own figure, above the circle */
  ND.forEach(o => { const gv = busy && hl.ghost && hl.ghost[o.n.id], on = !!gv && !!hl.group; show(o.gl, on); if (on) { const y = o.b - 2 * Math.max(o.R, o.hr); at(o.gl, o.x, y - 4); if (o._g !== gv) { o._g = gv; o.gl.firstChild.replaceChildren(h("b", {}, money(gv)), "contract"); } R.push([o.x - 27, y - 32, o.x + 27, y - 2]); } });
  const C = ND.filter(o => o.on && !o.n.funds && o.R > 4).map(o => [o.x, o.b - o.R, o.R, o.st === "off"]), M = PL.moon, mr = U(DATA.moon) * k, mo = { el: moonL, x: X(M.x), b: Y(M.b), R: mr, moon: 1 }; C.push([mo.x, mo.b - mr, mr]);
  /* the yardstick keeps its own place, to the right of its circle */
  const mf = Math.min(lv ? 13 : wide ? 12 : 11, ((LY.turn ? 58 : 48) * k - 4) / tw("landings")), mok = !busy && (mr > 46 || mf >= 8.8); show(moonC, busy || mok);
  if (!mok || mo.x + mr < 0 || mo.x - mr > W) show(moonL, false); else if (mr > 46) put(mo, "in", mo.x, mo.b - mr, Math.min(26, mr * .24), "Moon landings", "$309bn", "", mr * 1.6);
  else { const fs = mf; put(mo, "out side", mo.x + mr + 4, mo.b - mr, fs, "Moon landings", "$309bn", "", tw("landings") * fs + 6); R.push([mo.x + mr, mo.b - mr - fs * 1.9, mo.x + mr + tw("landings") * fs + 8, mo.b - mr + fs * 1.9]); }
  const grp = gb;
  out.sort((a, b) => b[1] - a[1]).forEach(([o, p, nm, val0, must]) => {
    const fs = grp && !wide ? 11 : lv ? 13 : wide ? 12 : !busy ? Math.max(9.2, Math.min(11, 14.3 * k)) : 11, bnd = !busy && !lv && LY.bands.find(b => b[0] === o.n.tier), cx = o.x, r = Math.max(o.R, o.hr || 0), cy = o.b - r, g = o.st === "hit" ? 5 : 3, fy = o.n.funds ? o.b + 3 * k : 0, hot = o.st === "hit" || o.st === "sel" || o.st === "next", bp = !grp && !fy && !lv && o.n.group in BOX && LY.pos[o.n.group], bz = bp && boxNow(o.n.group), bx = bp && [X(bp[0] - bz.w / 2), Y(bp[1] - bz.h / 2), X(bp[0] + bz.w / 2), Y(bp[1] + bz.h / 2)]; let low = null;
    for (const val of val0 && !hot ? [val0, ""] : [val0]) {
      const vl = val.split("\n"), w = Math.max(tw(nm), ...vl.map(v => tw(v) * .93)) * fs + 5, ht = (val ? 1 + vl.length : 1) * fs * 1.14 + 3;
      const cand = fy ? [[cx - w / 2, fy]] : o.n.group === "power" && !busy ? [[cx + r + g, cy - ht / 2]] : o.n.id === "cerebras" && !busy ? [[cx + r + g, cy - ht / 2], [cx - r - g - w, cy - ht / 2]] : grp === "china" ? [[cx - r - g - w, cy - ht / 2]] : grp ? [[cx - w / 2, o.b + g]] : [[cx - w / 2, o.b + g], [cx + r + g, cy - ht / 2], [cx - r - g - w, cy - ht / 2], [cx - w / 2, cy - r - g - ht], [cx + r * .7 + g, o.b - r * .2], [cx - r * .7 - g - w, o.b - r * .2]];
      if (hot && !grp && !fy) for (const [dx, pen] of [[-.35, .3], [.35, .3], [-.6, .7], [.6, .7]]) cand.push([cx - w / 2 + dx * w, o.b + g, pen], [cx - w / 2 + dx * w, cy - r - g - ht, pen]);
      for (const [x, y, pen] of cand) { const b = [x, y, x + w, y + ht]; let bad = x < 2 || b[2] > W - 2 || y < 0 || b[3] > H - sheetPx() ? 9 : bnd && (b[1] < Y(bnd[1]) - 1 || b[3] > Y(bnd[2]) + 1) ? 3 : 0; R.forEach(q => { if (hits(b, q)) bad += q[4] == null ? 4 : q[4]; });
        C.forEach(c => { if (Math.abs(c[0] - cx) < .1 && Math.abs(c[1] + c[2] - o.b) < .1) return; const nx = Math.max(b[0], Math.min(c[0], b[2])), ny = Math.max(b[1], Math.min(c[1], b[3])); if (Math.hypot(c[0] - nx, c[1] - ny) < c[2] + 1) bad += c[3] ? .25 : 1; });
        if (bx && hits(b, bx) && !(b[0] >= bx[0] && b[1] >= bx[1] && b[2] <= bx[2] && b[3] <= bx[3])) bad += hot ? 0 : 1; /* a name stays inside its box or outside it, never across the edge */
        bad += pen || 0; if (!low || bad < low[0]) low = [bad, x, y, w, ht, val]; if (!bad) break; }
      if (low[0] === 0) break;
    }
    if ((low[0] >= (hot || o.st === "in" ? 1 : .01) && !must) || (low[0] >= 4 && o.st !== "sel")) { show(o.el, false); return; } /* never one name on top of another */
    const [, x, y, w, ht, val] = low; R.push([x, y, x + w, y + ht]); for (const q in TR) if (busy && hits(TR[q], [x, y, x + w, y + ht])) TR[q].hide = 1; put(o, "out" + (low[0] && !grp ? " pill" : ""), x + w / 2, y + ht / 2, fs, nm, val, o.st, 0);
  });
  boxes.forEach(o => { const v = TR[o.id].hide ? "hidden" : ""; if (o.vz !== v) { o.vz = v; o.l.style.visibility = v; } });
  ND.forEach(o => { if (!o.fd) return; const on = k >= 8.5; o.fd.forEach((e, i) => { const g = o.n.grid[i], x = X(PL[o.n.id].x + g[0]), y = Y(PL[o.n.id].b + g[1]), v = on && x > -40 && x < W + 40 && y > -20 && y < H; show(e, v); if (v) at(e, x, y + DOT * .82 * 7 + 1); }); });
}
function put(o, how, x, y, fs, nm, val, st, wrap) {
  const el = o.el; show(el, true); el.className = "nd " + how + (cam.k >= 5 && how === "in" ? " dotted" : "") + (st ? " s-" + st : "") + (o.n ? " " + o.n.layer : ""); at(el, x, y);
  const s = el.firstChild, key = f1(fs) + nm + val + f1(wrap); if (el._k === key) return; el._k = key; s.style.fontSize = f1(fs) + "px"; s.style.width = wrap ? f1(wrap) + "px" : ""; s.style.whiteSpace = wrap ? "normal" : "";
  s.firstChild.nodeType === 3 ? s.firstChild.nodeValue = nm : s.firstChild.textContent = nm; s.lastChild.textContent = val; s.lastChild.style.display = val ? "" : "none";
}
/* scale chip */
const scC = $("#scc"), scT = $("#sct"), sc = $("#sc"); let scV = "";
function scale(k) {
  show(sc, k > kFit * 1.35 && !(sel.mode !== "map" && !wide)); if (k >= 5) { if (scV !== "d") { scV = "d"; scT.textContent = "Each dot is $1bn"; } set(scC, { r: 4 }); return; }
  const v = [500, 200, 100, 50, 20, 10, 5, 2, 1].find(v => U(v) * k <= 20) || 1; set(scC, { r: U(v) * k }); if (scV !== v) { scV = v; scT.textContent = "This circle is " + money(v).replace(".0", ""); }
}

/* ---------- camera ---------- */
function layout() {
  wide = CARD || matchMedia("(min-width:900px),(min-width:640px) and (max-height:500px)").matches; W = stage.clientWidth; H = stage.clientHeight; const vh = H - (wide ? 0 : IDLE), a = W / vh;
  LY = a > 1.06 ? LAYS.wide : LAYS.phone; BOX = LY.box; PL0 = PL = place(LY); tId = ""; tG = tTo = 0; kFit = Math.min(W / LY.w, (vh - 4) / LY.h);
}
function clampCam(c) { c.k = Math.min(Math.max(14, kFit * 9), Math.max(kFit * .42, c.k)); const vw = LY.w * c.k, vh = LY.h * c.k, m = 90; c.x = Math.min(W - m, Math.max(m - vw, c.x)); c.y = Math.min(H - sheetPx() - m, Math.max(m - vh, c.y)); return c; }
function fly(to, now) {
  cancelAnimationFrame(anim); clampCam(to); if (now || reduce) { cam = to; draw(); return; }
  const a = { ...cam }, t0 = performance.now(), D = 520;
  const z = t => { const u = Math.max(0, Math.min(1, (t - t0) / D)), e = 1 - Math.pow(1 - u, 3), k = a.k * Math.pow(to.k / a.k, e), q = to.k === a.k ? e : (k - a.k) / (to.k - a.k); cam = { k, x: a.x + (to.x - a.x) * q, y: a.y + (to.y - a.y) * q }; draw(); if (u < 1) anim = requestAnimationFrame(z); };
  anim = requestAnimationFrame(z);
}
function fitBox(x0, y0, x1, y1, top, now, p) { const vh = H - sheetPx(), side = CARD ? 0 : wide ? 70 : sheet.classList.contains("idle") ? 0 : 48, k = Math.min((W - side - p * 2) / Math.max(1, x1 - x0), (vh - p * 2) / Math.max(1, y1 - y0), top); fly({ k, x: (W - side) / 2 - (x0 + x1) / 2 * k, y: vh / 2 - (y0 + y1) / 2 * k }, now); }
const fitAll = now => fitBox(0, 0, LY.w, LY.h, 99, now, 2);
function fitIds(ids, top, p) { let b = [1e9, 1e9, -1e9, -1e9]; const PT = target(); ids.forEach(i => { const q = PT[i], n = byId[i], hw = n.funds ? n.gw / 2 : Math.max(n.r, 5), hh = n.funds ? n.gh : Math.max(n.r * 2, 10); b = [Math.min(b[0], q.x - hw), Math.min(b[1], q.b - hh), Math.max(b[2], q.x + hw), Math.max(b[3], q.b + 5)]; }); fitBox(b[0], b[1], b[2], b[3], top || 5, false, p == null ? 18 : p); }
const fitGroup = id => { const T = LY.tight[id], [x, y] = T ? T.at : LY.pos[id], B = T || BOX[id], e = id === "china" ? 24 : 0; fitBox(x - B.w / 2 - e, y - B.h / 2 - 3, x + B.w / 2, y + B.h / 2 + 9, 9, false, 6); };
function zoomAt(f, cx, cy) { cancelAnimationFrame(anim); const k0 = cam.k, c = { ...cam, k: k0 * f }; clampCam(c); const g = c.k / k0; cam = clampCam({ k: c.k, x: cx - (cx - cam.x) * g, y: cy - (cy - cam.y) * g }); ask(); }

/* ---------- gestures: drag, pinch, wheel, double tap ---------- */
const pts = new Map(); let moved = false, last = null, tapT = 0, tapP = null, downEl = null;
const loc = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
stage.addEventListener("pointerdown", e => { if (e.button) return; stopPlay(true); pts.set(e.pointerId, loc(e)); if (pts.size === 1) { moved = false; downEl = e.target; } else moved = true; last = null; cancelAnimationFrame(anim); });
addEventListener("pointermove", e => {
  if (!pts.has(e.pointerId)) return; const p = loc(e), o = pts.get(e.pointerId);
  if (pts.size === 1) { if (!moved && Math.hypot(p[0] - o[0], p[1] - o[1]) < 7) return; if (!moved) { moved = true; stage.classList.add("drag"); pts.set(e.pointerId, p); return; }
    cam = clampCam({ k: cam.k, x: cam.x + p[0] - o[0], y: cam.y + p[1] - o[1] }); pts.set(e.pointerId, p); ask(); }
  else { pts.set(e.pointerId, p); const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (last) { cam.x += m[0] - last.m[0]; cam.y += m[1] - last.m[1]; zoomAt(d / last.d, m[0], m[1]); } last = { d, m }; }
});
/* What did the finger mean? A company, then a group title, then a line, then a group box, then a near miss. */
function pick(p, gt) {
  const near = ND.filter(o => o.on).map(o => { if (o.n.funds) { const c = loc3(o.n.id), hh = o.n.gh * cam.k / 2; return { id: o.n.id, d: Math.max(Math.abs(p[0] - c[0]) - c[2], Math.abs(p[1] - c[1]) - hh, 0) + .5 }; } return { id: o.n.id, d: Math.hypot(p[0] - o.x, p[1] - (o.b - o.R)) - o.R }; }).sort((a, b) => a.d - b.d)[0];
  let best = { d: 1e9 }; LK.forEach(o => { if (!o.q) return; const { p0, c, p1, w } = o.q; for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t, x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1], d = Math.max(0, Math.hypot(p[0] - x, p[1] - y) - w / 2); if (d < best.d) best = { d, n: o.ls.slice().sort((a, b) => (b.v || 0) - (a.v || 0))[0].n }; } });
  /* a lit line can run behind a faded circle: a tap on the line means the line */
  if (near.d <= 1 && !(nd[near.id].st === "off" && best.d <= 6)) return cam.k < 2 && byId[near.id].group in BOX && !BOX[byId[near.id].group].names && nd[near.id].R < 13 && !hl ? { mode: "group", id: byId[near.id].group } : { mode: "company", id: near.id };
  if (gt) return gt.dataset.level ? { mode: "level", id: gt.dataset.level } : { mode: "group", id: gt.dataset.group };
  if (best.d <= 7) return { mode: "link", n: best.n };
  const bx = boxes.find(o => { const [x, y] = LY.pos[o.id], B = BOX[o.id], k = cam.k; return Math.abs(p[0] - x * k - cam.x) <= B.w * k / 2 && Math.abs(p[1] - y * k - cam.y) <= B.h * k / 2; });
  if (bx && cam.k < 2.2) return { mode: "group", id: bx.id };
  if (best.d <= 13 && best.d < near.d) return { mode: "link", n: best.n };
  if (near.d <= 14) return { mode: "company", id: near.id };
  const mp = PL.moon, mr = U(DATA.moon) * cam.k; if (Math.hypot(p[0] - mp.x * cam.k - cam.x, p[1] - (mp.b * cam.k + cam.y - mr)) <= mr + 4) return { mode: "help" };
  return null;
}
function up(e) {
  if (!pts.has(e.pointerId)) return; const p = loc(e); pts.delete(e.pointerId); last = null; if (!pts.size) stage.classList.remove("drag");
  if (moved || pts.size || e.type === "pointercancel") return;
  const now = performance.now(), dbl = now - tapT < 320 && tapP && Math.hypot(p[0] - tapP[0], p[1] - tapP[1]) < 30; tapT = now; tapP = p;
  const gt = downEl && downEl.closest && downEl.closest("[data-group],[data-level]"), hit = pick(p, gt);
  if (hit) return go(hit);
  if (dbl) { const g = 2.1; fly({ k: cam.k * g, x: p[0] - (p[0] - cam.x) * g, y: p[1] - (p[1] - cam.y) * g }); tapT = 0; return; }
  if (hl) go({ mode: "map", stay: true });
}
addEventListener("pointerup", up); addEventListener("pointercancel", up);
/* A tap on the map can open the sheet under the finger. Swallow the click that would then land on the sheet. */
let downOn = null; addEventListener("pointerdown", e => { downOn = e.target; }, true);
addEventListener("click", e => { if (e.detail && downOn && stage.contains(downOn) && !stage.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
stage.addEventListener("wheel", e => { e.preventDefault(); stopPlay(true); const p = loc(e); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : e.deltaMode ? .05 : .0017)), p[0], p[1]); }, { passive: false });
stage.addEventListener("click", e => { if (e.detail === 0) { const t = e.target.closest("[data-node],[data-group],[data-level],[data-help]"); if (t) go(t.dataset.level ? { mode: "level", id: t.dataset.level } : t.dataset.node ? { mode: "company", id: t.dataset.node } : t.dataset.group ? { mode: "group", id: t.dataset.group } : { mode: "help" }); } });
stage.addEventListener("dragstart", e => e.preventDefault());
const step = g => { const x = W / 2, y = (H - sheetPx()) / 2; fly({ k: cam.k * g, x: x - (x - cam.x) * g, y: y - (y - cam.y) * g }); };
$("#zi").onclick = () => step(1.7); $("#zo").onclick = () => step(1 / 1.7); $("#zf").onclick = () => fitAll();

/* ---------- which lines show ---------- */
let kSel = "all"; const KINDS = ["equity", "compute", "credits", "backing", "rest"], kBar = $("#kinds"), inKind = k => k === kSel || (kSel === "equity" && k === "credits") || (kSel === "rest" && ["chips", "power", "cover"].includes(k));
const KSAY = { equity: "An investor puts in cash and gets a share of the company. The wider the line, the more money went in.", compute: "What the labs and big tech have signed up to pay for computers. Some of these are minimums and some are maximums.", credits: "In January 2025 the US regulator found that partnerships like these made the lab spend a large part of the money on the investor's own cloud. It published no split, so we show none.", backing: "Someone lends the money, or promises to pay if the customer cannot.", rest: "Who makes the chips, who supplies the power, and where a public document names an insurer or a broker. Most of these have no published figure. We take no view on any insurer." };
kBar.append(...[["all", "All"], ...KINDS.map(k => [k, KIND[k].t])].map(([k, t]) => h("button", { type: "button", "data-kind": k, "aria-pressed": k === "all", on: () => setKind(k) }, k !== "all" && h("i", { cls: "sw sw-" + k }), t)));
function setKind(k) { kSel = k; kBar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.kind === k)); if (sel.mode !== "map") return go({ mode: "map" }); body.replaceChildren(...vMap().flat(9).filter(Boolean)); body.scrollTop = 0; sync(); ask(); }

/* ---------- time ---------- */
let playing = 0;
const totAt = t => { const i = Math.min(3, Math.floor(t)), f = t - i; return DATA.totals[i] + (DATA.totals[i + 1] - DATA.totals[i]) * f; };
function sync() {
  const s = Math.abs(T - Math.round(T)) < .02 ? Math.round(T) : -1; document.querySelectorAll(".tm [data-t]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.t === s || (s < 0 && +b.dataset.t === Math.ceil(T))));
  document.querySelectorAll(".tm .pb").forEach(b => { b.firstChild.textContent = playing ? "\u275A\u275A" : "\u25B6"; b.setAttribute("aria-label", playing ? "Pause" : "Play from 2022 to now"); });
  document.querySelectorAll(".tot b").forEach(b => b.textContent = money(totAt(T)));
  const now = T > 3.98; document.querySelectorAll(".tot").forEach(e => { e.classList.toggle("then", !now); e.querySelector("strong").textContent = DATA.stepShort[Math.min(3, Math.ceil(T - .02))]; });
}
function setT(t) { T = t; sync(); ask(); }
function stopPlay(end) { if (!playing) return; cancelAnimationFrame(playing); playing = 0; if (end) setT(4); else sync(); }
function play() {
  if (playing) return stopPlay(false); if (reduce) return setT(T >= 3.98 ? 0 : Math.min(4, Math.ceil(T + .02)));
  const from = T >= 3.98 ? 0 : T, t0 = performance.now(), MV = 950, HO = 330; if (from === 0) setT(0);
  const run = t => { const e = Math.max(0, t - t0 - 420) + from * (MV + HO), i = Math.floor(e / (MV + HO)), f = Math.min(1, (e - i * (MV + HO)) / MV), v = i >= 4 ? 4 : i + f * f * (3 - 2 * f); T = v; sync(); draw(); if (v < 4) playing = requestAnimationFrame(run); else { playing = 0; sync(); } };
  playing = requestAnimationFrame(run); sync();
}
const timeBar = () => h("div", { cls: "tm", role: "group", "aria-label": "Point in time" }, h("button", { cls: "pb", on: play, "aria-label": "Play from 2022 to now" }, h("span", {}, "\u25B6")), h("div", { cls: "sg" }, DATA.stepShort.map((s, i) => h("button", { "data-t": i, "aria-pressed": i === 4, on: () => { stopPlay(false); setT(i); } }, s))));
const totBlock = () => h("button", { cls: "tot", on: () => go({ mode: "worth" }) }, h("b", {}, money(totAt(T))), h("strong", {}, ""), h("span", {}, `${DATA.group18.length} listed companies. ${money(DATA.totals[0])} at the end of 2022. `, h("u", {}, "See each path")));

/* ---------- cards ---------- */
const share = () => PATHS && h("button", { cls: "x", on: e => shareNow(e.currentTarget, "Share") }, "Share");
const acts = (t, on, id) => h("div", { cls: "acts" }, share(), h("button", { cls: "x", id, on }, t));
const head = (title, back) => h("div", { cls: "hd" }, h("h2", {}, title), acts(back ? "Back" : "Close", () => go(back || { mode: "map" })));
const interp = kids => h("div", { cls: "interp" }, h("div", { cls: "tag" }, "Our reading, not a sourced fact"), kids);
const helpHinder = o => o.helps && h("div", { cls: "hh" }, h("div", {}, h("b", {}, "Helps the race to AGI"), o.helps), o.hinders && h("div", {}, h("b", {}, "Holds it back"), o.hinders));
const key = (a, t) => h("span", {}, (() => { const s = S("svg", { width: 22, height: 22, "aria-hidden": "true" }); a.forEach(c => s.append(S("circle", c))); return s; })(), t);
const legend = () => h("div", { cls: "lg" }, key([{ cx: 11, cy: 11, r: 10, fill: "#12324A" }, { cx: 11, cy: 16, r: 5, fill: "#6F93AD" }], "A company. The pale circle inside is its worth at the end of 2022"), key([{ cx: 11, cy: 11, r: 10, fill: "#7DADCD" }, { cx: 11, cy: 15.5, r: 5.5, fill: CORAL }], "Money it has riding on the company you picked"), key([{ cx: 11, cy: 11, r: 8, fill: "none", stroke: CORAL, "stroke-width": 2.2 }], "Depends on it, but no sum is published"), key([{ cx: 11, cy: 11, r: 5, fill: "#fff", stroke: "#12324A", "stroke-width": 1.3, "stroke-dasharray": "2.5 2" }], "No published value, so not to scale"));
const lineKey = () => h("div", { cls: "lg" }, KINDS.map(k => h("span", {}, h("i", { cls: "sw sw-" + k }), `${KIND[k].t}: ${KIND[k].s}`)));
const groupChips = () => h("div", { cls: "chips" }, ["labs", "neoclouds", "chips", "power", "lenders", "funds", "insurers", "china"].map(g => h("button", { on: () => go({ mode: "group", id: g }) }, DATA.groups[g][0])));
function vMap() {
  const K = kSel !== "all" && KIND[kSel], tip = K ? `${K.t}: ${K.s}.` : "Pinch to zoom. Tap a company to see who depends on it.";
  if (!wide) return [totBlock(), timeBar(), h("p", { cls: "tip" }, tip, " ", h("button", { cls: "ln", on: () => go({ mode: "help" }) }, "How to read this"))];
  if (K) return [h("div", { cls: "hd" }, h("h2", {}, K.t), acts("All lines", () => setKind("all"))), h("p", { cls: "sum" }, KSAY[kSel], kSel === "credits" && [" ", h("span", { cls: "src" }, srcEl("FTC25", "section 4.3, pages 19 and 20"), ".")]), DATA.links.filter(l => inKind(kindOf(l))).sort((a, b) => (b.v || 0) - (a.v || 0)).map(l => h("button", { cls: "row", on: () => go({ mode: "link", n: l.n }) }, h("div", { cls: "a" }, h("span", {}, `${name(l.from)} ${verb(l)} ${name(l.to)}`)), h("div", { cls: "c" }, cap(l.amt) + ". " + l.kind + ".")))];
  return [totBlock(), timeBar(), h("p", { cls: "sum" }, "Each circle is a company, drawn to one scale. Each line is a deal. Pick a company to see who depends on it."), h("p", {}, h("button", { cls: "ln", on: () => go({ mode: "help" }) }, "How to read this")), h("h3", {}, "Look closer"), groupChips(), h("h3", {}, "The story so far"), storyRows()];
}
const storyRows = () => DATA.stories.map(s => h("a", { cls: "row", href: urlOf("story-" + s.id), "data-go": "story-" + s.id }, h("div", { cls: "a" }, h("span", {}, s.title))));
function vHelp() {
  return [head("How to read this map"), h("p", { cls: "sum" }, "The bigger the circle, the more a company is worth. The whole map uses one scale. The dashed circle is what the Moon landings cost in all: $309bn in 2025 dollars."), legend(),
    h("h3", {}, "Five levels"), h("p", {}, "Each level stands on the one below it. Tap a level, a group, a company or a line to go further in."), h("div", { cls: "chips" }, DATA.tiers.map(t => h("button", { on: () => go({ mode: "level", id: t[0] }) }, t[1]))), h("h3", {}, "Groups"), groupChips(),
    h("h3", {}, "Lines"), h("p", {}, "A wider line is a bigger deal. A dashed line is announced or has conditions. A dotted line has no published figure. The largest show first, and the rest appear as you zoom in."), lineKey(),
    h("p", { cls: "src" }, `Worth is market value on ${VDATE}` + " for listed companies, and the last completed funding round for private ones. The dashed circle around OpenAI is the price of a round it is still raising. The play button uses year-end figures and eases between them. Moon landings: ", srcEl("MOON"), ".")];
}
const pct = q => q >= 1.95 ? q.toFixed(1) + " times" : q >= .995 ? "about the same as" : q >= .1 ? Math.round(q * 100) + "% of" : q >= .01 ? (q * 100).toFixed(1).replace(".0", "") + "% of" : "under 1% of";
/* how big is the hit next to the company that takes it */
function meter(v, n) { if (!v || !n.v) return null; const q = v / n.v; return h("div", { cls: "mt" }, h("div", { cls: "tr" }, h("i", { css: `width:${Math.max(1.5, Math.min(100, q * 100)).toFixed(1)}%` })), h("span", {}, `${cap(pct(q))} what ${n.name} is worth`)); }
function traj(n) {
  if (!n.worth) return h("p", { cls: "src" }, n.noworth || "No published value.");
  const w = n.worth, pts = w.steps ? w.steps.map(s => [s[0], s[1]]) : w.w.map((v, i) => [i === 4 ? "Now" : DATA.stepShort[i], v]).filter(p => p[1] != null), mx = Math.max(...pts.map(p => p[1])), lead = [];
  if (w.w[0]) { const q = n.v / w.w[0]; lead.push(q >= 1.95 ? `${q.toFixed(1)} times what it was worth at the end of 2022.` : q >= 1 ? `Up ${Math.round((q - 1) * 100)}% since the end of 2022.` : `Down ${Math.round((1 - q) * 100)}% since the end of 2022.`); }
  if (w.w[3] && !w.steps) { const d = n.v / w.w[3] - 1; lead.push(d >= 0 ? `Up ${Math.round(d * 100)}% since the end of 2025.` : `Down ${Math.round(-d * 100)}% since the end of 2025.`); }
  if (w.steps && pts.length > 1) lead.push(`${(pts[pts.length - 1][1] / pts[0][1]).toFixed(1)} times its value in ${pts[0][0]}.`);
  const srcs = w.steps ? w.steps.map(s => [s[3], s[4], s[2], s[0]]) : [[w.src, w.loc]];
  return h("div", {}, w.next && h("p", { css: "margin-bottom:10px" }, w.next.t, h("br"), h("span", { cls: "src" }, "Source: ", srcEl(w.next.src, w.next.loc), ".")), lead.length > 0 && h("p", { css: "margin-bottom:5px" }, lead.join(" ")), pts.length > 1 && h("div", { cls: "bars3", role: "img", "aria-label": pts.map(p => p[0] + ": " + money(p[1])).join(", ") }, pts.map((p, i) => h("div", { cls: i === pts.length - 1 ? "now" : "" }, h("span", {}, money(p[1])), h("i", { css: `height:${Math.max(2, p[1] / mx * 58).toFixed(1)}px` }), h("em", {}, p[0])))),
    h("p", { cls: "src" }, w.note && w.note + " ", w.steps ? h("details", {}, h("summary", {}, "Sources for each value"), srcs.map(s => h("div", {}, s[3] + ": " + s[2] + ". ", srcEl(s[0], s[1])))) : h("span", {}, "Source: ", srcEl(w.src, w.loc), ".")));
}
/* every company's path: five columns, each company on its own scale, so the shape can be read even for small ones */
let byGrowth = false; const GR = n => n.worth.w[0] ? n.v / n.worth.w[0] : 0;
const spark = n => { const m = Math.max(...n.worth.w.filter(v => v != null)), s = S("svg", { viewBox: "0 0 60 26", width: 60, height: 26, "aria-hidden": "true" }); n.worth.w.forEach((v, i) => { if (v != null) { const q = Math.max(1.5, v / m * 25); s.append(S("rect", { x: i * 12.4, y: 26 - q, width: 10, height: q, rx: 1.5, fill: i === 4 ? "#12324A" : "#B4D1E5" })); } }); return s; };
function vWorth() {
  const N = DATA.nodes.filter(n => n.worth).sort((a, b) => byGrowth ? GR(b) - GR(a) || b.v - a.v : b.v - a.v);
  return [head("What each company is worth"), h("p", { cls: "src" }, `Columns run from the end of 2022 to ${VDATE}.` + " Each company has its own scale, so compare shapes, not heights."),
    h("div", { cls: "flt" }, [["Biggest first", false], ["Fastest first", true]].map(([t, v]) => h("button", { "aria-pressed": byGrowth === v, on: () => { byGrowth = v; go({ mode: "worth" }, true); } }, t))),
    N.map(n => h("button", { cls: "wr", on: () => go({ mode: "company", id: n.id, back: { mode: "worth" } }) }, h("span", { cls: "n" }, n.name), spark(n), h("span", { cls: "v" }, money(n.v)), h("span", { cls: "g" }, GR(n) ? (GR(n) >= 1.95 ? GR(n).toFixed(1) + "x" : (GR(n) >= 1 ? "+" : "\u2212") + Math.abs(Math.round((GR(n) - 1) * 100)) + "%") : "new"))),
    h("p", { cls: "src", css: "margin-top:10px" }, "The last column is the change since the end of 2022. \"New\" means no figure for then was opened. Private companies use their last announced round. Every source is under Sources.")];
}
const sizeRow = s => h("div", { cls: "row", role: "group" }, h("div", { css: "font-weight:650" }, s.t + "."), h("div", { cls: "src" }, s.when.replace(/\.$/, "") + "." + (s.flag ? " " + s.flag : "")), h("div", { cls: "src" }, "Source: ", srcEl(s.src, s.loc), s.src2 && h("span", {}, "; ", srcEl(s.src2, s.loc2)), s.src3 && h("span", {}, "; ", srcEl(s.src3, s.loc3)), "."));
function vCompany(id) {
  const n = byId[id], c = cascade(id), d = Object.keys(c.direct), x = Object.keys(c.next), me = { mode: "company", id };
  const rat = i => { const o = c.direct[i].find(o => o.v); return o ? (byId[i].v ? o.v / byId[i].v : 5) : -1; }; d.sort((a, b) => rat(b) - rat(a));
  const top = n.funds ? h("p", { cls: "sum" }, n.role) : h("div", {}, h("div", { cls: "wv" }, h("b", {}, n.v ? money(n.v) : "Value not published"), n.v && h("span", {}, n.worth.next ? "last completed round. " + n.worth.next.label + " in the round now open" : n.worth.kind === "round" ? "last funding round" : id === "beazley" ? "last market value" : "market value")), h("p", { cls: "sum" }, n.role));
  const hitBlock = d.length ? [h("h3", {}, `If ${n.funds ? "they" : n.name} failed, ${d.length === 1 ? "one other" : d.length + " others"} would feel it directly`), n.note && h("p", { cls: "src" }, n.note),
    d.map(i => h("div", { cls: "row", role: "group" }, h("button", { cls: "a", css: "width:100%", on: () => go({ mode: "company", id: i, back: me }) }, h("span", {}, h("i", { cls: "dot d" }), name(i)), h("span", {}, c.direct[i][0].v ? money(c.direct[i][0].v) : "")),
      c.direct[i].map(o => h("button", { cls: "sub", on: () => go({ mode: "link", n: o.l.n, back: me }) }, h("div", { cls: "b" }, o.t), h("div", { cls: "c" }, cap(o.l.amt) + ". " + (o.l.stake && o.v ? o.l.stake.t : o.l.kind + ".")), meter(o.v, byId[i]))))),
    x.length > 0 && h("button", { cls: "cta", "aria-expanded": showNext, on: () => { showNext = !showNext; go(sel, true); } }, showNext ? "Hide who is next in line" : `Show ${x.length} more next in line`),
    x.length > 0 && showNext && x.map(i => h("button", { cls: "row", on: () => go({ mode: "company", id: i, back: me }) }, h("div", { cls: "a" }, h("span", {}, h("i", { cls: "dot n" }), name(i))), h("div", { cls: "c", css: "padding-left:18px" }, "Linked through " + list(c.next[i].map(name))))),
    h("p", { cls: "src", css: "margin-top:10px" }, "The bars compare a contract or stake with what the company is worth. Contracts are paid over years, so this shows scale, not a loss. Next in line means linked to a company that was hit. Nothing here predicts that any company will fail.")] : [h("p", { cls: "src" }, DATA.links.some(l => l.from === id || l.to === id) ? "Nothing on this map would feel it directly if it failed." : "No sourced contract, stake or guarantee with another company here was found.")];
  const ins = n.group === "insurers" && [h("h3", {}, "Where it is named"), DATA.links.filter(l => l.from === id).map(l => h("button", { cls: "row", on: () => go({ mode: "link", n: l.n, back: me }) }, h("div", { cls: "b" }, l.fact), h("div", { cls: "c" }, STATUS[l.status] + ", " + l.period.replace(/^A/, "a") + "."))), h("p", { cls: "src", css: "margin-top:10px" }, "No failure is drawn for insurers or brokers, and no view is given on any of them.")];
  const other = ins ? [] : DATA.links.filter(l => (l.from === id || l.to === id) && !d.some(i => c.direct[i].some(o => o.l.n === l.n)));
  return [head(n.name, sel.back), top, ins || hitBlock, n.funds && h("div", {}, h("h3", {}, "The funds"), h("p", {}, list(n.funds) + ".")), !n.funds && h("div", {}, h("h3", {}, "What it is worth"), traj(n)),
    (n.now || n.later) && h("div", {}, h("h3", {}, "Money moving"), n.now && sizeRow(n.now), n.later && sizeRow(n.later), n.now && n.later && h("p", { cls: "src" }, "These are two different measures. Do not add them together.")),
    other.length > 0 && h("div", {}, h("h3", {}, "Other links"), h("div", { cls: "chips" }, other.map(l => h("button", { on: () => go({ mode: "link", n: l.n, back: me }) }, `${name(l.from)} ${verb(l)} ${name(l.to)}`)))),
    n.goal && h("div", {}, h("h3", {}, "What it says about the goal"), h("p", {}, n.goal.t, h("br"), h("span", { cls: "src" }, "Source: ", srcEl(n.goal.src, n.goal.loc)))), n.helps && interp(helpHinder(n))];
}
function vGroup(id) {
  const g = DATA.groups[id], m = DATA.nodes.filter(n => n.group === id).sort((a, b) => (b.v || 0) - (a.v || 0)), me = { mode: "group", id };
  return [head(g[0], sel.back), h("p", { cls: "sum" }, g[1]), m.map(n => { const c = DATA.links.filter(l => l.to === n.id && l.type === "pays" && l.v).sort((a, b) => b.v - a.v)[0], pw = DATA.links.filter(l => l.to === n.id && l.gw && !l.v), fu = DATA.links.filter(l => l.from === n.id && (l.type === "funds" || l.type === "covers" || l.type === "owns" || l.type === "guarantees"));
    return h("button", { cls: "row", on: () => go({ mode: "company", id: n.id, back: me }) }, h("div", { cls: "a" }, h("span", {}, n.name), h("span", {}, n.v ? money(n.v) : n.funds ? "" : "not published")), h("div", { cls: "c" }, n.funds ? list(n.funds) + "." : n.role), c && (id === "neoclouds" || id === "power" || id === "clouds") && h("div", { cls: "c" }, `Largest contract here: ${name(c.from)}, ${c.amt}.`), c && (id === "neoclouds" || id === "power" || id === "clouds") && meter(c.v, n)); })];
}
const TIERT = { models: "The labs and big tech racing to build the best AI. They pay the four levels below.", cloud: "Companies that rent out data centres full of chips. Google, Microsoft and Amazon do this too, and are drawn above because they also build models.", chips: "The processors, the memory, and the factories and machines that make them.", power: "The plants and turbines behind the data centres. Contracts here run for decades.", money: "The funds, lenders and insurers behind all of it." };
function vLevel(id) {
  const i = DATA.tiers.findIndex(t => t[0] === id), t = DATA.tiers[i], me = { mode: "level", id }, G = [...new Set(DATA.nodes.filter(n => n.tier === id).map(n => n.group))];
  return [h("div", { cls: "hd" }, h("div", {}, h("div", { cls: "src" }, `Level ${i + 1} of ${DATA.tiers.length}`), h("h2", { css: "margin-bottom:5px" }, t[1])), acts("Close", () => go({ mode: "map" }))), h("p", { cls: "sum" }, TIERT[id]),
    G.map(g => [h("button", { cls: "gh", on: () => go({ mode: "group", id: g, back: me }) }, DATA.groups[g][0]), DATA.nodes.filter(n => n.group === g).sort((a, b) => (b.v || 0) - (a.v || 0)).map(n => h("button", { cls: "row", on: () => go({ mode: "company", id: n.id, back: me }) }, h("div", { cls: "a" }, h("span", {}, n.name), h("span", {}, n.v ? money(n.v) : n.funds ? "" : "not published"))))])];
}
function linkCard(l) {
  const big = l.type === "pays" && l.v && byId[l.to].v;
  return h("div", { cls: "link", id: "L" + l.n }, h("div", { css: "font-weight:650;margin-bottom:5px" }, `${name(l.from)} ${verb(l)} ${l.n === 11 ? "SB Energy (SoftBank)" : name(l.to)}`), h("div", { cls: "big" }, cap(l.amt)), h("div", { cls: "kind" }, l.kind), h("p", {}, l.fact), big && meter(l.v, byId[l.to]), l.stake && h("p", {}, l.stake.t),
    h("dl", {}, h("dt", {}, "When"), h("dd", {}, l.period), h("dt", {}, "Status"), h("dd", {}, STATUS[l.status] + "." + (l.statusNote ? " " + l.statusNote : "")), l.exitFull && h("dt", {}, "Exit"), l.exitFull && h("dd", {}, l.exitFull), l.type === "covers" ? [h("dt", {}, "Exposure"), h("dd", {}, l.ifFrom.t)] : [h("dt", {}, `If ${name(l.from)} fails`), h("dd", {}, l.ifFrom.t), h("dt", {}, `If ${name(l.to)} fails`), h("dd", {}, l.ifTo.t)], l.via && l.ifVia && h("dt", {}, `If ${name(l.via)} fails`), l.via && l.ifVia && h("dd", {}, l.ifVia.t)),
    h("p", { cls: "src" }, "Source: ", srcEl(l.src, l.loc), l.src2 && h("br"), l.src2 && srcEl(l.src2, l.loc2)));
}
function vLink(n) {
  const l = byN[n], k = pairKey(l), p = DATA.pairs[k], all = DATA.links.filter(o => pairKey(o) === k).sort((a, b) => (b.n === n) - (a.n === n));
  return [head(`${name(l.from)} and ${name(l.to)}`, sel.back), all.map(linkCard), p && interp([h("p", { css: "font-weight:650;margin-bottom:5px" }, p.title), h("p", {}, p.read), helpHinder(p)]), h("div", { cls: "chips" }, [l.from, l.to].map(i => h("button", { on: () => go({ mode: "company", id: i, back: { mode: "link", n } }) }, byId[i].funds || byId[i].group === "insurers" ? name(i) : `If ${name(i)} fails`)))];
}
function factEl(f, back) {
  const li = h("li", {}, f.t); if (f.src) li.append(h("div", { cls: "src" }, srcEl(f.src, f.loc), f.src2 && h("span", {}, "; ", srcEl(f.src2, f.loc2)), f.tail || ""));
  if (f.links) li.append(h("div", { cls: "chips" }, f.links.filter((n, i, a) => a.findIndex(m => pairKey(byN[m]) === pairKey(byN[n])) === i).map(n => h("button", { on: () => go({ mode: "link", n, back }) }, `${name(byN[n].from)} and ${name(byN[n].to)}`)))); return li;
}
const bar = (label, v, mx, val, note, cls) => h("div", { cls: "br" + (cls ? " " + cls : "") }, h("div", { cls: "bn" }, label, note && h("small", {}, note)), h("div", { cls: "bv" }, val), h("div", { cls: "bt" }, h("i", { css: `width:${Math.min(100, v / mx * 100).toFixed(2)}%` })));
const FIGS = {
  ratio: () => { const R = [["nscale", 29], ["nebius", 31], ["talen", 35], ["oracle", 9], ["coreweave", 21]].map(([i, n]) => [byId[i], byN[n], byN[n].v / byId[i].v]); return h("div", { cls: "bars" }, h("h3", {}, "Largest contract here, next to what the company is worth"), R.map(([n, l, q]) => bar(n.name, q, 3.06, q >= 1.95 ? q.toFixed(1) + " times" : Math.round(q * 100) + "%", `${l.amt} from ${name(l.from)}, worth ${money(n.v)}`)), h("p", { cls: "src" }, "Worked out for this map. Contracts run for years and worth is today's price, so this shows scale, not a loss.")); },
  total: () => h("div", { cls: "bars3", role: "img", "aria-label": DATA.totals.map((v, i) => DATA.steps[i] + ": " + money(v)).join(", ") }, DATA.totals.map((v, i) => h("div", { cls: i === 4 ? "now" : "" }, h("span", {}, money(v)), h("i", { css: `height:${(v / DATA.totals[4] * 74).toFixed(1)}px` }), h("em", {}, DATA.stepShort[i])))),
  power: () => { const P = DATA.power, m = P[P.length - 1][1]; return h("div", { cls: "bars" }, h("h3", {}, "Power, in gigawatts"), P.map(p => bar(p[0], p[1], m, (p[1] === 20 ? "over 20" : p[1]) + "GW", null, p[4] ? "yard" : "")), h("p", { cls: "src" }, "Plans and agreements, not power in use. Sources: ", P.map((p, i) => h("span", {}, i ? "; " : "", srcEl(p[2], p[3]))), ".")); },
  promises: () => { const N = DATA.nodes.filter(n => n.now && n.now.verb === "spent").sort((a, b) => b.now.v - a.now.v); return h("div", { cls: "bars" }, h("h3", {}, "Spent on building in 2026"), bar("Moon landings", 309, 309, "$309bn", "all years, 2025 dollars", "yard"), N.map(n => bar(n.name, n.now.v, 309, money(n.now.v), /^Six/.test(n.now.when) ? "six months" : n.id === "spacex" ? "AI segment, nine months" : "nine months")), h("p", { cls: "src" }, "The line for each company's property and equipment, not AI alone. Microsoft's June quarter is an analyst figure quoted in the press. Sources are on each company's card.")); },
};
function vStories() { return [head("Stories"), h("p", { cls: "src" }, "Each one lights up part of the map."), storyRows()]; }
function vStory(i) {
  const s = DATA.stories[i], mx = s.matrix && h("table", { cls: "mx" }, h("thead", {}, h("tr", {}, h("th", {}), h("th", { scope: "col" }, "Rival slows"), h("th", { scope: "col" }, "Rival races"))), h("tbody", {}, h("tr", {}, h("th", { scope: "row" }, "You slow"), h("td", {}, "More time for safety work. Compute bills still fall due."), h("td", {}, "You fall behind. The rival sets the terms.")), h("tr", {}, h("th", { scope: "row" }, "You race"), h("td", {}, "You pull ahead. The rival regrets slowing."), h("td", { cls: "now" }, "Fastest route. Least time for safety checks."))));
  return [h("div", { cls: "hd" }, h("div", {}, h("div", { cls: "src" }, `Story ${i + 1} of ${DATA.stories.length}`), h("h2", { css: "margin-bottom:10px" }, s.title)), acts("All", () => go({ mode: "stories" }))), s.fig && s.id !== "power" && FIGS[s.fig](), s.facts.length > 0 && h("ul", { cls: "f" }, s.facts.map(f => factEl(f, { mode: "story", i }))), s.fig && s.id === "power" && FIGS[s.fig](), interp([h("p", {}, s.read), mx, mx && h("p", { cls: "src" }, "A simple two-lab model. The outlined box is where both end up if neither trusts the other to slow."), helpHinder(s)])];
}

/* ---------- navigation ---------- */
function setSheet(px, idle) { sheetH = px; sheet.classList.toggle("idle", !!idle); document.documentElement.style.setProperty("--sheet", (idle ? IDLE : px) + "px"); document.body.classList.toggle("tall", !wide && !idle && px > innerHeight - headH() - 70); }
const gwT = g => g >= 1 ? g.toFixed(1).replace(".0", "") + "GW" : Math.round(g * 1000) + "MW";
const WORD = (rows, who) => { const l = rows[0].l; return l.type === "pays" ? (who === l.to ? (l.gw ? gwT(l.gw) : "customer") : "supply") : l.type === "covers" ? "cover" : l.type === "guarantees" ? "guarantee" : who === l.from ? "stake" : "funding"; };
/* the largest contract each supplier holds here, drawn as a dashed circle on the same scale */
const top1 = i => DATA.links.filter(l => l.type === "pays" && l.to === i && l.v && l.status !== "conditional").sort((a, b) => b.v - a.v)[0];
const ghosts = ids => { const g = {}; ids.forEach(i => { const l = ["neoclouds", "power", "clouds"].includes(byId[i].group) && byId[i].v && top1(i); if (l) g[i] = l.v; }); return g; };
function go(s, silent) {
  leftAt = view === "money" ? 0 : getY(); closeMenus(); if (!silent) document.documentElement.classList.remove("first");
  if (s.mode !== "map") stopPlay(true); if (s.mode !== "company" || s.id !== sel.id) showNext = false; if (s.mode !== "map" && T !== 4) setT(4);
  if (PAGES[s.mode]) { sel = s; hl = null; if (!TEXTPAGE[s.mode]) page.dataset.at = ""; closeCard(true); setView(s.mode); PAGES[s.mode](s, silent); return mark(s, silent); }
  closeCard(true); setView("money"); sel = s; const m = s.mode, full = innerHeight; hl = null; foot.style.display = m === "story" ? "flex" : "none";
  {
    let v, fit = () => fitAll(); const tall = () => full - headH() - 8, still = () => wide ? fitAll() : ask(); const mk = o => Object.assign({ sel: null, hit: {}, next: new Set(), focus: new Set(), on: new Set() }, o);
    if (m === "company" && byId[s.id].group === "insurers") { v = vCompany(s.id); const q = DATA.links.filter(l => l.from === s.id); hl = mk({ focus: new Set([s.id, ...q.map(l => l.to)]), on: new Set(q.map(l => l.n)), pair: 1 }); setSheet(Math.round(full * .42)); fit = () => fitIds([...hl.focus], 4.5); }
    else if (m === "company") { v = vCompany(s.id); const c = cascade(s.id), ids = [s.id, ...Object.keys(c.direct)]; hl = mk({ sel: s.id }); Object.keys(c.direct).forEach(i => { const q = c.direct[i]; hl.hit[i] = { v: q[0].v || 0, word: WORD(q, i) }; q.forEach(o => hl.on.add(o.l.n)); }); Object.keys(c.next).forEach(i => hl.next.add(i));
      hl.top = new Set(Object.keys(c.direct).filter(i => hl.hit[i].v).sort((a, b) => hl.hit[b].v / (byId[b].v || 1) - hl.hit[a].v / (byId[a].v || 1)).slice(0, 3));
      setSheet(Math.round(full * .38)); fit = () => ids.length === 1 ? fitIds(ids, 4) : showNext ? fitAll() : fitIds(ids, 4.5); }
    else if (m === "link") { v = vLink(s.n); const l = byN[s.n]; hl = mk({ focus: new Set([l.from, l.to].concat(l.via || [])), pair: 1 }); DATA.links.filter(o => pairKey(o) === pairKey(l)).forEach(o => hl.on.add(o.n)); setSheet(Math.round(full * .48)); fit = () => fitIds([...hl.focus], 5); }
    else if (m === "group") { v = vGroup(s.id); const ids = DATA.nodes.filter(n => n.group === s.id).map(n => n.id); hl = mk({ focus: new Set(ids), ghost: ghosts(ids), group: s.id }); setSheet(Math.round(full * .44)); fit = () => BOX[s.id] || LY.tight[s.id] ? fitGroup(s.id) : fitIds(ids, 3); }
    else if (m === "level") { v = vLevel(s.id); const ids = DATA.nodes.filter(n => n.tier === s.id).map(n => n.id), B = LY.bands.find(b => b[0] === s.id); hl = mk({ focus: new Set(ids), group: "level" }); setSheet(Math.round(full * .44)); fit = () => fitBox(4, B[1], LY.w - 4, B[2], 5, false, 6); }
    else if (m === "story") { const q = DATA.stories[s.i]; v = vStory(s.i); if (q.focus) hl = mk({ focus: new Set(q.focus), on: new Set(q.links), ghost: q.id === "bigger" ? ghosts(["nscale", "nebius", "talen", "oracle"]) : null }); setSheet(Math.round(full * (q.focus ? .46 : .42))); fit = () => q.focus ? fitIds(q.focus, 5) : fitAll(); $("#pv").disabled = s.i === 0; $("#nx").textContent = s.i === DATA.stories.length - 1 ? "Back to map" : "Next"; }
    else if (m === "stories") { v = vStories(); setSheet(tall()); fit = still; }
    else if (m === "help") { v = vHelp(); setSheet(tall()); fit = still; }
    else if (m === "worth") { v = vWorth(); setSheet(tall()); fit = still; }
    else { v = vMap(); setSheet(IDLE, true); if (s.stay) fit = () => ask(); }
    gatherTo(m === "group" ? s.id : ""); body.replaceChildren(...v.flat(9).filter(Boolean)); addTerms(body); if (!silent || m !== "company") body.scrollTop = 0; sync(); fit(); ask();
    if (m === "story" && DATA.stories[s.i].id === "value" && !silent && !reduce) setTimeout(() => { if (sel === s && !playing) play(); }, 700); /* this story is the animation */
  }
  mark(s, silent);
}
/* the address of the view on screen: a real path on metriqs.io, a name after the # in a preview */
const PATHS = document.documentElement.hasAttribute("data-paths");
const urlOf = x => PATHS ? pathOf(x) : "#" + x; HREF = urlOf;
const here = () => { const n = decodeURIComponent(location.hash.slice(1)); if (!PATHS) return n || "home"; const p = decodeURIComponent(location.pathname).split("/").filter(q => q && q !== "index.html").join("-"); return p || n || "home"; };
/* the page scrolls as a normal page does, so phones can tuck their toolbars away */
const docEl = document.scrollingElement || document.documentElement, getY = () => docEl.scrollTop, setY = v => docEl.scrollTo({ top: v, behavior: "instant" });
let atAddr = null, leftAt = 0;
function mark(s, silent) {
  const x = addrOf(s), TB = { home: "home", news: "news", explained: "news", words: "", frontier: "frontier", game: "game", goal: "goal", sources: "" }, tab = s.mode in TB ? TB[s.mode] : "money"; menuEl.querySelectorAll(".ml").forEach(a => a.dataset.go === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = titleOf(x); const was = atAddr; atAddr = x; if (silent) return; const v = s.mode === "home" ? s.view : undefined; /* a chair keeps the question that was open */
  try { if (was === x) { if (PATHS && v) history.replaceState({ ...history.state, v }, ""); return; } if (PATHS) { history.replaceState({ ...history.state, y: leftAt }, ""); history.pushState({ y: 0, v }, "", pathOf(x)); } else if (location.hash.slice(1) !== x) history.replaceState(null, "", "#" + x); } catch (e) {}
}
/* every link inside the site goes through here; new-tab clicks are left to the browser */
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[data-go]"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); go(parse(a.dataset.go)); });
$("#pv").onclick = () => sel.i > 0 && go({ mode: "story", i: sel.i - 1 });
$("#nx").onclick = () => sel.i < DATA.stories.length - 1 ? go({ mode: "story", i: sel.i + 1 }) : go({ mode: "map" });
addEventListener("keydown", e => { if (e.key === "Escape") { if (cardOpen) return closeCard(); if (!PAGES[sel.mode]) go(sel.back || { mode: "map" }); return; } if (sel.mode === "story" && e.key === "ArrowRight") $("#nx").click(); if (sel.mode === "story" && e.key === "ArrowLeft") $("#pv").click(); });
/* sheet handle: tap to toggle, drag to resize */
let gy = null, g0 = 0, gm = false; const grab = $("#grab");
grab.addEventListener("pointerdown", e => { gy = e.clientY; g0 = sheetH; gm = false; grab.setPointerCapture(e.pointerId); sheet.style.transition = "none"; });
grab.addEventListener("pointermove", e => { if (gy == null) return; const d = gy - e.clientY; if (Math.abs(d) > 5) gm = true; if (gm) setSheet(Math.min(innerHeight - headH() - 8, Math.max(120, g0 + d))); });
const gUp = () => { if (gy == null) return; gy = null; sheet.style.transition = ""; const top = innerHeight - headH() - 8; if (!gm) setSheet(sheetH > innerHeight * .6 ? Math.round(innerHeight * .4) : top); };
grab.addEventListener("pointerup", gUp); grab.addEventListener("pointercancel", gUp); grab.addEventListener("click", e => { if (e.detail === 0) { gy = 0; gm = false; gUp(); } });
addEventListener("hashchange", () => { const x = here(); if (PATHS || x === atAddr) return; go(parse(x), true); });
addEventListener("popstate", e => { const x = here(); if (!PATHS || x === atAddr) return; go(withView(x, e.state), true); if (view !== "money") setY(e.state && e.state.y || 0); });
function withView(x, st) { const s = parse(x); if (s.seat && !s.view && st && st.v && viewBy[st.v]) s.view = st.v; return s; }
if (PATHS && "scrollRestoration" in history) history.scrollRestoration = "manual";
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (document.body.dataset.view === "money") { layout(); fitAll(true); } go(sel, true); }, 120); });

/* The pictures: one for each story, plus the charts on the front page. Every one is drawn to the width it has, so its words stay at the page's own text sizes. */
const TXT = '"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif', HED = "Besley,Georgia,serif";
const LT = { ink: "#12324A", soft: "#456279", rule: "#C5DAE8", bg: "#E9F3FA", fill: "#fff", blue: "#1C6DB5", gold: "#B87400", clar: "#A80F3C", mid: "#7DADCD" };
const DK = { ink: "#FFFFFF", soft: "#B9D3E4", rule: "#3B5A72", bg: "#12324A", fill: "#1D4460", blue: "#6FB7EA", gold: "#F2B33D", clar: "#F2557F", mid: "#8DB9D6" };
const mcx = document.createElement("canvas").getContext("2d");
const tws = (t, s, w, f) => { mcx.font = `${w || 500} ${s}px ${f || TXT}`; return mcx.measureText(t).width; };
const wrapT = (t, max, s, w, f) => { const o = []; let l = ""; String(t).split(" ").forEach(q => { const n = l ? l + " " + q : q; if (l && tws(n, s, w, f) > max) { o.push(l); l = q; } else l = n; }); if (l) o.push(l); return o; };
/* words in a drawing. Returns the height used */
function Tx(g, x, y, t, o) {
  o = o || {}; const s = o.s || 16, L = o.max ? wrapT(t, o.max, s, o.w, o.f) : [String(t)], lh = o.lh || (s > 16 ? s * 1.25 : 20), e = S("text", { x: f1(x), y: f1(y), "font-size": s, "font-weight": o.w || 500, fill: o.c || LT.ink, "text-anchor": o.a || "start" });
  if (o.f) e.setAttribute("font-family", o.f); if (s >= 24) e.setAttribute("letter-spacing", "-.02em"); L.forEach((q, i) => { const n = S("tspan", { x: f1(x), dy: i ? lh : 0 }); n.textContent = q; e.append(n); }); g.append(e); return L.length * lh;
}
const R4 = (g, x, y, w, h0, o) => { const e = S("rect", Object.assign({ x: f1(x), y: f1(y), width: f1(Math.max(0, w)), height: f1(Math.max(0, h0)) }, o)); g.append(e); return e; };
const C3 = (g, x, y, r, o) => { const e = S("circle", Object.assign({ cx: f1(x), cy: f1(y), r: f1(r) }, o)); g.append(e); return e; };
const P2 = (g, d, o) => { const e = S("path", Object.assign({ d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, o)); g.append(e); return e; };
/* the three signs used everywhere: stop, go, and a plain step */
function sign(g, k, x, y, r, c) {
  const q = S("g", { class: "mk" }); g.append(q);
  if (k === "stop") { R4(q, x - r, y - r, r * 2, r * 2, { fill: c.clar }); [-1, 1].forEach(s => R4(q, x + s * r * .32 - r * .14, y - r * .45, r * .28, r * .9, { fill: "#fff" })); }
  else if (k === "launch") { C3(q, x, y, r * 1.06, { fill: c.ink }); q.append(S("path", { d: `M${f1(x - r * .32)} ${f1(y - r * .5)}L${f1(x + r * .56)} ${f1(y)}L${f1(x - r * .32)} ${f1(y + r * .5)}Z`, fill: c.bg })); }
  else C3(q, x, y, r * .5, { fill: c.blue, stroke: c.bg, "stroke-width": 3 });
  return q;
}
const dOf = (a, b) => Math.round((ms(b) - ms(a)) / 864e5), dayN = d => `${dWeek(d)} ${day(d)}`;

/* a small label */
const L4 = (g, x, y, t, c, a, w) => Tx(g, x, y, t, { s: 14, c, a, w: w || 700 });
const best1 = (R, f) => { let t = -1; return R.filter(r => r.d && f(r)).sort((p, q) => ms(p.d) - ms(q.d) || q.v - p.v).filter(r => r.v > t && ((t = r.v), 1)); };

/* Each drawing takes the width it has. "mini" is the size used on cards and menus: the same picture with fewer words. Under 240 pixels it has none. */
const FIG = {
  /* a week as lanes, one for each lab */
  lanes(w, n, c, o) {
    const L = n.lanes, N = dOf(L.from, L.to) + 1, g = S("g", {}), ev = [], at = e => dOf(L.from, e.d);
    if (o.mini) {
      const tiny = w < 240, r = tiny ? 8 : 14, m = tiny ? 12 : 36, x = d => m + (w - m * 2) * dOf(L.from, d) / (N - 1);
      L.rows.forEach((q, i) => {
        const y = o.h * (tiny ? .3 + i * .4 : .35 + i * .42); R4(g, 0, y - 2, w, 4, { fill: c.mid });
        if (q.pause) { const a = x(q.pause[0]) + r, b = x(q.pause[1]) - r; R4(g, a, y - 3, b - a, 6, { fill: o.bg || "#D9E8F3" }); P2(g, `M${f1(a + 6)} ${f1(y)}H${f1(b)}`, { stroke: c.clar, "stroke-width": tiny ? 3 : 4, "stroke-dasharray": ".1 9" }); }
        q.ev.forEach(e => { sign(g, e.k, x(e.d), y, r, c); if (!tiny && e.k !== "go") L4(g, x(e.d), y + 33, `${dWeek(e.d).slice(0, 3)} ${day(e.d)}`, c.soft, "middle", 500); });
        if (!tiny) L4(g, 16, y - 24, q.who, c.ink);
      });
      return { g, h: o.h };
    }
    if (w < 900) { /* phones and tablets: the lanes run down the page */
      const cw = w / 2, rh = 62, y = d => 74 + rh * dOf(L.from, d), words = [], marks = []; let end = 0;
      L.rows.forEach((r, i) => r.ev.forEach(e => { const q = S("g", { class: "lb" }), X = i * cw + 44, Y = y(e.d), hh = Tx(q, X, Y - 2, dayN(e.d), { s: 14, c: c.soft }) + Tx(q, X, Y + 18, e.t, { max: cw - 48, c: c.ink }); end = Math.max(end, Y + hh); words.push(q); ev.push({ g: q, at: at(e) }); }));
      L.rows.forEach((r, i) => {
        const x = i * cw + 16; Tx(g, i * cw, 22, r.who, { s: 24, w: 700, f: HED, c: c.ink }); P2(g, `M${x} 44V${f1(end + 4)}`, { stroke: c.mid, "stroke-width": 4, "stroke-linecap": "butt" });
        if (r.pause) { P2(g, `M${x} ${y(r.pause[0])}V${y(r.pause[1])}`, { stroke: c.bg, "stroke-width": 6 }); P2(g, `M${x} ${y(r.pause[0]) + 20}V${y(r.pause[1]) - 8}`, { stroke: c.clar, "stroke-width": 4, "stroke-dasharray": ".1 11" }); }
        r.ev.forEach(e => marks.push([e, x]));
      });
      marks.forEach(([e, x]) => ev.push({ g: sign(g, e.k, x, y(e.d), 15, c), at: at(e) })); words.forEach(q => g.append(q)); return { g, h: end + 4, ev, N };
    }
    const pl = Math.max(...L.rows.map(r => tws(r.who, 24, 700, HED))) + 14, cw = (w - pl) / N, x = d => pl + cw * dOf(L.from, d) + 22; let y = 20;
    L.rows.forEach(r => {
      Tx(g, 0, y + 8, r.who, { s: 24, w: 700, f: HED, c: c.ink }); P2(g, `M${f1(pl)} ${y}H${w}`, { stroke: c.mid, "stroke-width": 4, "stroke-linecap": "butt" });
      if (r.pause) { P2(g, `M${f1(x(r.pause[0]))} ${y}H${f1(x(r.pause[1]))}`, { stroke: c.bg, "stroke-width": 8, "stroke-linecap": "butt" }); P2(g, `M${f1(x(r.pause[0]) + 28)} ${y}H${f1(x(r.pause[1]) - 12)}`, { stroke: c.clar, "stroke-width": 4, "stroke-dasharray": ".1 12" }); }
      let hh = 0; r.ev.forEach((e, j) => { const nx = r.ev[j + 1], room = (nx ? x(nx.d) : w + 22) - x(e.d) - 24, q = S("g", { class: "lb" }); Tx(q, x(e.d) - 20, y + 50, dayN(e.d), { c: c.soft }); hh = Math.max(hh, 20 + Tx(q, x(e.d) - 20, y + 72, e.t, { max: Math.min(250, room), c: c.ink })); g.append(q); ev.push({ g: q, at: at(e) }, { g: sign(g, e.k, x(e.d), y, 19, c), at: at(e) }); }); y += 96 + hh;
    });
    return { g, h: y - 60, ev, N };
  },
  /* who is waiting for whom around one building site */
  chain(w, n, c, o) {
    const g = S("g", {}), cx = w / 2, hold = (x, a, b) => P2(g, `M${f1(x)} ${f1(a + 6)}V${f1(b - 4)}`, { stroke: c.clar, "stroke-width": 4, "stroke-dasharray": ".1 11" }), link1 = d => P2(g, d, { stroke: c.mid, "stroke-width": 3, "stroke-linecap": "butt" });
    if (o.mini) {
      const tiny = w < 240, m = tiny ? 8 : w < 300 ? 12 : 16, gp = tiny ? 6 : w < 300 ? 8 : 20, bw = (w - m * 2 - gp * 2) / 3, bh = tiny ? 18 : 46, y0 = o.h * .1, y1 = o.h * .9 - bh, tw = tiny ? bw : Math.max(bw, 124), box = (x, y, b1, t, on) => { R4(g, x, y, b1, bh, on ? { fill: c.ink } : { fill: c.fill, stroke: c.mid, "stroke-width": tiny ? 1.5 : 2 }); if (!tiny) L4(g, x + b1 / 2, y + bh / 2 + 5, t, on ? c.bg : c.ink, "middle"); };
      hold(cx, y0 + bh, y1); link1(`M${m + bw} ${f1(y1 + bh / 2)}H${f1(w - m - bw)}`); box(cx - tw / 2, y0, tw, "New investors"); box(m, y1, bw, "OpenAI"); box(cx - bw / 2, y1, bw, "SB Energy", 1); box(w - m - bw, y1, bw, "Nvidia"); sign(g, "stop", cx, (y0 + bh + y1) / 2, tiny ? 7 : 15, c); return { g, h: o.h };
    }
    const bh = 84, box = (x, y, b1, t, s, on) => { R4(g, x, y, b1, bh, on ? { fill: c.ink } : { fill: "none", stroke: c.mid, "stroke-width": 2 }); Tx(g, x + 15, y + 35, t, { s: 19, w: 700, f: HED, c: on ? c.bg : c.ink }); Tx(g, x + 15, y + 61, s, { c: on ? c.bg : c.soft }); };
    if (w < 900) {
      const b2 = (w - 20) / 2, y1 = 178, y2 = y1 + bh + 74; hold(cx, bh, y1); link1(`M${f1(b2 / 2)} ${y1 + bh}V${y2}`); link1(`M${f1(w - b2 / 2)} ${y1 + bh}V${y2}`); box(cx - 105, 1, 210, "New investors", "The listing, on hold"); box(0, y1, w, "SB Energy", "Builds and owns the Ohio site", 1);
      Tx(g, b2 / 2 + 12, y1 + bh + 34, "Rent,", { s: 14, c: c.soft }); Tx(g, b2 / 2 + 12, y1 + bh + 52, "in phases", { s: 14, c: c.soft }); Tx(g, w - b2 / 2 + 12, y1 + bh + 34, "Up to", { s: 14, c: c.soft }); Tx(g, w - b2 / 2 + 12, y1 + bh + 52, "$105bn", { s: 14, c: c.soft }); box(1, y2, b2 - 1, "OpenAI", "Plans to rent it"); box(w - b2, y2, b2 - 1, "Nvidia", "Backs the rent"); sign(g, "stop", cx, (bh + y1) / 2, 17, c); return { g, h: y2 + bh + 2 };
    }
    const bw = Math.min(300, w * .27), y1 = 176, mx = (cx - bw / 2 + bw) / 2; hold(cx, bh, y1); link1(`M${f1(bw)} ${y1 + bh / 2}H${f1(cx - bw / 2)}`); link1(`M${f1(w - bw)} ${y1 + bh / 2}H${f1(cx + bw / 2)}`);
    box(cx - bw / 2, 1, bw, "New investors", "The listing, now on hold"); box(cx - bw / 2, y1, bw, "SB Energy", "Builds and owns the Ohio site", 1); box(1, y1, bw, "OpenAI", "Plans to rent it"); box(w - bw - 1, y1, bw, "Nvidia", "Pays the rent if OpenAI cannot"); Tx(g, mx, y1 + bh / 2 - 12, "Rent, in phases", { a: "middle", c: c.soft }); Tx(g, w - mx, y1 + bh / 2 - 12, "Up to $105bn", { a: "middle", c: c.soft }); sign(g, "stop", cx, (bh + y1) / 2, 19, c); return { g, h: y1 + bh + 2 };
  },
  /* the best US model and the best Chinese one, over time */
  tracks(w, n, c, o) {
    const B = DATA.boards.overall, g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, h0 = mini ? o.h : small ? 340 : 380, m = mini ? { r: 0, t: tiny ? 10 : 30, b: tiny ? 6 : 12 } : { r: small ? 0 : 150, t: 50, b: 30 }, a = ms("2024-07-01"), z = ms(B.asOf), lo = 126, hi = 180, x = d => (Math.max(a, ms(d)) - a) / (z - a) * (w - m.r), y = v => h0 - m.b - (Math.max(lo, v) - lo) / (hi - lo) * (h0 - m.t - m.b);
    const cn = r => !!DATA.labs[r.lab].cn, U = best1(B.rows, r => !cn(r)), K = best1(B.rows, cn), { c: k, f } = cnGap, id = "tk" + (mini ? "m" : "") + w, cp = S("clipPath", { id }); R4(cp, 0, 0, w, h0 - m.b, {}); g.append(cp);
    if (!mini) { [2025, 2026].forEach(v => { const X = x(v + "-01-01"); R4(g, X, m.t, 1, h0 - m.t - m.b, { fill: c.rule }); Tx(g, X, h0 - 6, v, { s: 14, a: "middle", c: c.soft }); }); Tx(g, 0, 14, "The best score so far on Epoch's index", { c: c.soft }); }
    const line = (R, col) => { let d = "", p = null; R.forEach(r => { d += p ? `H${f1(x(r.d))}V${f1(y(r.v))}` : `M${f1(x(r.d))} ${f1(y(r.v))}`; p = r; }); P2(g, d + `H${f1(x(B.asOf))}`, { stroke: col, "stroke-width": tiny ? 3 : mini ? 4 : 5, "stroke-linejoin": "miter", "stroke-linecap": "butt", "clip-path": `url(#${id})` }); }; line(U, c.ink); line(K, c.blue);
    P2(g, `M${f1(x(f.d))} ${f1(y(k.v))}H${f1(x(k.d))}`, { stroke: c.clar, "stroke-width": 3, "stroke-dasharray": ".1 8" }); [f, k].forEach(r => C3(g, x(r.d), y(k.v), tiny ? 4 : mini ? 6 : 8, { fill: c.clar })); if (tiny) return { g, h: h0 };
    const late = `${cnGap.mo} months behind`, top = y(U[U.length - 1].v), s = mini ? 14 : 16; if (mini || small) { const R0 = w - (mini ? 16 : 0), Y0 = mini && w < 300 ? h0 - 60 : y(k.v) + (mini ? 30 : 36); Tx(g, R0, top - 12, "US labs", { s, w: 700, a: "end", c: c.ink }); Tx(g, R0, Y0, "Chinese labs", { s, w: 700, a: "end", c: c.blue }); Tx(g, R0, Y0 + 20, late, { s, w: 700, a: "end", c: c.clar }); }
    else { const X = w - m.r + 14; Tx(g, X, top + 6, "US labs", { w: 700, c: c.ink }); Tx(g, X, y(k.v) + 6, "Chinese labs", { w: 700, c: c.blue }); Tx(g, X, y(k.v) + 26, late, { w: 700, c: c.clar }); } return { g, h: h0 };
  },
  /* one square for every 20 megawatts */
  scale(w, n, c, o) {
    const g = S("g", {}), N = Math.round(4250 / 20), mini = o.mini, tiny = mini && w < 240, small = w < 640, fit = (W0, H0) => { let s = 3; while (Math.ceil(N / Math.floor(W0 / (s + 1))) * (s + 1) <= H0 && s < 60) s++; return s; }, grid = (x0, y0, W0, H0, gp) => { const col = Math.floor(W0 / fit(W0, H0)), s = W0 / col; for (let i = 0; i < N; i++) R4(g, x0 + (i % col) * s, y0 + Math.floor(i / col) * s, s - gp, s - gp, { fill: c.blue }); return { s, rows: Math.ceil(N / col) }; };
    if (tiny) { const q = grid(18, 6, w - 24, o.h - 12, 1); R4(g, 6, 6, q.s - 1, q.s - 1, { fill: c.clar }); return { g, h: o.h }; }
    if (mini) { const one = "Just part of OpenAI's Ohio site: about 4,250MW", nar = tws(one, 14, 700) > w - 32, q = grid(16, 50, w - 30, o.h - (nar ? 108 : 88), 2), Y = 50 + q.rows * q.s + 18; R4(g, 16, 18, q.s - 2, q.s - 2, { fill: c.clar }); L4(g, 16 + q.s + 6, 18 + q.s / 2 + 4, "New York's limit: 20MW", c.ink); L4(g, 16, Y, nar ? "Just part of OpenAI's Ohio site:" : one, c.ink); if (nar) L4(g, 16, Y + 18, "about 4,250MW", c.ink); return { g, h: o.h }; }
    if (small) { const q = grid(0, 118, w, 250, 4), y1 = 118 + q.rows * q.s; R4(g, 0, 4, q.s - 4, q.s - 4, { fill: c.clar }); Tx(g, q.s + 8, 17, "New York's new limit: 20 megawatts", { c: c.ink, w: 700, max: w - q.s - 8 }); Tx(g, 0, 80, "The part of OpenAI's Ohio site that Nvidia guarantees: 4,250 megawatts", { c: c.ink, w: 700, max: w }); Tx(g, 0, y1 + 20, "One square is 20 megawatts", { s: 14, c: c.soft }); return { g, h: y1 + 26 }; }
    const x0 = 230, q = grid(x0, 0, w - x0 + 4, 260, 4), y1 = q.rows * q.s; R4(g, 0, 0, q.s - 4, q.s - 4, { fill: c.clar }); Tx(g, 0, q.s + 20, "New York's new limit", { w: 700, c: c.ink }); Tx(g, 0, q.s + 42, "20 megawatts", { c: c.soft }); const tt = "The part of OpenAI's planned Ohio campus that Nvidia guarantees", tl = wrapT(tt, w - x0, 16, 700).length; Tx(g, x0, y1 + 22, tt, { w: 700, c: c.ink, max: w - x0 }); Tx(g, x0, y1 + 24 + tl * 20, "About 4,250 of the 8,000 megawatts planned. One square is 20.", { c: c.soft, max: w - x0 }); return { g, h: y1 + 30 + tl * 20 };
  },
  /* the steps of S&P's credit ratings */
  ladder(w, n, c, o) {
    const g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, R = ["AAA", "AA+", "AA", "AA-", "A+", "A", "A-", "BBB+", "BBB", "BBB-"].slice(0, mini || small ? 7 : 10), h0 = mini ? o.h : small ? 300 : 330, gp = tiny ? 2 : mini ? 4 : 6, cw = (w + gp) / R.length, top = tiny ? 14 : mini ? 44 : 74, ft = mini ? 0 : 28, st = (h0 - top - ft - (tiny ? 8 : mini ? 40 : 20)) / (R.length - 1), y = i => top + st * i, X = i => cw * i + (cw - gp) / 2;
    R.forEach((r, i) => { const on = r === "AA-", was = r === "AA"; R4(g, cw * i, y(i), cw - gp, h0 - y(i) - ft, { fill: on ? c.clar : was ? c.mid : c.fill }); if (!tiny) Tx(g, X(i), h0 - (mini ? 14 : 6), r, { s: mini || small ? 14 : 16, a: "middle", w: on || was ? 700 : 500, c: mini ? (on ? "#fff" : was ? c.ink : c.soft) : on ? c.ink : c.soft }); });
    const d = tiny ? 7 : 14; P2(g, `M${f1(X(2))} ${f1(y(2) - d)}Q${f1(X(2) + cw * .5)} ${f1(y(2) - d - 20)} ${f1(X(3))} ${f1(y(3) - d - 2)}`, { stroke: c.clar, "stroke-width": tiny ? 2 : 3, "stroke-dasharray": ".1 7" }); C3(g, X(2), y(2) - d, tiny ? 3 : mini ? 6 : 8, { fill: c.bg, stroke: c.mid, "stroke-width": tiny ? 2 : 3 }); C3(g, X(3), y(3) - d, tiny ? 4 : mini ? 8 : 11, { fill: c.clar });
    if (mini && !tiny) L4(g, X(3) + 18, y(3) - 14, "Nvidia now", c.ink); if (!mini) { Tx(g, X(3) + 24, y(3) - (small ? 28 : 10), "Nvidia since 22 December", { w: 700, c: c.ink, max: small ? 150 : 300 }); Tx(g, 0, 16, "S&P's scale, from the safest borrower down", { c: c.soft, max: w }); } return { g, h: h0 };
  },
  /* the four seats Nvidia now sits in */
  joins(w, n, c, o) {
    const g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, K = [["Sells the chips", "chip", "Chips"], ["Owns part of both labs", "pie", "Shares"], ["Guarantees the rent", "shield", "Rent"], ["Says it will build models", "steps", "Models"]], cols = mini || !small ? 4 : 2, m = tiny ? 6 : mini ? 16 : 0, gap = tiny ? 4 : mini ? 10 : 20, cw = (w - gap * (cols - 1) - m * 2) / cols, ch = tiny ? o.h - 16 : mini ? Math.min(150, o.h - 74) : small ? 150 : 190, y0 = mini ? (o.h - ch - (tiny ? 0 : 26)) / 2 : 1;
    K.forEach(([t, k, t2], i) => { const x = m + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + 62), neu = i === 3, col = neu ? c.bg : c.ink; R4(g, x + 1, y, cw - 2, ch, neu ? { fill: c.ink } : { fill: "none", stroke: c.mid, "stroke-width": tiny ? 1.5 : 2 }); const cx = x + cw / 2, cy = y + ch / 2, r = Math.min(cw, ch) * .24, sw = { stroke: col, "stroke-width": tiny ? 1.6 : mini ? 2.5 : 4 };
      if (k === "chip") { R4(g, cx - r * .8, cy - r * .8, r * 1.6, r * 1.6, { fill: "none", ...sw }); R4(g, cx - r * .35, cy - r * .35, r * .7, r * .7, { fill: col }); [-.5, 0, .5].forEach(q => P2(g, `M${f1(cx + q * r)} ${f1(cy - r * .8)}v${f1(-r * .4)}M${f1(cx + q * r)} ${f1(cy + r * .8)}v${f1(r * .4)}M${f1(cx - r * .8)} ${f1(cy + q * r)}h${f1(-r * .4)}M${f1(cx + r * .8)} ${f1(cy + q * r)}h${f1(r * .4)}`, sw)); }
      if (k === "pie") { C3(g, cx, cy, r, { fill: "none", ...sw }); g.append(S("path", { d: `M${f1(cx)} ${f1(cy)}V${f1(cy - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(cx + r * .87)} ${f1(cy + r * .5)}Z`, fill: c.gold })); }
      if (k === "shield") P2(g, `M${f1(cx)} ${f1(cy - r)}L${f1(cx + r * .85)} ${f1(cy - r * .62)}V${f1(cy + r * .1)}C${f1(cx + r * .85)} ${f1(cy + r * .7)} ${f1(cx + r * .3)} ${f1(cy + r)} ${f1(cx)} ${f1(cy + r * 1.15)}C${f1(cx - r * .3)} ${f1(cy + r)} ${f1(cx - r * .85)} ${f1(cy + r * .7)} ${f1(cx - r * .85)} ${f1(cy + r * .1)}V${f1(cy - r * .62)}Z`, sw);
      if (k === "steps") { P2(g, `M${f1(cx - r)} ${f1(cy + r * .8)}V${f1(cy + r * .3)}H${f1(cx - r * .3)}V${f1(cy - r * .25)}H${f1(cx + r * .4)}V${f1(cy - r * .8)}H${f1(cx + r * .8)}`, sw); C3(g, cx + r * .95, cy - r * .8, r * .2, { fill: col }); }
      if (mini && !tiny) L4(g, cx, y + ch + 22, t2, c.ink, "middle"); if (!mini) Tx(g, x, y + ch + 28, t, { w: 700, c: c.ink, max: cw }); });
    return { g, h: mini ? o.h : small ? ch * 2 + 62 + 52 : ch + 36 };
  },
  /* fourteen days of waiting */
  days(w, n, c, o) {
    const g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, cols = small && !mini ? 7 : 14, gap = tiny ? 2 : mini ? 4 : 8, x0 = tiny ? 6 : mini ? 16 : 0, cw = (w - x0 * 2 + gap) / cols - gap, ch = tiny ? o.h * .5 : mini ? 80 : small ? 62 : 110, one = "Day 1: the new model is ready, but not for research on stronger AI", y0 = mini ? (o.h - ch) / 2 : 16 + wrapT(one, w, 16).length * 20;
    for (let i = 0; i < 14; i++) { const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap); R4(g, x, y, cw, ch, i === 13 ? { fill: c.blue } : { fill: c.clar, "fill-opacity": .35 + i * .05 }); if (!mini) Tx(g, x + 8, y + 23, i + 1, { w: 700, c: i === 13 ? c.bg : "#fff" }); }
    if (tiny) return { g, h: o.h }; if (mini) { L4(g, 16, y0 - 12, "Day 1: ready, but held back", c.ink); L4(g, w - 16, y0 + ch + 24, "Day 14: the wait ends", c.ink, "end"); return { g, h: o.h }; }
    Tx(g, 0, 16, one, { c: c.ink, max: w }); const yb = y0 + (14 / cols) * (ch + gap); Tx(g, w, yb + 18, "Day 14: the wait ends", { a: "end", c: c.ink }); return { g, h: yb + 24 };
  },
  /* eight seats, and no penalties on the table */
  seats(w, n, c, o) {
    const g = S("g", {}), N = [["Amazon"], ["Anthropic"], ["Google"], ["Meta"], ["Microsoft"], ["OpenAI"], ["Nvidia", 1], ["SpaceX", 1]], small = w < 640;
    if (o.mini) { const tiny = w < 240, cx = w / 2 + (!tiny && w < 300 ? 24 : 0), cy = o.h / 2, rx = Math.min(w * .31, 130), ry = o.h * .34; g.append(S("ellipse", { cx, cy, rx: f1(rx * .7), ry: f1(ry * .58), fill: c.fill, stroke: c.mid, "stroke-width": 2 })); N.forEach(([t, neu], i) => { const a = -Math.PI / 2 + (i + .5) / 8 * Math.PI * 2, X = cx + Math.cos(a) * rx, Y = cy + Math.sin(a) * ry; C3(g, X, Y, tiny ? 5 : 11, { fill: neu ? c.blue : c.ink }); if (!tiny && neu) L4(g, X - 20, Y + 5, t, c.blue, "end"); }); if (!tiny) L4(g, cx, cy + 5, "No penalties", c.clar, "middle"); return { g, h: o.h }; }
    const cols = small ? 2 : 4, gap = small ? 10 : 20, cw = (w - gap * (cols - 1)) / cols, rh = small ? 52 : 62, rows = 8 / cols, half = rows / 2, mid = small ? 76 : 96, y = r => 1 + r * (rh + 10) + (r < half ? 0 : mid);
    N.forEach(([t, neu], i) => { const x = (i % cols) * (cw + gap), Y = y(Math.floor(i / cols)); R4(g, x + 1, Y, cw - 2, rh, neu ? { fill: c.blue } : { fill: "none", stroke: c.mid, "stroke-width": 2 }); Tx(g, x + 15, Y + rh / 2 + 7, t, { s: 19, w: 700, f: HED, c: neu ? c.bg : c.ink }); if (neu) Tx(g, x + cw - 15, Y + rh / 2 + 6, "New", { s: 14, a: "end", w: 700, c: c.bg }); });
    Tx(g, w / 2, half * (rh + 10) - 10 + (mid + 10) / 2 + 8, "Penalties mentioned: none", { s: small ? 19 : 24, w: 700, f: HED, a: "middle", c: c.clar }); return { g, h: y(rows - 1) + rh + 2 };
  },
  /* one square for every $10bn */
  stack(w, n, c, o) {
    const g = S("g", {}), N = 64, mini = o.mini, tiny = mini && w < 240, small = w < 640, cols = mini || !small ? 16 : 8, gap = tiny ? 2 : mini ? 4 : 6, x0 = tiny ? 6 : mini ? 16 : 0, s = (w - x0 * 2 + gap) / cols, k = s - gap, all = "$638bn of signed orders still to deliver. One square is $10bn", done = "Gold: spent on building in the last six months, $59.3bn", y0 = mini ? (o.h - s * 4 + gap) / 2 : 14 + wrapT(all, w, 16).length * 20;
    for (let i = 0; i < N; i++) R4(g, x0 + (i % cols) * s + 1, y0 + Math.floor(i / cols) * s + 1, k - 2, k - 2, i < 6 ? { fill: c.gold, stroke: c.gold, "stroke-width": tiny ? 1 : 2 } : { fill: mini ? c.fill : "none", stroke: c.mid, "stroke-width": tiny ? 1 : 2 });
    if (tiny) return { g, h: o.h }; const y1 = y0 + N / cols * s - gap; if (mini) { L4(g, 16, y0 - 12, "$59.3bn spent on building", c.gold); L4(g, 16, y1 + 24, "$638bn of orders to deliver", c.ink); return { g, h: o.h }; }
    Tx(g, 0, 16, all, { c: c.ink, max: w }); return { g, h: y1 + 12 + Tx(g, 0, y1 + 28, done, { c: c.gold, w: 700, max: w }) };
  },
  /* plain bars, for any story that comes down to sizes. The rows are in news.json, under "bars" */
  /* cash brought in for each $1 spent on building, straight from the table's own figures. The line marks $1 */
  cover(w, n, c, o) {
    /* a piece can bring each company's latest three months. Then those are the main bars, with the table's longer figure under each one */
    const Q = n && n.quarter, big = r => Q ? Q[r.id][0] / Q[r.id][1] : ratioOf(r), g = S("g", {}), R = SEATS.filter(s => s.kind === "builder" && ratioOf(s) && (!Q || Q[s.id])).sort((a, b) => big(b) - big(a)), mini = o.mini, two = Q && !mini, tiny = mini && w < 240, m = tiny ? 8 : mini ? 16 : 0, s = mini ? 14 : 16, lab = tiny ? 0 : Math.max(...R.map(r => tws(coName(r.id), s, 700))) + 12, val = tiny ? 0 : tws("$1.47", s, 700) + 10, k = (w - m * 2 - lab - val) / Math.max(...R.map(big), ...(two ? R.map(ratioOf) : [])), step = mini ? (o.h - m * 2 - (tiny ? 0 : 18)) / R.length : two ? 66 : 46, bh = two ? 28 : step * (mini ? .66 : .7), y0 = mini ? m + (tiny ? 0 : 18) : 28, x1 = m + lab + k, H1 = y0 + R.length * step - (two ? 14 : step - bh);
    const vt = (v, ty, a) => { const x0 = m + lab + v * k + 8; Tx(g, x0 < x1 + 6 && x0 + tws(cents(v), a.s, a.w) > x1 - 6 ? x1 + 8 : x0, ty, cents(v), { c: c.ink, ...a }); };
    R.forEach((r, i) => { const y = y0 + i * step, v = big(r), ty = y + bh / 2 + s * .35; if (!tiny) { Tx(g, m, ty, coName(r.id), { s, w: 700, c: c.ink }); vt(v, ty, { s, w: 700 }); } R4(g, m + lab, y, Math.max(3, v * k), bh, { fill: v >= 1 ? c.blue : c.gold }); if (two && Math.abs(ratioOf(r) - v) > .005) { const u = ratioOf(r); R4(g, m + lab + 1, y + bh + 5, Math.max(3, u * k - 2), 10, { fill: "none", stroke: c.ink, "stroke-width": 2 }); vt(u, y + bh + 15, { s: 14, w: 400 }); } });
    g.append(S("line", { x1, x2: x1, y1: y0 - 5, y2: H1 + 4, stroke: c.ink, "stroke-width": 2, "stroke-dasharray": "4 4" })); if (!tiny) Tx(g, x1, y0 - 11, "$1 spent", { s: 14, w: 400, a: "middle", c: c.ink });
    let end = H1 + 8; if (two) end = H1 + 34 + Tx(g, 0, H1 + 30, "Solid bar: the latest three months. Outline: the longer figure we use on the table, six months for Oracle and nine for the others. Microsoft has only three.", { s: 14, w: 400, c: c.ink, max: w });
    return { g, h: mini ? o.h : end, t: "Cash each business brings in for every $1 it spends on building" + (Q ? ", in its latest three months: " : ": ") + R.map(r => `${coName(r.id)} ${cents(big(r))}`).join(", ") + "." };
  },
  bars(w, n, c, o) {
    const g = S("g", {}), R = n.bars, mini = o.mini, tiny = mini && w < 240, m = tiny ? 8 : mini ? 16 : 0, s = mini ? 14 : 16, top = Math.max(...R.map(r => r.v)), lh = mini ? 18 : 22, gap = tiny ? 8 : mini ? (o.h < 190 ? 16 : 24) : 30, LS = R.map(r => tiny ? [] : wrapT(r.t, w - m * 2, s, 700)), bh = tiny ? 14 : mini ? Math.max(20, Math.min(40, (o.h - m * 2 - gap * (R.length - 1) - LS.reduce((a, L) => a + L.length * lh + 4, 0)) / R.length)) : 56, hs = LS.map(L => (tiny ? 0 : L.length * lh + (mini ? 4 : 6)) + bh), all = hs.reduce((a, b) => a + b, 0) + gap * (R.length - 1);
    let y = mini ? Math.max(m, (o.h - all) / 2) : 0;
    R.forEach((r, i) => {
      const L = LS[i], W0 = Math.max(4, (w - m * 2) * r.v / top), tn = tws(r.n, s, 700), inn = m + W0 + tn + 14 > w, yb = y + hs[i] - bh;
      L.forEach((t, k) => Tx(g, m, y + (mini ? 14 : 16) + k * lh, t, { s, w: 700, c: c.ink }));
      R4(g, m, yb, W0, bh, { fill: [c.blue, c.gold, c.mid][i % 3] });
      if (!tiny) Tx(g, inn ? m + W0 - 14 : m + W0 + 12, yb + bh / 2 + 6, r.n, { s, w: 700, a: inn ? "end" : "start", c: inn ? c.bg : c.ink });
      y = yb + bh + gap;
    });
    return { g, h: mini ? o.h : y - gap };
  },
  /* the ten dates */
  dates(w, n, c, o) {
    const D = GOAL.dates.slice().sort((a, b) => (a.due || "0") < (b.due || "0") ? -1 : 1), g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 520, nm = d => small && /researchers/.test(d.s) ? "Researchers" : d.s, a = ms("2024-01-01"), z = ms("2047-12-31"), lx = tiny ? 6 : mini ? 16 : Math.max(...D.map(d => tws(nm(d), 16, 700))) + 16, X = d => lx + (ms(d) - a) / (z - a) * (w - lx - (mini ? 18 : 8)), top = tiny ? 5 : mini ? 34 : 34, rh = mini ? (o.h - top - (tiny ? 5 : 14)) / D.length : 34, foot = top + rh * D.length, t0 = X(today());
    if (!mini) [2025, 2030, 2035, 2040, 2045].forEach(y => { const x = X(y + "-01-01"); R4(g, x, top, 1, foot - top, { fill: c.rule }); if (!small || !(y % 10)) Tx(g, x, foot + 20, y, { s: 14, a: "middle", c: c.soft }); });
    P2(g, `M${f1(t0)} ${tiny ? 2 : mini ? 27 : 22}V${f1(foot)}`, { stroke: c.clar, "stroke-width": mini ? 1.5 : 2, "stroke-dasharray": ".1 6" }); if (!tiny) L4(g, mini ? Math.max(16, t0 - 20) : t0, mini ? 19 : 14, "Today", c.clar, mini ? "start" : "middle");
    D.forEach((d, i) => { const y = top + rh * (i + .5), x0 = X(d.said), x1 = d.due ? X(d.due) : t0, xf = d.from ? X(d.from) : x1, sam = d.s === "Altman", r = tiny ? 2 : mini ? (sam ? 6 : 3.6) : 7, far = x1 > w * .8;
      if (!mini) Tx(g, 0, y + 6, nm(d), { w: 700, c: c.ink }); if (d.due) P2(g, `M${f1(x0)} ${f1(y)}H${f1(xf)}`, { stroke: c.mid, "stroke-width": mini ? 1.6 : 2.5 });
      if (x1 - xf > r * 2) P2(g, `M${f1(xf + r)} ${f1(y)}H${f1(x1 - r)}`, { stroke: c.ink, "stroke-width": r * 2 }); else C3(g, x1, y, r, { fill: d.now ? c.clar : c.ink });
      if (!mini) { const t = d.now ? "already here" : d.when.replace(/^About /, "about "); Tx(g, far ? x1 + r : x1 + r + 8, far ? y - 13 : y + 5, t, { s: 14, c: d.now ? c.clar : c.soft, a: far ? "end" : "start" }); }
      if (mini && !tiny && sam) L4(g, x1 + 14, y + 5, "Altman: end of 2026", c.ink); if (mini && !tiny && far) L4(g, x1 + r, y - 10, "Researchers: 2047", c.soft, "end", 500); });
    return { g, h: mini ? o.h : foot + 26 };
  },
  /* each lab's best model on one test: a dot for the score, a line for the margin of error */
  stand(w, n, c, o) {
    const mini = o.mini, tiny = mini && w < 240, R = ranks().slice(0, mini ? 5 : 8), g = S("g", {}), nm = r => DATA.labs[r.lab].name, md = r => (r.s || r.m).replace(/ \(.*\)/, ""), vals = R.flatMap(r => [r.v, r.lo == null ? r.v : r.lo, r.hi == null ? r.v : r.hi]), lo = Math.floor(Math.min(...vals) / 5) * 5, hi = Math.ceil(Math.max(...vals) / 5) * 5, lx = tiny ? 10 : mini ? 16 + Math.max(...R.map(r => tws(nm(r), 14, 700))) + 16 : Math.min(w * .36, Math.max(...R.map(r => Math.max(tws(nm(r), 16, 700), tws(md(r), 14)))) + 18), rx = tiny ? 8 : mini ? 54 : 48, X = v => lx + (v - lo) / (hi - lo) * (w - lx - rx), top = tiny ? 4 : mini ? 14 : 4, rh = mini ? (o.h - top * 2) / R.length : 46, foot = top + rh * R.length;
    if (!mini) for (let v = Math.ceil(lo / 10) * 10; v <= hi; v += 10) { R4(g, X(v), top, 1, foot - top, { fill: c.rule }); Tx(g, X(v), foot + 20, v, { s: 14, a: "middle", c: c.soft }); }
    R.forEach((r, i) => { const y = top + rh * (i + .5), col = i ? c.ink : c.blue; if (r.lo != null) P2(g, `M${f1(X(r.lo))} ${f1(y)}H${f1(X(r.hi))}`, { stroke: i ? c.mid : c.blue, "stroke-opacity": i ? 1 : .4, "stroke-width": tiny ? 3 : mini ? 5 : 8 }); C3(g, X(r.v), y, tiny ? 3.5 : mini ? 6 : 9, { fill: col, stroke: mini ? "none" : c.bg, "stroke-width": 2 }); if (tiny) return;
      if (mini) { L4(g, 16, y + 5, nm(r), c.ink); L4(g, w - 16, y + 5, Math.round(r.v), c.ink, "end"); return; } let t = md(r); while (t.length > 4 && tws(t, 14) > lx - 10) t = t.slice(0, -1); Tx(g, 0, y - 1, nm(r), { w: 700, c: c.ink }); Tx(g, 0, y + 17, t === md(r) ? t : t.trim() + "\u2026", { s: 14, c: c.soft }); Tx(g, w, y + 7, Math.round(r.v), { s: 19, w: 700, a: "end", c: c.ink }); });
    return { g, h: mini ? o.h : foot + 32 + Tx(g, 0, foot + 46, "The dot is the score. The line is the margin of error.", { s: 14, c: c.soft, max: w }) };
  },
  /* the prisoner's dilemma */
  board(w, n, c, o) {
    const g = S("g", {}), h0 = o.h || 220, tiny = o.mini && w < 240, m = tiny ? 6 : o.mini ? 16 : 0, gap = tiny ? 8 : o.mini ? 26 : 34, cw = (w - m * 2 - gap) / 2, ch = (h0 - m * 2 - gap) / 2;
    [["Both slow", 0, 0], ["Only you slow", 1, 0], ["Only you race", 0, 1], ["Both race", 1, 1]].forEach(([t, i, j]) => { const x = m + i * (cw + gap), y = m + j * (ch + gap), on = i && j; R4(g, x, y, cw, ch, on ? { fill: c.ink } : { fill: c.fill, stroke: c.mid, "stroke-width": tiny ? 1 : 1.5 }); if (!tiny) Tx(g, x + cw / 2, y + ch / 2 + 6, t, { s: o.mini ? 14 : 16, a: "middle", w: 700, c: on ? c.bg : c.ink }); });
    if (tiny) return { g, h: h0 }; const ar = (x, y, d) => g.append(S("path", { d: d ? `M${f1(x - 8)} ${f1(y - 6)}h16l-8 12z` : `M${f1(x - 6)} ${f1(y - 8)}v16l12 -8z`, fill: c.clar })), xm = m + cw + gap / 2, ym = m + ch + gap / 2; ar(xm, m + ch / 2); ar(xm, m + ch * 1.5 + gap); ar(m + cw / 2, ym, 1); ar(m + cw * 1.5 + gap, ym, 1); return { g, h: h0 };
  },
  /* the table, very small: who sits where, and what changed when a story has a figure */
  table(w, n, c, o) {
    if (!o.mini && w > 640) { const r = FIG.table(640, n, c, o), q = S("g", { transform: `translate(${f1((w - 640) / 2)} 0)` }); q.append(r.g); return { g: q, h: r.h }; }
    const g = S("g", {}), H0 = o.h || Math.round(w * .56), tiny = w < 240, seat = n && n.seat || "", foot1 = seatIx(seat || TB.front.seat || SEATS[0].id), pw = tiny ? 22 : w < 330 ? 84 : 96, ph = tiny ? 9 : 26, m = tiny ? 5 : 12, top = m + ph / 2 + (tiny ? 2 : 4), pitch = (H0 - top * 2) / 3, cx = w / 2, cy = H0 * .44;
    R4(g, 0, 0, w, H0, { fill: LT.ink }); R4(g, m + pw * .45, H0 * .07, w - m * 2 - pw * .9, H0 * .86, { rx: H0 * .3, fill: FT0.felt, stroke: FT0.rail, "stroke-width": tiny ? 4 : 10 });
    if (n && n.now) { if (n.was) { Tx(g, cx, cy - 22, n.was, { s: 21, w: 700, f: HED, a: "middle", c: FT0.soft }); const q = tws(n.was, 21, 700, HED); R4(g, cx - q / 2, cy - 30, q, 2, { fill: FT0.soft }); } Tx(g, cx, cy + 18, n.now, { s: 36, w: 700, f: HED, a: "middle", c: "#fff" }); }
    else { const r = tiny ? 8 : 24; C3(g, cx, cy, r, { fill: FT0.gold }); if (!tiny) { C3(g, cx, cy, r - 3, { fill: "none", stroke: "#fff", "stroke-width": 5, "stroke-dasharray": `${f1((r - 3) * Math.PI / 8)} ${f1((r - 3) * Math.PI / 8)}` }); C3(g, cx, cy, r - 6, { fill: FT0.gold }); Tx(g, cx, cy + 5, "Front", { s: 14, w: 700, c: LT.ink, a: "middle" }); } }
    SEATS.forEach((s, i) => { const k = mod9(i - foot1), x = k === 0 ? cx : k < 5 ? m + pw / 2 : w - m - pw / 2, y = k === 0 ? H0 - m - ph / 2 : top + (k < 5 ? 4 - k : k - 5) * pitch, on = seat === s.id; R4(g, x - pw / 2, y - ph / 2, pw, ph, { rx: tiny ? 2 : 5, fill: FT0.rail, stroke: on ? FT0.gold : FT0.line, "stroke-width": on ? 2 : 1.5 }); if (!tiny) Tx(g, x, y + 5, oneName(s), { s: 14, w: 700, f: HED, c: "#fff", a: "middle" }); }); return { g, h: H0 };
  },
};
FIG.lead = (w, n, c, o) => FIG[LEAD.fig](w, LEAD, c, o);

/* draw one picture into its place, and again when the width changes */
const figSeen = new WeakMap();
function drawFig(el, now) {
  const w = Math.floor(el.clientWidth); if (!w) return; const kind = el.dataset.fig || el.dataset.pv, n = newsBy[el.dataset.id], mini = el.classList.contains("mini") || !!el.dataset.pv, dark = !!el.closest(".band,.deep"), c = dark ? DK : LT, h0 = mini ? Math.round(el.clientHeight || w * .5625) : 0; if (figSeen.get(el) === w + "x" + h0 && !now) return; figSeen.set(el, w + "x" + h0);
  if (kind === "flow") return drawFlow(el, w, c, mini, h0); const r = FIG[kind](w, n, c, { mini, h: h0 }), sv = S("svg", { width: w, height: f1(r.h), viewBox: `0 0 ${w} ${f1(r.h)}`, "aria-hidden": "true" }); sv.append(r.g); el.replaceChildren(sv);
  if (!mini) { el.setAttribute("role", "img"); el.setAttribute("aria-label", figSay(kind, n)); } if (r.ev) el._play = r; else el._play = null;
}
const figSay = (k, n) => ({ table: () => n && n.now ? `${coName(n.seat)}: ${n.was ? `from ${n.was} ` : ""}to ${n.now}.` : "Nine players round a table.", lanes: () => n.lanes.rows.map(r => `${r.who}: ` + r.ev.map(e => `${dayN(e.d)} ${MONTH[mon(e.d)]}, ${e.t.charAt(0).toLowerCase() + e.t.slice(1)}`).join("; ")).join(". "), chain: () => "SB Energy builds the Ohio site. OpenAI plans to rent it. Nvidia covers the rent, up to $105bn. The listing that would bring in new investors is on hold.", tracks: () => `The best Chinese model reached a score that a US lab had passed ${cnGap.mo} months earlier.`, scale: () => "New York's limit is 20 megawatts. The part of OpenAI's planned Ohio campus that Nvidia guarantees is about 4,250 megawatts.", bars: () => n.bars.map(r => `${r.t}: ${r.n}`).join(". "), ladder: () => "Nvidia moved one step down S&P's scale, from AA to AA-.", joins: () => "Nvidia sells chips, owns part of both labs, guarantees rent, and now says it will build its own models.", days: () => "Fourteen days between a new model being ready and its use in research on stronger AI.", seats: () => "Members: Amazon, Anthropic, Google, Meta, Microsoft, OpenAI, and now Nvidia and SpaceX. No penalties are mentioned.", stack: () => "Oracle has $638bn of signed orders to deliver and spent $59.3bn on building in six months.", dates: () => GOAL.dates.map(d => `${d.s}, ${d.k}: ${d.when.toLowerCase()}`).join(". "), stand: () => ranks().slice(0, 8).map(r => `${LAB(r.lab).name} ${Math.round(r.v)}`).join(", "), board: () => "Both slow, only you slow, only you race, both race. Every arrow leads to both race." }[k] || (() => ""))();
/* the week plays from left to right, once */
function playFig(el) {
  const r = el._play; if (!r || reduce || STILL) return; const T0 = performance.now(), D = 2600; r.ev.forEach(e => e.g.classList.add("off")); const step = t => { const q = (t - T0) / D; r.ev.forEach(e => { if (q >= (e.at + .2) / r.N * .92) e.g.classList.remove("off"); }); if (q < 1 && el.isConnected) requestAnimationFrame(step); else r.ev.forEach(e => e.g.classList.remove("off")); }; requestAnimationFrame(step);
}
const figWatch = new ResizeObserver(E => E.forEach(e => { if (e.target.isConnected) drawFig(e.target); }));
const figEye = new IntersectionObserver(E => E.forEach(e => { e.target.classList.toggle("seen", e.isIntersecting); if (e.isIntersecting && !e.target._ran) { e.target._ran = 1; playFig(e.target); } }), { threshold: .25 });
const drawAll = root => root.querySelectorAll("[data-fig]").forEach(el => { drawFig(el, true); figWatch.observe(el); if (el.classList.contains("live")) figEye.observe(el); });

/* ---------- the small drawings beside each term ---------- */
const TF = (() => {
  const I = LT.ink, B = LT.blue, G = LT.gold, C = LT.clar, M = LT.mid, L = LT.rule, W = "#fff", c = (x, y, r, f, s) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="3"` : ""}/>`, r = (x, y, w, h0, f, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h0}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="3"` : ""}/>`, p = (d, s, w, f, x) => `<path d="${d}" fill="${f || "none"}" stroke="${s || I}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"${x ? " " + x : ""}/>`, dot = `stroke-dasharray=".1 7"`;
  return {
    level: p("M10 60H190", C, 3, "", dot) + p("M10 100H60V80H105V60H150", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + c(150, 60, 8, I), above: p("M10 70H190", C, 3, "", dot) + p("M10 104H55V84H95V62H135V24H176", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + c(176, 24, 8, I),
    agents: [30, 78, 126, 174].map((x, i) => c(x, 60 + (i % 2 ? -14 : 14), 13, i % 2 ? B : I)).join("") + p("M44 70 64 52M92 50 112 68M140 70 160 52", M), record: p("M10 100H50V78H90V50H130V26H190", I, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + c(130, 26, 8, C) + [30, 70, 110, 150].map((x, i) => c(x, [90, 96, 70, 62][i], 5, M)).join(""),
    ruler: r(14, 44, 172, 34, W, I) + [34, 54, 74, 94, 114, 134, 154, 174].map((x, i) => p(`M${x} 44v${i % 2 ? 16 : 10}`, I)).join("") + p("M124 24v14", C, 5), puzzle: [0, 1, 2, 3].map(i => [0, 1, 2].map(j => r(46 + i * 28, 18 + j * 28, 24, 24, (i + j) % 3 === 0 ? B : (i * j) % 3 === 2 ? G : W, L)).join("")).join(""),
    open: r(60, 52, 80, 50, B) + p("M74 52V38a26 26 0 0 1 50-9", I, 6), training: r(14, 46, 172, 30, W, I) + r(16, 48, 112, 26, B) + p("M128 32v58", C, 4), spiral: p("M100 60a10 10 0 0 1 20 0a22 22 0 0 1-44 0a34 34 0 0 1 68 0a46 44 0 0 1-92 0", B, 4) + c(52, 60, 7, I),
    paper: r(62, 12, 76, 96, W, I) + [32, 48, 64, 80].map((y, i) => p(`M76 ${y}h${i === 3 ? 26 : 48}`, i === 3 ? C : M, 4)).join(""), compute: [0, 1, 2, 3].map(i => r(24 + i * 40, 18, 32, 84, W, I) + [0, 1, 2, 3].map(j => c(40 + i * 40, 32 + j * 18, 4, (i + j) % 2 ? B : M)).join("")).join(""),
    equity: c(100, 60, 44, W, I) + `<path d="M100 60V16A44 44 0 0 1 142.500 71.400Z" fill="${G}"/>`, credits: `<defs><pattern id="cr" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="${G}"/><rect x="6" width="6" height="12" fill="${B}"/></pattern></defs>` + r(30, 36, 88, 48, "url(#cr)") + p("M130 44a28 28 0 1 1-6 44M130 44l-2-14M130 44l14-2", I, 4),
    loop: c(44, 60, 20, G) + c(156, 60, 20, B) + p("M62 40C84 20 116 20 138 40M138 40l-4-13M138 40l-13 1M138 80C116 100 84 100 62 80M62 80l4 13M62 80l13-1", I, 4), guarantee: c(116, 60, 46, I) + c(64, 82, 22, B) + p("M100 60h32", W, 5) + p("M116 44v32", W, 5),
    ladder: [0, 1, 2, 3, 4, 5].map(i => r(22 + i * 27, 22 + i * 14, 23, 82 - i * 14, i === 3 ? C : i === 2 ? M : W, i === 3 || i === 2 ? "" : L)).join(""), listing: p("M20 98V72H60V52H100V30H140", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + p("M150 98V22M150 22h30l-8 10 8 10h-30", C, 4, C), value: [26, 40, 34, 58, 82].map((v, i) => r(28 + i * 30, 104 - v, 22, v, i === 4 ? I : M)).join(""),
    stack: [0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => r(44 + i * 23, 24 + j * 25, 19, 21, i + j * 5 < 3 ? G : W, L)).join("")).join(""), small: c(74, 60, 44, I) + c(150, 88, 14, B), lock: r(60, 52, 80, 50, I) + p("M74 52V38a26 26 0 0 1 52 0V52", I, 6) + c(100, 74, 6, W) + p("M100 74v12", W, 5), tilt: p("M34 40 166 84", I, 5) + p("M100 62 84 104h32z", I, 3, I) + c(152, 58, 21, I) + c(44, 32, 11, B), overlap: c(80, 60, 38, B) + c(120, 60, 38, "none", I) + `<path d="M100 27.700a38 38 0 0 1 0 64.600a38 38 0 0 1 0-64.600Z" fill="${G}"/>`, building: p("M30 104V44L100 14 170 44V104Z", I, 4, W) + [0, 1, 2, 3].map(i => r(48 + i * 28, 60, 20, 44, i % 2 ? B : M)).join(""), blend: [20, 40, 60, 80, 100].map((y, i) => p(`M20 ${y}C80 ${y} 90 60 140 60`, i % 2 ? B : M, 4)).join("") + c(154, 60, 15, I), tick: p("M100 12 144 28V62C144 88 122 102 100 110C78 102 56 88 56 62V28Z", I, 4, W) + p("M80 62 95 77 122 46", B, 7), power: p("M108 12 74 64h24l-8 44 36-56h-24z", G, 3, G),
    board: r(34, 12, 60, 44, W, L) + r(106, 12, 60, 44, W, L) + r(34, 66, 60, 44, W, L) + r(106, 66, 60, 44, I) + p("M97 34h5M136 58v5M64 58v5M97 88h5", C, 5), wait: [30, 76, 122, 168].map((x, i) => c(x, 60, 15, i === 1 ? B : W, i === 1 ? "" : I)).join("") + p("M76 26v10", C, 5), steps: p("M14 104V80H44V56H74V32H98", I, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + p("M186 104V80H156V56H126V32H102", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"'),
    talk: p("M30 24h92v50H68L48 92V74H30z", I, 4, W) + p("M112 46h58v40h-14v14l-16-14h-28z", B, 4, W) + p("M46 42h58M46 56h34", M, 4), signal: p("M100 104V52", I, 5) + c(100, 44, 8, C) + p("M80 62a26 26 0 0 1 0-36M120 62a26 26 0 0 0 0-36M66 74a44 44 0 0 1 0-60M134 74a44 44 0 0 0 0-60", M, 4),
  };
})();
const termPic = k => `<svg viewBox="0 0 200 120" aria-hidden="true">${TF[k] || ""}</svg>`;

/* Money in, money out: who has bought a share of the two labs, and who the labs have promised to pay for computing.
   Every band is one deal, and all bands share one scale. They are never added together. Announced and conditional deals are paler than signed ones. */
const FLOWK = [["all", "All"], ["equity", "Equity"], ["compute", "Compute"], ["credits", "Cloud credits"]];
/* companies with no figure share one row on each side when both labs are in one picture */
const FREST = { l: ["f_both", "f_oai", "f_ant", "samsung", "skhynix"], r: ["cerebras", "fluidstack"] };
const soft1 = l => l.status === "announced" || l.status === "conditional";
const amtShort = l => l.what === "equity" ? (l.v ? money(l.v) : /%/.test(l.amt) ? l.amt + " stake" : "not published") : l.n === 7 ? "$138bn" : l.n === 30 ? "over $20bn if all is bought" : l.gw && !l.v ? l.amt.replace(" committed", "") : !l.v ? "no dollar figure" : l.amt.replace(/^about /, "") + (l.status === "announced" ? ", announced" : "");
const labOf = l => l.what === "equity" ? l.to : l.from;
function flowModel(labs) {
  const { inn, out } = flowData(), two = labs.length > 1, mine = L => L.filter(l => labs.includes(labOf(l))), nF = [...new Set(mine(inn).map(l => l.from))].reduce((a, k) => a + ((byId[k].funds || []).length || (FREST.l.includes(k) ? 1 : 0)), 0);
  const side = (L, who, rest, nm) => { const m = {}; mine(L).forEach(l => { const k = rest.includes(l[who]) ? "rest" : l[who]; (m[k] = m[k] || { id: k, name: k === "rest" ? nm : byId[k].name, ls: [] }).ls.push(l); }); return Object.values(m); };
  const A = side(inn, "from", FREST.l, `${nF} ${two ? "funds and others" : "others"}`), B = side(out, "to", two ? FREST.r : [], "Cerebras, Fluidstack");
  [A, B].forEach(S1 => { S1.forEach(n => { n.ls.sort((p, q) => LABS2.indexOf(labOf(p)) - LABS2.indexOf(labOf(q))); if (n.id === "rest") n.ls = labs.map(k => n.ls.find(l => labOf(l) === k)).filter(Boolean); const t = n.ls.reduce((a, l) => a + (l.v || 4), 0); n.v = Math.max(...n.ls.map(l => l.v || (l.stake ? l.stake.v : 0))); n.pos = n.ls.reduce((a, l) => a + (labOf(l) === "anthropic" ? 1 : 0) * (l.v || 4), 0) / t; }); S1.sort((p, q) => (p.id === "rest") - (q.id === "rest") || Math.round(p.pos * 4) - Math.round(q.pos * 4) || q.v - p.v); });
  return { A, B };
}
/* one picture: investors on the left, labs in the middle, suppliers on the right. Returns its height */
function flowPanel(g, gn, labs, y0, w, c, o) {
  const { A, B } = flowModel(labs), { mini, tiny, small, h0, uid } = o, two = labs.length > 1, LW = mini ? w * .08 : small ? 112 : 206, RW = mini ? w * .08 : small ? 122 : 232, bar = mini ? 3 : small ? 5 : 6, mid = tiny ? 8 : mini ? 14 : small ? 14 : 150, xa = LW, xd = w - RW, xb = mini || !small ? (w - mid) / 2 + (mini ? 0 : (LW - RW) / 2) : (xa + bar + xd - bar - mid) / 2, xc = xb + mid;
  const words1 = (n, left) => n.ls.map((l, i) => { if (n.id === "rest") return i ? null : left ? "not published" : "no dollar figure"; const t = amtShort(l); return two && n.ls.length > 1 ? `${byId[labOf(l)].name}: ${t}` : t; }).filter(Boolean), wide = left => (left ? LW : RW) - (small ? 8 : 16);
  [A, B].forEach((S1, i) => S1.forEach(n => { n.t = mini ? [] : words1(n, !i).flatMap(t => wrapT(t, wide(!i), 14)); }));
  const thick = (l, k) => l.cloud ? Math.max(tiny ? 2 : mini ? 4 : 9, (l.v || 0) * k) : Math.max(tiny ? .8 : mini ? 1.4 : 2, (l.v || 0) * k), gap = tiny ? 1 : mini ? 3 : small ? 10 : 14, k = mini ? (h0 - (tiny ? 12 : 48) - gap * B.length) / 1390 : small ? .26 : .3, bands = n => n.ls.reduce((a, l) => a + thick(l, k), 0), size = n => Math.max(mini ? 0 : 24 + n.t.length * 20, bands(n)), tot = S1 => S1.reduce((a, n) => a + size(n), 0) + gap * (S1.length - 1), H1 = Math.max(tot(A), tot(B)), top = mini ? (tiny ? (h0 - H1) / 2 : 30) : y0 + (small ? 66 : 36);
  const lay = S1 => { const sp = (H1 - tot(S1)) / Math.max(1, S1.length - 1) + gap; let y = top; S1.forEach(n => { n.y = y; n.h = size(n); const s = bands(n); let q = y + (mini ? (n.h - s) / 2 : Math.min(4, (n.h - s) / 2)); n.bar = [q, s]; n.ls.forEach(l => { l._s = [q, thick(l, k)]; q += thick(l, k); }); y += n.h + sp; }); }; lay(A); lay(B);
  const M = labs.map(id => { const i = A.flatMap(n => n.ls).filter(l => labOf(l) === id), z = B.flatMap(n => n.ls).filter(l => labOf(l) === id), s = L => L.reduce((a, l) => a + l._s[1], 0); return { id, i, z, si: s(i), sz: s(z), h: Math.max(s(i), s(z)) + (mini ? 2 : 10) }; }), free = H1 - M.reduce((a, m) => a + m.h, 0); let my = top + free * (two ? .22 : .35);
  M.forEach(m => { m.y = my; my += m.h + free * .56; [["i", m.si], ["z", m.sz]].forEach(([q, s]) => { let y = m.y + (m.h - s) / 2; m[q].forEach(l => { l._e = [y, l._s[1]]; y += l._s[1]; }); }); });
  const kind = l => l.cloud ? "credits" : l.what, band = (x0, a, x1, b, l, who) => { const y1 = a[0], y2 = b[0], t = a[1], mx = (x0 + x1) / 2; g.append(S("path", { d: `M${f1(x0)} ${f1(y1)}C${f1(mx)} ${f1(y1)} ${f1(mx)} ${f1(y2)} ${f1(x1)} ${f1(y2)}V${f1(y2 + t)}C${f1(mx)} ${f1(y2 + t)} ${f1(mx)} ${f1(y1 + t)} ${f1(x0)} ${f1(y1 + t)}Z`, fill: l.cloud ? `url(#${uid})` : l.what === "equity" ? c.gold : c.blue, "fill-opacity": soft1(l) ? .5 : 1, class: "fb", "data-k": kind(l), "data-who": who }));
    if (!mini && t >= 2) g.append(S("path", { d: `M${f1(x0)} ${f1(y1 + t / 2)}C${f1(mx)} ${f1(y1 + t / 2)} ${f1(mx)} ${f1(y2 + t / 2)} ${f1(x1)} ${f1(y2 + t / 2)}`, class: "fl", "stroke-width": f1(Math.min(4, Math.max(2, t * .3))), stroke: c.ink, "data-k": kind(l), "data-who": who })); };
  A.forEach(n => n.ls.forEach(l => band(xa + bar, l._s, xb, l._e, l, n.id))); B.forEach(n => n.ls.forEach(l => band(xc, l._e, xd - bar, l._s, l, n.id)));
  M.forEach(m => { R4(gn, xb, m.y, mid, m.h, { fill: c.ink }); if (!mini && !small) Tx(gn, xb + mid / 2, m.y + m.h / 2 + 8, byId[m.id].name, { s: 24, w: 700, f: HED, a: "middle", c: c.bg }); if (mini && !tiny) { const e = S("text", { x: f1(xb + mid / 2), y: f1(m.y - 6), "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: c.ink, stroke: o.bg, "stroke-width": 5, "stroke-linejoin": "round", "paint-order": "stroke" }); e.textContent = byId[m.id].name; gn.append(e); } });
  const both = new Set(loopers().map(b => b.id)), node = (n, left) => { R4(gn, left ? xa : xd - bar, n.bar[0], bar, Math.max(tiny ? 1 : 2, n.bar[1]), { fill: c.ink }); if (mini) return; const rest = n.id === "rest", q = S("g", { class: "fn", "data-who": n.id, tabindex: rest ? -1 : 0, role: "button", "aria-label": `${n.name}: ${n.t.join(", ")}` }), X = left ? 0 : xd + (small ? 10 : 16), W1 = wide(left); gn.append(q); q.append(S("rect", { x: f1(left ? -6 : xd - bar), y: f1(n.y - 4), width: f1(W1 + 16), height: f1(Math.max(40, n.h) + 6), fill: "transparent" }));
    Tx(q, X, n.y + 15, n.name, { w: 700, c: c.ink }); if (both.has(n.id)) { const lx = X + tws(n.name, 16, 700) + 8; P2(q, `M${f1(lx + 11)} ${f1(n.y + 5)}a5.500 5.500 0 1 0 1.200 6M${f1(lx + 12.5)} ${f1(n.y + 2.5)}v4.200h-4.200`, { stroke: c.soft, "stroke-width": 1.8 }); } n.t.forEach((t, i) => Tx(q, X, n.y + 35 + i * 20, t, { s: 14, c: c.soft })); };
  A.forEach(n => node(n, true)); B.forEach(n => node(n, false)); if (tiny) return h0;
  if (mini) { L4(gn, 16, 18, "Shares", c.gold); L4(gn, w - 16, 18, "Computing", c.blue, "end"); return h0; } if (small) Tx(gn, 0, y0 + 20, byId[labs[0]].name, { s: 24, w: 700, f: HED, c: c.ink });
  const hy = y0 + (small ? 48 : 13); L4(gn, 0, hy, "Shares bought", c.gold); L4(gn, small ? w : xd + 16, hy, "Computing promised", c.blue, small ? "end" : "start"); return top + H1 + 4 - y0;
}
function drawFlow(el, w, c, mini, h0) {
  const small = w < 720 && !mini, tiny = mini && w < 240, st = el._f = el._f || { k: "all", pick: null }, uid = "p" + Math.random().toString(36).slice(2, 7), g = S("g", {}), gn = S("g", {}), df = S("defs", {}), sz = tiny ? 6 : 12, pat = S("pattern", { id: uid, width: sz, height: sz, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }); pat.append(S("rect", { width: sz * .54, height: sz, fill: c.gold }), S("rect", { x: sz * .54, width: sz * .46, height: sz, fill: c.blue })); df.append(pat);
  const o = { mini, tiny, small, h0, uid, bg: c === DK ? "#12324A" : "#D9E8F3" }; let H = 0; if (small) LABS2.forEach((id, i) => { H += flowPanel(g, gn, [id], H + (i ? 40 : 0), w, c, o) + (i ? 40 : 0); }); else H = flowPanel(g, gn, LABS2, 0, w, c, o);
  const sv = S("svg", { width: w, height: f1(H), viewBox: `0 0 ${w} ${f1(H)}` }); sv.append(df, g, gn); if (mini) { sv.setAttribute("aria-hidden", "true"); return el.replaceChildren(sv); }
  /* the controls, and the sentence under the chart */
  sv.setAttribute("class", "fw"); const old = el.querySelector("svg.fw"); if (old) old.replaceWith(sv); else el.replaceChildren(h("div", { cls: "fk", role: "group", "aria-label": "Show" }, FLOWK.map(([q, t]) => h("button", { "data-fk": q, type: "button", on: () => { st.k = q; st.pick = null; paintFlow(el); } }, q !== "all" && h("i", { cls: "sw sw-" + q }), t))), sv, h("p", { cls: "fsay", "aria-live": "polite" }), h("p", { cls: "note" }, "Do not add the bands together: some are minimums and some are maximums. Paler bands are announced or conditional, not signed. Where no dollar figure exists, the band has a fixed width."));
  const who = e => { const q = e.target.closest && e.target.closest("[data-who]"); return q && q.dataset.who !== "rest" ? q.dataset.who : null; }, mouse = matchMedia("(hover:hover)").matches, pick = q => { if (q !== st.pick) { st.pick = q; paintFlow(el); } };
  sv.addEventListener("pointerover", e => { if (e.pointerType === "mouse") pick(who(e)); }); sv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") pick(null); }); sv.addEventListener("focusin", e => { if (mouse) pick(who(e)); }); sv.addEventListener("focusout", () => { if (mouse) pick(null); });
  sv.addEventListener("click", e => { const q = who(e); if (mouse) { if (q) go({ mode: "company", id: q }); } else pick(st.pick === q ? null : q); }); sv.addEventListener("keydown", e => { if (e.key === "Enter" && who(e)) go({ mode: "company", id: who(e) }); }); paintFlow(el);
}
function paintFlow(el) {
  const st = el._f, on = e => st.pick ? e.dataset.who === st.pick : st.k === "all" || e.dataset.k === st.k || (st.k === "equity" && e.dataset.k === "credits");
  el.querySelectorAll(".fb,.fl").forEach(e => e.classList.toggle("dim", !on(e))); el.querySelectorAll(".fn").forEach(e => { const w = e.dataset.who, hit = st.pick ? w === st.pick : st.k === "all" || [...el.querySelectorAll(`.fb[data-who="${w}"]`)].some(on); e.classList.toggle("dim", !hit); }); el.querySelectorAll("[data-fk]").forEach(b => b.setAttribute("aria-pressed", !st.pick && b.dataset.fk === st.k));
  const { inn, out } = flowData(), big = L => L.slice().sort((a, b) => (b.v || 0) - (a.v || 0))[0], i = big(inn), o = big(out), nm = q => byId[q].name, both = loopers(), P = st.pick, touch = !matchMedia("(hover:hover)").matches; let t = "";
  if (P) { const b = both.find(x => x.id === P), a = inn.filter(l => l.from === P), z = out.filter(l => l.to === P); t = b ? b.t : a.length ? `${nm(P)} ${say1(a.map(l => l.v ? `put ${money(l.v)} into ${nm(l.to)}` : /%/.test(l.amt) ? `owns ${l.amt} of ${nm(l.to)}` : `is a named investor in ${nm(l.to)}`))}. Neither lab has a computing contract with it here.` : z.map(l => `${nm(l.from)} has ${l.v ? "promised " + nm(P) + " " + l.amt : "signed with " + nm(P) + (l.gw ? ` for ${l.amt.replace(" committed", "")}` : "")}${l.status === "announced" ? ". That is OpenAI's own announcement" : ""}.`).join(" "); }
  else t = { all: `${NUMW[both.length]} companies are on both sides, marked with a loop. ${touch ? "Tap" : "Point at"} one to follow its money.`, equity: `Equity is cash for a share of the lab. The largest here is ${nm(i.from)}'s ${money(i.v)} in ${nm(i.to)}.`, compute: `Compute is what the labs have said they will pay. The largest here is ${nm(o.from)} and ${nm(o.to)}, ${o.amt}${o.status === "announced" ? `, as ${nm(o.from)} announced it` : ""}.`, credits: "In January 2025 the US regulator found that three partnerships like these made the lab spend a large part of the money on the investor's own cloud. It published no split, so we show no figure." }[st.k];
  el.querySelector(".fsay").textContent = t;
}

/* ---------- the table, drawn: nine chairs that turn, and one layer of drawing for each question ---------- */
const FT0 = { felt: "#1B4461", rail: "#0A2233", line: "#3B6480", ink: "#fff", soft: "#B9D3E4", blue: "#6FB7EA", gold: "#F2B33D", clar: "#F2557F" }, N9 = SEATS.length;
const LICON = { power: "M13 2 5 14h6l-2 8 9-13h-6.500z", chips: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4", sites: "M4 21V7l8-4 8 4v14M4 21h16M9 21v-5h6v5M8 10h2M14 10h2", models: "M12 3a4 4 0 0 0-4 4 4 4 0 0 0-1 7.500A4 4 0 0 0 12 20M12 3a4 4 0 0 1 4 4 4 4 0 0 1 1 7.500A4 4 0 0 1 12 20M12 3v17", apps: "M7 3h10v18H7zM10.500 18h3" };
const licon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LICON[k]}"${k === "power" ? ' class="fi"' : ""}/></svg>`;
const TS = { view: TB.front.view, seat: "", rot: 0, raf: 0, up: false, out: false }; let feltE, fsv, fbase, fov, handE, seatE = {}, GT = null;
const seatIx = i => SEATS.findIndex(s => s.id === i), mod9 = v => ((v % N9) + N9) % N9;

/* places round the table for this width. Portrait on a phone: you at the foot, four down each side */
function geomT(w, card) {
  if (card) { const G = { w, port: true, card: true, pw: 118, ph: 42, mc: 16, hw: 58, hh: 58, h: 315 }, ys = [47, 118, 189, 260]; G.A = [[w / 2, 284], ...ys.slice().reverse().map(y => [67, y]), ...ys.map(y => [w - 67, y])]; G.R = [60, 16, w - 60, 299, 90]; G.C = [w / 2, 150]; G.handY = 188; return G; }
  const port = w < 620, G = { w, port, ph: port ? 44 : 50, mc: port ? 20 : 26 };
  if (port) {
    const pw = G.pw = w < 372 ? 109 : w < 470 ? 114 : 136, pitch = G.pitch = 69, y0 = 26 + G.mc + G.ph / 2 - 20, lx = 6 + pw / 2, rx = w - lx, ys = [0, 1, 2, 3].map(i => y0 + i * pitch); G.hw = Math.min(76, (w - 32 - 20) / 5); G.hh = 80; G.handY = ys[3] + G.ph / 2 + 10;
    const yh = G.handY + G.hh + 8 + G.ph / 2; G.A = [[w / 2, yh], [lx, ys[3]], [lx, ys[2]], [lx, ys[1]], [lx, ys[0]], [rx, ys[0]], [rx, ys[1]], [rx, ys[2]], [rx, ys[3]]]; G.h = yh + G.ph / 2 + 6;
    G.R = [lx - 8, ys[0] + 4, rx + 8, yh - 2, 54]; const t0 = ys[0] + 26; G.C = [w / 2, (t0 + G.handY) / 2]; G.rx = (rx - lx - pw) / 2 - 5; G.ry = (G.handY - t0) / 2 - 8;
  } else {
    const pw = G.pw = w < 760 ? 132 : 146, H = Math.max(500, Math.min(570, w * .69)), X = f => f * w, Y = f => f * H; G.hw = 64; G.hh = 86; const yh = H - G.ph / 2 - 8; G.handY = yh - G.ph / 2 - 10 - G.hh;
    G.A = [[w / 2, yh], [X(.165), Y(.86)], [pw / 2 + 6, Y(.58)], [X(.14), Y(.28)], [X(.36), Y(.115)], [X(.64), Y(.115)], [X(.86), Y(.28)], [w - pw / 2 - 6, Y(.58)], [X(.835), Y(.86)]]; G.h = H; G.R = [X(.075), Y(.12), X(.925), Y(.93), H * .4]; G.C = [w / 2, Y(.43)]; G.rx = w * .25; G.ry = H * .235;
  }
  return G;
}
/* a point on the closed ring through the nine places */
function ringAt(G, t) {
  const i = Math.floor(t), u = t - i, p = k => G.A[mod9(i + k)], q = [p(-1), p(0), p(1), p(2)], f = a => .5 * (2 * q[1][a] + (q[2][a] - q[0][a]) * u + (2 * q[0][a] - 5 * q[1][a] + 4 * q[2][a] - q[3][a]) * u * u + (3 * q[1][a] - q[0][a] - 3 * q[2][a] + q[3][a]) * u * u * u); return [f(0), f(1)];
}
/* where a line should leave a chair: the edge of its name plate, or the top of the hand for whoever is at the foot */
const atFoot = i => Math.min(mod9(seatIx(i) - TS.rot), N9 - mod9(seatIx(i) - TS.rot)) < .5;
function leave(G, P, i, q, k) {
  const p = P[i]; if (atFoot(i)) return [G.w / 2 + (k || 0) * (G.port ? 26 : 34), G.handY - 6]; const dx = q[0] - p[0], dy = q[1] - p[1];
  if (G.port) return [p[0] + (p[0] < G.C[0] ? 1 : -1) * (G.pw / 2 + 5), p[1] + (k || 0) * 7]; /* on a phone, always from the side that faces the middle */
  if (p[1] > G.handY) return [p[0] + (k || 0) * 16 + Math.sign(dx) * 18, p[1] - G.ph / 2 - G.mc - 3]; /* beside the hand: go up and over it */
  const a = (G.pw / 2 + 4) / Math.max(1e-6, Math.abs(dx)), b = (dy < 0 ? G.ph / 2 + G.mc + 2 : G.ph / 2 + 4) / Math.max(1e-6, Math.abs(dy)), t = Math.min(a, b, 1); return [p[0] + dx * t, p[1] + dy * t];
}
const halo = (e, w) => { e.setAttribute("stroke", FT0.felt); e.setAttribute("stroke-width", w || 5); e.setAttribute("paint-order", "stroke"); e.setAttribute("stroke-linejoin", "round"); return e; };
const TxF = (g, x, y, t, o) => { const n = Tx(g, x, y, t, Object.assign({ c: FT0.ink, s: 14 }, o)); halo(g.lastChild); return n; };
/* a name in the middle of the table: companies that are not in a chair */
function token(g, x, y, t, o) { o = o || {}; const w = o.w || tws(t, 14, 600) + 20, q = S("g", { class: "tk1" + (o.dim ? " dim" : "") }); g.append(q); R4(q, x - w / 2, y - 13, w, 26, { rx: 13, fill: o.f || FT0.rail, stroke: o.k || FT0.line, "stroke-width": 1.5 }); Tx(q, x, y + 5, t, { s: 14, w: 600, c: "#fff", a: "middle" }); return { x, y, hw: w / 2, hh: 13 }; }
const toTok = (k, q) => { const dx = q[0] - k.x, dy = q[1] - k.y, t = Math.min((k.hw + 3) / Math.max(1e-6, Math.abs(dx)), (k.hh + 3) / Math.max(1e-6, Math.abs(dy)), 1); return [k.x + dx * t, k.y + dy * t]; };
/* a bowed line between two points, pulled a little toward the middle of the table */
function bow(g, a, b, G, o) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, same = G.port && Math.abs(a[0] - b[0]) < 20, low = !G.port && Math.max(a[1], b[1]) > G.handY - 8, k = same ? .75 : low ? (Math.min(a[1], b[1]) > G.handY - 8 ? .62 : .42) : o.k == null ? .22 : o.k, cx = mx + (G.C[0] - mx) * k, cy = my + (G.C[1] - my) * k, d = `M${f1(a[0])} ${f1(a[1])}Q${f1(cx)} ${f1(cy)} ${f1(b[0])} ${f1(b[1])}`; const p = P2(g, d, { stroke: o.c, "stroke-width": o.w || 3, opacity: o.dim ? .14 : 1 }); if (o.dash) P2(g, d, { stroke: o.dash, "stroke-width": o.w || 3, "stroke-dasharray": "7 7", "stroke-linecap": "butt", opacity: o.dim ? .14 : 1 }); if (o.tip) { const an = Math.atan2(b[1] - cy, b[0] - cx), s = 8; g.append(S("path", { d: `M${f1(b[0])} ${f1(b[1])}L${f1(b[0] - s * Math.cos(an - .5))} ${f1(b[1] - s * Math.sin(an - .5))}L${f1(b[0] - s * Math.cos(an + .5))} ${f1(b[1] - s * Math.sin(an + .5))}Z`, fill: o.c, opacity: o.dim ? .14 : 1 })); } return p; }

function feltOn(g, G) { const [x1, y1, x2, y2, r] = G.R; R4(g, x1, y1, x2 - x1, y2 - y1, { rx: r, fill: FT0.felt, stroke: FT0.rail, "stroke-width": 16 }); R4(g, x1 - 8, y1 - 8, x2 - x1 + 16, y2 - y1 + 16, { rx: r + 8, fill: "none", stroke: FT0.line, "stroke-width": 1 }); R4(g, x1 + 15, y1 + 15, x2 - x1 - 30, y2 - y1 - 30, { rx: r - 12, fill: "none", stroke: "#2B5977", "stroke-width": 1.5 }); }

/* one drawing for each question */
const OVER = {
  /* rings of time: the closer to the middle, the closer to the front of the race */
  closest(g, P, G) {
    const [cx, cy] = G.C, fr = m => .42 + .58 * Math.min(1, m / 11), R0 = G.port ? 25 : 31;
    [9, 6, 3].forEach(m => { g.append(S("ellipse", { cx: f1(cx), cy: f1(cy), rx: f1(G.rx * fr(m)), ry: f1(G.ry * fr(m)), fill: "none", stroke: FT0.line, "stroke-width": 1.5, "stroke-dasharray": "2 6", "stroke-linecap": "round" })); });
    labSeats().forEach(s => { const m = behind(s.lab) / 30.44, p = P[s.id], e = leave(G, P, s.id, G.C), an = Math.atan2((e[1] - cy) / G.ry, (e[0] - cx) / G.rx), f = fr(m), q = m === 0 ? [cx + (R0 + 9) * Math.cos(Math.atan2(e[1] - cy, e[0] - cx)), cy + (R0 + 9) * Math.sin(Math.atan2(e[1] - cy, e[0] - cx))] : [cx + G.rx * f * Math.cos(an), cy + G.ry * f * Math.sin(an)], on = !TS.seat || TS.seat === s.id; const L = Math.hypot(e[0] - q[0], e[1] - q[1]); if (L > 8) g.append(S("line", { x1: f1(q[0]), y1: f1(q[1]), x2: f1(e[0]), y2: f1(e[1]), stroke: FT0.soft, "stroke-width": 1.5, opacity: on ? .75 : .25 })); C3(g, q[0], q[1], m === 0 ? 9 : 7, { fill: m === 0 ? "#fff" : FT0.blue, stroke: FT0.felt, "stroke-width": 3, opacity: on ? 1 : .35 }); });
    C3(g, cx, cy, R0, { fill: FT0.gold }); C3(g, cx, cy, R0 - 3, { fill: "none", stroke: "#fff", "stroke-width": 5, "stroke-dasharray": `${f1((R0 - 3) * Math.PI / 8)} ${f1((R0 - 3) * Math.PI / 8)}`, opacity: .9 }); C3(g, cx, cy, R0 - 6, { fill: FT0.gold }); Tx(g, cx, cy + 5, "Front", { s: G.port ? 14 : 16, w: 700, c: "#12324A", a: "middle" });
    [9, 6, 3].forEach(m => TxF(g, cx, cy - G.ry * fr(m) + 5, m === 9 ? (G.port ? "9 months" : "9 months back") : String(m), { a: "middle", c: FT0.soft }));
  },
  /* how to read the five cards */
  layers(g, P, G) {
    const [cx, cy] = G.C, slim = G.w < 372, x0 = cx - (slim ? 58 : G.port ? 68 : 74), n = TB.layers.length, st = G.port ? 23 : 26, h0 = n * st + 14 + 3 * st; let y = cy - h0 / 2 + 14;
    TB.layers.forEach(l => { const q = S("g", { transform: `translate(${f1(x0)} ${f1(y - 14)}) scale(.75)`, fill: "none", stroke: "#fff", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }); q.append(S("path", { d: LICON[l.id], fill: l.id === "power" ? "#fff" : "none" })); g.append(q); TxF(g, x0 + 27, y, l.n, { s: 16, w: 600 }); y += st; }); y += 10;
    [["own", "Owns it"], ["soon", "On its way"], ["rent", slim ? "Rents or none" : "Rents or lacks it"]].forEach(([k, t]) => { R4(g, x0 + 2, y - 14, 13, 18, { rx: 2, fill: k === "own" ? "#fff" : "none", stroke: k === "rent" ? "#6F93AB" : "#fff", "stroke-width": 1.5 }); if (k === "soon") g.append(S("path", { d: `M${f1(x0 + 2)} ${f1(y + 4)}h13v-18z`, fill: "#fff" })); TxF(g, x0 + 25, y, t, { c: FT0.soft }); y += st; });
  },
  /* gold is a share of the company. Striped gold came with cloud credits */
  backers(g, P, G) {
    const [cx, cy] = G.C, E = DATA.links.filter(l => l.what === "equity" && LEADERS.includes(l.to) && P[l.from]), dy = G.port ? 34 : 0, dx = G.port ? 0 : 74, T = { softbank: [cx - dx, cy - dy - (G.port ? 30 : 0)], funds: [cx + dx, cy + dy - (G.port ? 60 : 0)] }, lines = S("g", {}), tk = S("g", {}); g.append(lines, tk);
    const on = i => !TS.seat || TS.seat === i, K = {}; K.softbank = token(tk, ...T.softbank, "SoftBank", { dim: TS.seat && TS.seat !== "openai" }); K.funds = token(tk, ...T.funds, "52 funds", { dim: TS.seat && !LEADERS.includes(TS.seat) });
    const nth = {}, spread = i => { nth[i] = (nth[i] || 0) + 1; return [0, 1, -1, 2, -2, 1.5][nth[i] - 1] || 0; };
    [...E].sort((a, b) => P[a.from][0] - P[b.from][0]).forEach(l => { const b0 = leave(G, P, l.to, P[l.from], spread(l.to)), a = leave(G, P, l.from, b0), b = atFoot(l.to) ? b0 : leave(G, P, l.to, a); bow(lines, a, b, G, { c: FT0.gold, dash: l.cloud ? FT0.blue : null, w: 3.5, tip: 1, dim: !(on(l.from) || on(l.to)), k: .3 }); });
    [["softbank", "openai"], ["funds", "openai"], ["funds", "anthropic"]].forEach(([t, i]) => { const b0 = leave(G, P, i, [K[t].x, K[t].y], spread(i)), a = toTok(K[t], b0), b = atFoot(i) ? b0 : leave(G, P, i, a); bow(lines, a, b, G, { c: FT0.gold, w: 3.5, tip: 1, dim: !on(i), k: .1 }); });
  },
  /* blue is rent paid to a neocloud. Gold is Nvidia's money in it */
  neoclouds(g, P, G) {
    const [cx, cy] = G.C, lines = S("g", {}), tk = S("g", {}), K = {}, D = TB.desk, w = G.w < 372 ? 90 : G.port ? 96 : 108; g.append(lines, tk); const L = DATA.links.filter(l => (D.includes(l.to) && P[l.from]));
    const lit = i => !TS.seat || L.some(l => l.to === i && l.from === TS.seat); D.forEach((i, k) => { const x = G.port ? cx : cx + (k % 3 - 1) * Math.min(150, G.w * .19), y = G.port ? cy - 5 + (k - 2.5) * 36.5 : cy + (k < 3 ? -42 : 34); K[i] = token(tk, x, y, coName(i), { w, dim: !lit(i) }); });
    const nth = {}, sideOf = i => atFoot(i) ? 1 : P[i][0] < cx ? -1 : 1, arr = {}; L.forEach(l => { const q = l.to + sideOf(l.from); (arr[q] = arr[q] || []).push(l); }); Object.values(arr).forEach(a => a.sort((x, y) => (atFoot(x.from) ? -1e3 : P[x.from][1]) - (atFoot(y.from) ? -1e3 : P[y.from][1])));
    L.forEach(l => { const s = l.from, k = K[l.to]; nth[s] = (nth[s] || 0) + 1; const mates = arr[l.to + sideOf(s)], off = (mates.indexOf(l) - (mates.length - 1) / 2) * 8; const o = { c: l.what === "equity" ? FT0.gold : FT0.blue, w: 3, tip: 1, dim: TS.seat && TS.seat !== s, k: 0 };
      if (G.port) { const foot1 = atFoot(s), sd = sideOf(s), b = [cx + sd * (w / 2 + 3), k.y + off];
        if (foot1) { const x = cx + sd * (w / 2 + (l.what === "equity" ? 21 : 15)); P2(lines, `M${f1(x)} ${f1(G.handY - 5)}V${f1(b[1] + 7)}Q${f1(x)} ${f1(b[1])} ${f1(x - sd * 7)} ${f1(b[1])}`, { stroke: o.c, "stroke-width": 3, opacity: o.dim ? .14 : 1 }); lines.append(S("path", { d: `M${f1(b[0])} ${f1(b[1])}l${sd * 9} -5v10z`, fill: o.c, opacity: o.dim ? .14 : 1 })); }
        else { const a = leave(G, P, s, b, nth[s] - 2); P2(lines, `M${f1(a[0])} ${f1(a[1])}Q${f1(b[0] + sd * 18)} ${f1(b[1])} ${f1(b[0] + sd * 8)} ${f1(b[1])}`, { stroke: o.c, "stroke-width": 3, opacity: o.dim ? .14 : 1 }); lines.append(S("path", { d: `M${f1(b[0])} ${f1(b[1])}l${sd * 9} -5v10z`, fill: o.c, opacity: o.dim ? .14 : 1 })); } return; }
      const b0 = leave(G, P, s, [k.x, k.y], (nth[s] - 2) * .9), b = toTok(k, b0); bow(lines, b0, b, G, o); });
  },
  /* the credit ladder: the lower the rung, the dearer it is to borrow */
  default(g, P, G) {
    const O = ["AAA", "AA+", "AA", "AA-", "A+", "A", "A-", "BBB+", "BBB", "BBB-", "BB+", "BB", "BB-", "B+", "B", "B-", "CCC+", "CCC", "CCC-"], B = {}; SEATS.forEach(s => s.rating && (B[s.rating.g] = B[s.rating.g] || []).push(s.id)); TB.desk.forEach(i => { const r = TB.neo[i].rating; r && (B[r.g] = B[r.g] || []).push(i); });
    const [cx, cy] = G.C, rows = O.filter(k => B[k]), lw = G.w < 372 ? 124 : G.port ? 136 : 192, x0 = cx - lw / 2, st = G.port ? 24 : 27, x1 = x0 + (G.port ? 40 : 52), J = O.indexOf("BB+"); let y = cy - ((rows.length + 1.4) * st) / 2 + 6, cut = false;
    TxF(g, x0, y, G.w < 372 ? "S&P's grades" : "S&P's credit grades", { w: 700, s: G.port ? 14 : 16 }); y += st;
    rows.forEach(k => { if (!cut && O.indexOf(k) >= J) { cut = true; g.append(S("line", { x1: f1(x0), x2: f1(x0 + lw), y1: f1(y - 11), y2: f1(y - 11), stroke: FT0.clar, "stroke-width": 1.5, "stroke-dasharray": "4 4" })); TxF(g, x0 + lw, y - 6, "junk", { c: FT0.clar, a: "end", w: 600 }); y += 12; } const on = !TS.seat || B[k].includes(TS.seat); TxF(g, x0, y, k, { w: 700, s: 16 }); g.lastChild.setAttribute("opacity", on ? 1 : .45); const e = TxF(g, x1, y, B[k].map(coName).join(", "), { c: FT0.soft }); g.lastChild.setAttribute("opacity", on ? 1 : .45); y += st; });
  },
  /* who is hit when the player at the foot is taken out */
  contagion(g, P, G) {
    const [cx, cy] = G.C; if (!TS.seat) { const t = "Tap a player to take it out", L = wrapT(t, G.port ? 120 : 220, G.port ? 16 : 21, 700, HED), lh = G.port ? 21 : 26; L.forEach((q, i) => TxF(g, cx, cy - (L.length - 1) * lh / 2 + i * lh + 5, q, { a: "middle", f: HED, w: 700, s: G.port ? 16 : 21 })); return; }
    const C = cascade(TS.seat), D = Object.keys(C.direct), here1 = D.filter(i => P[i]), off = D.length - here1.length, lines = S("g", {}); g.append(lines);
    here1.sort((a, b) => P[a][0] - P[b][0]).forEach((i, k) => { const a = leave(G, P, TS.seat, P[i], (k - (here1.length - 1) / 2) * (4 / Math.max(4, here1.length))), b = leave(G, P, i, a); bow(lines, a, b, G, { c: FT0.clar, w: 3.5, tip: 1, k: .35 }); });
    const y = cy - (G.port ? 62 : 56); TxF(g, cx, y, String(D.length), { a: "middle", f: HED, w: 700, s: G.port ? 36 : 48 }); (G.port ? ["hit directly"] : wrapT(`hit directly${off ? `, ${off} of them off this table` : ""}`, 150, 14, 600)).forEach((q, i) => TxF(g, cx, y + 24 + i * 18, q, { a: "middle", w: 600 }));
  }
};
/* the figure under each name. When a player is out, it becomes what the others would lose */
function markOf(s) {
  if (TS.view === "contagion" && TS.seat && s.id !== TS.seat) { const C = cascade(TS.seat), d = C.direct[s.id], w = d && hitWord(d[0].l, s.id); return d ? [w, `would feel it directly: ${w}`, false, "hit"] : C.next[s.id] ? ["next", "would feel it at one remove", false, "nxt"] : ["", "not hit directly, on our map", false, "safe"]; }
  return MARK[TS.view](s);
}
/* ---------- putting it on the page ---------- */
function buildT() {
  feltE = $("#felt"); feltE.replaceChildren(); fsv = S("svg", { class: "fs", "aria-hidden": "true" }); fbase = S("g", {}); fov = S("g", { class: "ov" }); fsv.append(fbase, fov); feltE.append(fsv); seatE = {};
  SEATS.forEach((s, i) => { const b = h("button", { cls: "st", type: "button", "data-chair": s.id, css: `--i:${i}` }); b.innerHTML = `<span class="mcs" aria-hidden="true">${TB.layers.map((l, k) => `<i class="mc m-${s.hand[l.id][0]}" style="--k:${k}"></i>`).join("")}<i class="cs" style="height:${Math.max(1, Math.round(s.cash.v / TB.chip)) * 5 - 1}px"></i></span><span class="np"><b>${esc(oneName(s))}</b><span><span>${esc(coName(s.id))}</span><em></em></span></span>${s.kind === "dealer" ? '<i class="dl1" aria-hidden="true">D</i>' : ""}`; b.addEventListener("click", () => { const same = TS.seat === s.id; go(same ? { mode: "home", view: TS.view } : { mode: "home", seat: s.id, view: TS.view }); }); feltE.append(b); seatE[s.id] = b; });
  handE = h("ol", { cls: "hand" }); feltE.append(handE); TS.up = true; feltWatch.observe(feltE);
}
function footSeat() { return SEATS[mod9(Math.round(TS.rot))]; }
function handT(deal) {
  const s = footSeat(), out = TS.view === "contagion" && TS.seat === s.id; handE.className = "hand" + (deal && !reduce && !STILL ? " deal" : "") + (out ? " out" : ""); handE.setAttribute("aria-label", `${s.boss}'s hand`);
  handE.innerHTML = TB.layers.map((l, k) => { const q = s.hand[l.id][0]; return `<li class="crd h-${q}" style="--k:${k}">${licon(l.id)}<b>${l.n}</b><span>${TB.held[q][0]}</span></li>`; }).join("");
}
function placeT() {
  const G = GT, P = {}; SEATS.forEach((s, i) => { const p = ringAt(G, mod9(i - TS.rot)); p[0] = Math.max(G.pw / 2 + 4, Math.min(G.w - G.pw / 2 - 4, p[0])); P[s.id] = p; seatE[s.id].style.transform = `translate(${f1(p[0] - G.pw / 2)}px,${f1(p[1] - G.ph / 2 - G.mc)}px)`; }); fov.replaceChildren(); if (!G.card) OVER[TS.view](fov, P, G);
}
/* what each name plate says */
function marksT() {
  SEATS.forEach(s => { const b = seatE[s.id], m = markOf(s), e = b.querySelector("em"), on = TS.seat === s.id; e.textContent = GT.w < 372 ? m[0].replace(" of ", "/") : m[0]; e.className = m[2] ? "lo" : ""; b.className = "st" + (footSeat() === s ? " foot" : "") + (on ? " on" : "") + (m[3] ? " " + m[3] : "") + (on && TS.view === "contagion" ? " fold" : "") + (b._new ? " new" : ""); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `${s.boss}, ${coName(s.id)}: ${m[1]}${b._new ? ". New since your last visit" : ""}`); });
}
function paintT(deal) {
  const w = Math.floor(feltE.clientWidth); if (w < 280) return; const G = GT = geomT(w, CARD); feltE.style.height = f1(G.h) + "px"; feltE.style.setProperty("--pw", G.pw + "px"); feltE.classList.toggle("port", G.port); feltE.classList.toggle("slim", w < 372); feltE.dataset.view = TS.view; fsv.setAttribute("width", w); fsv.setAttribute("height", f1(G.h)); fsv.setAttribute("viewBox", `0 0 ${w} ${f1(G.h)}`);
  fbase.replaceChildren(); feltOn(fbase, G);
  handE.style.cssText = `top:${f1(G.handY)}px;--hw:${f1(G.hw)}px;--hh:${G.hh}px`;
  marksT();
  handT(deal); placeT();
}
/* turn the table so that a chair comes to the foot, the short way round */
function turnTo(i, now) {
  const a = TS.rot, d = mod9(seatIx(i) - a + N9 / 2) - N9 / 2; cancelAnimationFrame(TS.raf); if (Math.abs(d) < .01 || now || reduce || STILL) { TS.rot = mod9(a + d); paintT(!now); return; }
  const T0 = performance.now(), D0 = 420 + Math.abs(d) * 90, step = t => { const u = Math.min(1, (t - T0) / D0), e = 1 - Math.pow(1 - u, 3); TS.rot = mod9(a + d * e); placeT(); if (u < 1) TS.raf = requestAnimationFrame(step); else { TS.rot = mod9(seatIx(i)); paintT(true); } }; handE.classList.add("away"); SEATS.forEach(s => seatE[s.id].classList.remove("foot")); TS.raf = requestAnimationFrame(step);
}
function tableShow(s) {
  const first = !$("#felt").firstChild; if (first) buildT(); const was = [TS.view, TS.seat]; TS.view = s.view || TB.front.view; TS.seat = s.seat || ""; const q = { mode: "home", view: TS.view, seat: TS.seat }, th = $("#th");
  document.querySelectorAll("#tbl .tabs a").forEach(a => { const on = a.dataset.view === TS.view; on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); if (on) { const n = a.closest("nav"), L = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; if (first || reduce) n.scrollLeft = L; else n.scrollTo({ left: L, behavior: "smooth" }); } });
  const told = first && TS.view === (parse(addrOf(q)).view || TB.front.view); /* the built page already says this */
  if (!told || TS.seat) { if (!told) { $("#tq").innerHTML = topQ(q); $("#tk").innerHTML = keyHtml(viewBy[TS.view], TS.seat); $("#tshr").innerHTML = shareNowHtml(q); th.innerHTML = words1(topH(q)); th.classList.remove("sw1"); void th.offsetWidth; th.classList.add("sw1"); } const p = $("#panel"); p.innerHTML = panelHtml(q); addTerms(p); }
  const foot = TS.seat || (first ? TB.front.seat || SEATS[0].id : footSeat().id); if (first) { TS.rot = seatIx(foot); paintT(true); } else if (seatIx(foot) !== Math.round(TS.rot)) { marksT(); turnTo(foot); } else paintT(was[1] !== TS.seat && !!TS.seat);
}
const feltWatch = new ResizeObserver(() => { if (feltE && feltE.isConnected && GT && Math.floor(feltE.clientWidth) !== GT.w) paintT(); });
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("#tbl .tabs a, .six a, .bk1"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); e.stopPropagation(); const keep = a.closest(".tabs") && TS.seat; go(keep ? { mode: "home", seat: TS.seat, view: a.dataset.view } : { mode: "home", view: a.dataset.view }); if (a.matches(".bk1") && $("#felt").getBoundingClientRect().top < headH()) setY(0); if (a.closest(".six")) { setY(0); $("#th").setAttribute("tabindex", "-1"); $("#th").focus({ preventScroll: true }); }
}, true);

/* ---------- what is new since the last visit. It is kept in this browser only and is never sent anywhere ---------- */
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
const SEEN = (() => { let was = null; try { was = JSON.parse(sessionStorage.getItem("mq-was")); } catch (e) {} if (!was) { was = store("mq-seen") || { ids: null }; try { sessionStorage.setItem("mq-was", JSON.stringify(was)); } catch (e) {} } if (!STILL) store("mq-seen", { at: Date.now(), ids: NEWS.map(n => n.id) }); return was; })();
function markNew() {
  const cards1 = document.querySelectorAll("#moves article"), fresh = SEEN.ids ? NEWS.filter(n => !n.next && !SEEN.ids.includes(n.id)) : []; if (!fresh.length) return; const d = new Date(SEEN.at), on = new Set(fresh.flatMap(n => n.nodes));
  const since = `${up1(plur(fresh.length, "new move"))} since ${d.getDate()} ${MONTH[d.getMonth()]}`; $("#mvh").textContent = since; if (!TS.seat && TS.view === TB.front.view) $("#tq").replaceChildren(h("a", { cls: "nw", href: "#moves" }, since)); cards1.forEach(c => { const a = c.querySelector("a[data-go]"); if (a && fresh.some(n => "news-" + n.id === a.dataset.go)) c.classList.add("new"); }); SEATS.forEach(s => { seatE[s.id]._new = on.has(s.id); }); paintT();
}

/* The pages around the map: Frontier, Game and Sources, and the card for one lab. */
const page = $("#page"), card = $("#card"), scrim = $("#scrim");
let cardOpen = null, view = "", mapReady = false, mapPlayed = false;
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
const ms = d => Date.parse(d + "T00:00:00Z"), dt = d => new Date(ms(d)), day = d => dt(d).getUTCDate(), mon = d => dt(d).getUTCMonth(), yr = d => dt(d).getUTCFullYear();
const dShort = d => `${day(d)} ${MON[mon(d)]}`, dFull = d => `${dShort(d)} ${yr(d)}`, dLong = d => `${day(d)} ${MONTH[mon(d)]}`, dMonth = d => `${MONTH[mon(d)]} ${yr(d)}`;
const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], words = n => NUM[n] || String(n);
const LAB = i => DATA.labs[i], BD = i => DATA.boards[i];
/* a length of time given in minutes, split into figure and unit */
const span = m => { const q = m * 60 < 59.5 ? [Math.round(m * 60), "second"] : m < 59.5 ? [Math.round(m), "minute"] : [m / 60 < 9.95 ? +(m / 60).toFixed(1) : Math.round(m / 60), "hour"]; return [String(q[0]), q[1] + (q[0] === 1 ? "" : "s")]; };
const parts = (B, v) => B.id === "puzzles" ? [v.toFixed(1), "%"] : B.id === "overall" ? [String(Math.round(v)), ""] : B.id === "tasks" ? span(v) : [Math.round(v).toLocaleString("en-GB"), ""];
const fmt = (B, v) => { const [n, u] = parts(B, v); return n + (u.length > 1 ? " " : "") + u; };
/* every board: rows by score, and the rows that were a record on the day they came out */
Object.values(DATA.boards).forEach(B => { B.rank = B.rows.slice().sort((a, b) => b.v - a.v); let top = -1; B.rec = B.rows[0].d ? B.rows.slice().sort((a, b) => ms(a.d) - ms(b.d) || b.v - a.v).filter(r => r.v > top && ((top = r.v), 1)) : []; B.recs = new Set(B.rec); });
const lead = B => B.rank[0];

/* ---------- which part is on screen ---------- */
function setView(v) {
  const money = v === "money"; document.body.dataset.view = money ? "money" : "page"; document.body.dataset.part = v; const was = view; view = v; if (!money) { stopPlay(true); if (was !== v) setY(0); return; }
  if (!mapReady || was !== "money") { mapReady = true; const s = sheet.style.transition; sheet.style.transition = "none"; layout(); fitAll(true); requestAnimationFrame(() => sheet.style.transition = s); }
  if (!mapPlayed && !reduce && !STILL) setTimeout(() => { if (!mapPlayed && view === "money" && sel.mode === "map" && !hl && !playing) { mapPlayed = true; play(); } }, 600);
}
const PAGES = { home: vText, news: vText, explained: vText, words: vText, flows: vText, frontier: vFrontier, game: vGame, goal: vGoal, sources: vSources };
const link = (to, cls, ...kids) => h("a", { cls, href: urlOf(to), "data-go": to }, kids);

/* ---------- frontier: one chart, one leaderboard, four tests ---------- */
let board = DATA.meta.open, perLab = false, allRows = false, sweep = 0;
function sayOf(B) {
  const L = lead(B), f = B.ref ? B.rows.find(r => r.m === B.ref) : B.rec[0], own = B.rank.filter(r => r.own === 100).map(r => r.m), near = L.lo ? B.rank.filter(r => r !== L && r.hi >= L.lo).length : 0;
  const fill = { d0: f && dLong(f.d), v0: f && fmt(B, f.v), my0: f && dMonth(f.d), y0: f && yr(f.d), votes: B.votes && (B.votes / 1e6).toFixed(1) + " million", own100: own.length ? list(own) + (own.length === 1 ? " scores 100%" : " each score 100%") : "none scores 100%", close: cap(words(near)) + " other models' ranges reach " + L.m + "'s", thin: list(B.rank.slice(0, 2).filter(r => r.tests).map(r => `${r.m} has ${r.tests}`)), lo: L.lo && fmt(B, L.lo), hi: L.hi && fmt(B, L.hi) };
  return t => t.replace(/\{(\w+)\}/g, (_, k) => fill[k]);
}
const FT = { puzzles: "How well AI plays new games", overall: "Who has the best AI today", tasks: "How long a job AI can finish alone", votes: "Which AI people prefer" };
function vFrontier(s, silent) {
  if (s.board) board = s.board; const B = BD(board), L = lead(B), say = sayOf(B), [n, u] = parts(B, L.v);
  const num = h("strong", { cls: "fnum" }, h("b", {}, n), h("i", {}, (u.length > 1 ? "\u00a0" : "") + u)), plot = h("div", { cls: "plot" });
  const tiles = h("div", { cls: "tiles", role: "group", "aria-label": "Test shown" }, DATA.meta.boards.map(i => { const b = BD(i), l = lead(b); return h("button", { "aria-pressed": i === board, on: () => { allRows = false; const y = getY(); go({ mode: "frontier", board: i }); setY(y); } }, h("span", { cls: "k" }, b.tab), h("span", { cls: "v" }, fmt(b, l.v)), h("b", {}, l.s || l.m)); }));
  const src = h("div", { cls: "src nt" }, B.notes.map(t => h("p", {}, say(t))), h("p", {}, "Source: ", srcEl(B.src, B.loc), B.apart && h("span", {}, "; ", srcEl(B.apart.src)), "."));
  page.replaceChildren(h("div", { cls: "pg fr" },
    h("section", { cls: "hero" }, h("h1", { cls: "gt1" }, FT[B.id]), (() => { const p = h("p", { cls: "sum" }, num, " "); p.insertAdjacentHTML("beforeend", rich(say(B.say))); return p; })(), tiles, plot),
    h("section", { cls: "lead2" }, h("div", { cls: "lh" }, h("h2", {}, "The ranking"), h("span", { cls: "src" }, `Read ${dShort(B.asOf)}`)), leaderboard(B), src),
    h("section", { cls: "gap" }, gapBlock()),
    h("section", { cls: "nexts" }, link("flows", "nextl", h("b", {}, "Who pays for all this"), h("small", {}, "Investors buy shares in the labs. The labs promise far more for computing.")), link("goal", "nextl", h("b", {}, "What they are racing to"), h("small", {}, "Ten dates for AGI, and what each person means by it."))), siteFoot()));
  addTerms(page); drawAll(page); if (s.lab) openCard(s.lab, true); draw1(plot, B, !silent || !sweep);
}
/* the step line of records, with every other model as a dot */
const YS = { puzzles: { lo: 0, hi: 109, at: [0, 25, 50, 75, 100], f: v => v + "%" }, overall: { lo: 92, hi: 184, at: [100, 120, 140, 160, 180], f: v => v }, tasks: { log: 1, lo: .011, hi: 11000, at: [1 / 60, 1, 60, 600], f: v => v < 1 ? "1 second" : v === 1 ? "1 minute" : v === 60 ? "1 hour" : "10 hours" } };
function scaleOf(B, w, H, m) {
  const Y = YS[B.id], a = ms(B.from), z = ms(B.to), q = v => Y.log ? Math.log10(v) : v, lo = q(Y.lo), hi = q(Y.hi);
  return { x: d => m.l + (ms(d) - a) / (z - a) * (w - m.l - m.r), y: v => H - m.b - (q(v) - lo) / (hi - lo) * (H - m.t - m.b) };
}
function draw1(plot, B, anim, bg) {
  cancelAnimationFrame(sweep); plot.replaceChildren(); const w = plot.clientWidth, H = plot.clientHeight, big = w > 560; if (!w) return;
  if (B.id === "votes") return drawVotes(plot, B, w, H, big);
  const m = { l: 0, r: big ? 26 : 16, t: 14, b: 28 }, Y = YS[B.id], { x, y } = scaleOf(B, w, H, m), sv = S("svg", { width: w, height: H, viewBox: `0 0 ${w} ${H}`, "aria-hidden": "true" }), base = H - m.b;
  const txt = (t, X0, Y0, o) => { const e = S("text", Object.assign({ x: f1(X0), y: f1(Y0), fill: "#456279", "font-size": 14 }, o || {})); e.textContent = t; return e; };
  Y.at.forEach(v => { const human = B.human === v; sv.append(S("line", { x1: 0, x2: w, y1: f1(y(v)), y2: f1(y(v)), stroke: human ? "#12324A" : "#C5DAE8", "stroke-width": human ? 1.6 : 1, "stroke-dasharray": human ? "5 5" : "none" })); });
  /* time axis */
  const t0 = dt(B.from), t1 = dt(B.to), months = (t1 - t0) / 2.63e9; for (let q = new Date(Date.UTC(t0.getUTCFullYear(), months > 14 ? 0 : t0.getUTCMonth(), 1)); q <= t1; months > 14 ? q.setUTCFullYear(q.getUTCFullYear() + 1) : q.setUTCMonth(q.getUTCMonth() + 1)) { const X0 = x(q.toISOString().slice(0, 10)); if (X0 < m.l - 2 || X0 > w - 30) continue; sv.append(txt(months > 14 ? q.getUTCFullYear() : MON[q.getUTCMonth()], X0, H - 7)); }
  const R = B.rec, top0 = R[R.length - 1], roomy = big && (B.human == null || y(top0.v) - y(B.human) > 36), endX = Math.min(w - m.r, x(B.asOf)), pts = [[x(R[0].d), base], [x(R[0].d), y(R[0].v)]]; R.slice(1).forEach((r, i) => pts.push([x(r.d), y(R[i].v)], [x(r.d), y(r.v)])); pts.push([endX, y(R[R.length - 1].v)]);
  const D = pts.map((p, i) => (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1])).join(""), clip = S("clipPath", { id: "sw" }), cr = S("rect", { x: 0, y: 0, width: w, height: H }); clip.append(cr);
  const g = S("g", { "clip-path": "url(#sw)" }), dots = S("g", {}); sv.append(clip, g);
  g.append(S("path", { d: D + `L${f1(endX)} ${base}Z`, fill: "#7DADCD", "fill-opacity": .34 }));
  const lines = S("path", { d: D, fill: "none", stroke: "#12324A", "stroke-width": big ? 4.5 : 3.5, "stroke-linejoin": "round" }); g.append(lines, dots);
  if (B.id === "tasks") R.slice(-1).forEach(r => dots.append(S("line", { x1: f1(x(r.d)), x2: f1(x(r.d)), y1: f1(y(r.lo)), y2: f1(y(r.hi)), stroke: "#12324A", "stroke-opacity": .28, "stroke-width": big ? 6 : 4, "stroke-linecap": "round" })));
  const lab = cardOpen, P = B.rows.filter(r => ms(r.d) >= ms(B.from)).map(r => ({ r, X: x(r.d), Y: y(r.v), rec: B.recs.has(r), on: lab === r.lab })), last = R[R.length - 1];
  P.sort((a, b) => a.on - b.on || a.rec - b.rec).forEach(p => dots.append(S("circle", { cx: f1(p.X), cy: f1(p.Y), r: p.r === last ? (roomy ? 9 : 7.5) : p.rec || p.on ? (big ? 6.5 : 5) : big ? 5 : 3.8, fill: p.on ? "#A80F3C" : p.rec ? "#12324A" : "#7DADCD", stroke: bg || "#E9F3FA", "stroke-width": p.rec || p.on ? 2 : 1.2, "fill-opacity": lab && !p.on ? .35 : 1 })));
  if (B.apart) { const X0 = x(B.apart.d), Y0 = y(B.apart.v), c = big ? 8 : 6.5; dots.append(S("path", { d: `M${f1(X0)} ${f1(Y0 - c)}l${c} ${c}l${-c} ${c}l${-c} ${-c}z`, fill: "#E9F3FA", stroke: "#12324A", "stroke-width": 2 })); }
  plot.append(sv);
  /* labels: the newest record first, then the biggest jumps, wherever there is room */
  const dr = big ? 6 : 4, used = P.map(p => { const q = dr + (p.r === last ? 4 : 0); return [p.X - q, p.Y - q, p.X + q, p.Y + q]; }), lay = h("div", { cls: "pl" }); plot.append(lay); const seg = pts.slice(1).map((p, i) => [pts[i], p]), clash = b => b[0] < 2 || b[2] > w - 2 || b[1] < 0 || b[3] > base || used.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), cutS = b => seg.some(([p, q]) => Math.max(p[0], q[0]) > b[0] && Math.min(p[0], q[0]) < b[2] && Math.max(p[1], q[1]) > b[1] - 2.5 && Math.min(p[1], q[1]) < b[3] + 2.5);
  Y.at.forEach(v => { const human = B.human === v, t = human ? "Human panel, 100%" : String(Y.f(v)), W0 = tw(t) * 14 + 4, Y0 = y(v); if (v === Y.lo) return; used.push([0, Y0 - 20, 4 + W0, Y0 + 1]); if (human) used.push([0, Y0 - 1, w, Y0 + 1]); lay.append(h("span", { cls: "yl" + (human ? " hu" : ""), css: `left:${m.l}px;top:${f1(Y0 - 20)}px` }, t)); });
  const jump = r => { const i = R.indexOf(r); return i ? y(R[i - 1].v) - y(r.v) : 0; }, want = lab ? B.rank.filter(r => r.lab === lab && r.d && ms(r.d) >= ms(B.from)).slice(0, 4) : [last, ...R.slice(0, -1).sort((a, b) => jump(b) - jump(a))];
  const far = B.apart && big && H > 300 ? B.apart.t.replace(", ", ",\n") : "", farY = y(last.v) + 12; if (far) used.push([w - Math.max(...far.split("\n").map(tw)) * 14 - 8, farY, w, farY + 42]);
  want.forEach(r => { const X0 = x(r.d), Y0 = y(r.v), main = r === last && !lab, fs = main ? 16 : 14, nm = (r.s || r.m).replace(/ \((Mar|Nov|May|Apr|Oct) 20\d\d\)| \(early\)/, ""), v = main ? "" : fmt(B, r.v) + (B.id === "puzzles" || lab ? ", " + (months > 14 ? MON[mon(r.d)] + " " + yr(r.d) : dShort(r.d)) : ""), W0 = Math.max(tw(nm) * fs, tw(v) * fs * .94) + 4, ht = fs * (main ? 1.15 : 2.3), o = main ? 13 : 9, Yt = main && B.id === "tasks" ? y(r.hi) + 5 : Y0;
    const cand = [...(main ? [["r", X0 - W0 + 8, Yt - ht - (roomy ? 13.2 : 11.6)], ["r", X0 - W0 + 8, Yt - ht - 10.5], ["r", X0 - 11 - W0, Y0 - ht - 2], ["r", X0 - W0 + 8, Yt - ht - 15]] : []), ["r", X0 - o - W0, Y0 - fs * .8], ["r", X0 - W0 + (main ? 8 : 4), Y0 - ht - o + 2], ["l", X0 + o, Y0 + 5], ["r", X0 - o - W0, Y0 - ht * .9], ...(lab ? [["l", X0 + o, Y0 - ht - 1], ["l", X0 + o, Y0 - ht * .5], ["r", X0 - o - W0, Y0 + 3], ["l", X0 - W0 / 2, Y0 + o], ["l", X0 - W0 / 2, Y0 - ht - o]] : [])], hit = cand.find(([, a, b]) => { const q = [a, b, a + W0, b + ht]; return !clash(q) && !cutS(q); }); if (!hit) return;
    used.push([hit[1] - 3, hit[2] - 1, hit[1] + W0 + 3, hit[2] + ht + 1]); lay.append(h("div", { cls: "pt" + (main ? " main" : "") + (hit[0] === "r" ? " r" : ""), "data-d": ms(r.d), css: `left:${f1(hit[1])}px;top:${f1(hit[2])}px;width:${f1(W0)}px;font-size:${fs}px` }, h("b", {}, nm), v && h("span", {}, v))); });
  if (far) lay.append(h("span", { cls: "yl", css: `right:0;top:${f1(farY)}px;text-align:right;white-space:pre` }, far));
  plot.setAttribute("role", "img"); plot.setAttribute("aria-label", `${B.test}: records over time. ` + R.map(r => `${dFull(r.d)}, ${r.m}, ${fmt(B, r.v)}`).join(". "));
  if (!bg) tips(plot, P, B);
  /* the line draws itself, and the figure above it steps up at each record */
  if (!anim || reduce || STILL) return; const T0 = performance.now(), L0 = 2100, x0 = pts[0][0], tags = [...lay.querySelectorAll(".pt")]; tags.forEach(e => e.style.opacity = 0);
  const step1 = t => { const q = Math.max(0, Math.min(1, (t - T0 - 250) / L0)), X0 = x0 + (w - x0) * q; cr.setAttribute("width", f1(q < 1 ? X0 + 1 : w)); tags.forEach(e => { if (q === 1 || x(new Date(+e.dataset.d).toISOString().slice(0, 10)) <= X0) e.style.opacity = 1; }); if (q < 1) sweep = requestAnimationFrame(step1); };
  sweep = requestAnimationFrame(step1);
}
/* nearest dot under the finger or pointer */
function tips(plot, P, B) {
  const tip = h("div", { cls: "tipb" }); tip.style.display = "none"; plot.append(tip); const off = () => { tip.style.display = "none"; };
  const on = e => { const r = plot.getBoundingClientRect(), X0 = e.clientX - r.left, Y0 = e.clientY - r.top, n = P.map(p => [Math.hypot(p.X - X0, p.Y - Y0), p]).sort((a, b) => a[0] - b[0])[0]; if (!n || n[0] > 26) return off(); const p = n[1]; tip.replaceChildren(h("b", {}, p.r.m), h("span", {}, `${LAB(p.r.lab).name}, ${p.r.d ? dFull(p.r.d) : ""}`), h("span", {}, fmt(B, p.r.v) + (p.r.lo ? ` (${fmt(B, p.r.lo)} to ${fmt(B, p.r.hi)})` : ""))); tip.style.display = ""; const w = tip.offsetWidth; tip.style.left = Math.max(4, Math.min(r.width - w - 4, p.X - w / 2)) + "px"; tip.style.top = (p.Y > 84 ? p.Y - tip.offsetHeight - 12 : p.Y + 14) + "px"; };
  plot.addEventListener("pointermove", e => { if (e.pointerType === "mouse") on(e); }); plot.addEventListener("click", on); plot.addEventListener("pointerleave", off);
}
/* votes: one row for each lab, because this board is a snapshot and not a record over time */
function drawVotes(plot, B, w, H, big) {
  const labs = [...new Set(B.rank.map(r => r.lab))], lo = 1490, hi = 1556, m = { l: big ? 110 : 90, r: 22, t: 14, b: 28 }, X = v => m.l + (v - lo) / (hi - lo) * (w - m.l - m.r), rh = (H - m.t - m.b) / labs.length, sv = S("svg", { width: w, height: H, "aria-hidden": "true" }), lay = h("div", { cls: "pl" }), P = [];
  [1490, 1510, 1530, 1550].forEach(v => { sv.append(S("line", { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: "#C5DAE8" })); const e = S("text", { x: X(v), y: H - 8, "text-anchor": "middle", fill: "#456279", "font-size": 14 }); e.textContent = v.toLocaleString("en-GB"); sv.append(e); });
  labs.forEach((l, i) => { const Y0 = m.t + rh * (i + .5); sv.append(S("line", { x1: m.l, x2: w - m.r, y1: Y0, y2: Y0, stroke: "#C5DAE8", "stroke-width": big ? 12 : 9, "stroke-linecap": "round" })); lay.append(h("span", { cls: "vl", css: `left:0;top:${f1(Y0 - 10)}px` }, LAB(l).name)); const seen = []; B.rank.filter(r => r.lab === l).forEach(r => { let y0 = Y0; seen.forEach(s => { if (Math.abs(s[0] - X(r.v)) < 11) y0 = Y0 + (s[1] <= Y0 ? 1 : -1) * (big ? 11 : 9); }); seen.push([X(r.v), y0]); P.push({ r, X: X(r.v), Y: y0 }); sv.append(S("circle", { cx: f1(X(r.v)), cy: f1(y0), r: r === B.rank[0] ? (big ? 11 : 9) : big ? 8 : 6, fill: cardOpen === l ? "#A80F3C" : r === B.rank.find(q => q.lab === l) ? "#12324A" : "#7DADCD", stroke: "#E9F3FA", "stroke-width": 2 })); });
    const low = Math.max(...seen.map(s => s[1])), b = B.rank.find(r => r.lab === l), t = b.m, W0 = tw(t) * 14, X0 = Math.min(w - W0 - 6, Math.max(m.l, X(b.v) - W0 / 2)); lay.append(h("span", { cls: "vn", css: `left:${f1(X0)}px;top:${f1(low + (big ? 12 : 8))}px` }, t)); });
  plot.append(sv, lay); plot.setAttribute("role", "img"); plot.setAttribute("aria-label", "Arena rating by lab: " + B.rank.map(r => `${r.m} ${r.v}`).join(", ")); tips(plot, P, B);
}
/* the leaderboard */
function strip(B, r) {
  const w = 100, s = S("svg", { viewBox: `0 0 ${w} 18`, width: w, height: 18, "aria-hidden": "true" }), A = { puzzles: [0, 100], overall: [Math.min(150, r.lo || r.v), 183], tasks: [Math.log10(1), Math.log10(3700)], votes: [1485, 1555] }[B.id], q = v => 5 + Math.max(0, Math.min(1, ((B.id === "tasks" ? Math.log10(Math.max(1, v)) : v) - A[0]) / (A[1] - A[0]))) * (w - 10);
  s.append(S("line", { x1: 5, x2: w - 5, y1: 9, y2: 9, stroke: "#C5DAE8", "stroke-width": 6, "stroke-linecap": "round" }));
  if (B.id === "puzzles" || B.id === "votes") s.append(S("line", { x1: 5, x2: q(r.v), y1: 9, y2: 9, stroke: "#7DADCD", "stroke-width": 6, "stroke-linecap": "round" })); else if (r.lo) s.append(S("line", { x1: q(r.lo), x2: q(r.hi), y1: 9, y2: 9, stroke: "#B4D1E5", "stroke-width": 6, "stroke-linecap": "round" }));
  if (r.own != null) s.append(S("circle", { cx: q(r.own), cy: 9, r: 4.2, fill: "#fff", stroke: "#12324A", "stroke-width": 1.6 }));
  s.append(S("circle", { cx: q(r.v), cy: 9, r: 5, fill: "#12324A" })); return s;
}
function leaderboard(B) {
  const wrap = h("div", { cls: "lb" + (B.id === "tasks" ? " hrs" : "") }), fill = () => {
    const seen = new Set(), rows = B.rank.map((r, i) => [r, i + 1]).filter(([r]) => !perLab || (!seen.has(r.lab) && seen.add(r.lab))), cut = perLab ? 13 : 10, more = B.show || rows.length, shown = allRows ? rows.slice(0, perLab ? rows.length : more) : rows.slice(0, cut);
    wrap.replaceChildren(h("div", { cls: "seg", role: "group", "aria-label": "Rows" }, [["Every model", false], ["Best from each lab", true]].map(([t, v]) => h("button", { "aria-pressed": perLab === v, on: () => { perLab = v; allRows = false; fill(); } }, t))),
      h("ol", {}, shown.map(([r, i]) => h("li", {}, h("button", { cls: "lr", "aria-label": `${i}. ${r.m}, ${LAB(r.lab).name}, ${fmt(B, r.v)}. Open lab`, on: () => openCard(r.lab) }, h("span", { cls: "rk" }, i), h("span", { cls: "mn" }, h("b", {}, r.m), h("small", {}, LAB(r.lab).name + (r.d ? ", " + (yr(r.d) === yr(DATA.meta.asOf) ? dShort(r.d) : MON[mon(r.d)] + " " + yr(r.d)) : "") + (r.access === "open" ? ", open" : r.access === "limited" ? ", limited access" : ""))), strip(B, r), h("span", { cls: "sc" }, fmt(B, r.v)))))),
      !allRows && rows.length > cut && h("button", { cls: "more", on: () => { allRows = true; fill(); } }, more < rows.length && !perLab ? `Show the top ${more}` : `Show all ${rows.length}`)); };
  fill(); return wrap;
}
/* how far behind the best Chinese and open models are, in time */
function gapBlock() {
  const B = BD("overall"), { c, f, mo } = cnGap, o = B.rank.find(r => r.access === "open");
  return [h("h2", {}, "The gap to China"), h("p", {}, `About ${mo} ${mo === 1 ? "month" : "months"}, on this measure. China's best model is ${c.m}, from ${LAB(c.lab).name}. It scored ${fmt(B, c.v)} in ${dMonth(c.d)}. ${LAB(f.lab).name} passed that score in ${dMonth(f.d)} with ${f.m}.` + (o === c ? " It is also the best open model, one that anyone can download." : ` The best open model is ${o.m}, from ${LAB(o.lab).name}, at ${fmt(B, o.v)}.`)), h("div", { cls: "fig", "data-fig": "tracks" }),
    h("p", { cls: "src" }, "Worked out from release dates on Epoch's index. The ranges overlap, so read it as about that long. Source: ", srcEl("EPOCH"), "."), h("p", { cls: "src" }, "Anthropic says US labs are rarely more than six to 12 months ahead of China's best. Its chief executive gives rival states as a reason not to stop altogether. Sources: ", srcEl("ANTSAFE", "third risk listed"), "; ", srcEl("AMO2", "opening section"), ".")];
}
/* ---------- one lab, across all three parts ---------- */
function openCard(id, silent) {
  const l = LAB(id); if (!l) return; cardOpen = id; const n = l.node && byId[l.node], C = n && cascade(n.id), D = n ? Object.keys(C.direct).sort((a, b) => (C.direct[b][0].v || 0) - (C.direct[a][0].v || 0)) : [], back = { mode: "frontier", lab: id };
  const best = DATA.meta.boards.map(i => { const B = BD(i), r = B.rank.find(r => r.lab === id); return r && h("div", { cls: "row", role: "group" }, h("div", { cls: "a" }, h("span", {}, r.m), h("span", {}, fmt(B, r.v))), h("div", { cls: "c" }, `${B.tab}. Number ${B.rank.indexOf(r) + 1} on the list here.`)); }).filter(Boolean), mv = DATA.game.moves.filter(m => m.who === l.name), signed = ["openai", "anthropic", "google", "meta", "xai"].includes(id);
  card.replaceChildren(...[h("div", { cls: "hd" }, h("h2", {}, l.name), acts("Close", () => closeCard(), "cx")), l.of && h("p", { cls: "src" }, cap(l.of) + "."),
    h("h3", {}, "Its best models"), best,
    h("h3", {}, "Its money"), n ? [h("div", { cls: "wv" }, h("b", {}, n.v ? money(n.v) : "Not published"), n.v && h("span", {}, (n.worth.kind === "round" ? "last completed round" : "market value") + (n.name !== l.name ? " of " + n.name : ""))), n.worth && n.worth.next && h("p", { cls: "src" }, `${n.worth.next.label} in the round it is still raising.`),
      D.length > 0 && h("p", { css: "margin-top:10px" }, `If ${n.name} failed, ${D.length === 1 ? "one other company" : words(D.length) + " other companies"} would feel it directly.`), D.slice(0, 3).map(i => h("div", { cls: "row", role: "group" }, h("div", { cls: "a" }, h("span", {}, h("i", { cls: "dot d" }), byId[i].name), h("span", {}, C.direct[i][0].v ? money(C.direct[i][0].v) : "")), h("div", { cls: "c" }, C.direct[i][0].t))),
      h("button", { cls: "cta", on: () => go({ mode: "company", id: n.id, back }) }, "See it on the money map")] : h("p", { cls: "src" }, "Not on the money map. No contract, stake or value for it was found in a document that could be opened."),
    (n && n.goal || mv.length > 0 || signed) && h("h3", {}, "Its place in the game"), n && n.goal && h("p", {}, n.goal.t, " ", h("span", { cls: "src" }, srcEl(n.goal.src, n.goal.loc))), signed && h("p", {}, "Signed the White House accord of 29 September 2026. ", h("span", { cls: "src" }, srcEl("ACCORD"))), mv.map(m => h("p", {}, `${m.day || dLong(m.d)}: ${m.t[0].toLowerCase() + m.t.slice(1)} `, h("span", { cls: "src" }, srcEl(m.src, m.loc)))), n && n.helps && interp(helpHinder(n))].flat(9).filter(Boolean));
  addTerms(card); card.classList.add("on"); scrim.classList.add("on"); document.documentElement.classList.add("lock"); card.scrollTop = 0; if (!silent) { sel = { mode: "frontier", lab: id }; mark(sel); $("#cx").focus({ preventScroll: true }); } recolour();
}
function closeCard(quiet) { if (!cardOpen) return; cardOpen = null; card.classList.remove("on"); scrim.classList.remove("on"); document.documentElement.classList.remove("lock"); if (quiet) return; if (sel.mode === "frontier") { sel = { mode: "frontier", board }; mark(sel); recolour(); } }
const recolour = () => { const p = $(".plot"); if (p && view === "frontier") draw1(p, BD(board), false); };
scrim.addEventListener("click", () => closeCard());

/* ---------- the game ---------- */
const G0 = DATA.game, GS = Object.assign({}, G0.start);
const sinceAccord = () => BD("overall").rec.filter(r => ms(r.d) > ms(G0.accord));
/* two labs, each choosing to slow or race */
function solve({ P, H, B, V }) {
  const s = G0.share, u = { ss: P / 2 - B, rs: P - s * H - V, sr: -s * H - B, rr: P / 2 - H - V }, gA = u.rs - u.ss, gB = u.rr - u.sr; /* what racing gains you if the rival slows, and if the rival races */
  const all = gA > 0 && gB > 0 ? "race" : gA < 0 && gB < 0 ? "slow" : "trust"; return { u, gA, gB, all, regret: all === "race" && u.ss > u.rr };
}
function vGame(s, silent) {
  const out = h("div", { cls: "gm" }), R = sinceAccord();
  const n0 = v => (v > 0 ? "+" : v < 0 ? "\u2212" : "") + Math.abs(Math.round(v)), paint = () => {
    const q = solve(GS), { u } = q, cell = (id, t, me, him) => { const rest = (q.all === "race" && id === "rr") || (q.all === "slow" && id === "ss") || (q.all === "trust" && (id === "rr" || id === "ss")); return h("div", { cls: "ce " + id + (rest ? " rest" + (q.all === "trust" ? " half" : "") : "") }, h("b", {}, t), h("dl", {}, h("dt", {}, "You"), h("dd", {}, n0(me)), h("dt", {}, "Rival"), h("dd", {}, n0(him))), rest && h("span", { cls: "fl" }, q.all === "trust" ? "It can settle here" : "It settles here")); };
    /* arrows point the way a lab would move, with what it gains */
    const ar = (cls, g, who) => h("div", { cls: "ar " + cls + (Math.abs(g) < .05 ? " no" : g > 0 ? " fwd" : " bk") }, h("i", {}), h("span", {}, n0(Math.abs(g))));
    out.replaceChildren(h("div", { cls: "bd", role: "img", "aria-label": `Both slow: ${n0(u.ss)} each. One races while the other slows: ${n0(u.rs)} and ${n0(u.sr)}. Both race: ${n0(u.rr)} each.` }, cell("ss", "Both slow", u.ss, u.ss), ar("h1", q.gA), cell("sr", "Only you slow", u.sr, u.rs), ar("v1", q.gA), h("div", { cls: "mid" }), ar("v2", q.gB), cell("rs", "Only you race", u.rs, u.sr), ar("h2", q.gB), cell("rr", "Both race", u.rr, u.rr)),
      h("div", { cls: "vd", "aria-live": "polite" }, h("h3", {}, { race: "Both race.", slow: "Both slow.", trust: "It comes down to trust." }[q.all]), h("p", {}, q.all === "race" ? (q.regret ? `Whatever the rival does, racing leaves you better off. So both race and get ${n0(u.rr)}, when both slowing would have given ${n0(u.ss)}.` : "Racing pays more whatever the rival does, and neither side regrets it.") : q.all === "slow" ? "Whatever the rival does, slowing leaves you better off. The deal holds without trust." : "If you are sure the rival will slow, slowing is best. If you doubt it, racing is safer. A promise is enough only when both believe it.")));
    const mi = root.querySelector(".mini1"); mi.firstChild.replaceChildren(...["ss", "sr", "rs", "rr"].map(i => h("u", { cls: q.all === "race" ? (i === "rr" ? "o" : "") : q.all === "slow" ? (i === "ss" ? "o" : "") : i === "ss" || i === "rr" ? "h" : "" }))); mi.lastChild.textContent = { race: "Both race", slow: "Both slow", trust: "It comes down to trust" }[q.all];
    root.querySelectorAll("[data-pre]").forEach(b => { const p = G0.presets[+b.dataset.pre][1]; b.setAttribute("aria-pressed", ["P", "H", "B", "V"].every(k => p[k] === GS[k])); });
    root.querySelectorAll("input[data-k]").forEach(i => { if (+i.value !== GS[i.dataset.k]) i.value = GS[i.dataset.k]; i.style.setProperty("--p", GS[i.dataset.k] / i.max * 100 + "%"); i.nextSibling.textContent = GS[i.dataset.k]; });
  };
  const why = h("p", { cls: "why" }, G0.presets[0][2]);
  const lever = ([k, t, max, note]) => h("div", { cls: "lv" }, h("label", { for: "g" + k }, t), h("div", { cls: "rg" }, (() => { const i = h("input", { type: "range", id: "g" + k, "data-k": k, min: 0, max, step: 1, value: GS[k] }); i.addEventListener("input", () => { GS[k] = +i.value; why.textContent = ""; paint(); }); return i; })(), h("output", {}, GS[k])), h("p", { cls: "src" }, note, " ", (G0.leverSrc[k] || []).map((s, i) => h("span", {}, i ? "; " : "", srcEl(s[0], s[1])))));
  const ev = [...G0.moves.map(m => ({ ...m, brake: 1 })), ...BD("overall").rec.filter(r => ms(r.d) >= ms(G0.since)).map(r => ({ d: r.d, who: LAB(r.lab).name, t: `${r.m} sets a new record: ${fmt(BD("overall"), r.v)}.` }))].sort((a, b) => ms(a.d) - ms(b.d));
  const root = h("div", { cls: "pg ga" },
    h("section", { cls: "g1" }, h("h1", { cls: "gt1" }, "Race or slow"), h("p", { cls: "sum" }, "Two labs choose at the same moment, and neither can see what the other will do. That is the prisoner's dilemma. The arrows show which way each would move, and what it gains."), h("div", { cls: "pre", role: "group", "aria-label": "Set the board" }, G0.presets.map((p, i) => h("button", { "data-pre": i, on: () => { Object.assign(GS, p[1]); why.textContent = p[2]; paint(); } }, p[0]))), why, out),
    h("section", { cls: "g2" }, h("h2", {}, "Change the rules"), h("div", { cls: "mini1" }, h("i", {}), h("span", {}, "")), G0.levers.map(lever), h("p", { cls: "src" }, "This shows the logic. It is not a forecast. The points are not dollars, and the starting numbers are our own assumptions.")),
    h("section", { cls: "g3" }, h("h2", {}, "What has really happened since August"), h("div", { cls: "big3" }, h("div", {}, h("b", {}, R.length), h("span", {}, `new records since six companies signed the White House accord on ${dLong(G0.accord)}`)), h("div", {}, h("b", {}, "0"), h("span", {}, "penalties in it"))), h("ol", { cls: "tl" }, ev.map(e => h("li", { cls: e.brake ? "br1" : "rc" }, h("time", {}, e.day ? e.day.slice(0, 3) : dShort(e.d)), h("div", {}, h("b", {}, e.who), h("p", {}, e.t), e.src && h("span", { cls: "src" }, srcEl(e.src, e.loc)))))), h("p", { cls: "src" }, "Records are on Epoch's index: ", srcEl("EPOCH"), ". Squares are brakes and circles are records. We list only the brakes we have opened and read, so there may be others.")),
    h("section", { cls: "g4" }, h("h2", {}, "What one rule for everyone could do"), h("div", { cls: "bars" }, G0.paper.bars.map(([l, v, t], i) => h("div", { cls: "br" }, h("div", { cls: "bn" }, l), h("div", { cls: "bv" }, t), h("div", { cls: "bt" }, h("i", { css: `width:${v}%;background:${i === 0 ? "#12324A" : "#7DADCD"}` }))))), h("p", {}, G0.paper.t), h("p", { cls: "src" }, "Source: ", srcEl(G0.paper.src, G0.paper.loc), ".")),
    h("section", { cls: "g5" }, h("h2", {}, "The players"), h("p", {}, "What pushes each one on, and what holds it back. This is our reading, not a sourced fact."), ["openai", "anthropic", "google", "microsoft", "amazon", "meta", "spacex", "nvidia"].map(i => byId[i]).filter(n => n && n.helps).map(n => h("button", { cls: "row pl2", on: () => go({ mode: "company", id: n.id, back: { mode: "game" } }) }, h("div", { cls: "a" }, h("span", {}, n.name)), h("div", { cls: "two" }, h("div", {}, h("small", {}, "Pushes it on"), n.helps), h("div", {}, h("small", {}, "Holds it back"), n.hinders))))),
    siteFoot());
  page.replaceChildren(root); paint(); addTerms(page);
}

/* ---------- sources, updates and method ---------- */
let filter = "all";
function vSources(s, silent) {
  const B = h("div", { cls: "pg so" }), y = getY(), rows = DATA.links.filter(l => filter === "all" || l.type === filter), V = DATA.nodes.filter(n => n.worth).sort((a, b) => b.v - a.v), co = DATA.nodes.filter(n => !n.funds).length;
  const row = l => h("tr", {}, h("td", {}, l.n), h("td", {}, h("button", { cls: "tl1", on: () => go({ mode: "link", n: l.n }) }, `${name(l.from)} ${verb(l)} ${name(l.to)}`)), h("td", {}, h("div", { css: "font-weight:650" }, cap(l.amt)), h("div", { cls: "src" }, l.kind)), h("td", {}, l.period, l.exit && h("div", { cls: "src" }, "Exit: " + l.exit)), h("td", {}, STATUS[l.status]), h("td", { cls: "src" }, srcEl(l.src, l.loc), l.src2 && h("br"), l.src2 && srcEl(l.src2, l.loc2)));
  B.append(h("h1", { cls: "gt1" }, "Sources and updates"), h("p", { cls: "sum" }, "Every figure on Metriqs names the document it came from. If we could not open the document, we left the figure out."),
    h("h2", {}, "What changed"), h("ul", { cls: "f" }, DATA.changes.slice().sort((a, b) => ms(b.d) - ms(a.d)).map(c => h("li", {}, h("div", { css: "font-weight:650" }, dFull(c.d)), c.t, c.src && c.src.length > 0 && h("div", { cls: "src" }, c.src.map((k, i) => h("span", {}, i ? "; " : "", srcEl(k))))))),
    h("h2", {}, "Rules for updates"), h("ul", { cls: "f" }, [["Stories", "Each one names its sources. Where a story rests on a press report, it says so."], ["Models", "The four boards are read at their own sites. A score is changed only when two separate readings agree."], ["Money", "New filings and company statements are opened and read. A press report alone never changes a solid circle or adds a line."], ["Game", "Only statements by the labs or governments themselves, and published papers, are added."], ["Goal", "A date is added only from where it was said: an interview, an essay or a company document. Once it passes it is marked as passed, and it stays on the list."], ["Checks", "A separate check rejects any change with no source, no date or no entry in the list above. Large jumps wait for a person to look."]].map(([t, x]) => h("li", {}, h("div", { css: "font-weight:650" }, t), x))),
    h("h2", {}, "Boards"), h("ul", { cls: "f" }, DATA.meta.boards.map(i => { const b = BD(i); return h("li", {}, h("div", { css: "font-weight:650" }, `${b.tab}: ${b.test}`), `Read ${dLong(b.asOf)} ${yr(b.asOf)}. ${b.rows.length} models kept here. `, h("span", { cls: "src" }, srcEl(b.src, b.loc))); })),
    h("h2", {}, `The money map: all ${DATA.links.length} deals`), h("p", { cls: "src" }, `As of ${dFull(DATA.meta.asOf)}. Do not add these figures together: a minimum, a maximum, a stake and a guarantee cap measure different things.`),
    h("div", { cls: "flt", role: "group", "aria-label": "Filter by type" }, [["all", "All"], ["pays", "Pays"], ["owns", "Owns part of"], ["guarantees", "Guarantees"], ["funds", "Funds"], ["covers", "Insurance"]].map(([k, t]) => h("button", { "aria-pressed": filter === k, on: () => { filter = k; vSources(s, true); } }, t))),
    h("table", { cls: "t" }, h("thead", {}, h("tr", {}, ["", "Link", "Figure", "When", "Status", "Source"].map(t => h("th", { scope: "col" }, t)))), h("tbody", {}, rows.map(row))),
    h("h2", {}, "What each company is worth"), h("p", { cls: "src" }, `In billions of dollars. Listed companies: market value at each year end and on ${dLong(DATA.meta.values)} ${yr(DATA.meta.values)}, from CompaniesMarketCap, a data provider. Private companies: the last round the company announced. A blank means no figure was opened.`),
    h("div", { cls: "sx" }, h("table", { cls: "w" }, h("thead", {}, h("tr", {}, ["", ...DATA.stepShort].map(t => h("th", { scope: "col" }, t)))), h("tbody", {}, V.map(n => h("tr", {}, h("th", { scope: "row" }, h("a", { href: DATA.sources[n.worth.src].url, target: "_blank", rel: "noopener" }, n.name)), n.worth.w.map(v => h("td", {}, v == null ? "" : v >= 100 ? Math.round(v).toLocaleString("en-GB") : v.toFixed(1)))))))),
    h("p", { cls: "src" }, `The headline total uses these ${DATA.group18.length}: ` + list(DATA.group18.map(name)) + "."),
    h("h2", {}, "What we left off the map, and why"), h("ul", { cls: "f" }, DATA.failed.map(f => h("li", {}, h("div", { css: "font-weight:650" }, f[0]), f[1]))), h("h3", {}, "Checked, but left off"), h("ul", { cls: "f" }, DATA.reserve.map(f => h("li", {}, h("div", { css: "font-weight:650" }, f[0]), f[1]))),
    h("h2", {}, "How this was made"), h("p", {}, "Links come from company filings and company statements, opened and read. Where a filing and a press report differ, the filing is used. Anthropic shows the most links partly because its prospectus discloses more than private rivals have to."), h("p", {}, `Not every link is here. Many chip sales, power deals and Chinese contracts have no public dollar figure, so they are missing rather than guessed. The map covers ${co} companies and ${DATA.nodes.reduce((a, n) => a + (n.funds ? n.funds.length : 0), 0)} funds.`), h("p", {}, "Built with Claude, which is made by Anthropic. Anthropic is on the map and its models are on the boards. Boards are ordered only by the score each one publishes."), h("p", {}, "Epoch's data is used under a Creative Commons Attribution licence. This is a map of disclosed relationships and published scores. It is not investment advice, and it does not predict that any company will fail."));
  B.append(siteFoot()); page.replaceChildren(B); addTerms(page); setY(silent ? y : 0);
}

/* ---------- the goal: what AGI and ASI mean, and the dates people gave for them ---------- */
const GOAL = DATA.goal, localDay = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
/* today, or the date of the figures if the visitor's clock is behind it */
const today = () => STILL ? DATA.meta.asOf : localDay() > DATA.meta.asOf ? localDay() : DATA.meta.asOf;
const daysTo = d => Math.round((ms(d) - ms(today())) / 864e5);
const byWho = d => d.who + (d.of ? ", " + d.of : "");
/* the climb from AGI to ASI, drawn as steps */
const steps = () => h("div", { cls: "stp", role: "img", "aria-label": "Five steps from AGI to ASI. " + GOAL.steps.map(s => `${s.n}, ${s.name}: ${s.t}`).join(". ") }, GOAL.steps.map((s, i) => h("div", { cls: "s" + (i === GOAL.steps.length - 1 ? " top" : ""), css: `--i:${i + 1}` }, h("i", {}, s.n), h("b", {}, s.name), h("span", {}, s.t))));
function vGoal() {
  const D = GOAL.dates, row = d => { const left = d.due && d.exact ? daysTo(d.due) : null, gone = d.due && daysTo(d.due) < 0, tag = d.now ? "In his view" : gone ? "Date passed" : left === 0 ? "Today" : left != null && left <= 99 ? plural(left, "day left", "days left") : "";
    return h("li", { cls: (d.now ? "now" : "") + (gone ? " gone" : "") }, h("div", { cls: "w" }, h("b", {}, d.when), tag && h("em", {}, tag)), h("div", { cls: "d" }, h("strong", {}, cap(d.what)), d.node ? h("a", { cls: "by", href: urlOf("company-" + d.node), "data-go": "company-" + d.node }, byWho(d)) : h("span", { cls: "by" }, byWho(d)), h("p", {}, d.t), h("p", { cls: "src" }, srcEl(d.src, d.loc), d.src2 && h("span", {}, "; ", srcEl(d.src2, d.loc2)), "."))); };
  const fg = h("div", { cls: "fig", "data-fig": "dates" }), p = (t, c) => { const e = h("p", { cls: c || "" }); e.innerHTML = rich(t); return e; };
  page.replaceChildren(h("div", { cls: "pg go" },
    h("section", { cls: "o1" }, h("h1", { cls: "gt1" }, "When AGI is meant to arrive"), p("[[agi|AGI]] usually means AI that can do most valuable work as well as people. [[asi|ASI]] means better than everyone. No test settles either, so each date below rests on the speaker's own meaning. We make no forecast.", "sum")),
    h("section", { cls: "o2" }, fg, h("p", { cls: "note", css: "margin-top:15px" }, "Each line runs from the day someone gave the date to the day it falls due. A thick bar is a range. Red means they say it is already here.")),
    h("section", { cls: "o5" }, h("h2", {}, "The dates, one by one"), h("ol", { cls: "due" }, D.map(row))),
    h("section", { cls: "o3" }, h("h2", {}, "From AGI to ASI"), steps(), h("p", { cls: "src" }, GOAL.scale.t + " ", srcEl(GOAL.scale.src, GOAL.scale.loc), ".")),
    h("section", { cls: "o4" }, h("h2", {}, "What each one means by it"), h("ul", { cls: "f" }, DATA.claims.map(g => h("li", {}, h("div", { css: "font-weight:600" }, `${g.who}: ${g.tag}`), g.t, h("div", { cls: "src" }, srcEl(g.src, g.loc), g.src2 && h("span", {}, "; ", srcEl(g.src2, g.loc2))))))),
    h("section", { cls: "nexts" }, link("frontier", "nextl", h("b", {}, "How close the models are"), h("small", {}, `The best scores ${fmt(BD("puzzles"), lead(BD("puzzles")).v)} on puzzle games that people score 100% on.`)), link("story-contract", "nextl", h("b", {}, "When AGI left the contract"), h("small", {}, "OpenAI and Microsoft once tied money to it. The terms they published in April 2026 do not mention it."))), siteFoot())); addTerms(page); drawAll(page);
}

/* The pages made of words: the front page, the stories, the terms and the money bands. Their markup is in text.js, so the built page and the browser show the same thing. */
const TEXTPAGE = { home: s => homeHtml(s), news: s => s.id ? storyHtml(newsBy[s.id]) : newsHtml(), explained: s => s.id ? guideHtml(pieceOf(s)) : guidesHtml(), words: () => wordsHtml(), flows: () => flowsHtml() };
function vText(s) {
  const at1 = addrOf(s), built = page.dataset.at === at1, here = s.mode === "home" && $("#tbl"); if (!built && !here) { page.innerHTML = TEXTPAGE[s.mode](s); page.dataset.at = at1; }
  if (s.mode === "home") { page.dataset.at = at1; tableShow(s); if (here && here._up) return; $("#tbl")._up = 1; markNew(); }
  page.querySelectorAll("[data-tf]").forEach(e => { if (!e.firstChild) e.innerHTML = termPic(e.dataset.tf); }); drawAll(page);
}
/* the foot of every page */
const siteFoot = () => { const d = document.createElement("div"); d.innerHTML = footHtml(); return d.firstChild; };
/* the money map in small: the same places and the same scale, with no controls */
function smallMap(el, fig, moving) {
  const w = el.clientWidth, H0 = el.clientHeight; if (!w || !H0) return () => {}; const L = w / H0 > 1.06 ? LAYS.wide : LAYS.phone, P = place(L), M = DATA.nodes.filter(n => n.worth), cut = L === LAYS.wide; /* a wide panel fits the three upper levels and lets the two lower ones run off its foot */
  let b = [1e9, 1e9, -1e9, -1e9]; M.filter(n => !cut || ["models", "cloud", "chips"].includes(n.tier)).forEach(n => { const q = P[n.id]; b = [Math.min(b[0], q.x - n.rp), Math.min(b[1], q.b - n.rp * 2), Math.max(b[2], q.x + n.rp), Math.max(b[3], q.b)]; });
  const k = Math.min((w - (cut ? 36 : 8)) / (b[2] - b[0]), (H0 - (cut ? 22 : 8)) / (b[3] - b[1])), ox = (w - (b[0] + b[2]) * k) / 2, oy = cut ? 4 - b[1] * k : (H0 - (b[1] + b[3]) * k) / 2, sv = S("svg", { width: w, height: H0, viewBox: `0 0 ${w} ${H0}`, "aria-hidden": "true" }), gl = S("g", { stroke: "#12324A", "stroke-opacity": .4, fill: "none" }), gc = S("g", {}), gt = S("g", { "text-anchor": "middle", "font-weight": 700 });
  sv.append(gl, gc, gt); el.replaceChildren(sv);
  const at = i => { const n = byId[i], q = P[i]; return [q.x * k + ox, q.b * k + oy - n.r * k, n.r * k]; };
  Object.values(pairs).forEach(p => { const v = Math.max(0, ...p.ls.map(l => l.v || 0)); if (v < 20 || !byId[p.a].worth || !byId[p.z].worth) return; const a = at(p.a), z = at(p.z), dx = z[0] - a[0], dy = z[1] - a[1], d = Math.hypot(dx, dy); if (d < a[2] + z[2] + 1) return; gl.append(S("line", { x1: f1(a[0] + dx / d * a[2]), y1: f1(a[1] + dy / d * a[2]), x2: f1(z[0] - dx / d * z[2]), y2: f1(z[1] - dy / d * z[2]), "stroke-width": f1(Math.max(1, Math.min(9, v * LW * k * 1.4))) })); });
  DATA.nodes.filter(n => n.funds).forEach(n => { const q = P[n.id]; n.grid.forEach(g => { const X = (q.x + g[0]) * k + ox, Y = (q.b + g[1]) * k + oy; if (X > 2 && X < w - 2) gc.append(S("circle", { cx: f1(X), cy: f1(Y), r: f1(Math.max(1.2, DOT * .8 * k)), fill: n.id === "f_both" ? "#12324A" : "#7DADCD" })); }); });
  const C = M.map(n => { const c = S("circle", { fill: COL[n.layer][0], cx: f1(P[n.id].x * k + ox) }); gc.append(c); const R = n.r * k, fs = Math.min(17, R * .46, R * 1.72 / tw(n.name)), t = fs >= (CARD ? 7 : 8.6) ? S("text", { x: f1(P[n.id].x * k + ox), y: f1(P[n.id].b * k + oy - R + fs * .34), "font-size": f1(fs), fill: n.layer === "racing" ? "#fff" : "#12324A", "letter-spacing": "-.015em" }) : null; if (t) { t.textContent = n.name; gt.append(t); } return { n, c, b: P[n.id].b * k + oy }; });
  const put1 = t => { C.forEach(({ n, c, b }) => { const v = worthAt(n, t), r = v ? U(v) * k : 0; c.setAttribute("r", f1(r)); c.setAttribute("cy", f1(b - r)); }); if (fig) fig.textContent = money(totAt(t)); gt.style.opacity = gl.style.opacity = t > 3.6 ? Math.min(1, (t - 3.6) / .4) : 0; };
  if (!moving) { put1(4); return () => {}; } put1(0); if (fig) fig.textContent = money(totAt(4)); /* the figure is today's until the circles start to grow */
  return () => { const T0 = performance.now(), D0 = 3400; let id; const run = t => { const u = Math.min(1, (t - T0) / D0), v = u * 4, i = Math.min(3, Math.floor(v)), f = v - i; put1(u < 1 ? i + f * f * (3 - 2 * f) : 4); if (u < 1 && el.isConnected) id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); };
}

/* ---------- the menu: panels that open when you point, and one sheet on a phone ---------- */
const menuEl = $("#menu"), burger = $("#burger"), hov = matchMedia("(hover:hover) and (min-width:900px)"); let openLi = null, tIn = 0, tOut = 0;
const pvDraw = li => li.querySelectorAll("[data-pv]").forEach(f => drawFig(f, true));
function setMenu(li) {
  if (openLi === li) return; if (openLi) { openLi.classList.remove("open"); openLi.querySelector(".dd").setAttribute("aria-expanded", "false"); } openLi = li;
  if (li) { li.classList.add("open"); li.querySelector(".dd").setAttribute("aria-expanded", "true"); pvDraw(li); } document.documentElement.classList.toggle("drops", !!li);
}
function setSheetMenu(on) { document.documentElement.classList.toggle("nav", on); burger.setAttribute("aria-expanded", on); burger.firstChild.textContent = on ? "Close" : "Menu"; page.inert = on; if (on) menuEl.querySelectorAll("li[data-menu]").forEach(pvDraw); }
function closeMenus() { clearTimeout(tIn); clearTimeout(tOut); setMenu(null); if (document.documentElement.classList.contains("nav")) setSheetMenu(false); hideTip(); }
menuEl.querySelectorAll("li[data-menu]").forEach(li => {
  const b = li.querySelector(".dd");
  li.addEventListener("pointerenter", e => { if (!hov.matches || e.pointerType !== "mouse") return; clearTimeout(tOut); clearTimeout(tIn); tIn = setTimeout(() => setMenu(li), openLi ? 0 : 90); });
  li.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; clearTimeout(tIn); clearTimeout(tOut); tOut = setTimeout(() => setMenu(null), 200); });
  b.addEventListener("click", () => setMenu(openLi === li ? null : li));
  li.addEventListener("focusout", e => { if (openLi === li && e.relatedTarget && !li.contains(e.relatedTarget)) setMenu(null); });
});
burger.addEventListener("click", () => setSheetMenu(!document.documentElement.classList.contains("nav")));
document.addEventListener("pointerdown", e => { if (openLi && !openLi.contains(e.target)) setMenu(null); });

/* ---------- a word with a dotted line: its meaning fades in beside it and dissolves when you move away ---------- */
const tipE = h("div", { id: "tip", role: "tooltip" }); document.body.append(tipE); let tipFor = null, tShow = 0, tHide = 0, tipAt = 0;
function showTip(a, px) {
  clearTimeout(tHide); clearTimeout(tShow); const k = a.dataset.term, q = DATA.glossary[k]; if (!q || tipFor === a) return; if (tipFor) tipFor.removeAttribute("aria-describedby"); tipFor = a; tipAt = performance.now(); a.setAttribute("aria-describedby", "tip");
  tipE.innerHTML = `<i>${termPic(q.fig)}</i><b>${esc(q.t)}</b><p>${esc(q.x)}</p>${q.to ? arw(q.to, "See it at work") : ""}`;
  const R = [...a.getClientRects()], r = R.find(z => px != null && px >= z.left - 2 && px <= z.right + 2) || R[0], w = tipE.offsetWidth, hh = tipE.offsetHeight, m = 12, below = innerHeight - r.bottom - 10 >= hh + 4, above = r.top - 10 - headH() >= hh + 4, up = !below && (above || r.top - headH() > innerHeight - r.bottom), x = Math.max(m, Math.min(innerWidth - w - m, r.left + r.width / 2 - w / 2));
  tipE.style.left = f1(x + scrollX) + "px"; tipE.style.top = f1((up ? r.top - hh - 10 : r.bottom + 10) + scrollY) + "px"; tipE.style.setProperty("--tx", f1(r.left + r.width / 2 - x) + "px"); tipE.classList.toggle("below", !up); tipE.classList.add("on");
}
function hideTip() { clearTimeout(tShow); clearTimeout(tHide); if (!tipFor) return; tipFor.removeAttribute("aria-describedby"); tipFor = null; tipE.classList.remove("on"); }
/* on the map and the chart pages, the first use of a hard word gets its dotted line */
const TRIG = [["neocloud", /\bneoclouds?\b/i], ["guarantee", /\bguarante(?:es|ed|e)\b/i], ["compute", /\bcompute\b/], ["asi", /\b(?:superintelligence|super intelligence|ASI)\b/i], ["agi", /\bAGI\b/], ["prospectus", /\bprospectus\b/i], ["frontier", /\bfrontier\b/i], ["gigawatt", /\bgigawatts?\b|\b\d[\d.,]*GW\b/], ["orderbook", /\border book\b/i], ["tenq", /\b10-Q\b/], ["marketvalue", /\bmarket value\b/i], ["training", /\btraining run\b/], ["openmodel", /\bopen model\b/], ["prisoners", /\bprisoner's dilemma\b/i], ["epoch", /\bEpoch's index\b/], ["safetycase", /\bsafety case\b/], ["datacentre", /\bdata centres?\b/i]];
function addTerms(root) {
  const done = new Set([...root.querySelectorAll(".term")].map(a => a.dataset.term)), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("a,button,h1,h2,h3,summary,label,dt,svg,footer,.src,.note,.tag") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), all = []; while (walk.nextNode()) all.push(walk.currentNode);
  all.forEach(n => { for (let t = n; t;) { let hit = null; TRIG.forEach(([k, r]) => { const m = !done.has(k) && r.exec(t.data); if (m && (!hit || m.index < hit[1].index)) hit = [k, m]; }); if (!hit) break; const w = t.splitText(hit[1].index); t = w.splitText(hit[1][0].length); done.add(hit[0]); w.replaceWith(h("a", { cls: "term", "data-term": hit[0], href: HREF("words") }, w.data)); } });
}
document.addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const a = e.target.closest(".term"); if (a) { clearTimeout(tHide); clearTimeout(tShow); if (a !== tipFor) tShow = setTimeout(() => showTip(a, e.clientX), 110); } else if (e.target.closest("#tip")) clearTimeout(tHide); else { clearTimeout(tShow); if (tipFor) { clearTimeout(tHide); tHide = setTimeout(hideTip, 170); } } });
document.addEventListener("click", e => { const a = e.target.closest(".term"); if (a) { e.preventDefault(); if (tipFor === a && performance.now() - tipAt > 350) hideTip(); else showTip(a, e.clientX); return; } if (tipFor && !e.target.closest("#tip")) hideTip(); });
document.addEventListener("focusin", e => { const a = e.target.closest(".term"); if (a) showTip(a); else if (tipFor && !e.target.closest("#tip")) hideTip(); });
addEventListener("scroll", () => { if (tipFor && !hov.matches && performance.now() - tipAt > 400) hideTip(); }, { passive: true });
addEventListener("keydown", e => { if (e.key !== "Escape") return; if (tipFor) { e.stopImmediatePropagation(); return hideTip(); } if (openLi) { const b = openLi.querySelector(".dd"); e.stopImmediatePropagation(); setMenu(null); return b.focus(); } if (document.documentElement.classList.contains("nav")) { e.stopImmediatePropagation(); setSheetMenu(false); burger.focus(); } }, true);

/* ---------- share: the phone's own share sheet, or a copied address ---------- */
async function shareNow(b, say) { const url = PATHS ? location.origin + pathOf(atAddr) : "https://metriqs.io" + pathOf(atAddr); try { if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); b.textContent = "Address copied"; setTimeout(() => b.textContent = say, 1800); } } catch (err) {} }
document.addEventListener("click", e => { const b = e.target.closest("[data-share]"); if (b) shareNow(b, "Share this story"); });

/* ---------- a picture to share, drawn here from what is on the page, so the two always match ---------- */
const PICW = 540, PICH = 675; /* saved at twice this size, the tall shape that phones show largest */
const FONTOF = f => f || TXT;
/* copy a drawing onto a canvas: only the few shapes our drawings use */
function inkOn(c, n, up) {
  if (n.nodeType !== 1) return; const s = Object.assign({}, up), a = k => n.getAttribute(k), num = (k, d) => a(k) == null ? d || 0 : +a(k); ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "font-size", "font-weight", "font-family", "text-anchor", "paint-order", "letter-spacing"].forEach(k => { if (a(k) != null) s[k] = a(k); });
  c.save(); if (a("opacity") != null) c.globalAlpha *= +a("opacity");
  (a("transform") || "").replace(/(\w+)\(([^)]*)\)/g, (_, f, v) => { const q = v.split(/[ ,]+/).map(Number); if (f === "translate") c.translate(q[0], q[1] || 0); if (f === "scale") c.scale(q[0], q[1] == null ? q[0] : q[1]); if (f === "rotate") { c.translate(q[1] || 0, q[2] || 0); c.rotate(q[0] * Math.PI / 180); c.translate(-(q[1] || 0), -(q[2] || 0)); } });
  const line = () => { c.strokeStyle = s.stroke; c.lineWidth = +s["stroke-width"] || 1; c.setLineDash((s["stroke-dasharray"] || "none") === "none" ? [] : s["stroke-dasharray"].split(/[ ,]+/).map(Number)); c.lineCap = s["stroke-linecap"] || "butt"; c.lineJoin = s["stroke-linejoin"] || "miter"; };
  const paint = p => { if (s.fill !== "none") { c.fillStyle = s.fill || "#000"; c.fill(p); } if (s.stroke && s.stroke !== "none") { line(); const g = c.globalAlpha; c.globalAlpha = g * num("stroke-opacity", 1); c.stroke(p); c.globalAlpha = g; } }, t = n.tagName, P = new Path2D();
  if (t === "g" || t === "svg") [...n.childNodes].forEach(k => inkOn(c, k, s));
  else if (t === "rect") paint(boxP(num("x"), num("y"), num("width"), num("height"), num("rx")));
  else if (t === "circle") { P.arc(num("cx"), num("cy"), num("r"), 0, 7); paint(P); } else if (t === "ellipse") { P.ellipse(num("cx"), num("cy"), num("rx"), num("ry"), 0, 0, 7); paint(P); }
  else if (t === "line") { P.moveTo(num("x1"), num("y1")); P.lineTo(num("x2"), num("y2")); paint(P); } else if (t === "path") paint(new Path2D(a("d")));
  else if (t === "text") {
    c.font = `${s["font-weight"] || 500} ${s["font-size"] || 16}px ${FONTOF(s["font-family"])}`; c.textAlign = { middle: "center", end: "right" }[s["text-anchor"]] || "left"; c.fillStyle = s.fill || "#000"; if ("letterSpacing" in c && s["letter-spacing"]) c.letterSpacing = f1(parseFloat(s["letter-spacing"]) * s["font-size"]) + "px";
    let y = num("y"); (n.children.length ? [...n.children] : [n]).forEach(k => { const x = k === n ? num("x") : +(k.getAttribute("x") || a("x")); if (k !== n) y += +(k.getAttribute("dy") || 0); if (s["paint-order"] === "stroke" && s.stroke) { line(); c.strokeText(k.textContent, x, y); } c.fillText(k.textContent, x, y); });
  }
  c.restore();
}
function boxP(x, y, w, h0, r) { const p = new Path2D(), q = Math.min(r || 0, w / 2, h0 / 2); p.moveTo(x + q, y); p.arcTo(x + w, y, x + w, y + h0, q); p.arcTo(x + w, y + h0, x, y + h0, q); p.arcTo(x, y + h0, x, y, q); p.arcTo(x, y, x + w, y, q); p.closePath(); return p; }
const word = (c, t, x, y, s, w, col, al, f) => { c.font = `${w} ${s}px ${FONTOF(f)}`; c.textAlign = al || "left"; c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; };

/* the table itself: felt, lines, name plates, cards and chips */
function tableOn(c, view, seat, w) {
  const was = [TS.view, TS.seat, TS.rot]; TS.view = view; TS.seat = seat || ""; TS.rot = seatIx(seat || TB.front.seat || SEATS[0].id); const G = geomT(w), P = {}, base = S("g", {}), ov = S("g", {}); SEATS.forEach((s, i) => P[s.id] = ringAt(G, mod9(i - TS.rot))); feltOn(base, G); OVER[view](ov, P, G); inkOn(c, base); inkOn(c, ov);
  const chips = (n, x, y) => { for (let i = 0; i < n; i++) { c.fillStyle = FT0.gold; c.fill(boxP(x, y - 4 - i * 5, 18, 4, 1.5)); } }, gone = view === "contagion" && seat;
  SEATS.forEach(s => {
    const p = P[s.id], x = p[0] - G.pw / 2, y = p[1] - G.ph / 2, m = markOf(s), foot1 = atFoot(s.id), out = gone && s.id === seat, st = m[3], bad = out || st === "hit"; c.save(); if (st === "safe") c.globalAlpha = .6;
    if (!foot1) TB.layers.forEach((l, k) => { const q = s.hand[l.id][0], x1 = x + 8 + k * 15, y1 = y - 17; c.lineWidth = 1.5; if (q === "own") { c.fillStyle = "#fff"; c.fill(boxP(x1, y1, 12, 19, 2)); } else { c.strokeStyle = q === "soon" ? "#fff" : "#6F93AB"; c.stroke(boxP(x1 + .75, y1 + .75, 10.5, 18, 2)); if (q === "soon") { c.fillStyle = "#fff"; c.fill(new Path2D(`M${x1 + 12} ${y1}v18h-12z`)); } } });
    if (out) c.globalAlpha = .3; chips(Math.max(1, Math.round(s.cash.v / TB.chip)), foot1 ? x + G.pw + 10 : x + G.pw - 26, foot1 ? y + G.ph - 4 : y); c.globalAlpha = st === "safe" ? .6 : 1;
    c.fillStyle = bad ? "#4A1530" : "#0A2233"; const bp = boxP(x, y, G.pw, G.ph, 6); c.fill(bp); c.lineWidth = 1.5; c.strokeStyle = bad || st === "nxt" ? FT0.clar : seat === s.id ? FT0.gold : "#3B6480"; c.setLineDash(st === "nxt" ? [4, 3] : []); c.stroke(bp); c.setLineDash([]);
    const nw = word(c, oneName(s), x + 8, y + 18, 17, 700, "#fff", "left", HED); if (out) { c.fillRect(x + 8, y + 11, nw, 2); } word(c, coName(s.id), x + 8, y + 36, 14, 400, "#B9D3E4"); word(c, m[0], x + G.pw - 8, y + 36, 14, 700, m[2] ? FT0.clar : "#fff", "right");
    if (s.kind === "dealer") { c.fillStyle = "#fff"; const q = new Path2D(); q.arc(x + G.pw - 17, y + 13, 10, 0, 7); c.fill(q); word(c, "D", x + G.pw - 17, y + 18, 14, 700, "#12324A", "center", HED); } c.restore();
  });
  const s = footSeat(), x0 = w / 2 - (G.hw * 5 + 20) / 2; c.save(); if (gone) c.globalAlpha = .35;
  TB.layers.forEach((l, k) => { const q = s.hand[l.id][0], x = x0 + k * (G.hw + 5), y = G.handY, p = boxP(x, y, G.hw, G.hh, 6), own = q === "own"; c.fillStyle = own ? "#fff" : "#0F2E43"; c.fill(p); if (q === "soon") { c.save(); c.clip(p); c.fillStyle = "#3B6480"; c.fill(new Path2D(`M${x + G.hw} ${y + 18}v${G.hh}h${-G.hw}z`)); c.restore(); } if (!own) { c.lineWidth = 1.5; c.strokeStyle = q === "soon" ? "#fff" : "#6F93AB"; c.stroke(p); }
    c.save(); c.translate(x + 7, y + 7); c.scale(.92, .92); const ic = new Path2D(LICON[l.id]); c.strokeStyle = c.fillStyle = own ? "#12324A" : "#B9D3E4"; c.lineWidth = 2; c.lineCap = c.lineJoin = "round"; if (l.id === "power") c.fill(ic); c.stroke(ic); c.restore(); word(c, l.n, x + 7, y + G.hh - 25, 14, 700, own ? "#12324A" : "#fff"); word(c, TB.held[q][0], x + 7, y + G.hh - 9, 14, 400, own ? "#12324A" : "#B9D3E4"); });
  c.restore(); [TS.view, TS.seat, TS.rot] = was; return G.h;
}
/* a headline in even lines: each sentence on its own line when they fit, and no word left alone at the end */
function evenT(t, max, z) {
  const S1 = t.split(/(?<=[.?!]) (?=[A-Z])/), one = q => { let L = wrapT(q, max, z, 700, HED); for (let w = max - 8; L.length > 1 && w > max * .5; w -= 8) { const M = wrapT(q, w, z, 700, HED); if (M.length > L.length || M.some(l => tws(l, z, 700, HED) > max)) break; L = M; } return L; }; const A = S1.flatMap(one), B = one(t); return A.length <= B.length ? A : B;
}
/* the whole picture for one address */
async function drawPic(x, v) {
  const s = parse(x), n = pieceOf(s), c1 = s.seat && seatBy[s.seat], vw = viewBy[v || s.view || TB.front.view]; await Promise.all([document.fonts.load("700 30px Besley"), document.fonts.load('400 14px "Schibsted Grotesk"'), document.fonts.load('700 14px "Schibsted Grotesk"')]).catch(() => 0);
  const e = document.createElement("canvas"); e.width = PICW * 2; e.height = PICH * 2; const c = e.getContext("2d"); c.scale(2, 2); c.fillStyle = "#12324A"; c.fillRect(0, 0, PICW, PICH); c.textBaseline = "alphabetic";
  const m = 24, q = n ? whenOf(n) : c1 ? `${c1.boss}, ${coName(c1.id)}` : vw.q, t = n ? n.title : c1 ? ANSWER[vw.id](c1).h : viewH(vw), sizes = [[36, 40], [32, 36], [29, 33], [26, 30]], fit = sizes.find(([z]) => evenT(t, PICW - m * 2, z).length <= (z > 30 ? 2 : 3)) || sizes[3], L = evenT(t, PICW - m * 2, fit[0]);
  c.save(); c.translate(m, 19); c.scale(.75, .75); c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 4.6; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D("M4 26V20H12V13H20V7H25")); const dt = new Path2D(); dt.arc(26, 7, 4.6, 0, 7); c.fill(dt); c.restore(); word(c, "Metriqs", m + 31, 39, 23, 700, "#fff", "left", HED); word(c, longDate(DATA.meta.asOf), PICW - m, 38, 14, 400, "#B9D3E4", "right");
  word(c, q, m, 74, 16, 400, "#B9D3E4"); let y = 82 + fit[0]; L.forEach(l => { word(c, l, m, y, fit[0], 700, "#fff", "left", HED); y += fit[1]; }); y -= fit[1] - 16;
  const say = n ? n.sum : c1 && vw.key2 || vw.key, foot = wrapT(say, n ? PICW - m * 2 : 392, n ? 19 : 14, 400), lh = n ? 26 : 18, y1 = PICH - 22 - (n ? 34 : 0) - (foot.length - 1) * lh, room = y1 - (n ? 40 : 26) - y;
  if (n) { const r = FIG[n.fig || "table"](PICW - m * 2, n, DK, { mini: false, h: 0 }); if (r) { const k = Math.min(1, room / r.h); c.save(); c.translate(m + (PICW - m * 2) * (1 - k) / 2, y + Math.max(8, (room - r.h * k) / 2)); c.scale(k, k); inkOn(c, r.g); c.restore(); } }
  else { const h1 = geomT(PICW).h, k = Math.min(1, room / h1); c.save(); c.translate(PICW * (1 - k) / 2, y + (room - h1 * k) / 2); c.scale(k, k); tableOn(c, vw.id, s.seat, PICW); c.restore(); }
  foot.forEach((l, i) => word(c, l, m, y1 + i * lh, n ? 19 : 14, 400, n ? "#fff" : "#B9D3E4")); word(c, "metriqs.io", PICW - m, PICH - 22, 19, 700, "#fff", "right"); return e;
}
/* the phone's own share sheet when there is one. Otherwise the picture opens, ready to save */
let picE = null;
async function sharePic(b) {
  const x = b.dataset.pic, v = b.dataset.v, say = b.textContent; b.textContent = "Drawing"; let blob; try { const e = await drawPic(x, v); blob = await new Promise(r => e.toBlob(r, "image/png")); } finally { b.textContent = say; } if (!blob) return;
  const f = new File([blob], `metriqs-${x}${v && !x.startsWith("news") && !x.endsWith(v) ? "-" + v : ""}.png`, { type: "image/png" });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: xText(x, v) + "\n\nhttps://metriqs.io" + pathOf(x) }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const u = URL.createObjectURL(blob); if (picE) picE.remove(); picE = h("dialog", { id: "pic", "aria-label": "Picture to share" }, h("img", { src: u, alt: xText(x, v), width: PICW, height: PICH }), h("div", { cls: "shr" }, h("a", { cls: "x", href: u, download: f.name }, "Save the picture"), h("a", { cls: "x", href: xLink(x, v), target: "_blank", rel: "noopener" }, "Post on X"), h("button", { cls: "x", type: "button", on: () => picE.close() }, "Close")), h("p", { cls: "note" }, "On a phone, press and hold the picture to save it."));
  picE.addEventListener("close", () => { URL.revokeObjectURL(u); picE.remove(); picE = null; }); picE.addEventListener("click", e => { if (e.target === picE) picE.close(); }); document.body.append(picE); picE.showModal();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-pic]"); if (b) sharePic(b); });

/* ---------- preview cards: the picture X and other sites show beside a link. Only drawn when tools/cards.py asks for them ---------- */
const labBoard = l => DATA.meta.boards.map(BD).find(B => B.id !== "votes" && B.rank.some(r => r.lab === l)) || BD("votes");
function cardView(x) {
  const s = parse(x), m = metaOf(x), n = s.mode === "company" && byId[s.id], l = s.mode === "link" && byN[s.n], q0 = pieceOf(s), P = BD(s.board || DATA.meta.open), art = h("div", { cls: "ca" });
  if (s.mode === "home") {
    const v = viewBy[s.view || TB.front.view], c1 = s.seat && seatBy[s.seat], t = c1 ? ANSWER[v.id](c1).h : viewH(v), W1 = 330, room = c1 && v.id !== "contagion" ? 96 : 168; let F = 36; while (F > 18 && evenT(t, W1, F).length * F * 1.1 > room) F -= 1;
    document.body.classList.add("cardm"); page.replaceChildren(); document.body.append(h("div", { cls: "cv tcard" + (c1 && v.id !== "contagion" ? " withh" : "") }, h("div", { cls: "felt", id: "felt" }), h("div", { cls: "tct" }, h("div", { cls: "cb" }, $(".brand svg").cloneNode(true), "Metriqs"), h("p", {}, c1 ? `${c1.boss}, ${coName(c1.id)}` : v.q), h("strong", { css: `font-size:${F}px` }, evenT(t, W1, F).map((l, i) => [i ? h("br") : null, l])))));
    buildT(); TS.view = v.id; TS.seat = s.seat || ""; TS.rot = seatIx(s.seat || TB.front.seat || SEATS[0].id); paintT(); return;
  }
  document.body.classList.add("cardm"); const onMap = !PAGES[s.mode]; document.body.classList.toggle("onmap", onMap);
  let big = "", t = m.t, d = "";
  if (q0) { t = q0.title; d = q0.when; }
  else if (s.mode === "news") { t = "The race to AGI: what happened, and why"; }
  else if (s.mode === "explained") { t = "The AI race, explained"; d = "How it is paid for, in plain words"; }
  else if (s.mode === "words") { t = "The words of the AI race, in plain English"; }
  else if (s.mode === "flows") { t = "Money in, money out"; d = "Who funds OpenAI and Anthropic, and who they pay"; }
  else if (s.mode === "frontier" && !s.lab) { big = fmt(P, lead(P).v); t = { puzzles: "The best AI score on puzzles people clear", overall: "The best AI model on Epoch's index", tasks: "How long a job AI can finish", votes: "The AI model people prefer" }[P.id]; d = lead(P).m.replace(" (early)", ""); }
  else if (s.lab) { t = LAB(s.lab).name; const B = labBoard(s.lab), q = B.rank.find(r => r.lab === s.lab); d = `${q.m}: ${fmt(B, q.v)} on ${WB[B.id]}`; }
  else if (n) { const c = Object.keys(cascade(n.id).direct).length; d = n.funds ? "Named in the labs' 2026 rounds, or in Anthropic's prospectus" : c ? `If it failed, ${c === 1 ? "one other" : c + " others"} would feel it directly` : n.v ? `Worth ${money(n.v)}` : ""; }
  else if (l) { big = l.amt.length < 22 ? cap(l.amt) : ""; t = `${name(l.from)} ${verb(l)} ${name(l.to)}`; d = big ? STATUS[l.status] : cap(l.amt); }
  else if (s.mode === "map" || s.mode === "worth") { big = money(DATA.totals[4]); t = s.mode === "map" ? "The money behind AGI, drawn to scale" : m.t; d = `Up from ${money(DATA.totals[0])} at the end of 2022`; }
  else if (s.mode === "game") { t = "Race or slow"; d = "The game the AI labs are in"; }
  else if (s.mode === "goal") { t = "The dates given for AGI"; d = `${cap(words(DATA.goal.dates.length))} of them, each traced to where it was said`; }
  else if (s.mode === "group" || s.mode === "level") d = "Part of the money map"; else if (s.mode === "story") d = "A story from the money map";
  /* the title takes the largest size that fits its column */
  const W0 = q0 ? 292 : 198, tb = w => tws(w, 100, 700, HED) / 100, ws = t.split(" "), linesAt = F => { let c = 1, w = 0; ws.forEach(q => { const a = tb(q) * F; if (w && w + a + F * .26 > W0) { c++; w = a; } else w += (w ? F * .26 : 0) + a; }); return c; }; let F = big ? 25 : 38; const room = big ? 122 : q0 ? 196 : 176; while (F > 14 && (Math.max(...ws.map(q => tb(q) * F)) > W0 || linesAt(F) * F * 1.06 > room)) F -= .5;
  document.body.append(h("div", { cls: "cv" + (q0 ? " story1" : "") }, h("div", { cls: "cl" }, h("div", { cls: "cb" }, $(".brand svg").cloneNode(true), "Metriqs"), h("div", { cls: "cm" }, big && h("b", { css: `font-size:${f1(Math.min(52, W0 / tb(big) * .98))}px` }, big), h("strong", { css: `font-size:${F}px` }, t), d && h("p", {}, d))), art));
  if (onMap) { layout(); go(s, true); fitAll(true); if (hl) { const v = s.mode === "company" ? [s.id, ...Object.keys(hl.hit)] : hl.focus.size ? [...hl.focus] : null; if (s.mode === "group") { hl.ghost = null; gatherTo(""); fitIds(v, 3, 30); } else if (s.mode !== "level" && v) fitIds(v, 4.2, 26); } draw(); return; }
  if (s.mode === "frontier") { const p = h("div", { cls: "plot" }); art.append(p); if (s.lab) { cardOpen = s.lab; draw1(p, labBoard(s.lab), false); } else draw1(p, P, false); return; }
  if (s.mode === "words") { art.classList.add("tiles4"); art.innerHTML = ["level", "loop", "board", "guarantee"].map(termPic).join(""); return; }
  if (s.mode === "sources") { smallMap(art, null, false); return; }
  const f = h("div", { cls: "fig mini", "data-fig": q0 ? q0.fig || "table" : { news: "lead", explained: "cover", flows: "flow", game: "board", goal: "dates" }[s.mode], "data-id": q0 ? (s.mode === "explained" ? "explained-" : "") + q0.id : "" }); if (s.mode === "flows") art.classList.add("dk", "deep"); art.append(f); drawFig(f, true);
}

/* ---------- start ---------- */
if (CARD) cardView(here()); else {
  const y = PATHS && history.state && history.state.y; layout(); go(withView(here(), PATHS ? history.state : null), true); if (y && view !== "money") setY(y); /* a reload keeps its place */
  if (PATHS) addEventListener("pagehide", () => { try { history.replaceState({ ...history.state, y: view === "money" ? 0 : getY() }, ""); } catch (e) {} });
}

})();
