/* Premium Physics · page behaviour
   Content comes from js/config.js. You should not need to edit this file. */
{
  const C = window.SITE_CONFIG || {};
  const WA = C.whatsapp || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- WhatsApp links ---------- */
  const waLink = (msg) => `https://wa.me/${String(WA.number || "").replace(/\D/g, "")}?text=${encodeURIComponent(msg || WA.defaultMessage || "")}`;
  const courseMsg = (name) => (WA.courseMessage || WA.defaultMessage || "").replace("{course}", name);
  const batchMsg = (name) => (WA.batchMessage || WA.defaultMessage || "").replace("{batch}", name);

  /* ---------- small inline drawings ---------- */
  const COURSE_ART = {
    jee: `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><pattern id="g1" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#DCE4F5"/></pattern></defs>
      <rect width="320" height="200" fill="url(#g1)"/>
      <path d="M40 168 L280 168 L280 58 Z" fill="#CFDBFF" stroke="#10234B" stroke-width="1.6"/>
      <path d="M86 168 A46 46 0 0 0 82.7 150.7" fill="none" stroke="#2154D8" stroke-width="1.4"/>
      <text x="92" y="160" font-size="14" font-style="italic" fill="#2154D8" font-family="Source Serif 4, serif">θ</text>
      <g transform="rotate(-24.6 178 113)"><rect x="152" y="87" width="52" height="34" rx="3" fill="#10234B"/></g>
      <path d="M182 112 V166" stroke="#2154D8" stroke-width="2"/><path d="M177 158 l5 10 5-10" fill="#2154D8"/>
      <path d="M170 92 L150 48" stroke="#10234B" stroke-width="2"/><path d="M146 57 l3-10 7 8" fill="#10234B"/>
      <path d="M205 96 L242 79" stroke="#B88A00" stroke-width="2"/><circle cx="246" cy="77" r="5" fill="#FFD45A" stroke="#10234B" stroke-width="1.3"/>
      <text x="190" y="160" font-size="13" fill="#10234B" font-family="Inter, sans-serif">mg</text>
      <text x="124" y="52" font-size="13" fill="#10234B" font-family="Inter, sans-serif">N</text></svg>`,
    neet: `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><pattern id="g2" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#DCE4F5"/></pattern></defs>
      <rect width="320" height="200" fill="url(#g2)"/>
      <path d="M20 120H300" stroke="#10234B" stroke-width="1.2" stroke-dasharray="4 5"/>
      <path d="M160 40 C178 80 178 160 160 200 C142 160 142 80 160 40Z" transform="translate(0 -20)" fill="#CFDBFF" stroke="#10234B" stroke-width="1.6"/>
      <path d="M70 120V78" stroke="#10234B" stroke-width="3"/><path d="M64 84l6-10 6 10" fill="#10234B"/>
      <path d="M70 78 L160 78 L262 154" fill="none" stroke="#2154D8" stroke-width="1.8"/>
      <path d="M70 78 L262 154" fill="none" stroke="#2154D8" stroke-width="1.8" opacity=".55"/>
      <path d="M262 120V154" stroke="#B88A00" stroke-width="3"/><path d="M256 148l6 10 6-10" fill="#B88A00"/>
      <circle cx="118" cy="120" r="4" fill="#FFD45A" stroke="#10234B"/><circle cx="202" cy="120" r="4" fill="#FFD45A" stroke="#10234B"/>
      <text x="112" y="140" font-size="13" fill="#10234B" font-family="Inter, sans-serif">F</text><text x="196" y="140" font-size="13" fill="#10234B" font-family="Inter, sans-serif">F</text></svg>`,
    ap: `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><pattern id="g3" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#DCE4F5"/></pattern></defs>
      <rect width="320" height="200" fill="url(#g3)"/>
      <g fill="none" stroke="#2154D8" stroke-width="1.5">
        <path d="M118 100 C150 40 170 40 202 100"/><path d="M118 100 C150 160 170 160 202 100"/>
        <path d="M118 100 C140 4 180 4 202 100"/><path d="M118 100 C140 196 180 196 202 100"/>
        <path d="M118 100 H202"/><path d="M118 100 C90 70 60 60 26 62"/><path d="M118 100 C90 130 60 140 26 138"/>
        <path d="M202 100 C230 70 260 60 294 62"/><path d="M202 100 C230 130 260 140 294 138"/></g>
      <circle cx="118" cy="100" r="17" fill="#FFD45A" stroke="#10234B" stroke-width="1.6"/><path d="M110 100h16M118 92v16" stroke="#10234B" stroke-width="2"/>
      <circle cx="202" cy="100" r="17" fill="#10234B"/><path d="M194 100h16" stroke="#fff" stroke-width="2"/></svg>`
  };
  const BATCH_ICON = {
    "one-on-one": `<svg class="batch-icon" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#F3F7FF" stroke="#C7D3EE"/><circle cx="28" cy="28" r="9" fill="#FFD45A" stroke="#10234B" stroke-width="1.6"/><circle cx="28" cy="28" r="18" fill="none" stroke="#2154D8" stroke-width="1.4" stroke-dasharray="2 4"/></svg>`,
    "micro-groups": `<svg class="batch-icon" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#F3F7FF" stroke="#C7D3EE"/><circle cx="28" cy="28" r="6" fill="#FFD45A" stroke="#10234B" stroke-width="1.6"/><g fill="#fff" stroke="#2154D8" stroke-width="1.6"><circle cx="28" cy="13" r="4"/><circle cx="41" cy="33" r="4"/><circle cx="15" cy="33" r="4"/></g><path d="M28 17v5M37.5 31l-4-2M18.5 31l4-2" stroke="#2154D8" stroke-width="1.4"/></svg>`,
    revision: `<svg class="batch-icon" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#F3F7FF" stroke="#C7D3EE"/><path d="M40 22a13 13 0 1 0 1.5 11" fill="none" stroke="#2154D8" stroke-width="1.8" stroke-linecap="round"/><path d="M41 14v9h-9" fill="none" stroke="#2154D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="28" r="5" fill="#FFD45A" stroke="#10234B" stroke-width="1.6"/></svg>`
  };
  const ARROW = `<span class="circ" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7h10M8 3l4 4-4 4" fill="none" stroke="#2154D8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

  /* ---------- courses ---------- */
  const courseList = $("#course-list");
  if (courseList && Array.isArray(C.courses)) {
    courseList.innerHTML = C.courses.map((c) => `
      <article class="course" id="course-${esc(c.id)}">
        <div class="course-art">${COURSE_ART[c.id] || COURSE_ART.jee}</div>
        <div class="course-body">
          <span class="c-label">${esc(c.label)}</span>
          <h3>${esc(c.name)}</h3>
          <p>${esc(c.summary)}</p>
          <ul class="covers">${(c.covers || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <div class="course-foot">
            <a class="text-link" href="${esc(waLink(courseMsg(c.name)))}" target="_blank" rel="noopener" aria-label="Enquire about ${esc(c.name)} on WhatsApp">${ARROW}Enquire about this course</a>
          </div>
        </div>
      </article>`).join("");
  }

  /* ---------- batches ---------- */
  const batchList = $("#batch-list");
  if (batchList && Array.isArray(C.batches)) {
    const fields = [["fee", "Fees"], ["timings", "Timings"], ["batchSize", "Batch size"], ["mode", "Format"]];
    batchList.innerHTML = C.batches.map((b, i) => {
      const rows = fields.filter(([k]) => String(b[k] || "").trim()).map(([k, l]) => `<div><dt>${l}</dt><dd>${esc(b[k])}</dd></div>`).join("");
      return `<li class="batch" id="batch-${esc(b.id)}">
        ${BATCH_ICON[b.id] || BATCH_ICON["one-on-one"]}
        <span class="batch-tag">Option ${["one", "two", "three", "four", "five"][i] || i + 1}</span>
        <h3>${esc(b.name)}</h3>
        <p>${esc(b.summary)}</p>
        ${rows ? `<dl>${rows}</dl>` : ""}
        <a class="text-link" href="${esc(waLink(batchMsg(b.name)))}" target="_blank" rel="noopener" aria-label="Ask about schedules and fees for ${esc(b.name)}">Ask about schedules and fees <span aria-hidden="true">→</span></a>
      </li>`;
    }).join("");
  }

  /* ---------- all general WhatsApp buttons ---------- */
  $$("[data-wa]").forEach((a) => { a.href = waLink(WA.defaultMessage); });
  const msgText = $("#msg-text"); if (msgText && WA.defaultMessage) msgText.textContent = WA.defaultMessage;
  const waNum = $("#wa-number");
  if (waNum) { if (WA.showNumber === false) waNum.textContent = "Message on WhatsApp"; else if (WA.display) waNum.textContent = WA.display; }
  const callNote = $("#call-note"); if (callNote && WA.callNote !== undefined) callNote.textContent = WA.callNote;
  if (WA.approvedForLaunch !== true) console.info("[Premium Physics] WhatsApp number not yet marked approved for public launch (SITE_CONFIG.whatsapp.approvedForLaunch).");

  /* ---------- address ---------- */
  const B = C.business || {};
  const addrText = [B.locality, [B.state, B.postcode].filter(Boolean).join(" "), B.country].filter(Boolean).join(", ");
  if (addrText) { const a = $("#addr"); if (a) a.textContent = addrText; const f = $(".foot-addr"); if (f) f.textContent = addrText; }

  /* ---------- faculty ---------- */
  const F = C.faculty || {};
  if (Array.isArray(F.formerRoles) && F.formerRoles.length) $("#role-list").innerHTML = F.formerRoles.map((r) => `<li>${esc(r)}</li>`).join("");
  const iitm = $("#fac-iitm");
  if (iitm && F.iitMadras && F.iitMadras.confirmed === true && String(F.iitMadras.text || "").trim()) { iitm.textContent = F.iitMadras.text; iitm.hidden = false; }

  /* ---------- portrait: photo if configured, illustration otherwise ---------- */
  const ILLUSTRATION = `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a swinging pendulum, a projectile path and a wave, shown until the faculty photo is added">
    <defs><pattern id="pg" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#DCE4F5"/></pattern>
    <linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F7FF"/><stop offset="1" stop-color="#E3EBFF"/></linearGradient></defs>
    <rect width="400" height="500" fill="url(#pbg)"/><rect width="400" height="500" fill="url(#pg)"/>
    <circle cx="200" cy="250" r="150" fill="#fff" stroke="#C7D3EE"/>
    <path d="M150 60h100" stroke="#10234B" stroke-width="3" stroke-linecap="round"/>
    <g stroke="#10234B" stroke-width="1.2"><path d="M158 60l-8 -10M174 60l-8 -10M190 60l-8 -10M206 60l-8 -10M222 60l-8 -10M238 60l-8 -10"/></g>
    <path d="M200 60V300" stroke="#10234B" stroke-width="1" stroke-dasharray="4 6" opacity=".5"/>
    <path d="M200 60L296 276" stroke="#10234B" stroke-width="2"/>
    <path d="M200 300 A240 240 0 0 0 296 276" fill="none" stroke="#2154D8" stroke-width="1.6" stroke-dasharray="3 6"/>
    <path d="M200 300 A240 240 0 0 1 104 276" fill="none" stroke="#2154D8" stroke-width="1.6" stroke-dasharray="3 6"/>
    <circle cx="104" cy="276" r="20" fill="none" stroke="#2154D8" stroke-width="1.2" stroke-dasharray="3 4" opacity=".7"/>
    <path d="M200 120 A60 60 0 0 0 224 115" fill="none" stroke="#2154D8" stroke-width="1.6"/>
    <text x="208" y="146" font-size="22" font-style="italic" fill="#2154D8" font-family="Source Serif 4, Georgia, serif">θ</text>
    <circle cx="296" cy="276" r="26" fill="#FFD45A" stroke="#10234B" stroke-width="2"/>
    <circle cx="288" cy="268" r="7" fill="#fff" opacity=".6"/>
    <path d="M296 302V360" stroke="#10234B" stroke-width="2"/><path d="M290 352l6 12 6-12" fill="#10234B"/>
    <text x="306" y="352" font-size="16" font-style="italic" fill="#10234B" font-family="Source Serif 4, Georgia, serif">mg</text>
    <path d="M284 250L258 192" stroke="#2154D8" stroke-width="2"/><path d="M252 199l3-12 10 8" fill="#2154D8"/>
    <text x="244" y="222" font-size="16" font-style="italic" fill="#2154D8" font-family="Source Serif 4, Georgia, serif">T</text>
    <path d="M0 440 C50 410,90 410,135 440 S220 470,265 440 S350 410,400 440" fill="none" stroke="#2154D8" stroke-width="2.2"/>
    <path d="M0 440H400" stroke="#10234B" stroke-width="1" opacity=".35"/>
    <path d="M20 400 Q90 330 160 400" fill="none" stroke="#10234B" stroke-width="1.4" stroke-dasharray="2 5" stroke-linecap="round"/>
    <circle cx="90" cy="365" r="5" fill="#10234B"/>
  </svg>`;
  const media = $("#portrait-media");
  if (media) {
    const P = F.photo || {};
    const src = String(P.src || "").trim();
    if (src) {
      const img = new Image();
      img.alt = P.alt || F.name || "Faculty photo";
      img.decoding = "async";
      img.style.objectPosition = P.focalPoint || "50% 30%";
      img.onerror = () => { media.innerHTML = ILLUSTRATION; };
      img.src = src;
      media.appendChild(img);
    } else media.innerHTML = ILLUSTRATION;
  }

  /* ---------- hero paper ribbons (seeded so they look the same every load) ---------- */
  const rib = $("#ribbons");
  if (rib) {
    let seed = 20240917;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const W = 1440, H = 220;
    const edge = (base, amp, freq, ph, tilt, jag) => {
      const pts = [];
      for (let x = -10; x <= W + 10; x += 9) {
        const y = base + amp * Math.sin((x / W) * Math.PI * 2 * freq + ph) + tilt * (x / W) + (rnd() - 0.5) * jag;
        pts.push([x, y]);
      }
      return pts;
    };
    const poly = (pts, dy = 0) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${(y + dy).toFixed(1)}`).join("L")}L${W + 10} ${H}L-10 ${H}Z`;
    const layers = [
      { base: 96, amp: 26, freq: 1.1, ph: 0.6, tilt: -60, fill: "#CFDBFF" },
      { base: 118, amp: 22, freq: 1.4, ph: 2.2, tilt: -40, fill: "#2154D8" },
      { base: 148, amp: 18, freq: 1.2, ph: 4.0, tilt: -30, fill: "url(#hatch)" , solid: "#10234B"},
      { base: 182, amp: 12, freq: 1.6, ph: 1.0, tilt: 10, fill: "#F3F7FF" }
    ];
    const paths = layers.map((L) => {
      const p = edge(L.base, L.amp, L.freq, L.ph, L.tilt, 5);
      const paper = p.map(([x, y]) => [x, y - 3 - rnd() * 4]);
      return `<path d="${poly(p, -9)}" fill="rgba(16,35,75,.10)"/>
              <path d="${poly(paper)}" fill="#FFFFFF"/>
              ${L.solid ? `<path d="${poly(p)}" fill="${L.solid}"/>` : ""}
              <path d="${poly(p)}" fill="${L.fill}"/>`;
    }).join("");
    rib.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs>
      <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#10234B"/><path d="M0 0V6" stroke="#1B3366" stroke-width="2"/></pattern></defs>${paths}</svg>`;
  }

  /* ---------- mobile menu ---------- */
  const menuBtn = $(".menu-btn"), menu = $("#site-menu");
  const setMenu = (open) => { menuBtn.setAttribute("aria-expanded", String(open)); menu.classList.toggle("open", open); $(".menu-label").textContent = open ? "Close" : "Menu"; };
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
    const mq = window.matchMedia("(min-width: 981px)");
    const onMq = () => { if (mq.matches) setMenu(false); };
    mq.addEventListener ? mq.addEventListener("change", onMq) : mq.addListener(onMq);
  }

  /* ---------- projectile lab ---------- */
  const G = 9.8, X_MAX = 95, Y_MAX = 48;
  const svg = $("#proj-svg"), angleIn = $("#angle"), speedIn = $("#speed");
  const state = { ang: +angleIn.value, v: +speedIn.value, t: 1 };
  const calc = (ang, v) => {
    const r = (ang * Math.PI) / 180;
    return { R: (v * v * Math.sin(2 * r)) / G, H: (v * Math.sin(r)) ** 2 / (2 * G), T: (2 * v * Math.sin(r)) / G, r };
  };
  const fmt = (n, d = 1) => n.toFixed(d);
  let raf = 0;

  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    const narrow = W < 520;
    const m = { l: narrow ? 38 : 50, r: 18, t: 22, b: narrow ? 42 : 46 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const sx = (x) => m.l + (x / X_MAX) * pw, sy = (y) => m.t + ph - (y / Y_MAX) * ph;
    const { ang, v } = state; const k = calc(ang, v);
    const curve = (a) => { const c = calc(a, v); let d = ""; for (let i = 0; i <= 60; i++) { const t = (c.T * i) / 60; const x = v * Math.cos(c.r) * t, y = v * Math.sin(c.r) * t - 0.5 * G * t * t; d += `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(Math.max(0, y)).toFixed(1)}`; } return d; };
    const xs = []; for (let x = 0; x <= 90; x += narrow ? 20 : 10) xs.push(x);
    const ys = []; for (let y = 0; y <= 40; y += 10) ys.push(y);
    // ball position along flight (state.t from 0 to 1)
    const tt = k.T * state.t, bx = v * Math.cos(k.r) * tt, by = Math.max(0, v * Math.sin(k.r) * tt - 0.5 * G * tt * tt);
    const lx = sx(k.R), apX = sx(k.R / 2), apY = sy(k.H);
    const rAnchor = lx > W - 90 ? "end" : "middle";
    const hLabelLeft = apX > W - 120;
    svg.innerHTML = `<title>Projectile launched at ${ang} degrees and ${v} metres per second lands ${fmt(k.R)} metres away</title>
      <g stroke="#DCE4F5" stroke-width="1">${xs.map((x) => `<path d="M${sx(x)} ${m.t}V${m.t + ph}"/>`).join("")}${ys.map((y) => `<path d="M${m.l} ${sy(y)}H${m.l + pw}"/>`).join("")}</g>
      <g font-size="12" fill="#56627D">${xs.map((x) => `<text x="${sx(x)}" y="${m.t + ph + 18}" text-anchor="middle">${x}</text>`).join("")}${ys.slice(1).map((y) => `<text x="${m.l - 8}" y="${sy(y) + 4}" text-anchor="end">${y}</text>`).join("")}</g>
      <text x="${m.l + pw}" y="${H - 6}" text-anchor="end" font-size="12" fill="#56627D">Distance (m)</text>
      <text x="${m.l - (narrow ? 26 : 36)}" y="${m.t + 4}" font-size="12" fill="#56627D">m</text>
      <path d="M${m.l} ${sy(0)}H${m.l + pw}" stroke="#10234B" stroke-width="1.5"/>
      ${ang !== 45 ? `<path d="${curve(45)}" fill="none" stroke="#2154D8" stroke-width="1.3" stroke-dasharray="3 5" opacity=".55"/><text x="${sx(calc(45, v).R / 2)}" y="${sy(calc(45, v).H) - 8}" text-anchor="middle" font-size="12" fill="#2154D8" opacity=".85" style="paint-order:stroke;stroke:#F3F7FF;stroke-width:4px">45°</text>` : ""}
      <path d="${curve(ang)}" fill="none" stroke="#2154D8" stroke-width="3" stroke-linecap="round"/>
      <path d="M${apX} ${apY}V${sy(0)}" stroke="#10234B" stroke-width="1" stroke-dasharray="2 4" opacity=".6"/>
      <text x="${hLabelLeft ? apX - 8 : apX + 8}" y="${(apY + sy(0)) / 2}" text-anchor="${hLabelLeft ? "end" : "start"}" font-size="12.5" fill="#10234B" style="paint-order:stroke;stroke:#F3F7FF;stroke-width:4px">H ${fmt(k.H)} m</text>
      <g transform="translate(${sx(0)} ${sy(0)}) rotate(${-ang})"><rect x="-4" y="-6" width="34" height="12" rx="3" fill="#10234B"/></g>
      <circle cx="${sx(0)}" cy="${sy(0)}" r="9" fill="#10234B"/>
      <path d="M${lx} ${sy(0) - 7}V${sy(0) + 7}" stroke="#10234B" stroke-width="2"/>
      <text x="${lx}" y="${sy(0) - 14}" text-anchor="${rAnchor}" font-size="13" font-weight="600" fill="#10234B" style="paint-order:stroke;stroke:#F3F7FF;stroke-width:4px">R ${fmt(k.R)} m</text>
      <circle cx="${sx(bx)}" cy="${sy(by)}" r="8" fill="#FFD45A" stroke="#10234B" stroke-width="2"/>`;
  };

  const update = (animate) => {
    state.ang = +angleIn.value; state.v = +speedIn.value;
    const k = calc(state.ang, state.v), best = calc(45, state.v);
    $("#angle-out").textContent = `${state.ang}°`;
    $("#speed-out").textContent = `${state.v} m/s`;
    $("#r-range").textContent = `${fmt(k.R)} m`;
    $("#r-height").textContent = `${fmt(k.H)} m`;
    $("#r-time").textContent = `${fmt(k.T, 2)} s`;
    $("#r-insight").textContent = state.ang === 45
      ? `45° gives the longest range at any speed when air resistance is ignored: ${fmt(best.R)} m at ${state.v} m/s.`
      : `A launch at ${90 - state.ang}° lands at the same spot. The longest range at this speed is ${fmt(best.R)} m, at 45°.`;
    [angleIn, speedIn].forEach((el) => el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`));
    $$(".presets button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.angle === state.ang)));
    cancelAnimationFrame(raf);
    if (!animate || reduced) { state.t = 1; draw(); return; }
    const start = performance.now(), dur = 900;
    const step = (now) => { state.t = Math.min(1, (now - start) / dur); draw(); if (state.t < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  let idle;
  const onInput = () => { state.t = 1; update(false); clearTimeout(idle); idle = setTimeout(() => update(true), 260); };
  angleIn.addEventListener("input", onInput);
  speedIn.addEventListener("input", onInput);
  $$(".presets button").forEach((b) => b.addEventListener("click", () => { angleIn.value = b.dataset.angle; update(true); }));
  const projRO = new ResizeObserver(() => draw());
  projRO.observe(svg);
  update(false);

  /* ---------- year ---------- */
  const y = $("#year"); if (y) y.textContent = String(new Date().getFullYear());
}
