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
            <a class="text-link" href="${esc(waLink(courseMsg(c.name)))}" target="_blank" rel="noopener" aria-label="Enquire about this course: ${esc(c.name)}, on WhatsApp">${ARROW}Enquire about this course</a>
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
  if (Array.isArray(F.formerRoles) && F.formerRoles.length && $("#role-list")) $("#role-list").innerHTML = F.formerRoles.map((r) => `<li>${esc(r)}</li>`).join("");
  const creds = [];
  if (F.iitMadras && F.iitMadras.confirmed === true && String(F.iitMadras.text || "").trim()) creds.push(F.iitMadras.text);
  (F.credentials || []).forEach((c) => { if (String(c || "").trim()) creds.push(c); });
  const credList = $("#creds");
  if (credList) {
    credList.innerHTML = creds.map((c) => `<li>${esc(c)}</li>`).join("");
    $("#creds-wrap").hidden = !creds.length;
  }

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
      img.fetchPriority = "high";
      img.style.objectPosition = P.focalPoint || "50% 30%";
      img.width = 800; img.height = 1000;
      img.onerror = () => { media.innerHTML = ILLUSTRATION; };
      const webp = String(P.webp || "").trim();
      if (webp) {
        const pic = document.createElement("picture");
        const source = document.createElement("source");
        source.type = "image/webp";
        const small = String(P.webpSmall || "").trim();
        source.srcset = small ? `${small} 480w, ${webp} 800w` : webp;
        if (small) source.sizes = "(min-width: 900px) 420px, 92vw";
        pic.append(source, img);
        img.src = src;
        media.appendChild(pic);
      } else {
        img.src = src;
        media.appendChild(img);
      }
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
  const setMenu = (open) => { menuBtn.setAttribute("aria-expanded", String(open)); menu.classList.toggle("open", open); $(".menu-label").textContent = open ? "Close" : "Menu"; menuBtn.setAttribute("aria-label", open ? "Close menu" : "Menu"); };
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
    const mq = window.matchMedia("(min-width: 1101px)");
    const onMq = () => { if (mq.matches) setMenu(false); };
    mq.addEventListener ? mq.addEventListener("change", onMq) : mq.addListener(onMq);
  }

  /* ---------- analytics hooks (ready for GA4 / Google Tag Manager) ----------
     Every tracked action is pushed to window.dataLayer. To switch on Google
     Tag Manager, set SITE_CONFIG.analytics.gtmId (e.g. "GTM-XXXXXXX"). */
  window.dataLayer = window.dataLayer || [];
  window.ppTrack = (event, params = {}) => { try { window.dataLayer.push({ event, ...params }); } catch (e) { /* ignore */ } };
  const A = C.analytics || {};
  if (/^GTM-[A-Z0-9]+$/.test(A.gtmId || "")) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${A.gtmId}`; document.head.appendChild(s);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    if (a.href.includes("wa.me/")) window.ppTrack("whatsapp_click", { location: a.closest("section,header,footer,article")?.id || a.closest("header,footer")?.tagName.toLowerCase() || "page" });
    else if (a.dataset.track) window.ppTrack(a.dataset.track, { label: a.dataset.label || a.textContent.trim().slice(0, 60) });
  });

  /* ---------- copy-link buttons on simulation pages ---------- */
  document.querySelectorAll(".copy-link").forEach((b) => b.addEventListener("click", async () => {
    const link = b.dataset.url || location.href;
    try { await navigator.clipboard.writeText(link); b.textContent = "Link copied"; }
    catch (err) { b.textContent = link; }
    window.ppTrack && window.ppTrack("copy_link", { url: link });
    setTimeout(() => { b.textContent = "Copy link"; }, 2500);
  }));

  /* ---------- student conversations ----------
     Each scene plays whenever it scrolls into view: the speaker's mouth and hand move and the bubble
     fills in word by word. With voice on, each line's recording (assets/audio/) plays and the words follow it. */
  {
    const talks = $$("[data-talk]");
    const KEY = "pp-voice";
    let voiceOn = false;
    try { voiceOn = localStorage.getItem(KEY) === "on"; } catch (e) { /* storage off */ }
    const clips = new Map(); // bubble -> Audio, made on first use
    const clip = (b) => {
      if (!b.dataset.audio) return null;
      if (!clips.has(b)) { const a = new Audio(b.dataset.audio); a.preload = "auto"; clips.set(b, a); }
      return clips.get(b);
    };
    const hush = () => clips.forEach((a) => a.pause());
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const setButtons = () => $$(".talk-voice").forEach((b) => {
      b.hidden = false;
      b.setAttribute("aria-pressed", String(voiceOn));
      b.setAttribute("aria-label", voiceOn ? "Voice on, tap to mute" : "Voice off, tap to hear the students");
      $(".talk-voice-label", b).textContent = voiceOn ? "Voice on" : "Voice off";
    });
    // The drawings are separate SVG files (assets/scenes/), fetched and placed inline when a scene nears the screen,
    // so they cost nothing at page load and can still be animated by the page's CSS.
    const arts = new Map();
    const hydrate = (talk) => {
      if (arts.has(talk)) return arts.get(talk);
      const box = $(".talk-art[data-art]", talk);
      const job = !box ? Promise.resolve() : fetch(box.dataset.art).then((r) => (r.ok ? r.text() : "")).then((svg) => {
        if (svg.trim().startsWith("<svg")) box.innerHTML = svg;
      }).catch(() => {});
      arts.set(talk, job);
      return job;
    };
    // Wrap each word in a span the first time a scene plays (not at page load).
    const split = (b) => {
      const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), nodes = [];
      while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach((n) => {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span"); w.className = "w"; w.textContent = part; frag.append(w);
        });
        n.replaceWith(frag);
      });
      return $$(".w", b);
    };
    const scenes = talks.map((talk) => ({ talk, bubbles: $$(".bubble", talk), words: null, run: 0, inView: false, near: false }));
    const reset = (sc) => {
      if (!sc.words) sc.words = sc.bubbles.map(split);
      sc.talk.classList.add("is-pending");
      sc.bubbles.forEach((b) => b.classList.remove("is-shown"));
      sc.words.flat().forEach((w) => w.classList.remove("on"));
      $$(".is-talking", sc.talk).forEach((p) => p.classList.remove("is-talking"));
    };
    const stop = (sc) => {
      sc.run++;
      sc.bubbles.forEach((b) => { const a = clips.get(b); if (a) a.pause(); });
      reset(sc);
    };
    // Reveal one bubble's words. With voice on, play its recording and keep the words in step with it.
    const say = (sc, i, id) => new Promise((done) => {
      const ws = sc.words[i];
      let shown = 0, finished = false, timer = 0;
      const show = (n) => { while (shown < Math.min(n, ws.length)) ws[shown++].classList.add("on"); };
      const finish = (cancelled) => { if (finished) return; finished = true; clearInterval(timer); if (!cancelled) show(ws.length); done(); };
      const pace = (ms) => {
        clearInterval(timer);
        timer = setInterval(() => {
          if (id !== sc.run) return finish(true);
          show(shown + 1);
          if (shown >= ws.length) finish();
        }, ms);
      };
      const typeOnly = () => pace(Math.max(45, Math.min(110, 3200 / ws.length)) * (reduced ? 0.6 : 1));
      const a = voiceOn ? clip(sc.bubbles[i]) : null;
      if (!a) { typeOnly(); return; }
      try { a.currentTime = 0; } catch (e) { /* not loaded yet */ }
      const follow = () => {
        clearInterval(timer);
        timer = setInterval(() => {
          if (id !== sc.run) { a.pause(); return finish(true); }
          if (a.paused && !a.ended) { pace(70); return; } // muted mid-line: finish the words quickly
          if (a.duration) show(Math.ceil((a.currentTime / a.duration) * ws.length * 1.06));
        }, 80);
      };
      a.onended = () => { if (id === sc.run) finish(); };
      const p = a.play();
      const blocked = (e) => { if (e && e.name === "NotAllowedError") { voiceOn = false; setButtons(); } typeOnly(); }; // browser wants a tap first
      if (p && p.then) p.then(follow, blocked); else follow();
    });
    const play = async (sc) => {
      const id = ++sc.run;
      reset(sc);
      await Promise.all([hydrate(sc.talk), wait(450)]);
      for (let i = 0; i < sc.bubbles.length; i++) {
        if (id !== sc.run) return;
        const who = document.getElementById(sc.bubbles[i].dataset.speaker);
        sc.bubbles[i].classList.add("is-shown");
        if (who) who.classList.add("is-talking");
        await wait(300);
        await say(sc, i, id);
        if (who) who.classList.remove("is-talking");
        if (id !== sc.run) return;
        await wait(700);
      }
    };
    // Start when a scene is well on screen; reset once it has fully left, so it plays again next time.
    // Only scenes near the screen are measured, so nothing forces the (skipped) section to render early.
    const check = () => scenes.forEach((sc) => {
      if (!sc.near && !sc.inView) return;
      const r = sc.talk.getBoundingClientRect(), h = window.innerHeight || document.documentElement.clientHeight;
      const onScreen = r.top < h * 0.75 && r.bottom > h * 0.25, gone = r.bottom < 0 || r.top > h;
      if (onScreen && !sc.inView) { sc.inView = true; sc.talk.classList.add("is-live"); play(sc); }
      else if (gone && sc.inView) { sc.inView = false; sc.talk.classList.remove("is-live"); stop(sc); }
    });
    if (scenes.length) {
      talks.forEach((t) => t.classList.add("is-pending")); // bubbles stay hidden until their scene plays
      setButtons();
      $$(".talk-voice").forEach((b) => b.addEventListener("click", () => {
        voiceOn = !voiceOn;
        try { localStorage.setItem(KEY, voiceOn ? "on" : "off"); } catch (e) { /* storage off */ }
        setButtons();
        (window.ppTrack || (() => {}))("talk_voice", { state: voiceOn ? "on" : "off" });
        // Inside the tap: load every line and "unlock" it, so phones (iOS especially) let it play later on scroll.
        if (voiceOn) scenes.forEach((x) => x.bubbles.forEach((bb) => {
          const a = clip(bb); if (!a) return;
          a.muted = true;
          const q = a.play();
          const done = () => { a.pause(); a.muted = false; try { a.currentTime = 0; } catch (e) { /* not loaded */ } };
          if (q && q.then) q.then(done, () => { a.muted = false; }); else done();
        }));
        const sc = scenes.find((x) => x.talk.contains(b));
        if (!voiceOn) hush();
        else if (sc) { stop(sc); sc.inView = true; sc.talk.classList.add("is-live"); play(sc); }
      }));
      if ("IntersectionObserver" in window) {
        const nearby = new IntersectionObserver((es) => {
          es.forEach((e) => {
            const sc = scenes.find((x) => x.talk === e.target);
            sc.near = e.isIntersecting;
            if (sc.near) hydrate(sc.talk);
          });
          check();
        }, { rootMargin: "900px 0px" });
        talks.forEach((t) => nearby.observe(t));
      } else { scenes.forEach((sc) => { sc.near = true; hydrate(sc.talk); }); setTimeout(check, 0); }
      let tick = 0;
      const onScroll = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; check(); }); };
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) scenes.forEach((sc) => { if (sc.inView) { sc.inView = false; sc.talk.classList.remove("is-live"); stop(sc); } });
        else check();
      });
      // no check() here: the observers report after the first layout, so page load forces no extra layout
    }
  }

  /* ---------- student results: a moving strip that pauses on hover, touch or keyboard focus ---------- */
  const RES = C.results || {};
  const resTrack = $("#res-track"), resBox = $("#res-marquee");
  if (resTrack && resBox && Array.isArray(RES.students) && RES.students.length) {
    const filtersEl = $("#res-filters"), status = $("#res-status");
    const filters = Array.isArray(RES.filters) && RES.filters.length ? RES.filters : [{ id: "all", label: "All" }];
    const speed = Number(RES.speed) > 0 ? Number(RES.speed) : 38;
    const initials = (n) => String(n).split(/\s+/).map((w) => w[0] || "").slice(0, 2).join("").toUpperCase();
    const card = (st, clone) => {
      const src = st.photo ? `assets/images/students/${esc(st.photo)}` : "";
      const photo = src
        ? `<picture><source type="image/webp" srcset="${src}.webp"><img src="${src}.jpg" alt="${clone ? "" : "Photo of " + esc(st.name)}" width="360" height="450" loading="lazy" decoding="async" draggable="false"></picture>`
        : `<span class="res-initials" aria-hidden="true">${esc(initials(st.name))}</span>`;
      return `<li class="res-card"${clone ? ' aria-hidden="true" data-clone' : ""}><div class="res-photo">${photo}</div>` +
        `<div class="res-body"><span class="res-tag">${esc(st.result)}</span><strong class="res-name">${esc(st.name)}</strong>` +
        (st.detail ? `<span class="res-detail">${esc(st.detail)}</span>` : "") + `</div></li>`;
    };
    const MORE = RES.moreCard || {};
    const moreCard = (clone) => MORE.show === false ? "" :
      `<li class="res-card res-more"${clone ? ' aria-hidden="true" data-clone' : ""}><div class="res-more-in">` +
      `<div class="res-more-faces" aria-hidden="true"><i></i><i></i><i></i><b>+</b></div>` +
      `<span class="res-more-eyebrow">${esc(MORE.eyebrow || "Up next")}</span>` +
      `<strong class="res-more-title">${esc(MORE.title || "More results loading…")}</strong>` +
      `<span class="res-more-bar" aria-hidden="true"><i></i></span>` +
      (MORE.text ? `<span class="res-more-text">${esc(MORE.text)}</span>` : "") +
      `<a class="res-more-cta" href="${esc(waLink(WA.defaultMessage))}" target="_blank" rel="noopener"${clone ? ' tabindex="-1"' : ""}>${esc(MORE.cta || "Enquire on WhatsApp")} <span aria-hidden="true">→</span></a>` +
      `</div></li>`;
    const set = (clone) => list.map((st) => card(st, clone)).join("") + moreCard(clone);
    /* the big counter: counts up from 0 each time the section comes into view */
    const tally = $("#res-tally"), tallyVal = $("#res-tally-val");
    const CT = RES.counter || {};
    if (tally && tallyVal) {
      const target = Math.max(0, Number(CT.value) || 0);
      const fmt = (n) => Math.round(n).toLocaleString("en-IN");
      const plus = $(".res-tally-plus", tally), lab = $("#res-tally-label");
      if (plus) plus.textContent = CT.suffix ?? "+";
      if (lab && CT.label) lab.textContent = CT.label;
      const live = $("#res-tally-live");
      if (live && "badge" in CT) { if (CT.badge) $("span", live).textContent = CT.badge; else live.hidden = true; }
      tallyVal.textContent = fmt(target);
      const sr = $("#res-tally-sr"); if (sr) sr.textContent = `${fmt(target)}${CT.suffix ?? "+"} students. `;
      if (!target) tally.hidden = true;
      else if (!reduced && "IntersectionObserver" in window) {
        let t0 = 0, run = 0;
        tallyVal.textContent = "0";
        const step = (t) => {
          if (!t0) t0 = t;
          const p = Math.min(1, (t - t0) / 1800);
          tallyVal.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
          run = p < 1 ? requestAnimationFrame(step) : 0;
        };
        new IntersectionObserver((es) => es.forEach((e) => {
          if (e.isIntersecting) { cancelAnimationFrame(run); t0 = 0; tallyVal.textContent = "0"; run = requestAnimationFrame(step); }
        }), { threshold: 0.6 }).observe(tally);
      }
    }

    const inGroup = (f) => RES.students.filter((st) => f === "all" || st.group === f);
    let current = "all", list = inGroup("all");
    let x = 0, v = 0, loopW = 0, mode = "", last = 0, raf = 0;
    const why = { hover: false, touch: false, focus: false, away: true, intro: false, hidden: document.hidden };
    let resumeTimer = 0, drag = null;

    if (filtersEl) {
      filtersEl.innerHTML = filters.map((f) => {
        const n = inGroup(f.id).length;
        return n ? `<button type="button" class="res-chip" data-filter="${esc(f.id)}" aria-pressed="${f.id === current}">${esc(f.label)}<span class="res-count">${n}</span></button>` : "";
      }).join("");
    }

    const setX = () => { resTrack.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; };
    const paused = () => why.hover || why.touch || why.focus || why.intro || why.away || why.hidden || !!drag;
    const frame = (t) => {
      raf = 0;
      if (mode !== "moving") return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      const target = paused() ? 0 : speed;
      v += (target - v) * Math.min(1, dt * 5);           // ease into and out of a pause
      if (target === 0 && v < 0.5) v = 0;
      if (!drag) x -= v * dt;
      if (x <= -loopW) x += loopW; else if (x > 0) x -= loopW;
      setX();
      if (v !== 0 || target !== 0) raf = requestAnimationFrame(frame); else last = 0;
    };
    const kick = () => { if (!raf && mode === "moving") { last = 0; raf = requestAnimationFrame(frame); } };

    const build = () => {
      resTrack.innerHTML = set(false);
      resTrack.style.transform = ""; x = 0; v = 0;
      resBox.classList.remove("is-moving", "is-static", "is-scroll");
      if (reduced) mode = "scroll";
      else {
        const cards = resTrack.children;
        const gap = parseFloat(getComputedStyle(resTrack).columnGap) || 0;
        const first = cards[0].getBoundingClientRect(), lastC = cards[cards.length - 1].getBoundingClientRect();
        loopW = lastC.right - first.left + gap;
        const boxW = resBox.clientWidth;
        if (loopW + gap <= boxW) mode = "static";
        else {
          mode = "moving";
          const copies = Math.max(1, Math.ceil(boxW / loopW));
          let more = "";
          for (let i = 0; i < copies; i++) more += set(true);
          resTrack.insertAdjacentHTML("beforeend", more);
        }
      }
      resBox.classList.add("is-" + mode);
      kick();
    };


    if (filtersEl) filtersEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-filter]"); if (!b || b.dataset.filter === current) return;
      current = b.dataset.filter; list = inGroup(current);
      $$("[data-filter]", filtersEl).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      build();
      if (status) status.textContent = `Showing ${list.length} ${list.length === 1 ? "result" : "results"}: ${b.firstChild.textContent}`;
      if (window.dataLayer) window.dataLayer.push({ event: "results_filter", filter: current });
    });

    // mouse: hovering stops the strip, moving away starts it again
    resBox.addEventListener("mouseenter", () => { why.hover = true; kick(); });
    resBox.addEventListener("mouseleave", () => { why.hover = false; kick(); });
    resBox.addEventListener("focusin", () => { why.focus = true; kick(); });
    resBox.addEventListener("focusout", () => { why.focus = false; kick(); });
    // touch or drag: holding stops the strip, a sideways drag moves it by hand, letting go starts it again
    resBox.addEventListener("pointerdown", (e) => {
      if (mode !== "moving" || (e.pointerType === "mouse" && e.button !== 0)) return;
      clearTimeout(resumeTimer);
      if (e.pointerType !== "mouse") why.touch = true;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, start: x, on: false };
      kick();
    });
    resBox.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.on && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y0)) {
        drag.on = true; resBox.classList.add("is-dragging");
        try { resBox.setPointerCapture(e.pointerId); } catch (_) { /* not supported */ }
      }
      if (drag.on) {
        x = drag.start + dx;
        if (x <= -loopW) { x += loopW; drag.start += loopW; } else if (x > 0) { x -= loopW; drag.start -= loopW; }
        setX();
      }
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null; resBox.classList.remove("is-dragging");
      if (e.pointerType !== "mouse") { clearTimeout(resumeTimer); resumeTimer = setTimeout(() => { why.touch = false; kick(); }, 1800); }
      kick();
    };
    resBox.addEventListener("pointerup", endDrag);
    resBox.addEventListener("pointercancel", endDrag);

    document.addEventListener("visibilitychange", () => { why.hidden = document.hidden; kick(); });
    let rw = 0, lastW = innerWidth;
    addEventListener("resize", () => {
      if (innerWidth === lastW) return;                    // phone address bar showing or hiding: nothing to redo
      lastW = innerWidth; clearTimeout(rw); rw = setTimeout(() => { if (built) build(); }, 200);
    });

    // cards go in now so the section keeps its height; measuring and looping wait until it nears the screen
    resTrack.innerHTML = set(false);
    // build and run only once the strip is near the screen, so page load does no extra layout
    let built = false;
    const start = () => { if (!built) { built = true; build(); } };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) start(); }, { rootMargin: "300px 0px" }).observe(resBox);
      // move only while the strip is really on screen; the first time, hold still briefly so the first cards are seen
      let seen = false;
      new IntersectionObserver((es) => {
        es.forEach((e) => {
          why.away = !e.isIntersecting;
          if (e.isIntersecting && !seen) { seen = true; why.intro = true; setTimeout(() => { why.intro = false; kick(); }, 1600); }
        });
        kick();
      }, { threshold: 0.35 }).observe(resBox);
    } else { why.away = false; start(); }
  }

  /* ---------- home-page simulations: load their scripts only when the section nears the screen ---------- */
  const lazySims = () => {
    const lazy = $$("script[data-lazy-sim]");
    const load = () => lazy.splice(0).forEach((s) => { const n = document.createElement("script"); n.src = s.getAttribute("src"); document.body.append(n); });
    const sec = document.getElementById("simulations");
    if (lazy.length) {
      if (sec && "IntersectionObserver" in window) {
        const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "1200px 0px" });
        io.observe(sec);
        if (location.hash === "#simulations") load();
      } else addEventListener("load", load);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lazySims); else lazySims();

  /* ---------- year ---------- */
  const y = $("#year"); if (y) y.textContent = String(new Date().getFullYear());
}
