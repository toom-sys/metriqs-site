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
