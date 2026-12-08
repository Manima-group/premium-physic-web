/* Gravitational force: Newton's law of universal gravitation between two masses */
PP.sim("gravity-force", (ui) => {
  const { COLORS: C, fmt, fmtSI } = PP;
  const S = ui.stage({ label: "Two masses pulling on each other" });
  const G = 6.674e-11;
  const st = { m1: 50, m2: 200, r: 4, drag: null }; // masses in kg, r in m
  const F = () => (G * st.m1 * st.m2) / st.r ** 2;
  const view = () => { const pad = 60, sc = (S.W - 2 * pad) / 10; return { pad, sc, cy: S.H * 0.58, x1: S.W / 2 - (st.r * sc) / 2, x2: S.W / 2 + (st.r * sc) / 2 }; };
  const rad = (m) => 10 + 9 * Math.cbrt(m / 10);
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, v = view(), f = F();
    S.clear(); S.grid(40);
    // ruler
    ctx.fillStyle = "#fff"; ctx.fillRect(v.pad, S.H - 46, 10 * v.sc, 26); ctx.strokeStyle = C.line2; ctx.strokeRect(v.pad + 0.5, S.H - 45.5, 10 * v.sc, 26);
    for (let i = 0; i <= 10; i++) { const x = v.pad + i * v.sc; ctx.fillStyle = C.muted; ctx.fillRect(x, S.H - 46, 1, 10); S.label(`${i}`, x, S.H - 28, { align: "center", px: 11, color: C.muted, halo: null }); }
    S.label("metres", v.pad + 10 * v.sc, S.H - 10, { align: "right", px: 11, color: C.muted, halo: null });
    // distance marker
    ctx.strokeStyle = C.navy; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(v.x1, v.cy); ctx.lineTo(v.x2, v.cy); ctx.stroke(); ctx.setLineDash([]);
    S.label(`r = ${fmt(st.r, 1)} m`, S.W / 2, v.cy + 14, { align: "center", px: 12, color: C.navy });
    // force arrows (log-scaled so tiny and huge forces both show)
    const len = PP.clamp(40 + 26 * Math.log10(f / 1e-9 + 1), 24, S.W / 2 - 30);
    S.arrow(v.x1, v.cy - 70, v.x1 + len, v.cy - 70, C.blue, 4, 13);
    S.arrow(v.x2, v.cy - 70, v.x2 - len, v.cy - 70, C.blue, 4, 13);
    S.label(`F on 1 by 2 = ${fmtSI(f, "N")}`, PP.clamp(v.x1 + 4, 70, S.W - 120), v.cy - 92, { align: "left", px: 12, color: C.blue });
    [[v.x1, st.m1, C.yellow, "m₁"], [v.x2, st.m2, C.navy, "m₂"]].forEach(([x, m, col, n]) => {
      const r = rad(m);
      ctx.fillStyle = "rgba(16,35,75,.12)"; ctx.beginPath(); ctx.ellipse(x, v.cy + r + 30, r * 0.9, 5, 0, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(x - r / 3, v.cy - r / 3, r / 6, x, v.cy, r); g.addColorStop(0, col === C.navy ? "#3A5BA8" : "#FFE9A6"); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, v.cy, r, 0, 7); ctx.fill(); ctx.stroke();
      S.label(`${n} = ${fmt(m, 0)} kg`, x, v.cy + r + 16, { align: "center", px: 12, weight: 600 });
    });
    ro.set("F", fmtSI(f, "N")); ro.set("g", `${fmt(st.m1 * st.m2, 0)} kg²`);
    ui.note.textContent = `F = G m₁m₂ / r². The two forces are always equal and opposite (Newton's third law). Double the distance and the force drops to a quarter. Even ${fmt(st.m1, 0)} kg and ${fmt(st.m2, 0)} kg attract with only ${fmtSI(f, "N")}, which is why gravity is noticeable only when one mass is huge, like the Earth.`;
  };
  const ro = PP.readouts([["F", "Force on each mass"], ["g", "m₁ × m₂"]]);
  const r = PP.slider({ label: "Distance r", min: 1, max: 9, step: 0.1, value: st.r, format: (v) => `${v.toFixed(1)} m`, onInput: (v) => { st.r = v; draw(); } });
  ui.bar.append(ro.el);
  ui.panel.append(PP.slider({ label: "Mass m₁", min: 1, max: 1000, step: 1, value: st.m1, unit: "kg", onInput: (v) => { st.m1 = v; draw(); } }).el,
    PP.slider({ label: "Mass m₂", min: 1, max: 1000, step: 1, value: st.m2, unit: "kg", onInput: (v) => { st.m2 = v; draw(); } }).el, r.el);
  S.pointer({
    down: (x, y) => { const v = view(); if (Math.abs(y - v.cy) > 60) return false; st.drag = Math.abs(x - v.x1) < Math.abs(x - v.x2) ? 1 : 2; },
    move: (x) => { const v = view(), c = S.W / 2; st.r = PP.clamp(Math.round((Math.abs(x - c) * 2 / v.sc) * 10) / 10, 1, 9); r.set(st.r); draw(); },
    up: () => { st.drag = null; }
  });
  S.draw = draw;
});
