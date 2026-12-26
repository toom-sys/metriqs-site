/* Metriqs. All figures live in the files under data/. This code only draws them. */
(async () => {
  let DATA; const wait = document.getElementById("wait"), late = setTimeout(() => wait.hidden = false, 900);
  try { const r = await fetch(window.METRIQS_DATA); if (!r.ok) throw new Error("data " + r.status); DATA = await r.json(); }
  catch (e) { clearTimeout(late); wait.hidden = false; wait.textContent = "The figures did not load. Refresh the page to try again."; throw e; }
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
const VDATE = longDate(DATA.meta.values); DATA.steps = [...DATA.steps.slice(0, 4), VDATE];
DATA.totals = [0, 1, 2, 3, 4].map(i => Math.round(DATA.group18.reduce((a, k) => a + (byId[k].worth.w[i] || 0), 0) * 10) / 10);
DATA.links.forEach(l => { const s = l.stake; if (s && s.of) { s.v = Math.round(s.v * byId[s.of].worth.w[4] / s.ref / 10) * 10; s.t = `Worth about ${money(s.v)} at ${byId[s.of].name}'s price on ${VDATE}, worked out for this map.`; } });
DATA.nodes.forEach(n => { const s = n.worth && n.worth.kind === "market" && n.worth.steps && n.worth.steps[n.worth.steps.length - 1]; if (s && s[2] === "Market value") { s[0] = VDATE.replace(/^(\d+ \w{3})\w*/, "$1"); s[1] = n.worth.w[4]; } });
for (const k in DATA.sources) if (/^W_/.test(k)) DATA.sources[k].date = "market value at close, " + VDATE.replace(/^(\d+ \w{3})\w*/, "$1");
{
  const at = (k, i) => k.split("+").reduce((a, q) => a + (byId[q].worth.w[i] || 0), 0), live = t => t.replace(/\{(added|date|tot:\d|w:[\w]+(?::\d)?|chg:[\w+]+:\d)\}/g, (_, q) => { const [a, k, i] = q.split(":"); return a === "date" ? VDATE : a === "added" ? "$" + Math.round((DATA.totals[4] - DATA.totals[0]) / 1000) + "tn" : a === "tot" ? money(DATA.totals[+k]) : a === "w" ? money(at(k, i == null ? 4 : +i)) : (d => (d < 0 ? "fallen by " : "risen by ") + money(Math.abs(d)))(at(k, 4) - at(k, +i)); });
  const walk = o => { for (const k in o) if (typeof o[k] === "string") o[k] = live(o[k]); else if (o[k] && typeof o[k] === "object") walk(o[k]); }; [DATA.stories, DATA.nodes, DATA.links, DATA.game].forEach(walk);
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
const LW = .034; /* map units of line width for each $1bn */
const f1 = v => Math.round(v * 10) / 10;
const VERB = { pays: "pays", owns: "owns part of", guarantees: "guarantees", funds: "funds" };
const verb = l => l.supply ? "buys from" : l.type === "covers" ? (l.from === "marsh" ? "advises" : "insures customers of") : VERB[l.type];
const STATUS = { signed: "Signed", held: "Stake held", conditional: "Signed, conditional", statement: "Company statement", announced: "Announced" };

/* Addresses. Every view has a plain name, such as company-nvidia. On metriqs.io that becomes /company/nvidia/. In a private preview it sits after the #. */
const addrOf = s => s.mode === "company" ? "company-" + s.id : s.mode === "link" ? "link-" + s.n : s.mode === "group" ? "group-" + s.id : s.mode === "level" ? "level-" + s.id : s.mode === "story" ? "story-" + DATA.stories[s.i].id : s.mode === "map" ? "money" : s.mode === "help" ? "reading" : s.mode === "frontier" ? (s.lab ? "lab-" + s.lab : s.board && s.board !== DATA.meta.open ? "frontier-" + s.board : "frontier") : s.mode;
/* the reverse. An unknown name opens the home page. */
function parse(x) {
  const j = x.indexOf("-"), a = j < 0 ? x : x.slice(0, j), b = j < 0 ? "" : x.slice(j + 1);
  if (a === "company" && byId[b]) return { mode: "company", id: b }; if (a === "link" && byN[b]) return { mode: "link", n: +b }; if (a === "group" && DATA.groups[b]) return { mode: "group", id: b }; if (a === "level" && DATA.tiers.some(t => t[0] === b)) return { mode: "level", id: b };
  if (a === "story") { const i = DATA.stories.findIndex(s => s.id === b); if (i >= 0) return { mode: "story", i }; } if (a === "lab" && DATA.labs[b]) return { mode: "frontier", lab: b }; if (a === "frontier" && (!b || DATA.boards[b])) return { mode: "frontier", board: b || DATA.meta.open };
  if (!b) { if (a === "money") return { mode: "map" }; if (a === "reading") return { mode: "help" }; if (["stories", "worth", "game", "goal", "sources"].includes(a)) return { mode: a }; } return { mode: "home" };
}
/* every address the site has, the main pages first */
const allAddrs = () => ["home", "frontier", ...DATA.meta.boards.filter(b => b !== DATA.meta.open).map(b => "frontier-" + b), "money", "game", "goal", "sources", "stories", "worth", "reading", ...DATA.tiers.map(t => "level-" + t[0]), ...Object.keys(DATA.groups).map(g => "group-" + g), ...DATA.nodes.map(n => "company-" + n.id), ...DATA.stories.map(s => "story-" + s.id), ...Object.keys(DATA.labs).map(l => "lab-" + l), ...DATA.links.map(l => "link-" + l.n)];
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
    case "home": return { t: "The race to AGI, measured", d: "How good the AI models are, who pays for them, and why it is hard to slow down. Every figure names its source." };
    case "frontier": {
      if (s.lab) { const l = DATA.labs[s.lab], b = DATA.meta.boards.map(i => [DATA.boards[i], DATA.boards[i].rows.filter(r => r.lab === s.lab).sort((p, q) => q.v - p.v)[0]]).filter(q => q[1]); return { t: `${l.name}: its models, its money and its place in the race`, d: "Best scores: " + wJoin(b.map(([B, r]) => `${r.m} at ${wScore(B, r.v)} on ${WB[B.id]}`)) + "." }; }
      const B = DATA.boards[s.board || DATA.meta.open], L = wTop(B.id); return { t: B.id === "puzzles" ? "How good the best AI models are now" : { overall: "Which AI model is best overall", tasks: "How long a task AI can finish", votes: "Which AI model people prefer" }[B.id], d: `${L.m} leads ${WB[B.id]} with ${wScore(B, L.v)}. ` + (B.id === "puzzles" ? "People score 100%. In June the best was " + wFirst(P).v + "%." : "The full leaderboard, and how the record has moved.") }; }
    case "map": return { t: `The money behind AGI: ${money(DATA.totals[4])}, drawn to scale`, d: `${DATA.nodes.filter(n => !n.funds).length} companies, 52 funds and ${DATA.links.length} contracts, stakes and guarantees between them. Pick one to see who it would hit.` };
    case "game": return { t: "Race or slow: the game the AI labs are in", d: "Two labs choose at the same moment. Move the levers and see when both would slow down, and when neither will." };
    case "goal": return { t: "No agreed finish line: the dates given for AGI", d: "The dates lab leaders have given for AGI and superintelligence, what each one means by it, and who says it is already here." };
    case "sources": return { t: "Sources and updates", d: `Every link, score and value on Metriqs with the document it came from. ${Object.keys(DATA.sources).length} sources.` };
    case "stories": return { t: "Stories from the money map", d: "Fourteen short stories about who depends on whom in the race to AGI." };
    case "worth": return { t: "What each company in the race is worth", d: `Value at the end of 2022, 2023, 2024, 2025 and on ${VDATE}.` };
    case "help": return { t: "How to read the money map", d: "What the circles, lines and colours mean." };
    case "level": { const t = DATA.tiers.find(t => t[0] === s.id), n = DATA.nodes.filter(n => n.tier === s.id && !n.funds); return { t: `${t[1]}: ${t[2].charAt(0).toLowerCase() + t[2].slice(1)}`.replace("dC", "DC"), d: `One of five levels on the money map. ${wJoin(n.sort((a, b) => (b.v || 0) - (a.v || 0)).slice(0, 6).map(n => n.name).concat(n.length > 6 ? [`${n.length - 6} more`] : []))}.` }; }
    case "group": return { t: DATA.groups[s.id][0], d: wCut(DATA.groups[s.id][1], 190) };
    case "company": { const n = byId[s.id], hit = Object.keys(cascade(s.id).direct), val = n.v ? `Worth ${money(n.v)}. ` : ""; if (n.funds) return { t: n.name, d: wCut(wJoin(n.funds) + ".", 190) }; if (n.group === "insurers") return { t: `${n.name}: where it is named`, d: wCut(DATA.links.filter(l => l.from === n.id).map(l => l.fact).join(" "), 190) };
      return hit.length ? { t: `Who depends on ${n.name}`, d: `${val}If it failed, ${hit.length === 1 ? "one other company" : hit.length + " others"} on this map would be hit directly: ${wJoin(hit.slice(0, 5).map(nm).concat(hit.length > 5 ? [`${hit.length - 5} more`] : []))}.` } : { t: `${n.name} in the race to AGI`, d: wCut(val + n.role, 190) }; }
    case "story": { const q = DATA.stories[s.i]; return { t: q.title, d: wCut(q.facts.length ? q.facts[0].t : q.read, 200) }; }
    case "link": { const l = byN[s.n]; return { t: `${nm(l.from)} ${wVerb(l)} ${nm(l.to)}: ${l.amt}`, d: wCut(l.fact, 200) }; }
  }
}
const titleOf = x => x === "home" ? "Metriqs: the race to AGI, measured" : metaOf(x).t + " | Metriqs";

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

/* ---------- colours: deep for the models, mid for what they run on, light for the money. Coral only for the company that fails and whoever it hits ---------- */
const COL = { racing: ["#173F5C", "rgba(180,209,229,.24)"], supplying: ["#7DADCD", "rgba(255,255,255,.34)"], backing: ["#B4D1E5", "rgba(255,255,255,.6)"] };
const CORAL = "#D9432D";
const MAPT = { china: "China", neoclouds: "Neoclouds", lenders: "Lenders", funds: "Funds", insurers: "Insurance" };

/* ---------- build the drawing once ---------- */
const gBand = S("g", {}), gLine = S("g", {}), gNode = S("g", {}), gHot = S("g", {});
svg.append(gBand, gLine, gHot, gNode); /* lines run behind the circles, so names stay readable */
const bands = DATA.tiers.map(([id, t, sub]) => { const r = S("rect", { fill: "#EEF6FB", rx: 14 }); gBand.append(r); const l = h("button", { cls: "bl3", "data-level": id, "aria-label": t + ", open this level" }, h("b", {}, t), h("span", {}, sub)); lab.append(l); return { id, r, l }; });
const boxes = Object.keys(BOX).map(id => { const r = S("rect", { fill: id === "china" ? "#E4F0F8" : "#fff", rx: 10 }); if (id === "china") { r.setAttribute("stroke", "#173F5C"); r.setAttribute("stroke-dasharray", "4 4"); r.setAttribute("stroke-width", 1.2); } gBand.append(r);
  const l = h("button", { cls: "gt", "data-group": id, "aria-label": MAPT[id] + ", open group" }, MAPT[id]); lab.append(l); return { id, r, l }; });
const moonC = S("circle", { fill: "#fff", stroke: "#7DADCD", "stroke-width": 1.4, "stroke-dasharray": "3 3" }); gBand.append(moonC);
const moonL = h("button", { cls: "nd", "data-help": 1, "aria-label": "The Moon landings cost $309bn, drawn to the same scale" }, h("span", { cls: "nm" }, "Moon landings", h("em", {}, "$309bn"))); lab.append(moonL);
const ND = DATA.nodes.map(n => {
  const g = S("g", {}), c = COL[n.layer], under = S("circle", { fill: CORAL }), main = S("circle", { fill: n.worth ? c[0] : "#fff" }), seed = S("circle", { fill: c[1], "stroke-width": 1.2 }), disc = S("circle", { fill: CORAL }), ring = S("circle", { fill: "none", stroke: CORAL }), ghost = S("circle", { fill: "rgba(23,63,92,.09)", stroke: "#173F5C", "stroke-width": 1.6, "stroke-dasharray": "5 4" });
  if (!n.worth && !n.funds) { main.setAttribute("stroke", "#173F5C"); main.setAttribute("stroke-width", 1.3); main.setAttribute("stroke-dasharray", "2.5 2"); }
  const dots = n.funds ? n.funds.map(() => { const d = S("circle", { fill: n.id === "f_both" ? "#173F5C" : "#7DADCD" }); return d; }) : null;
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
const LK = Object.values(pairs).map(p => { p.v = Math.max(0, ...p.ls.map(l => l.v || 0)); p.soft = p.ls.every(l => l.status === "announced" || l.status === "conditional"); const cas = S("path", { fill: "none", stroke: "#fff", "stroke-linecap": "round" }), el = S("path", { fill: "none", "stroke-linecap": "round" }); gLine.append(el); return Object.assign(p, { el, cas, hot: false, q: null }); });
const loc3 = i => { const o = nd[i]; return o.n.funds ? [o.x, o.b - o.n.gh * cam.k / 2, o.n.gw * cam.k / 2] : [o.x, o.b - o.R, o.R]; };

/* a dashed line always starts and ends on a dash, however short it is */
const dash = (len, w) => { const n = Math.max(2, Math.round(len / (w * 2.4 + 7))), u = len / (n - .4); return `${f1(u * .6)} ${f1(u * .4)}`; };
/* real text widths, so a label only goes inside a circle when it fits */
const mc = document.createElement("canvas").getContext("2d"), TW = {};
const tw = t => { if (TW[t] == null) { mc.font = '750 100px system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif'; TW[t] = mc.measureText(t).width / 100; } return TW[t]; };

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
    if (L.turn) { show(o.l, k < 2.6); o.l.style.transform = `translate(${f1(X(16.5))}px,${f1(Y((y0 + y1) / 2))}px) rotate(-90deg)`; } else { at(o.l, X(3) + 6 * k, Y(y0) + 4.5 * k); const lw = f1(63 * k); if (o.lw !== lw) { o.lw = lw; o.l.style.width = lw + "px"; } show(o.l, Y(y1) > 0 && Y(y0) < H); } });
  boxes.forEach(o => { const [x, y] = L.pos[o.id], B = boxNow(o.id); set(o.r, { x: X(x - B.w / 2), y: Y(y - B.h / 2), width: B.w * k, height: B.h * k }); at(o.l, X(x - B.w / 2) + 6, Y(y - B.h / 2) + Math.min(6, 1.5 * k)); const fs = f1(Math.max(8.5, Math.min(k < 2 ? (wide ? 13 : B.names ? 11 : 12.5) : 14.5, (B.w * k - 9) / tw(MAPT[o.id])))); if (o.fs !== fs) { o.fs = fs; o.l.style.fontSize = fs + "px"; } });
  const mr = U(DATA.moon) * k, mp = PL.moon; set(moonC, { cx: X(mp.x), cy: Y(mp.b) - mr, r: mr, opacity: busy ? .3 : 1 });
  ND.forEach(o => {
    const n = o.n, p = PL[n.id], v = worthAt(n, T); o.x = X(p.x); o.b = Y(p.b); o.v = v; o.R = n.worth ? (v ? U(v) * k : 0) : Math.max(3.2, DOT * Math.min(k, 6)); o.on = !n.worth || !!v;
    const st = !busy ? "" : hl.sel === n.id ? "sel" : hl.hit[n.id] ? "hit" : showNext && hl.next.has(n.id) ? "next" : hl.focus.has(n.id) ? "in" : "off"; o.st = st;
    o.g.style.opacity = st === "off" ? .2 : 1;
    if (n.funds) { o.dots.forEach((d, i) => { const g = n.grid[i]; set(d, { cx: X(p.x + g[0]), cy: Y(p.b + g[1]), r: Math.max(1.5, DOT * .82 * Math.min(k, 7)) }); d.style.fill = st === "sel" || st === "hit" ? CORAL : ""; });
      show(o.under, false); show(o.disc, false); show(o.ring, false); show(o.ghost, false); return; }
    set(o.main, { cx: o.x, cy: o.b - o.R, r: o.R }); o.main.style.fill = st === "sel" ? CORAL : "";
    const w0 = n.worth && n.worth.w[0], r0 = w0 ? U(w0) * k : 0; show(o.seed, !!w0 && T > .02 && st !== "sel"); if (w0) { const fell = r0 > o.R + .3; set(o.seed, { cx: o.x, cy: o.b - r0, r: r0, stroke: fell ? "#173F5C" : "none", fill: fell ? "none" : COL[n.layer][1] }); }
    const hv = st === "hit" ? hl.hit[n.id].v : 0, hr = hv ? U(hv) * k : 0, big = hr > o.R; show(o.under, !!hv && big); show(o.disc, !!hv && !big); if (hv) set(big ? o.under : o.disc, { cx: o.x, cy: o.b - hr, r: hr }); o.hr = hr;
    const gv = busy ? hl.ghost && hl.ghost[n.id] : T > 3.97 && n.next, gr = gv ? U(gv) * k : 0; show(o.ghost, !!gv); if (gv) { set(o.ghost, { cx: o.x, cy: o.b - gr, r: gr }); if (busy) o.hr = gr; }
    const rg = st === "next" || (st === "hit"); show(o.ring, rg); if (rg) set(o.ring, { cx: o.x, cy: o.b - o.R, r: o.R + 2.5, "stroke-width": st === "next" ? 1.8 : 2.2, "stroke-dasharray": st === "next" ? "4 4" : "none" });
  });
  /* lines */
  const quiet = T > 3.97 ? 1 : 0;
  LK.forEach(o => {
    const hot = busy && (o.ls.some(l => hl.on.has(l.n))), rest = !busy && quiet && o.v >= [60, 20, 0][lv], on = hot || rest; o.q = null;
    show(o.el, on); show(o.cas, hot); if (!on) return;
    const a = loc3(o.a), b = loc3(o.z), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, w = Math.max(hot ? 2 : 1.2, Math.min(30, o.v * LW * k)), g = 1.5;
    const p0 = [a[0] + ux * Math.min(a[2] + g, d * .45), a[1] + uy * Math.min(a[2] + g, d * .45)], p1 = [b[0] - ux * Math.min(b[2] + g, d * .45), b[1] - uy * Math.min(b[2] + g, d * .45)], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const bend = hot && len > 40 ? Math.min(34, len * .09) * (dx > 0 ? -1 : 1) : 0, c = [(p0[0] + p1[0]) / 2 - uy * bend, (p0[1] + p1[1]) / 2 + ux * bend], path = `M${f1(p0[0])} ${f1(p0[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(p1[0])} ${f1(p1[1])}`;
    if (hot !== o.hot) { o.hot = hot; if (hot) gHot.append(o.cas, o.el); else { gLine.append(o.el); o.cas.remove(); } }
    set(o.el, { d: path, "stroke-width": w, stroke: hot ? (hl.sel ? CORAL : "#173F5C") : "#173F5C", "stroke-opacity": hot ? (w > 7 ? .8 : 1) : .55, "stroke-dasharray": !o.v ? `.1 ${f1(w * 2.4)}` : o.soft ? dash(len, w) : "none", "stroke-linecap": !o.v ? "round" : "butt" });
    if (hot) set(o.cas, { d: path, "stroke-width": w + 3, "stroke-opacity": .85 }); o.q = { p0, c, p1, w };
  });
  dots(k); labels(k, lv, busy);
  scale(k);
}
/* close up, every dot is one billion dollars */
const GA = Math.PI * (3 - Math.sqrt(5)), SP = Array.from({ length: 3700 }, (_, i) => { const r = Math.sqrt(i + .5), a = i * GA; return [r * Math.cos(a), r * Math.sin(a)]; });
let dotsOn = false;
function dots(k) {
  const on = k >= 5; if (!on && !dotsOn) return; dotsOn = on; const dp = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
  ctx.setTransform(dp, 0, 0, dp, 0, 0); ctx.clearRect(0, 0, W, H); if (!on) return; ctx.globalAlpha = Math.min(1, (k - 5) / 1.2) * .5;
  ND.forEach(o => { if (!o.n.worth || !o.v || o.st === "off") return; const cy = o.b - o.R; if (o.x + o.R < 0 || o.x - o.R > W || cy + o.R < 0 || cy - o.R > H) return; ctx.fillStyle = o.n.layer === "racing" || o.st === "sel" ? "#B4D1E5" : "#173F5C"; const n = Math.min(3700, Math.round(o.v)), r = Math.min(o.R / Math.sqrt(n) * .46, 9), s = Math.max(0, o.R - r - 2) / Math.sqrt(n); ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = o.x + SP[i][0] * s, y = cy + SP[i][1] * s; if (x < -9 || x > W + 9 || y < -9 || y > H + 9) continue; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.fill(); });
  ctx.globalAlpha = 1;
}
/* labels: inside when they fit, otherwise beside the circle where there is room */
const PR = { oracle: 5, moon: 8, cerebras: 2 };
function labels(k, lv, busy) {
  const gb = hl && hl.group && (hl.group in BOX || hl.group === "power") ? hl.group : "", TR = {}; const R = [], hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], X = x => x * k + cam.x, Y = y => y * k + cam.y;
  boxes.forEach(o => { const [x, y] = LY.pos[o.id], B = boxNow(o.id), x0 = X(x - B.w / 2) + 4, y0 = Y(y - B.h / 2) + 2; TR[o.id] = [x0, y0, x0 + tw(MAPT[o.id]) * o.fs + 5, y0 + o.fs * 1.3]; TR[o.id][4] = busy ? .5 : 4; R.push(TR[o.id]); o.l.classList.toggle("dim", busy && !DATA.nodes.some(n => n.group === o.id && nd[n.id].st !== "off")); });
  if (!LY.turn) LY.bands.forEach(([, y0, y1]) => R.push([X(3), Y(y0), X(68), Y(y1)]));
  if (!wide && !sheet.classList.contains("idle")) R.push([W - 58, H - sheetPx() - 162, W, H - sheetPx()]);
  const out = [];
  ND.forEach(o => {
    const n = o.n, st = o.st, r = o.R, vis = o.on && !(o.x + r < -60 || o.x - r > W + 60 || o.b < -30 || o.b - 2 * r > H + 30); if (!vis) { show(o.el, false); return; }
    const hot = st === "sel" || st === "hit" || st === "next", must = st === "sel" || (hl && hl.top && hl.top.has(n.id)) || (st === "in" && (hl.pair || hl.group || (hl.ghost && hl.ghost[n.id]))), hv = st === "hit" && hl.hit[n.id].v, gv = busy && hl.ghost && hl.ghost[n.id];
    const val = st === "off" ? "" : st === "hit" ? (hv ? money(hv) : hl.hit[n.id].word) : gv && !hl.group ? `${money(gv)} contract` : o.v ? money(o.v) : "";
    if (n.funds) { if (lv === 0 && !hot) show(o.el, false); else out.push([o, 4, n.short + ": " + n.funds.length, "", 0]); return; }
    const nb = BOX[n.group] && BOX[n.group].names && lv === 0 && !hl;
    if (!nb && !gv && r >= 12 && !(gb && (r < 24 || gb === "neoclouds"))) {
      const words = n.name.split(" "), white = n.layer === "racing" || st === "sel", lim = r * (white ? 1.7 : 2.16), lo = st === "sel" || n.id === "anthropic" || n.id === "openai" ? 7.8 : n.id === "oracle" && !wide ? 8.8 : wide && H > 500 ? 10.5 : busy ? 9.2 : 9.8, one = Math.min(32, Math.max(lo, r * .42), lim / tw(n.name)), two = words.length > 1 ? Math.min(30, Math.max(lo, r * .38), lim / Math.max(...words.map(tw))) : 0, fs = one >= lo ? one : two >= lo ? two : 0;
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
    const fs = grp && !wide ? 11 : lv ? 13 : wide ? 12 : !busy ? Math.max(9.2, Math.min(11, 14.3 * k)) : 11, bnd = !busy && !lv && LY.bands.find(b => b[0] === o.n.tier), cx = o.x, r = Math.max(o.R, o.hr || 0), cy = o.b - r, g = 3, fy = o.n.funds ? o.b + 3 * k : 0, hot = o.st === "hit" || o.st === "sel" || o.st === "next" ; let low = null;
    for (const val of val0 && !hot ? [val0, ""] : [val0]) {
      const vl = val.split("\n"), w = Math.max(tw(nm), ...vl.map(v => tw(v) * .93)) * fs + 5, ht = (val ? 1 + vl.length : 1) * fs * 1.14 + 3;
      const cand = fy ? [[cx - w / 2, fy]] : o.n.group === "power" && !busy ? [[cx + r + g, cy - ht / 2]] : o.n.id === "cerebras" && !busy ? [[cx + r + g, cy - ht / 2], [cx - r - g - w, cy - ht / 2]] : grp === "china" ? [[cx - r - g - w, cy - ht / 2]] : grp ? [[cx - w / 2, o.b + g]] : [[cx - w / 2, o.b + g], [cx + r + g, cy - ht / 2], [cx - r - g - w, cy - ht / 2], [cx - w / 2, cy - r - g - ht], [cx + r * .7 + g, o.b - r * .2], [cx - r * .7 - g - w, o.b - r * .2]];
      if (hot && !grp && !fy) for (const [dx, pen] of [[-.35, .3], [.35, .3], [-.6, .7], [.6, .7]]) cand.push([cx - w / 2 + dx * w, o.b + g, pen], [cx - w / 2 + dx * w, cy - r - g - ht, pen]);
      for (const [x, y, pen] of cand) { const b = [x, y, x + w, y + ht]; let bad = x < 2 || b[2] > W - 2 || y < 0 || b[3] > H - sheetPx() ? 9 : bnd && (b[1] < Y(bnd[1]) - 1 || b[3] > Y(bnd[2]) + 1) ? 3 : 0; R.forEach(q => { if (hits(b, q)) bad += q[4] == null ? 4 : q[4]; });
        C.forEach(c => { if (Math.abs(c[0] - cx) < .1 && Math.abs(c[1] + c[2] - o.b) < .1) return; const nx = Math.max(b[0], Math.min(c[0], b[2])), ny = Math.max(b[1], Math.min(c[1], b[3])); if (Math.hypot(c[0] - nx, c[1] - ny) < c[2] + 1) bad += c[3] ? .25 : 1; });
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
function fitBox(x0, y0, x1, y1, top, now, p) { const vh = H - sheetPx(), side = wide || sheet.classList.contains("idle") ? 0 : 48, k = Math.min((W - side - p * 2) / Math.max(1, x1 - x0), (vh - p * 2) / Math.max(1, y1 - y0), top); fly({ k, x: (W - side) / 2 - (x0 + x1) / 2 * k, y: vh / 2 - (y0 + y1) / 2 * k }, now); }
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
/* Share opens the phone's own share sheet; on a computer it copies the address */
const share = () => PATHS && h("button", { cls: "x sh", on: async e => { const b = e.currentTarget, url = location.origin + pathOf(atAddr); try { if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); b.textContent = "Copied"; setTimeout(() => b.textContent = "Share", 1600); } } catch (err) {} } }, "Share");
const acts = (t, on, id) => h("div", { cls: "acts" }, share(), h("button", { cls: "x", id, on }, t));
const head = (title, back) => h("div", { cls: "hd" }, h("h2", {}, title), acts(back ? "Back" : "Close", () => go(back || { mode: "map" })));
const interp = kids => h("div", { cls: "interp" }, h("div", { cls: "tag" }, "Interpretation, not a sourced fact"), kids);
const helpHinder = o => o.helps && h("div", { cls: "hh" }, h("div", {}, h("b", {}, "Helps the race to AGI"), o.helps), o.hinders && h("div", {}, h("b", {}, "Holds it back"), o.hinders));
const key = (a, t) => h("span", {}, (() => { const s = S("svg", { width: 22, height: 22, "aria-hidden": "true" }); a.forEach(c => s.append(S("circle", c))); return s; })(), t);
const legend = () => h("div", { cls: "lg" }, key([{ cx: 11, cy: 11, r: 10, fill: "#173F5C" }, { cx: 11, cy: 16, r: 5, fill: "#6F93AD" }], "Worth now, with its worth at the end of 2022 inside"), key([{ cx: 11, cy: 11, r: 10, fill: "#7DADCD" }, { cx: 11, cy: 15.5, r: 5.5, fill: CORAL }], "Money at risk in a company that is hit"), key([{ cx: 11, cy: 11, r: 8, fill: "none", stroke: CORAL, "stroke-width": 2.2 }], "Hit, with no sum published. The tag says what it loses"), key([{ cx: 11, cy: 11, r: 5, fill: "#fff", stroke: "#173F5C", "stroke-width": 1.3, "stroke-dasharray": "2.5 2" }], "No published value, so not to scale"));
const groupChips = () => h("div", { cls: "chips" }, ["neoclouds", "power", "funds", "lenders", "insurers", "chips", "china", "labs"].map(g => h("button", { on: () => go({ mode: "group", id: g }) }, DATA.groups[g][0])));
function vMap() {
  if (!wide) return [totBlock(), timeBar(), h("p", { cls: "tip" }, "Tap a company", h("span", { cls: "lng" }, " to see who it hits"), ".", h("br"), h("button", { cls: "ln", on: () => go({ mode: "help" }) }, "How to read this"))];
  return [totBlock(), timeBar(), h("p", { cls: "sum", css: "margin-top:14px" }, "Every circle is drawn to one scale. Select a company to see who gets hit if it fails. Scroll or pinch to zoom."), legend(), h("h3", {}, "Levels"), h("div", { cls: "chips" }, DATA.tiers.map(t => h("button", { on: () => go({ mode: "level", id: t[0] }) }, t[1]))), h("h3", {}, "Groups"), groupChips(), h("h3", {}, "Stories"), storyRows()];
}
const storyRows = () => DATA.stories.map(s => h("a", { cls: "row", href: urlOf("story-" + s.id), "data-go": "story-" + s.id }, h("div", { cls: "a" }, h("span", {}, s.title))));
function vHelp() {
  return [head("How to read this map"), h("p", { cls: "sum" }, "The bigger the circle, the more a company is worth. One scale is used for the whole map. The dashed circle is what the Moon landings cost in all, $309bn in 2025 dollars."), legend(),
    h("h3", {}, "Five levels"), h("p", {}, "Each level stands on the one below it. Tap a level, a group, a company or a line to go further in."), h("div", { cls: "chips" }, DATA.tiers.map(t => h("button", { on: () => go({ mode: "level", id: t[0] }) }, t[1]))), h("h3", {}, "Groups"), groupChips(),
    h("h3", {}, "Lines"), h("p", {}, "Line width follows the dollar figure. Dashed lines are announced or conditional. Dotted lines have no dollar figure. Only links of $60bn or more show until you zoom in or select something."),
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
  return h("div", {}, w.next && h("p", { css: "margin-bottom:8px" }, w.next.t, h("br"), h("span", { cls: "src" }, "Source: ", srcEl(w.next.src, w.next.loc), ".")), lead.length > 0 && h("p", { css: "margin-bottom:6px" }, lead.join(" ")), pts.length > 1 && h("div", { cls: "bars3", role: "img", "aria-label": pts.map(p => p[0] + ": " + money(p[1])).join(", ") }, pts.map((p, i) => h("div", { cls: i === pts.length - 1 ? "now" : "" }, h("span", {}, money(p[1])), h("i", { css: `height:${Math.max(2, p[1] / mx * 58).toFixed(1)}px` }), h("em", {}, p[0])))),
    h("p", { cls: "src" }, w.note && w.note + " ", w.steps ? h("details", {}, h("summary", {}, "Sources for each value"), srcs.map(s => h("div", {}, s[3] + ": " + s[2] + ". ", srcEl(s[0], s[1])))) : h("span", {}, "Source: ", srcEl(w.src, w.loc), ".")));
}
/* every company's path: five columns, each company on its own scale, so the shape can be read even for small ones */
let byGrowth = false; const GR = n => n.worth.w[0] ? n.v / n.worth.w[0] : 0;
const spark = n => { const m = Math.max(...n.worth.w.filter(v => v != null)), s = S("svg", { viewBox: "0 0 60 26", width: 60, height: 26, "aria-hidden": "true" }); n.worth.w.forEach((v, i) => { if (v != null) { const q = Math.max(1.5, v / m * 25); s.append(S("rect", { x: i * 12.4, y: 26 - q, width: 10, height: q, rx: 1.5, fill: i === 4 ? "#173F5C" : "#B4D1E5" })); } }); return s; };
function vWorth() {
  const N = DATA.nodes.filter(n => n.worth).sort((a, b) => byGrowth ? GR(b) - GR(a) || b.v - a.v : b.v - a.v);
  return [head("What each company is worth"), h("p", { cls: "src" }, `Columns run from the end of 2022 to ${VDATE}.` + " Each company has its own scale, so compare shapes, not heights."),
    h("div", { cls: "flt" }, [["Biggest first", false], ["Fastest first", true]].map(([t, v]) => h("button", { "aria-pressed": byGrowth === v, on: () => { byGrowth = v; go({ mode: "worth" }, true); } }, t))),
    N.map(n => h("button", { cls: "wr", on: () => go({ mode: "company", id: n.id, back: { mode: "worth" } }) }, h("span", { cls: "n" }, n.name), spark(n), h("span", { cls: "v" }, money(n.v)), h("span", { cls: "g" }, GR(n) ? (GR(n) >= 1.95 ? GR(n).toFixed(1) + "x" : (GR(n) >= 1 ? "+" : "\u2212") + Math.abs(Math.round((GR(n) - 1) * 100)) + "%") : "new"))),
    h("p", { cls: "src", css: "margin-top:10px" }, "The last column is the change since the end of 2022. \"New\" means no figure for then was opened. Private companies use their last announced round. Every source is under Sources.")];
}
const VBT = { spent: "Spent", sold: "Sold", promised: "Promised", ordered: "On order" };
const sizeRow = s => h("div", { cls: "row", role: "group" }, h("div", { css: "font-weight:650" }, s.t + "."), h("div", { cls: "src" }, s.when.replace(/\.$/, "") + "." + (s.flag ? " " + s.flag : "")), h("div", { cls: "src" }, "Source: ", srcEl(s.src, s.loc), s.src2 && h("span", {}, "; ", srcEl(s.src2, s.loc2)), s.src3 && h("span", {}, "; ", srcEl(s.src3, s.loc3)), "."));
function vCompany(id) {
  const n = byId[id], c = cascade(id), d = Object.keys(c.direct), x = Object.keys(c.next), me = { mode: "company", id };
  const rat = i => { const o = c.direct[i].find(o => o.v); return o ? (byId[i].v ? o.v / byId[i].v : 5) : -1; }; d.sort((a, b) => rat(b) - rat(a));
  const top = n.funds ? h("p", { cls: "sum" }, n.role) : h("div", {}, h("div", { cls: "wv" }, h("b", {}, n.v ? money(n.v) : "Value not published"), n.v && h("span", {}, n.worth.next ? "last completed round. " + n.worth.next.label + " in the round now open" : n.worth.kind === "round" ? "last funding round" : id === "beazley" ? "last market value" : "market value")), h("p", { cls: "sum" }, n.role));
  const hitBlock = d.length ? [h("h3", {}, `If ${n.funds ? "they fail" : n.name + " fails"}, ${d.length === 1 ? "one is" : d.length + " are"} hit directly`), n.note && h("p", { cls: "src" }, n.note),
    d.map(i => h("div", { cls: "row", role: "group" }, h("button", { cls: "a", css: "width:100%", on: () => go({ mode: "company", id: i, back: me }) }, h("span", {}, h("i", { cls: "dot d" }), name(i)), h("span", {}, c.direct[i][0].v ? money(c.direct[i][0].v) : "")),
      c.direct[i].map(o => h("button", { cls: "sub", on: () => go({ mode: "link", n: o.l.n, back: me }) }, h("div", { cls: "b" }, o.t), h("div", { cls: "c" }, cap(o.l.amt) + ". " + (o.l.stake && o.v ? o.l.stake.t : o.l.kind + ".")), meter(o.v, byId[i]))))),
    x.length > 0 && h("button", { cls: "cta", "aria-expanded": showNext, on: () => { showNext = !showNext; go(sel, true); } }, showNext ? "Hide who is next in line" : `Show ${x.length} more next in line`),
    x.length > 0 && showNext && x.map(i => h("button", { cls: "row", on: () => go({ mode: "company", id: i, back: me }) }, h("div", { cls: "a" }, h("span", {}, h("i", { cls: "dot n" }), name(i))), h("div", { cls: "c", css: "padding-left:18px" }, "Linked through " + list(c.next[i].map(name))))),
    h("p", { cls: "src", css: "margin-top:10px" }, "The bars compare a contract or stake with what the company is worth. Contracts are paid over years, so this shows scale, not a loss. Next in line means linked to a company that was hit. Nothing here predicts that any company will fail.")] : [h("p", { cls: "src" }, DATA.links.some(l => l.from === id || l.to === id) ? "Nothing on this map is hit directly if it fails." : "No sourced contract, stake or guarantee with another company here was found.")];
  const ins = n.group === "insurers" && [h("h3", {}, "Where it is named"), DATA.links.filter(l => l.from === id).map(l => h("button", { cls: "row", on: () => go({ mode: "link", n: l.n, back: me }) }, h("div", { cls: "b" }, l.fact), h("div", { cls: "c" }, STATUS[l.status] + ", " + l.period.replace(/^A/, "a") + "."))), h("p", { cls: "src", css: "margin-top:8px" }, "No failure is drawn for insurers or brokers, and no view is given on any of them.")];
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
  return [h("div", { cls: "hd" }, h("div", {}, h("div", { cls: "src" }, `Level ${i + 1} of ${DATA.tiers.length}`), h("h2", { css: "margin-bottom:6px" }, t[1])), acts("Close", () => go({ mode: "map" }))), h("p", { cls: "sum" }, TIERT[id]),
    G.map(g => [h("button", { cls: "gh", on: () => go({ mode: "group", id: g, back: me }) }, DATA.groups[g][0]), DATA.nodes.filter(n => n.group === g).sort((a, b) => (b.v || 0) - (a.v || 0)).map(n => h("button", { cls: "row", on: () => go({ mode: "company", id: n.id, back: me }) }, h("div", { cls: "a" }, h("span", {}, n.name), h("span", {}, n.v ? money(n.v) : n.funds ? "" : "not published"))))])];
}
function linkCard(l) {
  const big = l.type === "pays" && l.v && byId[l.to].v;
  return h("div", { cls: "link", id: "L" + l.n }, h("div", { css: "font-weight:650;margin-bottom:4px" }, `${name(l.from)} ${verb(l)} ${l.n === 11 ? "SB Energy (SoftBank)" : name(l.to)}`), h("div", { cls: "big" }, cap(l.amt)), h("div", { cls: "kind" }, l.kind), h("p", {}, l.fact), big && meter(l.v, byId[l.to]), l.stake && h("p", {}, l.stake.t),
    h("dl", {}, h("dt", {}, "When"), h("dd", {}, l.period), h("dt", {}, "Status"), h("dd", {}, STATUS[l.status] + "." + (l.statusNote ? " " + l.statusNote : "")), l.exitFull && h("dt", {}, "Exit"), l.exitFull && h("dd", {}, l.exitFull), l.type === "covers" ? [h("dt", {}, "Exposure"), h("dd", {}, l.ifFrom.t)] : [h("dt", {}, `If ${name(l.from)} fails`), h("dd", {}, l.ifFrom.t), h("dt", {}, `If ${name(l.to)} fails`), h("dd", {}, l.ifTo.t)], l.via && l.ifVia && h("dt", {}, `If ${name(l.via)} fails`), l.via && l.ifVia && h("dd", {}, l.ifVia.t)),
    h("p", { cls: "src" }, "Source: ", srcEl(l.src, l.loc), l.src2 && h("br"), l.src2 && srcEl(l.src2, l.loc2)));
}
function vLink(n) {
  const l = byN[n], k = pairKey(l), p = DATA.pairs[k], all = DATA.links.filter(o => pairKey(o) === k).sort((a, b) => (b.n === n) - (a.n === n));
  return [head(`${name(l.from)} and ${name(l.to)}`, sel.back), all.map(linkCard), p && interp([h("p", { css: "font-weight:650;margin-bottom:3px" }, p.title), h("p", {}, p.read), helpHinder(p)]), h("div", { cls: "chips" }, [l.from, l.to].map(i => h("button", { on: () => go({ mode: "company", id: i, back: { mode: "link", n } }) }, byId[i].funds || byId[i].group === "insurers" ? name(i) : `If ${name(i)} fails`)))];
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
  return [h("div", { cls: "hd" }, h("div", {}, h("div", { cls: "src" }, `Story ${i + 1} of ${DATA.stories.length}`), h("h2", { css: "margin-bottom:8px" }, s.title)), acts("All", () => go({ mode: "stories" }))), s.fig && s.id !== "power" && FIGS[s.fig](), s.facts.length > 0 && h("ul", { cls: "f" }, s.facts.map(f => factEl(f, { mode: "story", i }))), s.fig && s.id === "power" && FIGS[s.fig](), interp([h("p", {}, s.read), mx, mx && h("p", { cls: "src" }, "A simple two-lab model. The outlined box is where both end up if neither trusts the other to slow."), helpHinder(s)])];
}

/* ---------- navigation ---------- */
function setSheet(px, idle) { sheetH = px; sheet.classList.toggle("idle", !!idle); document.documentElement.style.setProperty("--sheet", (idle ? IDLE : px) + "px"); document.body.classList.toggle("tall", !wide && !idle && px > innerHeight - headH() - 70); }
const gwT = g => g >= 1 ? g.toFixed(1).replace(".0", "") + "GW" : Math.round(g * 1000) + "MW";
const WORD = (rows, who) => { const l = rows[0].l; return l.type === "pays" ? (who === l.to ? (l.gw ? gwT(l.gw) : "customer") : "supply") : l.type === "covers" ? "cover" : l.type === "guarantees" ? "guarantee" : who === l.from ? "stake" : "funding"; };
/* the largest contract each supplier holds here, drawn as a dashed circle on the same scale */
const top1 = i => DATA.links.filter(l => l.type === "pays" && l.to === i && l.v && l.status !== "conditional").sort((a, b) => b.v - a.v)[0];
const ghosts = ids => { const g = {}; ids.forEach(i => { const l = ["neoclouds", "power", "clouds"].includes(byId[i].group) && byId[i].v && top1(i); if (l) g[i] = l.v; }); return g; };
function go(s, silent) {
  leftAt = view === "money" ? 0 : getY();
  if (s.mode !== "map") stopPlay(true); if (s.mode !== "company" || s.id !== sel.id) showNext = false; if (s.mode !== "map" && T !== 4) setT(4);
  if (PAGES[s.mode]) { sel = s; hl = null; closeCard(true); setView(s.mode); PAGES[s.mode](s, silent); return mark(s, silent); }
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
    gatherTo(m === "group" ? s.id : ""); body.replaceChildren(...v.flat(9).filter(Boolean)); if (!silent || m !== "company") body.scrollTop = 0; sync(); fit(); ask();
    if (m === "story" && DATA.stories[s.i].id === "value" && !silent && !reduce) setTimeout(() => { if (sel === s && !playing) play(); }, 700); /* this story is the animation */
  }
  mark(s, silent);
}
/* the address of the view on screen: a real path on metriqs.io, a name after the # in a preview */
const PATHS = document.documentElement.hasAttribute("data-paths");
const urlOf = x => PATHS ? pathOf(x) : "#" + x;
const here = () => { const n = decodeURIComponent(location.hash.slice(1)); if (!PATHS) return n || "home"; const p = decodeURIComponent(location.pathname).split("/").filter(q => q && q !== "index.html").join("-"); return p || n || "home"; };
/* the page scrolls as a normal page does, so phones can tuck their toolbars away */
const docEl = document.scrollingElement || document.documentElement, getY = () => docEl.scrollTop, setY = v => docEl.scrollTo({ top: v, behavior: "instant" });
let atAddr = null, leftAt = 0;
function mark(s, silent) {
  const x = addrOf(s), tab = s.mode === "home" ? "" : PAGES[s.mode] ? s.mode : "money"; document.querySelectorAll("nav a").forEach(a => a.dataset.go === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = titleOf(x); const was = atAddr; atAddr = x; if (silent || was === x) return;
  try { if (PATHS) { history.replaceState({ y: leftAt }, ""); history.pushState({ y: 0 }, "", pathOf(x)); } else if (location.hash.slice(1) !== x) history.replaceState(null, "", "#" + x); } catch (e) {}
}
/* every link inside the site goes through here; new-tab clicks are left to the browser */
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[data-go]"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); const to = parse(a.dataset.go), inn = a.classList.contains("qd"), out = to.mode === "home" && view !== "home";
  if (!(inn || out) || !document.startViewTransition || reduce || STILL) return go(to);
  /* opening a panel zooms into it, and the name at the top zooms back out */
  const b = inn ? a.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }, st = document.documentElement; st.style.setProperty("--vx", f1(b.left + b.width / 2) + "px"); st.style.setProperty("--vy", f1(Math.max(0, b.top) + Math.min(b.height, innerHeight) / 2) + "px"); st.classList.toggle("vout", !inn); document.startViewTransition(() => go(to)); });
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
addEventListener("popstate", e => { const x = here(); if (!PATHS || x === atAddr) return; go(parse(x), true); if (view !== "money") setY(e.state && e.state.y || 0); });
if (PATHS && "scrollRestoration" in history) history.scrollRestoration = "manual";
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (document.body.dataset.view === "money") { layout(); fitAll(true); } go(sel, true); }, 120); });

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
const lead = B => B.rank[0], isCn = r => !!LAB(r.lab).cn;

