/* Premium Physics · projectile-motion simulation (self-contained; runs only if its markup is on the page) */
(() => {
  if (!document.getElementById("proj-svg")) return;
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
     1 · PROJECTILE MOTION
     ===================================================================== */
  {
    const G = 9.8, X_MAX = 95, Y_MAX = 48;
    const K_AIR = 0.5 * 1.2 * 0.47 * Math.PI * 0.1 * 0.1; // ½ρCdA for a 20 cm ball
    const svg = $("#proj-svg"), angleIn = $("#angle"), speedIn = $("#speed"), dragIn = $("#drag"), massIn = $("#mass");
    const state = { ang: 40, v: 25, drag: false, m: 1, t: 1, sim: null, ideal: null };

    const simulate = (ang, v, drag, m) => {
      const r = (ang * Math.PI) / 180;
      if (!drag) {
        const T = (2 * v * Math.sin(r)) / G, pts = [];
        for (let i = 0; i <= 80; i++) { const t = (T * i) / 80; pts.push([v * Math.cos(r) * t, Math.max(0, v * Math.sin(r) * t - 0.5 * G * t * t)]); }
        return { pts, R: (v * v * Math.sin(2 * r)) / G, H: (v * Math.sin(r)) ** 2 / (2 * G), T };
      }
      const dt = 0.002; let x = 0, y = 0, vx = v * Math.cos(r), vy = v * Math.sin(r), t = 0, H = 0;
      const raw = [[0, 0]];
      while (t < 30) {
        const sp = Math.hypot(vx, vy), k = K_AIR / m;
        const ax = -k * sp * vx, ay = -G - k * sp * vy;
        const nx = x + vx * dt, ny = y + vy * dt;
        vx += ax * dt; vy += ay * dt; t += dt;
        if (ny < 0) { const f = y / (y - ny); x += (nx - x) * f; t -= dt * (1 - f); raw.push([x, 0]); break; }
        x = nx; y = ny; H = Math.max(H, y); raw.push([x, y]);
      }
      const pts = []; for (let i = 0; i <= 80; i++) pts.push(raw[Math.round((i / 80) * (raw.length - 1))]);
      return { pts, R: x, H, T: t };
    };

    let raf = 0;
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight;
      if (!W || !H) return;
      const narrow = W < 520;
      const m = { l: narrow ? 38 : 50, r: 18, t: 22, b: narrow ? 42 : 46 };
      const pw = W - m.l - m.r, ph = H - m.t - m.b;
      const sx = (x) => m.l + (x / X_MAX) * pw, sy = (y) => m.t + ph - (y / Y_MAX) * ph;
      const k = state.sim, path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join("");
      const xs = []; for (let x = 0; x <= 90; x += narrow ? 20 : 10) xs.push(x);
      const ys = []; for (let y = 0; y <= 40; y += 10) ys.push(y);
      const idx = Math.min(k.pts.length - 1, Math.round(state.t * (k.pts.length - 1))), [bx, by] = k.pts[idx];
      let apI = 0; k.pts.forEach((p, i) => { if (p[1] > k.pts[apI][1]) apI = i; });
      const apX = sx(k.pts[apI][0]), apY = sy(k.H), lx = sx(k.R);
      const rAnchor = lx > W - 90 ? "end" : lx < m.l + 50 ? "start" : "middle";
      const hLeft = apX > W - 120;
      // comparison ghost: 45° without drag, or the same launch without drag when drag is on
      const ghost = state.drag ? state.ideal : (state.ang !== 45 ? simulate(45, state.v, false, 1) : null);
      const ghostLabel = state.drag ? "no air" : "45°";
      const gAp = ghost ? ghost.pts.reduce((a, p) => (p[1] > a[1] ? p : a), [0, 0]) : null;
      const halo = 'style="paint-order:stroke;stroke:#F3F7FF;stroke-width:4px"';
      svg.innerHTML = `<title>Ball launched at ${state.ang} degrees and ${state.v} metres per second lands ${fmt(k.R)} metres away${state.drag ? " with air resistance" : ""}</title>
        <g stroke="#DCE4F5">${xs.map((x) => `<path d="M${sx(x)} ${m.t}V${m.t + ph}"/>`).join("")}${ys.map((y) => `<path d="M${m.l} ${sy(y)}H${m.l + pw}"/>`).join("")}</g>
        <g font-size="12" fill="#56627D">${xs.map((x) => `<text x="${sx(x)}" y="${m.t + ph + 18}" text-anchor="middle">${x}</text>`).join("")}${ys.slice(1).map((y) => `<text x="${m.l - 8}" y="${sy(y) + 4}" text-anchor="end">${y}</text>`).join("")}</g>
        <text x="${m.l + pw}" y="${H - 6}" text-anchor="end" font-size="12" fill="#56627D">Distance (m)</text>
        <text x="${m.l - (narrow ? 26 : 36)}" y="${m.t + 4}" font-size="12" fill="#56627D">m</text>
        <path d="M${m.l} ${sy(0)}H${m.l + pw}" stroke="#10234B" stroke-width="1.5"/>
        ${ghost ? `<path d="${path(ghost.pts)}" fill="none" stroke="#2154D8" stroke-width="1.3" stroke-dasharray="3 5" opacity=".55"/><text x="${sx(gAp[0])}" y="${sy(gAp[1]) - 8}" text-anchor="middle" font-size="12" fill="#2154D8" ${halo}>${ghostLabel}</text>` : ""}
        <path d="${path(k.pts)}" fill="none" stroke="#2154D8" stroke-width="3" stroke-linecap="round"/>
        <path d="M${apX} ${apY}V${sy(0)}" stroke="#10234B" stroke-dasharray="2 4" opacity=".6"/>
        <text x="${hLeft ? apX - 8 : apX + 8}" y="${(apY + sy(0)) / 2 + 4}" text-anchor="${hLeft ? "end" : "start"}" font-size="12.5" fill="#10234B" ${halo}>H ${fmt(k.H)} m</text>
        <g transform="translate(${sx(0)} ${sy(0)}) rotate(${-state.ang})"><rect x="-4" y="-6" width="34" height="12" rx="3" fill="#10234B"/></g>
        <circle cx="${sx(0)}" cy="${sy(0)}" r="9" fill="#10234B"/>
        <path d="M${lx} ${sy(0) - 7}V${sy(0) + 7}" stroke="#10234B" stroke-width="2"/>
        <text x="${lx}" y="${sy(0) - 16}" text-anchor="${rAnchor}" font-size="13" font-weight="600" fill="#10234B" ${halo}>R ${fmt(k.R)} m</text>
        <circle cx="${sx(bx)}" cy="${sy(by)}" r="8" fill="#FFD45A" stroke="#10234B" stroke-width="2"/>`;
    };

    const update = (animate) => {
      state.ang = +angleIn.value; state.v = +speedIn.value; state.drag = dragIn.checked; state.m = +massIn.value;
      massIn.disabled = !state.drag; $("#mass-ctrl").classList.toggle("is-off", !state.drag);
      state.sim = simulate(state.ang, state.v, state.drag, state.m);
      state.ideal = simulate(state.ang, state.v, false, 1);
      const k = state.sim, best = simulate(45, state.v, false, 1);
      $("#angle-out").textContent = `${state.ang}°`;
      $("#speed-out").textContent = `${state.v} m/s`;
      $("#mass-out").textContent = `${fmt(state.m)} kg`;
      $("#r-range").textContent = `${fmt(k.R)} m`;
      $("#r-height").textContent = `${fmt(k.H)} m`;
      $("#r-time").textContent = `${fmt(k.T, 2)} s`;
      if (state.drag) {
        const loss = 100 * (1 - k.R / state.ideal.R);
        $("#r-insight").textContent = `Air resistance cuts the range from ${fmt(state.ideal.R)} m to ${fmt(k.R)} m (${fmt(loss, 0)}% shorter). Make the ball heavier and the drag matters less.`;
        $("#r-formula").textContent = "F drag = ½ ρ C A v²  (solved step by step)";
      } else {
        $("#r-insight").textContent = state.ang === 45
          ? `45° gives the longest range at any speed when air resistance is ignored: ${fmt(best.R)} m at ${state.v} m/s.`
          : `A launch at ${90 - state.ang}° lands at the same spot. The longest range at this speed is ${fmt(best.R)} m, at 45°.`;
        $("#r-formula").textContent = "R = v² sin 2θ / g";
      }
      [angleIn, speedIn, massIn].forEach(fillRange);
      $$(".presets button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.angle === state.ang)));
      cancelAnimationFrame(raf);
      if (!animate || reduced) { state.t = 1; draw(); return; }
      const start = performance.now(), dur = Math.min(1600, 500 + k.T * 140);
      const step = (now) => { state.t = Math.max(0, Math.min(1, (now - start) / dur)); draw(); if (state.t < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    let idle;
    const onInput = () => { update(false); clearTimeout(idle); idle = setTimeout(() => update(true), 260); };
    [angleIn, speedIn, massIn].forEach((el) => el.addEventListener("input", onInput));
    dragIn.addEventListener("change", () => update(true));
    $$(".presets button").forEach((b) => b.addEventListener("click", () => { angleIn.value = b.dataset.angle; update(true); }));
    const projRO = new ResizeObserver(() => draw());
    projRO.observe(svg);
    update(false);
  }

})();
