/* The pictures: one for each story, plus the charts on the front page. Every one is drawn to the width it has, so its words stay at the page's own text sizes. */
const TXT = '"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif', HED = "Besley,Georgia,serif";
const LT = { ink: "#12324A", soft: "#456279", rule: "#C5DAE8", bg: "#E9F3FA", fill: "#fff", blue: "#1C6DB5", gold: "#B87400", clar: "#A80F3C", mid: "#7DADCD" };
const DK = { ink: "#FFFFFF", soft: "#B9D3E4", rule: "#3B5A72", bg: "#12324A", fill: "#1D4460", blue: "#6FB7EA", gold: "#F2B33D", clar: "#F2557F", mid: "#8DB9D6" };
const mcx = document.createElement("canvas").getContext("2d");
const tws = (t, s, w, f) => { mcx.font = `${w || 500} ${s}px ${f || TXT}`; return mcx.measureText(t).width; };
const wrapT = (t, max, s, w, f) => { const o = []; let l = ""; String(t).split(" ").forEach(q => { const n = l ? l + " " + q : q; if (l && tws(n, s, w, f) > max) { o.push(l); l = q; } else l = n; }); if (l) o.push(l); return o; };
/* words in a drawing. Returns the height used */
function Tx(g, x, y, t, o) {
  o = o || {}; const s = o.s || 16, L = o.max ? wrapT(t, o.max, s, o.w, o.f) : [String(t)], lh = o.lh || (s > 16 ? s * 1.25 : 20), e = S("text", { x: f1(x), y: f1(y), "font-size": s, "font-weight": o.w || 500, fill: o.c || LT.ink, "text-anchor": o.a || "start" });
  if (o.f) e.setAttribute("font-family", o.f); if (s >= 24) e.setAttribute("letter-spacing", "-.02em"); L.forEach((q, i) => { const n = S("tspan", { x: f1(x), dy: i ? lh : 0 }); n.textContent = q; e.append(n); }); g.append(e); return L.length * lh;
}
const R4 = (g, x, y, w, h0, o) => { const e = S("rect", Object.assign({ x: f1(x), y: f1(y), width: f1(Math.max(0, w)), height: f1(Math.max(0, h0)) }, o)); g.append(e); return e; };
const C3 = (g, x, y, r, o) => { const e = S("circle", Object.assign({ cx: f1(x), cy: f1(y), r: f1(r) }, o)); g.append(e); return e; };
const P2 = (g, d, o) => { const e = S("path", Object.assign({ d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, o)); g.append(e); return e; };
/* the three signs used everywhere: stop, go, and a plain step */
function sign(g, k, x, y, r, c) {
  const q = S("g", { class: "mk" }); g.append(q);
  if (k === "stop") { R4(q, x - r, y - r, r * 2, r * 2, { fill: c.clar }); [-1, 1].forEach(s => R4(q, x + s * r * .32 - r * .14, y - r * .45, r * .28, r * .9, { fill: "#fff" })); }
  else if (k === "launch") { C3(q, x, y, r * 1.06, { fill: c.ink }); q.append(S("path", { d: `M${f1(x - r * .32)} ${f1(y - r * .5)}L${f1(x + r * .56)} ${f1(y)}L${f1(x - r * .32)} ${f1(y + r * .5)}Z`, fill: c.bg })); }
  else C3(q, x, y, r * .5, { fill: c.blue, stroke: c.bg, "stroke-width": 3 });
  return q;
}
const dOf = (a, b) => Math.round((ms(b) - ms(a)) / 864e5), dayN = d => `${dWeek(d)} ${day(d)}`;

/* a small label */
const L4 = (g, x, y, t, c, a, w) => Tx(g, x, y, t, { s: 14, c, a, w: w || 700 });
const best1 = (R, f) => { let t = -1; return R.filter(r => r.d && f(r)).sort((p, q) => ms(p.d) - ms(q.d) || q.v - p.v).filter(r => r.v > t && ((t = r.v), 1)); };

/* Each drawing takes the width it has. "mini" is the size used on cards and menus: the same picture with fewer words. Under 240 pixels it has none. */
const FIG = {
  /* a week as lanes, one for each lab */
  lanes(w, n, c, o) {
    const L = n.lanes, N = dOf(L.from, L.to) + 1, g = S("g", {}), ev = [], at = e => dOf(L.from, e.d);
    if (o.mini) {
      const tiny = w < 240, r = tiny ? 8 : 14, m = tiny ? 12 : 36, x = d => m + (w - m * 2) * dOf(L.from, d) / (N - 1);
      L.rows.forEach((q, i) => {
        const y = o.h * (tiny ? .3 + i * .4 : .35 + i * .42); R4(g, 0, y - 2, w, 4, { fill: c.mid });
        if (q.pause) { const a = x(q.pause[0]) + r, b = x(q.pause[1]) - r; R4(g, a, y - 3, b - a, 6, { fill: o.bg || "#D9E8F3" }); P2(g, `M${f1(a + 6)} ${f1(y)}H${f1(b)}`, { stroke: c.clar, "stroke-width": tiny ? 3 : 4, "stroke-dasharray": ".1 9" }); }
        q.ev.forEach(e => { sign(g, e.k, x(e.d), y, r, c); if (!tiny && e.k !== "go") L4(g, x(e.d), y + 33, `${dWeek(e.d).slice(0, 3)} ${day(e.d)}`, c.soft, "middle", 500); });
        if (!tiny) L4(g, 16, y - 24, q.who, c.ink);
      });
      return { g, h: o.h };
    }
    if (w < 900) { /* phones and tablets: the lanes run down the page */
      const cw = w / 2, rh = 62, y = d => 74 + rh * dOf(L.from, d), words = [], marks = []; let end = 0;
      L.rows.forEach((r, i) => r.ev.forEach(e => { const q = S("g", { class: "lb" }), X = i * cw + 44, Y = y(e.d), hh = Tx(q, X, Y - 2, dayN(e.d), { s: 14, c: c.soft }) + Tx(q, X, Y + 18, e.t, { max: cw - 48, c: c.ink }); end = Math.max(end, Y + hh); words.push(q); ev.push({ g: q, at: at(e) }); }));
      L.rows.forEach((r, i) => {
        const x = i * cw + 16; Tx(g, i * cw, 22, r.who, { s: 24, w: 700, f: HED, c: c.ink }); P2(g, `M${x} 44V${f1(end + 4)}`, { stroke: c.mid, "stroke-width": 4, "stroke-linecap": "butt" });
        if (r.pause) { P2(g, `M${x} ${y(r.pause[0])}V${y(r.pause[1])}`, { stroke: c.bg, "stroke-width": 6 }); P2(g, `M${x} ${y(r.pause[0]) + 20}V${y(r.pause[1]) - 8}`, { stroke: c.clar, "stroke-width": 4, "stroke-dasharray": ".1 11" }); }
        r.ev.forEach(e => marks.push([e, x]));
      });
      marks.forEach(([e, x]) => ev.push({ g: sign(g, e.k, x, y(e.d), 15, c), at: at(e) })); words.forEach(q => g.append(q)); return { g, h: end + 4, ev, N };
    }
    const pl = Math.max(...L.rows.map(r => tws(r.who, 24, 700, HED))) + 14, cw = (w - pl) / N, x = d => pl + cw * dOf(L.from, d) + 22; let y = 20;
    L.rows.forEach(r => {
      Tx(g, 0, y + 8, r.who, { s: 24, w: 700, f: HED, c: c.ink }); P2(g, `M${f1(pl)} ${y}H${w}`, { stroke: c.mid, "stroke-width": 4, "stroke-linecap": "butt" });
      if (r.pause) { P2(g, `M${f1(x(r.pause[0]))} ${y}H${f1(x(r.pause[1]))}`, { stroke: c.bg, "stroke-width": 8, "stroke-linecap": "butt" }); P2(g, `M${f1(x(r.pause[0]) + 28)} ${y}H${f1(x(r.pause[1]) - 12)}`, { stroke: c.clar, "stroke-width": 4, "stroke-dasharray": ".1 12" }); }
      let hh = 0; r.ev.forEach((e, j) => { const nx = r.ev[j + 1], room = (nx ? x(nx.d) : w + 22) - x(e.d) - 24, q = S("g", { class: "lb" }); Tx(q, x(e.d) - 20, y + 50, dayN(e.d), { c: c.soft }); hh = Math.max(hh, 20 + Tx(q, x(e.d) - 20, y + 72, e.t, { max: Math.min(250, room), c: c.ink })); g.append(q); ev.push({ g: q, at: at(e) }, { g: sign(g, e.k, x(e.d), y, 19, c), at: at(e) }); }); y += 96 + hh;
    });
    return { g, h: y - 60, ev, N };
  },
  /* who is waiting for whom around one building site */
  chain(w, n, c, o) {
    const g = S("g", {}), cx = w / 2, hold = (x, a, b) => P2(g, `M${f1(x)} ${f1(a + 6)}V${f1(b - 4)}`, { stroke: c.clar, "stroke-width": 4, "stroke-dasharray": ".1 11" }), link1 = d => P2(g, d, { stroke: c.mid, "stroke-width": 3, "stroke-linecap": "butt" });
    if (o.mini) {
      const tiny = w < 240, m = tiny ? 8 : w < 300 ? 12 : 16, gp = tiny ? 6 : w < 300 ? 8 : 20, bw = (w - m * 2 - gp * 2) / 3, bh = tiny ? 18 : 46, y0 = o.h * .1, y1 = o.h * .9 - bh, tw = tiny ? bw : Math.max(bw, 124), box = (x, y, b1, t, on) => { R4(g, x, y, b1, bh, on ? { fill: c.ink } : { fill: c.fill, stroke: c.mid, "stroke-width": tiny ? 1.5 : 2 }); if (!tiny) L4(g, x + b1 / 2, y + bh / 2 + 5, t, on ? c.bg : c.ink, "middle"); };
      hold(cx, y0 + bh, y1); link1(`M${m + bw} ${f1(y1 + bh / 2)}H${f1(w - m - bw)}`); box(cx - tw / 2, y0, tw, "New investors"); box(m, y1, bw, "OpenAI"); box(cx - bw / 2, y1, bw, "SB Energy", 1); box(w - m - bw, y1, bw, "Nvidia"); sign(g, "stop", cx, (y0 + bh + y1) / 2, tiny ? 7 : 15, c); return { g, h: o.h };
    }
    const bh = 84, box = (x, y, b1, t, s, on) => { R4(g, x, y, b1, bh, on ? { fill: c.ink } : { fill: "none", stroke: c.mid, "stroke-width": 2 }); Tx(g, x + 15, y + 35, t, { s: 19, w: 700, f: HED, c: on ? c.bg : c.ink }); Tx(g, x + 15, y + 61, s, { c: on ? c.bg : c.soft }); };
    if (w < 900) {
      const b2 = (w - 20) / 2, y1 = 178, y2 = y1 + bh + 74; hold(cx, bh, y1); link1(`M${f1(b2 / 2)} ${y1 + bh}V${y2}`); link1(`M${f1(w - b2 / 2)} ${y1 + bh}V${y2}`); box(cx - 105, 1, 210, "New investors", "The listing, on hold"); box(0, y1, w, "SB Energy", "Builds and owns the Ohio site", 1);
      Tx(g, b2 / 2 + 12, y1 + bh + 34, "Rent,", { s: 14, c: c.soft }); Tx(g, b2 / 2 + 12, y1 + bh + 52, "in phases", { s: 14, c: c.soft }); Tx(g, w - b2 / 2 + 12, y1 + bh + 34, "Up to", { s: 14, c: c.soft }); Tx(g, w - b2 / 2 + 12, y1 + bh + 52, "$105bn", { s: 14, c: c.soft }); box(1, y2, b2 - 1, "OpenAI", "Plans to rent it"); box(w - b2, y2, b2 - 1, "Nvidia", "Backs the rent"); sign(g, "stop", cx, (bh + y1) / 2, 17, c); return { g, h: y2 + bh + 2 };
    }
    const bw = Math.min(300, w * .27), y1 = 176, mx = (cx - bw / 2 + bw) / 2; hold(cx, bh, y1); link1(`M${f1(bw)} ${y1 + bh / 2}H${f1(cx - bw / 2)}`); link1(`M${f1(w - bw)} ${y1 + bh / 2}H${f1(cx + bw / 2)}`);
    box(cx - bw / 2, 1, bw, "New investors", "The listing, now on hold"); box(cx - bw / 2, y1, bw, "SB Energy", "Builds and owns the Ohio site", 1); box(1, y1, bw, "OpenAI", "Plans to rent it"); box(w - bw - 1, y1, bw, "Nvidia", "Pays the rent if OpenAI cannot"); Tx(g, mx, y1 + bh / 2 - 12, "Rent, in phases", { a: "middle", c: c.soft }); Tx(g, w - mx, y1 + bh / 2 - 12, "Up to $105bn", { a: "middle", c: c.soft }); sign(g, "stop", cx, (bh + y1) / 2, 19, c); return { g, h: y1 + bh + 2 };
  },
  /* the best US model and the best Chinese one, over time */
  tracks(w, n, c, o) {
    const B = DATA.boards.overall, g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, h0 = mini ? o.h : small ? 340 : 380, m = mini ? { r: 0, t: tiny ? 10 : 30, b: tiny ? 6 : 12 } : { r: small ? 0 : 150, t: 50, b: 30 }, a = ms("2024-07-01"), z = ms(B.asOf), lo = 126, hi = 180, x = d => (Math.max(a, ms(d)) - a) / (z - a) * (w - m.r), y = v => h0 - m.b - (Math.max(lo, v) - lo) / (hi - lo) * (h0 - m.t - m.b);
    const cn = r => !!DATA.labs[r.lab].cn, U = best1(B.rows, r => !cn(r)), K = best1(B.rows, cn), { c: k, f } = cnGap, id = "tk" + (mini ? "m" : "") + w, cp = S("clipPath", { id }); R4(cp, 0, 0, w, h0 - m.b, {}); g.append(cp);
    if (!mini) { [2025, 2026].forEach(v => { const X = x(v + "-01-01"); R4(g, X, m.t, 1, h0 - m.t - m.b, { fill: c.rule }); Tx(g, X, h0 - 6, v, { s: 14, a: "middle", c: c.soft }); }); Tx(g, 0, 14, "The best score so far on Epoch's index", { c: c.soft }); }
    const line = (R, col) => { let d = "", p = null; R.forEach(r => { d += p ? `H${f1(x(r.d))}V${f1(y(r.v))}` : `M${f1(x(r.d))} ${f1(y(r.v))}`; p = r; }); P2(g, d + `H${f1(x(B.asOf))}`, { stroke: col, "stroke-width": tiny ? 3 : mini ? 4 : 5, "stroke-linejoin": "miter", "stroke-linecap": "butt", "clip-path": `url(#${id})` }); }; line(U, c.ink); line(K, c.blue);
    P2(g, `M${f1(x(f.d))} ${f1(y(k.v))}H${f1(x(k.d))}`, { stroke: c.clar, "stroke-width": 3, "stroke-dasharray": ".1 8" }); [f, k].forEach(r => C3(g, x(r.d), y(k.v), tiny ? 4 : mini ? 6 : 8, { fill: c.clar })); if (tiny) return { g, h: h0 };
    const late = `${cnGap.mo} months behind`, top = y(U[U.length - 1].v), s = mini ? 14 : 16; if (mini || small) { const R0 = w - (mini ? 16 : 0), Y0 = mini && w < 300 ? h0 - 60 : y(k.v) + (mini ? 30 : 36); Tx(g, R0, top - 12, "US labs", { s, w: 700, a: "end", c: c.ink }); Tx(g, R0, Y0, "Chinese labs", { s, w: 700, a: "end", c: c.blue }); Tx(g, R0, Y0 + 20, late, { s, w: 700, a: "end", c: c.clar }); }
    else { const X = w - m.r + 14; Tx(g, X, top + 6, "US labs", { w: 700, c: c.ink }); Tx(g, X, y(k.v) + 6, "Chinese labs", { w: 700, c: c.blue }); Tx(g, X, y(k.v) + 26, late, { w: 700, c: c.clar }); } return { g, h: h0 };
  },
  /* one square for every 20 megawatts */
  scale(w, n, c, o) {
    const g = S("g", {}), N = Math.round(4250 / 20), mini = o.mini, tiny = mini && w < 240, small = w < 640, fit = (W0, H0) => { let s = 3; while (Math.ceil(N / Math.floor(W0 / (s + 1))) * (s + 1) <= H0 && s < 60) s++; return s; }, grid = (x0, y0, W0, H0, gp) => { const col = Math.floor(W0 / fit(W0, H0)), s = W0 / col; for (let i = 0; i < N; i++) R4(g, x0 + (i % col) * s, y0 + Math.floor(i / col) * s, s - gp, s - gp, { fill: c.blue }); return { s, rows: Math.ceil(N / col) }; };
    if (tiny) { const q = grid(18, 6, w - 24, o.h - 12, 1); R4(g, 6, 6, q.s - 1, q.s - 1, { fill: c.clar }); return { g, h: o.h }; }
    if (mini) { const one = "Just part of OpenAI's Ohio site: about 4,250MW", nar = tws(one, 14, 700) > w - 32, q = grid(16, 50, w - 30, o.h - (nar ? 108 : 88), 2), Y = 50 + q.rows * q.s + 18; R4(g, 16, 18, q.s - 2, q.s - 2, { fill: c.clar }); L4(g, 16 + q.s + 6, 18 + q.s / 2 + 4, "New York's limit: 20MW", c.ink); L4(g, 16, Y, nar ? "Just part of OpenAI's Ohio site:" : one, c.ink); if (nar) L4(g, 16, Y + 18, "about 4,250MW", c.ink); return { g, h: o.h }; }
    if (small) { const q = grid(0, 118, w, 250, 4), y1 = 118 + q.rows * q.s; R4(g, 0, 4, q.s - 4, q.s - 4, { fill: c.clar }); Tx(g, q.s + 8, 17, "New York's new limit: 20 megawatts", { c: c.ink, w: 700, max: w - q.s - 8 }); Tx(g, 0, 80, "The part of OpenAI's Ohio site that Nvidia guarantees: 4,250 megawatts", { c: c.ink, w: 700, max: w }); Tx(g, 0, y1 + 20, "One square is 20 megawatts", { s: 14, c: c.soft }); return { g, h: y1 + 26 }; }
    const x0 = 230, q = grid(x0, 0, w - x0 + 4, 260, 4), y1 = q.rows * q.s; R4(g, 0, 0, q.s - 4, q.s - 4, { fill: c.clar }); Tx(g, 0, q.s + 20, "New York's new limit", { w: 700, c: c.ink }); Tx(g, 0, q.s + 42, "20 megawatts", { c: c.soft }); const tt = "The part of OpenAI's planned Ohio campus that Nvidia guarantees", tl = wrapT(tt, w - x0, 16, 700).length; Tx(g, x0, y1 + 22, tt, { w: 700, c: c.ink, max: w - x0 }); Tx(g, x0, y1 + 24 + tl * 20, "About 4,250 of the 8,000 megawatts planned. One square is 20.", { c: c.soft, max: w - x0 }); return { g, h: y1 + 30 + tl * 20 };
  },
  /* the steps of S&P's credit ratings */
  ladder(w, n, c, o) {
    const g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, R = ["AAA", "AA+", "AA", "AA-", "A+", "A", "A-", "BBB+", "BBB", "BBB-"].slice(0, mini || small ? 7 : 10), h0 = mini ? o.h : small ? 300 : 330, gp = tiny ? 2 : mini ? 4 : 6, cw = (w + gp) / R.length, top = tiny ? 14 : mini ? 44 : 74, ft = mini ? 0 : 28, st = (h0 - top - ft - (tiny ? 8 : mini ? 40 : 20)) / (R.length - 1), y = i => top + st * i, X = i => cw * i + (cw - gp) / 2;
    R.forEach((r, i) => { const on = r === "AA-", was = r === "AA"; R4(g, cw * i, y(i), cw - gp, h0 - y(i) - ft, { fill: on ? c.clar : was ? c.mid : c.fill }); if (!tiny) Tx(g, X(i), h0 - (mini ? 14 : 6), r, { s: mini || small ? 14 : 16, a: "middle", w: on || was ? 700 : 500, c: mini ? (on ? "#fff" : was ? c.ink : c.soft) : on ? c.ink : c.soft }); });
    const d = tiny ? 7 : 14; P2(g, `M${f1(X(2))} ${f1(y(2) - d)}Q${f1(X(2) + cw * .5)} ${f1(y(2) - d - 20)} ${f1(X(3))} ${f1(y(3) - d - 2)}`, { stroke: c.clar, "stroke-width": tiny ? 2 : 3, "stroke-dasharray": ".1 7" }); C3(g, X(2), y(2) - d, tiny ? 3 : mini ? 6 : 8, { fill: c.bg, stroke: c.mid, "stroke-width": tiny ? 2 : 3 }); C3(g, X(3), y(3) - d, tiny ? 4 : mini ? 8 : 11, { fill: c.clar });
    if (mini && !tiny) L4(g, X(3) + 18, y(3) - 14, "Nvidia now", c.ink); if (!mini) { Tx(g, X(3) + 24, y(3) - (small ? 28 : 10), "Nvidia since 22 December", { w: 700, c: c.ink, max: small ? 150 : 300 }); Tx(g, 0, 16, "S&P's scale, from the safest borrower down", { c: c.soft, max: w }); } return { g, h: h0 };
  },
  /* the four seats Nvidia now sits in */
  joins(w, n, c, o) {
    const g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, K = [["Sells the chips", "chip", "Chips"], ["Owns part of both labs", "pie", "Shares"], ["Guarantees the rent", "shield", "Rent"], ["Says it will build models", "steps", "Models"]], cols = mini || !small ? 4 : 2, m = tiny ? 6 : mini ? 16 : 0, gap = tiny ? 4 : mini ? 10 : 20, cw = (w - gap * (cols - 1) - m * 2) / cols, ch = tiny ? o.h - 16 : mini ? Math.min(150, o.h - 74) : small ? 150 : 190, y0 = mini ? (o.h - ch - (tiny ? 0 : 26)) / 2 : 1;
    K.forEach(([t, k, t2], i) => { const x = m + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + 62), neu = i === 3, col = neu ? c.bg : c.ink; R4(g, x + 1, y, cw - 2, ch, neu ? { fill: c.ink } : { fill: "none", stroke: c.mid, "stroke-width": tiny ? 1.5 : 2 }); const cx = x + cw / 2, cy = y + ch / 2, r = Math.min(cw, ch) * .24, sw = { stroke: col, "stroke-width": tiny ? 1.6 : mini ? 2.5 : 4 };
      if (k === "chip") { R4(g, cx - r * .8, cy - r * .8, r * 1.6, r * 1.6, { fill: "none", ...sw }); R4(g, cx - r * .35, cy - r * .35, r * .7, r * .7, { fill: col }); [-.5, 0, .5].forEach(q => P2(g, `M${f1(cx + q * r)} ${f1(cy - r * .8)}v${f1(-r * .4)}M${f1(cx + q * r)} ${f1(cy + r * .8)}v${f1(r * .4)}M${f1(cx - r * .8)} ${f1(cy + q * r)}h${f1(-r * .4)}M${f1(cx + r * .8)} ${f1(cy + q * r)}h${f1(r * .4)}`, sw)); }
      if (k === "pie") { C3(g, cx, cy, r, { fill: "none", ...sw }); g.append(S("path", { d: `M${f1(cx)} ${f1(cy)}V${f1(cy - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(cx + r * .87)} ${f1(cy + r * .5)}Z`, fill: c.gold })); }
      if (k === "shield") P2(g, `M${f1(cx)} ${f1(cy - r)}L${f1(cx + r * .85)} ${f1(cy - r * .62)}V${f1(cy + r * .1)}C${f1(cx + r * .85)} ${f1(cy + r * .7)} ${f1(cx + r * .3)} ${f1(cy + r)} ${f1(cx)} ${f1(cy + r * 1.15)}C${f1(cx - r * .3)} ${f1(cy + r)} ${f1(cx - r * .85)} ${f1(cy + r * .7)} ${f1(cx - r * .85)} ${f1(cy + r * .1)}V${f1(cy - r * .62)}Z`, sw);
      if (k === "steps") { P2(g, `M${f1(cx - r)} ${f1(cy + r * .8)}V${f1(cy + r * .3)}H${f1(cx - r * .3)}V${f1(cy - r * .25)}H${f1(cx + r * .4)}V${f1(cy - r * .8)}H${f1(cx + r * .8)}`, sw); C3(g, cx + r * .95, cy - r * .8, r * .2, { fill: col }); }
      if (mini && !tiny) L4(g, cx, y + ch + 22, t2, c.ink, "middle"); if (!mini) Tx(g, x, y + ch + 28, t, { w: 700, c: c.ink, max: cw }); });
    return { g, h: mini ? o.h : small ? ch * 2 + 62 + 52 : ch + 36 };
  },
  /* fourteen days of waiting */
  days(w, n, c, o) {
    const g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 640, cols = small && !mini ? 7 : 14, gap = tiny ? 2 : mini ? 4 : 8, x0 = tiny ? 6 : mini ? 16 : 0, cw = (w - x0 * 2 + gap) / cols - gap, ch = tiny ? o.h * .5 : mini ? 80 : small ? 62 : 110, one = "Day 1: the new model is ready, but not for research on stronger AI", y0 = mini ? (o.h - ch) / 2 : 16 + wrapT(one, w, 16).length * 20;
    for (let i = 0; i < 14; i++) { const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap); R4(g, x, y, cw, ch, i === 13 ? { fill: c.blue } : { fill: c.clar, "fill-opacity": .35 + i * .05 }); if (!mini) Tx(g, x + 8, y + 23, i + 1, { w: 700, c: i === 13 ? c.bg : "#fff" }); }
    if (tiny) return { g, h: o.h }; if (mini) { L4(g, 16, y0 - 12, "Day 1: ready, but held back", c.ink); L4(g, w - 16, y0 + ch + 24, "Day 14: the wait ends", c.ink, "end"); return { g, h: o.h }; }
    Tx(g, 0, 16, one, { c: c.ink, max: w }); const yb = y0 + (14 / cols) * (ch + gap); Tx(g, w, yb + 18, "Day 14: the wait ends", { a: "end", c: c.ink }); return { g, h: yb + 24 };
  },
  /* eight seats, and no penalties on the table */
  seats(w, n, c, o) {
    const g = S("g", {}), N = [["Amazon"], ["Anthropic"], ["Google"], ["Meta"], ["Microsoft"], ["OpenAI"], ["Nvidia", 1], ["SpaceX", 1]], small = w < 640;
    if (o.mini) { const tiny = w < 240, cx = w / 2 + (!tiny && w < 300 ? 24 : 0), cy = o.h / 2, rx = Math.min(w * .31, 130), ry = o.h * .34; g.append(S("ellipse", { cx, cy, rx: f1(rx * .7), ry: f1(ry * .58), fill: c.fill, stroke: c.mid, "stroke-width": 2 })); N.forEach(([t, neu], i) => { const a = -Math.PI / 2 + (i + .5) / 8 * Math.PI * 2, X = cx + Math.cos(a) * rx, Y = cy + Math.sin(a) * ry; C3(g, X, Y, tiny ? 5 : 11, { fill: neu ? c.blue : c.ink }); if (!tiny && neu) L4(g, X - 20, Y + 5, t, c.blue, "end"); }); if (!tiny) L4(g, cx, cy + 5, "No penalties", c.clar, "middle"); return { g, h: o.h }; }
    const cols = small ? 2 : 4, gap = small ? 10 : 20, cw = (w - gap * (cols - 1)) / cols, rh = small ? 52 : 62, rows = 8 / cols, half = rows / 2, mid = small ? 76 : 96, y = r => 1 + r * (rh + 10) + (r < half ? 0 : mid);
    N.forEach(([t, neu], i) => { const x = (i % cols) * (cw + gap), Y = y(Math.floor(i / cols)); R4(g, x + 1, Y, cw - 2, rh, neu ? { fill: c.blue } : { fill: "none", stroke: c.mid, "stroke-width": 2 }); Tx(g, x + 15, Y + rh / 2 + 7, t, { s: 19, w: 700, f: HED, c: neu ? c.bg : c.ink }); if (neu) Tx(g, x + cw - 15, Y + rh / 2 + 6, "New", { s: 14, a: "end", w: 700, c: c.bg }); });
    Tx(g, w / 2, half * (rh + 10) - 10 + (mid + 10) / 2 + 8, "Penalties mentioned: none", { s: small ? 19 : 24, w: 700, f: HED, a: "middle", c: c.clar }); return { g, h: y(rows - 1) + rh + 2 };
  },
  /* one square for every $10bn */
  stack(w, n, c, o) {
    const g = S("g", {}), N = 64, mini = o.mini, tiny = mini && w < 240, small = w < 640, cols = mini || !small ? 16 : 8, gap = tiny ? 2 : mini ? 4 : 6, x0 = tiny ? 6 : mini ? 16 : 0, s = (w - x0 * 2 + gap) / cols, k = s - gap, all = "$638bn of signed orders still to deliver. One square is $10bn", done = "Gold: spent on building in the last six months, $59.3bn", y0 = mini ? (o.h - s * 4 + gap) / 2 : 14 + wrapT(all, w, 16).length * 20;
    for (let i = 0; i < N; i++) R4(g, x0 + (i % cols) * s + 1, y0 + Math.floor(i / cols) * s + 1, k - 2, k - 2, i < 6 ? { fill: c.gold, stroke: c.gold, "stroke-width": tiny ? 1 : 2 } : { fill: mini ? c.fill : "none", stroke: c.mid, "stroke-width": tiny ? 1 : 2 });
    if (tiny) return { g, h: o.h }; const y1 = y0 + N / cols * s - gap; if (mini) { L4(g, 16, y0 - 12, "$59.3bn spent on building", c.gold); L4(g, 16, y1 + 24, "$638bn of orders to deliver", c.ink); return { g, h: o.h }; }
    Tx(g, 0, 16, all, { c: c.ink, max: w }); return { g, h: y1 + 12 + Tx(g, 0, y1 + 28, done, { c: c.gold, w: 700, max: w }) };
  },
  /* plain bars, for any story that comes down to sizes. The rows are in news.json, under "bars" */
  /* cash brought in for each $1 spent on building, straight from the table's own figures. The line marks $1 */
  cover(w, n, c, o) {
    /* a piece can bring each company's latest three months. Then those are the main bars, with the table's longer figure under each one */
    const Q = n && n.quarter, big = r => Q ? Q[r.id][0] / Q[r.id][1] : ratioOf(r), g = S("g", {}), R = SEATS.filter(s => s.kind === "builder" && ratioOf(s) && (!Q || Q[s.id])).sort((a, b) => big(b) - big(a)), mini = o.mini, two = Q && !mini, tiny = mini && w < 240, m = tiny ? 8 : mini ? 16 : 0, s = mini ? 14 : 16, lab = tiny ? 0 : Math.max(...R.map(r => tws(coName(r.id), s, 700))) + 12, val = tiny ? 0 : tws("$1.47", s, 700) + 10, k = (w - m * 2 - lab - val) / Math.max(...R.map(big), ...(two ? R.map(ratioOf) : [])), step = mini ? (o.h - m * 2 - (tiny ? 0 : 18)) / R.length : two ? 66 : 46, bh = two ? 28 : step * (mini ? .66 : .7), y0 = mini ? m + (tiny ? 0 : 18) : 28, x1 = m + lab + k, H1 = y0 + R.length * step - (two ? 14 : step - bh);
    const vt = (v, ty, a) => { const x0 = m + lab + v * k + 8; Tx(g, x0 < x1 + 6 && x0 + tws(cents(v), a.s, a.w) > x1 - 6 ? x1 + 8 : x0, ty, cents(v), { c: c.ink, ...a }); };
    R.forEach((r, i) => { const y = y0 + i * step, v = big(r), ty = y + bh / 2 + s * .35; if (!tiny) { Tx(g, m, ty, coName(r.id), { s, w: 700, c: c.ink }); vt(v, ty, { s, w: 700 }); } R4(g, m + lab, y, Math.max(3, v * k), bh, { fill: v >= 1 ? c.blue : c.gold }); if (two && Math.abs(ratioOf(r) - v) > .005) { const u = ratioOf(r); R4(g, m + lab + 1, y + bh + 5, Math.max(3, u * k - 2), 10, { fill: "none", stroke: c.ink, "stroke-width": 2 }); vt(u, y + bh + 15, { s: 14, w: 400 }); } });
    g.append(S("line", { x1, x2: x1, y1: y0 - 5, y2: H1 + 4, stroke: c.ink, "stroke-width": 2, "stroke-dasharray": "4 4" })); if (!tiny) Tx(g, x1, y0 - 11, "$1 spent", { s: 14, w: 400, a: "middle", c: c.ink });
    let end = H1 + 8; if (two) end = H1 + 34 + Tx(g, 0, H1 + 30, "Solid bar: the latest three months. Outline: the longer figure we use on the table, six months for Oracle and nine for the others. Microsoft has only three.", { s: 14, w: 400, c: c.ink, max: w });
    return { g, h: mini ? o.h : end, t: "Cash each business brings in for every $1 it spends on building" + (Q ? ", in its latest three months: " : ": ") + R.map(r => `${coName(r.id)} ${cents(big(r))}`).join(", ") + "." };
  },
  bars(w, n, c, o) {
    const g = S("g", {}), R = n.bars, mini = o.mini, tiny = mini && w < 240, m = tiny ? 8 : mini ? 16 : 0, s = mini ? 14 : 16, top = Math.max(...R.map(r => r.v)), lh = mini ? 18 : 22, gap = tiny ? 8 : mini ? (o.h < 190 ? 16 : 24) : 30, LS = R.map(r => tiny ? [] : wrapT(r.t, w - m * 2, s, 700)), bh = tiny ? 14 : mini ? Math.max(20, Math.min(40, (o.h - m * 2 - gap * (R.length - 1) - LS.reduce((a, L) => a + L.length * lh + 4, 0)) / R.length)) : 56, hs = LS.map(L => (tiny ? 0 : L.length * lh + (mini ? 4 : 6)) + bh), all = hs.reduce((a, b) => a + b, 0) + gap * (R.length - 1);
    let y = mini ? Math.max(m, (o.h - all) / 2) : 0;
    R.forEach((r, i) => {
      const L = LS[i], W0 = Math.max(4, (w - m * 2) * r.v / top), tn = tws(r.n, s, 700), inn = m + W0 + tn + 14 > w, yb = y + hs[i] - bh;
      L.forEach((t, k) => Tx(g, m, y + (mini ? 14 : 16) + k * lh, t, { s, w: 700, c: c.ink }));
      R4(g, m, yb, W0, bh, { fill: [c.blue, c.gold, c.mid][i % 3] });
      if (!tiny) Tx(g, inn ? m + W0 - 14 : m + W0 + 12, yb + bh / 2 + 6, r.n, { s, w: 700, a: inn ? "end" : "start", c: inn ? c.bg : c.ink });
      y = yb + bh + gap;
    });
    return { g, h: mini ? o.h : y - gap };
  },
  /* the ten dates */
  dates(w, n, c, o) {
    const D = GOAL.dates.slice().sort((a, b) => (a.due || "0") < (b.due || "0") ? -1 : 1), g = S("g", {}), mini = o.mini, tiny = mini && w < 240, small = w < 520, nm = d => small && /researchers/.test(d.s) ? "Researchers" : d.s, a = ms("2024-01-01"), z = ms("2047-12-31"), lx = tiny ? 6 : mini ? 16 : Math.max(...D.map(d => tws(nm(d), 16, 700))) + 16, X = d => lx + (ms(d) - a) / (z - a) * (w - lx - (mini ? 18 : 8)), top = tiny ? 5 : mini ? 34 : 34, rh = mini ? (o.h - top - (tiny ? 5 : 14)) / D.length : 34, foot = top + rh * D.length, t0 = X(today());
    if (!mini) [2025, 2030, 2035, 2040, 2045].forEach(y => { const x = X(y + "-01-01"); R4(g, x, top, 1, foot - top, { fill: c.rule }); if (!small || !(y % 10)) Tx(g, x, foot + 20, y, { s: 14, a: "middle", c: c.soft }); });
    P2(g, `M${f1(t0)} ${tiny ? 2 : mini ? 27 : 22}V${f1(foot)}`, { stroke: c.clar, "stroke-width": mini ? 1.5 : 2, "stroke-dasharray": ".1 6" }); if (!tiny) L4(g, mini ? Math.max(16, t0 - 20) : t0, mini ? 19 : 14, "Today", c.clar, mini ? "start" : "middle");
    D.forEach((d, i) => { const y = top + rh * (i + .5), x0 = X(d.said), x1 = d.due ? X(d.due) : t0, xf = d.from ? X(d.from) : x1, sam = d.s === "Altman", r = tiny ? 2 : mini ? (sam ? 6 : 3.6) : 7, far = x1 > w * .8;
      if (!mini) Tx(g, 0, y + 6, nm(d), { w: 700, c: c.ink }); if (d.due) P2(g, `M${f1(x0)} ${f1(y)}H${f1(xf)}`, { stroke: c.mid, "stroke-width": mini ? 1.6 : 2.5 });
      if (x1 - xf > r * 2) P2(g, `M${f1(xf + r)} ${f1(y)}H${f1(x1 - r)}`, { stroke: c.ink, "stroke-width": r * 2 }); else C3(g, x1, y, r, { fill: d.now ? c.clar : c.ink });
      if (!mini) { const t = d.now ? "already here" : d.when.replace(/^About /, "about "); Tx(g, far ? x1 + r : x1 + r + 8, far ? y - 13 : y + 5, t, { s: 14, c: d.now ? c.clar : c.soft, a: far ? "end" : "start" }); }
      if (mini && !tiny && sam) L4(g, x1 + 14, y + 5, "Altman: end of 2026", c.ink); if (mini && !tiny && far) L4(g, x1 + r, y - 10, "Researchers: 2047", c.soft, "end", 500); });
    return { g, h: mini ? o.h : foot + 26 };
  },
  /* each lab's best model on one test: a dot for the score, a line for the margin of error */
  stand(w, n, c, o) {
    const mini = o.mini, tiny = mini && w < 240, R = ranks().slice(0, mini ? 5 : 8), g = S("g", {}), nm = r => DATA.labs[r.lab].name, md = r => (r.s || r.m).replace(/ \(.*\)/, ""), vals = R.flatMap(r => [r.v, r.lo == null ? r.v : r.lo, r.hi == null ? r.v : r.hi]), lo = Math.floor(Math.min(...vals) / 5) * 5, hi = Math.ceil(Math.max(...vals) / 5) * 5, lx = tiny ? 10 : mini ? 16 + Math.max(...R.map(r => tws(nm(r), 14, 700))) + 16 : Math.min(w * .36, Math.max(...R.map(r => Math.max(tws(nm(r), 16, 700), tws(md(r), 14)))) + 18), rx = tiny ? 8 : mini ? 54 : 48, X = v => lx + (v - lo) / (hi - lo) * (w - lx - rx), top = tiny ? 4 : mini ? 14 : 4, rh = mini ? (o.h - top * 2) / R.length : 46, foot = top + rh * R.length;
    if (!mini) for (let v = Math.ceil(lo / 10) * 10; v <= hi; v += 10) { R4(g, X(v), top, 1, foot - top, { fill: c.rule }); Tx(g, X(v), foot + 20, v, { s: 14, a: "middle", c: c.soft }); }
    R.forEach((r, i) => { const y = top + rh * (i + .5), col = i ? c.ink : c.blue; if (r.lo != null) P2(g, `M${f1(X(r.lo))} ${f1(y)}H${f1(X(r.hi))}`, { stroke: i ? c.mid : c.blue, "stroke-opacity": i ? 1 : .4, "stroke-width": tiny ? 3 : mini ? 5 : 8 }); C3(g, X(r.v), y, tiny ? 3.5 : mini ? 6 : 9, { fill: col, stroke: mini ? "none" : c.bg, "stroke-width": 2 }); if (tiny) return;
      if (mini) { L4(g, 16, y + 5, nm(r), c.ink); L4(g, w - 16, y + 5, Math.round(r.v), c.ink, "end"); return; } let t = md(r); while (t.length > 4 && tws(t, 14) > lx - 10) t = t.slice(0, -1); Tx(g, 0, y - 1, nm(r), { w: 700, c: c.ink }); Tx(g, 0, y + 17, t === md(r) ? t : t.trim() + "\u2026", { s: 14, c: c.soft }); Tx(g, w, y + 7, Math.round(r.v), { s: 19, w: 700, a: "end", c: c.ink }); });
    return { g, h: mini ? o.h : foot + 32 + Tx(g, 0, foot + 46, "The dot is the score. The line is the margin of error.", { s: 14, c: c.soft, max: w }) };
  },
  /* the prisoner's dilemma */
  board(w, n, c, o) {
    const g = S("g", {}), h0 = o.h || 220, tiny = o.mini && w < 240, m = tiny ? 6 : o.mini ? 16 : 0, gap = tiny ? 8 : o.mini ? 26 : 34, cw = (w - m * 2 - gap) / 2, ch = (h0 - m * 2 - gap) / 2;
    [["Both slow", 0, 0], ["Only you slow", 1, 0], ["Only you race", 0, 1], ["Both race", 1, 1]].forEach(([t, i, j]) => { const x = m + i * (cw + gap), y = m + j * (ch + gap), on = i && j; R4(g, x, y, cw, ch, on ? { fill: c.ink } : { fill: c.fill, stroke: c.mid, "stroke-width": tiny ? 1 : 1.5 }); if (!tiny) Tx(g, x + cw / 2, y + ch / 2 + 6, t, { s: o.mini ? 14 : 16, a: "middle", w: 700, c: on ? c.bg : c.ink }); });
    if (tiny) return { g, h: h0 }; const ar = (x, y, d) => g.append(S("path", { d: d ? `M${f1(x - 8)} ${f1(y - 6)}h16l-8 12z` : `M${f1(x - 6)} ${f1(y - 8)}v16l12 -8z`, fill: c.clar })), xm = m + cw + gap / 2, ym = m + ch + gap / 2; ar(xm, m + ch / 2); ar(xm, m + ch * 1.5 + gap); ar(m + cw / 2, ym, 1); ar(m + cw * 1.5 + gap, ym, 1); return { g, h: h0 };
  },
  /* the table, very small: who sits where, and what changed when a story has a figure */
  table(w, n, c, o) {
    if (!o.mini && w > 640) { const r = FIG.table(640, n, c, o), q = S("g", { transform: `translate(${f1((w - 640) / 2)} 0)` }); q.append(r.g); return { g: q, h: r.h }; }
    const g = S("g", {}), H0 = o.h || Math.round(w * .56), tiny = w < 240, seat = n && n.seat || "", foot1 = seatIx(seat || TB.front.seat || SEATS[0].id), pw = tiny ? 22 : w < 330 ? 84 : 96, ph = tiny ? 9 : 26, m = tiny ? 5 : 12, top = m + ph / 2 + (tiny ? 2 : 4), pitch = (H0 - top * 2) / 3, cx = w / 2, cy = H0 * .44;
    R4(g, 0, 0, w, H0, { fill: LT.ink }); R4(g, m + pw * .45, H0 * .07, w - m * 2 - pw * .9, H0 * .86, { rx: H0 * .3, fill: FT0.felt, stroke: FT0.rail, "stroke-width": tiny ? 4 : 10 });
    if (n && n.now) { if (n.was) { Tx(g, cx, cy - 22, n.was, { s: 21, w: 700, f: HED, a: "middle", c: FT0.soft }); const q = tws(n.was, 21, 700, HED); R4(g, cx - q / 2, cy - 30, q, 2, { fill: FT0.soft }); } Tx(g, cx, cy + 18, n.now, { s: 36, w: 700, f: HED, a: "middle", c: "#fff" }); }
    else { const r = tiny ? 8 : 24; C3(g, cx, cy, r, { fill: FT0.gold }); if (!tiny) { C3(g, cx, cy, r - 3, { fill: "none", stroke: "#fff", "stroke-width": 5, "stroke-dasharray": `${f1((r - 3) * Math.PI / 8)} ${f1((r - 3) * Math.PI / 8)}` }); C3(g, cx, cy, r - 6, { fill: FT0.gold }); Tx(g, cx, cy + 5, "Front", { s: 14, w: 700, c: LT.ink, a: "middle" }); } }
    SEATS.forEach((s, i) => { const k = mod9(i - foot1), x = k === 0 ? cx : k < 5 ? m + pw / 2 : w - m - pw / 2, y = k === 0 ? H0 - m - ph / 2 : top + (k < 5 ? 4 - k : k - 5) * pitch, on = seat === s.id; R4(g, x - pw / 2, y - ph / 2, pw, ph, { rx: tiny ? 2 : 5, fill: FT0.rail, stroke: on ? FT0.gold : FT0.line, "stroke-width": on ? 2 : 1.5 }); if (!tiny) Tx(g, x, y + 5, oneName(s), { s: 14, w: 700, f: HED, c: "#fff", a: "middle" }); }); return { g, h: H0 };
  },
};
FIG.lead = (w, n, c, o) => FIG[LEAD.fig](w, LEAD, c, o);

