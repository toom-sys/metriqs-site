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
/* longer pieces. They share the stories' drawings, posts and pictures, so they sit in the same look-up under their full address */
const GUIDES = DATA.explained.slice().sort((a, b) => a.d < b.d ? 1 : -1); GUIDES.forEach(n => newsBy["explained-" + n.id] = n);
const pieceOf = s => s.id && (s.mode === "news" ? newsBy[s.id] : s.mode === "explained" ? newsBy["explained-" + s.id] : null) || null;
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
    ["home", "The table", "Who leads, and can they pay", viewH(viewBy[TB.front.view]), "home", TB.views.map(q => [q.id === TB.front.view ? "home" : "table-" + q.id, q.q])],
    ["news", "News", "What just happened, and why", LEAD.title, "news-" + LEAD.id, [...rest.map(n => ["news-" + n.id, n.title]), ["explained", "Explained: the longer pieces"], ["news", "All stories"]]],
    ["frontier", "Models", "Who has the best AI today", `${DATA.labs[o.lab].name} leads the all-round test`, "frontier-overall", [["frontier", `Puzzle games: ${wScore(DATA.boards.puzzles, p.v)}`], ["frontier-overall", `All-round: ${wScore(DATA.boards.overall, o.v)}`], ["frontier-tasks", `Long tasks: ${wScore(DATA.boards.tasks, t.v)}`], ["frontier-votes", `People's votes: ${wScore(DATA.boards.votes, v.v)}`]]],
    ["money", "Money", "Who pays whom", "Money in, money out", "flows", [["money", "The full money map"], ["worth", "What each company is worth"], ["group-neoclouds", "Neoclouds, up close"], ["stories", "Fourteen stories in the money"]]],
    ["game", "The game", "Why nobody slows down first", "Race or slow", "game", [["game", "Play it yourself"], ["story-exit", "Who can walk away"], ["story-both", "Who backs both labs"], ["story-china", "China runs its own track"]]],
    ["goal", "The goal", "When AGI is meant to arrive", "Ten dates, one line", "goal", [["goal", "Every date given"], ["story-contract", "When AGI left the contract"], ["words", "Every term, in plain words"]]],
  ];
}
const PV = { home: "table", news: "lead", frontier: "stand", money: "flow", game: "board", goal: "dates" };
function menuHtml(part) {
  return `<ul>${menuItems().map(([a, n, d, pt, pto, subs]) => `<li data-menu="${a}"><a class="ml" href="${esc(HREF(a))}" data-go="${a}"${part === a ? ' aria-current="page"' : ""}><span>${n}</span><small>${d}</small></a><button class="dd" type="button" aria-expanded="false" aria-controls="m-${a}" aria-label="${n}: show what is inside"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button><div class="drop" id="m-${a}"><a class="pv" href="${esc(HREF(pto))}" data-go="${pto}" tabindex="-1"><i class="pvf" data-pv="${PV[a]}"></i><b>${nb(pt)}</b><span>${d}</span></a><div class="dl">${subs.map(([to, t]) => arw(to, t)).join("")}</div></div></li>`).join("")}</ul>`;
}

/* ---------- pieces ---------- */
/* the day, the question it moved, and the figure that changed */
const dateRow = n => `<p class="when">${n.view ? `<b>${viewBy[n.view].tab}</b>` : ""}${whenOf(n)}${n.now ? `<em>${n.was ? `<s>${esc(n.was)}</s> ` : ""}${esc(n.now)}</em>` : ""}</p>`;
const cardHtml = n => `<article class="card"><a href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}">${fig(n.fig || "table", n.id, "mini")}${dateRow(n)}<h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
const item = n => `<article class="item"><a href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}">${dateRow(n)}<h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
/* space for an advert. Nothing is drawn, and no space is taken, until meta.ads is switched on */
const slot = k => DATA.meta.ads ? `<aside class="slot slot-${k}" aria-label="Advertisement"><span>Advertisement</span></aside>` : "";
/* a headline: each sentence on its own line, each word ready to rise */
const words1 = t => { let i = 0; return t.split(/(?<=[.?!]) /).map(s => `<span class="sn">${s.split(" ").map(w => `<span class="w" style="--i:${i++}"><span>${esc(w)}</span></span>`).join(" ")}</span>`).join(" "); };
const footHtml = () => `<footer class="sf"><div><b>Metriqs</b><p>Who is winning the race to AGI, and can they pay for it? The players, the money and the risk, each figure traced to its source. Free to read. This is not investment advice, and it does not predict that any company will fail.</p><p>Built with Claude, which is made by Anthropic, one of the companies we cover.</p></div><nav aria-label="More">${[["news", "All stories"], ["explained", "Explained"], ["words", "Every term, explained"], ["sources", "Sources and updates"], ["reading", "How to read the map"], ["worth", "Company values"]].map(([a, t]) => lk(a, t)).join("")}<a href="https://x.com/t_p_cameron" rel="me noopener" target="_blank">Follow on X</a></nav></footer>`;

