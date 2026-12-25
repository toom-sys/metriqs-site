/* Metriqs. All figures live in the files under data/. This code only draws them. */
(async () => {
  let DATA; const wait = document.getElementById("wait"), late = setTimeout(() => wait.hidden = false, 900);
  try { const r = await fetch(window.METRIQS_DATA); if (!r.ok) throw new Error("data " + r.status); DATA = await r.json(); }
  catch (e) { clearTimeout(late); wait.hidden = false; wait.textContent = "The figures did not load. Refresh the page to try again."; throw e; }
  clearTimeout(late); wait.remove();
/*CODE*/
})();