/* draw one picture into its place, and again when the width changes */
const figSeen = new WeakMap();
function drawFig(el, now) {
  const w = Math.floor(el.clientWidth); if (!w) return; const kind = el.dataset.fig || el.dataset.pv, n = newsBy[el.dataset.id], mini = el.classList.contains("mini") || !!el.dataset.pv, dark = !!el.closest(".band,.deep"), c = dark ? DK : LT, h0 = mini ? Math.round(el.clientHeight || w * .5625) : 0; if (figSeen.get(el) === w + "x" + h0 && !now) return; figSeen.set(el, w + "x" + h0);
  if (kind === "flow") return drawFlow(el, w, c, mini, h0); const r = FIG[kind](w, n, c, { mini, h: h0 }), sv = S("svg", { width: w, height: f1(r.h), viewBox: `0 0 ${w} ${f1(r.h)}`, "aria-hidden": "true" }); sv.append(r.g); el.replaceChildren(sv);
  if (!mini) { el.setAttribute("role", "img"); el.setAttribute("aria-label", figSay(kind, n)); } if (r.ev) el._play = r; else el._play = null;
}
const figSay = (k, n) => ({ table: () => n && n.now ? `${coName(n.seat)}: ${n.was ? `from ${n.was} ` : ""}to ${n.now}.` : "Nine players round a table.", lanes: () => n.lanes.rows.map(r => `${r.who}: ` + r.ev.map(e => `${dayN(e.d)} ${MONTH[mon(e.d)]}, ${e.t.charAt(0).toLowerCase() + e.t.slice(1)}`).join("; ")).join(". "), chain: () => "SB Energy builds the Ohio site. OpenAI plans to rent it. Nvidia covers the rent, up to $105bn. The listing that would bring in new investors is on hold.", tracks: () => `The best Chinese model reached a score that a US lab had passed ${cnGap.mo} months earlier.`, scale: () => "New York's limit is 20 megawatts. The part of OpenAI's planned Ohio campus that Nvidia guarantees is about 4,250 megawatts.", bars: () => n.bars.map(r => `${r.t}: ${r.n}`).join(". "), ladder: () => "Nvidia moved one step down S&P's scale, from AA to AA-.", joins: () => "Nvidia sells chips, owns part of both labs, guarantees rent, and now says it will build its own models.", days: () => "Fourteen days between a new model being ready and its use in research on stronger AI.", seats: () => "Members: Amazon, Anthropic, Google, Meta, Microsoft, OpenAI, and now Nvidia and SpaceX. No penalties are mentioned.", stack: () => "Oracle has $638bn of signed orders to deliver and spent $59.3bn on building in six months.", dates: () => GOAL.dates.map(d => `${d.s}, ${d.k}: ${d.when.toLowerCase()}`).join(". "), stand: () => ranks().slice(0, 8).map(r => `${LAB(r.lab).name} ${Math.round(r.v)}`).join(", "), board: () => "Both slow, only you slow, only you race, both race. Every arrow leads to both race." }[k] || (() => ""))();
/* the week plays from left to right, once */
function playFig(el) {
  const r = el._play; if (!r || reduce || STILL) return; const T0 = performance.now(), D = 2600; r.ev.forEach(e => e.g.classList.add("off")); const step = t => { const q = (t - T0) / D; r.ev.forEach(e => { if (q >= (e.at + .2) / r.N * .92) e.g.classList.remove("off"); }); if (q < 1 && el.isConnected) requestAnimationFrame(step); else r.ev.forEach(e => e.g.classList.remove("off")); }; requestAnimationFrame(step);
}
const figWatch = new ResizeObserver(E => E.forEach(e => { if (e.target.isConnected) drawFig(e.target); }));
const figEye = new IntersectionObserver(E => E.forEach(e => { e.target.classList.toggle("seen", e.isIntersecting); if (e.isIntersecting && !e.target._ran) { e.target._ran = 1; playFig(e.target); } }), { threshold: .25 });
const drawAll = root => root.querySelectorAll("[data-fig]").forEach(el => { drawFig(el, true); figWatch.observe(el); if (el.classList.contains("live")) figEye.observe(el); });