/* ---------- the table: six questions, nine chairs ---------- */
const tableTo = v => v === TB.front.view ? "home" : "table-" + v;
const tabsHtml = v => `<nav class="tabs" aria-label="Questions about the table"><ul>${TB.views.map(q => `<li><a href="${esc(HREF(tableTo(q.id)))}" data-go="${tableTo(q.id)}" data-view="${q.id}"${q.id === v ? ' aria-current="true"' : ""}>${q.tab}</a></li>`).join("")}</ul></nav>`;
const srcLine = a => a.map(([k, l]) => cite(k, l)).join("; ");
/* what goes on X: the words, and the address that carries the picture */
const xText = (x, v) => { const s = parse(x), n = pieceOf(s); return n ? n.post || n.title : s.seat ? seatPost(seatBy[s.seat], v || s.view || TB.front.view) : live1(viewBy[s.view || TB.front.view].post); };
const xLink = (x, v) => `https://x.com/intent/post?text=${encodeURIComponent(xText(x, v) + "\n\n")}&url=${encodeURIComponent("https://metriqs.io" + pathOf(x))}`;
const shareHtml = (x, v) => `<div class="shr"><a class="x" href="${esc(xLink(x, v))}" target="_blank" rel="noopener">Post on X</a><button class="x" type="button" data-pic="${x}"${v ? ` data-v="${v}"` : ""}>Share the picture</button></div>`;
const rowHtml = r => `<li${r.kind ? ` class="k-${r.kind}"` : ""}><div class="ra"><span>${esc(r.a)}</span>${r.tag ? `<strong class="tg t-${r.tag}">${esc(r.v)}</strong>` : r.v ? `<strong>${esc(r.v)}</strong>` : ""}</div><p>${esc(r.t)}${r.s ? ` <a class="sr" href="${esc(DATA.sources[r.s.k].url)}" target="_blank" rel="noopener" title="${esc(DATA.sources[r.s.k].name + ", " + DATA.sources[r.s.k].date + (r.s.loc ? ". " + r.s.loc : ""))}">${esc(DATA.sources[r.s.k].name.replace(/, quarter to .*$/, "").replace(/^S&P Global Ratings, .*$/, "S&P").replace(/ final prospectus \(424B4\)/, " prospectus").replace(/, press report/, " (press)"))}</a>` : ""}</p></li>`;
const ladderHtml = () => { const on = g => [...SEATS.filter(s => s.rating && gradeRow(s.rating.g)[0] === g).map(s => coName(s.id)), ...TB.desk.filter(i => TB.neo[i].rating && gradeRow(TB.neo[i].rating.g)[0] === g).map(coName)]; return `<div class="lad"><h3>What a grade has meant</h3><p>Of every 100 companies with each S&amp;P grade, how many defaulted within ten years. This is history from 1981 to 2024, not a forecast.</p><ol>${TB.ladder.rows.map(([g, v]) => `<li><b>${g.split(" ")[0]}</b><i><u style="width:${Math.max(1, v / 50.43 * 100).toFixed(1)}%"></u></i><span>${v < 1 ? "under 1" : Math.round(v)}</span><small>${esc([g.split(" ").slice(1).join(" "), ...on(g)].filter(Boolean).join(", "))}</small></li>`).join("")}</ol><p class="note">${cite(TB.ladder.src, TB.ladder.loc)}.</p></div>`; };
const deskHtml = () => `<div class="desk"><h3>The six on our map</h3><ul>${TB.desk.map(i => { const q = TB.neo[i], n = byId[i]; return `<li><div class="ra"><span>${lk("company-" + i, esc(n.name))}</span><strong>${n.v ? "worth " + money(n.v) : ""}</strong></div><p>${esc(q.t)}${q.rating ? ` S&amp;P grades it ${esc(q.rating.g)}.` : ""} <a class="sr" href="${esc(DATA.sources[q.src].url)}" target="_blank" rel="noopener">${esc(DATA.sources[q.src].name.replace(/, quarter to .*$/, "").replace(/ final prospectus \(424B4\)/, " prospectus").replace(/, press report/, " (press)"))}</a></p></li>`; }).join("")}</ul></div>`;
const lastFor = v => { const n = newest.find(n => !n.next && n.view === v.id); return n ? `<a class="lm" href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}"><small>Last move, ${dNews(n.d)}</small><b>${esc(n.title)}</b></a>` : ""; };
function tableAnswer(v) {
  return `${v.p.map(p => `<p>${rich(live1(p))}</p>`).join("")}${v.note ? `<p class="note">${esc(v.note)}</p>` : ""}${lastFor(v)}${v.id === "default" ? ladderHtml() : v.id === "neoclouds" ? deskHtml() : ""}<p class="note">Sources: ${srcLine(v.src)}.</p><div class="pl1">${v.to.map(([a, t]) => arw(a, t)).join("")}</div>`;
}
const lastMove = i => { const n = newest.find(n => !n.next && (n.seat === i || n.nodes[0] === i)); return n ? `<a class="lm" href="${esc(HREF("news-" + n.id))}" data-go="news-${n.id}"><small>Latest news, ${dNews(n.d)}</small><b>${esc(n.title)}</b></a>` : ""; };
const seatAnswer = (s, v) => { const a = askOf(s, v.id); return `<ul class="rows">${a.rows.map(rowHtml).join("")}</ul>${a.more ? `<p>${esc(a.more)}</p>` : ""}${a.note ? `<p class="note">${esc(a.note)}</p>` : ""}`; };
/* the words beside the table. A built page for one chair holds all six answers, so it reads without scripts */
function panelHtml(s, all) {
  const v = viewBy[s.view || TB.front.view], c = s.seat && seatBy[s.seat]; if (!c) return tableAnswer(v);
  const body = all ? TB.views.map(q => `<h3>${esc(q.q)}</h3><p><b>${esc(askOf(c, q.id).h)}</b></p>${seatAnswer(c, q)}`).join("") : seatAnswer(c, v);
  return `<div class="ch"><h2>${esc(chairT(c))}</h2><a class="bk1" href="${esc(HREF(tableTo(v.id)))}" data-go="${tableTo(v.id)}" data-view="${v.id}">Whole table</a></div>${body}${lastMove(c.id)}<div class="pl1">${arw("company-" + c.id, `${coName(c.id)} on the money map`)}${c.lab ? arw("lab-" + c.lab, `All of ${DATA.labs[c.lab].name}'s models`) : ""}</div>`;
}
const keyHtml = (v, seat) => `Tap a player to take their chair. ${esc(seat && v.key2 || v.key)} <span class="nb"><i class="k1"></i>a layer it owns</span> <span class="nb"><i class="k2"></i>$${TB.chip}bn of cash</span>`;
const shareNowHtml = s => { const v = s.view || TB.front.view; return shareHtml(s.seat ? addrOf({ mode: "home", view: v, seat: s.seat }) : tableTo(v), v); };
const topQ = s => s.seat ? `${esc(viewBy[s.view || TB.front.view].q)} <b>${esc(seatBy[s.seat].boss)}, ${esc(coName(s.seat))}</b>` : esc(viewBy[s.view || TB.front.view].q), topH = s => s.seat ? askOf(seatBy[s.seat], s.view || TB.front.view).h : viewH(viewBy[s.view || TB.front.view]);
function tableHtml(s, all) {
  return `<section class="tbl" id="tbl">${tabsHtml(s.view || TB.front.view)}<div class="tgr wrap"><div class="tside"><header class="tq" aria-live="polite"><p class="q" id="tq">${topQ(s)}</p><h1 class="hero" id="th">${words1(topH(s))}</h1></header><div class="felt" id="felt"></div><p class="tk" id="tk">${keyHtml(viewBy[s.view || TB.front.view], s.seat)}</p><div id="tshr">${shareNowHtml(s)}</div></div><div class="panel" id="panel">${panelHtml(s, all)}</div></div></section>`;
}
/* ---------- front page ---------- */
const nextWhen = n => n.when || dNews(n.d);
const nextHtml = () => `<section class="wrap sec nx"><div class="sh"><h2>Next cards</h2></div><p class="intro">Dates already in the calendar. Each one can move the table.</p><ol>${TB.next.filter(n => n.d >= DATA.meta.asOf).map(n => { const w = n.when ? [n.when.split(" ").pop().slice(0, 3), n.when.replace(/ ?\w+$/, "")] : [MONTH[+n.d.slice(5, 7) - 1].slice(0, 3), String(+n.d.slice(8))]; return `<li data-due="${n.d}"><a href="${esc(HREF(n.to))}" data-go="${n.to}"><i class="dcd" aria-hidden="true">${w[1] && /^\d/.test(w[1]) ? `<b>${w[1]}</b><span>${w[0]}</span>` : `<b class="sm">${w[0]}</b>`}</i><div><p class="when">${esc(nextWhen(n))}</p><h3>${esc(n.t)}</h3><p>${esc(n.x)}</p></div></a></li>`; }).join("")}</ol></section>`;
const sixHtml = () => `<section class="wrap sec six"><div class="sh"><h2>The table in six lines</h2></div><ol>${TB.views.map(v => `<li><a href="${esc(HREF(tableTo(v.id)))}" data-go="${tableTo(v.id)}" data-view="${v.id}"><small>${esc(v.q)}</small><b>${esc(viewH(v))}</b></a></li>`).join("")}</ol></section>`;
const deepTile = (to, f, t, x) => `<article class="card"><a href="${esc(HREF(to))}" data-go="${to}">${fig(f, "", "mini")}<h3>${t}</h3><p>${x}</p></a></article>`;
function homeHtml(s, all) {
  s = s || {}; const rest = newest.filter(n => !n.next);
  return `<div class="home">${tableHtml(s, all)}
${sixHtml()}
${slot("a")}<section class="wrap sec" id="moves"><div class="sh"><h2 id="mvh">Latest moves</h2>${arw("news", "All stories")}</div><div class="cards">${rest.slice(0, 3).map(cardHtml).join("")}</div><div class="items">${rest.slice(3, 6).map(item).join("")}</div></section>
${nextHtml()}
${slot("b")}<section class="wrap sec"><div class="sh"><h2>Go deeper</h2></div><div class="cards four">${deepTile("flows", "flow", "Money in, money out", "Who bought a share of the two leaders, and who the leaders have promised to pay.")}${deepTile("frontier", "stand", "Every model, ranked", "Four tests, and how the record has moved on each.")}${deepTile("game", "board", "Race or slow", "Why nobody slows down first. Change the rules and see.")}${deepTile("goal", "dates", "When AGI is due", "Ten dates, each on the speaker's own meaning of the word.")}</div></section>
<div class="wrap">${footHtml()}</div></div>`;
}
/* the two leading labs, in a sentence */
const ranks = () => { const seen = {}, R = DATA.boards.overall.rows.slice().sort((a, b) => b.v - a.v).filter(r => !seen[r.lab] && (seen[r.lab] = 1)); return R; };
function standSay() { const [a, b] = ranks(), n = r => DATA.labs[r.lab].name, tie = a.lo != null && b.hi >= a.lo; return `${n(a)} leads on [[epoch|Epoch's index]], ${Math.round(a.v)} to ${Math.round(b.v)} for ${n(b)}. ${tie ? "Their ranges overlap, so it is close to a tie." : "The gap is wider than the margin of error."}`; }

