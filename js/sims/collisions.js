/* Collision lab: two carts on a frictionless track, elastic to perfectly inelastic */
PP.sim("collisions", (ui) => {
  const { COLORS: C, fmt, el } = PP;
  const S = ui.stage({ label: "Two carts on a track" });
  const TRACK = 10; // metres shown
  const st = { m1: 2, m2: 1, u1: 3, u2: -1, e: 1, x1: 2, x2: 7, v1: 0, v2: 0, hit: false, done: false };
  const w = (m) => 0.5 + 0.22 * Math.sqrt(m); // cart width in m
  const reset = () => { Object.assign(st, { x1: 2, x2: 7, v1: st.u1, v2: st.u2, hit: false, done: false }); draw(); table(); if (!L.playing) L.play(); };
  const step = (dt) => {
    if (st.done) return;
    st.x1 += st.v1 * dt; st.x2 += st.v2 * dt;
    const gap = st.x2 - w(st.m2) / 2 - (st.x1 + w(st.m1) / 2);
    if (gap <= 0 && st.v1 - st.v2 > 0) {
      const { m1, m2, e } = st, p = m1 * st.v1 + m2 * st.v2;
      const n1 = (p + m2 * e * (st.v2 - st.v1)) / (m1 + m2), n2 = (p + m1 * e * (st.v1 - st.v2)) / (m1 + m2);
      st.v1 = n1; st.v2 = n2; st.hit = true; table();
      const fix = -gap / 2; st.x1 -= fix; st.x2 += fix;
    }
    if (st.x1 < -2 || st.x2 > TRACK + 2 || (st.x1 > TRACK + 1 && st.x2 > TRACK + 1) || (st.x1 < -1 && st.x2 < -1)) { st.done = true; setTimeout(() => L.pause(), 0); }
  };
  const draw = () => {
    if (!S.W) return;
    const { ctx } = S, pad = 24, sc = (S.W - 2 * pad) / TRACK, ground = S.H * 0.62;
    S.clear(); S.grid(40);
    ctx.fillStyle = C.navy; ctx.fillRect(0, ground, S.W, 6);
    for (let i = 0; i <= TRACK; i++) { const x = pad + i * sc; ctx.fillStyle = C.muted; ctx.fillRect(x, ground + 6, 1, 8); S.label(`${i} m`, x, ground + 24, { align: "center", px: 11, color: C.muted, halo: null }); }
    const cart = (x, m, v, col, name) => {
      const cw = w(m) * sc, ch = 26 + 14 * Math.sqrt(m), cx = pad + x * sc;
      ctx.fillStyle = col; ctx.strokeStyle = C.navy; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - cw / 2, ground - ch - 8, cw, ch, 6) : ctx.rect(cx - cw / 2, ground - ch - 8, cw, ch); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.navy; [cx - cw / 4, cx + cw / 4].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, ground - 4, 5, 0, 7); ctx.fill(); });
      S.label(`${name} · ${fmt(m, 1)} kg`, cx, ground - ch / 2 - 8, { align: "center", px: 12, weight: 600, color: col === C.navy ? "#fff" : C.navy, halo: null });
      if (Math.abs(v) > 0.01) { S.arrow(cx, ground - ch - 22, cx + v * 18, ground - ch - 22, C.blue, 3); S.label(`${fmt(v, 2)} m/s`, cx + v * 9, ground - ch - 40, { align: "center", px: 12, color: C.blue }); }
    };
    cart(st.x1, st.m1, st.v1, C.yellow, "A"); cart(st.x2, st.m2, st.v2, C.navy, "B");
    // centre of mass marker
    const xc = (st.m1 * st.x1 + st.m2 * st.x2) / (st.m1 + st.m2), px = pad + xc * sc;
    ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 6, ground + 40); ctx.lineTo(px + 6, ground + 52); ctx.moveTo(px + 6, ground + 40); ctx.lineTo(px - 6, ground + 52); ctx.stroke();
    S.label("centre of mass", px, ground + 64, { align: "center", px: 11, color: C.muted, halo: null });
    if (st.done) S.label("Press Restart to run it again", S.W - 14, 18, { align: "right", color: C.muted });
  };
  const L = PP.loop(ui.root, step, draw, { dt: 1 / 240 });
  ui.bar.append(PP.playButton(L), PP.button("Restart", reset, "sbtn-yellow"));
  const mk = (label, key, min, max, stp, unit) => PP.slider({ label, min, max, step: stp, value: st[key], format: (v) => `${v.toFixed(1)} ${unit}`, onInput: (v) => { st[key] = v; resetQuiet(); } });
  const resetQuiet = () => { Object.assign(st, { x1: 2, x2: 7, v1: st.u1, v2: st.u2, hit: false, done: false }); L.pause(); draw(); table(); };
  ui.panel.append(mk("Mass of A", "m1", 0.5, 5, 0.5, "kg").el, mk("Velocity of A", "u1", -4, 6, 0.5, "m/s").el,
    PP.slider({ label: "Elasticity", min: 0, max: 1, step: 0.05, value: st.e, format: (v) => (v === 1 ? "Elastic" : v === 0 ? "Sticks together" : `${Math.round(v * 100)}%`), onInput: (v) => { st.e = v; resetQuiet(); } }).el,
    mk("Mass of B", "m2", 0.5, 5, 0.5, "kg").el, mk("Velocity of B", "u2", -6, 4, 0.5, "m/s").el);
  const tbl = el("table", { class: "meter" });
  const wrap = el("div", { class: "scroll sim-table" }, tbl);
  ui.panel.append(wrap);
  function table() {
    const p0 = st.m1 * st.u1 + st.m2 * st.u2, k0 = 0.5 * st.m1 * st.u1 ** 2 + 0.5 * st.m2 * st.u2 ** 2;
    const p1 = st.m1 * st.v1 + st.m2 * st.v2, k1 = 0.5 * st.m1 * st.v1 ** 2 + 0.5 * st.m2 * st.v2 ** 2;
    tbl.innerHTML = `<thead><tr><th></th><th>Velocity A</th><th>Velocity B</th><th>Momentum</th><th>Kinetic energy</th></tr></thead><tbody>
      <tr><th scope="row">Before</th><td>${fmt(st.u1, 2)} m/s</td><td>${fmt(st.u2, 2)} m/s</td><td>${fmt(p0, 2)} kg·m/s</td><td>${fmt(k0, 2)} J</td></tr>
      <tr><th scope="row">After</th><td>${st.hit ? fmt(st.v1, 2) + " m/s" : "—"}</td><td>${st.hit ? fmt(st.v2, 2) + " m/s" : "—"}</td><td>${st.hit ? fmt(p1, 2) + " kg·m/s" : "—"}</td><td>${st.hit ? fmt(k1, 2) + " J" : "—"}</td></tr></tbody>`;
    ui.note.textContent = !st.hit ? (st.u1 - st.u2 <= 0 ? "These carts are moving apart, so they will never collide. Make A faster than B." : "Momentum is always conserved in a collision. Kinetic energy is conserved only when the collision is elastic.")
      : `Momentum before and after: ${fmt(p0, 2)} and ${fmt(p1, 2)} kg·m/s, so it is conserved. ${st.e < 1 ? `${fmt(k0 - k1, 2)} J of kinetic energy turned into heat and sound.` : "Kinetic energy is also conserved, so this collision is elastic."}`;
  }
  S.draw = draw; resetQuiet();
});
