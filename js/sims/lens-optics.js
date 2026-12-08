/* Lenses and image formation: ray diagram for convex and concave lenses, 1/v − 1/u = 1/f */
PP.sim("lens-optics", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "Ray diagram for a thin lens" });
  const st = { type: "convex", f: 15, u: 30, h: 5, drag: false }; // cm; u is the object distance (positive number, object on the left)
  const calc = () => {
    const f = st.type === "convex" ? st.f : -st.f, u = -st.u; // Cartesian sign convention
    const inv = 1 / f + 1 / u; const v = Math.abs(inv) < 1e-9 ? Infinity : 1 / inv; const m = v / u;
    return { f, u, v, m, hi: m * st.h };
  };
  const view = () => { const sc = S.W / 130; return { sc, cx: S.W / 2, cy: S.H / 2 + 6, X: (x) => S.W / 2 + x * sc, Y: (y) => S.H / 2 + 6 - y * sc * (S.W < 520 ? 3 : 1.6) }; };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, v = view(), k = calc();
    S.clear("#fff"); S.grid(40, "#EEF2FB");
    ctx.strokeStyle = C.navy; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, v.cy); ctx.lineTo(S.W, v.cy); ctx.stroke();
    // lens
    const lh = Math.min(S.H * 0.42, 150);
    ctx.fillStyle = "rgba(33,84,216,.16)"; ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath();
    if (st.type === "convex") { ctx.moveTo(v.cx, v.cy - lh); ctx.quadraticCurveTo(v.cx + 22, v.cy, v.cx, v.cy + lh); ctx.quadraticCurveTo(v.cx - 22, v.cy, v.cx, v.cy - lh); }
    else { ctx.moveTo(v.cx - 12, v.cy - lh); ctx.lineTo(v.cx + 12, v.cy - lh); ctx.quadraticCurveTo(v.cx + 2, v.cy, v.cx + 12, v.cy + lh); ctx.lineTo(v.cx - 12, v.cy + lh); ctx.quadraticCurveTo(v.cx - 2, v.cy, v.cx - 12, v.cy - lh); }
    ctx.fill(); ctx.stroke();
    // focal points
    [-1, 1, -2, 2].forEach((s) => { const x = v.X(s * st.f); ctx.fillStyle = Math.abs(s) === 1 ? C.navy : C.muted; ctx.beginPath(); ctx.arc(x, v.cy, Math.abs(s) === 1 ? 4.5 : 3, 0, 7); ctx.fill(); S.label(Math.abs(s) === 1 ? "F" : "2F", x, v.cy + 16, { align: "center", px: 12, color: C.muted }); });
    // object
    const ox = v.X(-st.u), oy = v.Y(st.h);
    S.arrow(ox, v.cy, ox, oy, C.amber, 4, 12); S.label("Object", ox, v.cy + 32, { align: "center", px: 12, weight: 600, color: C.amber });
    // rays
    const finite = Number.isFinite(k.v) && Math.abs(k.v) < 400, ix = v.X(k.v), iy = v.Y(k.hi);
    const ray = (pts, dashedFrom) => {
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
      if (dashedFrom) { ctx.setLineDash([5, 6]); ctx.strokeStyle = "rgba(33,84,216,.55)"; ctx.beginPath(); ctx.moveTo(dashedFrom[0][0], dashedFrom[0][1]); ctx.lineTo(dashedFrom[1][0], dashedFrom[1][1]); ctx.stroke(); ctx.setLineDash([]); }
    };
    const extend = (x1, y1, x2, y2, toX) => [toX, y1 + ((y2 - y1) * (toX - x1)) / (x2 - x1)];
    const lensTop = [v.cx, oy];
    // ray 1: parallel to axis, then through (or away from) F
    const f1 = [v.X(k.f), v.cy];
    const out1 = extend(lensTop[0], lensTop[1], f1[0], f1[1], S.W + 10);
    ray([[ox, oy], lensTop, out1], k.v < 0 && finite ? [lensTop, [ix, iy]] : null);
    // ray 2: through optical centre, undeviated
    const out2 = extend(ox, oy, v.cx, v.cy, S.W + 10);
    ray([[ox, oy], out2], k.v < 0 && finite ? [[v.cx, v.cy], [ix, iy]] : null);
    // ray 3: towards the near focal point (convex: through F on object side), then parallel
    const fObj = [v.X(-k.f), v.cy];
    if (Math.abs(fObj[0] - ox) > 2) { const hit = extend(ox, oy, fObj[0], fObj[1], v.cx); if (Math.abs(hit[1] - v.cy) < lh * 1.4) ray([[ox, oy], hit, [S.W + 10, hit[1]]], k.v < 0 && finite ? [hit, [ix, hit[1]]] : null); }
    // image
    if (finite) {
      const real = k.v > 0;
      ctx.globalAlpha = real ? 1 : 0.7; S.arrow(ix, v.cy, ix, iy, C.navy, 4, 12); ctx.globalAlpha = 1;
      if (!real) { ctx.setLineDash([4, 4]); ctx.strokeStyle = C.navy; ctx.beginPath(); ctx.moveTo(ix, v.cy); ctx.lineTo(ix, iy); ctx.stroke(); ctx.setLineDash([]); }
      S.label(real ? "Real image" : "Virtual image", ix, k.hi > 0 ? v.cy + 32 : v.cy - 18, { align: "center", px: 12, weight: 600 });
    } else S.label("Object at F: rays leave parallel, image at infinity", S.W / 2, 22, { align: "center", px: 13, weight: 600 });
    S.label("Drag the object", 12, S.H - 14, { px: 12, color: C.muted });
    const nature = !finite ? "At infinity" : `${k.v > 0 ? "Real" : "Virtual"}, ${k.m < 0 ? "inverted" : "upright"}, ${Math.abs(k.m) > 1.02 ? "magnified" : Math.abs(k.m) < 0.98 ? "diminished" : "same size"}`;
    ro.set("v", finite ? `${fmt(k.v, 1)} cm` : "∞"); ro.set("m", finite ? `${fmt(k.m, 2)}×` : "∞"); ro.set("n", nature);
    ui.note.textContent = `Lens formula: 1/v − 1/u = 1/f, with u = −${fmt(st.u, 0)} cm and f = ${k.f > 0 ? "+" : ""}${fmt(k.f, 0)} cm${finite ? ` gives v = ${fmt(k.v, 1)} cm and magnification m = v/u = ${fmt(k.m, 2)}.` : ", so the image is at infinity."} ${st.type === "convex" ? "Move the object inside F to see a convex lens act as a magnifying glass." : "A concave lens always forms a virtual, upright, smaller image."}`;
  };
  const ro = PP.readouts([["v", "Image distance v"], ["m", "Magnification"], ["n", "Image"]]);
  ui.bar.append(ro.el);
  const u = PP.slider({ label: "Object distance", min: 3, max: 60, step: 1, value: st.u, unit: "cm", onInput: (x) => { st.u = x; draw(); } });
  ui.panel.append(PP.seg({ legend: "Lens", options: [["convex", "Convex"], ["concave", "Concave"]], value: st.type, onChange: (x) => { st.type = x; draw(); } }).el,
    PP.slider({ label: "Focal length", min: 5, max: 25, step: 1, value: st.f, unit: "cm", onInput: (x) => { st.f = x; draw(); } }).el, u.el,
    PP.slider({ label: "Object height", min: 2, max: 8, step: 0.5, value: st.h, format: (x) => `${x.toFixed(1)} cm`, onInput: (x) => { st.h = x; draw(); } }).el);
  S.pointer({
    down: (x, y) => { const v = view(); if (Math.abs(x - v.X(-st.u)) > 26 || x > v.cx - 6) return false; },
    move: (x) => { const v = view(); st.u = PP.clamp(Math.round((v.cx - x) / v.sc), 3, 60); u.set(st.u); draw(); },
    hover: (x) => Math.abs(x - view().X(-st.u)) < 26
  });
  S.draw = draw;
});
