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
