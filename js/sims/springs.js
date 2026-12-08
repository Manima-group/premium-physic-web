/* Masses and springs: vertical spring–mass oscillator, Hooke's law and energy bars */
PP.sim("springs", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "Mass hanging on a spring" });
  const G = 9.8, REST = 0.3; // natural length of spring in metres
  const st = { k: 25, m: 0.5, b: 0.15, y: 0, v: 0, dragging: false }; // y = extension (m), downward +
  const eq = () => (st.m * G) / st.k;
  const step = (dt) => { if (st.dragging) return; const a = G - (st.k / st.m) * st.y - (st.b / st.m) * st.v; st.v += a * dt; st.y += st.v * dt; };
  const scale = () => (S.H - 60) / 1.2; // px per metre (1.2 m visible)
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, sc = scale(), x0 = Math.min(S.W * 0.36, S.W / 2 - 40), top = 26;
    S.clear(); S.grid(40);
    ctx.fillStyle = C.navy; ctx.fillRect(x0 - 60, top - 12, 120, 10);
    // ruler
    const rx = x0 + 70; ctx.fillStyle = "#fff"; ctx.fillRect(rx, top, 34, 1.1 * sc); ctx.strokeStyle = C.line2; ctx.strokeRect(rx + 0.5, top + 0.5, 34, 1.1 * sc);
    for (let i = 0; i <= 110; i += 5) { const yy = top + (i / 100) * sc; ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(rx, yy); ctx.lineTo(rx + (i % 10 ? 7 : 14), yy); ctx.stroke(); if (i % 20 === 0) S.label(`${i}`, rx + 30, yy, { align: "right", px: 11, color: C.muted, halo: null }); }
    S.label("cm", rx + 17, top + 1.1 * sc + 12, { align: "center", px: 11, color: C.muted, halo: null });
    // equilibrium line
    const eqY = top + (REST + eq()) * sc;
    ctx.strokeStyle = C.blue; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(x0 - 80, eqY); ctx.lineTo(rx, eqY); ctx.stroke(); ctx.setLineDash([]);
    S.label("equilibrium", x0 - 84, eqY - 10, { align: "left", px: 12, color: C.blue });
    // spring zigzag
    const end = top + (REST + st.y) * sc, coils = 14, w = 16;
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, top);
    ctx.lineTo(x0, top + 10);
    for (let i = 0; i <= coils; i++) { const yy = top + 10 + ((end - top - 20) * i) / coils; ctx.lineTo(x0 + (i % 2 ? w : -w) * (i === 0 || i === coils ? 0 : 1), yy); }
    ctx.lineTo(x0, end); ctx.stroke();
    // mass block (size grows with mass)
    const side = 30 + 26 * Math.sqrt(st.m);
    ctx.fillStyle = C.navy; ctx.fillRect(x0 - side / 2, end, side, side * 0.8);
    S.label(`${fmt(st.m, 2)} kg`, x0, end + side * 0.4, { align: "center", color: "#fff", px: 12, weight: 600, halo: null });
    // forces
    const fs = 6; // px per newton
    S.arrow(x0 + side / 2 + 16, end + side * 0.4, x0 + side / 2 + 16, end + side * 0.4 + st.m * G * fs, C.amber, 3);
    S.arrow(x0 - side / 2 - 16, end + side * 0.4, x0 - side / 2 - 16, end + side * 0.4 - st.k * st.y * fs, C.blue, 3);
    S.label("mg", x0 + side / 2 + 26, end + side * 0.4 + st.m * G * fs / 2, { px: 12, color: C.amber });
    S.label("kx", x0 - side / 2 - 26, end + side * 0.4 - st.k * st.y * fs / 2, { px: 12, align: "right", color: C.blue });
    // energy bars (relative to equilibrium)
    const d = st.y - eq(), KE = 0.5 * st.m * st.v ** 2, PE = 0.5 * st.k * d ** 2, max = Math.max(0.6, KE + PE) * 1.15;
    const bx = Math.max(rx + 60, S.W - 190), bw = 34, bh = S.H - 90, by = S.H - 40;
    [[KE, "Kinetic", C.blue], [PE, "Elastic", C.yellow], [KE + PE, "Total", C.navy]].forEach(([e, n, col], i) => {
      const h = (e / max) * bh, x = bx + i * (bw + 16);
      ctx.fillStyle = "#fff"; ctx.fillRect(x, by - bh, bw, bh); ctx.strokeStyle = C.line2; ctx.strokeRect(x + 0.5, by - bh + 0.5, bw, bh);
      ctx.fillStyle = col; ctx.fillRect(x, by - h, bw, h);
      S.label(n, x + bw / 2, by + 14, { align: "center", px: 11, color: C.muted });
    });
    S.label("Energy (oscillation)", bx, by - bh - 14, { px: 12, color: C.navy, weight: 600 });
    if (!L.playing && !st.dragging) S.label("Drag the mass, then let go", 14, S.H - 16, { color: C.muted });
    ro.set("x", `${fmt(eq() * 100, 1)} cm`); ro.set("T", `${fmt(2 * Math.PI * Math.sqrt(st.m / st.k), 2)} s`); ro.set("F", `${fmt(-st.k * st.y, 1)} N`);
  };
  const reset = () => { st.y = eq() + 0.12; st.v = 0; draw(); explain(); };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 240 });
  const ro = PP.readouts([["x", "Stretch at rest"], ["T", "Period"], ["F", "Spring force"]]);
  ui.bar.append(PP.playButton(L), PP.button("Restart", reset), ro.el);
  const k = PP.slider({ label: "Spring constant k", min: 5, max: 100, step: 1, value: st.k, unit: "N/m", onInput: (v) => { st.k = v; explain(); } });
  const m = PP.slider({ label: "Mass", min: 0.1, max: 2, step: 0.05, value: st.m, format: (v) => `${v.toFixed(2)} kg`, onInput: (v) => { st.m = v; explain(); } });
  const b = PP.slider({ label: "Damping", min: 0, max: 2, step: 0.05, value: st.b, format: (v) => (v === 0 ? "None" : v < 0.5 ? "Low" : v < 1.2 ? "Medium" : "High"), onInput: (v) => { st.b = v; } });
  ui.panel.append(k.el, m.el, b.el);
  const explain = () => { ui.note.textContent = `Hooke's law: F = −kx. At rest the spring stretches mg/k = ${fmt(eq() * 100, 1)} cm. It then oscillates with period T = 2π√(m/k), so a heavier mass or a softer spring swings more slowly.`; };
  S.pointer({
    down: (x, y) => { const sc = scale(), end = 26 + (REST + st.y) * sc; if (y < end - 20 || y > end + 90) return false; st.dragging = true; L.pause(); },
    move: (x, y) => { st.y = PP.clamp((y - 26) / scale() - REST - 0.04, -0.25, 0.75); st.v = 0; draw(); },
    up: () => { st.dragging = false; L.play(); }, touchAction: "none"
  });
  S.draw = draw; reset();
});
