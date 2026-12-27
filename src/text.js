/* The words and markup of the news pages. Used twice: when the site is built, so every story is real text in the page, and in the browser. No drawing here. */
let HREF = x => pathOf(x);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* headlines never break inside a short pair such as 14-day */
const nb = s => esc(s).replace(/(?<!\S)[^\s-]{1,8}-[^\s]{1,8}(?!\S)/g, m => `<span class="nb">${m}</span>`);
const ARW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13.4M11 4.6 16.4 10 11 15.4"/></svg>';
/* a link with an arrow that moves on when you point at it */
const arw = (to, text, cls) => `<a class="arw${cls ? " " + cls : ""}" href="${esc(HREF(to))}" data-go="${to}"><span>${esc(text)}</span><i class="arb" aria-hidden="true">${ARW}${ARW}</i></a>`;
const lk = (to, text, cls) => `<a${cls ? ` class="${cls}"` : ""} href="${esc(HREF(to))}" data-go="${to}">${text}</a>`;
/* [[key|words]] becomes a word with an explainer. Without scripts it is a plain link to the list of terms */
const rich = s => esc(s).replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => `<a class="term" data-term="${k}" href="${esc(HREF("words"))}">${t || DATA.glossary[k].t}</a>`);
const plain = s => String(s).replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => t || DATA.glossary[k].t);
const paras = a => a.map(p => `<p>${rich(p)}</p>`).join("");
const fig = (kind, id, cls) => `<div class="fig${cls ? " " + cls : ""}" data-fig="${kind}"${id ? ` data-id="${id}"` : ""}></div>`;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dNews = d => { const q = new Date(d + "T00:00:00Z"); return `${q.getUTCDate()} ${MONTH[q.getUTCMonth()]}`; }, dWeek = d => DAYS[new Date(d + "T00:00:00Z").getUTCDay()];
const NEWS = DATA.news, newsBy = {}; NEWS.forEach(n => newsBy[n.id] = n);
const newest = NEWS.slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0), LEAD = newsBy[DATA.meta.lead];
const coming = NEWS.find(n => n.next);
const whenOf = n => n.next ? n.when : dNews(n.d);
const cite = (key, loc) => { const s = DATA.sources[key]; return `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>, ${esc(s.date)}${loc ? ". " + esc(loc.charAt(0).toUpperCase() + loc.slice(1)) : ""}`; };
const say1 = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* ---------- the menu ---------- */
const bestOf = id => DATA.boards[id].rows.slice().sort((a, b) => b.v - a.v)[0];
function menuItems() {
  const p = bestOf("puzzles"), o = bestOf("overall"), t = bestOf("tasks"), v = bestOf("votes"), rest = newest.filter(n => n !== LEAD && !n.next).slice(0, 3);
  return [
    ["home", "News", "What just happened, and why", LEAD.title, "news-" + LEAD.id, [...rest.map(n => ["news-" + n.id, n.title]), ["news", "All stories"]]],
    ["frontier", "Models", "Who has the best AI today", `${DATA.labs[o.lab].name} leads the all-round test`, "frontier-overall", [["frontier", `Puzzle games: ${wScore(DATA.boards.puzzles, p.v)}`], ["frontier-overall", `All-round: ${wScore(DATA.boards.overall, o.v)}`], ["frontier-tasks", `Long tasks: ${wScore(DATA.boards.tasks, t.v)}`], ["frontier-votes", `People's votes: ${wScore(DATA.boards.votes, v.v)}`]]],
    ["money", "Money", "Who pays whom", "Money in, money out", "flows", [["money", "The full money map"], ["worth", "What each company is worth"], ["group-neoclouds", "Neoclouds, up close"], ["stories", "Fourteen stories in the money"]]],
    ["game", "The game", "Why nobody slows down first", "Race or slow", "game", [["game", "Play it yourself"], ["story-exit", "Who can walk away"], ["story-both", "Who backs both labs"], ["story-china", "China runs its own track"]]],
    ["goal", "The goal", "When AGI is meant to arrive", "Ten dates, one line", "goal", [["goal", "Every date given"], ["story-contract", "When AGI left the contract"], ["words", "Every term, in plain words"]]],
  ];
}
const PV = { home: "lead", frontier: "stand", money: "flow", game: "board", goal: "dates" };
function menuHtml(part) {
  return `<ul>${menuItems().map(([a, n, d, pt, pto, subs]) => `<li data-menu="${a}"><a class="ml" href="${esc(HREF(a))}" data-go="${a}"${part === a ? ' aria-current="page"' : ""}><span>${n}</span><small>${d}</small></a><button class="dd" type="button" aria-expanded="false" aria-controls="m-${a}" aria-label="${n}: show what is inside"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button><div class="drop" id="m-${a}"><a class="pv" href="${esc(HREF(pto))}" data-go="${pto}" tabindex="-1"><i class="pvf" data-pv="${PV[a]}"></i><b>${nb(pt)}</b><span>${d}</span></a><div class="dl">${subs.map(([to, t]) => arw(to, t)).join("")}</div></div></li>`).join("")}</ul>`;
}

