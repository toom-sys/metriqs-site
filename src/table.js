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
