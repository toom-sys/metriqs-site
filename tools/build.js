/* Builds metriqs.io from data/ and src/.
   node tools/build.js                  writes the site into this folder
   node tools/build.js --verify         changes nothing; fails if the built files are out of date
   node tools/build.js --preview <dir>  writes a single-page copy for a private preview */
const fs = require("fs"), p = require("path"), crypto = require("crypto"), ROOT = p.join(__dirname, ".."), SITE = "https://metriqs.io", args = process.argv.slice(2);
const src = f => fs.readFileSync(p.join(ROOT, "src", f), "utf8"), js = f => JSON.parse(fs.readFileSync(p.join(ROOT, "data", f + ".json"), "utf8")), tag = s => crypto.createHash("sha1").update(s).digest("hex").slice(0, 8);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* one bundle of figures, so the page needs a single request */
const meta = js("meta"), boards = {}; meta.boards.forEach(b => boards[b] = js("board-" + b));
const DATA = Object.assign({}, js("map"), { meta, boards, labs: js("labs"), nodes: js("companies"), links: js("links"), sources: js("sources"), stories: js("stories"), game: js("game"), claims: js("claims"), changes: js("changes"), goal: js("goal"), news: js("news"), explained: js("explained"), glossary: js("glossary"), table: js("table") });
const data = JSON.stringify(DATA), geo = src("geo.js").replace("/*LAYOUT*/", () => src("layout.json")), css = src("style.css");
const code = src("load.js").replace("/*CODE*/", () => [geo, src("addr.js"), src("words.js"), src("text.js"), src("seat.js"), src("map.js"), src("figs.js"), src("flow.js"), src("table.js"), src("site.js"), src("goal.js"), src("pages.js"), src("ui.js"), src("pic.js"), src("card.js"), src("start.js")].join("\n"));
const X = new Function("DATA", geo + src("addr.js") + src("words.js") + src("text.js") + src("seat.js") + ";return { allAddrs, metaOf, titleOf, parse, pathOf, longDate, menuHtml, homeHtml, newsHtml, storyHtml, guideHtml, guidesHtml, pieceOf, GUIDES, wordsHtml, flowsHtml, plain, newsBy, newest, lk, setRef: f => HREF = f , brokenHeads, xText, addrOf, TB, SEATS, seatBy, coName, viewH, labSeats, bestOfLab};")(JSON.parse(data));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"], day = d => { const q = new Date(d + "T00:00:00Z"); return `${q.getUTCDate()} ${MON[q.getUTCMonth()]} ${q.getUTCFullYear()}`; };
const cardOf = x => { const f = p.join(ROOT, "cards", x + ".png"); return fs.existsSync(f) ? `/cards/${x}.png?v=${tag(fs.readFileSync(f))}` : null; };
const shell = src("shell.html"), fill = o => shell.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (o[k] == null) throw new Error("shell needs " + k); return o[k]; });
const partOf = x => { const m = X.parse(x).mode; return { home: "home", news: "news", explained: "news", words: "", frontier: "frontier", game: "game", goal: "goal", sources: "" }[m] ?? "money"; };
/* pages made of words are built in full, so they read without scripts. The rest get their title and description */
const textOf = x => { const s = X.parse(x); return { home: () => X.homeHtml(s, true), news: () => s.id ? X.storyHtml(X.newsBy[s.id]) : X.newsHtml(), explained: () => s.id ? X.guideHtml(X.pieceOf(s)) : X.guidesHtml(), words: () => X.wordsHtml(), flows: () => X.flowsHtml() }[s.mode]; };
/* one page. root is "/" on the domain and "" in a preview */
function pageOf(x, live) {
  const m = X.metaOf(x), part = partOf(x), root = live ? "/" : "", t = X.titleOf(x), url = SITE + X.pathOf(x), card = live && (cardOf(x) || cardOf("home")), to = a => live ? X.pathOf(a) : "#" + a, n = X.pieceOf(X.parse(x)); X.setRef(to); const full = textOf(x);
  const ld = n && JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", headline: n.title, description: n.sum, datePublished: n.d, dateModified: n.d, mainEntityOfPage: url, image: card ? [SITE + card] : undefined, author: { "@type": "Organization", name: "Metriqs", url: SITE }, publisher: { "@type": "Organization", name: "Metriqs", url: SITE, logo: { "@type": "ImageObject", url: SITE + "/icon-180.png" } }, isAccessibleForFree: true }).replace(/</g, "\\u003c");
  const head = [live && `<link rel="canonical" href="${url}">`, `<link rel="icon" href="${root}icon.svg" type="image/svg+xml">`, live && `<link rel="icon" href="/icon-32.png" sizes="32x32" type="image/png">`, live && `<link rel="apple-touch-icon" href="/icon-180.png">`, live && `<link rel="alternate" type="application/rss+xml" title="Metriqs" href="/feed.xml">`,
    live && `<meta property="og:type" content="${n ? "article" : "website"}">\n<meta property="og:site_name" content="Metriqs">\n<meta property="og:title" content="${esc(m.t)}">\n<meta property="og:description" content="${esc(m.d)}">\n<meta property="og:url" content="${url}">` + (n ? `\n<meta property="article:published_time" content="${n.d}">` : ""),
    card && `<meta property="og:image" content="${SITE + card}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(m.t + ". " + m.d)}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:site" content="@t_p_cameron">\n<meta name="twitter:title" content="${esc(m.t)}">\n<meta name="twitter:description" content="${esc(m.d)}">\n<meta name="twitter:image" content="${SITE + card}">`,
    live && ld && `<script type="application/ld+json">${ld}</script>`, !live && `<meta name="claude:search" content="${esc("Private preview of metriqs.io. " + m.d)}">\n<link rel="artifact-thumbnail" href="thumb.png">`,
    ...["besley", "schibsted"].map(f => `<link rel="preload" href="${root}assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`), `<link rel="preload" href="${root}assets/data.json?v=${tag(data)}" as="fetch" crossorigin>`, `<link rel="stylesheet" href="${root}assets/site.css?v=${tag(css)}">`].filter(Boolean).join("\n");
  return fill({ attrs: live ? " data-paths" : "", title: esc(t), desc: esc(m.d), head, part, home: to("home"), iso: meta.asOf, asof: X.longDate(meta.asOf), asofs: X.longDate(meta.asOf).replace(/^(\d+ \w{3})\w* \d+$/, "$1"), menu: X.menuHtml(part), extra: [["news", "All stories"], ["explained", "Explained"], ["words", "Every term, explained"], ["sources", "Sources and updates"]].map(([a, q]) => X.lk(a, q)).join(""), at: full ? x : "",
    static: full ? full() : `<div class="pg fallback"><h1>${esc(m.t)}</h1><p>${esc(m.d)}</p></div>`, scripts: `<script>window.METRIQS_DATA="${root}assets/data.json?v=${tag(data)}"</script>\n<script src="${root}assets/site.js?v=${tag(code)}" defer></script>` });
}
/* the page for an address that does not exist */
const lost = () => { const p1 = pageOf("sources", true); return p1.replace(/<title>[^<]*<\/title>/, "<title>Page not found | Metriqs</title>").replace(/<link rel="canonical"[^>]*>\n/, '<meta name="robots" content="noindex">\n').replace(/<meta (property="og:|name="twitter:)[^>]*>\n/g, "").replace(/<link rel="preload" href="[^"]*data\.json[^>]*>\n/, "").replace(/<main id="page"[\s\S]*?<\/main>/, `<main id="page"><div class="wrap list lost"><header class="ph"><h1>Page not found</h1><p class="stand">That address is not on Metriqs. It may have been renamed.</p></header><p><a class="cta" href="/">Go to the front page</a></p><p><a href="/news/">All stories</a>, <a href="/money/">the money map</a> or <a href="/goal/">the dates given for AGI</a></p></div></main>`).replace(/<script>window[\s\S]*?defer><\/script>/, ""); };
/* a feed for readers and other sites */
const feed = () => { X.setRef(X.pathOf); return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Metriqs</title><link>${SITE}/</link><description>${esc(X.metaOf("home").d)}</description><language>en-gb</language>\n${X.newest.map(n => `<item><title>${esc(n.title)}</title><link>${SITE + X.pathOf("news-" + n.id)}</link><guid>${SITE + X.pathOf("news-" + n.id)}</guid><pubDate>${new Date(n.d + "T09:00:00Z").toUTCString()}</pubDate><description>${esc(n.sum)}</description></item>`).join("\n")}\n</channel></rss>\n`; };
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7.5" fill="#12324A"/><path d="M6.5 25V20H13V14H19.5V9H23" fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="9" r="3.6" fill="#fff"/></svg>\n`;

const out = {}, A = X.allAddrs();
const common = () => { out["assets/data.json"] = data; out["assets/site.css"] = css; out["assets/site.js"] = code; out["icon.svg"] = icon; };
const pi = args.indexOf("--preview"), DEST = pi >= 0 ? p.resolve(args[pi + 1]) : ROOT;
common();
if (pi >= 0) out["index.html"] = pageOf("home", false);
else {
  A.forEach(x => out[(x === "home" ? "" : X.pathOf(x).slice(1)) + "index.html"] = pageOf(x, true)); out["404.html"] = lost(); out["feed.xml"] = feed();
  out["robots.txt"] = `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`;
  out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${A.map(X.pathOf).map(u => `<url><loc>${SITE + u}</loc><lastmod>${meta.asOf}</lastmod></url>`).join("\n")}\n</urlset>\n`;
}
/* the state of the table in one small file. The news run reads it first, so it knows what the site already says */
if (pi < 0) { X.setRef(X.pathOf); const N = js("news"), S0 = js("sources"), full = a => SITE + X.pathOf(a), G = r => r ? { grade: r.g, outlook: r.o } : null;
  out["state.json"] = JSON.stringify({ about: "What metriqs.io says today. Read this before looking for news. Everything here is already on the site.", asOf: meta.asOf, questions: X.TB.views.map(v => ({ id: v.id, question: v.q, answer: X.plain(X.viewH(v)), page: full(v.id === X.TB.front.view ? "home" : "table-" + v.id) })), scores: X.labSeats().map(s => { const r = X.bestOfLab(s.lab); return { lab: s.lab, player: s.id, model: r.m, score: Math.round(r.v * 10) / 10, released: r.d }; }), scoresRead: boards.overall.asOf,
    players: X.SEATS.map(s => ({ id: s.id, company: X.coName(s.id), chief: s.boss, cards: Object.fromEntries(X.TB.layers.map(l => [l.id, s.hand[l.id][0]])), sp: G(s.rating) })), neoclouds: X.TB.desk.map(i => ({ id: i, company: X.coName(i), sp: G(X.TB.neo[i].rating) })), others: js("companies").filter(c => !c.funds && !X.seatBy[c.id] && !X.TB.desk.includes(c.id)).map(c => c.id), next: X.TB.next.map(n => ({ date: n.d, title: n.t })), stories: N.map(n => ({ id: n.id, date: n.d, title: n.title, sources: n.src.map(([k]) => S0[k].url) })) }, null, 1) + "\n"; }
/* the headlines still have to be true, every post has to fit on X, and every link inside the table has to lead somewhere */
{ const B = X.brokenHeads(), P = [...X.TB.views.map(v => [v.id === X.TB.front.view ? "home" : "table-" + v.id, v.id]), ...X.SEATS.flatMap(s => X.TB.views.map(v => [(v.id === "contagion" ? "fold-" : "seat-") + s.id, v.id])), ...js("news").map(n => ["news-" + n.id]), ...X.GUIDES.map(n => ["explained-" + n.id])]; X.setRef(X.pathOf);
  P.forEach(([a, v]) => { const n = X.xText(a, v).length; if (n > 255) B.push(`the post for ${a}${v ? ", " + v : ""} has ${n} characters, and 255 is the most that leaves room for the address`); }); [...X.TB.views.flatMap(v => v.to.map(t => t[0])), ...X.TB.next.map(n => n.to)].forEach(a => { if (X.addrOf(X.parse(a)) !== a) B.push(`no page has the address ${a}`); }); if (B.length) throw new Error("the words and the figures no longer agree\n  " + B.join("\n  ")); }
/* house rules that hold for every word on the site */
for (const f in out) { if (/\u2014/.test(out[f].replace(/\\u2014/g, ""))) throw new Error("long dash in " + f); if (/undefined|\[object |\bNaN\b/.test(f.endsWith(".html") ? out[f] : "")) throw new Error("broken text in " + f); }
/* folders this build owns: anything in them that it did not write is out of date */
const OWN = [...new Set(A.filter(x => x !== "home").map(x => X.pathOf(x).split("/")[1]))], walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(p.join(d, e.name)) : [p.join(d, e.name)]) : [];
const stale = pi >= 0 ? [] : OWN.flatMap(d => walk(p.join(ROOT, d))).map(f => p.relative(ROOT, f)).filter(f => !(f in out));
if (args.includes("--verify")) {
  const bad = Object.keys(out).filter(f => { const q = p.join(ROOT, f); return !fs.existsSync(q) || fs.readFileSync(q, "utf8") !== out[f]; }).concat(stale), miss = A.filter(x => !cardOf(x));
  if (miss.length) console.log("no preview card yet: " + miss.slice(0, 8).join(", ") + (miss.length > 8 ? ` and ${miss.length - 8} more` : "")); if (bad.length) { console.log("OUT OF DATE  run node tools/build.js\n  " + bad.slice(0, 20).join("\n  ")); process.exit(1); } console.log(`UP TO DATE  ${Object.keys(out).length} files`);
} else {
  for (const f in out) { const q = p.join(DEST, f); fs.mkdirSync(p.dirname(q), { recursive: true }); if (!fs.existsSync(q) || fs.readFileSync(q, "utf8") !== out[f]) fs.writeFileSync(q, out[f]); }
  stale.forEach(f => { const q = p.join(ROOT, f); fs.unlinkSync(q); try { fs.rmdirSync(p.dirname(q)); } catch (e) {} });
  console.log(`${Object.keys(out).length} files, ${A.length} addresses, ${stale.length} old files removed, code ${(code.length / 1024).toFixed(0)}KB, figures ${(data.length / 1024).toFixed(0)}KB`);
}