/* ---------- which part is on screen ---------- */
function setView(v) {
  const money = v === "money"; document.body.dataset.view = money ? "money" : "page"; document.body.dataset.part = v; const was = view; view = v; if (!money) { stopPlay(true); if (was !== v) setY(0); return; }
  if (!mapReady || was !== "money") { mapReady = true; const s = sheet.style.transition; sheet.style.transition = "none"; layout(); fitAll(true); requestAnimationFrame(() => sheet.style.transition = s); }
  if (!mapPlayed && !reduce && !STILL) setTimeout(() => { if (!mapPlayed && view === "money" && sel.mode === "map" && !hl && !playing) { mapPlayed = true; play(); } }, 600);
}
const PAGES = { home: vHome, frontier: vFrontier, game: vGame, goal: vGoal, sources: vSources };
const link = (to, cls, ...kids) => h("a", { cls, href: urlOf(to), "data-go": to }, kids);

/* ---------- frontier: one chart, one leaderboard, four tests ---------- */
let board = DATA.meta.open, perLab = false, allRows = false, sweep = 0;
function sayOf(B) {
  const L = lead(B), f = B.ref ? B.rows.find(r => r.m === B.ref) : B.rec[0], own = B.rank.filter(r => r.own === 100).map(r => r.m), near = L.lo ? B.rank.filter(r => r !== L && r.hi >= L.lo).length : 0;
  const fill = { d0: f && dLong(f.d), v0: f && fmt(B, f.v), my0: f && dMonth(f.d), y0: f && yr(f.d), votes: B.votes && (B.votes / 1e6).toFixed(1) + " million", own100: own.length ? list(own) + (own.length === 1 ? " scores 100%" : " each score 100%") : "none scores 100%", close: cap(words(near)) + " other models' ranges reach " + L.m + "'s", thin: list(B.rank.slice(0, 2).filter(r => r.tests).map(r => `${r.m} has ${r.tests}`)), lo: L.lo && fmt(B, L.lo), hi: L.hi && fmt(B, L.hi) };
  return t => t.replace(/\{(\w+)\}/g, (_, k) => fill[k]);
}
function vFrontier(s, silent) {
  if (s.board) board = s.board; const B = BD(board), L = lead(B), say = sayOf(B), [n, u] = parts(B, L.v);
  const num = h("div", { cls: "num" + (u.length > 1 ? " unit" : "") + (/,/.test(n) ? " cm" : "") }, h("b", {}, n), h("i", {}, u)), plot = h("div", { cls: "plot" });
  const tiles = h("div", { cls: "tiles", role: "group", "aria-label": "Test shown" }, DATA.meta.boards.map(i => { const b = BD(i), l = lead(b); return h("button", { "aria-pressed": i === board, on: () => { allRows = false; const y = getY(); go({ mode: "frontier", board: i }); setY(y); } }, h("span", { cls: "k" }, b.tab), h("b", {}, l.s || l.m), h("span", { cls: "v" }, fmt(b, l.v))); }));
  const src = h("div", { cls: "src nt" }, B.notes.map(t => h("p", {}, say(t))), h("p", {}, "Source: ", srcEl(B.src, B.loc), B.apart && h("span", {}, "; ", srcEl(B.apart.src)), "."));
  page.replaceChildren(h("div", { cls: "pg fr" },
    h("section", { cls: "hero" }, h("div", { cls: "top" }, num, h("p", { cls: "say" }, say(B.say))), plot, tiles),
    h("section", { cls: "lead2" }, h("div", { cls: "lh" }, h("h2", {}, "Leaderboard"), h("span", { cls: "src" }, `${B.test}, ${dShort(B.asOf)}`)), leaderboard(B), src),
    h("section", { cls: "gap" }, gapBlock()),
    h("section", { cls: "nexts" }, link("money", "nextl", h("span", {}, "Next: the money behind it"), h("b", {}, money(DATA.totals[4])), h("small", {}, `${DATA.group18.length} listed companies, drawn to scale. Tap one to see who it hits.`)), link("goal", "nextl", h("span", {}, "What they are racing to"), h("b", {}, goalFig()), h("small", {}, goalSay()))), siteFoot()));
  if (s.lab) openCard(s.lab, true); draw1(plot, B, num, !silent || !sweep);
}
/* the step line of records, with every other model as a dot */
const YS = { puzzles: { lo: 0, hi: 109, at: [0, 25, 50, 75, 100], f: v => v + "%" }, overall: { lo: 92, hi: 184, at: [100, 120, 140, 160, 180], f: v => v }, tasks: { log: 1, lo: .011, hi: 11000, at: [1 / 60, 1, 60, 600], f: v => v < 1 ? "1 second" : v === 1 ? "1 minute" : v === 60 ? "1 hour" : "10 hours" } };
function scaleOf(B, w, H, m) {
  const Y = YS[B.id], a = ms(B.from), z = ms(B.to), q = v => Y.log ? Math.log10(v) : v, lo = q(Y.lo), hi = q(Y.hi);
  return { x: d => m.l + (ms(d) - a) / (z - a) * (w - m.l - m.r), y: v => H - m.b - (q(v) - lo) / (hi - lo) * (H - m.t - m.b) };
}
function draw1(plot, B, num, anim, bg) {
  cancelAnimationFrame(sweep); plot.replaceChildren(); const w = plot.clientWidth, H = plot.clientHeight, big = w > 560; if (!w) return;
  if (B.id === "votes") return drawVotes(plot, B, w, H, big);
  const m = { l: 14, r: big ? 26 : 16, t: 12, b: 24 }, Y = YS[B.id], { x, y } = scaleOf(B, w, H, m), sv = S("svg", { width: w, height: H, viewBox: `0 0 ${w} ${H}`, "aria-hidden": "true" }), base = H - m.b;
  const txt = (t, X0, Y0, o) => { const e = S("text", Object.assign({ x: f1(X0), y: f1(Y0), fill: "#456279", "font-size": 11.5 }, o || {})); e.textContent = t; return e; };
  Y.at.forEach(v => { const human = B.human === v; sv.append(S("line", { x1: 0, x2: w, y1: f1(y(v)), y2: f1(y(v)), stroke: human ? "#173F5C" : "#C5DBE9", "stroke-width": human ? 1.6 : 1, "stroke-dasharray": human ? "5 5" : "none" })); });
  /* time axis */
  const t0 = dt(B.from), t1 = dt(B.to), months = (t1 - t0) / 2.63e9; for (let q = new Date(Date.UTC(t0.getUTCFullYear(), months > 14 ? 0 : t0.getUTCMonth(), 1)); q <= t1; months > 14 ? q.setUTCFullYear(q.getUTCFullYear() + 1) : q.setUTCMonth(q.getUTCMonth() + 1)) { const X0 = x(q.toISOString().slice(0, 10)); if (X0 < m.l - 2 || X0 > w - 30) continue; sv.append(txt(months > 14 ? q.getUTCFullYear() : MON[q.getUTCMonth()], X0, H - 7)); }
  const R = B.rec, top0 = R[R.length - 1], roomy = big && (B.human == null || y(top0.v) - y(B.human) > 36), endX = Math.min(w - m.r, x(B.asOf)), pts = [[x(R[0].d), base], [x(R[0].d), y(R[0].v)]]; R.slice(1).forEach((r, i) => pts.push([x(r.d), y(R[i].v)], [x(r.d), y(r.v)])); pts.push([endX, y(R[R.length - 1].v)]);
  const D = pts.map((p, i) => (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1])).join(""), clip = S("clipPath", { id: "sw" }), cr = S("rect", { x: 0, y: 0, width: w, height: H }); clip.append(cr);
  const g = S("g", { "clip-path": "url(#sw)" }), dots = S("g", {}); sv.append(clip, g);
  g.append(S("path", { d: D + `L${f1(endX)} ${base}Z`, fill: "#7DADCD", "fill-opacity": .34 }));
  const lines = S("path", { d: D, fill: "none", stroke: "#173F5C", "stroke-width": big ? 4.5 : 3.5, "stroke-linejoin": "round" }); g.append(lines, dots);
  if (B.id === "tasks") R.slice(-1).forEach(r => dots.append(S("line", { x1: f1(x(r.d)), x2: f1(x(r.d)), y1: f1(y(r.lo)), y2: f1(y(r.hi)), stroke: "#173F5C", "stroke-opacity": .28, "stroke-width": big ? 6 : 4, "stroke-linecap": "round" })));
  const lab = cardOpen, P = B.rows.filter(r => ms(r.d) >= ms(B.from)).map(r => ({ r, X: x(r.d), Y: y(r.v), rec: B.recs.has(r), on: lab === r.lab })), last = R[R.length - 1];
  P.sort((a, b) => a.on - b.on || a.rec - b.rec).forEach(p => dots.append(S("circle", { cx: f1(p.X), cy: f1(p.Y), r: p.r === last ? (roomy ? 9 : 7.5) : p.rec || p.on ? (big ? 6.5 : 5) : big ? 5 : 3.8, fill: p.on ? "#D9432D" : p.rec ? "#173F5C" : "#7DADCD", stroke: bg || "#E4F0F8", "stroke-width": p.rec || p.on ? 2 : 1.2, "fill-opacity": lab && !p.on ? .35 : 1 })));
  if (B.apart) { const X0 = x(B.apart.d), Y0 = y(B.apart.v), c = big ? 8 : 6.5; dots.append(S("path", { d: `M${f1(X0)} ${f1(Y0 - c)}l${c} ${c}l${-c} ${c}l${-c} ${-c}z`, fill: "#E4F0F8", stroke: "#173F5C", "stroke-width": 2 })); }
  plot.append(sv);
  /* labels: the newest record first, then the biggest jumps, wherever there is room */
  const dr = big ? 6 : 4, used = P.map(p => { const q = dr + (p.r === last ? 4 : 0); return [p.X - q, p.Y - q, p.X + q, p.Y + q]; }), lay = h("div", { cls: "pl" }); plot.append(lay); const seg = pts.slice(1).map((p, i) => [pts[i], p]), clash = b => b[0] < 2 || b[2] > w - 2 || b[1] < 0 || b[3] > base || used.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), cutS = b => seg.some(([p, q]) => Math.max(p[0], q[0]) > b[0] && Math.min(p[0], q[0]) < b[2] && Math.max(p[1], q[1]) > b[1] - 2.5 && Math.min(p[1], q[1]) < b[3] + 2.5);
  Y.at.forEach(v => { const human = B.human === v, t = human ? "Human panel, 100%" : String(Y.f(v)), W0 = tw(t) * 11.5 + 4, Y0 = y(v); if (v === Y.lo) return; used.push([8, Y0 - 16, 14 + W0, Y0 + 1]); if (human) used.push([0, Y0 - 1, w, Y0 + 1]); lay.append(h("span", { cls: "yl" + (human ? " hu" : ""), css: `left:${m.l}px;top:${f1(Y0 - 16)}px` }, t)); });
  const jump = r => { const i = R.indexOf(r); return i ? y(R[i - 1].v) - y(r.v) : 0; }, want = lab ? B.rank.filter(r => r.lab === lab && r.d && ms(r.d) >= ms(B.from)).slice(0, 4) : [last, ...R.slice(0, -1).sort((a, b) => jump(b) - jump(a))];
  want.forEach(r => { const X0 = x(r.d), Y0 = y(r.v), main = r === last && !lab, fs = main ? (roomy ? 17 : 14) : big ? 13 : 12, nm = (r.s || r.m).replace(/ \((Mar|Nov|May|Apr|Oct) 20\d\d\)| \(early\)/, ""), v = main ? "" : fmt(B, r.v) + (B.id === "puzzles" || lab ? ", " + (months > 14 ? MON[mon(r.d)] + " " + yr(r.d) : dShort(r.d)) : ""), W0 = Math.max(tw(nm) * fs, tw(v) * fs * .94) + 4, ht = fs * (main ? 1.15 : 2.3), o = main ? 13 : 9, Yt = main && B.id === "tasks" ? y(r.hi) + 5 : Y0;
    const cand = [...(main ? [["r", X0 - W0 + 8, Yt - ht - (roomy ? 13.2 : 11.6)], ["r", X0 - W0 + 8, Yt - ht - 10.5], ["r", X0 - 11 - W0, Y0 - ht - 2], ["r", X0 - W0 + 8, Yt - ht - 15]] : []), ["r", X0 - o - W0, Y0 - fs * .8], ["r", X0 - W0 + (main ? 8 : 4), Y0 - ht - o + 2], ["l", X0 + o, Y0 + 5], ["r", X0 - o - W0, Y0 - ht * .9], ...(lab ? [["l", X0 + o, Y0 - ht - 1], ["l", X0 + o, Y0 - ht * .5], ["r", X0 - o - W0, Y0 + 3], ["l", X0 - W0 / 2, Y0 + o], ["l", X0 - W0 / 2, Y0 - ht - o]] : [])], hit = cand.find(([, a, b]) => { const q = [a, b, a + W0, b + ht]; return !clash(q) && !cutS(q); }); if (!hit) return;
    used.push([hit[1] - 3, hit[2] - 1, hit[1] + W0 + 3, hit[2] + ht + 1]); lay.append(h("div", { cls: "pt" + (main ? " main" : "") + (hit[0] === "r" ? " r" : ""), "data-d": ms(r.d), css: `left:${f1(hit[1])}px;top:${f1(hit[2])}px;width:${f1(W0)}px;font-size:${fs}px` }, h("b", {}, nm), v && h("span", {}, v))); });
  if (B.apart && big && H > 300) lay.append(h("span", { cls: "yl", css: `right:0;top:${f1(y(last.v) + 9)}px;font-size:11px;text-align:right;white-space:pre` }, B.apart.t.replace(", ", ",\n")));
  plot.setAttribute("role", "img"); plot.setAttribute("aria-label", `${B.test}: records over time. ` + R.map(r => `${dFull(r.d)}, ${r.m}, ${fmt(B, r.v)}`).join(". "));
  if (!bg) tips(plot, P, B);
  /* the line draws itself, and the figure above it steps up at each record */
  if (!anim || reduce || STILL) return; const T0 = performance.now(), L0 = 2100, x0 = pts[0][0], nb = num.firstChild, nu = num.lastChild, tags = [...lay.querySelectorAll(".pt")]; tags.forEach(e => e.style.opacity = 0);
  const step1 = t => { const q = Math.max(0, Math.min(1, (t - T0 - 250) / L0)), X0 = x0 + (w - x0) * q; cr.setAttribute("width", f1(q < 1 ? X0 + 1 : w)); let c = R[0]; R.forEach(r => { if (x(r.d) <= X0) c = r; }); const [a, b] = parts(B, q < 1 ? c.v : last.v); if (nb.textContent !== a) nb.textContent = a; if (nu.textContent !== b) nu.textContent = b; tags.forEach(e => { if (q === 1 || x(new Date(+e.dataset.d).toISOString().slice(0, 10)) <= X0) e.style.opacity = 1; }); if (q < 1) sweep = requestAnimationFrame(step1); };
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
  const labs = [...new Set(B.rank.map(r => r.lab))], lo = 1490, hi = 1556, m = { l: big ? 110 : 84, r: 22, t: 14, b: 26 }, X = v => m.l + (v - lo) / (hi - lo) * (w - m.l - m.r), rh = (H - m.t - m.b) / labs.length, sv = S("svg", { width: w, height: H, "aria-hidden": "true" }), lay = h("div", { cls: "pl" }), P = [];
  [1490, 1510, 1530, 1550].forEach(v => { sv.append(S("line", { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: "#C5DBE9" })); const e = S("text", { x: X(v), y: H - 8, "text-anchor": "middle", fill: "#456279", "font-size": 11.5 }); e.textContent = v.toLocaleString("en-GB"); sv.append(e); });
  labs.forEach((l, i) => { const Y0 = m.t + rh * (i + .5); sv.append(S("line", { x1: m.l, x2: w - m.r, y1: Y0, y2: Y0, stroke: "#C5DBE9", "stroke-width": big ? 12 : 9, "stroke-linecap": "round" })); lay.append(h("span", { cls: "vl", css: `left:14px;top:${f1(Y0 - 10)}px` }, LAB(l).name)); const seen = []; B.rank.filter(r => r.lab === l).forEach(r => { let y0 = Y0; seen.forEach(s => { if (Math.abs(s[0] - X(r.v)) < 11) y0 = Y0 + (s[1] <= Y0 ? 1 : -1) * (big ? 11 : 9); }); seen.push([X(r.v), y0]); P.push({ r, X: X(r.v), Y: y0 }); sv.append(S("circle", { cx: f1(X(r.v)), cy: f1(y0), r: r === B.rank[0] ? (big ? 11 : 9) : big ? 8 : 6, fill: cardOpen === l ? "#D9432D" : r === B.rank.find(q => q.lab === l) ? "#173F5C" : "#7DADCD", stroke: "#E4F0F8", "stroke-width": 2 })); });
    const low = Math.max(...seen.map(s => s[1])), b = B.rank.find(r => r.lab === l), t = b.m, W0 = tw(t) * 12.5, X0 = Math.min(w - W0 - 6, Math.max(m.l, X(b.v) - W0 / 2)); lay.append(h("span", { cls: "vn", css: `left:${f1(X0)}px;top:${f1(low + (big ? 12 : 8))}px` }, t)); });
  plot.append(sv, lay); plot.setAttribute("role", "img"); plot.setAttribute("aria-label", "Arena rating by lab: " + B.rank.map(r => `${r.m} ${r.v}`).join(", ")); tips(plot, P, B);
}
/* the leaderboard */
function strip(B, r) {
  const w = 100, s = S("svg", { viewBox: `0 0 ${w} 18`, width: w, height: 18, "aria-hidden": "true" }), A = { puzzles: [0, 100], overall: [Math.min(150, r.lo || r.v), 183], tasks: [Math.log10(1), Math.log10(3700)], votes: [1485, 1555] }[B.id], q = v => 5 + Math.max(0, Math.min(1, ((B.id === "tasks" ? Math.log10(Math.max(1, v)) : v) - A[0]) / (A[1] - A[0]))) * (w - 10);
  s.append(S("line", { x1: 5, x2: w - 5, y1: 9, y2: 9, stroke: "#DCE9F2", "stroke-width": 6, "stroke-linecap": "round" }));
  if (B.id === "puzzles" || B.id === "votes") s.append(S("line", { x1: 5, x2: q(r.v), y1: 9, y2: 9, stroke: "#7DADCD", "stroke-width": 6, "stroke-linecap": "round" })); else if (r.lo) s.append(S("line", { x1: q(r.lo), x2: q(r.hi), y1: 9, y2: 9, stroke: "#B4D1E5", "stroke-width": 6, "stroke-linecap": "round" }));
  if (r.own != null) s.append(S("circle", { cx: q(r.own), cy: 9, r: 4.2, fill: "#fff", stroke: "#173F5C", "stroke-width": 1.6 }));
  s.append(S("circle", { cx: q(r.v), cy: 9, r: 5, fill: "#173F5C" })); return s;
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
  const B = BD("overall"), c = B.rank.find(isCn), o = B.rank.find(r => r.access === "open"), by = B.rows.slice().sort((a, b) => ms(a.d) - ms(b.d)), f = by.find(r => !isCn(r) && r.v >= c.v), mo = Math.round((ms(c.d) - ms(f.d)) / 2.6298e9), bar = (l, v, n, cls) => h("div", { cls: "gr " + (cls || "") }, h("span", {}, l), h("i", { css: `width:${((v - 100) / 80 * 100).toFixed(1)}%` }), h("b", {}, n));
  return [h("h2", {}, "Distance to China and open models"), h("div", { cls: "gapn" }, h("b", {}, mo), h("span", {}, mo === 1 ? "month" : "months", h("br"), "behind")), gapChart(B, c, f, mo),
    h("p", {}, `China's best on Epoch's index is ${c.m}, from ${LAB(c.lab).name}: ${fmt(B, c.v)} in ${dMonth(c.d)}. ${LAB(f.lab).name} passed that score in ${dMonth(f.d)} with ${f.m}.` + (o === c ? " It is also the best open model: anyone can download its weights." : ` The best open model is ${o.m}, from ${LAB(o.lab).name}, at ${fmt(B, o.v)}.`)),
    h("p", { cls: "src" }, "Worked out from release dates. Epoch's ranges overlap, so read it as about that long. Source: ", srcEl("EPOCH"), "."), h("p", { cls: "src" }, "Anthropic says US labs are rarely more than six to 12 months ahead of China's best, and its chief executive gives rival states as a reason not to stop altogether. Sources: ", srcEl("ANTSAFE", "third risk listed"), "; ", srcEl("AMO2", "opening section"), ". ", h("a", { href: urlOf("game"), "data-go": "game" }, "See the game"), ".")];
}
function gapChart(B, c, f, mo) {
  const el = h("div", { cls: "gc", role: "img", "aria-label": `${f.m} passed ${fmt(B, c.v)} on ${dFull(f.d)}. ${c.m} reached it on ${dFull(c.d)}.` }), from = ms(`${yr(c.d)}-01-01`), to = ms(`${yr(c.d) + 1}-01-12`);
  requestAnimationFrame(() => { const w = el.clientWidth, H = 190, lo = Math.floor(c.v / 10) * 10 - 10, hi = lead(B).v + 4, x = d => Math.max(0, (ms(d) - from) / (to - from) * (w - 12)), y = v => H - 22 - (v - lo) / (hi - lo) * (H - 34), sv = S("svg", { width: w, height: H, "aria-hidden": "true" });
    const path = R => { const p = []; R.forEach((r, i) => { if (i) p.push([x(r.d), y(R[i - 1].v)]); p.push([x(r.d), y(r.v)]); }); p.push([x(B.asOf), y(R[R.length - 1].v)]); return p.map((q, i) => (i ? "L" : "M") + f1(q[0]) + " " + f1(q[1])).join(""); };
    let t = -1; const cn = B.rows.filter(isCn).sort((a, b) => ms(a.d) - ms(b.d)).filter(r => r.v > t && ((t = r.v), 1)), us = B.rec.filter(r => !isCn(r)), i0 = us.findIndex(r => ms(r.d) >= from), U0 = us.slice(Math.max(0, i0 - 1));
    for (let m = 0; m < 12; m += 3) { const e = S("text", { x: f1(x(`${yr(c.d)}-${String(m + 1).padStart(2, "0")}-01`)), y: H - 5, fill: "#456279", "font-size": 11.5 }); e.textContent = MON[m]; sv.append(e); }
    sv.append(S("path", { d: path(U0), fill: "none", stroke: "#173F5C", "stroke-width": 4 }), S("path", { d: path(cn), fill: "none", stroke: "#7DADCD", "stroke-width": 4 }), S("line", { x1: f1(x(f.d)), x2: f1(x(c.d)), y1: f1(y(c.v)), y2: f1(y(c.v)), stroke: "#173F5C", "stroke-width": 1.6, "stroke-dasharray": "4 4" }), S("circle", { cx: f1(x(f.d)), cy: f1(y(f.v)), r: 6, fill: "#173F5C", stroke: "#E4F0F8", "stroke-width": 2 }), S("circle", { cx: f1(x(c.d)), cy: f1(y(c.v)), r: 6, fill: "#7DADCD", stroke: "#E4F0F8", "stroke-width": 2 }));
    const tag = (s, X0, Y0, cls) => h("span", { cls: "yl " + (cls || ""), css: `left:${f1(X0)}px;top:${f1(Y0)}px` }, s); el.append(sv, tag("The record", 0, y(U0[0].v) + 6, "hu"), tag("China's best", Math.min(w - 74, x(c.d) + 5), y(c.v) + 7, "hu"), tag(`${mo} months`, x(f.d) + 9, y(c.v) + 5)); });
  return el;
}
/* ---------- one lab, across all three parts ---------- */
function openCard(id, silent) {
  const l = LAB(id); if (!l) return; cardOpen = id; const n = l.node && byId[l.node], C = n && cascade(n.id), D = n ? Object.keys(C.direct).sort((a, b) => (C.direct[b][0].v || 0) - (C.direct[a][0].v || 0)) : [], back = { mode: "frontier", lab: id };
  const best = DATA.meta.boards.map(i => { const B = BD(i), r = B.rank.find(r => r.lab === id); return r && h("div", { cls: "row", role: "group" }, h("div", { cls: "a" }, h("span", {}, r.m), h("span", {}, fmt(B, r.v))), h("div", { cls: "c" }, `${B.tab}. Number ${B.rank.indexOf(r) + 1} on the list here.`)); }).filter(Boolean), mv = DATA.game.moves.filter(m => m.who === l.name), signed = ["openai", "anthropic", "google", "meta", "xai"].includes(id);
  card.replaceChildren(...[h("div", { cls: "hd" }, h("h2", {}, l.name), acts("Close", () => closeCard(), "cx")), l.of && h("p", { cls: "src" }, cap(l.of) + "."),
    h("h3", {}, "Its best models"), best,
    h("h3", {}, "Its money"), n ? [h("div", { cls: "wv" }, h("b", {}, n.v ? money(n.v) : "Not published"), n.v && h("span", {}, (n.worth.kind === "round" ? "last completed round" : "market value") + (n.name !== l.name ? " of " + n.name : ""))), n.worth && n.worth.next && h("p", { cls: "src" }, `${n.worth.next.label} in the round it is still raising.`),
      D.length > 0 && h("p", { css: "margin-top:8px" }, `If ${n.name} fails, ${D.length === 1 ? "one other is" : words(D.length) + " others are"} hit directly.`), D.slice(0, 3).map(i => h("div", { cls: "row", role: "group" }, h("div", { cls: "a" }, h("span", {}, h("i", { cls: "dot d" }), byId[i].name), h("span", {}, C.direct[i][0].v ? money(C.direct[i][0].v) : "")), h("div", { cls: "c" }, C.direct[i][0].t))),
      h("button", { cls: "cta", on: () => go({ mode: "company", id: n.id, back }) }, "See it on the money map")] : h("p", { cls: "src" }, "Not on the money map. No contract, stake or value for it was found in a document that could be opened."),
    (n && n.goal || mv.length > 0 || signed) && h("h3", {}, "Its place in the game"), n && n.goal && h("p", {}, n.goal.t, " ", h("span", { cls: "src" }, srcEl(n.goal.src, n.goal.loc))), signed && h("p", {}, "Signed the White House accord of 29 September 2026. ", h("span", { cls: "src" }, srcEl("ACCORD"))), mv.map(m => h("p", {}, `${m.day || dLong(m.d)}: ${m.t[0].toLowerCase() + m.t.slice(1)} `, h("span", { cls: "src" }, srcEl(m.src, m.loc)))), n && n.helps && interp(helpHinder(n))].flat(9).filter(Boolean));
  card.classList.add("on"); scrim.classList.add("on"); document.documentElement.classList.add("lock"); card.scrollTop = 0; if (!silent) { sel = { mode: "frontier", lab: id }; mark(sel); $("#cx").focus({ preventScroll: true }); } recolour();
}
function closeCard(quiet) { if (!cardOpen) return; cardOpen = null; card.classList.remove("on"); scrim.classList.remove("on"); document.documentElement.classList.remove("lock"); if (quiet) return; if (sel.mode === "frontier") { sel = { mode: "frontier", board }; mark(sel); recolour(); } }
const recolour = () => { const p = $(".plot"); if (p && view === "frontier") draw1(p, BD(board), $(".num"), false); };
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
    const mi = root.querySelector(".mini"); mi.firstChild.replaceChildren(...["ss", "sr", "rs", "rr"].map(i => h("u", { cls: q.all === "race" ? (i === "rr" ? "o" : "") : q.all === "slow" ? (i === "ss" ? "o" : "") : i === "ss" || i === "rr" ? "h" : "" }))); mi.lastChild.textContent = { race: "Both race", slow: "Both slow", trust: "It comes down to trust" }[q.all];
    root.querySelectorAll("[data-pre]").forEach(b => { const p = G0.presets[+b.dataset.pre][1]; b.setAttribute("aria-pressed", ["P", "H", "B", "V"].every(k => p[k] === GS[k])); });
    root.querySelectorAll("input[data-k]").forEach(i => { if (+i.value !== GS[i.dataset.k]) i.value = GS[i.dataset.k]; i.style.setProperty("--p", GS[i.dataset.k] / i.max * 100 + "%"); i.nextSibling.textContent = GS[i.dataset.k]; });
  };
  const why = h("p", { cls: "why" }, G0.presets[0][2]);
  const lever = ([k, t, max, note]) => h("div", { cls: "lv" }, h("label", { for: "g" + k }, t), h("div", { cls: "rg" }, (() => { const i = h("input", { type: "range", id: "g" + k, "data-k": k, min: 0, max, step: 1, value: GS[k] }); i.addEventListener("input", () => { GS[k] = +i.value; why.textContent = ""; paint(); }); return i; })(), h("output", {}, GS[k])), h("p", { cls: "src" }, note, " ", (G0.leverSrc[k] || []).map((s, i) => h("span", {}, i ? "; " : "", srcEl(s[0], s[1])))));
  const ev = [...G0.moves.map(m => ({ ...m, brake: 1 })), ...BD("overall").rec.filter(r => ms(r.d) >= ms(G0.since)).map(r => ({ d: r.d, who: LAB(r.lab).name, t: `${r.m} sets a new record: ${fmt(BD("overall"), r.v)}.` }))].sort((a, b) => ms(a.d) - ms(b.d));
  const root = h("div", { cls: "pg ga" },
    h("section", { cls: "g1" }, h("h1", { cls: "gt1" }, "Race or slow"), h("p", { cls: "sum" }, "Two labs choose at the same moment. The arrows show which way each would move, and what it gains by moving."), h("div", { cls: "pre", role: "group", "aria-label": "Set the board" }, G0.presets.map((p, i) => h("button", { "data-pre": i, on: () => { Object.assign(GS, p[1]); why.textContent = p[2]; paint(); } }, p[0]))), why, out),
    h("section", { cls: "g2" }, h("h2", {}, "Move the levers"), h("div", { cls: "mini" }, h("i", {}), h("span", {}, "")), G0.levers.map(lever), h("p", { cls: "src" }, "An illustration of the logic, not a forecast. The points are not dollars. The starting numbers are assumptions, except where a source is given for the direction.")),
    h("section", { cls: "g3" }, h("h2", {}, "Brakes and records since August"), h("div", { cls: "big3" }, h("div", {}, h("b", {}, R.length), h("span", {}, `new records since six companies signed the accord on ${dLong(G0.accord)}`)), h("div", {}, h("b", {}, "0"), h("span", {}, "penalties in it"))), h("ol", { cls: "tl" }, ev.map(e => h("li", { cls: e.brake ? "br1" : "rc" }, h("time", {}, e.day ? e.day.slice(0, 3) : dShort(e.d)), h("div", {}, h("b", {}, e.who), h("p", {}, e.t), e.src && h("span", { cls: "src" }, srcEl(e.src, e.loc)))))), h("p", { cls: "src" }, "Records are on Epoch's index: ", srcEl("EPOCH"), ". The brakes listed are the ones opened and read for this page, so others may exist.")),
    h("section", { cls: "g4" }, h("h2", {}, "What a shared rule is worth"), h("div", { cls: "bars" }, G0.paper.bars.map(([l, v, t], i) => h("div", { cls: "br" }, h("div", { cls: "bn" }, l), h("div", { cls: "bv" }, t), h("div", { cls: "bt" }, h("i", { css: `width:${v}%;background:${i === 0 ? "#173F5C" : "#7DADCD"}` }))))), h("p", {}, G0.paper.t), h("p", { cls: "src" }, "Source: ", srcEl(G0.paper.src, G0.paper.loc), ".")),
    h("section", { cls: "g5" }, h("h2", {}, "Players"), h("p", { cls: "src" }, "What pushes each one on and what holds it back. Interpretation, not sourced fact."), ["openai", "anthropic", "google", "microsoft", "amazon", "meta", "spacex", "nvidia"].map(i => byId[i]).filter(n => n && n.helps).map(n => h("button", { cls: "row pl2", on: () => go({ mode: "company", id: n.id, back: { mode: "game" } }) }, h("div", { cls: "a" }, h("span", {}, n.name)), h("div", { cls: "two" }, h("div", {}, h("small", {}, "Pushes it on"), n.helps), h("div", {}, h("small", {}, "Holds it back"), n.hinders))))),
    h("section", { cls: "g6" }, h("h2", {}, "Smaller games inside the money"), h("p", { cls: "src" }, "Each one lights up part of the map."), h("div", { cls: "st" }, storyRows())), siteFoot());
  page.replaceChildren(root); paint();
}

