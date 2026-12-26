/* ---------- the goal: what AGI and ASI mean, and the dates people gave for them ---------- */
const GOAL = DATA.goal, localDay = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
/* today, or the date of the figures if the visitor's clock is behind it */
const today = () => STILL ? DATA.meta.asOf : localDay() > DATA.meta.asOf ? localDay() : DATA.meta.asOf;
const daysTo = d => Math.round((ms(d) - ms(today())) / 864e5);
/* the next date on the list, and the ones that have already passed */
function goalNow() {
  const D = GOAL.dates.filter(d => d.due).sort((a, b) => ms(a.due) - ms(b.due)), next = D.find(d => daysTo(d.due) >= 0), gone = D.filter(d => daysTo(d.due) < 0);
  return { next, gone, days: next && next.exact && daysTo(next.due) <= 99 ? daysTo(next.due) : null };
}
const goalFig = () => { const { next, days } = goalNow(); return !next ? String(GOAL.dates.filter(d => d.due).length) : days === 0 ? "Today" : days ? plural(days, "day", "days") : next.when; };
/* dates that are in a publication's words and not the speaker's own */
const VIA = { TIME26: "TIME" };
const byWho = d => d.who + (d.of ? ", " + d.of : "");
function goalSay() {
  const { next, gone, days } = goalNow(), n = gone.length, past = n ? `${cap(words(n))} ${n === 1 ? "date has" : "dates have"} already passed.` : GOAL.already;
  if (!next) return "dates were given for AGI or ASI, and all have passed.";
  const via = VIA[next.src] ? `, as reported by ${VIA[next.src]}` : "";
  return (days === 0 ? `is the date ${next.who} gave for ${next.what}${via}. ` : days ? `until the date ${next.who} gave for ${next.what}${via}. ` : `is the next date given: ${next.what}, from ${next.who}. `) + past;
}
/* every date on one line of time: from the day it was said to the day it falls due */
function dueChart(el, fs) {
  const w = el.clientWidth; if (!w) return; const D = GOAL.dates, big = w > 560, F = fs || (big ? 14.5 : 12.5), rh = F * 2.2, m = { l: 14, r: 14, t: F * 2 }, H = m.t + D.length * rh + F * 2.1, a = ms("2024-01-01"), z = ms("2048-07-01"), X = d => m.l + (ms(d) - a) / (z - a) * (w - m.l - m.r), foot = m.t + D.length * rh;
  const sv = S("svg", { width: w, height: f1(H), viewBox: `0 0 ${w} ${f1(H)}`, "aria-hidden": "true" }), txt = (t, x, y, o) => { const e = S("text", Object.assign({ x: f1(x), y: f1(y), "font-size": f1(F * .9), fill: "#456279" }, o || {})); e.textContent = t; sv.append(e); return e; };
  [2025, 2030, 2035, 2040, 2045].forEach(y => { const x = X(y + "-01-01"); sv.append(S("line", { x1: f1(x), x2: f1(x), y1: f1(m.t), y2: f1(foot), stroke: "#DCE9F2", "stroke-width": 1 })); txt(y, x, foot + F * 1.35, { "text-anchor": "middle" }); });
  const T0 = X(today()); sv.append(S("line", { x1: f1(T0), x2: f1(T0), y1: f1(F * 1.5), y2: f1(foot), stroke: "#173F5C", "stroke-width": 1.5, "stroke-dasharray": "4 4" })); txt("Today", T0, F * 1.1, { "text-anchor": "middle", "font-weight": 750, fill: "#12324A" });
  const under = S("g", {}); sv.append(under);
  D.forEach((d, i) => { const y = m.t + rh * (i + .5), x0 = X(d.said), x1 = d.due ? X(d.due) : x0, xf = d.from ? X(d.from) : x1, R = F * .42, far = x1 > w * .6;
    if (d.due) sv.append(S("line", { x1: f1(x0), x2: f1(xf), y1: f1(y), y2: f1(y), stroke: "#7DADCD", "stroke-width": 2.5 }), S("circle", { cx: f1(x0), cy: f1(y), r: f1(R * .62), fill: "#7DADCD" }));
    if (x1 - xf > R * 2) sv.append(S("line", { x1: f1(xf + R), x2: f1(x1 - R), y1: f1(y), y2: f1(y), stroke: "#173F5C", "stroke-width": f1(R * 2), "stroke-linecap": "round" })); else sv.append(S("circle", { cx: f1(x1), cy: f1(y), r: f1(R * 1.2), fill: "#173F5C" }));
    const W0 = (tw(d.s) + tw(d.k) * .95) * F + F * .4, lx = far ? Math.max(T0 + F * .8, x1 - W0 - F * 1.4) : Math.max(x1, d.now ? 0 : T0) + F * .8, g = S("text", { x: f1(lx), y: f1(y + F * .35), "font-size": F, fill: "#12324A", "letter-spacing": "-.01em" }), n = S("tspan", { "font-weight": 750 }), k = S("tspan", { fill: "#456279", dx: f1(F * .35) }); n.textContent = d.s; k.textContent = d.k; g.append(n, k);
    (far ? sv : under).append(S("rect", { x: f1(lx - F * .35), y: f1(y - F * .75), width: f1(W0 + F * .3), height: f1(F * 1.5), fill: "#fff" })); sv.append(g); });
  el.replaceChildren(sv); el.setAttribute("role", "img"); el.setAttribute("aria-label", "Dates given for AGI or ASI, from the day each was said to the day it falls due. " + D.map(d => `${d.s}, ${d.k}: ${d.when.toLowerCase()}`).join(". "));
}
/* the climb from AGI to ASI, drawn as steps */
function steps(small) {
  const N = GOAL.steps.length; return h("div", { cls: "stp" + (small ? " mini5" : ""), role: "img", "aria-label": "Five steps from AGI to ASI. " + GOAL.steps.map(s => `${s.n}, ${s.name}: ${s.t}`).join(". ") }, GOAL.steps.map((s, i) => h("div", { cls: "s" + (i === N - 1 ? " top" : ""), css: `--i:${i + 1};--h:${((i + 1) / N * 100).toFixed(0)}%` }, h("i", {}, small && i === N - 1 ? "ASI" : small && i === 1 ? "AGI" : !small ? s.n : ""), !small && h("b", {}, s.name), !small && h("span", {}, s.t))));
}
function vGoal() {
  const D = GOAL.dates, row = d => { const left = d.due && d.exact ? daysTo(d.due) : null, gone = d.due && daysTo(d.due) < 0, tag = d.now ? "In his view" : gone ? "Date passed" : left === 0 ? "Today" : left != null && left <= 99 ? plural(left, "day left", "days left") : "";
    return h("li", { cls: (d.now ? "now" : "") + (gone ? " gone" : "") }, h("div", { cls: "w" }, h("b", {}, d.when), tag && h("em", {}, tag)), h("div", { cls: "d" }, h("strong", {}, cap(d.what)), d.node ? h("a", { cls: "by", href: urlOf("company-" + d.node), "data-go": "company-" + d.node }, byWho(d)) : h("span", { cls: "by" }, byWho(d)), h("p", {}, d.t), h("p", { cls: "src" }, srcEl(d.src, d.loc), d.src2 && h("span", {}, "; ", srcEl(d.src2, d.loc2)), "."))); };
  const chart = h("div", { cls: "dch" });
  page.replaceChildren(h("div", { cls: "pg go" },
    h("section", { cls: "o1" }, h("h1", { cls: "gt1" }, "No agreed finish line"), h("p", { cls: "sum" }, "AGI usually means AI that can do most valuable work as well as people. ASI, or superintelligence, means better than everyone. No test settles either.")),
    h("section", { cls: "o2" }, h("h2", {}, "When they said it would come"), h("p", { cls: "src" }, "From the day it was said to the day it falls due."), chart, h("h2", { css: "margin-top:26px" }, "The dates, one by one"), h("ol", { cls: "due" }, D.map(row)), h("p", { cls: "src" }, "Each date is the speaker's own, on their own meaning of the words. This page makes no forecast.")),
    h("section", { cls: "o3" }, h("h2", {}, "From AGI to ASI"), steps(false), h("p", { cls: "src" }, GOAL.scale.t + " ", srcEl(GOAL.scale.src, GOAL.scale.loc), ".")),
    h("section", { cls: "o4" }, h("h2", {}, "What each one means by it"), h("ul", { cls: "f" }, DATA.claims.map(g => h("li", {}, h("div", { css: "font-weight:650" }, `${g.who}: ${g.tag}`), g.t, h("div", { cls: "src" }, srcEl(g.src, g.loc), g.src2 && h("span", {}, "; ", srcEl(g.src2, g.loc2))))))),
    h("section", { cls: "nexts" }, link("frontier", "nextl", h("span", {}, "How close the models are"), h("b", {}, fmt(BD("puzzles"), lead(BD("puzzles")).v)), h("small", {}, "on puzzles that people score 100% on.")), link("story-contract", "nextl", h("span", {}, "When AGI left the contract"), h("b", {}, "April 2026"), h("small", {}, "is when the terms OpenAI and Microsoft published stopped mentioning it."))), siteFoot())); dueChart(chart);
}
