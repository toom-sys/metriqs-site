/* Addresses. Every view has a plain name, such as company-nvidia. On metriqs.io that becomes /company/nvidia/. In a private preview it sits after the #. */
const addrOf = s => s.mode === "company" ? "company-" + s.id : s.mode === "link" ? "link-" + s.n : s.mode === "group" ? "group-" + s.id : s.mode === "level" ? "level-" + s.id : s.mode === "story" ? "story-" + DATA.stories[s.i].id : s.mode === "map" ? "money" : s.mode === "news" ? (s.id ? "news-" + s.id : "news") : s.mode === "help" ? "reading" : s.mode === "frontier" ? (s.lab ? "lab-" + s.lab : s.board && s.board !== DATA.meta.open ? "frontier-" + s.board : "frontier") : s.mode;
/* the reverse. An unknown name opens the home page. */
function parse(x) {
  const j = x.indexOf("-"), a = j < 0 ? x : x.slice(0, j), b = j < 0 ? "" : x.slice(j + 1);
  if (a === "company" && byId[b]) return { mode: "company", id: b }; if (a === "link" && byN[b]) return { mode: "link", n: +b }; if (a === "group" && DATA.groups[b]) return { mode: "group", id: b }; if (a === "level" && DATA.tiers.some(t => t[0] === b)) return { mode: "level", id: b };
  if (a === "story") { const i = DATA.stories.findIndex(s => s.id === b); if (i >= 0) return { mode: "story", i }; } if (a === "lab" && DATA.labs[b]) return { mode: "frontier", lab: b }; if (a === "frontier" && (!b || DATA.boards[b])) return { mode: "frontier", board: b || DATA.meta.open };
  if (a === "news" && b && DATA.news.some(n => n.id === b)) return { mode: "news", id: b };
  if (!b) { if (a === "money") return { mode: "map" }; if (a === "reading") return { mode: "help" }; if (["news", "words", "flows", "stories", "worth", "game", "goal", "sources"].includes(a)) return { mode: a }; } return { mode: "home" };
}
/* every address the site has, the main pages first */
const allAddrs = () => ["home", "news", ...DATA.news.map(n => "news-" + n.id), "flows", "words", "frontier", ...DATA.meta.boards.filter(b => b !== DATA.meta.open).map(b => "frontier-" + b), "money", "game", "goal", "sources", "stories", "worth", "reading", ...DATA.tiers.map(t => "level-" + t[0]), ...Object.keys(DATA.groups).map(g => "group-" + g), ...DATA.nodes.map(n => "company-" + n.id), ...DATA.stories.map(s => "story-" + s.id), ...Object.keys(DATA.labs).map(l => "lab-" + l), ...DATA.links.map(l => "link-" + l.n)];
const pathOf = x => x === "home" ? "/" : "/" + x.replace("-", "/") + "/";
