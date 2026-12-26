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
      panel("qo", "goal", "Goal", h("div", { cls: "num" }, h("b", { css: gf.length > 7 ? "font-size:.62em" : "" }, gf)), goalSay(), steps(true), "Every date given"),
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
