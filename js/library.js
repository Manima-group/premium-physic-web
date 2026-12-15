/* Simulation library: instant filtering by topic, course and search (no reload, no server) */
(() => {
  const grid = document.getElementById("lib-grid"); if (!grid) return;
  const cards = Array.from(grid.children), count = document.getElementById("lib-count"), empty = document.getElementById("lib-empty"), q = document.getElementById("lib-search");
  const st = { topic: "all", course: "all", text: "" };
  const apply = () => {
    const words = st.text.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    cards.forEach((c) => {
      const ok = (st.topic === "all" || c.dataset.topic === st.topic) && (st.course === "all" || c.dataset.courses.split(" ").includes(st.course)) && words.every((w) => c.dataset.text.includes(w));
      c.hidden = !ok; if (ok) n++;
    });
    count.textContent = n === cards.length ? `Showing all ${n} simulations` : `Showing ${n} of ${cards.length} simulations`;
    empty.hidden = n > 0;
  };
  const group = (attr) => document.querySelectorAll(`.chip[data-${attr}]`).forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(`.chip[data-${attr}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    st[attr] = b.dataset[attr]; apply(); (window.ppTrack || (() => {}))("sim_filter", { [attr]: st[attr] });
  }));
  group("topic"); group("course");
  // Subject tiles: pick the matching topic chip, then bring the results into view
  const tiles = document.querySelectorAll(".tile[data-tile]");
  const syncTiles = () => tiles.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.tile === st.topic)));
  document.querySelectorAll(".chip[data-topic]").forEach((b) => b.addEventListener("click", syncTiles));
  tiles.forEach((t) => t.addEventListener("click", () => {
    const chip = document.querySelector(`.chip[data-topic="${st.topic === t.dataset.tile ? "all" : t.dataset.tile}"]`);
    if (chip) chip.click();
    if (st.topic !== "all") document.getElementById("all-sims").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));
  const fromHash = location.hash.slice(1); if (fromHash) { const c = document.querySelector(`.chip[data-topic="${CSS.escape(fromHash)}"]`); if (c) c.click(); }
  let timer; q.addEventListener("input", () => { st.text = q.value; apply(); clearTimeout(timer); timer = setTimeout(() => st.text && (window.ppTrack || (() => {}))("sim_search", { term: st.text.slice(0, 40) }), 800); });
  document.getElementById("lib-reset").addEventListener("click", () => { q.value = ""; st.text = ""; document.querySelector('.chip[data-topic="all"]').click(); document.querySelector('.chip[data-course="all"]').click(); });
})();
