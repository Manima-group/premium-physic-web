/* Coulomb's law: electrostatic force between two point charges, attraction and repulsion */
PP.sim("coulombs-law", (ui) => {
  const { COLORS: C, fmt, fmtSI } = PP;
  const S = ui.stage({ label: "Two charges and the force between them" });
  const K = 8.988e9;
  const st = { q1: 4, q2: -3, r: 6 }; // microcoulombs, cm
  const F = () => (K * st.q1 * 1e-6 * st.q2 * 1e-6) / (st.r / 100) ** 2; // + repel, - attract
  const view = () => { const pad = 50, sc = (S.W - 2 * pad) / 14; return { pad, sc, cy: S.H * 0.55, x1: S.W / 2 - (st.r * sc) / 2, x2: S.W / 2 + (st.r * sc) / 2 }; };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, v = view(), f = F(), mag = Math.abs(f);
    S.clear(); S.grid(40);
    // field-line hint between charges
    ctx.strokeStyle = C.line2; ctx.lineWidth = 1.5;
    for (let k = -2; k <= 2; k++) { if (!k) continue; ctx.beginPath(); ctx.moveTo(v.x1, v.cy); ctx.quadraticCurveTo(S.W / 2, v.cy + k * (st.q1 * st.q2 < 0 ? 30 : 60), v.x2, v.cy); ctx.stroke(); }
    ctx.fillStyle = "#fff"; ctx.fillRect(v.pad, S.H - 44, 14 * v.sc, 24); ctx.strokeStyle = C.line2; ctx.strokeRect(v.pad + 0.5, S.H - 43.5, 14 * v.sc, 24);
    for (let i = 0; i <= 14; i++) { const x = v.pad + i * v.sc; ctx.fillStyle = C.muted; ctx.fillRect(x, S.H - 44, 1, i % 2 ? 6 : 10); if (i % 2 === 0) S.label(`${i}`, x, S.H - 27, { align: "center", px: 11, color: C.muted, halo: null }); }
    S.label("cm", v.pad + 14 * v.sc, S.H - 8, { align: "right", px: 11, color: C.muted, halo: null });
    const len = mag ? PP.clamp(30 + 34 * Math.log10(mag + 1), 20, S.W / 2 - 40) : 0, dir = f > 0 ? -1 : 1; // repel pushes outwards
    if (len) { S.arrow(v.x1, v.cy - 64, v.x1 + dir * len, v.cy - 64, C.blue, 4, 13); S.arrow(v.x2, v.cy - 64, v.x2 - dir * len, v.cy - 64, C.blue, 4, 13); }
    S.label(mag ? `${fmtSI(mag, "N")} · ${f > 0 ? "repulsion" : "attraction"}` : "No force: one charge is zero", S.W / 2, 22, { align: "center", px: 14, weight: 600, color: C.navy });
    [[v.x1, st.q1, "q₁"], [v.x2, st.q2, "q₂"]].forEach(([x, q, n]) => {
      const r = 16 + 2.2 * Math.abs(q), col = q > 0 ? C.yellow : q < 0 ? C.blue : "#E4E9F5";
      ctx.fillStyle = col; ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, v.cy, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = q < 0 ? "#fff" : C.navy; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 7, v.cy); ctx.lineTo(x + 7, v.cy); if (q > 0) { ctx.moveTo(x, v.cy - 7); ctx.lineTo(x, v.cy + 7); } if (q) ctx.stroke();
      S.label(`${n} = ${q > 0 ? "+" : ""}${fmt(q, 1)} μC`, x, v.cy + r + 16, { align: "center", px: 12, weight: 600 });
    });
    ro.set("F", fmtSI(mag, "N")); ro.set("t", f > 0 ? "Repel" : f < 0 ? "Attract" : "None");
    ui.note.textContent = `F = k q₁q₂ / r², with k = 8.99 × 10⁹ N·m²/C². Like charges repel and unlike charges attract. At ${fmt(st.r, 1)} cm the force is ${fmtSI(mag, "N")}. Halve the distance and it becomes four times stronger.`;
  };
  const ro = PP.readouts([["F", "Force on each charge"], ["t", "Type"]]);
  ui.bar.append(ro.el);
  const r = PP.slider({ label: "Separation r", min: 1, max: 12, step: 0.1, value: st.r, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => { st.r = v; draw(); } });
  ui.panel.append(PP.slider({ label: "Charge q₁", min: -10, max: 10, step: 0.5, value: st.q1, format: (v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} μC`, onInput: (v) => { st.q1 = v; draw(); } }).el,
    PP.slider({ label: "Charge q₂", min: -10, max: 10, step: 0.5, value: st.q2, format: (v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} μC`, onInput: (v) => { st.q2 = v; draw(); } }).el, r.el);
  S.pointer({ down: (x, y) => { if (Math.abs(y - view().cy) > 60) return false; }, move: (x) => { const v = view(); st.r = PP.clamp(Math.round((Math.abs(x - S.W / 2) * 2 / v.sc) * 10) / 10, 1, 12); r.set(st.r); draw(); } });
  S.draw = draw;
});
