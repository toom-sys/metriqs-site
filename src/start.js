/* ---------- start ---------- */
if (CARD) cardView(here()); else {
  const y = PATHS && history.state && history.state.y; layout(); go(parse(here()), true); if (y && view !== "money") setY(y); /* a reload keeps its place */
  if (PATHS) addEventListener("pagehide", () => { try { history.replaceState({ y: view === "money" ? 0 : getY() }, ""); } catch (e) {} });
}
