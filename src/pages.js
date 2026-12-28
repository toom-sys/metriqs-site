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
