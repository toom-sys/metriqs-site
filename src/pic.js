/* ---------- a picture to share, drawn here from what is on the page, so the two always match ---------- */
const PICW = 540, PICH = 675; /* saved at twice this size, the tall shape that phones show largest */
const FONTOF = f => f || TXT;
/* copy a drawing onto a canvas: only the few shapes our drawings use */
function inkOn(c, n, up) {
  if (n.nodeType !== 1) return; const s = Object.assign({}, up), a = k => n.getAttribute(k), num = (k, d) => a(k) == null ? d || 0 : +a(k); ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "font-size", "font-weight", "font-family", "text-anchor", "paint-order", "letter-spacing"].forEach(k => { if (a(k) != null) s[k] = a(k); });
  c.save(); if (a("opacity") != null) c.globalAlpha *= +a("opacity");
  (a("transform") || "").replace(/(\w+)\(([^)]*)\)/g, (_, f, v) => { const q = v.split(/[ ,]+/).map(Number); if (f === "translate") c.translate(q[0], q[1] || 0); if (f === "scale") c.scale(q[0], q[1] == null ? q[0] : q[1]); if (f === "rotate") { c.translate(q[1] || 0, q[2] || 0); c.rotate(q[0] * Math.PI / 180); c.translate(-(q[1] || 0), -(q[2] || 0)); } });
  const line = () => { c.strokeStyle = s.stroke; c.lineWidth = +s["stroke-width"] || 1; c.setLineDash((s["stroke-dasharray"] || "none") === "none" ? [] : s["stroke-dasharray"].split(/[ ,]+/).map(Number)); c.lineCap = s["stroke-linecap"] || "butt"; c.lineJoin = s["stroke-linejoin"] || "miter"; };
  const paint = p => { if (s.fill !== "none") { c.fillStyle = s.fill || "#000"; c.fill(p); } if (s.stroke && s.stroke !== "none") { line(); const g = c.globalAlpha; c.globalAlpha = g * num("stroke-opacity", 1); c.stroke(p); c.globalAlpha = g; } }, t = n.tagName, P = new Path2D();
  if (t === "g" || t === "svg") [...n.childNodes].forEach(k => inkOn(c, k, s));
  else if (t === "rect") paint(boxP(num("x"), num("y"), num("width"), num("height"), num("rx")));
  else if (t === "circle") { P.arc(num("cx"), num("cy"), num("r"), 0, 7); paint(P); } else if (t === "ellipse") { P.ellipse(num("cx"), num("cy"), num("rx"), num("ry"), 0, 0, 7); paint(P); }
  else if (t === "line") { P.moveTo(num("x1"), num("y1")); P.lineTo(num("x2"), num("y2")); paint(P); } else if (t === "path") paint(new Path2D(a("d")));
  else if (t === "text") {
    c.font = `${s["font-weight"] || 500} ${s["font-size"] || 16}px ${FONTOF(s["font-family"])}`; c.textAlign = { middle: "center", end: "right" }[s["text-anchor"]] || "left"; c.fillStyle = s.fill || "#000"; if ("letterSpacing" in c && s["letter-spacing"]) c.letterSpacing = f1(parseFloat(s["letter-spacing"]) * s["font-size"]) + "px";
    let y = num("y"); (n.children.length ? [...n.children] : [n]).forEach(k => { const x = k === n ? num("x") : +(k.getAttribute("x") || a("x")); if (k !== n) y += +(k.getAttribute("dy") || 0); if (s["paint-order"] === "stroke" && s.stroke) { line(); c.strokeText(k.textContent, x, y); } c.fillText(k.textContent, x, y); });
  }
  c.restore();
}
function boxP(x, y, w, h0, r) { const p = new Path2D(), q = Math.min(r || 0, w / 2, h0 / 2); p.moveTo(x + q, y); p.arcTo(x + w, y, x + w, y + h0, q); p.arcTo(x + w, y + h0, x, y + h0, q); p.arcTo(x, y + h0, x, y, q); p.arcTo(x, y, x + w, y, q); p.closePath(); return p; }
const word = (c, t, x, y, s, w, col, al, f) => { c.font = `${w} ${s}px ${FONTOF(f)}`; c.textAlign = al || "left"; c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; };

