/* Wave interference: two coherent sources in a ripple tank, constructive and destructive fringes */
PP.sim("wave-interference", (ui) => {
  const { COLORS: C, fmt } = PP;
  const S = ui.stage({ label: "Ripple tank with two wave sources" });
  const st = { lam: 1.2, d: 3, phase: 0, mode: "waves", two: true, t: 0 }; // cm units; tank is 20 cm wide
  const RES = 3; // CSS pixels per field cell (keeps it light on phones)
  let img = null, off = null, octx = null, gw = 0, gh = 0;
  const alloc = () => { gw = Math.max(40, Math.round(S.W / RES)); gh = Math.max(30, Math.round(S.H / RES)); off = document.createElement("canvas"); off.width = gw; off.height = gh; octx = off.getContext("2d"); img = octx.createImageData(gw, gh); };
  // colour map: deep navy (trough) → white (crest), yellow tint for intensity mode
  const step = (dt) => { st.t += dt; };
  const draw = () => {
    if (!S.W) return;
    if (!img || gw !== Math.max(40, Math.round(S.W / RES))) alloc();
    const { ctx } = S, cmPerCell = 20 / gw, k = (2 * Math.PI) / st.lam, w = 2 * Math.PI * 1.2, ph = st.phase * Math.PI / 180;
    const sx = 2, s1y = gh * cmPerCell / 2 - st.d / 2, s2y = gh * cmPerCell / 2 + st.d / 2;
    const D = img.data, avg = st.mode === "pattern";
    let p = 0;
    for (let j = 0; j < gh; j++) {
      const y = j * cmPerCell, dy1 = y - s1y, dy2 = y - s2y;
      for (let i = 0; i < gw; i++) {
        const x = i * cmPerCell - sx, r1 = Math.sqrt(x * x + dy1 * dy1) + 0.3, r2 = Math.sqrt(x * x + dy2 * dy2) + 0.3;
        let r, g, b;
        if (x < 0) { r = 200; g = 210; b = 230; }
        else if (avg) { // time-averaged intensity of the two-source pattern
          const A1 = 1 / Math.sqrt(r1), A2 = st.two ? 1 / Math.sqrt(r2) : 0, dphi = k * (r1 - r2) - ph;
          const I = Math.min(1, (A1 * A1 + A2 * A2 + 2 * A1 * A2 * Math.cos(dphi)) * 0.9);
          r = 16 + I * 239; g = 35 + I * 177; b = 75 + I * 15;
        } else {
          let a = Math.sin(k * r1 - w * st.t) / Math.sqrt(r1);
          if (st.two) a += Math.sin(k * r2 - w * st.t + ph) / Math.sqrt(r2);
          const v = Math.max(-1, Math.min(1, a * 0.9));
          r = 60 + v * 70 + 70; g = 100 + v * 80 + 60; b = 200 + v * 40 + 15;
        }
        D[p++] = r; D[p++] = g; D[p++] = b; D[p++] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, S.W, S.H);
    // source paddles
    const toPx = (cm) => (cm / cmPerCell) * RES;
    [s1y, st.two ? s2y : null].forEach((yy, i) => { if (yy == null) return; ctx.fillStyle = C.yellow; ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(toPx(sx), toPx(yy), 7, 0, 7); ctx.fill(); ctx.stroke(); S.label(`S${i + 1}`, toPx(sx) + 12, toPx(yy) - 12, { px: 12, weight: 700, color: C.navy }); });
    S.label(avg ? "Bright bands: waves arrive in step. Dark bands: they cancel." : "Crests are light, troughs are dark", S.W - 12, S.H - 16, { align: "right", px: 12, color: C.navy });
    const fringe = st.two ? (st.lam * 10) / st.d : NaN; // spacing on a screen 10 cm away (small-angle)
    ro.set("l", `${fmt(st.lam, 2)} cm`); ro.set("d", st.two ? `${fmt(st.d, 1)} cm` : "—"); ro.set("n", st.two ? `${Math.floor(st.d / st.lam) * 2 + 1}` : "—");
  };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 60, maxSteps: 3 });
  const ro = PP.readouts([["l", "Wavelength λ"], ["d", "Source gap d"], ["n", "Bright lines"]]);
  ui.bar.append(PP.playButton(L), ro.el);
  const explain = () => {
    ui.note.textContent = !st.two ? "With one source the waves spread out in circles and there is no interference pattern. Switch the second source on." :
      `Bright lines (antinodes) appear where the path difference is a whole number of wavelengths, nλ. Dark lines (nodes) are where it is (n + ½)λ. With d = ${fmt(st.d, 1)} cm and λ = ${fmt(st.lam, 2)} cm you get ${Math.floor(st.d / st.lam) * 2 + 1} bright lines. A wider gap or a shorter wavelength packs them closer together.`;
  };
  ui.panel.append(
    PP.seg({ legend: "Show", options: [["waves", "Moving waves"], ["pattern", "Interference pattern"]], value: st.mode, onChange: (v) => { st.mode = v; draw(); } }).el,
    PP.slider({ label: "Wavelength λ", min: 0.6, max: 3, step: 0.05, value: st.lam, format: (v) => `${v.toFixed(2)} cm`, onInput: (v) => { st.lam = v; explain(); draw(); } }).el,
    PP.slider({ label: "Source separation d", min: 1, max: 8, step: 0.1, value: st.d, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => { st.d = v; explain(); draw(); } }).el,
    PP.slider({ label: "Phase difference", min: 0, max: 180, step: 15, value: 0, unit: "°", onInput: (v) => { st.phase = v; draw(); } }).el,
    PP.toggle({ label: "Second source on", checked: true, onChange: (c) => { st.two = c; explain(); draw(); } }).el);
  S.onResize = () => { img = null; };
  S.draw = draw; explain();
});
