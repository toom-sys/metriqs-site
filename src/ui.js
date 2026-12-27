/* ---------- the menu: panels that open when you point, and one sheet on a phone ---------- */
const menuEl = $("#menu"), burger = $("#burger"), hov = matchMedia("(hover:hover) and (min-width:900px)"); let openLi = null, tIn = 0, tOut = 0;
const pvDraw = li => li.querySelectorAll("[data-pv]").forEach(f => drawFig(f, true));
function setMenu(li) {
  if (openLi === li) return; if (openLi) { openLi.classList.remove("open"); openLi.querySelector(".dd").setAttribute("aria-expanded", "false"); } openLi = li;
  if (li) { li.classList.add("open"); li.querySelector(".dd").setAttribute("aria-expanded", "true"); pvDraw(li); } document.documentElement.classList.toggle("drops", !!li);
}
function setSheetMenu(on) { document.documentElement.classList.toggle("nav", on); burger.setAttribute("aria-expanded", on); burger.firstChild.textContent = on ? "Close" : "Menu"; page.inert = on; if (on) menuEl.querySelectorAll("li[data-menu]").forEach(pvDraw); }
function closeMenus() { clearTimeout(tIn); clearTimeout(tOut); setMenu(null); if (document.documentElement.classList.contains("nav")) setSheetMenu(false); hideTip(); }
menuEl.querySelectorAll("li[data-menu]").forEach(li => {
  const b = li.querySelector(".dd");
  li.addEventListener("pointerenter", e => { if (!hov.matches || e.pointerType !== "mouse") return; clearTimeout(tOut); clearTimeout(tIn); tIn = setTimeout(() => setMenu(li), openLi ? 0 : 90); });
  li.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; clearTimeout(tIn); clearTimeout(tOut); tOut = setTimeout(() => setMenu(null), 200); });
  b.addEventListener("click", () => setMenu(openLi === li ? null : li));
  li.addEventListener("focusout", e => { if (openLi === li && e.relatedTarget && !li.contains(e.relatedTarget)) setMenu(null); });
});
burger.addEventListener("click", () => setSheetMenu(!document.documentElement.classList.contains("nav")));
document.addEventListener("pointerdown", e => { if (openLi && !openLi.contains(e.target)) setMenu(null); });

