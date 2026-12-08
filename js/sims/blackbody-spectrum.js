/* Blackbody spectrum: Planck's law, Wien's displacement law and Stefan–Boltzmann law */
PP.sim("blackbody-spectrum", (ui) => {
  const { COLORS: C, fmt, fmtSI } = PP;
  const S = ui.stage({ label: "Graph of blackbody radiation against wavelength" });
  const h = 6.626e-34, c = 2.998e8, k = 1.381e-23, b = 2.898e-3, sigma = 5.67e-8;
  const st = { T: 5800, kept: [] };
  const planck = (lamNm, T) => { const l = lamNm * 1e-9; return (2 * h * c * c) / (l ** 5 * (Math.exp((h * c) / (l * k * T)) - 1)); };
  // approximate colour of a blackbody (for the glowing dot)
  const tint = (T) => { const t = T / 100; let r, g, bl; r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332; g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * (t - 60) ** -0.0755; bl = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305; return [r, g, bl].map((v) => Math.round(PP.clamp(v, 0, 255))); };
  const spec = (nm) => { // visible colour for a wavelength
    let r = 0, g = 0, bl = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; bl = 1; } else if (nm < 490) { g = (nm - 440) / 50; bl = 1; } else if (nm < 510) { g = 1; bl = -(nm - 510) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else if (nm <= 750) r = 1;
    return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(bl * 255)})`;
  };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, m = { l: S.W < 520 ? 44 : 60, r: 20, t: 24, b: 54 }, pw = S.W - m.l - m.r, ph = S.H - m.t - m.b;
    const peak = (b / st.T) * 1e9, xMax = PP.clamp(Math.max(2500, peak * 4), 2500, 20000);
    const yMax = Math.max(planck(peak, st.T), ...st.kept.map((T) => planck((b / T) * 1e9, T))) * 1.12;
    const X = (nm) => m.l + (nm / xMax) * pw, Y = (v) => m.t + ph - (v / yMax) * ph;
    S.clear("#0E1A3A");
    // visible band
    const g = ctx.createLinearGradient(X(380), 0, X(750), 0);
    for (let nm = 380; nm <= 750; nm += 10) g.addColorStop((nm - 380) / 370, spec(nm));
    ctx.globalAlpha = 0.22; ctx.fillStyle = g; ctx.fillRect(X(380), m.t, X(750) - X(380), ph); ctx.globalAlpha = 1;
    ctx.fillStyle = g; ctx.fillRect(X(380), m.t + ph + 2, X(750) - X(380), 6);
    // axes
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1; ctx.beginPath();
    const tick = xMax > 8000 ? 2000 : xMax > 4000 ? 1000 : 500;
    for (let nm = 0; nm <= xMax; nm += tick) { ctx.moveTo(X(nm) + 0.5, m.t); ctx.lineTo(X(nm) + 0.5, m.t + ph); }
    ctx.stroke();
    for (let nm = 0; nm <= xMax; nm += tick * (S.W < 520 ? 2 : 1)) S.label(nm >= 1000 ? `${nm / 1000} μm` : `${nm} nm`, X(nm), m.t + ph + 22, { align: "center", px: 11, color: "#C9D5F2", halo: null });
    S.label("Wavelength", m.l + pw, S.H - 10, { align: "right", px: 12, color: "#C9D5F2", halo: null });
    ctx.save(); ctx.translate(16, m.t + ph / 2); ctx.rotate(-Math.PI / 2); S.label("Intensity", 0, 0, { align: "center", px: 12, color: "#C9D5F2", halo: null }); ctx.restore();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, m.t + ph); ctx.lineTo(m.l + pw, m.t + ph); ctx.stroke();
    const curve = (T, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 1; i <= 300; i++) { const nm = (xMax * i) / 300; const y = Y(planck(nm, T)); i > 1 ? ctx.lineTo(X(nm), y) : ctx.moveTo(X(nm), y); } ctx.stroke(); };
    st.kept.forEach((T, i) => { curve(T, "rgba(207,219,255,.55)", 1.5); const pk = (b / T) * 1e9; S.label(`${T} K`, X(pk), Y(planck(pk, T)) - 10, { align: "center", px: 11, color: "#C9D5F2", halo: null }); });
    // filled current curve
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); for (let i = 1; i <= 300; i++) { const nm = (xMax * i) / 300; ctx.lineTo(X(nm), Y(planck(nm, st.T))); } ctx.lineTo(X(xMax), Y(0)); ctx.closePath();
    ctx.fillStyle = "rgba(255,212,90,.14)"; ctx.fill();
    curve(st.T, C.yellow, 3);
    // Wien peak marker
    const py = Y(planck(peak, st.T));
    ctx.setLineDash([4, 5]); ctx.strokeStyle = C.yellow; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(peak), py); ctx.lineTo(X(peak), m.t + ph); ctx.stroke(); ctx.setLineDash([]);
    const right = X(peak) > S.W - 150;
    S.label(`λmax = ${peak >= 1000 ? fmt(peak / 1000, 2) + " μm" : fmt(peak, 0) + " nm"}`, X(peak) + (right ? -8 : 8), py - 4, { align: right ? "right" : "left", px: 13, weight: 700, color: C.yellow, halo: "#0E1A3A" });
    // glowing star dot
    const [r, gg, bb] = tint(st.T), gx = S.W - 46, gy = 44;
    const glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, 30); glow.addColorStop(0, `rgb(${r},${gg},${bb})`); glow.addColorStop(0.55, `rgba(${r},${gg},${bb},.6)`); glow.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(gx, gy, 30, 0, 7); ctx.fill();
    ro.set("T", `${st.T} K`); ro.set("p", peak >= 1000 ? `${fmt(peak / 1000, 2)} μm` : `${fmt(peak, 0)} nm`); ro.set("P", fmtSI(sigma * st.T ** 4, "W/m²"));
    const band = peak < 380 ? "ultraviolet" : peak <= 750 ? "visible light" : "infrared";
    ui.note.textContent = `Wien's law: λmax = b/T, so hotter objects peak at shorter wavelengths. At ${st.T} K the peak is in the ${band}. Stefan–Boltzmann: the power radiated per square metre is σT⁴, so doubling the temperature gives 16 times the power.`;
  };
  const ro = PP.readouts([["T", "Temperature"], ["p", "Peak wavelength"], ["P", "Power per m²"]]);
  const T = PP.slider({ label: "Temperature", min: 300, max: 12000, step: 50, value: st.T, unit: "K", onInput: (v) => { st.T = v; draw(); } });
  ui.bar.append(PP.button("Keep this curve", () => { if (!st.kept.includes(st.T)) { st.kept.push(st.T); if (st.kept.length > 3) st.kept.shift(); } draw(); }), PP.button("Clear", () => { st.kept = []; draw(); }), ro.el);
  const presets = PP.seg({ legend: "Presets", options: [["5800", "Sun"], ["3000", "Bulb"], ["9900", "Sirius"], ["1300", "Hot iron"]], value: "5800", onChange: (v) => { st.T = +v; T.set(st.T); draw(); } });
  ui.panel.append(T.el, presets.el);
  S.draw = draw;
});
