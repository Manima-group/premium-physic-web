/* Energy on a track: a ball sliding on a curved track, kinetic ↔ potential ↔ thermal energy */
PP.sim("energy-track", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "A ball sliding on a curved track with energy bars" });
  const G = 9.8, XMAX = 5;
  const SHAPES = {
    valley: { f: (x) => 0.32 * x * x, d: (x) => 0.64 * x, label: "Valley" },
    double: { f: (x) => 0.05 * x ** 4 - 0.55 * x * x + 1.6, d: (x) => 0.2 * x ** 3 - 1.1 * x, label: "Double dip" },
    ramp: { f: (x) => (x < 0 ? 0.55 * x * x : 0.08 * x * x), d: (x) => (x < 0 ? 1.1 * x : 0.16 * x), label: "Ramp" }
  };
  const st = { shape: "valley", m: 60, mu: 0, x: -3.6, v: 0, Eth: 0, dragging: false };
  const sh = () => SHAPES[st.shape];
  const step = (dt) => {
    if (st.dragging) return;
    const f = sh(), s = f.d(st.x), c = 1 / Math.sqrt(1 + s * s), sin = s * c;
    let a = -G * sin; // along the track (v is speed along the track, + = rightwards)
    const fr = st.mu * G * c; // friction deceleration
    if (Math.abs(st.v) > 1e-3) a -= Math.sign(st.v) * fr; else if (Math.abs(G * sin) <= fr) { st.v = 0; return; }
    const v0 = st.v; st.v += a * dt;
    if (v0 && Math.sign(st.v) !== Math.sign(v0) && Math.abs(G * sin) <= fr) st.v = 0;
    const dx = st.v * c * dt; st.x += dx;
    st.Eth += st.m * fr * Math.abs(st.v) * dt;
    if (st.x < -XMAX || st.x > XMAX) { st.x = PP.clamp(st.x, -XMAX, XMAX); st.v = -st.v * 0.6; }
  };
  const view = () => { const pad = 30, sc = Math.min((S.W - 2 * pad - 150) / (2 * XMAX), (S.H - 50) / 8.5); const ox = pad + XMAX * sc, oy = S.H - 26; return { sc, X: (x) => ox + x * sc, Y: (y) => oy - y * sc }; };
  const energies = () => { const h = sh().f(st.x); const KE = 0.5 * st.m * st.v ** 2, PE = st.m * G * h; return { KE, PE, TH: st.Eth, T: KE + PE + st.Eth }; };
  let maxE = 1;
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, v = view(), f = sh();
    const sky = ctx.createLinearGradient(0, 0, 0, S.H); sky.addColorStop(0, "#E6EEFF"); sky.addColorStop(1, C.tint);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, S.W, S.H);
    // gridlines every metre of height
    for (let h = 0; h <= 8; h++) { const y = v.Y(h); ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(S.W - 150, y + 0.5); ctx.stroke(); if (h % 2 === 0) S.label(`${h} m`, 6, y - 8, { px: 11, color: C.muted, halo: null }); }
    // track
    ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = -XMAX + (2 * XMAX * i) / 200; const y = v.Y(Math.min(9, f.f(x))); i ? ctx.lineTo(v.X(x), y) : ctx.moveTo(v.X(x), y); }
    ctx.lineTo(v.X(XMAX), S.H); ctx.lineTo(v.X(-XMAX), S.H); ctx.closePath();
    ctx.fillStyle = "rgba(33,84,216,.10)"; ctx.fill();
    ctx.strokeStyle = C.navy; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = -XMAX + (2 * XMAX * i) / 200; const y = v.Y(Math.min(9, f.f(x))); i ? ctx.lineTo(v.X(x), y) : ctx.moveTo(v.X(x), y); } ctx.stroke();
    // ball (sits on top of the track along the normal)
    const s = f.d(st.x), n = [-s, 1].map((k) => k / Math.hypot(s, 1)), r = 13;
    const bx = v.X(st.x) + n[0] * r, by = v.Y(f.f(st.x)) - n[1] * r;
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.navy; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.stroke();
    // energy bars
    const E = energies(); maxE = Math.max(maxE * 0.995, E.T * 1.1, 1);
    const x0 = S.W - 140, bw = 26, top = 30, bh = S.H - 70;
    S.label("Energy (J)", x0, 16, { px: 12, weight: 600 });
    [[E.KE, "KE", C.blue], [E.PE, "PE", C.yellow], [E.TH, "Heat", "#E07A3A"], [E.T, "Total", C.navy]].forEach(([e, nme, col], i) => {
      const h = (e / maxE) * bh, x = x0 + i * (bw + 8);
      ctx.fillStyle = "#fff"; ctx.fillRect(x, top, bw, bh); ctx.strokeStyle = C.line2; ctx.strokeRect(x + 0.5, top + 0.5, bw, bh);
      ctx.fillStyle = col; ctx.fillRect(x, top + bh - h, bw, h);
      S.label(nme, x + bw / 2, top + bh + 12, { align: "center", px: 10.5, color: C.muted, halo: null });
    });
    if (!L.playing && !st.dragging) S.label("Drag the ball anywhere on the track", 14, 18, { color: C.muted });
    ro.set("v", `${fmt(Math.abs(st.v), 2)} m/s`); ro.set("h", `${fmt(f.f(st.x), 2)} m`); ro.set("E", `${fmt(E.T, 0)} J`);
  };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 240 });
  const reset = () => { st.x = -3.6; st.v = 0; st.Eth = 0; maxE = 1; draw(); };
  const ro = PP.readouts([["v", "Speed"], ["h", "Height"], ["E", "Total energy"]]);
  ui.bar.append(PP.playButton(L), PP.button("Restart", reset), ro.el);
  ui.panel.append(
    PP.seg({ legend: "Track", options: Object.entries(SHAPES).map(([k, o]) => [k, o.label]), value: st.shape, onChange: (v) => { st.shape = v; reset(); } }).el,
    PP.slider({ label: "Mass", min: 20, max: 100, step: 5, value: st.m, unit: "kg", onInput: (v) => { st.m = v; st.Eth = 0; maxE = 1; } }).el,
    PP.slider({ label: "Track friction", min: 0, max: 0.3, step: 0.01, value: st.mu, format: (v) => (v === 0 ? "None" : `μ = ${v.toFixed(2)}`), onInput: (v) => { st.mu = v; explain(); } }).el);
  const explain = () => { ui.note.textContent = st.mu === 0 ? "With no friction the total energy bar never changes: kinetic energy at the bottom turns back into potential energy at the top, so the ball returns to the same height." : "Friction turns some energy into heat every time the ball moves, so each swing reaches a lower height. The total (KE + PE + heat) still stays the same."; };
  S.pointer({
    down: (x, y) => { const v = view(), f = sh(); if (Math.hypot(x - v.X(st.x), y - (v.Y(f.f(st.x)) - 13)) > 40) return false; st.dragging = true; L.pause(); },
    move: (x) => { const v = view(); st.x = PP.clamp((x - v.X(0)) / v.sc, -XMAX + 0.1, XMAX - 0.1); st.v = 0; st.Eth = 0; maxE = 1; draw(); },
    up: () => { st.dragging = false; L.play(); }, touchAction: "none"
  });
  S.draw = draw; explain(); reset();
});
