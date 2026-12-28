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
