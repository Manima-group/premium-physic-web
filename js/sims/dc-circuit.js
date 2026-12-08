/* Premium Physics · dc-circuit simulation (self-contained; runs only if its markup is on the page) */
(() => {
  if (!document.getElementById("circ-svg")) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : "—");
  const fillRange = (el) => el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
  // run animation only while a simulation is on screen
  const watchVisible = (el, cb) => {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { rootMargin: "100px" });
    io.observe(el);
  };

  /* =====================================================================
     3 · DC CIRCUIT
     ===================================================================== */
  {
    const svg = $("#circ-svg");
    const ui = { v: $("#c-volt"), r1: $("#c-r1"), r2: $("#c-r2"), sw: $("#c-switch") };
    const st = { mode: "series", phase: 0, visible: false, segs: [], I: 0, I1: 0, I2: 0 };
    const NS = "http://www.w3.org/2000/svg";
    // layouts: wires, component positions and current-carrying segments (conventional current)
    const L = {
      series: {
        wire: "M100 290V60H500V290Z",
        b1: [330, 60, "top"], b2: [500, 175, "right"], amm: [300, 290],
        segs: (s) => [[100, 290, 100, 60, s.I], [100, 60, 500, 60, s.I], [500, 60, 500, 290, s.I], [500, 290, 100, 290, s.I]]
      },
      parallel: {
        wire: "M100 290V60H500V290Z M330 60V290",
        b1: [330, 175, "right"], b2: [500, 175, "right"], amm: [215, 290],
        segs: (s) => [[100, 290, 100, 60, s.I], [100, 60, 330, 60, s.I], [330, 60, 500, 60, s.I2], [330, 60, 330, 290, s.I1], [500, 60, 500, 290, s.I2], [500, 290, 330, 290, s.I2], [330, 290, 100, 290, s.I]]
      }
    };
    const solve = () => {
      const V = +ui.v.value, R1 = +ui.r1.value, R2 = +ui.r2.value, on = ui.sw.checked;
      let I = 0, I1 = 0, I2 = 0, V1 = 0, V2 = 0, Req;
      if (st.mode === "series") { Req = R1 + R2; if (on) { I = V / Req; I1 = I2 = I; V1 = I * R1; V2 = I * R2; } }
      else { Req = (R1 * R2) / (R1 + R2); if (on) { I1 = V / R1; I2 = V / R2; I = I1 + I2; V1 = V2 = V; } }
      return { V, R1, R2, on, I, I1, I2, V1, V2, P1: V1 * I1, P2: V2 * I2, Req };
    };
    const bulb = (x, y, P, label, ohm, pos) => {
      const b = Math.max(0, Math.min(1, P / 12));
      const glass = b > 0.02 ? `rgb(255,${Math.round(255 - 43 * b)},${Math.round(255 - 165 * b)})` : "#FFFFFF";
      const halo = 'style="paint-order:stroke;stroke:#F3F7FF;stroke-width:6px"';
      const tag = pos === "top"
        ? `<text x="${x}" y="${y - 40}" text-anchor="middle" font-size="20" font-weight="600" fill="#10234B" ${halo}>${label} · ${ohm} Ω</text>`
        : `<text x="${x + 32}" y="${y - 4}" font-size="20" font-weight="600" fill="#10234B" ${halo}>${label}</text><text x="${x + 32}" y="${y + 20}" font-size="18" fill="#2154D8" ${halo}>${ohm} Ω</text>`;
      return `<circle cx="${x}" cy="${y}" r="${26 + 26 * b}" fill="#FFD45A" opacity="${(0.55 * b).toFixed(2)}"/>
        <circle cx="${x}" cy="${y}" r="24" fill="${glass}" stroke="#10234B" stroke-width="3"/>
        <path d="M${x - 12} ${y + 8} L${x - 6} ${y - 8} L${x} ${y + 8} L${x + 6} ${y - 8} L${x + 12} ${y + 8}" fill="none" stroke="${b > 0.02 ? "#B88A00" : "#56627D"}" stroke-width="2.2" stroke-linejoin="round"/>
        ${tag}`;
    };
    const render = () => {
      const s = solve(), lay = L[st.mode];
      Object.assign(st, { I: s.I, I1: s.I1, I2: s.I2 });
      st.segs = lay.segs(s);
      const [ax, ay] = lay.amm;
      const swOpen = !s.on;
      svg.innerHTML = `<title>${st.mode === "series" ? "Series" : "Parallel"} circuit, ${s.V} volt battery, switch ${s.on ? "closed" : "open"}, total current ${fmt(s.I, 2)} amps</title>
        <rect width="600" height="360" fill="#F3F7FF"/>
        <path d="${lay.wire}" fill="none" stroke="#10234B" stroke-width="4" stroke-linejoin="round"/>
        <g id="c-dots"></g>
        <rect x="70" y="150" width="60" height="50" fill="#F3F7FF"/>
        <path d="M78 160H122" stroke="#10234B" stroke-width="4"/><path d="M89 178H111" stroke="#10234B" stroke-width="8"/>
        <path d="M100 150V160M100 178V200" stroke="#10234B" stroke-width="4"/>
        <text x="66" y="166" text-anchor="end" font-size="22" font-weight="700" fill="#2154D8">+</text>
        <text x="66" y="200" text-anchor="end" font-size="20" font-weight="600" fill="#10234B">${s.V} V</text>
        <rect x="160" y="40" width="90" height="40" fill="#F3F7FF"/>
        <g id="c-sw" style="cursor:pointer"><rect x="150" y="10" width="110" height="70" fill="transparent"/>
          <circle cx="170" cy="60" r="6" fill="#fff" stroke="#10234B" stroke-width="3"/><circle cx="240" cy="60" r="6" fill="#fff" stroke="#10234B" stroke-width="3"/>
          <path d="M170 60 L${swOpen ? "232 22" : "240 60"}" stroke="${swOpen ? "#2154D8" : "#10234B"}" stroke-width="5" stroke-linecap="round"/></g>
        <text x="205" y="${swOpen ? 104 : 30}" text-anchor="middle" font-size="18" fill="#56627D">${swOpen ? "open" : "switch"}</text>
        ${bulb(lay.b1[0], lay.b1[1], s.P1, "Bulb 1", s.R1, lay.b1[2])}
        ${bulb(lay.b2[0], lay.b2[1], s.P2, "Bulb 2", s.R2, lay.b2[2])}
        <circle cx="${ax}" cy="${ay}" r="20" fill="#fff" stroke="#10234B" stroke-width="3"/>
        <text x="${ax}" y="${ay + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#10234B">A</text>
        <text x="${ax}" y="${ay + 52}" text-anchor="middle" font-size="20" font-weight="600" fill="#2154D8">${fmt(s.I, 2)} A</text>`;
      $("#c-sw").addEventListener("click", () => { ui.sw.checked = !ui.sw.checked; update(); });
      dots();
      return s;
    };
    const dots = () => {
      const g = $("#c-dots"); if (!g) return;
      const gap = 30; let out = "";
      st.segs.forEach(([x1, y1, x2, y2, I]) => {
        if (I <= 0) return;
        const len = Math.hypot(x2 - x1, y2 - y1), off = (st.phase * Math.min(I, 6) * 1) % gap;
        for (let d = off; d < len; d += gap) { const f = d / len; out += `<circle cx="${(x1 + (x2 - x1) * f).toFixed(1)}" cy="${(y1 + (y2 - y1) * f).toFixed(1)}" r="5" fill="#FFD45A" stroke="#10234B" stroke-width="1.5"/>`; }
      });
      g.innerHTML = out;
    };
    const update = () => {
      st.mode = $('input[name="cmode"]:checked').value;
      const s = render();
      $("#c-volt-out").textContent = `${s.V} V`; $("#c-r1-out").textContent = `${s.R1} Ω`; $("#c-r2-out").textContent = `${s.R2} Ω`;
      [ui.v, ui.r1, ui.r2].forEach(fillRange);
      const row = (n, v, i, p) => `<tr><th scope="row">${n}</th><td>${fmt(v, 1)} V</td><td>${fmt(i, 2)} A</td><td>${fmt(p, 1)} W</td></tr>`;
      $("#c-table").innerHTML = row("Bulb 1", s.V1, s.I1, s.P1) + row("Bulb 2", s.V2, s.I2, s.P2) + row("Total", s.on ? s.V : 0, s.I, s.P1 + s.P2) +
        `<tr class="req"><th scope="row">Equivalent R</th><td colspan="3">${fmt(s.Req, 2)} Ω</td></tr>`;
      const bright = s.P1 === s.P2 ? "Both bulbs glow equally." : `Bulb ${s.P1 > s.P2 ? 1 : 2} glows brighter because it uses more power.`;
      $("#c-insight").textContent = !s.on ? "The switch is open, so the circuit is broken and no current flows."
        : s.V === 0 ? "The battery is set to 0 V, so nothing pushes the current."
        : st.mode === "series"
          ? `In series the same ${fmt(s.I, 2)} A flows through both bulbs, and the bigger resistance takes the bigger share of the voltage. ${bright}`
          : `In parallel each bulb gets the full ${s.V} V, so the smaller resistance draws more current. ${bright}`;
    };
    let loop = 0, last = 0;
    const frame = (now) => {
      if (!last) last = now; st.phase += ((now - last) / 1000) * 22; last = now;
      dots(); loop = requestAnimationFrame(frame);
    };
    watchVisible(svg, (v) => { st.visible = v; if (v && !reduced && !loop) { last = 0; loop = requestAnimationFrame(frame); } if (!v && loop) { cancelAnimationFrame(loop); loop = 0; } });
    [ui.v, ui.r1, ui.r2].forEach((el) => el.addEventListener("input", update));
    ui.sw.addEventListener("change", update);
    $$('input[name="cmode"]').forEach((r) => r.addEventListener("change", update));
    update();
  }
})();
