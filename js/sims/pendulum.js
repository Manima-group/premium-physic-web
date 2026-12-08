/* Pendulum lab: large-angle pendulum solved with RK4, with damping and selectable gravity */
PP.sim("pendulum", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "Swinging pendulum" });
  const st = { th: 0.6, w: 0, L: 1.2, g: 9.8, b: 0.05, amp: 35, trail: [], lastSign: 0, crossT: [], measured: NaN, dragging: false };
  const acc = (th, w) => -(st.g / st.L) * Math.sin(th) - st.b * w;
  const step = (dt) => {
    if (st.dragging) return;
    const k1t = st.w, k1w = acc(st.th, st.w);
    const k2t = st.w + k1w * dt / 2, k2w = acc(st.th + k1t * dt / 2, st.w + k1w * dt / 2);
    const k3t = st.w + k2w * dt / 2, k3w = acc(st.th + k2t * dt / 2, st.w + k2w * dt / 2);
    const k4t = st.w + k3w * dt, k4w = acc(st.th + k3t * dt, st.w + k3w * dt);
    st.th += (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
    st.w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
    const sgn = Math.sign(st.th);
    if (sgn && st.lastSign && sgn !== st.lastSign && st.w > 0) { st.crossT.push(L.t); if (st.crossT.length > 3) st.crossT.shift(); if (st.crossT.length >= 2) st.measured = st.crossT.at(-1) - st.crossT.at(-2); }
    if (sgn) st.lastSign = sgn;
  };
  const geo = () => { const px = S.W / 2, py = 34, scale = (S.H - 80) / 2.1; return { px, py, scale, bx: px + Math.sin(st.th) * st.L * scale, by: py + Math.cos(st.th) * st.L * scale }; };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, g = geo();
    S.clear(); S.grid(40);
    // ceiling + protractor
    ctx.fillStyle = C.navy; ctx.fillRect(g.px - 70, g.py - 10, 140, 8);
    ctx.strokeStyle = C.line2; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.lineTo(g.px, g.py + st.L * g.scale + 30); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = C.blue; ctx.globalAlpha = 0.35; ctx.lineWidth = 2; ctx.beginPath();
    const a = st.amp * Math.PI / 180; ctx.arc(g.px, g.py, st.L * g.scale, Math.PI / 2 - a, Math.PI / 2 + a); ctx.stroke(); ctx.globalAlpha = 1;
    // angle arc
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.px, g.py, 46, Math.PI / 2, Math.PI / 2 - st.th, st.th > 0); ctx.stroke();
    S.label(`${fmt(st.th * 180 / Math.PI, 0)}°`, g.px + (st.th > 0 ? 34 : -34), g.py + 64, { align: "center", color: C.blue });
    // string + bob
    ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.lineTo(g.bx, g.by); ctx.stroke();
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(g.px, g.py, 5, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(16,35,75,.12)"; ctx.beginPath(); ctx.ellipse(g.bx, S.H - 14, 22, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.navy; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(g.bx, g.by, 18, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(g.bx - 6, g.by - 6, 5, 0, 7); ctx.fill();
    // velocity arrow
    const v = st.w * st.L, vx = Math.cos(st.th) * v, vy = -Math.sin(st.th) * v;
    if (Math.abs(v) > 0.05) S.arrow(g.bx, g.by, g.bx + vx * 22, g.by - vy * 22 * -1, C.blue, 3);
    S.label(`L = ${fmt(st.L, 2)} m`, 14, S.H - 16, { color: C.muted });
    if (!L.playing && !st.dragging) S.label("Drag the bob to set the angle, then press Play", S.W - 14, 18, { align: "right", color: C.muted });
    const T0 = 2 * Math.PI * Math.sqrt(st.L / st.g);
    ro.set("T0", `${fmt(T0, 2)} s`);
    ro.set("T", Number.isFinite(st.measured) ? `${fmt(st.measured, 2)} s` : "measuring…");
    ro.set("v", `${fmt(Math.abs(v), 2)} m/s`);
  };
  const reset = () => { st.th = st.amp * Math.PI / 180; st.w = 0; st.crossT = []; st.measured = NaN; st.lastSign = 0; draw(); explain(); };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 240 });
  const ro = PP.readouts([["T0", "Period (formula)"], ["T", "Period (measured)"], ["v", "Speed"]]);
  ui.bar.append(PP.playButton(L), PP.button("Restart", reset), ro.el);
  const len = PP.slider({ label: "Length", min: 0.2, max: 2, step: 0.05, value: st.L, format: (v) => `${v.toFixed(2)} m`, onInput: (v) => { st.L = v; reset(); } });
  const amp = PP.slider({ label: "Release angle", min: 5, max: 80, step: 1, value: st.amp, unit: "°", onInput: (v) => { st.amp = v; reset(); } });
  const damp = PP.slider({ label: "Friction", min: 0, max: 0.6, step: 0.02, value: st.b, format: (v) => (v === 0 ? "None" : v < 0.15 ? "Low" : v < 0.35 ? "Medium" : "High"), onInput: (v) => { st.b = v; } });
  const grav = PP.seg({ legend: "Gravity", options: [["9.8", "Earth"], ["1.62", "Moon"], ["24.8", "Jupiter"]], value: "9.8", onChange: (v) => { st.g = +v; reset(); } });
  ui.panel.append(len.el, amp.el, damp.el, grav.el);
  const explain = () => { ui.note.textContent = `T = 2π√(L/g) is exact only for small swings. At ${st.amp}° the real period is about ${fmt((1 + (st.amp * Math.PI / 180) ** 2 / 16) * 100 - 100, 1)}% longer. Mass does not appear in the formula, so it does not change the period.`; };
  S.pointer({
    down: (x, y) => { const g = geo(); if (Math.hypot(x - g.bx, y - g.by) > 34) return false; st.dragging = true; L.pause(); },
    move: (x, y) => { const g = geo(); st.th = PP.clamp(Math.atan2(x - g.px, y - g.py), -1.4, 1.4); st.w = 0; draw(); },
    up: () => { st.dragging = false; st.amp = Math.round(Math.abs(st.th) * 180 / Math.PI); amp.set(Math.max(5, st.amp)); st.crossT = []; st.measured = NaN; explain(); L.play(); },
    hover: (x, y) => { const g = geo(); return Math.hypot(x - g.bx, y - g.by) < 34; }
  });
  S.draw = draw; reset();
});
