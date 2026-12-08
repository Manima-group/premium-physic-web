/* Ohm's law and resistance of a wire: R = ρL/A and I = V/R in one circuit */
PP.sim("ohms-law", (ui) => {
  const { COLORS: C, fmt, fmtSI } = PP;
  const S = ui.stage({ label: "A battery driving current through a wire" });
  const MAT = { copper: [1.68e-8, "Copper", "#C9773C"], nichrome: [1.1e-6, "Nichrome", "#8A93A6"], carbon: [3.5e-5, "Carbon", "#3B3F48"] };
  const st = { V: 6, mat: "nichrome", L: 2, d: 0.4, phase: 0 }; // L in m, d diameter in mm
  const calc = () => { const A = Math.PI * (st.d / 2 * 1e-3) ** 2, R = (MAT[st.mat][0] * st.L) / A; return { A, R, I: st.V / R, P: st.V ** 2 / R }; };
  const step = (dt) => { const { I } = calc(); st.phase += dt * Math.min(60, 12 * Math.log10(1 + I * 100)); };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, k = calc(), W = S.W, H = S.H;
    S.clear(); S.grid(40);
    const L0 = 60, R0 = W - 60, T = 70, B = H - 60;
    // circuit loop
    ctx.strokeStyle = C.navy; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(L0, T); ctx.lineTo(R0, T); ctx.lineTo(R0, B); ctx.lineTo(L0, B); ctx.closePath(); ctx.stroke();
    // battery (cells = V / 1.5)
    const cells = Math.max(1, Math.round(st.V / 1.5)), cw = 14, bx = L0, by = (T + B) / 2;
    ctx.fillStyle = C.tint; ctx.fillRect(bx - 20, by - cells * cw / 2 - 10, 40, cells * cw + 20);
    for (let i = 0; i < cells; i++) { const y = by - cells * cw / 2 + i * cw + 3; ctx.fillStyle = C.navy; ctx.fillRect(bx - 16, y, 32, 3); ctx.fillRect(bx - 9, y + 7, 18, 5); }
    S.label(`${fmt(st.V, 1)} V`, bx + 26, by, { px: 14, weight: 700 });
    // wire specimen: length ∝ L, thickness ∝ d
    const wx0 = (L0 + R0) / 2 - ((R0 - L0 - 80) * st.L / 5) / 2, wx1 = (L0 + R0) / 2 + ((R0 - L0 - 80) * st.L / 5) / 2, th = 6 + st.d * 22;
    ctx.fillStyle = C.tint; ctx.fillRect(wx0 - 6, T - th / 2 - 6, wx1 - wx0 + 12, th + 12);
    const g = ctx.createLinearGradient(0, T - th / 2, 0, T + th / 2); g.addColorStop(0, "#fff"); g.addColorStop(0.35, MAT[st.mat][2]); g.addColorStop(1, "#1A1F2B");
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(wx0, T - th / 2, wx1 - wx0, th, th / 2) : ctx.rect(wx0, T - th / 2, wx1 - wx0, th); ctx.fill();
    // impurity dots ∝ resistivity
    const dots = { copper: 4, nichrome: 14, carbon: 30 }[st.mat]; let s = 7;
    ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < dots * st.L; i++) { s = (s * 16807) % 2147483647; const x = wx0 + ((s % 1000) / 1000) * (wx1 - wx0); s = (s * 16807) % 2147483647; const y = T - th / 2 + 3 + ((s % 1000) / 1000) * (th - 6); ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    S.label(`${MAT[st.mat][1]} · ${fmt(st.L, 1)} m · ⌀ ${fmt(st.d, 2)} mm`, (L0 + R0) / 2, T - th / 2 - 22, { align: "center", px: 13, weight: 600 });
    // moving charges around the loop
    const per = 2 * (R0 - L0 + B - T), gap = 34;
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.navy; ctx.lineWidth = 1.2;
    for (let d = (st.phase * 8) % gap; d < per; d += gap) {
      let x, y, p = d; const w = R0 - L0, h = B - T;
      if (p < w) { x = L0 + p; y = T; } else if ((p -= w) < h) { x = R0; y = T + p; } else if ((p -= h) < w) { x = R0 - p; y = B; } else { p -= w; x = L0; y = B - p; }
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); ctx.stroke();
    }
    // ammeter
    ctx.fillStyle = "#fff"; ctx.strokeStyle = C.navy; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc((L0 + R0) / 2, B, 20, 0, 7); ctx.fill(); ctx.stroke();
    S.label("A", (L0 + R0) / 2, B, { align: "center", px: 15, weight: 700, halo: null });
    S.label(fmtSI(k.I, "A"), (L0 + R0) / 2, B + 34, { align: "center", px: 14, weight: 700, color: C.blue });
    ro.set("R", fmtSI(k.R, "Ω")); ro.set("I", fmtSI(k.I, "A")); ro.set("P", fmtSI(k.P, "W"));
    ui.note.textContent = `R = ρL/A = ${fmtSI(k.R, "Ω")}, then Ohm's law gives I = V/R = ${fmtSI(k.I, "A")}. A longer wire raises resistance; a thicker wire lowers it, because the area grows with the square of the diameter.${k.P > 50 ? " That much power would make a real wire glow and melt." : ""}`;
  };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 60 });
  const ro = PP.readouts([["R", "Resistance"], ["I", "Current"], ["P", "Power"]]);
  ui.bar.append(PP.playButton(L), ro.el);
  ui.panel.append(
    PP.slider({ label: "Battery voltage", min: 1.5, max: 12, step: 1.5, value: st.V, format: (v) => `${v.toFixed(1)} V`, onInput: (v) => { st.V = v; draw(); } }).el,
    PP.slider({ label: "Wire length L", min: 0.5, max: 5, step: 0.1, value: st.L, format: (v) => `${v.toFixed(1)} m`, onInput: (v) => { st.L = v; draw(); } }).el,
    PP.slider({ label: "Wire diameter", min: 0.1, max: 1, step: 0.05, value: st.d, format: (v) => `${v.toFixed(2)} mm`, onInput: (v) => { st.d = v; draw(); } }).el,
    PP.seg({ legend: "Material (resistivity ρ)", options: [["copper", "Copper"], ["nichrome", "Nichrome"], ["carbon", "Carbon"]], value: st.mat, onChange: (v) => { st.mat = v; draw(); } }).el);
  S.draw = draw;
});
