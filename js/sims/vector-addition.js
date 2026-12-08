/* Vector addition: drag two vectors, see the resultant, components and head-to-tail construction */
PP.sim("vector-addition", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "Two vectors and their sum on a grid" });
  const st = { a: [4, 2], b: [1, 3], mode: "tail", comps: true, drag: null };
  const view = () => { const unit = Math.max(18, Math.min(S.W / 20, S.H / 11)); const ox = S.W / 2 - 4 * unit, oy = S.H / 2 + 3.2 * unit; return { unit, ox, oy, X: (x) => ox + x * unit, Y: (y) => oy - y * unit }; };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, v = view();
    S.clear("#fff");
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = v.ox % v.unit; x < S.W; x += v.unit) { ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, S.H); }
    for (let y = v.oy % v.unit; y < S.H; y += v.unit) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(S.W, Math.round(y) + 0.5); }
    ctx.stroke();
    ctx.strokeStyle = C.navy; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, v.oy); ctx.lineTo(S.W, v.oy); ctx.moveTo(v.ox, 0); ctx.lineTo(v.ox, S.H); ctx.stroke();
    S.label("x", S.W - 12, v.oy - 12, { color: C.muted }); S.label("y", v.ox + 12, 14, { color: C.muted });
    const [ax, ay] = st.a, [bx, by] = st.b, rx = ax + bx, ry = ay + by;
    const bStart = st.mode === "tail" ? [ax, ay] : [0, 0];
    if (st.mode === "para") { // parallelogram guides
      ctx.setLineDash([5, 6]); ctx.strokeStyle = C.line2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.X(ax), v.Y(ay)); ctx.lineTo(v.X(rx), v.Y(ry)); ctx.lineTo(v.X(bx), v.Y(by)); ctx.stroke(); ctx.setLineDash([]);
    }
    if (st.comps) {
      ctx.setLineDash([4, 5]); ctx.strokeStyle = C.blue; ctx.globalAlpha = 0.6; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(v.X(0), v.Y(0)); ctx.lineTo(v.X(rx), v.Y(0)); ctx.lineTo(v.X(rx), v.Y(ry)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      S.label(`Rx = ${fmt(rx, 1)}`, v.X(rx / 2), v.Y(0) + (ry >= 0 ? 16 : -16), { align: "center", px: 12, color: C.blue });
      S.label(`Ry = ${fmt(ry, 1)}`, v.X(rx) + (rx >= 0 ? 8 : -8), v.Y(ry / 2), { align: rx >= 0 ? "left" : "right", px: 12, color: C.blue });
    }
    S.arrow(v.X(0), v.Y(0), v.X(rx), v.Y(ry), C.navy, 4, 14);
    S.arrow(v.X(0), v.Y(0), v.X(ax), v.Y(ay), C.amber, 3.5, 12);
    S.arrow(v.X(bStart[0]), v.Y(bStart[1]), v.X(bStart[0] + bx), v.Y(bStart[1] + by), C.blue, 3.5, 12);
    S.label("A", v.X(ax / 2) - 10, v.Y(ay / 2) - 12, { color: C.amber, weight: 700, px: 15 });
    S.label("B", v.X(bStart[0] + bx / 2) + 10, v.Y(bStart[1] + by / 2) - 12, { color: C.blue, weight: 700, px: 15 });
    S.label("R = A + B", v.X(rx) + 10, v.Y(ry) - 14, { color: C.navy, weight: 700, px: 14 });
    // handles
    [[ax, ay, C.yellow], [bStart[0] + bx, bStart[1] + by, "#fff"]].forEach(([x, y, f]) => { ctx.fillStyle = f; ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), 9, 0, 7); ctx.fill(); ctx.stroke(); });
    const mag = Math.hypot(rx, ry), ang = (Math.atan2(ry, rx) * 180) / Math.PI;
    ro.set("R", fmt(mag, 2)); ro.set("th", `${fmt(ang, 1)}°`); ro.set("c", `(${fmt(rx, 1)}, ${fmt(ry, 1)})`);
    ui.note.textContent = `Add components: Rx = ${fmt(ax, 1)} + ${fmt(bx, 1)} = ${fmt(rx, 1)} and Ry = ${fmt(ay, 1)} + ${fmt(by, 1)} = ${fmt(ry, 1)}. Then |R| = √(Rx² + Ry²) = ${fmt(mag, 2)} at ${fmt(ang, 1)}° from the x-axis.`;
    sync();
  };
  const ro = PP.readouts([["R", "|R|"], ["th", "Direction θ"], ["c", "Components"]]);
  ui.bar.append(PP.button("Reset", () => { st.a = [4, 2]; st.b = [1, 3]; draw(); }), ro.el);
  const polar = (vec) => [Math.hypot(...vec), (Math.atan2(vec[1], vec[0]) * 180) / Math.PI];
  const setFrom = (which) => { const [m, a] = [mag[which].value, ang[which].value]; st[which] = [m * Math.cos(a * Math.PI / 180), m * Math.sin(a * Math.PI / 180)]; draw(); };
  const mag = { a: PP.slider({ label: "|A|", min: 0, max: 8, step: 0.1, value: 4.5, format: (v) => v.toFixed(1), onInput: () => setFrom("a") }), b: PP.slider({ label: "|B|", min: 0, max: 8, step: 0.1, value: 3.2, format: (v) => v.toFixed(1), onInput: () => setFrom("b") }) };
  const ang = { a: PP.slider({ label: "Angle of A", min: -180, max: 180, step: 1, value: 27, unit: "°", onInput: () => setFrom("a") }), b: PP.slider({ label: "Angle of B", min: -180, max: 180, step: 1, value: 72, unit: "°", onInput: () => setFrom("b") }) };
  function sync() { ["a", "b"].forEach((k) => { const [m, a] = polar(st[k]); if (document.activeElement !== mag[k].input) mag[k].set(m.toFixed(1)); if (document.activeElement !== ang[k].input) ang[k].set(Math.round(a)); }); }
  ui.panel.append(mag.a.el, ang.a.el, PP.seg({ legend: "Show B", options: [["tail", "Head to tail"], ["para", "From origin"]], value: "tail", onChange: (v) => { st.mode = v; draw(); } }).el,
    mag.b.el, ang.b.el, PP.toggle({ label: "Show components", checked: true, onChange: (c) => { st.comps = c; draw(); } }).el);
  const snap = (n) => Math.round(n * 2) / 2;
  S.pointer({
    down: (x, y) => { const v = view(); const tipB = st.mode === "tail" ? [st.a[0] + st.b[0], st.a[1] + st.b[1]] : st.b; if (Math.hypot(x - v.X(st.a[0]), y - v.Y(st.a[1])) < 22) st.drag = "a"; else if (Math.hypot(x - v.X(tipB[0]), y - v.Y(tipB[1])) < 22) st.drag = "b"; else return false; },
    move: (x, y) => { const v = view(); const p = [snap((x - v.ox) / v.unit), snap((v.oy - y) / v.unit)]; if (st.drag === "a") st.a = p; else st.b = st.mode === "tail" ? [p[0] - st.a[0], p[1] - st.a[1]] : p; draw(); },
    up: () => { st.drag = null; }, touchAction: "none",
    hover: (x, y) => { const v = view(); const tipB = st.mode === "tail" ? [st.a[0] + st.b[0], st.a[1] + st.b[1]] : st.b; return Math.hypot(x - v.X(st.a[0]), y - v.Y(st.a[1])) < 22 || Math.hypot(x - v.X(tipB[0]), y - v.Y(tipB[1])) < 22; }
  });
  setFrom("a"); setFrom("b"); S.draw = draw;
});