/* ---------- pieces ---------- */
const cardHtml = n => `<article class="card"><a href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}">${fig(n.fig, n.id, "mini")}<p class="when">${whenOf(n)}</p><h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
const item = n => `<article class="item"><a href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}"><p class="when">${whenOf(n)}</p><h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
/* space for an advert. Nothing is drawn, and no space is taken, until meta.ads is switched on */
const slot = k => DATA.meta.ads ? `<aside class="slot slot-${k}" aria-label="Advertisement"><span>Advertisement</span></aside>` : "";
/* a headline: each sentence on its own line, each word ready to rise */
const words1 = t => { let i = 0; return t.split(/(?<=[.?!]) /).map(s => `<span class="sn">${s.split(" ").map(w => `<span class="w" style="--i:${i++}"><span>${esc(w)}</span></span>`).join(" ")}</span>`).join(" "); };
const footHtml = () => `<footer class="sf"><div><b>Metriqs</b><p>News and analysis on the race to AGI: what happened, how it fits, and the game behind it. Free to read. This is not investment advice, and it does not predict that any company will fail.</p><p>Built with Claude, which is made by Anthropic, one of the companies we cover.</p></div><nav aria-label="More">${[["news", "All stories"], ["words", "Every term, explained"], ["sources", "Sources and updates"], ["reading", "How to read the map"], ["worth", "Company values"]].map(([a, t]) => lk(a, t)).join("")}<a href="https://x.com/t_p_cameron" rel="me noopener" target="_blank">Follow on X</a></nav></footer>`;

/* ---------- front page ---------- */
function homeHtml() {
  const L = LEAD, rest = newest.filter(n => n !== L), next = rest.filter(n => !n.next), first = next.slice(0, 3), more = [...next.slice(3, coming ? 5 : 6), ...(coming ? [coming] : [])];
  const T = DATA.stories, pick = ["circle", "guarantors", "exit"].map(i => T.find(s => s.id === i)).filter(Boolean);
  return `<div class="home"><section class="lead"><div class="wrap lt"><p class="when">${esc(L.when)}</p><h1 class="hero">${words1(L.title)}</h1><div class="ls"><p class="stand">${esc(L.sum)}</p>${arw("news-" + L.id, "Read the full story", "btn")}</div></div>
<div class="band"><div class="wrap">${fig(L.fig, L.id, "live")}</div></div>
<div class="wrap three"><section><h2>What happened</h2><p>${rich(L.lead.what)}</p></section><section><h2>The big picture</h2><p>${rich(L.lead.big)}</p></section><section><h2>The game</h2><p>${rich(L.lead.game)}</p></section></div></section>
${slot("a")}<section class="wrap sec"><div class="sh"><h2>Latest</h2>${arw("news", "All stories")}</div><div class="cards">${first.map(cardHtml).join("")}</div><div class="items">${more.map(item).join("")}</div></section>
<section class="sec deep"><div class="wrap"><div class="sh"><h2>Money in, money out</h2>${arw("flows", "How it works")}</div><p class="intro">Investors buy a share of the two big labs. The labs then promise far larger sums for computing, often to the same companies.</p>${fig("flow", "", "live")}</div></section>
${slot("b")}<section class="wrap sec duo"><div><div class="sh"><h2>Who is ahead</h2>${arw("frontier-overall", "All models")}</div><p class="intro">${rich(standSay())}</p>${fig("stand")}</div><div><div class="sh"><h2>When AGI is due</h2>${arw("goal", "Every date")}</div><p class="intro">The dates people have given, each on their own meaning of the word. We make no forecast.</p>${fig("dates")}</div></section>
<section class="wrap sec"><div class="sh"><h2>The story so far</h2>${arw("stories", "All fourteen")}</div><p class="intro">How the race is paid for, in short pieces that light up the map.</p><div class="items">${pick.map(s => `<article class="item"><a href="${esc(HREF("story-" + s.id))}" data-go="story-${s.id}"><h3>${esc(s.title)}</h3><p>${esc(s.read.match(/^[^.]+\.(?: [^.]+\.)?/)[0])}</p></a></article>`).join("")}</div></section>
<div class="wrap">${footHtml()}</div></div>`;
}
/* the two leading labs, in a sentence */
const ranks = () => { const seen = {}, R = DATA.boards.overall.rows.slice().sort((a, b) => b.v - a.v).filter(r => !seen[r.lab] && (seen[r.lab] = 1)); return R; };
function standSay() { const [a, b] = ranks(), n = r => DATA.labs[r.lab].name, tie = a.lo != null && b.hi >= a.lo; return `${n(a)} leads on [[epoch|Epoch's index]], ${Math.round(a.v)} to ${Math.round(b.v)} for ${n(b)}. ${tie ? "Their ranges overlap, so it is close to a tie." : "The gap is wider than the margin of error."}`; }

