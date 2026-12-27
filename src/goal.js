/* ---------- the goal: what AGI and ASI mean, and the dates people gave for them ---------- */
const GOAL = DATA.goal, localDay = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
/* today, or the date of the figures if the visitor's clock is behind it */
const today = () => STILL ? DATA.meta.asOf : localDay() > DATA.meta.asOf ? localDay() : DATA.meta.asOf;
const daysTo = d => Math.round((ms(d) - ms(today())) / 864e5);
const byWho = d => d.who + (d.of ? ", " + d.of : "");
/* the climb from AGI to ASI, drawn as steps */
const steps = () => h("div", { cls: "stp", role: "img", "aria-label": "Five steps from AGI to ASI. " + GOAL.steps.map(s => `${s.n}, ${s.name}: ${s.t}`).join(". ") }, GOAL.steps.map((s, i) => h("div", { cls: "s" + (i === GOAL.steps.length - 1 ? " top" : ""), css: `--i:${i + 1}` }, h("i", {}, s.n), h("b", {}, s.name), h("span", {}, s.t))));
function vGoal() {
  const D = GOAL.dates, row = d => { const left = d.due && d.exact ? daysTo(d.due) : null, gone = d.due && daysTo(d.due) < 0, tag = d.now ? "In his view" : gone ? "Date passed" : left === 0 ? "Today" : left != null && left <= 99 ? plural(left, "day left", "days left") : "";
    return h("li", { cls: (d.now ? "now" : "") + (gone ? " gone" : "") }, h("div", { cls: "w" }, h("b", {}, d.when), tag && h("em", {}, tag)), h("div", { cls: "d" }, h("strong", {}, cap(d.what)), d.node ? h("a", { cls: "by", href: urlOf("company-" + d.node), "data-go": "company-" + d.node }, byWho(d)) : h("span", { cls: "by" }, byWho(d)), h("p", {}, d.t), h("p", { cls: "src" }, srcEl(d.src, d.loc), d.src2 && h("span", {}, "; ", srcEl(d.src2, d.loc2)), "."))); };
  const fg = h("div", { cls: "fig", "data-fig": "dates" }), p = (t, c) => { const e = h("p", { cls: c || "" }); e.innerHTML = rich(t); return e; };
  page.replaceChildren(h("div", { cls: "pg go" },
    h("section", { cls: "o1" }, h("h1", { cls: "gt1" }, "When AGI is meant to arrive"), p("[[agi|AGI]] usually means AI that can do most valuable work as well as people. [[asi|ASI]] means better than everyone. No test settles either, so each date below rests on the speaker's own meaning. We make no forecast.", "sum")),
    h("section", { cls: "o2" }, fg, h("p", { cls: "note", css: "margin-top:15px" }, "Each line runs from the day someone gave the date to the day it falls due. A thick bar is a range. Red means they say it is already here.")),
    h("section", { cls: "o5" }, h("h2", {}, "The dates, one by one"), h("ol", { cls: "due" }, D.map(row))),
    h("section", { cls: "o3" }, h("h2", {}, "From AGI to ASI"), steps(), h("p", { cls: "src" }, GOAL.scale.t + " ", srcEl(GOAL.scale.src, GOAL.scale.loc), ".")),
    h("section", { cls: "o4" }, h("h2", {}, "What each one means by it"), h("ul", { cls: "f" }, DATA.claims.map(g => h("li", {}, h("div", { css: "font-weight:600" }, `${g.who}: ${g.tag}`), g.t, h("div", { cls: "src" }, srcEl(g.src, g.loc), g.src2 && h("span", {}, "; ", srcEl(g.src2, g.loc2))))))),
    h("section", { cls: "nexts" }, link("frontier", "nextl", h("b", {}, "How close the models are"), h("small", {}, `The best scores ${fmt(BD("puzzles"), lead(BD("puzzles")).v)} on puzzle games that people score 100% on.`)), link("story-contract", "nextl", h("b", {}, "When AGI left the contract"), h("small", {}, "OpenAI and Microsoft once tied money to it. The terms they published in April 2026 do not mention it."))), siteFoot())); addTerms(page); drawAll(page);
}