/* ---------- sources, updates and method ---------- */
let filter = "all";
function vSources(s, silent) {
  const B = h("div", { cls: "pg so" }), y = getY(), rows = DATA.links.filter(l => filter === "all" || l.type === filter), V = DATA.nodes.filter(n => n.worth).sort((a, b) => b.v - a.v), co = DATA.nodes.filter(n => !n.funds).length;
  const row = l => h("tr", {}, h("td", {}, l.n), h("td", {}, h("button", { cls: "tl1", on: () => go({ mode: "link", n: l.n }) }, `${name(l.from)} ${verb(l)} ${name(l.to)}`)), h("td", {}, h("div", { css: "font-weight:650" }, cap(l.amt)), h("div", { cls: "src" }, l.kind)), h("td", {}, l.period, l.exit && h("div", { cls: "src" }, "Exit: " + l.exit)), h("td", {}, STATUS[l.status]), h("td", { cls: "src" }, srcEl(l.src, l.loc), l.src2 && h("br"), l.src2 && srcEl(l.src2, l.loc2)));
  B.append(h("h1", { cls: "gt1" }, "Sources and updates"), h("p", { cls: "sum" }, "Every figure on Metriqs names the document it came from. If a document could not be opened, the figure is left out."),
    h("h2", {}, "What changed"), h("ul", { cls: "f" }, DATA.changes.slice().sort((a, b) => ms(b.d) - ms(a.d)).map(c => h("li", {}, h("div", { css: "font-weight:650" }, dFull(c.d)), c.t, c.src && c.src.length > 0 && h("div", { cls: "src" }, c.src.map((k, i) => h("span", {}, i ? "; " : "", srcEl(k))))))),
    h("h2", {}, "Rules for updates"), h("ul", { cls: "f" }, [["Models", "The four boards are read at their own sites. A score is changed only when two separate readings agree."], ["Money", "New filings and company statements are opened and read. A press report alone never changes a solid circle or adds a line."], ["Game", "Only statements by the labs or governments themselves, and published papers, are added."], ["Goal", "A date is added only from where it was said: an interview, an essay or a company document. Once it passes it is marked as passed, and it stays on the list."], ["Checks", "A separate check rejects any change with no source, no date or no entry in the list above. Large jumps wait for a person."]].map(([t, x]) => h("li", {}, h("div", { css: "font-weight:650" }, t), x))),
    h("h2", {}, "Boards"), h("ul", { cls: "f" }, DATA.meta.boards.map(i => { const b = BD(i); return h("li", {}, h("div", { css: "font-weight:650" }, `${b.tab}: ${b.test}`), `Read ${dLong(b.asOf)} ${yr(b.asOf)}. ${b.rows.length} models kept here. `, h("span", { cls: "src" }, srcEl(b.src, b.loc))); })),
    h("h2", {}, `The money map: all ${DATA.links.length} links`), h("p", { cls: "src" }, `As of ${dFull(DATA.meta.asOf)}. Do not add these figures together: a minimum, a maximum, a stake and a guarantee cap measure different things.`),
    h("div", { cls: "flt", role: "group", "aria-label": "Filter by type" }, [["all", "All"], ["pays", "Pays"], ["owns", "Owns part of"], ["guarantees", "Guarantees"], ["funds", "Funds"], ["covers", "Insurance"]].map(([k, t]) => h("button", { "aria-pressed": filter === k, on: () => { filter = k; vSources(s, true); } }, t))),
    h("table", { cls: "t" }, h("thead", {}, h("tr", {}, ["", "Link", "Figure", "When", "Status", "Source"].map(t => h("th", { scope: "col" }, t)))), h("tbody", {}, rows.map(row))),
    h("h2", {}, "What each company is worth"), h("p", { cls: "src" }, `In billions of dollars. Listed companies: market value at each year end and on ${dLong(DATA.meta.values)} ${yr(DATA.meta.values)}, from CompaniesMarketCap, a data provider. Private companies: the last round the company announced. A blank means no figure was opened.`),
    h("div", { cls: "sx" }, h("table", { cls: "w" }, h("thead", {}, h("tr", {}, ["", ...DATA.stepShort].map(t => h("th", { scope: "col" }, t)))), h("tbody", {}, V.map(n => h("tr", {}, h("th", { scope: "row" }, h("a", { href: DATA.sources[n.worth.src].url, target: "_blank", rel: "noopener" }, n.name)), n.worth.w.map(v => h("td", {}, v == null ? "" : v >= 100 ? Math.round(v).toLocaleString("en-GB") : v.toFixed(1)))))))),
    h("p", { cls: "src" }, `The headline total uses these ${DATA.group18.length}: ` + list(DATA.group18.map(name)) + "."),
    h("h2", {}, "Kept off the map, and why"), h("ul", { cls: "f" }, DATA.failed.map(f => h("li", {}, h("div", { css: "font-weight:650" }, f[0]), f[1]))), h("h3", {}, "Checked, but left off"), h("ul", { cls: "f" }, DATA.reserve.map(f => h("li", {}, h("div", { css: "font-weight:650" }, f[0]), f[1]))),
    h("h2", {}, "How this was made"), h("p", {}, "Links come from company filings and company statements, opened and read. Where a filing and a press report differ, the filing is used. Anthropic shows the most links partly because its prospectus discloses more than private rivals have to."), h("p", {}, `Not every link is here. Many chip sales, power deals and Chinese contracts have no public dollar figure, so they are missing rather than guessed. The map covers ${co} companies and ${DATA.nodes.reduce((a, n) => a + (n.funds ? n.funds.length : 0), 0)} funds.`), h("p", {}, "Built with Claude, which is made by Anthropic. Anthropic is on the map and its models are on the boards. Boards are ordered only by the score each one publishes."), h("p", {}, "Epoch's data is used under a Creative Commons Attribution licence. This is a map of disclosed relationships and published scores. It is not investment advice, and it does not predict that any company will fail."));
  B.append(siteFoot()); page.replaceChildren(B); setY(silent ? y : 0);
}