/* ---------- one story ---------- */
function storyHtml(n) {
  const i = newest.indexOf(n), others = newest.filter(m => m !== n), nx = [...others.slice(Math.max(0, i), i + 3), ...others].slice(0, 3), G = DATA.glossary[n.key], co = n.nodes.map(k => byId[k]).filter(Boolean);
  return `<article class="story"><header class="wrap"><p class="when">${esc(n.when)}</p><h1>${nb(n.title)}</h1><p class="stand">${esc(n.sum)}</p></header>
<div class="band"><div class="wrap">${fig(n.fig, n.id, "live")}</div></div>
<div class="wrap cols"><div class="text"><section><h2>What happened</h2>${paras(n.what)}</section><section><h2>The big picture</h2>${paras(n.big)}</section>${slot("c")}<section class="ga1"><h2>The game</h2><p class="note">Our own reading, not a sourced fact.</p>${paras(n.game)}</section></div>
<aside><h2>In this story</h2><ul class="who">${co.map(c => `<li>${lk("company-" + c.id, `<b>${esc(c.name)}</b><span>${c.v ? money(c.v) : ""}</span>`)}</li>`).join("")}</ul><h2>Sources</h2><ul class="srcs">${n.src.map(([k, l]) => `<li>${cite(k, l)}</li>`).join("")}</ul>${n.press ? "<p class=\"note\">Some of this comes from press reports, and we say so where it does. The money map only changes when a company or a regulator puts the figure in writing.</p>" : ""}${n.nodes.includes("anthropic") ? "<p class=\"note\">Metriqs is built with Claude, which Anthropic makes.</p>" : ""}<button class="x" type="button" data-share>Share this story</button></aside></div>
<section class="wrap sec"><div class="sh"><h2>More stories</h2>${arw("news", "All stories")}</div><div class="cards">${nx.map(cardHtml).join("")}</div></section><div class="wrap">${footHtml()}</div></article>`;
}
/* ---------- every story ---------- */
function newsHtml() {
  return `<div class="wrap list"><header class="ph"><h1>All stories</h1><p class="stand">Newest first. Each one says what happened, how it fits, and the game behind it.</p></header><div class="cards">${newest.map(cardHtml).join("")}</div>${footHtml()}</div>`;
}
/* ---------- every term ---------- */
function wordsHtml() {
  const G = DATA.glossary, az = k => (/^\d/.test(G[k].t) ? "~" : "") + G[k].t.toLowerCase(), K = Object.keys(G).sort((a, b) => az(a) < az(b) ? -1 : 1);
  return `<div class="wrap list"><header class="ph"><h1>Every term, in plain words</h1><p class="stand">These are the words with a dotted line under them. Point at one, or tap it, and the meaning appears.</p></header><div class="gloss">${K.map(k => `<article id="t-${k}"><i class="tf" data-tf="${G[k].fig}"></i><h2>${esc(G[k].t)}</h2><p>${esc(G[k].x)}</p>${G[k].to ? arw(G[k].to, "See it at work") : ""}</article>`).join("")}</div>${footHtml()}</div>`;
}
/* ---------- money in, money out ---------- */
function flowsHtml() {
  const both = loopers(), nm = i => byId[i].name;
  return `<div class="wrap list"><header class="ph"><h1>Money in, money out</h1><p class="stand">On the left, who has bought a share of OpenAI and Anthropic. On the right, who the two labs have promised to pay for computing.</p></header></div>
<div class="deep"><div class="wrap">${fig("flow", "", "live")}</div></div>
<div class="wrap three"><section><h2>Equity</h2><p>An investor puts in cash and gets part of the lab. That is [[equity]]. If the lab grows, so does the stake.</p></section><section><h2>Compute</h2><p>The lab signs for computers, often years ahead. That is [[compute]]. These are promises to pay, and they are far bigger than the money that came in.</p></section><section><h2>Cloud credits</h2><p>Some of the money never leaves home. In January 2025 the US regulator found that three big partnerships required the lab to spend a large part of the investment on the investor's own cloud. We call that [[credits|cloud credits]]. The regulator published no split, so we mark those bands and put no figure on them.</p></section></div>
<section class="wrap sec"><div class="sh"><h2>Who is on both sides</h2></div><p class="intro">${NUMW[both.length] || both.length} companies own part of a lab and also get paid by one.</p><div class="items">${both.map(b => `<article class="item"><a href="${esc(HREF("company-" + b.id))}" data-go="company-${b.id}"><h3>${esc(nm(b.id))}</h3><p>${esc(b.t)}</p></a></article>`).join("")}</div>
<p class="note">Do not add the bands together. Some are minimums, some are maximums, and some are owed only as the computers arrive. Every one opens to its source on the <a href="${esc(HREF("sources"))}" data-go="sources">sources page</a>. On cloud credits: ${cite("FTC25", "section 4.3, pages 19 and 20")}.</p></section><div class="wrap">${footHtml()}</div>`.replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => rich(`[[${k}|${t || DATA.glossary[k].t.toLowerCase()}]]`));
}
const NUMW = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
/* every share bought in the two labs, and every promise they have made for computing */
const LABS2 = ["openai", "anthropic"];
function flowData() {
  const inn = DATA.links.filter(l => l.what === "equity" && LABS2.includes(l.to)), out = DATA.links.filter(l => l.what === "compute" && LABS2.includes(l.from)); return { inn, out };
}
/* companies that own part of a lab and are paid by one */
function loopers() {
  const { inn, out } = flowData(), nm = i => byId[i].name, ids = [...new Set(inn.map(l => l.from))].filter(i => out.some(l => l.to === i));
  const amtIn = (l, i) => l.v ? `${i ? "" : "put "}${money(l.v)} into ${nm(l.to)}` : /%/.test(l.amt) ? `owns ${l.amt} of ${nm(l.to)}` : `is a named investor in ${nm(l.to)}`, amtOut = l => l.v ? `${nm(l.from)} has promised it ${l.amt.replace(/^\$38\.0bn \+ \$100\.0bn$/, "$138bn").replace("over $20.0bn if all is bought", "over $20bn, if it buys everything")}` : `${nm(l.from)} has signed for ${l.amt}`;
  return ids.map(i => ({ id: i, v: Math.max(...out.filter(l => l.to === i).map(l => l.v || 0)), t: `${nm(i)} ${say1(inn.filter(l => l.from === i).map(amtIn))}. ${out.filter(l => l.to === i).sort((a, b) => LABS2.indexOf(b.from) < LABS2.indexOf(a.from) ? 1 : -1).map(amtOut).join(". ")}.` })).sort((a, b) => b.v - a.v);
}
