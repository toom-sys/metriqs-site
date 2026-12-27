/* Metriqs. All figures live in the files under data/. This code only draws them. */
(async () => {
  let DATA; const wait = document.getElementById("wait"), late = setTimeout(() => wait.hidden = false, 900);
  try { const r = await fetch(window.METRIQS_DATA); if (!r.ok) throw new Error("data " + r.status); DATA = await r.json(); }
  catch (e) { clearTimeout(late); wait.hidden = false; wait.textContent = "The figures did not load. Refresh the page to try again."; throw e; }
  /* the drawings measure their words, so the typefaces have to be here first. Never wait more than a second and a half */
  try { await Promise.race([Promise.all(["700 24px Besley", "500 16px 'Schibsted Grotesk'", "700 16px 'Schibsted Grotesk'"].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  clearTimeout(late); wait.remove();
/*CODE*/
})();