/* ---------- the goal: what AGI and ASI mean, and the dates people gave for them ---------- */
const GOAL = DATA.goal, localDay = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
/* today, or the date of the figures if the visitor's clock is behind it */
const today = () => STILL ? DATA.meta.asOf : localDay() > DATA.meta.asOf ? localDay() : DATA.meta.asOf;
const daysTo = d => Math.round((ms(d) - ms(today())) / 864e5);
/* the next date on the list, and the ones that have already passed */
function goalNow() {
  const D = GOAL.dates.filter(d => d.due).sort((a, b) => ms(a.due) - ms(b.due)), next = D.find(d => daysTo(d.due) >= 0), gone = D.filter(d => daysTo(d.due) < 0);
  return { next, gone, days: next && next.exact && daysTo(next.due) <= 99 ? daysTo(next.due) : null };
}
const goalFig = () => { const { next, days } = goalNow(); return !next ? String(GOAL.dates.filter(d => d.due).length) : days === 0 ? "Today" : days ? plural(days, "day", "days") : next.when; };
/* dates that are in a publication's words and not the speaker's own */
const VIA = { TIME26: "TIME" };
const byWho = d => d.who + (d.of ? ", " + d.of : "");
function goalSay() {
  const { next, gone, days } = goalNow(), n = gone.length, past = n ? `${cap(words(n))} ${n === 1 ? "date has" : "dates have"} already passed.` : GOAL.already;
  if (!next) return "dates were given for AGI or ASI, and all have passed.";
  const via = VIA[next.src] ? `, as reported by ${VIA[next.src]}` : "";
  return (days === 0 ? `is the date ${next.who} gave for ${next.what}${via}. ` : days ? `until the date ${next.who} gave for ${next.what}${via}. ` : `is the next date given: ${next.what}, from ${next.who}. `) + past;
}
/* every date on one line of time: from the day it was said to the day it falls due */
function dueChart(el, fs) {
  const w = el.clientWidth; if (!w) return; const D = GOAL.dates, big = w > 560, F = fs || (big ? 14.5 : 12.5), rh = F * 2.2, m = { l: 14, r: 14, t: F * 2 }, H = m.t + D.length * rh + F * 2.1, a = ms("2024-01-01"), z = ms("2048-07-01"), X = d => m.l + (ms(d) - a) / (z - a) * (w - m.l - m.r), foot = m.t + D.length * rh;
  const sv = S("svg", { width: w, height: f1(H), viewBox: `0 0 ${w} ${f1(H)}`, "aria-hidden": "true" }), txt = (t, x, y, o) => { const e = S("text", Object.assign({ x: f1(x), y: f1(y), "font-size": f1(F * .9), fill: "#456279" }, o || {})); e.textContent = t; sv.append(e); return e; };
  [2025, 2030, 2035, 2040, 2045].forEach(y => { const x = X(y + "-01-01"); sv.append(S("line", { x1: f1(x), x2: f1(x), y1: f1(m.t), y2: f1(foot), stroke: "#DCE9F2", "stroke-width": 1 })); txt(y, x, foot + F * 1.35, { "text-anchor": "middle" }); });
  const T0 = X(today()); sv.append(S("line", { x1: f1(T0), x2: f1(T0), y1: f1(F * 1.5), y2: f1(foot), stroke: "#173F5C", "stroke-width": 1.5, "stroke-dasharray": "4 4" })); txt("Today", T0, F * 1.1, { "text-anchor": "middle", "font-weight": 750, fill: "#12324A" });
  const under = S("g", {}); sv.append(under);
  D.forEach((d, i) => { const y = m.t + rh * (i + .5), x0 = X(d.said), x1 = d.due ? X(d.due) : x0, xf = d.from ? X(d.from) : x1, R = F * .42, far = x1 > w * .6;
    if (d.due) sv.append(S("line", { x1: f1(x0), x2: f1(xf), y1: f1(y), y2: f1(y), stroke: "#7DADCD", "stroke-width": 2.5 }), S("circle", { cx: f1(x0), cy: f1(y), r: f1(R * .62), fill: "#7DADCD" }));
    if (x1 - xf > R * 2) sv.append(S("line", { x1: f1(xf + R), x2: f1(x1 - R), y1: f1(y), y2: f1(y), stroke: "#173F5C", "stroke-width": f1(R * 2), "stroke-linecap": "round" })); else sv.append(S("circle", { cx: f1(x1), cy: f1(y), r: f1(R * 1.2), fill: "#173F5C" }));
    const W0 = (tw(d.s) + tw(d.k) * .95) * F + F * .4, lx = far ? Math.max(T0 + F * .8, x1 - W0 - F * 1.4) : Math.max(x1, d.now ? 0 : T0) + F * .8, g = S("text", { x: f1(lx), y: f1(y + F * .35), "font-size": F, fill: "#12324A", "letter-spacing": "-.01em" }), n = S("tspan", { "font-weight": 750 }), k = S("tspan", { fill: "#456279", dx: f1(F * .35) }); n.textContent = d.s; k.textContent = d.k; g.append(n, k);
    (far ? sv : under).append(S("rect", { x: f1(lx - F * .35), y: f1(y - F * .75), width: f1(W0 + F * .3), height: f1(F * 1.5), fill: "#fff" })); sv.append(g); });
  el.replaceChildren(sv); el.setAttribute("role", "img"); el.setAttribute("aria-label", "Dates given for AGI or ASI, from the day each was said to the day it falls due. " + D.map(d => `${d.s}, ${d.k}: ${d.when.toLowerCase()}`).join(". "));
}
/* the climb from AGI to ASI, drawn as steps */
function steps(small) {
  const N = GOAL.steps.length; return h("div", { cls: "stp" + (small ? " mini5" : ""), role: "img", "aria-label": "Five steps from AGI to ASI. " + GOAL.steps.map(s => `${s.n}, ${s.name}: ${s.t}`).join(". ") }, GOAL.steps.map((s, i) => h("div", { cls: "s" + (i === N - 1 ? " top" : ""), css: `--i:${i + 1};--h:${((i + 1) / N * 100).toFixed(0)}%` }, h("i", {}, small && i === N - 1 ? "ASI" : small && i === 1 ? "AGI" : !small ? s.n : ""), !small && h("b", {}, s.name), !small && h("span", {}, s.t))));
}
function vGoal() {
  const D = GOAL.dates, row = d => { const left = d.due && d.exact ? daysTo(d.due) : null, gone = d.due && daysTo(d.due) < 0, tag = d.now ? "In his view" : gone ? "Date passed" : left === 0 ? "Today" : left != null && left <= 99 ? plural(left, "day left", "days left") : "";
    return h("li", { cls: (d.now ? "now" : "") + (gone ? " gone" : "") }, h("div", { cls: "w" }, h("b", {}, d.when), tag && h("em", {}, tag)), h("div", { cls: "d" }, h("strong", {}, cap(d.what)), d.node ? h("a", { cls: "by", href: urlOf("company-" + d.node), "data-go": "company-" + d.node }, byWho(d)) : h("span", { cls: "by" }, byWho(d)), h("p", {}, d.t), h("p", { cls: "src" }, srcEl(d.src, d.loc), d.src2 && h("span", {}, "; ", srcEl(d.src2, d.loc2)), "."))); };
  const chart = h("div", { cls: "dch" });
  page.replaceChildren(h("div", { cls: "pg go" },
    h("section", { cls: "o1" }, h("h1", { cls: "gt1" }, "No agreed finish line"), h("p", { cls: "sum" }, "AGI usually means AI that can do most valuable work as well as people. ASI, or superintelligence, means better than everyone. No test settles either.")),
    h("section", { cls: "o2" }, h("h2", {}, "When they said it would come"), h("p", { cls: "src" }, "From the day it was said to the day it falls due."), chart, h("h2", { css: "margin-top:26px" }, "The dates, one by one"), h("ol", { cls: "due" }, D.map(row)), h("p", { cls: "src" }, "Each date is the speaker's own, on their own meaning of the words. This page makes no forecast.")),
    h("section", { cls: "o3" }, h("h2", {}, "From AGI to ASI"), steps(false), h("p", { cls: "src" }, GOAL.scale.t + " ", srcEl(GOAL.scale.src, GOAL.scale.loc), ".")),
    h("section", { cls: "o4" }, h("h2", {}, "What each one means by it"), h("ul", { cls: "f" }, DATA.claims.map(g => h("li", {}, h("div", { css: "font-weight:650" }, `${g.who}: ${g.tag}`), g.t, h("div", { cls: "src" }, srcEl(g.src, g.loc), g.src2 && h("span", {}, "; ", srcEl(g.src2, g.loc2))))))),
    h("section", { cls: "nexts" }, link("frontier", "nextl", h("span", {}, "How close the models are"), h("b", {}, fmt(BD("puzzles"), lead(BD("puzzles")).v)), h("small", {}, "on puzzles that people score 100% on.")), link("story-contract", "nextl", h("span", {}, "When AGI left the contract"), h("b", {}, "April 2026"), h("small", {}, "is when the terms OpenAI and Microsoft published stopped mentioning it."))), siteFoot())); dueChart(chart);
}

