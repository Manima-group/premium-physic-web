/* Kepler's laws: a planet orbiting the Sun, with equal-area sweeps and T² ∝ a³ */
PP.sim("kepler-orbits", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "A planet orbiting the Sun" });
  const GM = 4 * Math.PI ** 2; // AU³ / yr²
  const st = { r0: 1, f: 0.8, x: 0, y: 0, vx: 0, vy: 0, trail: [], areas: true, sectors: [], secStart: 0, period: NaN, lastY: 0, tCross: [], escaped: false };
  const reset = () => {
    Object.assign(st, { x: st.r0, y: 0, vx: 0, vy: st.f * Math.sqrt(GM / st.r0), trail: [], sectors: [], secStart: 0, period: NaN, lastY: 0, tCross: [], escaped: false, t: 0 }); orbitInfo(); draw();
  };
  const orbitInfo = () => {
    const v2 = (st.f ** 2) * GM / st.r0, E = v2 / 2 - GM / st.r0;
    st.escaped = E >= 0;
    st.a = st.escaped ? Infinity : -GM / (2 * E);
    const h = st.r0 * Math.sqrt(v2); st.e = Math.sqrt(Math.max(0, 1 + (2 * E * h * h) / (GM * GM)));
    st.T = st.escaped ? Infinity : Math.sqrt(st.a ** 3);
    st.sweep = st.escaped ? 0.1 : st.T / 12;
  };
  const SUB = 8;
  const step = (dtReal) => {
    const dt = dtReal * 0.2, h = dt / SUB; // 1 simulated year ≈ 5 s on screen
    for (let i = 0; i < SUB; i++) { // velocity Verlet
      let r3 = Math.hypot(st.x, st.y) ** 3; st.vx -= (GM * st.x / r3) * h / 2; st.vy -= (GM * st.y / r3) * h / 2;
      st.x += st.vx * h; st.y += st.vy * h;
      r3 = Math.hypot(st.x, st.y) ** 3; st.vx -= (GM * st.x / r3) * h / 2; st.vy -= (GM * st.y / r3) * h / 2;
    }
    st.t += dt; const t = st.t;
    if (st.lastY < 0 && st.y >= 0) { st.tCross.push(t); if (st.tCross.length >= 2) st.period = st.tCross.at(-1) - st.tCross.at(-2); if (st.tCross.length > 3) st.tCross.shift(); }
    st.lastY = st.y;
    st.trail.push([st.x, st.y]); if (st.trail.length > 6000) st.trail.shift();
    // equal-time sectors
    const cur = st.sectors.at(-1);
    if (!cur || t - st.secStart >= st.sweep) { st.sectors.push({ pts: [[st.x, st.y]], i: st.sectors.length }); st.secStart = t; if (st.sectors.length > 12) st.sectors.shift(); }
    else cur.pts.push([st.x, st.y]);
    if (Math.hypot(st.x, st.y) > 12) { L.pause(); }
  };
  const view = () => { const span = st.escaped ? 6 : Math.max(1.6, st.a * (1 + st.e) * 1.15); const sc = Math.min(S.W, S.H) / (2 * span) * 0.92; const cx = S.W / 2 + (st.escaped ? 0 : st.a * st.e * sc), cy = S.H / 2; return { sc, X: (x) => cx + x * sc, Y: (y) => cy - y * sc, cx, cy }; };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, v = view();
    S.clear(C.navy);
    // stars
    let s = 11; ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < 70; i++) { s = (s * 16807) % 2147483647; const x = (s % 997) / 997 * S.W; s = (s * 16807) % 2147483647; const y = (s % 991) / 991 * S.H; ctx.fillRect(x, y, 1.4, 1.4); }
    if (st.areas && !st.escaped) st.sectors.forEach((sec, i) => {
      if (sec.pts.length < 2) return;
      ctx.fillStyle = sec.i % 2 ? "rgba(255,212,90,.30)" : "rgba(207,219,255,.28)";
      ctx.beginPath(); ctx.moveTo(v.X(0), v.Y(0)); sec.pts.forEach(([x, y]) => ctx.lineTo(v.X(x), v.Y(y))); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = "rgba(207,219,255,.75)"; ctx.lineWidth = 1.5; ctx.beginPath();
    st.trail.forEach(([x, y], i) => (i ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y)))); ctx.stroke();
    const sun = ctx.createRadialGradient(v.X(0), v.Y(0), 2, v.X(0), v.Y(0), 26); sun.addColorStop(0, "#FFF6D6"); sun.addColorStop(0.5, C.yellow); sun.addColorStop(1, "rgba(255,212,90,0)");
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(v.X(0), v.Y(0), 26, 0, 7); ctx.fill();
    const px = v.X(st.x), py = v.Y(st.y);
    S.arrow(px, py, px + st.vx * 6, py - st.vy * 6, C.yellow, 2.5, 9);
    ctx.fillStyle = "#6E9BFF"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill(); ctx.stroke();
    S.label("Sun", v.X(0), v.Y(0) + 34, { align: "center", color: "#fff", px: 12, halo: null });
    // 1 AU scale bar
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, S.H - 18); ctx.lineTo(16 + v.sc, S.H - 18); ctx.stroke();
    S.label("1 AU", 16 + v.sc / 2, S.H - 32, { align: "center", color: "#fff", px: 11, halo: null });
    const r = Math.hypot(st.x, st.y), sp = Math.hypot(st.vx, st.vy);
    ro.set("r", `${fmt(r, 2)} AU`); ro.set("v", `${fmt(sp * 4.74, 1)} km/s`);
    ro.set("T", st.escaped ? "escapes" : `${fmt(st.T, 2)} yr`);
    ro.set("e", st.escaped ? "≥ 1" : fmt(st.e, 2));
  };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 240, maxSteps: 20 });
  const ro = PP.readouts([["r", "Distance"], ["v", "Speed"], ["T", "Period"], ["e", "Eccentricity"]]);
  ui.bar.append(PP.playButton(L), PP.button("Restart", () => reset()), ro.el);
  const explain = () => {
    orbitInfo();
    ui.note.textContent = st.escaped ? "The planet is moving faster than escape speed (√2 × circular speed), so it leaves the Sun for good." :
      `Kepler's 2nd law: each coloured slice is swept in the same time (${fmt(st.sweep * 12, 2)} yr ÷ 12), so they have equal areas and the planet moves fastest near the Sun. 3rd law: a = ${fmt(st.a, 2)} AU gives T = a^1.5 = ${fmt(st.T, 2)} years.`;
  };
  ui.panel.append(
    PP.slider({ label: "Starting distance", min: 0.4, max: 2.5, step: 0.05, value: st.r0, format: (v) => `${v.toFixed(2)} AU`, onInput: (v) => { st.r0 = v; reset(); explain(); } }).el,
    PP.slider({ label: "Starting speed", min: 0.5, max: 1.45, step: 0.01, value: st.f, format: (v) => `${Math.round(v * 100)}% of circular`, onInput: (v) => { st.f = v; reset(); explain(); } }).el,
    PP.toggle({ label: "Show equal-area slices", checked: true, onChange: (c) => { st.areas = c; draw(); } }).el);
  S.draw = draw; reset(); explain();
});