/* ---------- the small drawings beside each term ---------- */
const TF = (() => {
  const I = LT.ink, B = LT.blue, G = LT.gold, C = LT.clar, M = LT.mid, L = LT.rule, W = "#fff", c = (x, y, r, f, s) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="3"` : ""}/>`, r = (x, y, w, h0, f, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h0}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="3"` : ""}/>`, p = (d, s, w, f, x) => `<path d="${d}" fill="${f || "none"}" stroke="${s || I}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"${x ? " " + x : ""}/>`, dot = `stroke-dasharray=".1 7"`;
  return {
    level: p("M10 60H190", C, 3, "", dot) + p("M10 100H60V80H105V60H150", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + c(150, 60, 8, I), above: p("M10 70H190", C, 3, "", dot) + p("M10 104H55V84H95V62H135V24H176", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + c(176, 24, 8, I),
    agents: [30, 78, 126, 174].map((x, i) => c(x, 60 + (i % 2 ? -14 : 14), 13, i % 2 ? B : I)).join("") + p("M44 70 64 52M92 50 112 68M140 70 160 52", M), record: p("M10 100H50V78H90V50H130V26H190", I, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + c(130, 26, 8, C) + [30, 70, 110, 150].map((x, i) => c(x, [90, 96, 70, 62][i], 5, M)).join(""),
    ruler: r(14, 44, 172, 34, W, I) + [34, 54, 74, 94, 114, 134, 154, 174].map((x, i) => p(`M${x} 44v${i % 2 ? 16 : 10}`, I)).join("") + p("M124 24v14", C, 5), puzzle: [0, 1, 2, 3].map(i => [0, 1, 2].map(j => r(46 + i * 28, 18 + j * 28, 24, 24, (i + j) % 3 === 0 ? B : (i * j) % 3 === 2 ? G : W, L)).join("")).join(""),
    open: r(60, 52, 80, 50, B) + p("M74 52V38a26 26 0 0 1 50-9", I, 6), training: r(14, 46, 172, 30, W, I) + r(16, 48, 112, 26, B) + p("M128 32v58", C, 4), spiral: p("M100 60a10 10 0 0 1 20 0a22 22 0 0 1-44 0a34 34 0 0 1 68 0a46 44 0 0 1-92 0", B, 4) + c(52, 60, 7, I),
    paper: r(62, 12, 76, 96, W, I) + [32, 48, 64, 80].map((y, i) => p(`M76 ${y}h${i === 3 ? 26 : 48}`, i === 3 ? C : M, 4)).join(""), compute: [0, 1, 2, 3].map(i => r(24 + i * 40, 18, 32, 84, W, I) + [0, 1, 2, 3].map(j => c(40 + i * 40, 32 + j * 18, 4, (i + j) % 2 ? B : M)).join("")).join(""),
    equity: c(100, 60, 44, W, I) + `<path d="M100 60V16A44 44 0 0 1 142.500 71.400Z" fill="${G}"/>`, credits: `<defs><pattern id="cr" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="${G}"/><rect x="6" width="6" height="12" fill="${B}"/></pattern></defs>` + r(30, 36, 88, 48, "url(#cr)") + p("M130 44a28 28 0 1 1-6 44M130 44l-2-14M130 44l14-2", I, 4),
    loop: c(44, 60, 20, G) + c(156, 60, 20, B) + p("M62 40C84 20 116 20 138 40M138 40l-4-13M138 40l-13 1M138 80C116 100 84 100 62 80M62 80l4 13M62 80l13-1", I, 4), guarantee: c(116, 60, 46, I) + c(64, 82, 22, B) + p("M100 60h32", W, 5) + p("M116 44v32", W, 5),
    ladder: [0, 1, 2, 3, 4, 5].map(i => r(22 + i * 27, 22 + i * 14, 23, 82 - i * 14, i === 3 ? C : i === 2 ? M : W, i === 3 || i === 2 ? "" : L)).join(""), listing: p("M20 98V72H60V52H100V30H140", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + p("M150 98V22M150 22h30l-8 10 8 10h-30", C, 4, C), value: [26, 40, 34, 58, 82].map((v, i) => r(28 + i * 30, 104 - v, 22, v, i === 4 ? I : M)).join(""),
    stack: [0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => r(44 + i * 23, 24 + j * 25, 19, 21, i + j * 5 < 3 ? G : W, L)).join("")).join(""), small: c(74, 60, 44, I) + c(150, 88, 14, B), lock: r(60, 52, 80, 50, I) + p("M74 52V38a26 26 0 0 1 52 0V52", I, 6) + c(100, 74, 6, W) + p("M100 74v12", W, 5), tilt: p("M34 40 166 84", I, 5) + p("M100 62 84 104h32z", I, 3, I) + c(152, 58, 21, I) + c(44, 32, 11, B), overlap: c(80, 60, 38, B) + c(120, 60, 38, "none", I) + `<path d="M100 27.700a38 38 0 0 1 0 64.600a38 38 0 0 1 0-64.600Z" fill="${G}"/>`, building: p("M30 104V44L100 14 170 44V104Z", I, 4, W) + [0, 1, 2, 3].map(i => r(48 + i * 28, 60, 20, 44, i % 2 ? B : M)).join(""), blend: [20, 40, 60, 80, 100].map((y, i) => p(`M20 ${y}C80 ${y} 90 60 140 60`, i % 2 ? B : M, 4)).join("") + c(154, 60, 15, I), tick: p("M100 12 144 28V62C144 88 122 102 100 110C78 102 56 88 56 62V28Z", I, 4, W) + p("M80 62 95 77 122 46", B, 7), power: p("M108 12 74 64h24l-8 44 36-56h-24z", G, 3, G),
    board: r(34, 12, 60, 44, W, L) + r(106, 12, 60, 44, W, L) + r(34, 66, 60, 44, W, L) + r(106, 66, 60, 44, I) + p("M97 34h5M136 58v5M64 58v5M97 88h5", C, 5), wait: [30, 76, 122, 168].map((x, i) => c(x, 60, 15, i === 1 ? B : W, i === 1 ? "" : I)).join("") + p("M76 26v10", C, 5), steps: p("M14 104V80H44V56H74V32H98", I, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"') + p("M186 104V80H156V56H126V32H102", B, 5, "", 'stroke-linejoin="miter" stroke-linecap="butt"'),
    talk: p("M30 24h92v50H68L48 92V74H30z", I, 4, W) + p("M112 46h58v40h-14v14l-16-14h-28z", B, 4, W) + p("M46 42h58M46 56h34", M, 4), signal: p("M100 104V52", I, 5) + c(100, 44, 8, C) + p("M80 62a26 26 0 0 1 0-36M120 62a26 26 0 0 0 0-36M66 74a44 44 0 0 1 0-60M134 74a44 44 0 0 0 0-60", M, 4),
  };
})();
const termPic = k => `<svg viewBox="0 0 200 120" aria-hidden="true">${TF[k] || ""}</svg>`;
