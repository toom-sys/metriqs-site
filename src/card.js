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