/* ---------- home: the whole race on one screen ---------- */
/* the money map in small: the same places and the same scale, with no controls */
function smallMap(el, fig, moving) {
  const w = el.clientWidth, H0 = el.clientHeight; if (!w || !H0) return () => {}; const L = w / H0 > 1.06 ? LAYS.wide : LAYS.phone, P = place(L), M = DATA.nodes.filter(n => n.worth), cut = L === LAYS.wide; /* a wide panel fits the three upper levels and lets the two lower ones run off its foot */
  let b = [1e9, 1e9, -1e9, -1e9]; M.filter(n => !cut || ["models", "cloud", "chips"].includes(n.tier)).forEach(n => { const q = P[n.id]; b = [Math.min(b[0], q.x - n.rp), Math.min(b[1], q.b - n.rp * 2), Math.max(b[2], q.x + n.rp), Math.max(b[3], q.b)]; });
  const k = Math.min((w - (cut ? 36 : 8)) / (b[2] - b[0]), (H0 - (cut ? 22 : 8)) / (b[3] - b[1])), ox = (w - (b[0] + b[2]) * k) / 2, oy = cut ? 4 - b[1] * k : (H0 - (b[1] + b[3]) * k) / 2, sv = S("svg", { width: w, height: H0, viewBox: `0 0 ${w} ${H0}`, "aria-hidden": "true" }), gl = S("g", { stroke: "#173F5C", "stroke-opacity": .4, fill: "none" }), gc = S("g", {}), gt = S("g", { "text-anchor": "middle", "font-weight": 750 });
  sv.append(gl, gc, gt); el.replaceChildren(sv);
  const at = i => { const n = byId[i], q = P[i]; return [q.x * k + ox, q.b * k + oy - n.r * k, n.r * k]; };
  Object.values(pairs).forEach(p => { const v = Math.max(0, ...p.ls.map(l => l.v || 0)); if (v < 20 || !byId[p.a].worth || !byId[p.z].worth) return; const a = at(p.a), z = at(p.z), dx = z[0] - a[0], dy = z[1] - a[1], d = Math.hypot(dx, dy); if (d < a[2] + z[2] + 1) return; gl.append(S("line", { x1: f1(a[0] + dx / d * a[2]), y1: f1(a[1] + dy / d * a[2]), x2: f1(z[0] - dx / d * z[2]), y2: f1(z[1] - dy / d * z[2]), "stroke-width": f1(Math.max(1, Math.min(9, v * LW * k * 1.4))) })); });
  DATA.nodes.filter(n => n.funds).forEach(n => { const q = P[n.id]; n.grid.forEach(g => { const X = (q.x + g[0]) * k + ox, Y = (q.b + g[1]) * k + oy; if (X > 2 && X < w - 2) gc.append(S("circle", { cx: f1(X), cy: f1(Y), r: f1(Math.max(1.2, DOT * .8 * k)), fill: n.id === "f_both" ? "#173F5C" : "#7DADCD" })); }); });
  const C = M.map(n => { const c = S("circle", { fill: COL[n.layer][0], cx: f1(P[n.id].x * k + ox) }); gc.append(c); const R = n.r * k, fs = Math.min(17, R * .46, R * 1.72 / tw(n.name)), t = fs >= (CARD ? 7 : 8.6) ? S("text", { x: f1(P[n.id].x * k + ox), y: f1(P[n.id].b * k + oy - R + fs * .34), "font-size": f1(fs), fill: n.layer === "racing" ? "#fff" : "#12324A", "letter-spacing": "-.015em" }) : null; if (t) { t.textContent = n.name; gt.append(t); } return { n, c, b: P[n.id].b * k + oy }; });
  const put1 = t => { C.forEach(({ n, c, b }) => { const v = worthAt(n, t), r = v ? U(v) * k : 0; c.setAttribute("r", f1(r)); c.setAttribute("cy", f1(b - r)); }); if (fig) fig.textContent = money(totAt(t)); gt.style.opacity = gl.style.opacity = t > 3.6 ? Math.min(1, (t - 3.6) / .4) : 0; };
  if (!moving) { put1(4); return () => {}; } put1(0); if (fig) fig.textContent = money(totAt(4)); /* the figure is today's until the circles start to grow */
  return () => { const T0 = performance.now(), D0 = 3400; let id; const run = t => { const u = Math.min(1, (t - T0) / D0), v = u * 4, i = Math.min(3, Math.floor(v)), f = v - i; put1(u < 1 ? i + f * f * (3 - 2 * f) : 4); if (u < 1 && el.isConnected) id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); };
}
/* the game in small: four outcomes, and the way each lab would move */
const smallGame = () => { const q = solve(G0.start), c = (id, t) => h("i", { cls: (q.all === "race" && id === "rr") || (q.all === "slow" && id === "ss") ? "on" : "" }, t), ar = (cls, g) => h("u", { cls: cls + (g > 0 ? "" : " bk") }); return h("div", { cls: "sg4", role: "img", "aria-label": "Two labs each choose to slow or race. Both end up racing." }, c("ss", "Both slow"), ar("h", q.gA), c("sr", "Only you slow"), ar("v", q.gA), h("s", {}), ar("v", q.gB), c("rs", "Only you race"), ar("h", q.gB), c("rr", "Both race")); };
const homeRun = []; let homeEye = null;
function vHome(s, silent) {
  const P = BD("puzzles"), L = lead(P), first = P.rec[0], [n, u] = parts(P, L.v), R = sinceAccord(), move = !(reduce || STILL);
  const plot = h("div", { cls: "plot" }), num = h("div", { cls: "num" }, h("b", {}, n), h("i", {}, u)), mapEl = h("div", { cls: "smap" }), mf = h("b", {}, money(DATA.totals[4])), gf = goalFig();
  const panel = (cls, to, label, fig, text, art, cta) => h("a", { cls: "qd " + cls, href: urlOf(to), "data-go": to }, h("div", { cls: "qh" }, h("h2", {}, label), h("span", { cls: "qc" }, cta)), h("div", { cls: "qw" }, fig, h("p", {}, text)), art);
  const hits = DATA.nodes.filter(n => !n.funds).map(n => [n, Object.keys(cascade(n.id).direct).length]).sort((a, b) => b[1] - a[1] || (b[0].v || 0) - (a[0].v || 0)).slice(0, 8), mx = hits[0][1];
  const log = DATA.changes.slice().sort((a, b) => ms(b.d) - ms(a.d)).slice(0, 2);
  page.replaceChildren(h("div", { cls: "hm" },
    h("div", { cls: "bento" },
      h("section", { cls: "hi" }, h("h1", {}, "The race to AGI, measured"), h("p", {}, "How good the models are, who pays for them, and why it is hard to slow down. Every figure opens to its source.")),
      panel("qa", "frontier", "Frontier", num, `is the best AI score on ${P.test}, a set of puzzle games. People score 100%. In ${MONTH[mon(first.d)]} the best was ${fmt(P, first.v)}.`, plot, "Leaderboard"),
      panel("qb", "money", "Money", h("div", { cls: "num" }, mf), `is what ${DATA.group18.length} listed companies in the race are worth. At the end of 2022 it was ${money(DATA.totals[0])}.`, mapEl, "Open the map"),
      panel("qg", "game", "Game", h("div", { cls: "num" }, h("b", {}, R.length)), `new model record${R.length === 1 ? "" : "s"} since six companies signed an accord on ${dLong(G0.accord)}. It has no penalties.`, smallGame(), "Play it"),
      panel("qo", "goal", "Goal", h("div", { cls: "num" }, h("b", { css: gf.length > 7 ? "--k:.62" : "" }, gf)), goalSay(), steps(true), "Every date given"),
      h("section", { cls: "ht" }, h("h2", {}, "What changed"), h("ul", {}, log.map(c => h("li", {}, h("time", { datetime: c.d }, dFull(c.d)), h("span", {}, c.t)))), link("sources", "ln2", "Sources and updates"))),
    h("div", { cls: "pg h2c" },
      h("section", {}, h("h2", {}, "If one failed, who would be hit"), h("p", { cls: "src" }, "Companies on the map with a contract, stake or guarantee that hangs on each one. Anthropic's count is high partly because its prospectus discloses more than private rivals have to. This does not predict that any of them will fail."), h("div", { cls: "hb" }, hits.map(([n, c]) => h("a", { href: urlOf("company-" + n.id), "data-go": "company-" + n.id }, h("span", {}, n.name), h("i", {}, h("u", { css: `width:${(c / mx * 100).toFixed(1)}%` })), h("b", {}, c))))),
      h("section", {}, h("h2", {}, "Stories"), h("p", { cls: "src" }, "Each one lights up part of the map."), h("div", { cls: "st2" }, storyRows())), siteFoot())));
  if (homeEye) homeEye.disconnect(); draw1(plot, P, num, false, "#fff"); const grow = smallMap(mapEl, mf, move && !silent || move && !homeRun.length);
  if (!move || homeRun.length) { if (homeRun.length) smallMap(mapEl, mf, false); return; }
  /* each picture moves once, when it is first seen */
  const todo = new Map([[plot, () => draw1(plot, P, num, true, "#fff")], [mapEl, grow]]); homeEye = new IntersectionObserver(E => E.forEach(e => { if (!e.isIntersecting || !todo.has(e.target)) return; const f = todo.get(e.target); todo.delete(e.target); homeEye.unobserve(e.target); homeRun.push(1); f(); }), { threshold: .3 }); todo.forEach((f, e) => homeEye.observe(e));
}
/* the foot of every page */
const siteFoot = () => h("footer", { cls: "sf" }, h("div", {}, h("b", {}, "Metriqs"), h("p", {}, "The race to AGI in public figures. This is not investment advice, and it does not predict that any company will fail. Built with Claude, which is made by Anthropic, one of the companies on the map.")), h("nav", { "aria-label": "More" }, link("sources", "", "Sources and updates"), link("reading", "", "How to read the map"), link("worth", "", "What each company is worth"), h("a", { href: "https://x.com/t_p_cameron", rel: "me noopener", target: "_blank" }, "Updates on X")));

