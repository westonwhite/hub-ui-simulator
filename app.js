/* Hub UI Simulator — Real C++/LVGL & Adafruit_GFX Firmware compiled to WebAssembly (Emscripten).
 * Clean demo data only. Zero secrets or private network addresses. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function fmt12(min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    const h = Math.floor(min / 60), mm = min % 60;
    let h12 = h % 12; if (!h12) h12 = 12;
    return h12 + ":" + String(mm).padStart(2, "0") + " " + (h >= 12 ? "PM" : "AM");
  }

  const DEVICES = [
    {
      id: "th10",
      name: "TarponHub10",
      sub: "10″ · 1024×600 · LVGL 9.6.0",
      w: 1024, h: 600,
      wasmDir: "wasm/hub10",
      script: "wasm/hub10/hub10.js",
      factory: "createHub10Module",
      engine: "Real ESP32-P4 C++ / LVGL 9.6.0 firmware (0.5.34-p20)",
      screens: [
        { idx: 0, label: "Home" },
        { idx: 1, label: "Tesla" },
        { idx: 2, label: "Weather" },
        { idx: 3, label: "Aviation" },
        { idx: 4, label: "Stocks" },
        { idx: 9, label: "System" },
      ],
      about: [
        "Hardware: Waveshare ESP32-P4 10.1″ 1024×600 touch display.",
        "Renderer: Exact real TarponHub10 C++ UI + LVGL 9.6.0 compiled to WebAssembly (RGB565→RGBA8888).",
        "Night controls: Auto Dim at Night (5%, 9:00 PM–6:45 AM), Auto Screen Off (12:00 AM–4:00 AM), manual brightness slider.",
      ],
    },
    {
      id: "smitty",
      name: "Smitty's Dash",
      sub: "7″ · 800×480 · LVGL 9.6.0",
      w: 800, h: 480,
      wasmDir: "wasm/smitty",
      script: "wasm/smitty/smitty.js",
      factory: "createSmittyModule",
      engine: "Real ESP32-S3 C++ / LVGL 9.6.0 firmware (v1.0.10) + real map tiles & aircraft silhouettes",
      screens: [
        { idx: 0, label: "Main" },
        { idx: 1, label: "Tracker" },
        { idx: 2, label: "Wx" },
        { idx: 3, label: "News" },
        { idx: 4, label: "Stocks" },
        { idx: 5, label: "Setup" },
      ],
      about: [
        "Hardware: Waveshare ESP32-S3 7″ 800×480 touch display.",
        "Renderer: Exact real DadHub7 C++ UI + LVGL 9.6.0 + real LittleFS aviation maps & aircraft silhouettes compiled to WebAssembly.",
        "Night controls: Auto Dim (9:00 PM–6:30 AM) and Auto Screen Off (12:00 AM–4:30 AM).",
      ],
    },
    {
      id: "bath",
      name: "Bathroom Mini",
      sub: "1.47″ · 172×320 · ST7789",
      w: 172, h: 320,
      mini: true,
      wasmDir: "wasm/mini",
      script: "wasm/mini/mini.js",
      factory: "createMiniModule",
      engine: "Real ESP32-C6 TarponWeatherClock C++ / Adafruit_GFX firmware",
      screens: [
        { idx: 0, label: "MAIN" },
        { idx: 1, label: "WIDE" },
        { idx: 2, label: "KCLW" },
        { idx: 3, label: "STOCKS" },
        { idx: 4, label: "NEWS" },
        { idx: 5, label: "TRAFFIC" },
      ],
      about: [
        "Hardware: Waveshare ESP32-C6 1.47″ 172×320 portrait ST7789 display.",
        "Renderer: Exact real TarponWeatherClock.ino + Adafruit_GFX 5×7 rasterizer compiled to WebAssembly.",
        "Tap the display (or use view buttons) to cycle MAIN, WIDE, KCLW, STOCKS, HEADLINES, and TRAFFIC.",
      ],
    },
    {
      id: "tony",
      name: "Tony's 7″ Hub",
      sub: "7″ Preview · 800×480",
      w: 800, h: 480,
      wasmDir: "wasm/smitty",
      script: "wasm/smitty/smitty.js",
      factory: "createSmittyModule",
      engine: "Future 7″ preview running Smitty's Dash real LVGL 9.6.0 WASM build",
      screens: [
        { idx: 0, label: "Main" },
        { idx: 1, label: "Tracker" },
        { idx: 2, label: "Wx" },
        { idx: 3, label: "News" },
        { idx: 4, label: "Stocks" },
        { idx: 5, label: "Setup" },
      ],
      about: [
        "Future 7″ display slot (on hold) previewed using the real Smitty's Dash LVGL 9.6.0 WebAssembly build.",
      ],
    },
  ];

  const VERSIONS = {
    th10:   { now: "0.5.34-p20", prop: "0.5.34-p21", prev: "0.5.34-p15" },
    smitty: { now: "v1.0.13",    prop: "v1.0.14",    prev: "v1.0.12" },
    bath:   { now: "TarponWeatherClock (6-view)", prop: "Proposed Night Dim build", prev: "previous bathroom build" },
    tony:   { now: "on hold (preview)", prop: "Tony 7″ v1.0.11 base", prev: "none" },
  };

  const CHANGES = {
    th10: {
      now: [
        "v0.5.34-p20 (live on Weston's 10-inch hub)",
        "Real LVGL 9.6.0 UI with System → Night dimming (5%, 9:00 PM–6:45 AM), Auto Screen Off (12:00 AM–4:00 AM), and manual brightness slider",
        "Fixed RAM-verified OTA puller + password-protected Remote Reboot (/api/reboot)",
      ],
      prop: [
        "v0.5.34-p21 (proposed)",
        "Off-network remote OTA pull so updates work from any Wi-Fi network",
        "Hundreds of local Weather Underground PWS stations on the Florida weather map with Off / Few / All toggle",
      ],
    },
    smitty: {
      now: [
        "v1.0.12 (published; once-a-morning auto-OTA and nightly maintenance reboot)",
        "Real LVGL 9.6.0 UI with live-compiled aviation basemaps, aircraft silhouettes, METARs, tides, stocks, and news",
        "Setup: manual Check for Update button",
      ],
      prop: [
        "v1.0.14 (published to Dad's OTA repo)",
        "KCGC / KCLW / 1A5 METARs load first; radar fixed (palette NEXRAD image) and retried every 30 s",
        "1A5 Franklin NC highlighted like KCGC/KCLW; South FL Updated pill moved off the Keys",
        "Main screen shows the closest plane picture right of the clock; Settings Power Off (double-tap to wake)",
        "KCGC Crystal River and KCLW Clearwater Airpark METARs always shown, drawn on top with bold labels",
        "Radar loads as one NEXRAD image per view, including Southeast",
        "FAA TFR outlines on every map view and the Wx radar map, with a TFR count chip",
      ],
    },
    bath: {
      now: [
        "Real TarponWeatherClock 172×320 firmware (MAIN, WIDE, KCLW, STOCKS, HEADLINES, TRAFFIC)",
        "Auto-cycles every 6 seconds; tap screen to advance immediately",
        "Full brightness day & night",
      ],
      prop: [
        "Proposed Night Dim mode: dims backlight to 12% from 10:00 PM to 6:30 AM",
        "Keeps all 6 live views and top Tesla status strip",
      ],
    },
    tony: {
      now: ["Preview slot (on hold) — running Smitty's Dash real LVGL 9.6.0 WASM firmware"],
      prop: ["Proposed Tony's 7″ Hub build based on Smitty's Dash v1.0.11 with overnight auto-OTA"],
    },
  };

  const S = {
    dev: "th10",
    t: 12 * 60 + 15,
    run: false,
    mode: "now",
  };
  try {
    const d = localStorage.getItem("hus.dev");
    if (d && DEVICES.some(x => x.id === d)) S.dev = d;
    const m = localStorage.getItem("hus.mode");
    if (m === "proposed") S.mode = m;
  } catch (e) {}

  const PROP = () => S.mode === "proposed";
  const currentDev = () => DEVICES.find(d => d.id === S.dev) || DEVICES[0];

  // Script loader cache + module instance cache
  const scriptPromises = {};
  function loadScript(src) {
    if (!scriptPromises[src]) {
      scriptPromises[src] = new Promise((resolve, reject) => {
        const el = document.createElement("script");
        el.src = src;
        el.onload = resolve;
        el.onerror = () => reject(new Error("Failed to load " + src));
        document.head.appendChild(el);
      });
    }
    return scriptPromises[src];
  }

  let activeMod = null;
  let activeDev = null;
  let tickTimer = null;
  let clockTimer = null;
  let canvasEl = null;
  let ctx2d = null;
  let imgData = null;
  let dimEl = null;
  let mountSeq = 0;

  function stopLoop() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  function renderDevicesNav() {
    const nav = $("#devices");
    nav.innerHTML = DEVICES.map(d =>
      '<button class="dev-btn' + (d.id === S.dev ? " on" : "") + '" data-dev="' + d.id + '">' +
      '<b>' + d.name + '</b><small>' + d.sub + '</small></button>'
    ).join("");
  }

  function renderChanges() {
    const c = CHANGES[S.dev] || CHANGES.th10;
    const p = PROP();
    $("#modeNow").classList.toggle("on", !p);
    $("#modeProp").classList.toggle("on", p);
    $("#changes").classList.toggle("prop", p);
    const dev = currentDev();
    $("#changesH").textContent = p
      ? "What changes in Proposed · " + dev.name
      : "Now (current) · " + dev.name + " — switch to Proposed to see planned changes";
    $("#changesList").innerHTML = (p ? c.prop : c.now).map(x => "<li>" + x + "</li>").join("");
    renderActionSubs();
  }

  function applyScale() {
    const dev = currentDev();
    const stage = $("#stage");
    const fit = $("#fit");
    const scaler = $("#scaler");
    if (!stage || !fit || !scaler) return;
    const pad = dev.mini ? 28 : 44;
    const bezelW = dev.w + pad;
    const bezelH = dev.h + pad + (dev.mini ? 0 : 4);
    const availW = Math.max(260, stage.clientWidth - 44);
    const maxH = dev.mini ? 560 : 660;
    const scale = Math.min(availW / bezelW, maxH / bezelH, dev.mini ? 1.65 : 1.0);
    scaler.style.width = bezelW + "px";
    scaler.style.height = bezelH + "px";
    scaler.style.transform = "scale(" + scale.toFixed(4) + ")";
    scaler.style.transformOrigin = "0 0";
    fit.style.width = Math.ceil(bezelW * scale) + "px";
    fit.style.height = Math.ceil(bezelH * scale) + "px";
  }

  function updateBrightnessUI() {
    if (!activeMod || !dimEl) return;
    const bri = activeMod._sim_get_brightness ? activeMod._sim_get_brightness() : 100;
    const opacity = bri <= 0 ? 1 : clamp(1 - (bri / 100) * 0.92 - 0.08, 0, 0.92);
    dimEl.style.opacity = bri >= 100 ? "0" : opacity.toFixed(3);
    const stage = $("#stage");
    if (stage) stage.style.setProperty("--glow", (bri / 100).toFixed(2));

    const ns = $("#nightState");
    const ni = $("#nightInfo");
    if (ns) {
      ns.textContent = bri <= 0 ? "Screen off" : (bri <= 20 ? "Dimmed (" + bri + "%)" : "Day (" + bri + "%)");
      ns.className = "pill " + (bri <= 0 ? "off" : (bri <= 20 ? "dim" : "day"));
    }
    if (ni) {
      ni.innerHTML =
        "<div><span>Effective backlight</span><b>" + bri + "%</b></div>" +
        "<div><span>Firmware engine</span><b>WASM (exact)</b></div>";
    }
  }

  function updateClockUI() {
    const h = Math.floor(S.t / 60) % 24;
    const m = S.t % 60;
    $("#bigTime").textContent = fmt12(S.t);
    $("#timeSlider").value = String(S.t);
    $("#clockState").textContent = S.run ? "Running" : "Manual";
    if (activeMod && activeMod._sim_set_time) {
      activeMod._sim_set_time(h, m);
    }
    updateBrightnessUI();
  }

  function renderPanelMeta() {
    const dev = currentDev();
    $("#timeChips").innerHTML = [
      ["Morning", 8 * 60 + 30],
      ["Noon", 12 * 60 + 15],
      ["Evening", 21 * 60 + 30],
      ["Late Night", 2 * 60 + 15],
    ].map(([lbl, mins]) => '<button class="chip" data-t="' + mins + '">' + lbl + "</button>").join("");

    $("#settingsTitle").textContent = "Quick screen jump · " + dev.name;
    $("#settingsBody").innerHTML =
      '<p class="muted small">Tap directly on the display above to interact with the real firmware, or jump to a screen:</p>' +
      '<div class="quick-screens" id="quickScreens">' +
      dev.screens.map(sc => '<button class="btn" data-scr="' + sc.idx + '">' + sc.label + "</button>").join("") +
      "</div>";

    $("#aboutBody").innerHTML = dev.about.map(line => "<p>" + line + "</p>").join("");

    // Render 24h timeline bar
    const tl = $("#timeline");
    if (tl) {
      const pct = (S.t / 1440 * 100).toFixed(2);
      tl.innerHTML = '<div class="tl-now" style="left:' + pct + '%"></div>';
    }
  }

  function blitFrame() {
    if (!activeMod || !ctx2d || !imgData) return;
    if (!activeMod._sim_dirty()) return;
    const fbPtr = activeMod._sim_fb();
    const byteLen = activeDev.w * activeDev.h * 4;
    imgData.data.set(activeMod.HEAPU8.subarray(fbPtr, fbPtr + byteLen));
    ctx2d.putImageData(imgData, 0, 0);
  }

  function wireCanvasPointer(canvas, dev) {
    let down = false;
    function toNative(e) {
      const rect = canvas.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * dev.w);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * dev.h);
      return [clamp(x, 0, dev.w - 1), clamp(y, 0, dev.h - 1)];
    }
    canvas.addEventListener("pointerdown", e => {
      if (!activeMod) return;
      down = true;
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = toNative(e);
      activeMod._sim_pointer(x, y, 1);
      activeMod._sim_tick(16);
      blitFrame();
      updateBrightnessUI();
    });
    canvas.addEventListener("pointermove", e => {
      if (!down || !activeMod) return;
      const [x, y] = toNative(e);
      activeMod._sim_pointer(x, y, 1);
    });
    function release(e) {
      if (!down || !activeMod) return;
      down = false;
      const [x, y] = toNative(e);
      activeMod._sim_pointer(x, y, 0);
      activeMod._sim_tick(16);
      blitFrame();
      updateBrightnessUI();
    }
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
  }

  async function mount() {
    const seq = ++mountSeq;
    stopLoop();
    activeMod = null;
    const dev = currentDev();
    activeDev = dev;

    renderDevicesNav();
    renderChanges();
    renderPanelMeta();

    const pad = dev.mini ? 14 : 18;
    const scaler = $("#scaler");
    scaler.innerHTML =
      '<div class="frame' + (dev.mini ? " mini" : "") + '">' +
      '  <div class="wasm-screen" style="width:' + dev.w + 'px;height:' + dev.h + 'px">' +
      '    <canvas class="wasm-canvas" id="wasmCanvas" width="' + dev.w + '" height="' + dev.h + '"></canvas>' +
      '    <div class="wasm-dim-overlay" id="wasmDim" style="opacity:0"></div>' +
      '    <div class="wasm-loading" id="wasmLoading">Loading real ' + dev.name + ' WebAssembly firmware…</div>' +
      '  </div>' +
      '</div>';

    $("#caption").innerHTML = '<span class="wasm-badge">REAL WASM</span>' + dev.engine + " · " + dev.w + "×" + dev.h + " native";

    canvasEl = $("#wasmCanvas");
    ctx2d = canvasEl.getContext("2d", { alpha: false });
    imgData = ctx2d.createImageData(dev.w, dev.h);
    dimEl = $("#wasmDim");
    wireCanvasPointer(canvasEl, dev);
    applyScale();

    try {
      await loadScript(dev.script);
      if (seq !== mountSeq) return;
      const factory = window[dev.factory];
      if (typeof factory !== "function") throw new Error("Missing WASM factory " + dev.factory);
      const mod = await factory({
        locateFile: (path) => dev.wasmDir + "/" + path,
      });
      if (seq !== mountSeq) return;

      activeMod = mod;
      mod._sim_start();
      if (mod._sim_set_mode) mod._sim_set_mode(PROP() ? 1 : 0);
      if (mod._sim_set_time) mod._sim_set_time(Math.floor(S.t / 60) % 24, S.t % 60);
      mod._sim_tick(50);
      blitFrame();
      updateClockUI();

      const ld = $("#wasmLoading");
      if (ld) ld.hidden = true;

      // Drive LVGL/firmware loop via setInterval (~25 ms), not requestAnimationFrame
      tickTimer = setInterval(() => {
        if (!activeMod) return;
        activeMod._sim_tick(25);
        blitFrame();
      }, 25);

      window.__hubSim.ready = true;
    } catch (err) {
      console.error("[HubSim WASM]", err);
      const ld = $("#wasmLoading");
      if (ld) ld.textContent = "Failed to load WASM firmware: " + (err && err.message ? err.message : String(err));
    }
  }

  // Event wiring
  $("#devices").addEventListener("click", e => {
    const b = e.target.closest(".dev-btn");
    if (!b || b.dataset.dev === S.dev) return;
    S.dev = b.dataset.dev;
    try { localStorage.setItem("hus.dev", S.dev); } catch (ex) {}
    history.replaceState(null, "", "#" + S.dev);
    window.__hubSim.ready = false;
    mount();
  });

  $("#modeBar").addEventListener("click", e => {
    const b = e.target.closest(".seg-btn");
    if (!b) return;
    const m = b.dataset.mode;
    if (m !== "now" && m !== "proposed") return;
    S.mode = m;
    try { localStorage.setItem("hus.mode", m); } catch (ex) {}
    if (activeMod && activeMod._sim_set_mode) {
      activeMod._sim_set_mode(PROP() ? 1 : 0);
      activeMod._sim_tick(32);
      blitFrame();
    }
    renderChanges();
    updateBrightnessUI();
  });

  $("#timeSlider").addEventListener("input", e => {
    S.t = Number(e.target.value) || 0;
    updateClockUI();
    renderPanelMeta();
  });

  $("#timeChips").addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if (!b) return;
    S.t = Number(b.dataset.t) || 0;
    updateClockUI();
    renderPanelMeta();
  });

  $("#runClock").addEventListener("change", e => {
    S.run = !!e.target.checked;
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
    if (S.run) {
      clockTimer = setInterval(() => {
        S.t = (S.t + 1) % 1440;
        updateClockUI();
      }, 1000);
    }
    updateClockUI();
  });

  $("#realTime").addEventListener("click", () => {
    const d = new Date();
    S.t = d.getHours() * 60 + d.getMinutes();
    updateClockUI();
    renderPanelMeta();
  });

  $("#tapWake").addEventListener("click", () => {
    if (!activeMod) return;
    activeMod._sim_pointer(Math.floor(activeDev.w / 2), Math.floor(activeDev.h / 2), 1);
    activeMod._sim_tick(32);
    activeMod._sim_pointer(Math.floor(activeDev.w / 2), Math.floor(activeDev.h / 2), 0);
    activeMod._sim_tick(32);
    blitFrame();
    updateBrightnessUI();
  });

  $("#settingsBody").addEventListener("click", e => {
    const b = e.target.closest("[data-scr]");
    if (!b || !activeMod || !activeMod._sim_goto_screen) return;
    activeMod._sim_goto_screen(Number(b.dataset.scr) || 0);
    blitFrame();
  });

  $("#resetSettings").addEventListener("click", () => {
    S.t = 12 * 60 + 15;
    S.mode = "now";
    mount();
  });

  window.addEventListener("resize", applyScale);

  // ---------- Unlock code (3781, SHA-256 hashed only) + Grok Bot relay ----------
  const UNLOCK_HASH = "2f8ef9d7bbd2a6126f69e4a3728b19ae77f3d14327e33dd7b003be1d8c2df895";
  const RELAY = "https://script.google.com/macros/s/AKfycbw_ynehOgGYGb0JMf9Bqr956wiDqpfW4KDeMUWm7m0xTsd8idV07R978MQ7c-9nP14-/exec";
  const unlocked = () => { try { return localStorage.getItem("hus.unlock") === UNLOCK_HASH; } catch (e) { return false; } };
  async function sha256(t) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  let pin = "", pendingReq = null;
  function renderLockState() {
    const u = unlocked();
    $("#actionBar").classList.toggle("locked", !u);
    $("#abLock").textContent = u ? "🔓" : "🔒";
    $("#abState").textContent = u ? "Unlocked on this browser · requests go to Grok Bot" : "Enter the code once to unlock these buttons";
  }
  function renderPin() {
    $$("#pinDots i").forEach((d, i) => d.classList.toggle("on", i < pin.length));
  }
  function openLock(after) { pendingReq = after || null; pin = ""; $("#pinMsg").textContent = ""; renderPin(); $("#lockModal").hidden = false; }
  function closeLock() { $("#lockModal").hidden = true; }
  async function pinKey(k) {
    if (k === "cancel") { closeLock(); return; }
    if (k === "del") { pin = pin.slice(0, -1); renderPin(); return; }
    if (!/^[0-9]$/.test(k) || pin.length >= 4) return;
    pin += k; renderPin();
    if (pin.length < 4) return;
    const h = await sha256(pin);
    if (h === UNLOCK_HASH) {
      try { localStorage.setItem("hus.unlock", h); } catch (e) {}
      closeLock(); renderLockState();
      const a = pendingReq; pendingReq = null; if (a) openReq(a);
    } else {
      $("#pinMsg").textContent = "Wrong code, try again";
      $("#lockModal").querySelector(".modal").classList.remove("shake");
      void $("#lockModal").offsetWidth;
      $("#lockModal").querySelector(".modal").classList.add("shake");
      pin = ""; setTimeout(renderPin, 250);
    }
  }
  $("#keypad").addEventListener("click", e => { const b = e.target.closest("button"); if (b) pinKey(b.dataset.k); });
  $("#lockModal").addEventListener("click", e => { if (e.target.id === "lockModal") closeLock(); });
  document.addEventListener("keydown", e => {
    if (!$("#lockModal").hidden) {
      if (/^[0-9]$/.test(e.key)) pinKey(e.key);
      else if (e.key === "Backspace") pinKey("del");
      else if (e.key === "Escape") closeLock();
    } else if (!$("#reqModal").hidden && e.key === "Escape") $("#reqModal").hidden = true;
  });

  function renderActionSubs() {
    const v = VERSIONS[S.dev] || VERSIONS.th10;
    $("#rollSub").textContent = currentDev().name + " · " + v.prop;
  }
  let reqKind = "suggest";
  function reqText() {
    const dev = currentDev(), v = VERSIONS[S.dev] || VERSIONS.th10;
    const showing = PROP() ? "Proposed" : "Now";
    const note = $("#reqNote").value.trim();
    let head;
    if (reqKind === "suggest") head = "Hub UI Simulator: suggestion for " + dev.name + " (viewing " + showing + ", now " + v.now + ", proposed " + v.prop + ")";
    else if (reqKind === "rollout") head = "Hub UI Simulator: ROLL OUT UPDATE to " + dev.name + ": install " + v.prop + " (currently " + v.now + ")";
    else head = "Hub UI Simulator: ROLL BACK " + dev.name + " from " + v.now + " to " + v.prev;
    return head + (note ? "\nNote: " + note : "");
  }
  function refreshReq() {
    const t = reqText();
    $("#reqPayload").textContent = t;
    $("#reqMail").href = "mailto:westonhelper@mail.grokbot.com?subject=" + encodeURIComponent(t.split("\n")[0]) + "&body=" + encodeURIComponent(t + "\n\nFrom: https://westonwhite.github.io/hub-ui-simulator/");
  }
  function openReq(kind) {
    reqKind = kind;
    const dev = currentDev(), v = VERSIONS[S.dev] || VERSIONS.th10;
    const titles = { suggest: "Suggest a Change", rollout: "Roll Out Update", rollback: "Roll Back to Previous Build" };
    $("#reqTitle").textContent = titles[kind];
    $("#reqDesc").textContent = kind === "suggest" ? "Tell Grok Bot what to change on " + dev.name + "."
      : kind === "rollout" ? "Asks Grok Bot to roll out " + v.prop + " to " + dev.name + ". Nothing is flashed until Grok Bot acts on it."
      : "Asks Grok Bot to roll " + dev.name + " back from " + v.now + " to " + v.prev + ". Nothing changes until Grok Bot acts on it.";
    $("#reqNote").value = "";
    $("#reqNote").style.display = "";
    $("#reqNote").placeholder = kind === "suggest" ? "What should change?" : "Optional note";
    $("#reqStatus").textContent = ""; $("#reqStatus").className = "req-status";
    $("#reqSend").disabled = false;
    refreshReq();
    $("#reqModal").hidden = false;
    setTimeout(() => { if (kind === "suggest") $("#reqNote").focus(); }, 50);
  }
  $("#actionBar").addEventListener("click", e => {
    const b = e.target.closest(".abtn"); if (!b) return;
    if (!unlocked()) openLock(b.dataset.req); else openReq(b.dataset.req);
  });
  $("#reqNote").addEventListener("input", refreshReq);
  $("#reqCancel").addEventListener("click", () => { $("#reqModal").hidden = true; });
  $("#reqModal").addEventListener("click", e => { if (e.target.id === "reqModal") $("#reqModal").hidden = true; });
  $("#reqCopy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(reqText()); $("#reqStatus").textContent = "Copied"; }
    catch (e) { $("#reqStatus").textContent = "Copy failed, select the text above instead"; }
  });
  $("#reqSend").addEventListener("click", () => {
    if (reqKind === "suggest" && !$("#reqNote").value.trim()) { $("#reqStatus").textContent = "Type your suggestion first"; return; }
    const st = $("#reqStatus");
    st.className = "req-status"; st.textContent = "Sending…";
    $("#reqSend").disabled = true;
    const payload = { requester: "weston", audience: "grok", tag: reqKind === "suggest" ? "suggestion" : "note", page: "Hub UI Simulator", url: "https://westonwhite.github.io/hub-ui-simulator/", text: reqText() };
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 20000);
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), signal: ctl.signal })
      .then(r => r.text()).then(raw => {
        clearTimeout(timer);
        let d = null; try { d = JSON.parse(raw); } catch (e) {}
        if (d && d.ok) { st.className = "req-status ok"; st.textContent = "Sent to Grok Bot" + (d.number ? " (request #" + d.number + ")" : ""); }
        else throw new Error("refused");
      }).catch(() => {
        clearTimeout(timer);
        $("#reqSend").disabled = false;
        st.className = "req-status bad"; st.textContent = "Couldn't send from here. Use Copy request or Email it instead.";
      });
  });

  // Expose test harness hook
  window.__hubSim = {
    ready: false,
    selectDevice(id) {
      if (!DEVICES.some(d => d.id === id)) return;
      S.dev = id;
      window.__hubSim.ready = false;
      mount();
    },
    gotoScreen(idx) {
      if (activeMod && activeMod._sim_goto_screen) {
        activeMod._sim_goto_screen(idx);
        blitFrame();
      }
    },
    setTime(h, m) {
      S.t = (h % 24) * 60 + (m % 60);
      updateClockUI();
    },
  };

  renderLockState();
  renderActionSubs();
  (() => {
    const h = location.hash.replace("#", "");
    if (DEVICES.some(d => d.id === h)) S.dev = h;
  })();
  window.addEventListener("hashchange", () => {
    const h = location.hash.replace("#", "");
    if (DEVICES.some(d => d.id === h) && h !== S.dev) {
      S.dev = h;
      window.__hubSim.ready = false;
      mount();
    }
  });
  mount();
})();