/* ---------- one story ---------- */
function storyHtml(n) {
  const i = newest.indexOf(n), others = newest.filter(m => m !== n), nx = [...others.slice(Math.max(0, i), i + 3), ...others].slice(0, 3), G = DATA.glossary[n.key], co = n.nodes.map(k => byId[k]).filter(Boolean);
  return `<article class="story"><header class="wrap"><p class="when">${esc(n.when)}</p><h1>${nb(n.title)}</h1><p class="stand">${esc(n.sum)}</p></header>
<div class="band"><div class="wrap">${fig(n.fig || "table", n.id, "live")}</div></div>
<div class="wrap cols"><div class="text"><section><h2>What happened</h2>${paras(n.what)}</section>${n.big ? `<section><h2>The big picture</h2>${paras(n.big)}</section>` : ""}${n.view ? `<section class="qv"><h2>What it moves</h2><p>${arw(tableTo(n.view), viewBy[n.view].q)}</p></section>` : ""}${slot("c")}${n.game ? `<section class="ga1"><h2>The game</h2><p class="note">Our own reading, not a sourced fact.</p>${paras(n.game)}</section>` : ""}</div>
<aside><h2>In this story</h2><ul class="who">${co.map(c => `<li>${lk("company-" + c.id, `<b>${esc(c.name)}</b><span>${c.v ? money(c.v) : ""}</span>`)}</li>`).join("")}</ul><h2>Sources</h2><ul class="srcs">${n.src.map(([k, l]) => `<li>${cite(k, l)}</li>`).join("")}</ul>${n.press ? "<p class=\"note\">Some of this comes from press reports, and we say so where it does. The money map only changes when a company or a regulator puts the figure in writing.</p>" : ""}${n.nodes.includes("anthropic") ? "<p class=\"note\">Metriqs is built with Claude, which Anthropic makes.</p>" : ""}${shareHtml("news-" + n.id)}</aside></div>
<section class="wrap sec"><div class="sh"><h2>More stories</h2>${arw("news", "All stories")}</div><div class="cards">${nx.map(cardHtml).join("")}</div></section><div class="wrap">${footHtml()}</div></article>`;
}
/* ---------- explained: longer pieces that stay true for months ---------- */
const guideCard = n => `<article class="card"><a href="${esc(HREF("explained-" + n.id))}" data-go="explained-${n.id}">${fig(n.fig, "explained-" + n.id, "mini")}<p class="when">${esc(n.when)}</p><h3>${nb(n.title)}</h3><p>${esc(n.sum)}</p></a></article>`;
function guideHtml(n) {
  const co = n.nodes.map(k => byId[k]).filter(Boolean), more = GUIDES.filter(m => m !== n).slice(0, 3);
  return `<article class="story"><header class="wrap"><p class="when"><b>Explained</b>${esc(n.when)}</p><h1>${nb(n.title)}</h1><p class="stand">${esc(n.sum)}</p></header>
<div class="band"><div class="wrap">${fig(n.fig, "explained-" + n.id, "live")}</div></div>
<div class="wrap cols"><div class="text">${n.body.map(([t, p]) => `<section><h2>${esc(t)}</h2>${paras(p)}</section>`).join("")}<section class="qv"><h2>See it at the table</h2><p>${arw(tableTo(n.view), viewBy[n.view].q)}</p></section></div>
<aside><h2>In this piece</h2><ul class="who">${co.map(c => `<li>${lk("company-" + c.id, `<b>${esc(c.name)}</b><span>${c.v ? money(c.v) : ""}</span>`)}</li>`).join("")}</ul><h2>Sources</h2><ul class="srcs">${n.src.map(([k, l]) => `<li>${cite(k, l)}</li>`).join("")}</ul><p class="note">Metriqs is built with Claude, which Anthropic makes.</p>${shareHtml("explained-" + n.id)}</aside></div>
${more.length ? `<section class="wrap sec"><div class="sh"><h2>More explained</h2></div><div class="cards">${more.map(guideCard).join("")}</div></section>` : ""}<section class="wrap sec"><div class="sh"><h2>Latest stories</h2>${arw("news", "All stories")}</div><div class="cards">${newest.filter(m => !m.next).slice(0, 3).map(cardHtml).join("")}</div></section><div class="wrap">${footHtml()}</div></article>`;
}
function guidesHtml() {
  return `<div class="wrap list"><header class="ph"><h1>Explained</h1><p class="stand">Longer pieces on how the race is paid for, written for people who have never read about it.</p></header><div class="cards">${GUIDES.map(guideCard).join("")}</div>${footHtml()}</div>`;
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