/* ---------- preview cards: the picture X and other sites show beside a link. Only drawn when tools/cards.py asks for them ---------- */
const labBoard = l => DATA.meta.boards.map(BD).find(B => B.id !== "votes" && B.rank.some(r => r.lab === l)) || BD("votes");
function cardView(x) {
  const s = parse(x), m = metaOf(x), n = s.mode === "company" && byId[s.id], l = s.mode === "link" && byN[s.n], P = BD(s.board || DATA.meta.open), art = h("div", { cls: "ca" });
  document.body.classList.add("cardm"); const onMap = !PAGES[s.mode]; document.body.classList.toggle("onmap", onMap);
  let big = "", t = m.t, d = "";
  if (s.mode === "home") d = "The models, the money, the game and the goal";
  else if (s.mode === "frontier" && !s.lab) { big = fmt(P, lead(P).v); t = { puzzles: "The best AI score on puzzles people clear", overall: "The best AI model on Epoch's index", tasks: "How long a task AI can finish", votes: "The AI model people prefer" }[P.id]; d = lead(P).m.replace(" (early)", ""); }
  else if (s.lab) { t = LAB(s.lab).name; const B = labBoard(s.lab), q = B.rank.find(r => r.lab === s.lab); d = `${q.m}: ${fmt(B, q.v)} on ${WB[B.id]}`; }
  else if (n) { const c = Object.keys(cascade(n.id).direct).length; d = n.funds ? "Named in the labs' 2026 rounds, or in Anthropic's prospectus" : c ? `If it failed, ${c === 1 ? "one other" : c + " others"} would be hit directly` : n.v ? `Worth ${money(n.v)}` : ""; }
  else if (l) { big = l.amt.length < 22 ? cap(l.amt) : ""; t = `${name(l.from)} ${verb(l)} ${name(l.to)}`; d = big ? STATUS[l.status] : cap(l.amt); }
  else if (s.mode === "map" || s.mode === "worth") { big = money(DATA.totals[4]); t = s.mode === "map" ? "The money behind AGI, drawn to scale" : m.t; d = `Up from ${money(DATA.totals[0])} at the end of 2022`; }
  else if (s.mode === "game") { t = "Race or slow"; d = "The game the AI labs are in"; }
  else if (s.mode === "goal") { t = "The dates given for AGI"; d = `${cap(words(DATA.goal.dates.length))} of them, each traced to where it was said`; }
  else if (s.mode === "group" || s.mode === "level") d = "Part of the money map"; else if (s.mode === "story") d = "A story from the money map";
  /* the title takes the largest size that fits its column */
  const W0 = s.mode === "goal" ? 176 : 206, ws = t.split(" "), linesAt = F => { let c = 1, w = 0; ws.forEach(q => { const a = tw(q) * F * .97; if (w && w + a + F * .26 > W0) { c++; w = a; } else w += (w ? F * .26 : 0) + a; }); return c; }; let F = big ? 27 : 40; const room = big ? 122 : 176; while (F > 15 && (Math.max(...ws.map(q => tw(q) * F * .97)) > W0 || linesAt(F) * F * 1.04 > room)) F -= .5;
  document.body.append(h("div", { cls: "cv" + (s.mode === "goal" ? " nar" : "") }, h("div", { cls: "cl" }, h("div", { cls: "cb" }, $(".brand svg").cloneNode(true), "Metriqs"), h("div", { cls: "cm" }, big && h("b", { css: `font-size:${f1(Math.min(58, W0 / tw(big) * .98))}px` }, big), h("strong", { css: `font-size:${F}px` }, t), d && h("p", {}, d))), art));
  if (onMap) { layout(); go(s, true); fitAll(true); if (hl) { const v = s.mode === "company" ? [s.id, ...Object.keys(hl.hit)] : hl.focus.size ? [...hl.focus] : null; if (s.mode === "group") { hl.ghost = null; gatherTo(""); fitIds(v, 3, 30); } else if (s.mode !== "level" && v) fitIds(v, 4.2, 26); } draw(); return; }
  if (s.mode === "home") return smallMap(art, null, false), art.classList.add("hx");
  if (s.mode === "frontier") { const p = h("div", { cls: "plot" }); art.append(p); if (s.lab) { cardOpen = s.lab; draw1(p, labBoard(s.lab), h("div", {}, h("b"), h("i")), false); } else draw1(p, P, h("div", {}, h("b"), h("i")), false); return; }
  if (s.mode === "game") return art.append(smallGame()), art.classList.add("gx"); if (s.mode === "goal") { const c = h("div", { cls: "dch" }); art.append(c); art.classList.add("ox"); dueChart(c, 11.6); return; }
  smallMap(art, null, false); art.classList.add("hx");
}

/* ---------- start ---------- */
if (CARD) cardView(here()); else {
  const y = PATHS && history.state && history.state.y; layout(); go(parse(here()), true); if (y && view !== "money") setY(y); /* a reload keeps its place */
  if (PATHS) addEventListener("pagehide", () => { try { history.replaceState({ y: view === "money" ? 0 : getY() }, ""); } catch (e) {} });
}

})();