/* the table itself: felt, lines, name plates, cards and chips */
function tableOn(c, view, seat, w) {
  const was = [TS.view, TS.seat, TS.rot]; TS.view = view; TS.seat = seat || ""; TS.rot = seatIx(seat || TB.front.seat || SEATS[0].id); const G = geomT(w), P = {}, base = S("g", {}), ov = S("g", {}); SEATS.forEach((s, i) => P[s.id] = ringAt(G, mod9(i - TS.rot))); feltOn(base, G); OVER[view](ov, P, G); inkOn(c, base); inkOn(c, ov);
  const chips = (n, x, y) => { for (let i = 0; i < n; i++) { c.fillStyle = FT0.gold; c.fill(boxP(x, y - 4 - i * 5, 18, 4, 1.5)); } }, gone = view === "contagion" && seat;
  SEATS.forEach(s => {
    const p = P[s.id], x = p[0] - G.pw / 2, y = p[1] - G.ph / 2, m = markOf(s), foot1 = atFoot(s.id), out = gone && s.id === seat, st = m[3], bad = out || st === "hit"; c.save(); if (st === "safe") c.globalAlpha = .6;
    if (!foot1) TB.layers.forEach((l, k) => { const q = s.hand[l.id][0], x1 = x + 8 + k * 15, y1 = y - 17; c.lineWidth = 1.5; if (q === "own") { c.fillStyle = "#fff"; c.fill(boxP(x1, y1, 12, 19, 2)); } else { c.strokeStyle = q === "soon" ? "#fff" : "#6F93AB"; c.stroke(boxP(x1 + .75, y1 + .75, 10.5, 18, 2)); if (q === "soon") { c.fillStyle = "#fff"; c.fill(new Path2D(`M${x1 + 12} ${y1}v18h-12z`)); } } });
    if (out) c.globalAlpha = .3; chips(Math.max(1, Math.round(s.cash.v / TB.chip)), foot1 ? x + G.pw + 10 : x + G.pw - 26, foot1 ? y + G.ph - 4 : y); c.globalAlpha = st === "safe" ? .6 : 1;
    c.fillStyle = bad ? "#4A1530" : "#0A2233"; const bp = boxP(x, y, G.pw, G.ph, 6); c.fill(bp); c.lineWidth = 1.5; c.strokeStyle = bad || st === "nxt" ? FT0.clar : seat === s.id ? FT0.gold : "#3B6480"; c.setLineDash(st === "nxt" ? [4, 3] : []); c.stroke(bp); c.setLineDash([]);
    const nw = word(c, oneName(s), x + 8, y + 18, 17, 700, "#fff", "left", HED); if (out) { c.fillRect(x + 8, y + 11, nw, 2); } word(c, coName(s.id), x + 8, y + 36, 14, 400, "#B9D3E4"); word(c, m[0], x + G.pw - 8, y + 36, 14, 700, m[2] ? FT0.clar : "#fff", "right");
    if (s.kind === "dealer") { c.fillStyle = "#fff"; const q = new Path2D(); q.arc(x + G.pw - 17, y + 13, 10, 0, 7); c.fill(q); word(c, "D", x + G.pw - 17, y + 18, 14, 700, "#12324A", "center", HED); } c.restore();
  });
  const s = footSeat(), x0 = w / 2 - (G.hw * 5 + 20) / 2; c.save(); if (gone) c.globalAlpha = .35;
  TB.layers.forEach((l, k) => { const q = s.hand[l.id][0], x = x0 + k * (G.hw + 5), y = G.handY, p = boxP(x, y, G.hw, G.hh, 6), own = q === "own"; c.fillStyle = own ? "#fff" : "#0F2E43"; c.fill(p); if (q === "soon") { c.save(); c.clip(p); c.fillStyle = "#3B6480"; c.fill(new Path2D(`M${x + G.hw} ${y + 18}v${G.hh}h${-G.hw}z`)); c.restore(); } if (!own) { c.lineWidth = 1.5; c.strokeStyle = q === "soon" ? "#fff" : "#6F93AB"; c.stroke(p); }
    c.save(); c.translate(x + 7, y + 7); c.scale(.92, .92); const ic = new Path2D(LICON[l.id]); c.strokeStyle = c.fillStyle = own ? "#12324A" : "#B9D3E4"; c.lineWidth = 2; c.lineCap = c.lineJoin = "round"; if (l.id === "power") c.fill(ic); c.stroke(ic); c.restore(); word(c, l.n, x + 7, y + G.hh - 25, 14, 700, own ? "#12324A" : "#fff"); word(c, TB.held[q][0], x + 7, y + G.hh - 9, 14, 400, own ? "#12324A" : "#B9D3E4"); });
  c.restore(); [TS.view, TS.seat, TS.rot] = was; return G.h;
}
/* a headline in even lines: each sentence on its own line when they fit, and no word left alone at the end */
function evenT(t, max, z) {
  const S1 = t.split(/(?<=[.?!]) (?=[A-Z])/), one = q => { let L = wrapT(q, max, z, 700, HED); for (let w = max - 8; L.length > 1 && w > max * .5; w -= 8) { const M = wrapT(q, w, z, 700, HED); if (M.length > L.length || M.some(l => tws(l, z, 700, HED) > max)) break; L = M; } return L; }; const A = S1.flatMap(one), B = one(t); return A.length <= B.length ? A : B;
}
/* the whole picture for one address */
async function drawPic(x, v) {
  const s = parse(x), n = s.mode === "news" && s.id && newsBy[s.id], c1 = s.seat && seatBy[s.seat], vw = viewBy[v || s.view || TB.front.view]; await Promise.all([document.fonts.load("700 30px Besley"), document.fonts.load('400 14px "Schibsted Grotesk"'), document.fonts.load('700 14px "Schibsted Grotesk"')]).catch(() => 0);
  const e = document.createElement("canvas"); e.width = PICW * 2; e.height = PICH * 2; const c = e.getContext("2d"); c.scale(2, 2); c.fillStyle = "#12324A"; c.fillRect(0, 0, PICW, PICH); c.textBaseline = "alphabetic";
  const m = 24, q = n ? whenOf(n) : c1 ? `${c1.boss}, ${coName(c1.id)}` : vw.q, t = n ? n.title : c1 ? ANSWER[vw.id](c1).h : viewH(vw), sizes = [[36, 40], [32, 36], [29, 33], [26, 30]], fit = sizes.find(([z]) => evenT(t, PICW - m * 2, z).length <= (z > 30 ? 2 : 3)) || sizes[3], L = evenT(t, PICW - m * 2, fit[0]);
  c.save(); c.translate(m, 19); c.scale(.75, .75); c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 4.6; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D("M4 26V20H12V13H20V7H25")); const dt = new Path2D(); dt.arc(26, 7, 4.6, 0, 7); c.fill(dt); c.restore(); word(c, "Metriqs", m + 31, 39, 23, 700, "#fff", "left", HED); word(c, longDate(DATA.meta.asOf), PICW - m, 38, 14, 400, "#B9D3E4", "right");
  word(c, q, m, 74, 16, 400, "#B9D3E4"); let y = 82 + fit[0]; L.forEach(l => { word(c, l, m, y, fit[0], 700, "#fff", "left", HED); y += fit[1]; }); y -= fit[1] - 16;
  const say = n ? n.sum : c1 && vw.key2 || vw.key, foot = wrapT(say, n ? PICW - m * 2 : 392, n ? 19 : 14, 400), lh = n ? 26 : 18, y1 = PICH - 22 - (n ? 34 : 0) - (foot.length - 1) * lh, room = y1 - (n ? 40 : 26) - y;
  if (n) { const r = FIG[n.fig || "table"](PICW - m * 2, n, DK, { mini: false, h: 0 }); if (r) { const k = Math.min(1, room / r.h); c.save(); c.translate(m + (PICW - m * 2) * (1 - k) / 2, y + Math.max(8, (room - r.h * k) / 2)); c.scale(k, k); inkOn(c, r.g); c.restore(); } }
  else { const h1 = geomT(PICW).h, k = Math.min(1, room / h1); c.save(); c.translate(PICW * (1 - k) / 2, y + (room - h1 * k) / 2); c.scale(k, k); tableOn(c, vw.id, s.seat, PICW); c.restore(); }
  foot.forEach((l, i) => word(c, l, m, y1 + i * lh, n ? 19 : 14, 400, n ? "#fff" : "#B9D3E4")); word(c, "metriqs.io", PICW - m, PICH - 22, 19, 700, "#fff", "right"); return e;
}
/* the phone's own share sheet when there is one. Otherwise the picture opens, ready to save */
let picE = null;
async function sharePic(b) {
  const x = b.dataset.pic, v = b.dataset.v, say = b.textContent; b.textContent = "Drawing"; let blob; try { const e = await drawPic(x, v); blob = await new Promise(r => e.toBlob(r, "image/png")); } finally { b.textContent = say; } if (!blob) return;
  const f = new File([blob], `metriqs-${x}${v && !x.startsWith("news") && !x.endsWith(v) ? "-" + v : ""}.png`, { type: "image/png" });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: xText(x, v) + "\n\nhttps://metriqs.io" + pathOf(x) }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const u = URL.createObjectURL(blob); if (picE) picE.remove(); picE = h("dialog", { id: "pic", "aria-label": "Picture to share" }, h("img", { src: u, alt: xText(x, v), width: PICW, height: PICH }), h("div", { cls: "shr" }, h("a", { cls: "x", href: u, download: f.name }, "Save the picture"), h("a", { cls: "x", href: xLink(x, v), target: "_blank", rel: "noopener" }, "Post on X"), h("button", { cls: "x", type: "button", on: () => picE.close() }, "Close")), h("p", { cls: "note" }, "On a phone, press and hold the picture to save it."));
  picE.addEventListener("close", () => { URL.revokeObjectURL(u); picE.remove(); picE = null; }); picE.addEventListener("click", e => { if (e.target === picE) picE.close(); }); document.body.append(picE); picE.showModal();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-pic]"); if (b) sharePic(b); });
