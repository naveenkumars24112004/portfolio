/* =========================================================================
   NK // SPEC-01 — Split-Screen Exhibition + Spatial Architecture Engine
   Uses window.PORTFOLIO_DATA without any external CDN dependencies.
   ========================================================================= */
(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const CHAPTERS = [
    { id: "identity", num: "01", short: "01 ID", label: "01 / IDENTITY" },
    { id: "reel", num: "02", short: "02 REEL", label: "02 / MOTION REEL" },
    { id: "k8s", num: "03", short: "03 K8S", label: "03 / K8S AI ENGINE" },
    { id: "papericon", num: "04", short: "04 PUB", label: "04 / PAPERICON & VRAM" },
    { id: "archive", num: "05", short: "05 WORK", label: "05 / ARCHIVE [09]" },
    { id: "credentials", num: "06", short: "06 CREDS", label: "06 / BACKGROUND & CREDS" },
    { id: "contact", num: "07", short: "07 MAIL", label: "07 / CONTACT & RESUMES" },
  ];

  const REELS = [
    {
      id: "explainer",
      code: "CH-A",
      title: "Speculative Decoding — 2.5× Faster LLM Inference",
      src: "assets/media/ai_motion_explainer.mp4",
      spec: "MP4 · 1280×720 · 0:06 LOOP",
      desc: "Draft generation, parallel verification, rejection sampling, and latency trade-offs with zero accuracy loss.",
      caption: "How Speculative Decoding Makes LLM Inference 2.5× Faster — PAPERICON Technical Explainer.",
    },
    {
      id: "vram",
      code: "CH-B",
      title: "VRAMCalc v2.4 — Enterprise LLM Hardware Sizing",
      src: "assets/media/demo_vramcalc.mp4",
      spec: "MP4 · 1280×720 · 0:11 LOOP",
      desc: "Model selection, FP8/INT4 quantization, KV-cache sliders, and RunPod vs. hyperscaler monthly estimates.",
      caption: "VRAMCalc v2.4 Walkthrough — live tool hosted at papericon-vram.pages.dev.",
    },
  ];

  const PROJECT_CODES = {
    pyforge: "def run_submission(code, tests):\n  # isolated python3 subprocess\n  # timeout guard + hidden suite\n  return judge(code, tests)  # 11 pytest checks",
    "fiverr-mcp": '{\n  "jsonrpc": "2.0",\n  "method": "tools/call",\n  "params": { "name": "fiverr_calculate_pricing" },\n  "deps": 0, "tools": 8\n}',
    "youtube-shorts-cli": "topic -> Gemini Script -> Veo Prompts\n      -> Edge-TTS Voice -> FFmpeg 9:16\n      -> YouTube Data API v3 (OAuth2)",
    "bhoomiai-sih": "Upload -> OpenCV Enhance -> OCR/HTR\n       -> NLP Extract -> Duplicate Check\n       -> Human Verify -> PostGIS / DILRMP",
    bharatix: "Layer 1: Thinking Style Adapter\nLayer 2: Theory-to-Task Converter\nLayer 3: Debug Analyzer + Maturity Score",
    "ecommerce-ui": "<CartProvider>\n  <Header /> <BannerCarousel />\n  <ProductGrid /> <CartDrawer />\n  <CheckoutModal /> <OrdersModal />\n</CartProvider>",
    prismdash: "PrismDash/Assets/\n  Core/GameLoop.cs\n  Audio/AudioSynth.cs\n  LiveOps · PlayerAuth · PlayerSave",
    "seat-allocation-java": "SeatAllocationApp.java\n  └─ SeatService.java\n       └─ SeatDAOImpl.java -> Student.java",
    "feedback-system-php": "HTML5 / CSS3 Form -> PHP Controller\n                  -> MySQL CRUD Table",
  };

  let state = {
    mode: "exhibition",
    chapter: 0,
    activeReel: "explainer",
    activeK8sView: "traces",
    activePapView: "vramcalc",
    archiveFilter: "all",
    activeArchiveId: DATA.projects[0]?.id,
    credsSubTab: "journey",
    stageExpandPayload: null,
  };

  // ---------- Toast & Copy ----------
  let toastTimer = null;
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  async function copyEmail() {
    const email = DATA.profile.email;
    try { await navigator.clipboard.writeText(email); }
    catch {
      const inp = document.createElement("input");
      inp.value = email;
      document.body.appendChild(inp);
      inp.select();
      document.execCommand("copy");
      document.body.removeChild(inp);
    }
    toast(`COPIED // ${email}`);
  }

  // ---------- Live Cursor Coordinate Telemetry ----------
  const coordsEl = $("#cursor-coords");
  if (coordsEl && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      coordsEl.textContent = `X:${String(Math.round(e.clientX)).padStart(4, "0")} Y:${String(Math.round(e.clientY)).padStart(4, "0")}`;
    }, { passive: true });
  }

  // ---------- Theme & Mode Rockers ----------
  function setTheme(theme) {
    if (!["bone", "stealth"].includes(theme)) return;
    document.documentElement.setAttribute("data-hw-theme", theme);
    localStorage.setItem("nk-hw-theme", theme);
    $$("[data-set-theme]").forEach((b) => {
      const on = b.dataset.setTheme === theme;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }
  const savedTheme = localStorage.getItem("nk-hw-theme");
  setTheme(savedTheme === "stealth" ? "stealth" : "bone");
  $$("[data-set-theme]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.setTheme)));
  $("#mobile-theme-btn")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-hw-theme");
    const next = cur === "stealth" ? "bone" : "stealth";
    setTheme(next);
    toast(`THEME // ${next.toUpperCase()}`);
  });

  function setMode(mode) {
    state.mode = mode === "spatial" ? "spatial" : "exhibition";
    document.documentElement.setAttribute("data-mode", state.mode);
    $("#exhibition-view").hidden = state.mode !== "exhibition";
    $("#spatial-view").hidden = state.mode !== "spatial";
    $$("[data-set-mode]").forEach((b) => {
      const on = b.dataset.setMode === state.mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    if (state.mode === "spatial") {
      setTimeout(() => fitSpatial(), 20);
    }
  }
  $$("[data-set-mode]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.setMode)));

  // ---------- Living Cinema Stage Renderer ----------
  const cinemaViewport = $("#cinema-viewport");
  const stageTag = $("#stage-tag");
  const stageSpec = $("#stage-spec");
  const stageCaption = $("#cinema-caption");
  const stageCounter = $("#stage-counter");
  const stageExpand = $("#stage-expand");

  function setStageExpand(payload) {
    state.stageExpandPayload = payload;
    stageExpand.hidden = !payload;
  }

  function renderStageImage({ src, alt, contain = true, light = false, tag, spec, caption, hud = null }) {
    cinemaViewport.classList.toggle("light-stage", light);
    stageTag.textContent = tag;
    stageSpec.textContent = spec;
    stageCaption.textContent = caption;
    setStageExpand({ kind: "image", src, caption });
    const hudHtml = hud
      ? `<div class="stage-overlay-hud"><div class="stage-hud-card"><img src="assets/profile.jpg" alt="Portrait of Naveen Kumar S"><div><strong>${esc(hud.title)}</strong><span>${esc(hud.sub)}</span></div></div></div>`
      : "";
    cinemaViewport.innerHTML = `<div class="stage-inner"><img src="${esc(src)}" alt="${esc(alt)}" class="${contain ? "stage-img-contain" : "stage-img"}" data-stage-zoom="1">${hudHtml}</div>`;
    const imgEl = cinemaViewport.querySelector("[data-stage-zoom]");
    if (contain) {
      imgEl?.addEventListener("click", () => openImageLightbox(src, caption));
    }
  }

  function renderStageVideo(reel) {
    cinemaViewport.classList.remove("light-stage");
    stageTag.textContent = `STAGE // ${reel.code}`;
    stageSpec.textContent = reel.spec;
    stageCaption.textContent = reel.caption;
    setStageExpand({ kind: "video", src: reel.src, caption: reel.caption });
    cinemaViewport.innerHTML = `
      <div class="stage-inner">
        <video id="stage-vid" class="stage-video" src="${esc(reel.src)}" autoplay muted loop playsinline preload="metadata"></video>
        <div class="stage-vid-controls">
          <button type="button" class="stage-vid-btn" id="stage-vid-toggle">PAUSE</button>
          <button type="button" class="stage-vid-btn" id="stage-vid-expand">FULLSCREEN ⤢</button>
        </div>
      </div>`;
    const vid = $("#stage-vid");
    const tBtn = $("#stage-vid-toggle");
    tBtn?.addEventListener("click", () => {
      if (vid.paused) { vid.play().catch(() => {}); tBtn.textContent = "PAUSE"; }
      else { vid.pause(); tBtn.textContent = "PLAY"; }
    });
    $("#stage-vid-expand")?.addEventListener("click", () => openVideoLightbox(reel.src, reel.caption));
  }

  function renderStageSchematic(proj) {
    cinemaViewport.classList.remove("light-stage");
    stageTag.textContent = `STAGE // ${proj.status.toUpperCase()}`;
    stageSpec.textContent = `ARCHIVE · ${proj.year}`;
    stageCaption.textContent = `${proj.title} — ${proj.summary}`;
    setStageExpand(null);
    const code = PROJECT_CODES[proj.id] || proj.summary;
    cinemaViewport.innerHTML = `
      <div class="stage-inner">
        <div class="stage-schematic">
          <img src="assets/renders/ai-prism-3d.jpg" alt="" class="stage-schematic-bg" aria-hidden="true">
          <div class="stage-schematic-card">
            <span class="schem-kicker">${esc(proj.status)} · ${esc(proj.year)}</span>
            <h3 class="schem-title">${esc(proj.title)}</h3>
            <pre class="schem-code">${esc(code)}</pre>
            <div class="schem-tags">${proj.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          </div>
        </div>
      </div>`;
  }

  function renderStageDossier(mode = "journey") {
    cinemaViewport.classList.remove("light-stage");
    stageTag.textContent = mode === "creds" ? "STAGE // CREDENTIALS [12]" : "STAGE // PROFILE DOSSIER";
    stageSpec.textContent = mode === "creds" ? "VERIFIED BADGES" : "MCA '27 · COIMBATORE";
    stageCaption.textContent = mode === "creds"
      ? "AWS, NPTEL IIT Kanpur (Elite 67%), Red Hat, Cisco CCNA, MongoDB Credly, DataCamp, Graphisoft & Microsoft Learn."
      : "Naveen Kumar S — Cloud, DevOps & Applied AI Engineer based in Coimbatore, Tamil Nadu.";
    setStageExpand(null);

    if (mode === "creds") {
      cinemaViewport.innerHTML = `
        <div class="stage-inner">
          <div class="stage-dossier">
            <div class="schem-kicker">VERIFIED CREDENTIAL COUNTS (12 TOTAL)</div>
            <div class="dossier-meters">
              ${[
                ["MONGODB · AI AGENTS / RAG / VECTOR / LEARNATHON", "4 / 12", 100],
                ["DATACAMP · CELONIS · GRAPHISOFT · MS LEARN", "4 / 12", 100],
                ["RED HAT LINUX & CISCO CCNA", "2 / 12", 50],
                ["AWS · CLOUD SOLUTIONS ARCHITECT", "1 / 12", 25],
                ["NPTEL IIT KANPUR · EDGE COMPUTING", "1 · ELITE 67%", 25],
              ]
                .map(([lbl, stat, pct]) => `<div><div class="d-meter-head"><span>${lbl}</span><span>${stat}</span></div><div class="d-meter-track"><div class="d-meter-fill" style="width:${pct}%"></div></div></div>`)
                .join("")}
            </div>
          </div>
        </div>`;
    } else {
      cinemaViewport.innerHTML = `
        <div class="stage-inner">
          <div class="stage-dossier">
            <div class="dossier-portrait-row">
              <img src="assets/profile.jpg" alt="Portrait of Naveen Kumar S">
              <div>
                <span class="schem-kicker">SPEC // NK-2026</span>
                <h3>Naveen Kumar S</h3>
                <p>MCA 2025–2027 · KGiSL IIM<br>B.Com CA 79.6% · St. Joseph's<br>HSC 95.33% · St. Patrick's</p>
              </div>
            </div>
            <div class="dossier-meters">
              <div><div class="d-meter-head"><span>CLOUD / CONTAINERS / SRE</span><span>K8s · Docker · AWS</span></div><div class="d-meter-track"><div class="d-meter-fill" style="width:86%"></div></div></div>
              <div><div class="d-meter-head"><span>AI / ML / FASTAPI BACKEND</span><span>Python · NLP · RAG</span></div><div class="d-meter-track"><div class="d-meter-fill" style="width:82%"></div></div></div>
              <div><div class="d-meter-head"><span>FRONTEND &amp; DATABASES</span><span>React 19 · Mongo · SQL</span></div><div class="d-meter-track"><div class="d-meter-fill" style="width:78%"></div></div></div>
              <div><div class="d-meter-head"><span>LINUX &amp; NETWORKING</span><span>RHEL · CCNA · TCP/IP</span></div><div class="d-meter-track"><div class="d-meter-fill" style="width:84%"></div></div></div>
            </div>
          </div>
        </div>`;
    }
  }

  stageExpand.addEventListener("click", () => {
    const p = state.stageExpandPayload;
    if (!p) return;
    if (p.kind === "video") openVideoLightbox(p.src, p.caption);
    else openImageLightbox(p.src, p.caption);
  });

  function syncCinemaForChapter(idx) {
    stageCounter.textContent = `${String(idx + 1).padStart(2, "0")} / 07`;
    if (idx === 0) {
      renderStageImage({
        src: "assets/renders/hero-sculpture.jpg",
        alt: "3D obsidian glass and titanium crystal prism sculpture",
        contain: false,
        tag: "STAGE // CH-01",
        spec: "STUDIO 3D · 16:9",
        caption: "Naveen Kumar S — Cloud, DevOps & Applied AI Systems Exhibition.",
        hud: { title: "Naveen Kumar S", sub: "OPEN TO 2026–27 · COIMBATORE, IN" },
      });
    } else if (idx === 1) {
      const reel = REELS.find((r) => r.id === state.activeReel) || REELS[0];
      renderStageVideo(reel);
    } else if (idx === 2) {
      const cs = DATA.caseStudies[0];
      const v = cs.views.find((x) => x.id === state.activeK8sView) || cs.views[0];
      renderStageImage({
        src: v.src,
        alt: `${cs.title} — ${v.label}`,
        contain: true,
        light: Boolean(v.light),
        tag: `STAGE // ${v.label.toUpperCase()}`,
        spec: v.url,
        caption: v.caption,
      });
    } else if (idx === 3) {
      if (state.activePapView === "video") {
        renderStageVideo(REELS[1]);
      } else {
        const cs = DATA.caseStudies[1];
        const v = cs.views.find((x) => x.id === state.activePapView) || cs.views[0];
        renderStageImage({
          src: v.src,
          alt: `${cs.title} — ${v.label}`,
          contain: true,
          light: Boolean(v.light),
          tag: `STAGE // ${v.label.toUpperCase()}`,
          spec: v.url,
          caption: v.caption,
        });
      }
    } else if (idx === 4) {
      const proj = DATA.projects.find((p) => p.id === state.activeArchiveId) || DATA.projects[0];
      renderStageSchematic(proj);
    } else if (idx === 5) {
      renderStageDossier(state.credsSubTab);
    } else if (idx === 6) {
      renderStageImage({
        src: "assets/renders/finale-3d.jpg",
        alt: "3D brushed cobalt titanium torus rings",
        contain: false,
        tag: "STAGE // CH-07",
        spec: "CONTACT · DIRECT",
        caption: "Available for Software Engineering, Cloud/DevOps/SRE & Applied AI roles.",
      });
    }
  }

  // ---------- Build All 7 Exhibition Chapter Panels ----------
  function buildChapters() {
    const cs1 = DATA.caseStudies[0];
    const cs2 = DATA.caseStudies[1];

    $("#chapter-track").innerHTML = `
      <!-- CH 01: IDENTITY -->
      <section class="chapter-panel" data-ch="0">
        <div class="ch-kicker"><span>01 / IDENTITY</span><small>REV 2026.12</small></div>
        <h1 class="ch-title ch-title-hero">NAVEEN<br>KUMAR S.<br><span class="serif-it">Cloud, DevOps &amp; AI.</span></h1>
        <p class="ch-lead">MCA candidate at KGiSL Institute of Information Management building containerized FastAPI microservices, Kubernetes HPA v2 architectures, full-stack developer tools, and LLM automation pipelines.</p>
        <div class="spec-grid">
          <div class="spec-cell"><span>LOCATION</span><strong>Coimbatore, Tamil Nadu, IN</strong></div>
          <div class="spec-cell"><span>EDUCATION</span><strong>MCA '27 · KGiSL IIM</strong></div>
          <div class="spec-cell"><span>CREDENTIALS</span><strong>AWS · NPTEL IITK · Red Hat · Cisco</strong></div>
          <div class="spec-cell"><span>AVAILABILITY</span><strong style="color:var(--ok)">● Open · 2026–27 Roles</strong></div>
        </div>
        <div class="cta-row">
          <button type="button" class="btn-hw btn-hw-primary" data-jump="2">STEP INTO WORK →</button>
          <button type="button" class="btn-hw btn-hw-dark" id="ch1-open-spatial">OPEN SPATIAL MAP</button>
          <button type="button" class="btn-hw" id="ch1-copy-email">COPY EMAIL</button>
        </div>
        <div class="link-row">
          <a href="${esc(DATA.profile.socials.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="${esc(DATA.profile.socials.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a href="${esc(DATA.profile.socials.blog)}" target="_blank" rel="noopener noreferrer">PAPERICON ↗</a>
          <a href="${esc(DATA.profile.socials.vramcalc)}" target="_blank" rel="noopener noreferrer">VRAMCalc ↗</a>
        </div>
      </section>

      <!-- CH 02: MOTION REEL -->
      <section class="chapter-panel" data-ch="1">
        <div class="ch-kicker"><span>02 / MOTION REEL</span><small>REAL MP4 EXPLAINERS</small></div>
        <h2 class="ch-title">Systems in <span class="serif-it">motion</span>.</h2>
        <p class="ch-lead">Select a channel below to load the looping MP4 reel directly onto the left Cinema Stage — or expand full-screen.</p>
        <div class="ch-list" id="reel-list">
          ${REELS.map((r, i) => `
            <button type="button" class="channel-btn${i === 0 ? " active" : ""}" data-reel-id="${r.id}">
              <div class="chan-top"><span>${r.code}</span><span>${r.spec}</span></div>
              <strong>${esc(r.title)}</strong>
              <p>${esc(r.desc)}</p>
            </button>`).join("")}
        </div>
        <div class="cta-row">
          <button type="button" class="btn-hw btn-hw-primary" id="ch2-expand-reel">PLAY FULLSCREEN ⤢</button>
          <a href="${esc(DATA.profile.socials.vramcalc)}" target="_blank" rel="noopener noreferrer" class="btn-hw">LIVE VRAMCALC ↗</a>
        </div>
        <div class="bp-box">
          <div class="bp-box-head"><span>ANIMATED INFERENCE SIGNAL FLOW</span><span>K8S HPA v2</span></div>
          <svg class="bp-svg" viewBox="0 0 600 92" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M56 46 H544" stroke="rgba(128,128,128,0.3)" stroke-width="2"/>
            <path class="bp-flow" d="M56 46 H544" stroke="#ff4d00" stroke-width="2.5" stroke-linecap="round"/>
            <rect x="8" y="22" width="84" height="48" rx="4" class="bp-node-rect"/><text x="50" y="42" text-anchor="middle" class="bp-sub">01</text><text x="50" y="57" text-anchor="middle" class="bp-lbl">Envoy</text>
            <rect x="108" y="22" width="84" height="48" rx="4" class="bp-node-rect"/><text x="150" y="42" text-anchor="middle" class="bp-sub">02</text><text x="150" y="57" text-anchor="middle" class="bp-lbl">JWT Auth</text>
            <rect x="208" y="22" width="84" height="48" rx="4" class="bp-node-rect"/><text x="250" y="42" text-anchor="middle" class="bp-sub">03</text><text x="250" y="57" text-anchor="middle" class="bp-lbl">FastAPI</text>
            <rect x="308" y="22" width="84" height="48" rx="4" class="bp-node-rect"/><text x="350" y="42" text-anchor="middle" class="bp-sub">04</text><text x="350" y="57" text-anchor="middle" class="bp-lbl">NLP/CNN</text>
            <rect x="408" y="22" width="84" height="48" rx="4" class="bp-node-rect acc"/><text x="450" y="42" text-anchor="middle" class="bp-sub">05</text><text x="450" y="57" text-anchor="middle" class="bp-lbl">HPA v2</text>
            <rect x="508" y="22" width="84" height="48" rx="4" class="bp-node-rect"/><text x="550" y="42" text-anchor="middle" class="bp-sub">06</text><text x="550" y="57" text-anchor="middle" class="bp-lbl">Metrics</text>
          </svg>
        </div>
      </section>

      <!-- CH 03: K8S AI ENGINE -->
      <section class="chapter-panel" data-ch="2">
        <div class="ch-kicker"><span>03 / K8S AI ENGINE</span><small>${esc(cs1.status.toUpperCase())}</small></div>
        <h2 class="ch-title">${esc(cs1.title)}</h2>
        <p class="ch-lead">${esc(cs1.summary)}</p>
        <div class="tab-strip" id="k8s-tabs">
          ${cs1.views.map((v, i) => `<button type="button" class="sw-tab${i === 0 ? " active" : ""}" data-k8s-view="${v.id}">${esc(v.label)}</button>`).join("")}
        </div>
        <div class="hpa-rack">
          <div class="hpa-rack-head"><span>HPA v2 LED PATCHBAY · ceil(2×CPU/50%)</span><strong id="hw-hpa-badge">2 / 10 PODS</strong></div>
          <div class="tab-strip" style="margin-bottom:0">
            <button type="button" class="sw-tab active" data-hw-cpu="24">NORMAL 24%</button>
            <button type="button" class="sw-tab" data-hw-cpu="135">SURGE 135%</button>
            <button type="button" class="sw-tab" data-hw-cpu="235">PEAK 235%</button>
          </div>
          <div class="hpa-slider-line"><span>CPU</span><input id="hw-hpa-slider" type="range" min="15" max="250" value="24" aria-label="CPU load percentage"><span id="hw-hpa-val">24%</span></div>
          <div class="hpa-leds" id="hw-hpa-leds"></div>
        </div>
        <ul class="note-list">${cs1.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
        <p class="honesty-note">${esc(cs1.honestyNote)}</p>
        <div class="cta-row">
          <button type="button" class="btn-hw btn-hw-primary" id="ch3-drawer">FULL TECHNICAL SPEC →</button>
          <a href="${esc(DATA.profile.socials.github)}" target="_blank" rel="noopener noreferrer" class="btn-hw">GITHUB ↗</a>
        </div>
      </section>

      <!-- CH 04: PAPERICON & VRAM -->
      <section class="chapter-panel" data-ch="3">
        <div class="ch-kicker"><span>04 / PAPERICON &amp; VRAM</span><small>LIVE ON WEB</small></div>
        <h2 class="ch-title">${esc(cs2.title)}</h2>
        <p class="ch-lead">${esc(cs2.summary)}</p>
        <div class="tab-strip" id="pap-tabs">
          ${cs2.views.map((v, i) => `<button type="button" class="sw-tab${i === 0 ? " active" : ""}" data-pap-view="${v.id}">${esc(v.label)}</button>`).join("")}
          <button type="button" class="sw-tab" data-pap-view="video">Video Reel ▶</button>
        </div>
        <div class="spec-grid">
          ${cs2.metrics.map((m) => `<div class="spec-cell"><span>${esc(m.label)}</span><strong>${esc(m.value)} · ${esc(m.note)}</strong></div>`).join("")}
        </div>
        <ul class="note-list">${cs2.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
        <div class="cta-row">
          <a href="${esc(DATA.profile.socials.vramcalc)}" target="_blank" rel="noopener noreferrer" class="btn-hw btn-hw-primary">OPEN VRAMCALC ↗</a>
          <a href="${esc(DATA.profile.socials.blog)}" target="_blank" rel="noopener noreferrer" class="btn-hw">BLOG ↗</a>
          <a href="${esc(DATA.profile.socials.substack)}" target="_blank" rel="noopener noreferrer" class="btn-hw">DISPATCH ↗</a>
        </div>
      </section>

      <!-- CH 05: ARCHIVE [09] -->
      <section class="chapter-panel" data-ch="4">
        <div class="ch-kicker"><span>05 / ARCHIVE [09]</span><small>HOVER TO PREVIEW</small></div>
        <h2 class="ch-title">Engineering <span class="serif-it">index</span>.</h2>
        <div class="tab-strip" id="arc-filters"></div>
        <div class="archive-list" id="archive-list"></div>
      </section>

      <!-- CH 06: BACKGROUND & CREDS -->
      <section class="chapter-panel" data-ch="5">
        <div class="ch-kicker"><span>06 / BACKGROUND &amp; CREDS</span><small>12 VERIFIED</small></div>
        <h2 class="ch-title">Journey &amp; <span class="serif-it">credentials</span>.</h2>
        <div class="tab-strip">
          <button type="button" class="sw-tab active" data-cred-sub="journey">JOURNEY &amp; STACK</button>
          <button type="button" class="sw-tab" data-cred-sub="creds">CREDENTIALS [12]</button>
        </div>
        <div id="creds-sub-body"></div>
      </section>

      <!-- CH 07: CONTACT & RESUMES -->
      <section class="chapter-panel" data-ch="6">
        <div class="ch-kicker"><span>07 / CONTACT &amp; RESUMES</span><small>DIRECT CHANNEL</small></div>
        <h2 class="ch-title">Let's build something <span class="serif-it">unique</span>.</h2>
        <p class="ch-lead">Open to 2026–27 internships and entry-level roles in Software Engineering, Cloud/DevOps/SRE, and Applied AI.</p>
        <div class="email-strip">
          <code>${esc(DATA.profile.email)}</code>
          <button type="button" class="btn-hw btn-hw-primary" id="ch7-copy-email">COPY</button>
        </div>
        <div class="resume-list">
          ${DATA.profile.resumes.map((r) => `<a href="${esc(r.file)}" target="_blank" rel="noopener noreferrer" class="r-card"><div><strong>${esc(r.title)}</strong><span>${esc(r.subtitle)} · ${esc(r.tag)}</span></div><em>PDF ↗</em></a>`).join("")}
        </div>
        <div class="link-row" style="margin-bottom:14px">
          <a href="${esc(DATA.profile.socials.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="${esc(DATA.profile.socials.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a href="${esc(DATA.profile.socials.blog)}" target="_blank" rel="noopener noreferrer">PAPERICON ↗</a>
          <a href="${esc(DATA.profile.socials.vramcalc)}" target="_blank" rel="noopener noreferrer">VRAMCalc ↗</a>
        </div>
        <form class="hw-form" id="contact-form">
          <label>NAME<input id="sender-name" name="name" type="text" autocomplete="name" placeholder="Alex Rivera" required></label>
          <label>EMAIL<input id="sender-email" name="email" type="email" autocomplete="email" placeholder="alex@company.com" required></label>
          <label>SUBJECT<input id="sender-subject" name="subject" type="text" placeholder="Internship or collaboration"></label>
          <label>MESSAGE<textarea id="sender-message" name="message" rows="3" placeholder="Tell me about the role or project..." required></textarea></label>
          <button type="submit" class="btn-hw btn-hw-primary">COMPOSE EMAIL →</button>
        </form>
      </section>
    `;

    // Wire Ch 01
    $$("[data-jump]").forEach((b) => b.addEventListener("click", () => goToChapter(Number(b.dataset.jump))));
    $("#ch1-open-spatial")?.addEventListener("click", () => setMode("spatial"));
    $("#ch1-copy-email")?.addEventListener("click", copyEmail);
    $("#ch7-copy-email")?.addEventListener("click", copyEmail);
    $("#brand-home")?.addEventListener("click", () => { setMode("exhibition"); goToChapter(0); });

    // Wire Ch 02 Reel selector
    $$("[data-reel-id]").forEach((btn) => btn.addEventListener("click", () => {
      state.activeReel = btn.dataset.reelId;
      $$("[data-reel-id]").forEach((b) => b.classList.toggle("active", b === btn));
      const reel = REELS.find((r) => r.id === state.activeReel);
      if (reel) renderStageVideo(reel);
    }));
    $("#ch2-expand-reel")?.addEventListener("click", () => {
      const reel = REELS.find((r) => r.id === state.activeReel) || REELS[0];
      openVideoLightbox(reel.src, reel.caption);
    });

    // Wire Ch 03 K8s tabs + LED HPA patchbay
    $$("[data-k8s-view]").forEach((b) => b.addEventListener("click", () => {
      state.activeK8sView = b.dataset.k8sView;
      $$("[data-k8s-view]").forEach((x) => x.classList.toggle("active", x === b));
      syncCinemaForChapter(2);
    }));
    $("#ch3-drawer")?.addEventListener("click", () => openCaseDrawer(cs1.id));

    const ledsWrap = $("#hw-hpa-leds");
    const leds = Array.from({ length: 10 }, (_, i) => {
      const d = document.createElement("div");
      d.className = "hpa-led";
      d.textContent = `P${i + 1}`;
      ledsWrap.appendChild(d);
      return d;
    });
    const setHpa = (rawCpu) => {
      const cpu = Math.max(15, Math.min(250, Number(rawCpu) || 24));
      const pods = Math.max(2, Math.min(10, Math.ceil((2 * cpu) / 50)));
      $("#hw-hpa-slider").value = String(cpu);
      $("#hw-hpa-val").textContent = `${cpu}%`;
      $("#hw-hpa-badge").textContent = `${pods} / 10 PODS`;
      leds.forEach((l, idx) => {
        l.classList.toggle("on", idx < pods);
        l.classList.toggle("surge", idx < pods && pods >= 6);
      });
      $$("[data-hw-cpu]").forEach((b) => b.classList.toggle("active", Number(b.dataset.hwCpu) === cpu));
    };
    $$("[data-hw-cpu]").forEach((b) => b.addEventListener("click", () => setHpa(b.dataset.hwCpu)));
    $("#hw-hpa-slider")?.addEventListener("input", (e) => setHpa(e.target.value));
    setHpa(24);

    // Wire Ch 04 PAPERICON tabs
    $$("[data-pap-view]").forEach((b) => b.addEventListener("click", () => {
      state.activePapView = b.dataset.papView;
      $$("[data-pap-view]").forEach((x) => x.classList.toggle("active", x === b));
      syncCinemaForChapter(3);
    }));

    // Wire Ch 05 Archive
    renderArchive();

    // Wire Ch 06 Sub-tabs
    $$("[data-cred-sub]").forEach((b) => b.addEventListener("click", () => {
      state.credsSubTab = b.dataset.credSub;
      $$("[data-cred-sub]").forEach((x) => x.classList.toggle("active", x === b));
      renderCredsSub();
      syncCinemaForChapter(5);
    }));
    renderCredsSub();

    // Wire Ch 07 Form
    $("#contact-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = $("#sender-name").value.trim();
      const em = $("#sender-email").value.trim();
      const sj = $("#sender-subject").value.trim() || `Inquiry from ${n}`;
      const msg = $("#sender-message").value.trim();
      window.location.href = `mailto:${DATA.profile.email}?subject=${encodeURIComponent(sj)}&body=${encodeURIComponent(`Hi Naveen,\n\n${msg}\n\nBest,\n${n}\n${em}`)}`;
      toast("Opening email client…");
    });
  }

  function renderArchive() {
    const counts = {
      all: DATA.projects.length,
      built: DATA.projects.filter((p) => p.group === "built").length,
      academic: DATA.projects.filter((p) => p.group === "academic").length,
      proposal: DATA.projects.filter((p) => p.group === "proposal").length,
    };
    $("#arc-filters").innerHTML = [
      ["all", `ALL [${counts.all}]`],
      ["built", `BUILT [${counts.built}]`],
      ["academic", `ACADEMIC [${counts.academic}]`],
      ["proposal", `PROPOSALS [${counts.proposal}]`],
    ].map(([id, lbl]) => `<button type="button" class="sw-tab${state.archiveFilter === id ? " active" : ""}" data-af="${id}">${lbl}</button>`).join("");

    $$("[data-af]").forEach((b) => b.addEventListener("click", () => {
      state.archiveFilter = b.dataset.af;
      renderArchive();
    }));

    const items = state.archiveFilter === "all" ? DATA.projects : DATA.projects.filter((p) => p.group === state.archiveFilter);
    $("#archive-list").innerHTML = items.map((p, i) => {
      const cls = p.group === "proposal" ? "prop" : p.status.includes("Live") ? "live" : "";
      return `
        <button type="button" class="arc-row${p.id === state.activeArchiveId ? " active" : ""}" data-pid="${esc(p.id)}">
          <span class="arc-num">${String(i + 1).padStart(2, "0")}</span>
          <span class="arc-main"><strong>${esc(p.title)}</strong><span>${esc(p.summary)}</span></span>
          <span class="arc-badge ${cls}">${esc(p.status)}</span>
        </button>`;
    }).join("");

    $$(".arc-row").forEach((row) => {
      const preview = () => {
        state.activeArchiveId = row.dataset.pid;
        $$(".arc-row").forEach((r) => r.classList.toggle("active", r === row));
        const proj = DATA.projects.find((p) => p.id === row.dataset.pid);
        if (proj && state.chapter === 4) renderStageSchematic(proj);
      };
      row.addEventListener("pointerenter", preview);
      row.addEventListener("focus", preview);
      row.addEventListener("click", () => {
        preview();
        openProjectDrawer(row.dataset.pid);
      });
    });
  }

  function renderCredsSub() {
    const host = $("#creds-sub-body");
    if (state.credsSubTab === "journey") {
      host.innerHTML = `
        <div class="tl-list">
          ${DATA.education.map((e) => `<div class="tl-card"><div class="tl-top"><span>${esc(e.period)}</span><span>${esc(e.badge)}</span></div><strong>${esc(e.title)}</strong><em>${esc(e.org)}</em><p>${esc(e.detail)}</p></div>`).join("")}
          ${DATA.experience.map((e) => `<div class="tl-card"><div class="tl-top"><span>${esc(e.period)}</span><span>${esc(e.badge)}</span></div><strong>${esc(e.title)}</strong><em>${esc(e.org)}</em><p>${esc(e.detail)}</p></div>`).join("")}
        </div>
        <div class="skill-matrix">
          ${DATA.skills.map((s) => `<div class="sk-box"><h4>${esc(s.title)}</h4><p>${esc(s.items.join(" · "))}</p></div>`).join("")}
        </div>`;
    } else {
      host.innerHTML = `
        <div class="cred-list">
          ${DATA.certifications.map((c) => `
            <div class="cred-row">
              <div><strong>${esc(c.title)}</strong><span>${esc(c.issuer)} · ${esc(c.date)} — ${esc(c.note)}</span></div>
              ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">VERIFY ↗</a>` : `<small>ON FILE</small>`}
            </div>`).join("")}
        </div>`;
    }
  }

  // ---------- Filmstrip Scrubber & Chapter Controller ----------
  function buildScrubber() {
    $("#scrub-tabs").innerHTML = CHAPTERS.map(
      (c, i) => `<button type="button" class="scrub-tab${i === 0 ? " active" : ""}" data-scrub="${i}">${c.short}</button>`
    ).join("");
    $$("[data-scrub]").forEach((b) => b.addEventListener("click", () => goToChapter(Number(b.dataset.scrub))));
    $("#ch-prev").addEventListener("click", () => goToChapter(state.chapter - 1));
    $("#ch-next").addEventListener("click", () => goToChapter(state.chapter + 1));
  }

  function goToChapter(idx) {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    state.chapter = clamped;
    $("#chapter-track").style.transform = `translate3d(-${clamped * 100}%, 0, 0)`;
    $("#scrub-fill").style.width = `${((clamped + 1) / CHAPTERS.length) * 100}%`;
    $$("[data-scrub]").forEach((b) => {
      const on = Number(b.dataset.scrub) === clamped;
      b.classList.toggle("active", on);
      if (on) b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
    $("#ch-prev").disabled = clamped === 0;
    $("#ch-next").disabled = clamped === CHAPTERS.length - 1;
    syncCinemaForChapter(clamped);
  }

  // Edge-aware wheel / keyboard navigation (never traps vertical scroll)
  let wheelCooldown = 0;
  $("#chapter-deck").addEventListener("wheel", (e) => {
    if (state.mode !== "exhibition" || !$("#detail-drawer").hidden || !$("#palette").hidden || !$("#cinema-lightbox").hidden || !$("#resume-modal").hidden) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 28) {
      const now = Date.now();
      if (now - wheelCooldown < 520) return;
      wheelCooldown = now;
      goToChapter(state.chapter + (e.deltaX > 0 ? 1 : -1));
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("#palette").hidden) openPalette();
      else closeOverlays();
      return;
    }
    if (e.key === "Escape") {
      if (!$("#cinema-lightbox").hidden || !$("#detail-drawer").hidden || !$("#palette").hidden || !$("#resume-modal").hidden) {
        closeOverlays();
      }
      return;
    }
    const active = document.activeElement;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
    if (state.mode === "exhibition" && $("#detail-drawer").hidden && $("#palette").hidden && $("#cinema-lightbox").hidden && $("#resume-modal").hidden) {
      if (e.key === "ArrowRight") goToChapter(state.chapter + 1);
      else if (e.key === "ArrowLeft") goToChapter(state.chapter - 1);
    }
  });

  // ---------- MODE B: Infinite Spatial Architecture Canvas ----------
  const WORLD_W = 2400;
  const WORLD_H = 1400;
  const SPATIAL_STATIONS = [
    { ch: 0, x: 180, y: 470, num: "01", title: "Identity", status: "CORE", img: "assets/renders/hero-sculpture.jpg", desc: "Naveen Kumar S — Cloud, DevOps & Applied AI Engineer (MCA '27).", tags: ["Coimbatore", "MCA '27"] },
    { ch: 1, x: 640, y: 170, num: "02", title: "Motion Reel", status: "MP4 ×2", img: "assets/media/ai_motion_explainer.mp4", isVid: true, desc: "Speculative Decoding explainer & VRAMCalc walkthrough.", tags: ["MP4", "Blueprint"] },
    { ch: 2, x: 1080, y: 460, num: "03", title: "K8s AI Engine", status: "CAPSTONE", img: "assets/renders/cloud-3d.jpg", desc: "Auto-Scaling FastAPI Inference, HPA v2 (2→10 pods), 14 pytest tests.", tags: ["FastAPI", "K8s", "Docker"] },
    { ch: 3, x: 640, y: 860, num: "04", title: "PAPERICON & VRAM", status: "LIVE", img: "assets/vramcalc.png", desc: "Live VRAMCalc tool, 40+ guides & Dispatch newsletter.", tags: ["Live", "Cloudflare"] },
    { ch: 4, x: 1560, y: 190, num: "05", title: "Project Archive", status: "09 ITEMS", img: "assets/renders/ai-prism-3d.jpg", desc: "PyForge, Fiverr MCP, YT Shorts CLI, BhoomiAI, BHARATIX & more.", tags: ["Built", "Proposals"] },
    { ch: 5, x: 1560, y: 860, num: "06", title: "Background & Creds", status: "12 CERTS", img: "assets/profile.jpg", desc: "AWS, NPTEL IITK (Elite 67%), Red Hat, Cisco & MongoDB Credly.", tags: ["AWS", "IITK", "Red Hat"] },
    { ch: 6, x: 1960, y: 500, num: "07", title: "Contact & Resumes", status: "DIRECT", img: "assets/renders/finale-3d.jpg", desc: "Copy email, PDF resumes & direct inquiry channel.", tags: ["Email", "PDF ×2"] },
  ];
  const SPATIAL_LINKS = [[0, 1], [0, 2], [0, 3], [1, 2], [3, 2], [2, 4], [2, 5], [4, 6], [5, 6]];

  let cam = { x: 0, y: 0, scale: 0.6 };
  const spViewport = $("#spatial-viewport");
  const spWorld = $("#spatial-world");
  const mmSurface = $("#mm-surface");
  const mmViewport = $("#mm-viewport");

  function applyCam() {
    spWorld.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`;
    $("#sp-zoom-val").textContent = `${Math.round(cam.scale * 100)}%`;
    const vw = spViewport.clientWidth || window.innerWidth;
    const vh = spViewport.clientHeight || window.innerHeight - 52;
    const mx = 222 / WORLD_W;
    const my = 128 / WORLD_H;
    mmViewport.style.left = `${Math.max(0, (-cam.x / cam.scale) * mx)}px`;
    mmViewport.style.top = `${Math.max(0, (-cam.y / cam.scale) * my)}px`;
    mmViewport.style.width = `${Math.min(222, (vw / cam.scale) * mx)}px`;
    mmViewport.style.height = `${Math.min(128, (vh / cam.scale) * my)}px`;
  }

  function fitSpatial() {
    const vw = spViewport.clientWidth || window.innerWidth;
    const vh = spViewport.clientHeight || window.innerHeight - 52;
    const s = Math.max(0.42, Math.min(0.85, Math.min(vw / (WORLD_W + 80), vh / (WORLD_H + 80))));
    cam.scale = s;
    cam.x = (vw - WORLD_W * s) / 2;
    cam.y = (vh - WORLD_H * s) / 2;
    applyCam();
  }

  function flyToStation(st) {
    const vw = spViewport.clientWidth || window.innerWidth;
    const vh = spViewport.clientHeight || window.innerHeight - 52;
    const targetScale = Math.max(0.68, Math.min(0.95, vw / 1350));
    const tx = vw / 2 - (st.x + 160) * targetScale;
    const ty = vh / 2 - (st.y + 135) * targetScale;
    const sx = cam.x, sy = cam.y, ss = cam.scale;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 480);
      const ease = 1 - Math.pow(1 - t, 3);
      cam.x = sx + (tx - sx) * ease;
      cam.y = sy + (ty - sy) * ease;
      cam.scale = ss + (targetScale - ss) * ease;
      applyCam();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function buildSpatial() {
    const svg = $("#spatial-cables");
    svg.innerHTML = SPATIAL_LINKS.map(([a, b]) => {
      const n1 = SPATIAL_STATIONS[a], n2 = SPATIAL_STATIONS[b];
      const x1 = n1.x + 160, y1 = n1.y + 135;
      const x2 = n2.x + 160, y2 = n2.y + 135;
      const cx = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
      return `<path class="cable-base" d="${d}"/><path class="cable-pulse" d="${d}"/>`;
    }).join("");

    $("#spatial-nodes").innerHTML = SPATIAL_STATIONS.map((s) => `
      <article class="sp-node" style="left:${s.x}px;top:${s.y}px">
        ${s.ch === 5
          ? `<div class="sp-node-media sp-node-dossier"><img src="${esc(s.img)}" alt="Portrait of Naveen Kumar S" loading="lazy"><div class="sp-dossier-meta"><span>SPEC // NK-2026</span><strong>Naveen Kumar S</strong><small>MCA '27 · 12 Verified Certs</small></div></div>`
          : `<div class="sp-node-media">${s.isVid ? `<video src="${esc(s.img)}" autoplay muted loop playsinline style="width:100%;height:100%;object-fit:cover"></video>` : `<img src="${esc(s.img)}" alt="${esc(s.title)}" loading="lazy">`}</div>`}
        <div class="sp-node-body">
          <div class="sp-node-top"><span>STATION ${s.num}</span><span>${s.status}</span></div>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.desc)}</p>
          <div class="sp-node-tags">${s.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <button type="button" class="btn-hw btn-hw-primary sp-enter-btn" data-enter-ch="${s.ch}">ENTER CHAPTER →</button>
        </div>
      </article>`).join("");

    $$("[data-enter-ch]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const ch = Number(b.dataset.enterCh);
      setMode("exhibition");
      goToChapter(ch);
    }));

    // Minimap dots
    const mx = 222 / WORLD_W;
    const my = 128 / WORLD_H;
    SPATIAL_STATIONS.forEach((s) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "mm-dot";
      dot.title = `Fly to ${s.num} ${s.title}`;
      dot.style.left = `${(s.x + 160) * mx}px`;
      dot.style.top = `${(s.y + 135) * my}px`;
      dot.addEventListener("click", () => flyToStation(s));
      mmSurface.appendChild(dot);
    });

    // Pan & Zoom
    let dragging = false, lx = 0, ly = 0;
    spViewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging || state.mode !== "spatial") return;
      cam.x += e.clientX - lx;
      cam.y += e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      applyCam();
    });
    window.addEventListener("pointerup", () => { dragging = false; });

    spViewport.addEventListener("wheel", (e) => {
      if (state.mode !== "spatial") return;
      e.preventDefault();
      const rect = spViewport.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const next = Math.max(0.42, Math.min(1.35, cam.scale * (e.deltaY > 0 ? 0.92 : 1.09)));
      const ratio = next / cam.scale;
      cam.x = px - (px - cam.x) * ratio;
      cam.y = py - (py - cam.y) * ratio;
      cam.scale = next;
      applyCam();
    }, { passive: false });

    $("#sp-zoom-in").addEventListener("click", () => { cam.scale = Math.min(1.35, cam.scale * 1.15); applyCam(); });
    $("#sp-zoom-out").addEventListener("click", () => { cam.scale = Math.max(0.42, cam.scale / 1.15); applyCam(); });
    $("#sp-fit").addEventListener("click", fitSpatial);
  }

  // ---------- Overlays (Drawer, Lightbox, Palette, Resumes) ----------
  const drawer = $("#detail-drawer");
  const lightbox = $("#cinema-lightbox");
  const lbImg = $("#lb-img");
  const lbVideo = $("#lb-video");
  const palette = $("#palette");
  const resumeModal = $("#resume-modal");
  let lastFocus = null;

  function openImageLightbox(src, caption) {
    lastFocus = document.activeElement;
    lbVideo.pause();
    lbVideo.hidden = true;
    lbVideo.removeAttribute("src");
    lbImg.src = src;
    lbImg.alt = caption || "";
    lbImg.hidden = false;
    $("#lb-cap").textContent = caption || "";
    lightbox.hidden = false;
    $("#close-lightbox")?.focus();
  }

  function openVideoLightbox(src, caption) {
    lastFocus = document.activeElement;
    lbImg.hidden = true;
    lbImg.removeAttribute("src");
    lbVideo.src = src;
    lbVideo.hidden = false;
    lbVideo.currentTime = 0;
    lbVideo.play().catch(() => {});
    $("#lb-cap").textContent = caption || "";
    lightbox.hidden = false;
    $("#close-lightbox")?.focus();
  }

  function showDrawer(meta, title, html) {
    lastFocus = document.activeElement;
    $("#drawer-meta").textContent = meta;
    $("#drawer-title").textContent = title;
    $("#drawer-body").innerHTML = html;
    drawer.hidden = false;
    $("#close-drawer")?.focus();
  }

  function openCaseDrawer(id) {
    const cs = DATA.caseStudies.find((c) => c.id === id);
    if (!cs) return;
    showDrawer(cs.status, cs.title, `
      <p>${esc(cs.summary)}</p>
      <h4>Problem</h4><p>${esc(cs.problem)}</p>
      <h4>Architecture</h4><p>${esc(cs.approach)}</p>
      <h4>Verified Highlights</h4>
      <ul class="note-list">${cs.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
      <h4>Stack</h4>
      <div class="drawer-tags">${cs.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <p class="honesty-note">${esc(cs.honestyNote)}</p>
      <div class="drawer-actions">
        <div style="display:flex;gap:8px;flex-wrap:wrap">${cs.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="btn-hw btn-hw-primary">${esc(l.label)} ↗</a>`).join("")}</div>
        <button type="button" class="btn-hw" id="d-close">CLOSE</button>
      </div>`);
    $("#d-close")?.addEventListener("click", closeOverlays);
  }

  function openProjectDrawer(id) {
    const idx = DATA.projects.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const p = DATA.projects[idx];
    const next = DATA.projects[(idx + 1) % DATA.projects.length];
    showDrawer(`${p.status} · ${p.year}`, p.title, `
      <pre class="schem-code" style="margin-bottom:14px">${esc(PROJECT_CODES[p.id] || p.summary)}</pre>
      <p>${esc(p.summary)}</p>
      <h4>Highlights</h4>
      <ul class="note-list">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
      <h4>Stack</h4>
      <div class="drawer-tags">${p.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="drawer-actions">
        <div style="display:flex;gap:8px;flex-wrap:wrap">${(p.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="btn-hw btn-hw-primary">${esc(l.label)} ↗</a>`).join("")}</div>
        <button type="button" class="btn-hw" id="d-next">NEXT: ${esc(next.title.split("—")[0].trim())} →</button>
      </div>`);
    $("#d-next")?.addEventListener("click", () => {
      state.activeArchiveId = next.id;
      if (state.chapter === 4) renderStageSchematic(next);
      openProjectDrawer(next.id);
    });
  }

  function openResumes() {
    lastFocus = document.activeElement;
    $("#resume-modal-list").innerHTML = DATA.profile.resumes.map((r) => `
      <div class="rm-card">
        <div><h4>${esc(r.title)}</h4><p>${esc(r.subtitle)}</p><small>${esc(r.tag)} · PDF</small></div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <a href="${esc(r.file)}" target="_blank" rel="noopener noreferrer" class="btn-hw">VIEW</a>
          <a href="${esc(r.file)}" download class="btn-hw btn-hw-primary">PDF ↓</a>
        </div>
      </div>`).join("");
    resumeModal.hidden = false;
    $("#close-resumes")?.focus();
  }

  const palItems = [
    ...CHAPTERS.map((c, i) => ({ label: `Chapter ${c.label}`, meta: "EXHIBITION", run: () => { setMode("exhibition"); goToChapter(i); } })),
    { label: "Open Infinite Spatial Architecture Map", meta: "MODE", run: () => setMode("spatial") },
    { label: "Theme: Bone // Signal Orange", meta: "THEME", run: () => setTheme("bone") },
    { label: "Theme: Stealth // Carbon Dark", meta: "THEME", run: () => setTheme("stealth") },
    ...DATA.projects.map((p) => ({ label: p.title, meta: p.status.toUpperCase(), run: () => openProjectDrawer(p.id) })),
    { label: "Play Speculative Decoding MP4 Reel", meta: "VIDEO", run: () => openVideoLightbox(REELS[0].src, REELS[0].caption) },
    { label: "Play VRAMCalc v2.4 Walkthrough", meta: "VIDEO", run: () => openVideoLightbox(REELS[1].src, REELS[1].caption) },
    { label: "Download Resumes [PDF]", meta: "ACTION", run: openResumes },
    { label: "Copy Email Address", meta: "ACTION", run: copyEmail },
  ];

  function renderPalette(q = "") {
    const query = q.trim().toLowerCase();
    const matches = palItems.filter((it) => !query || it.label.toLowerCase().includes(query) || it.meta.toLowerCase().includes(query));
    $("#palette-list").innerHTML = matches.length
      ? matches.map((m) => `<button type="button" class="pal-item" data-pi="${palItems.indexOf(m)}"><span>${esc(m.label)}</span><small>${esc(m.meta)}</small></button>`).join("")
      : `<div style="padding:16px;text-align:center;color:var(--ink-muted);font-family:var(--font-mono);font-size:0.78rem">NO MATCHES</div>`;
    $$(".pal-item", $("#palette-list")).forEach((b) => b.addEventListener("click", () => {
      const act = palItems[Number(b.dataset.pi)];
      closeOverlays();
      act?.run();
    }));
  }

  function openPalette() {
    lastFocus = document.activeElement;
    palette.hidden = false;
    $("#palette-input").value = "";
    renderPalette("");
    $("#palette-input").focus();
  }

  function closeOverlays() {
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lightbox.hidden = true;
    drawer.hidden = true;
    resumeModal.hidden = true;
    palette.hidden = true;
    if (lastFocus && typeof lastFocus.focus === "function") { lastFocus.focus(); lastFocus = null; }
  }

  $("#open-palette")?.addEventListener("click", openPalette);
  $("#palette-input")?.addEventListener("input", (e) => renderPalette(e.target.value));
  $("#open-resumes")?.addEventListener("click", openResumes);
  $("#close-drawer")?.addEventListener("click", closeOverlays);
  $("#close-resumes")?.addEventListener("click", closeOverlays);
  $("#close-lightbox")?.addEventListener("click", closeOverlays);
  [drawer, lightbox, palette, resumeModal].forEach((ov) => ov?.addEventListener("click", (e) => { if (e.target === ov) closeOverlays(); }));

  // ---------- Boot ----------
  buildChapters();
  buildScrubber();
  buildSpatial();
  goToChapter(0);
})();
