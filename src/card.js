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
