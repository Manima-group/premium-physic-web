/* Premium Physics · wave-on-a-string simulation (self-contained; runs only if its markup is on the page) */
(() => {
  if (!document.getElementById("wave-canvas")) return;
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

})();
