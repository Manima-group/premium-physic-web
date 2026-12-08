/* Premium Physics · shared simulation engine
   ------------------------------------------------------------------
   Every simulation page loads this small file plus ONE simulation module.
   The engine gives each module:
     - a ready-made layout (stage, play bar, controls panel, readouts)
     - crisp canvas drawing at any screen size (device-pixel-ratio aware)
     - an animation loop that pauses when the simulation is off-screen
       or the browser tab is hidden, and respects reduced-motion settings
     - styled, accessible controls (sliders, segmented choices, toggles)
     - analytics events (sim_open, sim_interact) pushed to window.dataLayer
   A module registers itself with PP.sim("slug", mount) and is mounted
   into any element with data-sim="slug".
   ------------------------------------------------------------------ */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = { navy: "#10234B", blue: "#2154D8", yellow: "#FFD45A", tint: "#F3F7FF", line: "#DCE4F5", line2: "#C7D3EE", sky: "#CFDBFF", muted: "#56627D", text: "#33415F", white: "#FFFFFF", red: "#D64545", green: "#1E8A5A", amber: "#B88A00" };
  const modules = {};
  let uid = 0;

  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };
  const fmt = (n, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : "—");
  const fmtSI = (n, unit, d = 2) => {
    if (!Number.isFinite(n)) return "—";
    const a = Math.abs(n);
    if (a !== 0 && (a < 1e-3 || a >= 1e5)) { const e = Math.floor(Math.log10(a)); return `${(n / 10 ** e).toFixed(d)} × 10${sup(e)} ${unit}`; }
    return `${n.toFixed(a >= 100 ? 0 : a >= 10 ? 1 : d)} ${unit}`;
  };
  const sup = (e) => String(e).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] || (c === "-" ? "⁻" : c)).join("");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const track = (event, params = {}) => { (window.dataLayer = window.dataLayer || []).push({ event, ...params }); };

  /* ---------- controls ---------- */
  const fill = (inp) => inp.style.setProperty("--p", `${((inp.value - inp.min) / (inp.max - inp.min)) * 100}%`);
  function slider(o) {
    const id = `pp-${o.key || "s"}-${++uid}`;
    const out = el("output", { for: id });
    const inp = el("input", { type: "range", id, min: o.min, max: o.max, step: o.step ?? 1, value: o.value });
    const show = (v) => (o.format ? o.format(+v) : `${v}${o.unit ? " " + o.unit : ""}`);
    const sync = () => { out.textContent = show(inp.value); fill(inp); };
    inp.addEventListener("input", () => { sync(); o.onInput && o.onInput(+inp.value); });
    sync();
    const wrap = el("div", { class: "ctrl" }, el("div", { class: "ctrl-row" }, el("label", { for: id, text: o.label }), out), inp, o.help ? el("p", { class: "help", text: o.help }) : null);
    return { el: wrap, input: inp, get value() { return +inp.value; }, set(v) { inp.value = v; sync(); }, setDisabled(d) { inp.disabled = d; wrap.classList.toggle("is-off", d); } };
  }
  function seg(o) {
    const name = `pp-${o.key || "g"}-${++uid}`;
    const box = el("div", { class: "seg" });
    o.options.forEach(([val, label]) => {
      const id = `${name}-${val}`;
      const r = el("input", { type: "radio", name, id, value: val, checked: String(val) === String(o.value) });
      r.addEventListener("change", () => o.onChange && o.onChange(val));
      box.append(r, el("label", { for: id, text: label }));
    });
    return { el: el("fieldset", { class: "seg-wrap" }, el("legend", { text: o.legend }), box), get value() { return box.querySelector("input:checked").value; }, set(v) { const r = box.querySelector(`input[value="${v}"]`); if (r) r.checked = true; } };
  }
  function toggle(o) {
    const id = `pp-t-${++uid}`;
    const inp = el("input", { type: "checkbox", id, checked: !!o.checked });
    inp.addEventListener("change", () => o.onChange && o.onChange(inp.checked));
    return { el: el("div", { class: "ctrl ctrl-toggle" }, el("label", { class: "switch", for: id }, inp, el("span", { class: "switch-ui", "aria-hidden": "true" }), el("span", { text: o.label }))), get checked() { return inp.checked; }, set(v) { inp.checked = v; } };
  }
  function button(label, onClick, cls = "") { return el("button", { type: "button", class: `sbtn ${cls}`.trim(), onclick: onClick, text: label }); }
  function readouts(items) {
    const box = el("dl", { class: "mini-read", "aria-live": "polite" });
    const dds = {};
    items.forEach(([key, label]) => { dds[key] = el("dd", { text: "—" }); box.append(el("div", {}, el("dt", { text: label }), dds[key])); });
    return { el: box, set(key, text) { if (dds[key] && dds[key].textContent !== text) dds[key].textContent = text; } };
  }

  /* ---------- canvas stage: crisp at any size, redraws on resize ---------- */
  function stage(host, { label = "Simulation", height } = {}) {
    const c = el("canvas", { role: "img", "aria-label": label });
    host.append(c);
    if (height) host.style.height = height;
    const ctx = c.getContext("2d");
    const s = { canvas: c, ctx, W: 0, H: 0, onResize: null, draw: null };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      s.W = c.clientWidth; s.H = c.clientHeight;
      c.width = Math.round(s.W * dpr); c.height = Math.round(s.H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.onResize && s.onResize(s.W, s.H);
      s.draw && s.draw();
    };
    const ro = new ResizeObserver(size); ro.observe(c);
    s.font = (px, w = 500) => { ctx.font = `${w} ${px}px Inter, system-ui, sans-serif`; };
    s.label = (txt, x, y, { align = "left", color = COLORS.navy, px = 13, weight = 500, halo = COLORS.white } = {}) => {
      s.font(px, weight); ctx.textAlign = align; ctx.textBaseline = "middle";
      if (halo) { ctx.lineWidth = 4; ctx.strokeStyle = halo; ctx.lineJoin = "round"; ctx.strokeText(txt, x, y); }
      ctx.fillStyle = color; ctx.fillText(txt, x, y);
    };
    s.arrow = (x1, y1, x2, y2, color, w = 3, head = 10) => {
      const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 1) return;
      const h = Math.min(head, len * 0.6);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)); ctx.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
    };
    s.grid = (step = 40, color = COLORS.line) => {
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = step; x < s.W; x += step) { ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, s.H); }
      for (let y = step; y < s.H; y += step) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(s.W, Math.round(y) + 0.5); }
      ctx.stroke();
    };
    s.clear = (bg = COLORS.tint) => { ctx.fillStyle = bg; ctx.fillRect(0, 0, s.W, s.H); };
    s.pointer = (handlers) => { // drag support for mouse, touch and pen
      let drag = false;
      const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      c.addEventListener("pointerdown", (e) => { const [x, y] = pos(e); if (handlers.down && handlers.down(x, y) !== false) { drag = true; c.setPointerCapture(e.pointerId); c.classList.add("is-dragging"); e.preventDefault(); } });
      c.addEventListener("pointermove", (e) => { const [x, y] = pos(e); if (drag) handlers.move && handlers.move(x, y); else if (handlers.hover) c.style.cursor = handlers.hover(x, y) ? "grab" : ""; });
      const end = () => { if (drag) { drag = false; c.classList.remove("is-dragging"); handlers.up && handlers.up(); } };
      c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
      c.style.touchAction = handlers.touchAction || "pan-y";
    };
    requestAnimationFrame(size);
    return s;
  }

  /* ---------- animation loop: fixed physics step, pauses off-screen ---------- */
  function loop(target, step, render, { dt = 1 / 120, autoplay = true, maxSteps = 12 } = {}) {
    const L = { playing: autoplay && !reduced, visible: false, t: 0, raf: 0, last: 0, acc: 0, onState: null };
    const frame = (now) => {
      L.raf = 0;
      if (!L.playing || !L.visible || document.hidden) return;
      if (!L.last) L.last = now;
      L.acc += Math.min(0.1, (now - L.last) / 1000); L.last = now;
      let n = 0; while (L.acc >= dt && n < maxSteps) { step(dt); L.t += dt; L.acc -= dt; n++; }
      if (n >= maxSteps) L.acc = 0;
      render(); L.raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!L.raf && L.playing && L.visible && !document.hidden) { L.last = 0; L.raf = requestAnimationFrame(frame); } };
    L.play = () => { L.playing = true; kick(); L.onState && L.onState(true); };
    L.pause = () => { L.playing = false; if (L.raf) cancelAnimationFrame(L.raf); L.raf = 0; L.onState && L.onState(false); };
    L.toggle = () => (L.playing ? L.pause() : L.play());
    L.step = (n = 1) => { for (let i = 0; i < n; i++) { step(dt); L.t += dt; } render(); };
    const io = new IntersectionObserver((es) => es.forEach((e) => { L.visible = e.isIntersecting; if (L.visible) kick(); }), { rootMargin: "80px" });
    io.observe(target);
    document.addEventListener("visibilitychange", kick);
    return L;
  }
  function playButton(L) {
    const b = el("button", { type: "button", class: "sbtn sbtn-dark", "aria-pressed": "true" }, el("span", { class: "ic-pause", "aria-hidden": "true" }), el("span", { class: "lbl", text: "Pause" }));
    const sync = (on) => { b.setAttribute("aria-pressed", String(on)); b.firstChild.className = on ? "ic-pause" : "ic-play"; b.lastChild.textContent = on ? "Pause" : "Play"; };
    b.addEventListener("click", () => L.toggle());
    L.onState = sync; sync(L.playing);
    return b;
  }

  /* ---------- layout scaffold shared by every simulation ---------- */
  function scaffold(root, { stageHeight = "clamp(300px,36vw,440px)", stageLabel } = {}) {
    root.classList.add("lab", "lab-wide", "pp-sim");
    const fig = el("div", { class: "fig fig-stage" });
    fig.style.height = stageHeight;
    const bar = el("div", { class: "sim-bar" });
    const panel = el("div", { class: "lab-panel lab-panel-grid" });
    const note = el("p", { class: "insight sim-note", "aria-live": "polite" });
    root.append(el("div", { class: "lab-graph" }, fig, bar), panel);
    panel.after(el("div", { class: "sim-note-wrap" }, note));
    return { root, fig, bar, panel, note, stage: (opts = {}) => stage(fig, { label: stageLabel, ...opts }) };
  }

  /* ---------- registry + auto-mount ---------- */
  const mount = (root) => {
    const slug = root.dataset.sim, fn = modules[slug];
    if (!fn || root.dataset.mounted) return;
    root.dataset.mounted = "1";
    const ui = scaffold(root, { stageLabel: root.dataset.label || slug, stageHeight: root.dataset.height });
    try { fn(ui); } catch (err) { console.error(`[sim ${slug}]`, err); ui.note.textContent = "This simulation could not start in your browser."; }
    track("sim_open", { sim: slug });
    let first = true;
    root.addEventListener("input", () => { if (first) { first = false; track("sim_interact", { sim: slug }); } }, { passive: true });
  };
  const PP = {
    COLORS, reduced, el, fmt, fmtSI, clamp, track, slider, seg, toggle, button, readouts, stage, loop, playButton,
    sim(slug, fn) { modules[slug] = fn; document.querySelectorAll(`[data-sim="${slug}"]`).forEach(mount); }
  };
  window.PP = PP;
})();
