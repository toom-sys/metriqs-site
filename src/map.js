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
