/* Premium Physics · in-page simulations
   1. Projectile motion (with optional air resistance)
   2. Wave on a string
   3. DC circuit (series / parallel)
   Everything runs locally in the page. No external sites are loaded. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : "—");
  const fillRange = (el) => el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
  // run animation only while a simulation is on screen
  const watchVisible = (el, cb) => {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { rootMargin: "100px" });
    io.observe(el);
  };

  /* =====================================================================
     1 · PROJECTILE MOTION
     ===================================================================== */
  {
    const G = 9.8, X_MAX = 95, Y_MAX = 48;
    const K_AIR = 0.5 * 1.2 * 0.47 * Math.PI * 0.1 * 0.1; // ½ρCdA for a 20 cm ball
    const svg = $("#proj-svg"), angleIn = $("#angle"), speedIn = $("#speed"), dragIn = $("#drag"), massIn = $("#mass");
    const state = { ang: 40, v: 25, drag: false, m: 1, t: 1, sim: null, ideal: null };

    const simulate = (ang, v, drag, m) => {
      const r = (ang * Math.PI) / 180;
      if (!drag) {
        const T = (2 * v * Math.sin(r)) / G, pts = [];
        for (let i = 0; i <= 80; i++) { const t = (T * i) / 80; pts.push([v * Math.cos(r) * t, Math.max(0, v * Math.sin(r) * t - 0.5 * G * t * t)]); }
        return { pts, R: (v * v * Math.sin(2 * r)) / G, H: (v * Math.sin(r)) ** 2 / (2 * G), T };
      }
      const dt = 0.002; let x = 0, y = 0, vx = v * Math.cos(r), vy = v * Math.sin(r), t = 0, H = 0;
      const raw = [[0, 0]];
      while (t < 30) {
        const sp = Math.hypot(vx, vy), k = K_AIR / m;
        const ax = -k * sp * vx, ay = -G - k * sp * vy;
        const nx = x + vx * dt, ny = y + vy * dt;
        vx += ax * dt; vy += ay * dt; t += dt;
        if (ny < 0) { const f = y / (y - ny); x += (nx - x) * f; t -= dt * (1 - f); raw.push([x, 0]); break; }
        x = nx; y = ny; H = Math.max(H, y); raw.push([x, y]);
      }
      const pts = []; for (let i = 0; i <= 80; i++) pts.push(raw[Math.round((i / 80) * (raw.length - 1))]);
      return { pts, R: x, H, T: t };
    };

    let raf = 0;
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight;
      if (!W || !H) return;
      const narrow = W < 520;
      const m = { l: narrow ? 38 : 50, r: 18, t: 22, b: narrow ? 42 : 46 };
      const pw = W - m.l - m.r, ph = H - m.t - m.b;
      const sx = (x) => m.l + (x / X_MAX) * pw, sy = (y) => m.t + ph - (y / Y_MAX) * ph;
      const k = state.sim, path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join("");
      const xs = []; for (let x = 0; x <= 90; x += narrow ? 20 : 10) xs.push(x);
      const ys = []; for (let y = 0; y <= 40; y += 10) ys.push(y);
      const idx = Math.min(k.pts.length - 1, Math.round(state.t * (k.pts.length - 1))), [bx, by] = k.pts[idx];
      let apI = 0; k.pts.forEach((p, i) => { if (p[1] > k.pts[apI][1]) apI = i; });
      const apX = sx(k.pts[apI][0]), apY = sy(k.H), lx = sx(k.R);
      const rAnchor = lx > W - 90 ? "end" : lx < m.l + 50 ? "start" : "middle";
      const hLeft = apX > W - 120;
      // comparison ghost: 45° without drag, or the same launch without drag when drag is on
      const ghost = state.drag ? state.ideal : (state.ang !== 45 ? simulate(45, state.v, false, 1) : null);
      const ghostLabel = state.drag ? "no air" : "45°";
      const gAp = ghost ? ghost.pts.reduce((a, p) => (p[1] > a[1] ? p : a), [0, 0]) : null;
      const halo = 'style="paint-order:stroke;stroke:#F3F7FF;stroke-width:4px"';
      svg.innerHTML = `<title>Ball launched at ${state.ang} degrees and ${state.v} metres per second lands ${fmt(k.R)} metres away${state.drag ? " with air resistance" : ""}</title>
        <g stroke="#DCE4F5">${xs.map((x) => `<path d="M${sx(x)} ${m.t}V${m.t + ph}"/>`).join("")}${ys.map((y) => `<path d="M${m.l} ${sy(y)}H${m.l + pw}"/>`).join("")}</g>
        <g font-size="12" fill="#56627D">${xs.map((x) => `<text x="${sx(x)}" y="${m.t + ph + 18}" text-anchor="middle">${x}</text>`).join("")}${ys.slice(1).map((y) => `<text x="${m.l - 8}" y="${sy(y) + 4}" text-anchor="end">${y}</text>`).join("")}</g>
        <text x="${m.l + pw}" y="${H - 6}" text-anchor="end" font-size="12" fill="#56627D">Distance (m)</text>
        <text x="${m.l - (narrow ? 26 : 36)}" y="${m.t + 4}" font-size="12" fill="#56627D">m</text>
        <path d="M${m.l} ${sy(0)}H${m.l + pw}" stroke="#10234B" stroke-width="1.5"/>
        ${ghost ? `<path d="${path(ghost.pts)}" fill="none" stroke="#2154D8" stroke-width="1.3" stroke-dasharray="3 5" opacity=".55"/><text x="${sx(gAp[0])}" y="${sy(gAp[1]) - 8}" text-anchor="middle" font-size="12" fill="#2154D8" ${halo}>${ghostLabel}</text>` : ""}
        <path d="${path(k.pts)}" fill="none" stroke="#2154D8" stroke-width="3" stroke-linecap="round"/>
        <path d="M${apX} ${apY}V${sy(0)}" stroke="#10234B" stroke-dasharray="2 4" opacity=".6"/>
        <text x="${hLeft ? apX - 8 : apX + 8}" y="${(apY + sy(0)) / 2 + 4}" text-anchor="${hLeft ? "end" : "start"}" font-size="12.5" fill="#10234B" ${halo}>H ${fmt(k.H)} m</text>
        <g transform="translate(${sx(0)} ${sy(0)}) rotate(${-state.ang})"><rect x="-4" y="-6" width="34" height="12" rx="3" fill="#10234B"/></g>
        <circle cx="${sx(0)}" cy="${sy(0)}" r="9" fill="#10234B"/>
        <path d="M${lx} ${sy(0) - 7}V${sy(0) + 7}" stroke="#10234B" stroke-width="2"/>
        <text x="${lx}" y="${sy(0) - 16}" text-anchor="${rAnchor}" font-size="13" font-weight="600" fill="#10234B" ${halo}>R ${fmt(k.R)} m</text>
        <circle cx="${sx(bx)}" cy="${sy(by)}" r="8" fill="#FFD45A" stroke="#10234B" stroke-width="2"/>`;
    };

    const update = (animate) => {
      state.ang = +angleIn.value; state.v = +speedIn.value; state.drag = dragIn.checked; state.m = +massIn.value;
      massIn.disabled = !state.drag; $("#mass-ctrl").classList.toggle("is-off", !state.drag);
      state.sim = simulate(state.ang, state.v, state.drag, state.m);
      state.ideal = simulate(state.ang, state.v, false, 1);
      const k = state.sim, best = simulate(45, state.v, false, 1);
      $("#angle-out").textContent = `${state.ang}°`;
      $("#speed-out").textContent = `${state.v} m/s`;
      $("#mass-out").textContent = `${fmt(state.m)} kg`;
      $("#r-range").textContent = `${fmt(k.R)} m`;
      $("#r-height").textContent = `${fmt(k.H)} m`;
      $("#r-time").textContent = `${fmt(k.T, 2)} s`;
      if (state.drag) {
        const loss = 100 * (1 - k.R / state.ideal.R);
        $("#r-insight").textContent = `Air resistance cuts the range from ${fmt(state.ideal.R)} m to ${fmt(k.R)} m (${fmt(loss, 0)}% shorter). Make the ball heavier and the drag matters less.`;
        $("#r-formula").textContent = "F drag = ½ ρ C A v²  (solved step by step)";
      } else {
        $("#r-insight").textContent = state.ang === 45
          ? `45° gives the longest range at any speed when air resistance is ignored: ${fmt(best.R)} m at ${state.v} m/s.`
          : `A launch at ${90 - state.ang}° lands at the same spot. The longest range at this speed is ${fmt(best.R)} m, at 45°.`;
        $("#r-formula").textContent = "R = v² sin 2θ / g";
      }
      [angleIn, speedIn, massIn].forEach(fillRange);
      $$(".presets button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.angle === state.ang)));
      cancelAnimationFrame(raf);
      if (!animate || reduced) { state.t = 1; draw(); return; }
      const start = performance.now(), dur = Math.min(1600, 500 + k.T * 140);
      const step = (now) => { state.t = Math.min(1, (now - start) / dur); draw(); if (state.t < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    let idle;
    const onInput = () => { update(false); clearTimeout(idle); idle = setTimeout(() => update(true), 260); };
    [angleIn, speedIn, massIn].forEach((el) => el.addEventListener("input", onInput));
    dragIn.addEventListener("change", () => update(true));
    $$(".presets button").forEach((b) => b.addEventListener("click", () => { angleIn.value = b.dataset.angle; update(true); }));
    const projRO = new ResizeObserver(() => draw());
    projRO.observe(svg);
    update(false);
  }

  /* =====================================================================
     2 · WAVE ON A STRING  (finite-difference wave equation)
     ===================================================================== */
  {
    const cv = $("#wave-canvas"), ctx = cv.getContext("2d");
    const N = 100, LEN = 2, DX = LEN / N, DT = 1 / 120, C_MAX = DX / DT; // c at full tension = 2.4 m/s
    let y = new Float32Array(N + 1), yOld = new Float32Array(N + 1), yNew = new Float32Array(N + 1);
    const ui = { amp: $("#w-amp"), freq: $("#w-freq"), damp: $("#w-damp"), ten: $("#w-ten") };
    const st = { mode: "osc", end: "fixed", playing: !reduced, t: 0, pulseT: -1, handTarget: 0, hand: 0, visible: false, W: 0, H: 0 };
    const p = () => ({
      A: +ui.amp.value / 100, f: +ui.freq.value,
      b: +ui.damp.value * 0.0016,
      r: Math.sqrt(+ui.ten.value / 10)
    });
    const word = (v) => (v <= 0 ? "None" : v <= 3 ? "Low" : v <= 6 ? "Medium" : "High");

    const driver = (P) => {
      if (st.mode === "osc") return P.A * Math.sin(2 * Math.PI * P.f * st.t);
      if (st.mode === "pulse") {
        if (st.pulseT < 0) return 0;
        const w = 0.5 / P.f, u = st.t - st.pulseT;
        if (u > w) { st.pulseT = -1; return 0; }
        return P.A * Math.sin((Math.PI * u) / w);
      }
      st.hand += (st.handTarget - st.hand) * 0.25; return st.hand;
    };
    const step = () => {
      const P = p(), r2 = P.r * P.r;
      yNew[0] = driver(P);
      for (let i = 1; i < N; i++) yNew[i] = (2 * y[i] - (1 - P.b) * yOld[i] + r2 * (y[i + 1] - 2 * y[i] + y[i - 1])) / (1 + P.b);
      if (st.end === "fixed") yNew[N] = 0;
      else if (st.end === "loose") yNew[N] = yNew[N - 1];
      else yNew[N] = y[N - 1] + ((P.r - 1) / (P.r + 1)) * (yNew[N - 1] - y[N]); // absorbing edge
      for (let i = 0; i <= N; i++) { if (yNew[i] > 0.6) yNew[i] = 0.6; else if (yNew[i] < -0.6) yNew[i] = -0.6; }
      const tmp = yOld; yOld = y; y = yNew; yNew = tmp;
      st.t += DT;
    };

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      st.W = cv.clientWidth; st.H = cv.clientHeight;
      cv.width = Math.round(st.W * dpr); cv.height = Math.round(st.H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const draw = () => {
      const W = st.W, H = st.H; if (!W || !H) return;
      const left = Math.min(70, W * 0.12), right = st.end === "none" ? W + 6 : W - (W < 520 ? 30 : 44);
      const mid = H / 2, scale = (H / 2 - 26) / 0.2;
      const X = (i) => left + (i / N) * (right - left), Y = (v) => mid - v * scale;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#F3F7FF"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#DCE4F5"; ctx.lineWidth = 1; ctx.beginPath();
      for (let gx = left; gx <= W; gx += (right - left) / 10) { ctx.moveTo(gx + .5, 12); ctx.lineTo(gx + .5, H - 12); }
      for (let k = -2; k <= 2; k++) { const gy = Math.round(mid + k * 0.1 * scale) + .5; ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke();
      ctx.strokeStyle = "#10234B"; ctx.globalAlpha = .35; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(left, mid); ctx.lineTo(W, mid); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      // left driver
      const y0 = Y(y[0]);
      if (st.mode === "osc") {
        ctx.fillStyle = "#10234B"; roundRect(4, mid - 46, left - 18, 92, 8); ctx.fill();
        ctx.strokeStyle = "#FFD45A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc((left - 14) / 2 + 4, mid, 11, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#C7D3EE"; ctx.fillRect(left - 16, y0 - 5, 16, 10);
      } else {
        ctx.fillStyle = "#10234B"; ctx.fillRect(left - 3, 14, 6, H - 28);
        ctx.fillStyle = "#FFD45A"; ctx.strokeStyle = "#10234B"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(left, y0, st.mode === "hand" ? 13 : 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // right end
      if (st.end === "fixed") { ctx.fillStyle = "#10234B"; roundRect(right, mid - 30, 18, 60, 4); ctx.fill(); }
      else if (st.end === "loose") {
        ctx.fillStyle = "#10234B"; ctx.fillRect(right + 8, 14, 4, H - 28);
        ctx.strokeStyle = "#10234B"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(right + 10, Y(y[N]), 7, 10, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // string
      ctx.strokeStyle = "#2154D8"; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= N; i++) { const px = X(i), py = Y(y[i]); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
      for (let i = 2; i < N; i += 2) {
        const big = i % 10 === 0;
        ctx.beginPath(); ctx.arc(X(i), Y(y[i]), big ? 5.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = big ? "#FFD45A" : "#2154D8"; ctx.fill();
        if (big) { ctx.strokeStyle = "#10234B"; ctx.lineWidth = 1.3; ctx.stroke(); }
      }
      // scale note
      ctx.fillStyle = "#56627D"; ctx.font = "12px Inter, system-ui, sans-serif"; ctx.textAlign = "right";
      ctx.fillText("Gridlines: 10 cm up and down, 20 cm along", W - 10, H - 10);
    };
    function roundRect(x, y0, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y0); ctx.arcTo(x + w, y0, x + w, y0 + h, r); ctx.arcTo(x + w, y0 + h, x, y0 + h, r); ctx.arcTo(x, y0 + h, x, y0, r); ctx.arcTo(x, y0, x + w, y0, r); ctx.closePath(); }

    const readouts = () => {
      const P = p(), v = P.r * C_MAX;
      $("#w-amp-out").textContent = `${ui.amp.value} cm`;
      $("#w-freq-out").textContent = `${fmt(P.f)} Hz`;
      $("#w-damp-out").textContent = word(+ui.damp.value);
      $("#w-ten-out").textContent = word(+ui.ten.value);
      $("#w-speed").textContent = `${fmt(v, 2)} m/s`;
      $("#w-lambda").textContent = st.mode === "osc" ? `${fmt(v / P.f, 2)} m` : "—";
      $("#w-period").textContent = st.mode === "hand" ? "—" : `${fmt(1 / P.f, 2)} s`;
      const ins = {
        fixed: "At a fixed end the wave flips upside down as it reflects. With low damping the returning waves add up, and at the right frequencies you get a standing wave.",
        loose: "At a loose end the ring slides freely, so the wave reflects the right way up.",
        none: "With no end the wave simply travels away, so you only see waves moving one way."
      }[st.end];
      $("#w-insight").textContent = `${ins} Higher tension means faster waves and longer wavelengths (v = f λ).`;
      Object.values(ui).forEach(fillRange);
    };

    let last = 0, acc = 0, loop = 0;
    const frame = (now) => {
      loop = 0;
      if (!st.playing || !st.visible) return;
      if (!last) last = now;
      acc += Math.min(0.1, (now - last) / 1000); last = now;
      let n = 0; while (acc >= DT && n < 12) { step(); acc -= DT; n++; }
      draw(); loop = requestAnimationFrame(frame);
    };
    const run = () => { if (!loop && st.playing && st.visible) { last = 0; loop = requestAnimationFrame(frame); } };
    const setPlay = (on) => {
      st.playing = on; const b = $("#wave-play");
      b.setAttribute("aria-pressed", String(on)); b.querySelector(".lbl").textContent = on ? "Pause" : "Play";
      b.querySelector("span").className = on ? "ic-pause" : "ic-play";
      if (on) run(); else { cancelAnimationFrame(loop); loop = 0; }
    };
    const reset = (warm) => {
      y.fill(0); yOld.fill(0); yNew.fill(0); st.t = 0; st.pulseT = -1; st.hand = st.handTarget = 0;
      if (warm && st.mode === "osc") for (let i = 0; i < 150; i++) step(); // open mid-use
      draw();
    };

    $$('input[name="wmode"]').forEach((r) => r.addEventListener("change", () => {
      st.mode = r.value; $("#wave-pulse").hidden = st.mode !== "pulse";
      const hand = st.mode === "hand";
      $("#wave-hint").hidden = !hand; cv.tabIndex = hand ? 0 : -1; cv.classList.toggle("is-hand", hand);
      cv.setAttribute("aria-label", hand ? "String. Use the up and down arrow keys to move the left end." : "Animated string with a travelling wave");
      reset(false); readouts(); if (!st.playing) setPlay(true);
      if (st.mode === "pulse") { st.pulseT = st.t; }
    }));
    $$('input[name="wend"]').forEach((r) => r.addEventListener("change", () => { st.end = r.value; readouts(); draw(); }));
    Object.values(ui).forEach((el) => el.addEventListener("input", readouts));
    $("#wave-play").addEventListener("click", () => setPlay(!st.playing));
    $("#wave-reset").addEventListener("click", () => { reset(false); if (st.mode === "pulse") st.pulseT = st.t; });
    $("#wave-pulse").addEventListener("click", () => { if (st.pulseT < 0) st.pulseT = st.t; if (!st.playing) setPlay(true); });
    // drag by hand
    const toVal = (e) => { const r = cv.getBoundingClientRect(), mid = r.height / 2, scale = (r.height / 2 - 26) / 0.2; return Math.max(-0.2, Math.min(0.2, (mid - (e.clientY - r.top)) / scale)); };
    let dragging = false;
    cv.addEventListener("pointerdown", (e) => { if (st.mode !== "hand") return; dragging = true; cv.setPointerCapture(e.pointerId); st.handTarget = toVal(e); if (!st.playing) setPlay(true); });
    cv.addEventListener("pointermove", (e) => { if (dragging) st.handTarget = toVal(e); });
    const end = () => { dragging = false; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("keydown", (e) => {
      if (st.mode !== "hand") return;
      if (e.key === "ArrowUp") st.handTarget = Math.min(0.2, st.handTarget + 0.03);
      else if (e.key === "ArrowDown") st.handTarget = Math.max(-0.2, st.handTarget - 0.03);
      else if (e.key === "Home" || e.key === " ") st.handTarget = 0;
      else return;
      e.preventDefault(); if (!st.playing) setPlay(true);
    });

    const waveRO = new ResizeObserver(size);
    waveRO.observe(cv);
    watchVisible(cv, (v) => { st.visible = v; if (v) run(); });
    readouts(); reset(true); setPlay(st.playing);
  }

  /* =====================================================================
     3 · DC CIRCUIT
     ===================================================================== */
  {
    const svg = $("#circ-svg");
    const ui = { v: $("#c-volt"), r1: $("#c-r1"), r2: $("#c-r2"), sw: $("#c-switch") };
    const st = { mode: "series", phase: 0, visible: false, segs: [], I: 0, I1: 0, I2: 0 };
    const NS = "http://www.w3.org/2000/svg";
    // layouts: wires, component positions and current-carrying segments (conventional current)
    const L = {
      series: {
        wire: "M100 290V60H500V290Z",
        b1: [330, 60, "top"], b2: [500, 175, "right"], amm: [300, 290],
        segs: (s) => [[100, 290, 100, 60, s.I], [100, 60, 500, 60, s.I], [500, 60, 500, 290, s.I], [500, 290, 100, 290, s.I]]
      },
      parallel: {
        wire: "M100 290V60H500V290Z M330 60V290",
        b1: [330, 175, "right"], b2: [500, 175, "right"], amm: [215, 290],
        segs: (s) => [[100, 290, 100, 60, s.I], [100, 60, 330, 60, s.I], [330, 60, 500, 60, s.I2], [330, 60, 330, 290, s.I1], [500, 60, 500, 290, s.I2], [500, 290, 330, 290, s.I2], [330, 290, 100, 290, s.I]]
      }
    };
    const solve = () => {
      const V = +ui.v.value, R1 = +ui.r1.value, R2 = +ui.r2.value, on = ui.sw.checked;
      let I = 0, I1 = 0, I2 = 0, V1 = 0, V2 = 0, Req;
      if (st.mode === "series") { Req = R1 + R2; if (on) { I = V / Req; I1 = I2 = I; V1 = I * R1; V2 = I * R2; } }
      else { Req = (R1 * R2) / (R1 + R2); if (on) { I1 = V / R1; I2 = V / R2; I = I1 + I2; V1 = V2 = V; } }
      return { V, R1, R2, on, I, I1, I2, V1, V2, P1: V1 * I1, P2: V2 * I2, Req };
    };
    const bulb = (x, y, P, label, ohm, pos) => {
      const b = Math.max(0, Math.min(1, P / 12));
      const glass = b > 0.02 ? `rgb(255,${Math.round(255 - 43 * b)},${Math.round(255 - 165 * b)})` : "#FFFFFF";
      const halo = 'style="paint-order:stroke;stroke:#F3F7FF;stroke-width:6px"';
      const tag = pos === "top"
        ? `<text x="${x}" y="${y - 40}" text-anchor="middle" font-size="20" font-weight="600" fill="#10234B" ${halo}>${label} · ${ohm} Ω</text>`
        : `<text x="${x + 32}" y="${y - 4}" font-size="20" font-weight="600" fill="#10234B" ${halo}>${label}</text><text x="${x + 32}" y="${y + 20}" font-size="18" fill="#2154D8" ${halo}>${ohm} Ω</text>`;
      return `<circle cx="${x}" cy="${y}" r="${26 + 26 * b}" fill="#FFD45A" opacity="${(0.55 * b).toFixed(2)}"/>
        <circle cx="${x}" cy="${y}" r="24" fill="${glass}" stroke="#10234B" stroke-width="3"/>
        <path d="M${x - 12} ${y + 8} L${x - 6} ${y - 8} L${x} ${y + 8} L${x + 6} ${y - 8} L${x + 12} ${y + 8}" fill="none" stroke="${b > 0.02 ? "#B88A00" : "#56627D"}" stroke-width="2.2" stroke-linejoin="round"/>
        ${tag}`;
    };
    const render = () => {
      const s = solve(), lay = L[st.mode];
      Object.assign(st, { I: s.I, I1: s.I1, I2: s.I2 });
      st.segs = lay.segs(s);
      const [ax, ay] = lay.amm;
      const swOpen = !s.on;
      svg.innerHTML = `<title>${st.mode === "series" ? "Series" : "Parallel"} circuit, ${s.V} volt battery, switch ${s.on ? "closed" : "open"}, total current ${fmt(s.I, 2)} amps</title>
        <rect width="600" height="360" fill="#F3F7FF"/>
        <path d="${lay.wire}" fill="none" stroke="#10234B" stroke-width="4" stroke-linejoin="round"/>
        <g id="c-dots"></g>
        <rect x="70" y="150" width="60" height="50" fill="#F3F7FF"/>
        <path d="M78 160H122" stroke="#10234B" stroke-width="4"/><path d="M89 178H111" stroke="#10234B" stroke-width="8"/>
        <path d="M100 150V160M100 178V200" stroke="#10234B" stroke-width="4"/>
        <text x="66" y="166" text-anchor="end" font-size="22" font-weight="700" fill="#2154D8">+</text>
        <text x="66" y="200" text-anchor="end" font-size="20" font-weight="600" fill="#10234B">${s.V} V</text>
        <rect x="160" y="40" width="90" height="40" fill="#F3F7FF"/>
        <g id="c-sw" style="cursor:pointer"><rect x="150" y="10" width="110" height="70" fill="transparent"/>
          <circle cx="170" cy="60" r="6" fill="#fff" stroke="#10234B" stroke-width="3"/><circle cx="240" cy="60" r="6" fill="#fff" stroke="#10234B" stroke-width="3"/>
          <path d="M170 60 L${swOpen ? "232 22" : "240 60"}" stroke="${swOpen ? "#2154D8" : "#10234B"}" stroke-width="5" stroke-linecap="round"/></g>
        <text x="205" y="${swOpen ? 104 : 30}" text-anchor="middle" font-size="18" fill="#56627D">${swOpen ? "open" : "switch"}</text>
        ${bulb(lay.b1[0], lay.b1[1], s.P1, "Bulb 1", s.R1, lay.b1[2])}
        ${bulb(lay.b2[0], lay.b2[1], s.P2, "Bulb 2", s.R2, lay.b2[2])}
        <circle cx="${ax}" cy="${ay}" r="20" fill="#fff" stroke="#10234B" stroke-width="3"/>
        <text x="${ax}" y="${ay + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#10234B">A</text>
        <text x="${ax}" y="${ay + 52}" text-anchor="middle" font-size="20" font-weight="600" fill="#2154D8">${fmt(s.I, 2)} A</text>`;
      $("#c-sw").addEventListener("click", () => { ui.sw.checked = !ui.sw.checked; update(); });
      dots();
      return s;
    };
    const dots = () => {
      const g = $("#c-dots"); if (!g) return;
      const gap = 30; let out = "";
      st.segs.forEach(([x1, y1, x2, y2, I]) => {
        if (I <= 0) return;
        const len = Math.hypot(x2 - x1, y2 - y1), off = (st.phase * Math.min(I, 6) * 1) % gap;
        for (let d = off; d < len; d += gap) { const f = d / len; out += `<circle cx="${(x1 + (x2 - x1) * f).toFixed(1)}" cy="${(y1 + (y2 - y1) * f).toFixed(1)}" r="5" fill="#FFD45A" stroke="#10234B" stroke-width="1.5"/>`; }
      });
      g.innerHTML = out;
    };
    const update = () => {
      st.mode = $('input[name="cmode"]:checked').value;
      const s = render();
      $("#c-volt-out").textContent = `${s.V} V`; $("#c-r1-out").textContent = `${s.R1} Ω`; $("#c-r2-out").textContent = `${s.R2} Ω`;
      [ui.v, ui.r1, ui.r2].forEach(fillRange);
      const row = (n, v, i, p) => `<tr><th scope="row">${n}</th><td>${fmt(v, 1)} V</td><td>${fmt(i, 2)} A</td><td>${fmt(p, 1)} W</td></tr>`;
      $("#c-table").innerHTML = row("Bulb 1", s.V1, s.I1, s.P1) + row("Bulb 2", s.V2, s.I2, s.P2) + row("Total", s.on ? s.V : 0, s.I, s.P1 + s.P2) +
        `<tr class="req"><th scope="row">Equivalent R</th><td colspan="3">${fmt(s.Req, 2)} Ω</td></tr>`;
      const bright = s.P1 === s.P2 ? "Both bulbs glow equally." : `Bulb ${s.P1 > s.P2 ? 1 : 2} glows brighter because it uses more power.`;
      $("#c-insight").textContent = !s.on ? "The switch is open, so the circuit is broken and no current flows."
        : s.V === 0 ? "The battery is set to 0 V, so nothing pushes the current."
        : st.mode === "series"
          ? `In series the same ${fmt(s.I, 2)} A flows through both bulbs, and the bigger resistance takes the bigger share of the voltage. ${bright}`
          : `In parallel each bulb gets the full ${s.V} V, so the smaller resistance draws more current. ${bright}`;
    };
    let loop = 0, last = 0;
    const frame = (now) => {
      if (!last) last = now; st.phase += ((now - last) / 1000) * 22; last = now;
      dots(); loop = requestAnimationFrame(frame);
    };
    watchVisible(svg, (v) => { st.visible = v; if (v && !reduced && !loop) { last = 0; loop = requestAnimationFrame(frame); } if (!v && loop) { cancelAnimationFrame(loop); loop = 0; } });
    [ui.v, ui.r1, ui.r2].forEach((el) => el.addEventListener("input", update));
    ui.sw.addEventListener("change", update);
    $$('input[name="cmode"]').forEach((r) => r.addEventListener("change", update));
    update();
  }
}