/* ---------- a word with a dotted line: its meaning fades in beside it and dissolves when you move away ---------- */
const tipE = h("div", { id: "tip", role: "tooltip" }); document.body.append(tipE); let tipFor = null, tShow = 0, tHide = 0, tipAt = 0;
function showTip(a, px) {
  clearTimeout(tHide); clearTimeout(tShow); const k = a.dataset.term, q = DATA.glossary[k]; if (!q || tipFor === a) return; if (tipFor) tipFor.removeAttribute("aria-describedby"); tipFor = a; tipAt = performance.now(); a.setAttribute("aria-describedby", "tip");
  tipE.innerHTML = `<i>${termPic(q.fig)}</i><b>${esc(q.t)}</b><p>${esc(q.x)}</p>${q.to ? arw(q.to, "See it at work") : ""}`;
  const R = [...a.getClientRects()], r = R.find(z => px != null && px >= z.left - 2 && px <= z.right + 2) || R[0], w = tipE.offsetWidth, hh = tipE.offsetHeight, m = 12, below = innerHeight - r.bottom - 10 >= hh + 4, above = r.top - 10 - headH() >= hh + 4, up = !below && (above || r.top - headH() > innerHeight - r.bottom), x = Math.max(m, Math.min(innerWidth - w - m, r.left + r.width / 2 - w / 2));
  tipE.style.left = f1(x + scrollX) + "px"; tipE.style.top = f1((up ? r.top - hh - 10 : r.bottom + 10) + scrollY) + "px"; tipE.style.setProperty("--tx", f1(r.left + r.width / 2 - x) + "px"); tipE.classList.toggle("below", !up); tipE.classList.add("on");
}
function hideTip() { clearTimeout(tShow); clearTimeout(tHide); if (!tipFor) return; tipFor.removeAttribute("aria-describedby"); tipFor = null; tipE.classList.remove("on"); }
/* on the map and the chart pages, the first use of a hard word gets its dotted line */
const TRIG = [["neocloud", /\bneoclouds?\b/i], ["guarantee", /\bguarante(?:es|ed|e)\b/i], ["compute", /\bcompute\b/], ["asi", /\b(?:superintelligence|super intelligence|ASI)\b/i], ["agi", /\bAGI\b/], ["prospectus", /\bprospectus\b/i], ["frontier", /\bfrontier\b/i], ["gigawatt", /\bgigawatts?\b|\b\d[\d.,]*GW\b/], ["orderbook", /\border book\b/i], ["tenq", /\b10-Q\b/], ["marketvalue", /\bmarket value\b/i], ["training", /\btraining run\b/], ["openmodel", /\bopen model\b/], ["prisoners", /\bprisoner's dilemma\b/i], ["epoch", /\bEpoch's index\b/], ["safetycase", /\bsafety case\b/], ["datacentre", /\bdata centres?\b/i]];
function addTerms(root) {
  const done = new Set([...root.querySelectorAll(".term")].map(a => a.dataset.term)), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("a,button,h1,h2,h3,summary,label,dt,svg,footer,.src,.note,.tag") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), all = []; while (walk.nextNode()) all.push(walk.currentNode);
  all.forEach(n => { for (let t = n; t;) { let hit = null; TRIG.forEach(([k, r]) => { const m = !done.has(k) && r.exec(t.data); if (m && (!hit || m.index < hit[1].index)) hit = [k, m]; }); if (!hit) break; const w = t.splitText(hit[1].index); t = w.splitText(hit[1][0].length); done.add(hit[0]); w.replaceWith(h("a", { cls: "term", "data-term": hit[0], href: HREF("words") }, w.data)); } });
}
document.addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const a = e.target.closest(".term"); if (a) { clearTimeout(tHide); clearTimeout(tShow); if (a !== tipFor) tShow = setTimeout(() => showTip(a, e.clientX), 110); } else if (e.target.closest("#tip")) clearTimeout(tHide); else { clearTimeout(tShow); if (tipFor) { clearTimeout(tHide); tHide = setTimeout(hideTip, 170); } } });
document.addEventListener("click", e => { const a = e.target.closest(".term"); if (a) { e.preventDefault(); if (tipFor === a && performance.now() - tipAt > 350) hideTip(); else showTip(a, e.clientX); return; } if (tipFor && !e.target.closest("#tip")) hideTip(); });
document.addEventListener("focusin", e => { const a = e.target.closest(".term"); if (a) showTip(a); else if (tipFor && !e.target.closest("#tip")) hideTip(); });
addEventListener("scroll", () => { if (tipFor && !hov.matches && performance.now() - tipAt > 400) hideTip(); }, { passive: true });
addEventListener("keydown", e => { if (e.key !== "Escape") return; if (tipFor) { e.stopImmediatePropagation(); return hideTip(); } if (openLi) { const b = openLi.querySelector(".dd"); e.stopImmediatePropagation(); setMenu(null); return b.focus(); } if (document.documentElement.classList.contains("nav")) { e.stopImmediatePropagation(); setSheetMenu(false); burger.focus(); } }, true);

/* ---------- share: the phone's own share sheet, or a copied address ---------- */
async function shareNow(b, say) { const url = PATHS ? location.origin + pathOf(atAddr) : "https://metriqs.io" + pathOf(atAddr); try { if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); b.textContent = "Address copied"; setTimeout(() => b.textContent = say, 1800); } } catch (err) {} }
document.addEventListener("click", e => { const b = e.target.closest("[data-share]"); if (b) shareNow(b, "Share this story"); });
