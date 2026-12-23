/* Hub UI Simulator - static, demo data only. */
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
function hm(min) {
  min = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(min / 60); let h12 = h % 12; if (!h12) h12 = 12;
  return h12 + ":" + String(min % 60).padStart(2, "0");
}
const ampm = (min) => (Math.floor(min / 60) % 24) >= 12 ? "PM" : "AM";
function inWin(m, a, b) { if (a === b) return false; return a < b ? (m >= a && m < b) : (m >= a || m < b); }

const S = {
  dev: "smitty", t: 12 * 60, sec: 0, run: false, wakeUntil: 0,
  dad: { tab: 1, preset: 0, radar: true, gray: false, wxFc: false, region: 0, newsPage: 0, stock: 0, range: 0, reader: -1, modal: "",
         bri: 100, autodim: true, dimS: 21 * 60, dimE: 6 * 60 + 45, autooff: true, offS: 23 * 60 + 30, offE: 5 * 60 },
  th: { tab: 0, tesla: 0, news: "All", ev: "Soonest", night: false, modal: "",
        bri: 100, autodim: true, dimS: 21 * 60, dimE: 6 * 60 + 45, autooff: true, offS: 23 * 60 + 30, offE: 5 * 60,
        tiles: { "Fan Light (WiZ)": false, "Living Room": true, "Kitchen Light": false, "Dining Room": false, "Pool light": false, "Irrigation": false, "Pump": false, "Umbrellas": false } },
  ck: { view: 0, auto: true, last: 0, pausedUntil: 0 },
  mode: "now", dadAutoUpd: true, ckNightDim: true, ckPauseTap: true, thRebootMsg: "",
};
try { const d = localStorage.getItem("hus.dev"); if (d) S.dev = d; const m = localStorage.getItem("hus.mode"); if (m === "proposed") S.mode = m; } catch (e) {}
const PROP = () => S.mode === "proposed";
const DEFAULTS = { bri: 100, autodim: true, dimS: 21 * 60, dimE: 6 * 60 + 45, autooff: true, offS: 23 * 60 + 30, offE: 5 * 60 };

const DEVICES = [
  { id: "smitty", name: "Smitty's Hub", sub: "7\" · 800×480", w: 800, h: 480 },
  { id: "th10", name: "TarponHub10", sub: "10\" · 1024×600", w: 1024, h: 600 },
  { id: "bath", name: "Bathroom Mini", sub: "1.47\" · 172×320", w: 172, h: 320, mini: true },
  { id: "tony", name: "Tony's 7\" Hub", sub: "Template · coming soon", w: 800, h: 480 },
];

const PLANES = [
  { x: 300, y: 150, h: 40, call: "N512PA", type: "C172", dist: 6.4, col: "#00DCFF", closest: true },
  { x: 200, y: 250, h: 300, call: "SWA2214", type: "B737", dist: 21, col: "#FFB020" },
  { x: 430, y: 90, h: 120, call: "N77GX", type: "SR22", dist: 14, col: "#E879F9" },
  { x: 120, y: 120, h: 200, call: "DAL1180", type: "A321", dist: 38, col: "#4DA6FF" },
  { x: 480, y: 290, h: 20, call: "N2311Q", type: "PA28", dist: 18, col: "#4DA6FF" },
  { x: 330, y: 330, h: 340, call: "JBU604", type: "A320", dist: 44, col: "#FFB020" },
];
const STOCKS = [
  { s: "GLD", p: 246.18, c: 0.42 }, { s: "CG", p: 41.05, c: -0.63 }, { s: "SF", p: 128.40, c: 1.12 },
  { s: "JPM", p: 241.77, c: 0.35 }, { s: "SPCX", p: 38.90, c: 2.10 }, { s: "TSLA", p: 431.22, c: -1.48 },
  { s: "META", p: 664.10, c: 0.88 }, { s: "GOOGL", p: 196.54, c: 0.21 },
];
const IDX = [{ s: "DOW", p: "43,182.5", c: 0.31 }, { s: "S&P 500", p: "6,042.8", c: 0.22 }, { s: "NASDAQ", p: "19,876.3", c: -0.14 }];
const NEWS = [
  ["Markets hold steady heading into the holiday week", "Newsmax · 42 min ago"],
  ["Cold front to bring the season's chilliest morning to the Nature Coast", "Fox Weather · 1 hr ago"],
  ["County commissioners approve Crystal River waterfront walkway plan", "Citrus County Chronicle · 2 hrs ago"],
  ["General aviation groups push for simpler ADS-B rebate program", "AVweb · 3 hrs ago"],
  ["SpaceX targets weekend launch window from the Cape", "Spaceflight Now · 3 hrs ago"],
  ["Gulf water temperatures dip after last week's front", "Fox Weather · 4 hrs ago"],
  ["Homosassa refuge announces winter manatee viewing hours", "Citrus County Chronicle · 5 hrs ago"],
  ["Fed officials signal patience on rates into the new year", "Newsmax · 6 hrs ago"],
  ["Sun 'n Fun organizers open early volunteer registration", "AVweb · 7 hrs ago"],
  ["Gold edges higher as investors look for safety", "Market news demo · 8 hrs ago"],
];
const FC = {
  0: { d: [["Today", 71, 52, "Partly cloudy", 10, "⛅"], ["Thu", 68, 49, "Mostly sunny", 0, "🌤️"], ["Fri", 66, 47, "Sunny", 0, "☀️"], ["Sat", 70, 51, "Few clouds", 5, "🌤️"]] },
  1: { d: [["Today", 48, 29, "Clear", 0, "☀️"], ["Thu", 45, 27, "Mostly sunny", 0, "🌤️"], ["Fri", 50, 31, "Partly cloudy", 10, "⛅"], ["Sat", 52, 33, "Cloudy", 20, "☁️"]] },
  2: { d: [["Today", 74, 58, "Partly cloudy", 10, "⛅"], ["Thu", 72, 55, "Sunny", 0, "☀️"], ["Fri", 70, 54, "Sunny", 0, "☀️"], ["Sat", 73, 57, "Few clouds", 5, "🌤️"]] },
  3: { d: [["Today", 78, 69, "Breezy", 20, "🌤️"], ["Thu", 77, 68, "Partly cloudy", 10, "⛅"], ["Fri", 76, 67, "Sunny", 0, "☀️"], ["Sat", 78, 70, "Few clouds", 10, "🌤️"]] },
};
const REGIONS = ["Crystal River", "Franklin NC", "Tampa/Clearwater", "Key West"];
const FLYINS = ["Sat Dec 26 · Cedar Key Fly-In & Seafood (KCDK)", "Sun Dec 27 · Williston Pyper Kub Cafe (X60)", "Jan 2027 · Sebring Sport Aviation (KSEF)"];

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function flOutline(ctx, ox, oy, sx, sy) {
  const pts = [[0.02,0.08],[0.30,0.06],[0.36,0.14],[0.42,0.12],[0.50,0.16],[0.55,0.30],[0.60,0.46],[0.66,0.62],[0.70,0.80],[0.66,0.95],[0.60,0.96],[0.58,0.84],[0.52,0.66],[0.47,0.50],[0.44,0.36],[0.40,0.26],[0.30,0.20],[0.12,0.18],[0.02,0.14]];
  ctx.beginPath();
  pts.forEach((p, i) => { const x = ox + p[0] * sx, y = oy + p[1] * sy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.closePath();
}
function drawRadarBlobs(ctx, W, H, seed, alpha) {
  const rnd = mulberry(seed);
  for (let i = 0; i < 9; i++) {
    const x = rnd() * W, y = rnd() * H, r = 14 + rnd() * 40;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const c = rnd();
    const col = c < .55 ? "61,220,106" : c < .85 ? "255,225,77" : "255,90,90";
    g.addColorStop(0, "rgba(" + col + "," + alpha + ")"); g.addColorStop(1, "rgba(" + col + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}
function planeIcon(ctx, x, y, hdg, col, sz) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(hdg * Math.PI / 180);
  ctx.fillStyle = col; ctx.strokeStyle = "#000"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz * .25, -sz * .2); ctx.lineTo(sz, sz * .2); ctx.lineTo(sz, sz * .45);
  ctx.lineTo(sz * .2, sz * .3); ctx.lineTo(sz * .15, sz * .8); ctx.lineTo(sz * .45, sz); ctx.lineTo(-sz * .45, sz);
  ctx.lineTo(-sz * .15, sz * .8); ctx.lineTo(-sz * .2, sz * .3); ctx.lineTo(-sz, sz * .45); ctx.lineTo(-sz, sz * .2); ctx.lineTo(-sz * .25, -sz * .2); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
}
function drawDadMap(cv, preset, radar, gray, mini) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv);
  ctx.fillStyle = gray ? "#26303D" : (mini ? "#132842" : "#0A1420"); ctx.fillRect(0, 0, W, H);
  const zoom = [1, 1.8, 1.5, 0.8][preset] || 1;
  const off = [[0, 0], [-0.55, -0.25], [-0.6, -0.9], [-0.1, -0.1]][preset] || [0, 0];
  ctx.save();
  if (!mini) ctx.translate(off[0] * W * 0.6, off[1] * H * 0.6);
  const sx = W * (mini ? 1.1 : 0.95) * zoom, sy = H * (mini ? 1.25 : 1.05) * zoom;
  const ox = mini ? -W * 0.05 : W * 0.02, oy = mini ? -H * 0.05 : 0;
  flOutline(ctx, ox, oy, sx, sy);
  ctx.fillStyle = gray ? "#3A4656" : (mini ? "#1E3A5C" : "#13243A"); ctx.fill();
  ctx.lineWidth = mini ? 1.6 : 1.4; ctx.strokeStyle = mini ? "#5C8AB5" : "#3E6A96"; ctx.stroke();
  if (radar) drawRadarBlobs(ctx, W, H, 7 + preset, mini ? 0.55 : 0.7);
  ctx.restore();
  if (mini) {
    const cx = W / 2, cy = H / 2;
    ctx.strokeStyle = "#3A628C"; ctx.lineWidth = 1.2;
    [24, 48, 72].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); });
    ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
    [[cx + 30, cy - 20, 30], [cx - 45, cy + 25, 200], [cx + 55, cy + 30, 120]].forEach(p => planeIcon(ctx, p[0], p[1], p[2], "#00DCFF", 6));
  }
}
function drawPlanes(cv) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, LW(cv), LH(cv));
  PLANES.forEach(p => {
    ctx.strokeStyle = p.col; ctx.globalAlpha = .55; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = 6; k >= 1; k--) { const a = (p.h + 180) * Math.PI / 180; const x = p.x + Math.sin(a) * k * 9, y = p.y - Math.cos(a) * k * 9; k === 6 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.globalAlpha = 1;
    if (p.closest) { ctx.strokeStyle = "#00DCFF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, 7); ctx.stroke(); }
    planeIcon(ctx, p.x, p.y, p.h, p.col, p.closest ? 11 : 8);
    ctx.fillStyle = p.col; ctx.font = "12px Segoe UI, sans-serif"; ctx.fillText(p.call, p.x + 12, p.y - 8);
  });
}
function drawWxMap(cv) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv);
  ctx.fillStyle = "#0A1420"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#13243A"; ctx.strokeStyle = "#3E6A96"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(40, 20); ctx.lineTo(560, 10); ctx.lineTo(600, 60); ctx.lineTo(520, 120); ctx.lineTo(470, 150); ctx.lineTo(440, 250); ctx.lineTo(400, 350); ctx.lineTo(380, 372); ctx.lineTo(350, 330); ctx.lineTo(330, 230); ctx.lineTo(300, 170); ctx.lineTo(200, 150); ctx.lineTo(60, 140); ctx.closePath(); ctx.fill(); ctx.stroke();
  drawRadarBlobs(ctx, W, H, 3, 0.6);
  const apts = [["KATL", 330, 90, "#3DDC6A"], ["KCLT", 420, 50, "#3DDC6A"], ["KJAX", 430, 170, "#3B8EF0"], ["KTLH", 300, 175, "#3DDC6A"], ["KCGC", 330, 215, "#3DDC6A"], ["KTPA", 350, 260, "#3DDC6A"], ["KMCO", 410, 250, "#3DDC6A"], ["KMIA", 470, 345, "#3DDC6A"], ["1A5", 330, 60, "#3DDC6A"], ["KCHS", 500, 90, "#FF5A5A"]];
  ctx.font = "12px Segoe UI, sans-serif";
  apts.forEach(a => { ctx.fillStyle = a[3]; ctx.beginPath(); ctx.arc(a[1], a[2], 6, 0, 7); ctx.fill(); ctx.fillStyle = "#F2F6FB"; ctx.fillText(a[0], a[1] + 9, a[2] + 4); });
  ctx.strokeStyle = "#3B8EF0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(120, 40); ctx.quadraticCurveTo(250, 120, 300, 200); ctx.stroke();
  ctx.fillStyle = "#3B8EF0"; for (let i = 0; i < 5; i++) { const x = 150 + i * 30, y = 60 + i * 28; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y + 4); ctx.lineTo(x + 2, y + 12); ctx.fill(); }
}
function drawTide(cv) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv);
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "#24344F"; ctx.beginPath(); ctx.moveTo(0, H * .55); ctx.lineTo(W, H * .55); ctx.stroke();
  ctx.beginPath();
  for (let x = 0; x <= W; x += 4) { const y = H * .55 - Math.sin((x / W) * Math.PI * 2.1 - 0.6) * H * .36; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.strokeStyle = "#00DCFF"; ctx.lineWidth = 2; ctx.stroke();
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = "rgba(0,220,255,.10)"; ctx.fill();
  const nx = W * 0.62, ny = H * .55 - Math.sin((nx / W) * Math.PI * 2.1 - 0.6) * H * .36;
  ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.arc(nx, ny, 4, 0, 7); ctx.fill();
}
function drawChart(cv, seed, up, range) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv);
  ctx.fillStyle = "#0A1018"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#1b2a40"; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 4); ctx.lineTo(W, H * i / 4); ctx.stroke(); }
  const rnd = mulberry(seed * 17 + range * 3);
  const n = range === 0 ? 78 : range === 1 ? 120 : 160;
  let v = 0.5; const pts = [];
  for (let i = 0; i < n; i++) { v += (rnd() - 0.5 + (up ? 0.012 : -0.012)) * 0.12; v = clamp(v, 0.08, 0.92); pts.push(v); }
  const col = up ? "#3DDC6A" : "#FF5A5A";
  ctx.beginPath(); pts.forEach((p, i) => { const x = i / (n - 1) * W, y = H - p * H; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = up ? "rgba(61,220,106,.12)" : "rgba(255,90,90,.12)"; ctx.fill();
}
function drawSpark(cv, col, seed) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv); const rnd = mulberry(seed);
  ctx.clearRect(0, 0, W, H); ctx.beginPath(); let v = .5;
  for (let x = 0; x <= W; x += 6) { v = clamp(v + (rnd() - .5) * .3, .1, .9); x ? ctx.lineTo(x, H - v * H) : ctx.moveTo(x, H - v * H); }
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
}

// ---------- high-DPI canvases ----------
let HIDPI_K = 1, hidpiScale = 1;
function LW(cv) { return +(cv.dataset.lw || cv.width); }
function LH(cv) { return +(cv.dataset.lh || cv.height); }
function hidpi(cv) {
  if (!cv) return;
  if (!cv.dataset.lw) { cv.dataset.lw = cv.getAttribute("width") || cv.width; cv.dataset.lh = cv.getAttribute("height") || cv.height; }
  const k = HIDPI_K;
  const bw = Math.round(+cv.dataset.lw * k), bh = Math.round(+cv.dataset.lh * k);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  cv.dataset.k = k;
  cv.getContext("2d").setTransform(k, 0, 0, k, 0, 0);
}
function computeHiDPI() {
  const dpr = window.devicePixelRatio || 1;
  HIDPI_K = Math.min(4, Math.max(1, Math.round(dpr * Math.max(1, hidpiScale) * 4) / 4));
}
// ================= night model =================
function nightModel() {
  const m = Math.floor(S.t);
  const woken = S.wakeUntil > performance.now();
  if (S.dev === "smitty" || S.dev === "tony") {
    const d = S.dad;
    const offWin = d.autooff && inWin(m, d.offS, d.offE);
    const dimWin = d.autodim && inWin(m, d.dimS, d.dimE);
    let bri = d.bri; if (dimWin && bri > 30) bri = 30;
    let opa = 0;
    if (bri < 100) { opa = 255 - Math.floor(bri * 255 / 100); opa = clamp(opa, 0, 245); }
    return { offWin, dimWin, dark: offWin && !woken, woken: offWin && woken, opa: opa / 255, bri,
             dimS: d.dimS, dimE: d.dimE, offS: d.offS, offE: d.offE, autodim: d.autodim, autooff: d.autooff, manual: d.bri, dimTxt: "30% overlay" };
  }
  if (S.dev === "th10" && !PROP()) {
    const d = S.th;
    const offWin = inWin(m, 0, 4 * 60);
    const bri = d.bri;
    return { offWin, dimWin: false, dark: offWin && !woken, woken: offWin && woken, opa: clamp(1 - bri / 100, 0, 0.95), bri,
             dimS: 0, dimE: 0, offS: 0, offE: 4 * 60, autodim: false, autooff: true, manual: d.bri, dimTxt: "none", legacy: true };
  }
  if (S.dev === "th10") {
    const d = S.th;
    const offWin = d.autooff && inWin(m, d.offS, d.offE);
    const dimWin = d.autodim && inWin(m, d.dimS, d.dimE);
    const bri = (dimWin && d.bri > 5) ? 5 : d.bri;
    return { offWin, dimWin, dark: offWin && !woken, woken: offWin && woken, opa: clamp(1 - bri / 100, 0, 0.95), bri,
             dimS: d.dimS, dimE: d.dimE, offS: d.offS, offE: d.offE, autodim: d.autodim, autooff: d.autooff, manual: d.bri, dimTxt: "5% backlight" };
  }
  return null;
}

// ================= SMITTY'S HUB =================
function dadHTML() {
  const tabs = [["Main", "⌂"], ["Tracker", "✈"], ["Wx", "☂"], ["News", "☰"], ["Stocks", "▮"], ["Setup", "⚙"]];
  return `<div class="scr dh" id="scr">
  <div class="hdr">
    <div class="acc"></div><div class="wm">Smitty's Hub</div><div class="hv" id="dhView"></div>
    <div id="dhNormalHead"><div class="chipT" data-act="tab" data-v="1"><i></i>6 aircraft nearby</div><div class="kcgc">KCGC</div><span class="pill-fc fc-vfr hpill">VFR</span></div>
    <div class="presets" id="dhPresets" style="display:none">${["Nature Coast", "Tampa Bay", "South FL", "Southeast"].map((p, i) => `<button data-act="preset" data-v="${i}">${p}</button>`).join("")}</div>
    <div class="wifi">◉</div><div class="hclk" data-clock></div>
  </div>
  <div class="pg" data-pg="0">
    <div class="card mL">
      <div class="mclk" data-hm></div><div class="mampm" data-ampm></div><div class="mdate" data-date="short">Wed Dec 23</div>
      <div class="mwx" data-act="wxfc"><span class="ic">⛅</span><span class="tp">64°</span><span class="cd">Partly cloudy</span><span class="sb">Wind NE 6 kt · Humidity 72%</span></div>
      <canvas class="mini" id="dhMini" width="290" height="156" data-act="tab" data-v="1"></canvas>
      <div class="mcap">Nature Coast radar &nbsp;-&nbsp; rings 10/20/30 nm</div>
      <div class="mlbl">N512PA &nbsp;C172 &nbsp;6.4 nm</div>
      <button class="openmap" data-act="tab" data-v="1">Open Map &nbsp;›</button>
    </div>
    <div class="card tide"><div style="position:absolute;left:8px;top:3px;font-size:14px" class="t2">Crystal River tide &nbsp;&nbsp; <span style="color:#5EE0FF">H</span> 4:12 PM 2.9' &nbsp; <span style="color:#C4B8A8">L</span> 10:48 PM 0.6'</div>
      <canvas id="dhTide" width="474" height="62" style="position:absolute;left:1px;top:22px"></canvas></div>
    <div class="card fc4"><div style="position:absolute;left:10px;top:4px;font-size:16px">4-Day Forecast</div>
      <div class="rpills" id="dhRegions">${REGIONS.map((r, i) => `<button data-act="region" data-v="${i}">${r}</button>`).join("")}</div>
      <div id="dhFcDays"></div></div>
    <div class="card info" data-act="events"><div class="memo-h">MEMO &nbsp;&nbsp;&amp;&nbsp;&nbsp; NEWEST FLY-INS</div><div class="memo-t">Tap to open &nbsp;›</div>
      <div style="position:absolute;left:10px;top:21px;font-size:20px" class="t2">No messages</div>
      <div style="position:absolute;left:10px;top:51px;width:458px;height:1px;background:#24344F"></div>
      ${FLYINS.map((f, k) => `<div style="position:absolute;left:10px;top:${57 + k * 27}px;font-size:16px">✈ ${f}</div>`).join("")}</div>
  </div>
  <div class="pg" data-pg="1">
    <div class="maparea"><canvas id="dhMap" width="800" height="384"></canvas><canvas id="dhPlanes" width="800" height="384" style="position:absolute;left:0;top:0"></canvas></div>
    <div class="upd"><i></i><span id="dhUpd">Radar 10:42 AM · Rain</span></div>
    <button class="graybtn" data-act="gray" id="dhGray">Gray</button>
    <button class="radarbtn on" data-act="radar" id="dhRadarBtn">Radar</button>
    <div class="card side" id="dhSide"></div>
  </div>
  <div class="pg" data-pg="2">
    <div id="dhWxRadar"><canvas id="dhWxMap" width="800" height="384" style="position:absolute;left:0;top:0"></canvas>
      ${[["KCGC Crystal Rvr", "VFR", "fc-vfr", "Wind 040° 6 kt", "Vis 10 SM · 64°F", "Alt 30.12 inHg"], ["1A5 Franklin NC", "MVFR", "fc-mvfr", "Wind calm", "Vis 5 SM · 46°F", "Alt 30.20 inHg"]].map((c, i) => `<div class="card wxcard" style="top:${54 + i * 164}px" data-act="wxfc"><div style="position:absolute;left:10px;top:10px;font-size:16px">${c[0]}</div><span class="pill-fc ${c[2]}" style="position:absolute;left:10px;top:38px;height:28px;min-width:64px;font-size:15px">${c[1]}</span><div style="position:absolute;left:10px;top:72px;font-size:15px;line-height:22px" class="t2">${c[3]}<br>${c[4]}<br>${c[5]}</div><div style="position:absolute;right:10px;bottom:6px;font-size:11px" class="muted">tap for forecast</div></div>`).join("")}
      <div style="position:absolute;left:8px;bottom:6px;font-size:12px" class="muted">Radar 10:42 AM · fronts: WPC</div>
    </div>
    <div id="dhWxFc" style="display:none">
      <div style="position:absolute;left:16px;top:8px;font-size:32px" id="dhWxTitle">Crystal River, FL</div>
      <div style="position:absolute;right:20px;top:84px;font-size:16px" class="muted">NWS forecast</div>
      <div class="rpills" id="dhWxRegions" style="left:auto;right:180px;top:12px">${REGIONS.map((r, i) => `<button data-act="region" data-v="${i}">${r}</button>`).join("")}</div>
      <div id="dhWxBoxes"></div>
    </div>
    <button class="wxbtn" id="dhWxToggle" style="left:640px;top:6px;width:152px;height:44px;display:none" data-act="wxradar">Radar</button>
    <button class="wxbtn" id="dhWxToggle2" style="left:640px;top:6px;width:152px;height:44px" data-act="wxfc">4-Day Forecast</button>
    <button class="wxbtn" style="left:470px;top:6px;width:162px;height:44px" data-act="clouds">Cloud Imagery</button>
  </div>
  <div class="pg" data-pg="3">
    <div style="position:absolute;left:16px;top:6px;font-size:24px">Top Headlines</div>
    <div style="position:absolute;left:200px;top:14px;font-size:14px" class="muted" id="dhNewsStat"></div>
    <button class="nbtn" style="left:640px" data-act="news" data-v="-1">‹</button><button class="nbtn" style="left:718px" data-act="news" data-v="1">›</button>
    <div id="dhNewsRows"></div>
    <div class="reader" id="dhReader"></div>
  </div>
  <div class="pg" data-pg="4">
    ${IDX.map((q, i) => `<div class="idx" style="left:${8 + i * 264}px"><div class="bar" style="background:${q.c >= 0 ? "#3DDC6A" : "#FF5A5A"}"></div><div style="position:absolute;left:14px;top:10px;font-size:14px" class="t2">${q.s}</div><div style="position:absolute;right:12px;top:10px;font-size:16px;color:${q.c >= 0 ? "#3DDC6A" : "#FF5A5A"}">${q.c >= 0 ? "+" : ""}${q.c.toFixed(2)}%</div><div style="position:absolute;left:14px;top:34px;font-size:24px">${q.p}</div></div>`).join("")}
    <div class="slist">${STOCKS.map((q, i) => `<div class="srow" style="top:${i * 46}px" data-act="stock" data-v="${i}"><span style="width:90px">${q.s}</span><span style="flex:1;text-align:right;padding-right:16px">${q.p.toFixed(2)}</span><span style="width:76px;text-align:right;font-size:16px;color:${q.c >= 0 ? "#3DDC6A" : "#FF5A5A"}">${q.c >= 0 ? "▲" : "▼"} ${Math.abs(q.c).toFixed(2)}%</span></div>`).join("")}</div>
    <button class="dbtn" style="left:8px;top:330px;width:160px;height:44px;font-size:19px">+ Add Ticker</button>
    <div style="position:absolute;left:350px;top:90px;font-size:20px" id="dhChartTitle"></div>
    ${["1D", "1Y", "ALL"].map((r, i) => `<button class="rbtn" style="left:${560 + i * 78}px" data-act="range" data-v="${i}">${r}</button>`).join("")}
    <canvas class="chart" id="dhChart" width="446" height="192"></canvas>
    <div class="card" style="left:176px;top:330px;width:616px;height:44px;border-radius:8px"><div style="position:absolute;left:12px;top:13px;font-size:13px" class="muted">NEXT MARKET HOLIDAY</div><div style="position:absolute;left:176px;top:11px;font-size:16px"><span style="color:#FFD23F">1 PM ET</span> &nbsp;Thu Dec 24 · Christmas Eve early close</div></div>
  </div>
  <div class="pg" data-pg="5" id="dhSetup"></div>
  <div class="modal-bg" id="dhModal"></div>
  <div class="tabs">${tabs.map((t, i) => `<div class="tab" style="left:${4 + i * 132}px" data-act="tab" data-v="${i}"><span class="ic">${t[1]}</span><span>${t[0]}</span><span class="ind"></span></div>`).join("")}</div>
  <div class="overlay-dim" id="dimOv"></div><div class="wake-toast" id="wakeToast"></div>
  <div class="overlay-off" id="offOv"><span>Screen off · tap to wake</span></div>
</div>`;
}

function dadSetupHTML() {
  const d = S.dad;
  const card = (c) => `<div class="card nightc" style="top:${78 + c * 120}px">
    <div style="position:absolute;left:14px;top:10px;font-size:20px">${c === 0 ? "Auto Dim at Night (30%)" : "Auto Screen Off at Night"}</div>
    <button class="sw blue ${(c === 0 ? d.autodim : d.autooff) ? "on" : ""}" style="position:absolute;left:414px;top:6px;width:70px;height:38px" data-act="${c === 0 ? "autodim" : "autooff"}"></button>
    <div style="position:absolute;left:16px;top:40px;font-size:14px" class="muted">From</div><div style="position:absolute;left:260px;top:40px;font-size:14px" class="muted">Until</div>
    ${[0, 1].map(k => { const idx = c * 2 + k; const v = [d.dimS, d.dimE, d.offS, d.offE][idx]; const x0 = k === 0 ? 16 : 260; return `<button class="adjb" style="left:${x0}px;top:58px" data-act="adj" data-v="${idx * 2}">−</button><div style="position:absolute;left:${x0 + 56}px;top:70px;font-size:20px;width:112px;text-align:center">${fmt12(v)}</div><button class="adjb" style="left:${x0 + 176}px;top:58px" data-act="adj" data-v="${idx * 2 + 1}">+</button>`; }).join("")}
  </div>`;
  return `<div class="card bri"><div style="position:absolute;left:14px;top:20px;font-size:20px">Brightness</div>
      <input type="range" min="10" max="100" value="${d.bri}" style="position:absolute;left:150px;top:24px;width:270px" data-input="dadbri">
      <div style="position:absolute;left:432px;top:20px;font-size:20px" id="dhBriLbl">${d.bri}%</div></div>
    ${card(0)}${card(1)}
    ${PROP() ? "" : `<div style="position:absolute;left:14px;top:318px;font-size:14px" class="muted">Screen off: tap anywhere to wake.</div>
    <div style="position:absolute;left:270px;top:318px;font-size:14px" class="t2">USB power</div>`}
    <button class="dbtn" style="left:8px;top:340px;width:196px;height:44px" data-act="ota">Check for Update</button>
    <div style="position:absolute;left:214px;top:353px;font-size:14px" class="t2" id="dhOta">Firmware up to date (v${PROP() ? "1.0.11" : "1.0.10"})</div>
    <div class="card wifi2"><div style="position:absolute;left:14px;top:8px;font-size:20px">Wi-Fi Setup</div>
      ${PROP() ? "" : `<div style="position:absolute;left:14px;top:38px;font-size:14px" class="t2">Connected: Demo-WiFi</div>`}
      <div class="qr" id="qr1" style="position:absolute;left:16px;top:${PROP() ? 118 : 116}px"></div><div class="qr" id="qr2" style="position:absolute;left:150px;top:${PROP() ? 118 : 116}px"></div>
      <div style="position:absolute;left:22px;top:${PROP() ? 224 : 226}px;font-size:14px" class="t2">1. Join Wi-Fi</div><div style="position:absolute;left:156px;top:${PROP() ? 224 : 226}px;font-size:14px" class="t2">2. Open page</div>
      <button class="dbtn" style="left:14px;top:254px;width:248px;height:48px;font-size:19px">Start Wi-Fi Setup</button>
      <button class="dbtn" style="left:14px;top:312px;width:150px;height:42px" data-act="restart" id="dhRestart">↻ &nbsp;Restart</button>
      <div style="position:absolute;left:172px;top:318px;font-size:13px" class="muted">Demo only</div>
      <div style="position:absolute;left:14px;top:356px;font-size:13px" class="muted">Smitty's Hub v${PROP() ? "1.0.11" : "1.0.10"}</div>
      ${PROP() ? `<div class="new-ring" style="position:absolute;left:10px;top:62px;width:256px;height:48px;border-radius:10px;background:#16233A;display:flex;align-items:center;padding:0 10px;gap:8px"><span style="font-size:15px;flex:1">Auto-Update Overnight<br><small class="muted" style="font-size:12px">installs at 3:00 AM</small></span><span class="newb">NEW</span><button class="sw blue ${S.dadAutoUpd ? "on" : ""}" style="width:54px;height:30px" data-act="autoupd"></button></div>` : ""}</div>
    ${PROP() ? `<div style="position:absolute;left:8px;top:290px;display:flex;gap:8px;align-items:center"><span id="dhNightPill" style="background:#16233A;border:1px solid #24344F;border-radius:999px;padding:3px 10px;font-size:13px"></span><span class="newb">NEW</span><span style="background:#16233A;border:1px solid #24344F;border-radius:999px;padding:3px 10px;font-size:13px" class="t2">Remote Reboot: ready</span><span class="newb">NEW</span></div>` : ""}`;
}
function fakeQR(el, seed) {
  const rnd = mulberry(seed); let h = "";
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    let b;
    if (finder) { const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; b = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4); }
    else b = rnd() > 0.5;
    h += `<i class="${b ? "b" : ""}"></i>`;
  }
  el.innerHTML = h;
}

function renderDad() {
  const d = S.dad, root = $("#scr");
  $$(".pg", root).forEach(p => p.classList.toggle("on", +p.dataset.pg === d.tab));
  $$(".tab", root).forEach((t, i) => t.classList.toggle("on", i === d.tab));
  const names = ["Main", "Tracker", "Wx", "News", "Stocks", "Setup"];
  $("#dhView").textContent = d.tab === 1 ? "" : names[d.tab];
  $("#dhNormalHead").style.display = d.tab === 1 ? "none" : "";
  $("#dhPresets").style.display = d.tab === 1 ? "flex" : "none";
  $$("#dhPresets button").forEach((b, i) => b.classList.toggle("on", i === d.preset));
  drawDadMap($("#dhMini"), 0, true, false, true);
  drawTide($("#dhTide"));
  const fc = FC[d.region];
  $$("#dhRegions button, #dhWxRegions button").forEach(b => b.classList.toggle("on", +b.dataset.v === d.region));
  $("#dhFcDays").innerHTML = fc.d.map((f, i) => `<div class="fcd" style="left:${6 + i * 118}px"><div style="position:absolute;left:6px;top:3px;font-size:14px" class="cyan">${f[0]}</div><div style="position:absolute;left:6px;top:22px;font-size:16px">${f[1]}° <span class="t2">${f[2]}°</span></div><div style="position:absolute;left:76px;top:2px;font-size:26px">${f[5]}</div><span class="pill-fc fc-vfr" style="position:absolute;left:4px;top:52px;min-width:50px;font-size:12px">VFR</span><span class="pill-fc ${i === 1 ? "fc-mvfr" : "fc-vfr"}" style="position:absolute;left:58px;top:52px;min-width:50px;font-size:12px">${i === 1 ? "MVFR" : "VFR"}</span></div>`).join("");
  drawDadMap($("#dhMap"), d.preset, d.radar, d.gray, false);
  drawPlanes($("#dhPlanes"));
  $("#dhGray").textContent = d.gray ? "Map" : "Gray";
  $("#dhGray").style.display = d.preset === 0 ? "" : "none";
  $("#dhRadarBtn").classList.toggle("on", d.radar);
  $("#dhUpd").textContent = d.radar ? "Radar 10:42 AM · Rain" : "Radar off";
  const p = PLANES[0];
  $("#dhSide").innerHTML = `<div style="position:absolute;left:14px;top:6px;font-size:46px"><span data-hm></span> <span style="font-size:18px" class="t2" data-ampm></span></div>
    <div style="position:absolute;left:14px;top:62px;font-size:19px" class="t2" data-date="long">Wed, Dec 23</div>
    <div style="position:absolute;left:14px;top:88px;font-size:30px;color:#FFD23F">64° <span style="font-size:16px" class="t2">Crystal River</span></div>
    <div style="position:absolute;left:14px;top:128px;font-size:15px" class="t2">KCGC VFR · wind NE 6 kt</div>
    <div style="position:absolute;left:14px;top:156px;width:210px;height:1px;background:#24344F"></div>
    ${[["KCGC", "Crystal River", "VFR", "#3DDC6A"], ["KBKV", "Brooksville", "VFR", "#3DDC6A"], ["KINF", "Inverness", "MVFR", "#3B8EF0"]].map((a, i) => `<div class="aptrow" style="position:absolute;left:14px;top:${164 + i * 26}px"><i style="background:${a[3]}"></i><b>${a[0]}</b><span class="muted">${a[1]}</span><span style="margin-left:auto;margin-right:14px;color:${a[3]}">${a[2]}</span></div>`).join("")}
    <div style="position:absolute;left:14px;top:246px;font-size:14px;color:#7FA8FF">LOCAL EVENTS</div>
    <div style="position:absolute;left:14px;top:266px;font-size:15px;width:212px;line-height:20px">Sat · Cedar Key Fly-In<br>Sun · Homosassa heritage walk</div>
    <div style="position:absolute;left:14px;bottom:8px;font-size:13px" class="cyan">Closest: ${p.call} ${p.type} · ${p.dist} nm</div>`;
  drawWxMap($("#dhWxMap"));
  $("#dhWxRadar").style.display = d.wxFc ? "none" : "";
  $("#dhWxFc").style.display = d.wxFc ? "" : "none";
  $("#dhWxToggle").style.display = d.wxFc ? "" : "none";
  $("#dhWxToggle2").style.display = d.wxFc ? "none" : "";
  $("#dhWxTitle").textContent = ["Crystal River, FL", "Franklin, NC", "Tampa / Clearwater", "Key West, FL"][d.region];
  $("#dhWxBoxes").innerHTML = fc.d.map((f, i) => `<div class="card fcbox" style="left:${12 + i * 196}px"><div class="dn">${f[0]}</div><div class="ico">${f[5]}</div><div class="hi">${f[1]}°</div><div class="lo">Low ${f[2]}°</div><div class="ds">${f[3]}</div><div class="pop">Rain ${f[4]}%</div><div style="position:absolute;left:8px;top:276px;font-size:14px" class="t2">Day</div><span class="pill-fc fc-vfr" style="position:absolute;left:38px;top:273px;min-width:50px">VFR</span><div style="position:absolute;left:94px;top:276px;font-size:14px" class="t2">Night</div><span class="pill-fc ${i === 1 ? "fc-mvfr" : "fc-vfr"}" style="position:absolute;left:132px;top:273px;min-width:50px">${i === 1 ? "MVFR" : "VFR"}</span></div>`).join("");
  const per = 5, pages = Math.ceil(NEWS.length / per);
  d.newsPage = (d.newsPage + pages) % pages;
  $("#dhNewsStat").textContent = `Page ${d.newsPage + 1} of ${pages} · demo headlines`;
  $("#dhNewsRows").innerHTML = NEWS.slice(d.newsPage * per, d.newsPage * per + per).map((n, i) => `<div class="nrow" style="top:${48 + i * 66}px" data-act="read" data-v="${d.newsPage * per + i}"><div class="num">${i + 1}</div><div class="tt">${n[0]}</div><div class="sr">${n[1]}</div></div>`).join("");
  const rd = $("#dhReader");
  rd.classList.toggle("on", d.reader >= 0);
  if (d.reader >= 0) { const n = NEWS[d.reader]; rd.innerHTML = `<button class="dbtn" style="position:relative;width:100px;height:40px" data-act="closeRead">‹ Back</button><div style="font-size:26px;margin:14px 0 6px">${n[0]}</div><div class="muted" style="font-size:14px">${n[1]}</div><div style="font-size:18px;line-height:28px;margin-top:14px" class="t2">This is a sample article shown in the simulator's full-screen reader, the same way Smitty's Hub opens a headline into the full story. Real articles load from the publisher page on the device.<br><br>Demo text only.</div>`; }
  $$(".srow", root).forEach((r, i) => r.classList.toggle("on", i === d.stock));
  $$(".rbtn", root).forEach((r, i) => r.classList.toggle("on", i === d.range));
  const q = STOCKS[d.stock];
  $("#dhChartTitle").innerHTML = `${q.s} &nbsp;<span class="t2">${q.p.toFixed(2)}</span> &nbsp;<span style="color:${q.c >= 0 ? "#3DDC6A" : "#FF5A5A"}">${q.c >= 0 ? "+" : ""}${q.c.toFixed(2)}%</span>`;
  drawChart($("#dhChart"), d.stock + 1, q.c >= 0, d.range);
  const su = $("#dhSetup");
  const sig = JSON.stringify([d.autodim, d.autooff, d.dimS, d.dimE, d.offS, d.offE, S.mode, S.dadAutoUpd]);
  if (su.dataset.sig !== sig) {
    su.innerHTML = dadSetupHTML(); su.dataset.sig = sig;
    fakeQR($("#qr1"), 5); fakeQR($("#qr2"), 9);
  }
  const sl = su.querySelector("[data-input=dadbri]"); if (sl && +sl.value !== d.bri) sl.value = d.bri;
  const bl = $("#dhBriLbl"); if (bl) bl.textContent = d.bri + "%";
  const npill = $("#dhNightPill");
  if (npill) {
    const nm = nightModel();
    npill.textContent = "Night schedule: " + (nm.dark ? "screen off" : nm.woken ? "woken (60 s)" : nm.dimWin ? "dimmed 30%" : "day brightness");
    npill.style.color = nm.dark ? "#FF5A5A" : nm.dimWin ? "#FFD23F" : "#3DDC6A";
  }
  const md = $("#dhModal");
  md.classList.toggle("on", !!d.modal);
  if (d.modal === "events") md.innerHTML = `<div class="card" style="position:relative;width:760px;height:360px"><div style="position:absolute;left:16px;top:12px;font-size:24px">Events, Holidays &amp; Fly-Ins</div><button class="dbtn" style="left:646px;top:8px;width:102px;height:38px;font-size:19px" data-act="closeModal">Close</button>
    <div style="position:absolute;left:16px;top:58px;display:flex;gap:8px">${["Fly-Ins & Places", "Market Holidays", "Local & Messages"].map((t, i) => `<span style="padding:6px 14px;border-radius:8px;background:${i === 0 ? "#1F6FEB" : "#16233A"};font-size:15px">${t}</span>`).join("")}</div>
    ${[["KCDK", "Cedar Key Fly-In & Seafood", "$100 Hamburger · 28 nm NW of KCGC"], ["X60", "Williston Pyper Kub Cafe", "$100 Hamburger · 26 nm N of KCGC"], ["KSPG", "Albert Whitted Waterfront Cafe", "$100 Hamburger · St. Petersburg, FL"], ["KSEF", "Sebring U.S. Sport Aviation", "Annual Winter (Jan) · Sebring, FL"]].map((r, i) => `<div style="position:absolute;left:16px;top:${104 + i * 62}px;width:728px;height:56px;background:#16233A;border-radius:8px"><div style="position:absolute;left:12px;top:16px;color:#00DCFF;font-size:18px;width:70px">${r[0]}</div><div style="position:absolute;left:90px;top:6px;font-size:19px">${r[1]}</div><div style="position:absolute;left:90px;top:31px;font-size:14px" class="t2">${r[2]}</div></div>`).join("")}</div>`;
  if (d.modal === "clouds") md.innerHTML = `<div style="position:relative;width:780px;height:370px;background:#05080d;border:1px solid #24344F;border-radius:12px;overflow:hidden"><div style="position:absolute;left:16px;top:10px;font-size:24px;z-index:2">Cloud Imagery</div><div style="position:absolute;right:16px;top:12px;font-size:15px;z-index:2" class="t2">GOES-East GeoColor · Southeast US</div><canvas id="cloudCv" width="780" height="370"></canvas><button class="dbtn" style="left:520px;top:306px;width:250px;height:52px;font-size:22px;z-index:2" data-act="closeModal">Close</button></div>`;
  if (d.modal === "clouds") { const cv = $("#cloudCv"); hidpi(cv); const c = cv.getContext("2d"); c.fillStyle = "#0b1a2e"; c.fillRect(0, 0, 780, 370); drawWxMap(cv); c.fillStyle = "rgba(230,235,245,.35)"; const rnd = mulberry(11); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(rnd() * 780, rnd() * 370, 10 + rnd() * 40, 0, 7); c.fill(); } }
}

// ================= TARPONHUB10 =================
const TH_TABS = ["Home", "Tesla", "Weather", "Aviation", "Stocks", "News", "Events", "TV", "Cams", "Chat", "Energy", "Rules", "System"];
function carSVG(kind) {
  const c = kind === 0 ? "#3a3f4a" : "#b9bdc6";
  return `<svg viewBox="0 0 200 70" width="170" height="60"><path d="M10 48 Q14 30 40 28 L70 14 Q100 8 130 16 L160 30 Q188 32 192 46 L190 54 L12 54 Z" fill="${c}" stroke="#111" stroke-width="2"/><path d="M74 18 Q100 13 126 20 L146 30 L62 30 Z" fill="#8fd3ff" opacity=".7"/><circle cx="52" cy="54" r="11" fill="#111"/><circle cx="150" cy="54" r="11" fill="#111"/><circle cx="52" cy="54" r="5" fill="#777"/><circle cx="150" cy="54" r="5" fill="#777"/>${kind === 0 ? '<path d="M120 30 L150 36 L146 42 L118 36Z" fill="#ff7a1a"/><path d="M60 30 L90 24 L92 30 L62 36Z" fill="#b04cff"/>' : ''}</svg>`;
}
function thRadarCanvas(id, w, h, light) {
  return `<canvas id="${id}" width="${w}" height="${h}" data-light="${light ? 1 : 0}"></canvas>`;
}
function paintThRadar(cv) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv), light = cv.dataset.light === "1";
  ctx.fillStyle = light ? "#bfe6e3" : "#0b0f12"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = light ? "#e9e2c9" : "#1b2328";
  ctx.beginPath(); ctx.moveTo(W * .55, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * .72, H); ctx.lineTo(W * .62, H * .6); ctx.lineTo(W * .5, H * .3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = light ? "#9fb7a8" : "#3a4a50"; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 4); ctx.lineTo(W, H * (i / 4) + 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W * i / 4, 0); ctx.lineTo(W * i / 4 - 30, H); ctx.stroke(); }
  if (!light) drawRadarBlobs(ctx, W, H, 5, .6);
  // PWS temperature pills
  const rnd = mulberry(4);
  const n = Math.floor(W / 45);
  for (let i = 0; i < n; i++) {
    const x = 10 + rnd() * (W - 40), y = 10 + rnd() * (H - 26), t = 58 + Math.floor(rnd() * 16);
    const col = t < 62 ? "#3B8EF0" : t < 68 ? "#30D158" : t < 72 ? "#FFC940" : "#FF7A1A";
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, 26, 14, 4) : ctx.rect(x, y, 26, 14); ctx.fill();
    ctx.fillStyle = "#06110a"; ctx.font = "bold 10px Segoe UI"; ctx.fillText(String(t), x + 7, y + 11);
  }
}
function thHTML() {
  return `<div class="scr th" id="scr">
  <div class="top">${TH_TABS.map((t, i) => `<div class="tb" data-act="thtab" data-v="${i}">${t}</div>`).join("")}<span class="clk" data-clock></span><span class="wx">🌧</span></div>
  <div class="pg" data-pg="0" id="thHome"></div>
  <div class="pg" data-pg="1" id="thTesla"></div>
  <div class="pg" data-pg="2" id="thWeather"></div>
  <div class="pg" data-pg="3"><div class="card" style="left:8px;top:8px;right:8px;bottom:8px"><div style="position:absolute;left:12px;top:8px;color:#F0A05A;background:#3a2a1a;border-radius:12px;padding:3px 10px">✈ Region · US METAR TAFs</div>
    <div style="position:absolute;right:12px;top:10px;font-size:12px" class="t2"><span style="color:#30D158">● VFR</span> &nbsp;<span style="color:#3B8EF0">● MVFR</span> &nbsp;<span style="color:#FF453A">● IFR</span> &nbsp;<span style="color:#BF5AF2">● LIFR</span> &nbsp; leading</div>
    <div style="position:absolute;left:12px;top:44px;display:flex;gap:10px;align-items:center"><span class="t2">Traffic off</span><span class="t3">TFR --</span><button class="btn" style="padding:6px 16px">Full</button></div>
    <div style="position:absolute;right:12px;top:44px;display:flex;gap:8px;align-items:center"><b>TAC 1:4</b><button class="btn" style="padding:6px 12px">Home</button><b>FL</b><button class="btn" style="width:34px;height:30px">+</button><button class="btn" style="width:34px;height:30px">−</button></div>
    <canvas id="thAv" width="1000" height="440" style="position:absolute;left:4px;top:86px"></canvas>
    <div style="position:absolute;right:16px;bottom:10px;font-size:12px" class="t3">Radar ▬▬ 0 METAR · ▬▬ TAC 24 h</div></div></div>
  <div class="pg" data-pg="4" id="thStocks"></div>
  <div class="pg" data-pg="5" id="thNews"></div>
  <div class="pg" data-pg="6" id="thEvents"></div>
  <div class="pg" data-pg="7" id="thTV"></div>
  <div class="pg" data-pg="8"><div style="position:absolute;left:16px;top:10px;font-size:18px" class="t2">Cameras <small class="t3">Live snapshots, one camera at a time</small></div><div style="position:absolute;right:16px;top:12px;font-size:13px" class="t3">Tap a camera for full screen</div>
    ${["Front doorbell", "Back yard", "Garage cam", "Driveway", "Side gate", "Boat lift"].map((c, i) => `<div class="card" style="left:${12 + (i % 3) * 334}px;top:${44 + Math.floor(i / 3) * 250}px;width:322px;height:238px;background:#05070a"><div style="position:absolute;top:44%;width:100%;text-align:center" class="t3">Demo snapshot</div><div style="position:absolute;left:12px;bottom:10px;font-size:15px">${c}</div></div>`).join("")}</div>
  <div class="pg" data-pg="9"><div style="position:absolute;left:16px;top:8px;font-size:18px" class="t2">Messages <small class="t3">Same as Mission Control's Ask</small></div><div style="position:absolute;right:16px;top:8px;font-size:18px">Inbox &amp; sent</div>
    <div class="card" style="left:12px;top:40px;width:500px;bottom:12px;padding:12px"><div class="t3" style="font-size:13px">From &nbsp; Weston</div>
      ${[["🎵 Ask Grok Bot", "Type or speak a question - it comes to me", "#F0A05A"], ["✉ Send to Anna", "Email + her hub inbox", "#C77DFF"], ["✉ Send to Weston", "Email + Mission Control", "#4DA3FF"], ["✎ Suggest change", "Change for Grok Bot", "#30D158"], ["📄 Memo", "Note for Grok Bot", "#F0A05A"], ["♪ Ask Muse", "Ask Muse's assistant", "#2DD4BF"]].map((b, i) => `<div style="margin-top:10px;border:1px solid ${b[2]};border-radius:10px;padding:8px 12px;width:${i === 0 || i >= 5 ? 470 : 228}px;display:${i === 0 || i >= 5 ? "block" : "inline-block"};margin-right:8px"><div style="color:${b[2]};font-size:17px">${b[0]}</div><div class="t3" style="font-size:13px">${b[1]}</div></div>`).join("")}
      <div style="margin-top:12px" class="t2">🔊 Sound &nbsp; Volume 0% (speaker off)</div></div>
    <div class="card" style="right:12px;top:40px;width:488px;bottom:12px;padding:14px"><div class="t3">No memos for Weston yet.</div></div></div>
  <div class="pg" data-pg="10"><div style="position:absolute;left:16px;top:10px;font-size:18px" class="t2">Energy</div>
    <div class="card" style="left:12px;top:40px;width:490px;height:240px;padding:14px"><div style="font-size:18px">☀ Solar</div><div style="font-size:40px;color:#FFC940;margin-top:6px">4.8 kW</div><div class="t2">Producing now · 21.3 kWh today</div><canvas id="thSolar" width="450" height="90" style="margin-top:8px"></canvas></div>
    <div class="card" style="left:516px;top:40px;width:496px;height:240px;padding:14px"><div style="font-size:18px">🏠 Home &amp; grid</div><div style="display:flex;gap:30px;margin-top:10px"><div><div class="t3">Home use</div><div style="font-size:30px">2.1 kW</div></div><div><div class="t3">Grid</div><div style="font-size:30px;color:#30D158">-2.7 kW</div><div class="t3">exporting</div></div><div><div class="t3">Battery</div><div style="font-size:30px">92%</div></div></div></div>
    <div class="card" style="left:12px;top:292px;width:1000px;height:250px;padding:14px"><div style="font-size:18px">⛵ Boat Solar</div><div style="display:flex;gap:50px;margin-top:12px"><div><div class="t3">Battery</div><div style="font-size:34px;color:#30D158">13.1 V · 88%</div></div><div><div class="t3">Solar</div><div style="font-size:34px">142 W</div></div><div><div class="t3">State</div><div style="font-size:34px">Charging</div></div><div><div class="t3">Today</div><div style="font-size:34px">0.9 kWh</div></div></div></div></div>
  <div class="pg" data-pg="11"><div style="position:absolute;left:16px;top:10px;font-size:18px" class="t2">Rules</div>
    ${[["Porch light on at sunset", "On"], ["Close garage at 10 PM if open", "On"], ["Notify when package arrives", "On"], ["Pool pump 9 AM - 5 PM", "On"], ["Pause irrigation if rain", "Off"]].map((r, i) => `<div class="card" style="left:12px;top:${42 + i * 62}px;width:1000px;height:54px;display:flex;align-items:center;padding:0 18px;font-size:17px"><span style="flex:1">${r[0]}</span><span style="color:${r[1] === "On" ? "#30D158" : "#8A7F74"}">${r[1]}</span></div>`).join("")}</div>
  <div class="pg" data-pg="12" id="thSystem"></div>
  <div class="night-panel" id="thNight"></div>
  <div class="overlay-dim" id="dimOv"></div><div class="wake-toast" id="wakeToast"></div>
  <div class="overlay-off" id="offOv"><span>Screen off · tap to wake</span></div>
</div>`;
}

function renderTh() {
  const d = S.th, root = $("#scr");
  $$(".pg", root).forEach(p => p.classList.toggle("on", +p.dataset.pg === d.tab));
  $$(".tb", root).forEach((t, i) => t.classList.toggle("on", i === d.tab));
  // Home
  $("#thHome").innerHTML = `<div class="card" style="left:8px;top:6px;width:216px;height:170px;padding:10px 14px">
      <div style="font-size:44px;line-height:48px"><span data-hm></span> <span style="font-size:16px" class="t2" data-ampm></span></div>
      <div class="t2" style="font-size:14px" data-date="long">Wednesday, Dec 23</div><div class="t3" style="font-size:13px">9:45a · 10:01a</div>
      <canvas id="thSpark" width="190" height="50" style="margin-top:4px"></canvas><div class="t3" style="font-size:11px">-0.2%</div></div>
    <div class="card" style="left:232px;top:6px;width:784px;height:170px">
      <div style="position:absolute;left:10px;top:6px;font-size:13px" class="t2">Next 12 hours <span class="t3">71° partly cloudy</span> · 7 days</div>
      <canvas id="thHours" width="560" height="120" style="position:absolute;left:6px;top:26px"></canvas>
      <div style="position:absolute;left:576px;top:6px;font-size:13px;line-height:22px" class="t2">Tue 60° Tonight 43°<br>Wed 81° Wed night 44°<br>Thu 82° Thu night 45°<br>Fri 83° Fri night 46°<br>Sat 84° Sat night 47°<br>Sun 85° Sun night 48°<br>Mon 86° Mon night 49°</div></div>
    <div class="card" style="left:8px;top:182px;width:216px;height:118px;padding:8px 12px"><div style="font-size:15px">Today<br><span class="t3" style="font-size:12px">Calendar feed not set up</span></div><div class="t2" style="font-size:13px;margin-top:4px">Nothing needs attention</div><div style="font-size:13px;margin-top:4px">Drive to work: ~23 min via US-19</div></div>
    <div class="card" style="left:232px;top:182px;width:784px;height:118px;padding:8px 10px"><div class="t3" style="font-size:12px">Cams</div>
      <div style="display:grid;grid-template-columns:repeat(9,1fr);gap:6px;margin-top:4px;height:84px">${Object.keys(d.tiles).map(k => `<div class="tile ${d.tiles[k] ? "on" : ""}" data-act="tile" data-v="${k}"><span>${k}</span><small>${d.tiles[k] ? "On" : "Off"}</small></div>`).join("")}<div class="tile"><span>Garage</span><small>Closed</small></div><div class="tile"><span>More ›</span><small>5 on</small></div></div></div>
    <div class="card" style="left:8px;top:306px;width:300px;height:240px;padding:10px"><div style="display:flex;align-items:center;gap:10px">${carSVG(0)}<div><div style="font-size:18px">Anna</div><div style="font-size:26px">74%</div><div class="t3" style="font-size:12px">Parked · 231 mi</div></div></div><div style="height:6px;background:#221E28;border-radius:3px;margin-top:8px"><div style="width:74%;height:6px;background:#30D158;border-radius:3px"></div></div>
      <div style="display:flex;gap:6px;margin-top:12px"><button class="btn" style="flex:1;height:40px">Lock</button><button class="btn" style="flex:1;height:40px">Climate</button><button class="btn" style="flex:1;height:40px">Charge</button></div></div>
    <div class="card" style="left:316px;top:306px;width:392px;height:240px"><div style="position:absolute;left:10px;top:6px;font-size:13px" class="t2">Live Map</div>${thRadarCanvas("thLive", 392, 190, true).replace("<canvas", '<canvas style="position:absolute;left:0;top:28px"')}<div style="position:absolute;left:8px;bottom:6px"><span style="background:#2d5bd1;border-radius:8px;padding:2px 8px;font-size:12px">Traffic</span> &nbsp;− &nbsp;+ &nbsp;<b style="font-size:12px">Full</b></div></div>
    <div class="card" style="left:716px;top:306px;width:300px;height:240px;padding:10px"><div style="display:flex;align-items:center;gap:10px">${carSVG(1)}<div><div style="font-size:18px">Miracle Whip</div><div style="font-size:26px">61%</div><div class="t3" style="font-size:12px">Charging · 188 mi</div></div></div><div style="height:6px;background:#221E28;border-radius:3px;margin-top:8px"><div style="width:61%;height:6px;background:#F0A05A;border-radius:3px"></div></div>
      <div style="display:flex;gap:6px;margin-top:12px"><button class="btn" style="flex:1;height:40px">Lock</button><button class="btn" style="flex:1;height:40px">Climate</button><button class="btn" style="flex:1;height:40px">Charge</button></div></div>`;
  drawSpark($("#thSpark"), "#4DA3FF", 2);
  drawHours($("#thHours"));
  // Tesla
  const cars = ["Anna", "Miracle Whip"];
  $("#thTesla").innerHTML = `<div class="sub" style="left:50%;transform:translateX(-50%);top:8px">${cars.map((c, i) => `<button class="${d.tesla === i ? "on" : ""}" data-act="tesla" data-v="${i}">${c}</button>`).join("")}</div>
    <div class="card" style="left:200px;top:52px;width:624px;height:490px;text-align:center;padding-top:20px">${carSVG(d.tesla).replace('width="170" height="60"', 'width="300" height="106"')}
      <div style="font-size:26px;margin-top:6px">${cars[d.tesla]}</div><div class="t2">${d.tesla ? "61% · 188 mi · Charging" : "74% · 231 mi · Parked"}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:20px 30px">${["Lock", "Unlock", "Climate", "Charge port", "Frunk", "Trunk", "Sentry", "Flash lights"].map(b => `<button class="btn" style="height:52px">${b}</button>`).join("")}</div>
      <div class="t2" style="margin-top:4px">Seats</div><div style="display:flex;gap:10px;justify-content:center;margin-top:8px">${d.tesla === 0 ? '<button class="btn" style="width:120px;height:46px">Heat</button><button class="btn" style="width:120px;height:46px">Cool</button>' : '<button class="btn" style="width:120px;height:46px">Seat</button>'}<button class="btn" style="width:120px;height:46px">Defrost</button></div></div>`;
  // Weather
  $("#thWeather").innerHTML = `<div class="card" style="left:8px;top:6px;width:250px;height:150px;padding:10px 14px"><div class="t2">Tarpon Springs</div><div style="font-size:46px;line-height:50px">71° <span style="font-size:16px" class="t2">Partly cloudy</span></div><div class="t2" style="font-size:14px">8 mph · UV 4</div><div class="t2" style="font-size:14px">Feels 72° · Humidity 80%</div></div>
    <div class="card" style="left:8px;top:162px;width:250px;height:90px;padding:8px 14px;font-size:14px" class="t2"><span class="t2">Tonight 43° · Rain 0% today<br>Sun 6:52a · 5:38p · Wind 8 mph<br>East Lake --° · Boat --</span><br><span class="t3">Coldest nearby --°</span></div>
    <div class="card" style="left:8px;top:258px;width:250px;height:150px;padding:8px 14px"><div class="t2">Next 12 hours</div><div class="t3" style="font-size:12px">Updated 6 min ago</div><canvas id="thH2" width="226" height="90"></canvas></div>
    <div class="card" style="left:8px;top:414px;width:250px;height:132px;padding:8px 14px"><div class="t2" style="font-size:13px">Anclote Key tide, 24 h</div><canvas id="thTide2" width="226" height="80"></canvas><div class="t3" style="font-size:11px">L 0.05a -0.2 ft · H 5:03p 3.3 ft</div></div>
    <div class="card" style="left:266px;top:6px;right:8px;bottom:8px;overflow:hidden;background:#bfe6e3">${thRadarCanvas("thWxRadar", 750, 540, true)}
      <div style="position:absolute;left:10px;top:10px;background:rgba(255,255,255,.8);color:#333;border-radius:10px;padding:2px 10px;font-size:12px">NEXRAD · demo</div>
      <div style="position:absolute;right:10px;top:10px;display:flex;gap:6px"><span style="background:#2d5bd1;color:#fff;border-radius:10px;padding:3px 10px;font-size:13px">Radar</span><span style="background:#fff;color:#333;border-radius:10px;padding:3px 10px;font-size:13px">Sat</span><span style="background:#fff;color:#333;border-radius:10px;padding:3px 10px;font-size:13px">Week</span></div>
      <div style="position:absolute;right:10px;top:46px;display:flex;flex-direction:column;gap:6px"><span style="background:#fff;color:#333;border-radius:50%;width:28px;height:28px;text-align:center;line-height:28px">+</span><span style="background:#fff;color:#333;border-radius:50%;width:28px;height:28px;text-align:center;line-height:28px">−</span><span style="background:#fff;color:#333;border-radius:50%;width:28px;height:28px;text-align:center;line-height:28px">⌂</span></div>
      <div style="position:absolute;right:10px;top:160px;background:#fff;color:#333;border-radius:12px;padding:3px 8px;font-size:12px">24h</div>
      <div style="position:absolute;left:10px;bottom:10px;background:rgba(255,255,255,.85);color:#333;border-radius:10px;padding:3px 10px;font-size:12px">Waiting for radar</div>
      <div style="position:absolute;left:200px;bottom:10px;background:rgba(255,255,255,.85);color:#333;border-radius:10px;padding:3px 10px;font-size:12px">15 &nbsp; 30 &nbsp; 45 &nbsp; 60+ dBZ &nbsp; <b style="color:#0aa">Cold</b> Warm Stationary Trough</div></div>`;
  drawHours($("#thH2")); drawTide($("#thTide2"));
  // Stocks
  $("#thStocks").innerHTML = `<div style="position:absolute;right:16px;top:8px" class="t3">● waiting</div>
    <div class="card" style="left:12px;top:36px;width:640px;height:250px;padding:12px"><div class="t2">S&P 500 · 1D</div><canvas id="thStkChart" width="610" height="200"></canvas></div>
    <div class="card" style="left:664px;top:36px;width:348px;height:508px;padding:12px">${IDX.concat(STOCKS.map(q => ({ s: q.s, p: q.p.toFixed(2), c: q.c }))).map(q => `<div style="display:flex;justify-content:space-between;padding:9px 4px;border-bottom:1px solid #221E28;font-size:16px"><b>${q.s}</b><span>${q.p}</span><span style="color:${q.c >= 0 ? "#30D158" : "#FF453A"}">${q.c >= 0 ? "+" : ""}${q.c.toFixed(2)}%</span></div>`).join("")}</div>
    <div class="card" style="left:12px;top:296px;width:640px;height:248px;padding:12px"><div class="t2">Watchlist movers</div>${STOCKS.slice(0, 4).map(q => `<div style="display:flex;justify-content:space-between;padding:10px 4px;border-bottom:1px solid #221E28"><b>${q.s}</b><span>${q.p.toFixed(2)}</span><span style="color:${q.c >= 0 ? "#30D158" : "#FF453A"}">${q.c >= 0 ? "+" : ""}${q.c.toFixed(2)}%</span></div>`).join("")}</div>`;
  drawChart($("#thStkChart"), 3, true, 0);
  // News
  const cats = ["All", "Tech", "Markets", "Aviation", "Space", "Local"];
  $("#thNews").innerHTML = `<div class="sub" style="left:12px;top:8px">${cats.map(c => `<button class="${d.news === c ? "on" : ""}" data-act="thnews" data-v="${c}">${c}</button>`).join("")}</div><div style="position:absolute;right:16px;top:12px;color:#FFC940;font-size:13px">Live feeds</div>
    <div class="card" style="left:12px;top:50px;width:560px;bottom:12px;padding:14px"><span style="background:#6b4a1c;color:#F0A05A;border-radius:10px;padding:2px 10px;font-size:13px">LIVE</span><span style="float:right" class="t3">TOP STORY</span><div style="font-size:26px;margin-top:14px">${NEWS[0][0]}</div><div style="height:120px;background:#1d2740;border-radius:10px;margin-top:12px"></div><div class="t2" style="margin-top:12px">${NEWS[0][1]}. Demo story text for the simulator. Tap a headline to open the full article.</div></div>
    <div class="card" style="left:584px;top:50px;right:12px;bottom:12px;padding:14px"><div class="t2">More headlines</div>${NEWS.slice(1, 7).map(n => `<div style="padding:12px 0;border-bottom:1px solid #221E28"><div style="font-size:17px">${n[0]}</div><div class="t3" style="font-size:13px">${n[1]}</div></div>`).join("")}</div>`;
  // Events
  const evs = ["Soonest", "This week", "Fly-ins", "Local", "All"];
  $("#thEvents").innerHTML = `<div style="position:absolute;left:16px;top:8px;font-size:18px" class="t2">Events <small class="t3">Loading calendars + fly-ins...</small></div>
    <div class="sub" style="left:12px;top:40px">${evs.map(c => `<button class="${d.ev === c ? "on" : ""}" data-act="thev" data-v="${c}">${c}</button>`).join("")}</div>
    ${[["Sat Dec 26", "Cedar Key Fly-In & Seafood", "Fly-in"], ["Sun Dec 27", "Homosassa heritage walk", "Local"], ["Wed Dec 31", "New Year's Eve fireworks on the bay", "Local"], ["Jan 2027", "Sebring Sport Aviation", "Fly-in"]].filter(e => d.ev === "Fly-ins" ? e[2] === "Fly-in" : d.ev === "Local" ? e[2] === "Local" : true).map((e, i) => `<div class="card" style="left:12px;top:${84 + i * 70}px;width:1000px;height:62px;display:flex;align-items:center;padding:0 18px;gap:20px"><span style="color:#F0A05A;width:110px">${e[0]}</span><span style="flex:1;font-size:18px">${e[1]}</span><span class="t3">${e[2]}</span></div>`).join("")}`;
  // TV
  $("#thTV").innerHTML = `<div style="position:absolute;left:16px;top:8px" class="t2">LIVING ROOM TV · On · HDMI 1 &nbsp;&nbsp; <span style="background:#221E28;border-radius:10px;padding:3px 10px">Sim</span></div>
    <div class="card" style="left:12px;top:40px;width:440px;bottom:12px;padding:14px"><div style="display:flex;gap:10px"><button class="btn" style="flex:1;height:52px">Back</button><button class="btn" style="flex:1;height:52px">⌂</button><button class="btn" style="flex:1;height:52px">⌕</button></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px;text-align:center"><button class="btn" style="height:52px">‹</button><button class="btn on" style="height:52px;background:#F0A05A;color:#1a120a">OK</button><button class="btn" style="height:52px">›</button></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px"><button class="btn" style="height:48px">▲ Vol</button><button class="btn" style="height:48px">▼ Vol</button><button class="btn" style="height:48px">Live</button><button class="btn" style="height:48px">⏮ Prev</button><button class="btn" style="height:48px">⏯</button><button class="btn" style="height:48px">Next ⏭</button></div>
      <div class="t3" style="margin-top:14px">Presets</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px">${["YouTube TV", "YouTube", "YT Music", "Prime", "Netflix", "Disney+", "Hulu"].map(p => `<button class="btn" style="height:40px">${p}</button>`).join("")}</div></div>
    <div class="card" style="left:464px;top:40px;right:12px;bottom:12px;padding:14px"><div class="t2">ON NOW</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px">${["Classic Rock", "Reggae", "Yacht Rock", "80s Hits", "90s MTV", "Country", "Jazz", "Chill", "Oldies"].map(c => `<div class="tile" style="height:90px"><b>${c}</b><small class="t3">playlist</small></div>`).join("")}</div></div>`;
  // System
  $("#thSystem").innerHTML = `<div class="card" style="left:12px;top:10px;width:490px;bottom:12px;padding:16px"><div style="font-size:26px">Wi-Fi <span style="float:right;font-size:14px;background:#221E28;border-radius:12px;padding:4px 12px" class="t2">Connected</span></div>
      <div style="font-size:18px;margin-top:6px">Demo-WiFi</div><div class="t2">Signal strong</div><div class="t2" style="margin-top:14px">Saved networks <span style="float:right">1 of 6</span></div>
      <div style="background:#221E28;border-radius:8px;padding:8px 12px;margin-top:8px">Demo-WiFi <span style="float:right" class="t3">Forget</span></div>
      <div class="t3" style="position:absolute;left:16px;bottom:80px;width:450px">The hub keeps up to six networks and joins the strongest one in range. Tap one to forget it.</div>
      <button class="btn" style="position:absolute;left:16px;bottom:16px;width:220px;height:50px;font-size:18px">Refresh</button><button class="btn" style="position:absolute;right:16px;bottom:16px;width:220px;height:50px;font-size:18px">Add network</button></div>
    <div class="card" style="left:516px;top:10px;right:12px;height:200px;padding:16px"><div style="font-size:26px">Updates <span style="float:right;font-size:14px;background:#221E28;border-radius:12px;padding:4px 12px;color:#C4B8A8">v${PROP() ? "0.5.34-p19+" : "0.5.34-p15"}</span>${PROP() ? ` <span class="newb" style="float:right;margin:6px 8px 0 0">NEW</span>` : ""}</div>
      <div class="t2" style="margin-top:10px;line-height:26px">Channel &nbsp; stable<br>Auto-update &nbsp; on<br>Last &nbsp; <span style="color:#FFC940">Demo status only</span></div></div>
    <div class="card" style="left:516px;top:222px;right:12px;bottom:12px;padding:16px"><div style="font-size:26px">Device ${PROP() ? `<button class="btn new-ring" style="font-size:18px;padding:6px 14px;margin-left:6px" data-act="nightOpen">Night</button> <span class="newb">NEW</span>` : ""} <span style="float:right;display:flex;gap:6px"><button class="btn" style="padding:6px 12px">P1S</button><button class="btn" style="padding:6px 12px">Cams</button><button class="btn" style="padding:6px 12px">Live</button><button class="btn" style="padding:6px 12px">Touch</button></span></div>
      <div class="t2" style="margin-top:8px;font-size:14px">Display 60 fps · loop 16 ms<br>PSRAM OK · up 3d 04h · clock from NTP</div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:10px"><span>☀ ${d.bri}%</span><input type="range" min="5" max="100" value="${d.bri}" data-input="thbri" style="flex:1;accent-color:#F0A05A"></div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="btn" style="flex:1;height:36px"></button><button class="btn" style="flex:1;height:36px"></button><button class="btn" style="flex:1;height:36px"></button></div>
      <div class="t2" style="margin-top:10px">⚡ Battery 96% · plugged in</div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn" style="flex:1;height:44px">Screen off</button><button class="btn" style="flex:1;height:44px">Power Off</button><button class="btn" style="flex:1;height:44px">Hold restart</button>${PROP() ? `<button class="btn new-ring" style="flex:1.3;height:44px" data-act="threboot">Remote Reboot <span class="newb">NEW</span></button>` : ""}</div>
      ${PROP() ? `<div class="t3" style="margin-top:6px;font-size:13px" id="thRebootMsg">${S.thRebootMsg || "Remote Reboot answers over the network (/api/reboot) · proposed"}</div>` : ""}</div>`;
  $$("#thHome canvas[data-light], #thWeather canvas[data-light], #thAv").forEach(paintThRadar);
  if ($("#thSolar")) drawSpark($("#thSolar"), "#FFC940", 8);
  renderNightPanel();
}
function drawHours(cv) {
  if (!cv) return;
  hidpi(cv);
  if (!cv) return;
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv);
  ctx.clearRect(0, 0, W, H);
  const temps = [75, 77, 78, 77, 75, 69];
  ctx.strokeStyle = "#F0A05A"; ctx.lineWidth = 2; ctx.beginPath();
  temps.forEach((t, i) => { const x = 20 + i * (W - 40) / 5, y = 30 + (78 - t) * 3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
  ctx.font = "11px Segoe UI"; ctx.textAlign = "center";
  temps.forEach((t, i) => { const x = 20 + i * (W - 40) / 5, y = 30 + (78 - t) * 3; ctx.fillStyle = "#F7F1E8"; ctx.fillText(t + "°", x, y - 8); ctx.fillStyle = "#8A7F74"; ctx.fillText(["10a", "12p", "2p", "4p", "6p", "8p"][i], x, H - 22); ctx.fillStyle = "#4DA3FF"; ctx.fillRect(x - 8, H - 14, 16, 5); });
  ctx.textAlign = "left";
}
function renderNightPanel() {
  const d = S.th, np = $("#thNight");
  np.classList.toggle("on", d.night);
  if (!d.night) return;
  const nm = nightModel();
  const nowTxt = nm.dark ? "Now: screen off" : nm.dimWin ? "Now: backlight night level (5%)" : "Now: backlight day level";
  const winRow = (c) => `<div class="fr">${[0, 1].map(k => { const idx = c * 2 + k; const v = [d.dimS, d.dimE, d.offS, d.offE][idx]; return `<div class="col"><div class="cap">${k ? "Until" : "From"}</div><div class="ln"><button data-act="thadj" data-v="${idx * 2}">−</button><b>${fmt12(v)}</b><button data-act="thadj" data-v="${idx * 2 + 1}">+</button></div></div>`; }).join("")}</div>`;
  np.innerHTML = `<div><h1>Night display</h1><span class="now">${nowTxt}</span></div>
    <div class="nc" style="height:76px"><div class="tt" style="padding-top:8px">Brightness</div><div class="track"><div class="fill" style="width:${(d.bri - 5) / 95 * 100}%"></div><div class="knob" style="left:${(d.bri - 5) / 95 * 100}%"></div><input type="range" min="5" max="100" value="${d.bri}" data-input="thbri"></div><div class="pct">${d.bri}%</div></div>
    <div class="nc"><div class="tt">Auto Dim at Night (5%)</div><button class="sw ${d.autodim ? "on" : ""}" data-act="thautodim"></button>${winRow(0)}</div>
    <div class="nc"><div class="tt">Auto Screen Off at Night</div><button class="sw ${d.autooff ? "on" : ""}" data-act="thautooff"></button>${winRow(1)}</div>
    <div class="foot">Screen off: tap anywhere to wake.</div><button class="done" data-act="nightClose">Done</button>`;
}

// ================= BATHROOM MINI (TarponWeatherClock) =================
const CK_VIEWS = ["MAIN", "WIDE", "KCLW", "STOCKS"];
const ckViews = () => PROP() ? CK_VIEWS.concat(["NIGHT"]) : CK_VIEWS;
const ckN = () => ckViews().length;
function ckHTML() {
  return `<div class="scr ck" id="scr">
    <div id="ckClock"></div><div class="sec" id="ckSec"></div>
    <div id="ckBody"></div>
  </div>`;
}
function drawCkRadar(cv, wide) {
  if (!cv) return;
  hidpi(cv);
  const ctx = cv.getContext("2d"), W = LW(cv), H = LH(cv);
  ctx.fillStyle = "#010821"; ctx.fillStyle = "#0841"; ctx.fillStyle = "#080812"; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (wide) { ctx.translate(-W * .55, -H * .95); ctx.scale(1.9, 1.9); }
  else { ctx.translate(-W * .35, -H * .1); ctx.scale(1.7, 1.7); }
  flOutline(ctx, 0, 0, W, H);
  ctx.strokeStyle = "#8C9B88"; ctx.lineWidth = 1.2; ctx.stroke();
  if (wide) {
    ctx.strokeStyle = "#54B4"; ctx.strokeStyle = "#5aa0a0";
    ctx.beginPath(); ctx.moveTo(W * .55, -H * .1); ctx.lineTo(W * .8, -H * .3); ctx.lineTo(W * 1.1, -H * .2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-W * .1, H * .1); ctx.lineTo(W * .02, H * .08); ctx.stroke();
  }
  drawRadarBlobs(ctx, W, H, wide ? 9 : 6, .75);
  ctx.restore();
  const dots = wide ? [[60, 40, "#049F"], [110, 70, "#07E0"], [40, 90, "#07E0"], [140, 30, "#F800"]] : [[70, 60, "#07E0"], [120, 90, "#049F"], [40, 100, "#07E0"], [100, 30, "#F81F"]];
  dots.forEach(p => { ctx.fillStyle = p[2] === "#049F" ? "#049FE0" : p[2]; ctx.beginPath(); ctx.arc(p[0], p[1], 2.5, 0, 7); ctx.fill(); });
}
function renderCk() {
  const c = S.ck;
  const t = S.t;
  $("#ckClock").innerHTML = `<div class="clk" style="width:172px;text-align:center">${hm(t)}<span class="ap">${ampm(t)}</span></div><div class="dt" data-date="short">Wed Dec 23</div>`;
  $("#ckSec").style.width = Math.max(1, Math.round(S.sec / 60 * 164)) + "px";
  const b = $("#ckBody");
  const mid = `<div class="mid"><div style="position:absolute;left:6px;top:11px;font-size:34px;line-height:34px;color:#FFE000;font-weight:700">72<span style="font-size:16px;margin-left:3px">F</span></div>
    <div style="position:absolute;left:104px;top:17px;font-size:9px;color:#FF9000">H 78</div><div style="position:absolute;left:104px;top:29px;font-size:9px;color:#7D7C;color:#7B8FE0">L 61</div>
    <div style="position:absolute;left:128px;top:11px;font-size:20px">⛅</div>
    <div style="position:absolute;left:8px;top:59px;font-size:9px;color:#ABB0AA">Clouds</div><div style="position:absolute;left:90px;top:59px;font-size:9px;color:#00FFFF">8 mph</div><div style="position:absolute;left:144px;top:57px;font-size:11px;color:#00FFFF">↑</div></div>`;
  if (c.view === 0 || c.view === 1) {
    const wide = c.view === 1;
    b.innerHTML = `${mid}<div class="radar"><div style="position:absolute;left:4px;top:1px;font-size:8px;color:#ABB0AA;z-index:2">${wide ? "FL-NC z5" : "RADAR z6"}</div><canvas id="ckRadar" width="170" height="133" style="position:absolute;left:1px;top:12px"></canvas><div style="position:absolute;left:4px;bottom:1px;font-size:8px;color:#ABB0AA">0.00 in &nbsp;${wide ? "FL-NC" : "Tarpon"} &nbsp;-58dBm</div></div>`;
    drawCkRadar($("#ckRadar"), wide);
  } else if (c.view === 2) {
    b.innerHTML = `<div style="position:absolute;top:81px;left:0;width:172px;height:239px;border:1px solid #3DACE0"><div style="position:absolute;left:4px;top:4px;font-size:8px;color:#ABB0AA">KCLW Clearwater Airpark</div>
      <div style="position:absolute;left:12px;top:26px;font-size:17px;font-weight:700;color:#00FF00">VFR</div>
      <div style="position:absolute;left:4px;top:60px;font-size:9px;line-height:14px">Vis &nbsp;10.0 SM<br>Ceil unlimited/CLR<br>Wind 050 @ 7 kt<br>Temp 72 F · Dew 63 F<br>Alt &nbsp;30.14 inHg</div>
      <div style="position:absolute;left:4px;bottom:4px;font-size:8px;color:#ABB0AA">BOOT: next view</div></div>`;
  } else if (c.view === 4) {
    const m = Math.floor(S.t);
    const night = S.ckNightDim && inWin(m, 23 * 60, 6 * 60 + 30);
    b.innerHTML = `<div style="position:absolute;top:81px;left:0;width:172px;height:239px;border:1px solid #F5B400"><div style="position:absolute;left:4px;top:4px;font-size:8px;color:#F5B400">NIGHT DIM · PROPOSED</div>
      <div style="position:absolute;left:4px;top:22px;font-size:15px;font-weight:700;color:${night ? "#7D8CFF" : "#FFE000"}">${S.ckNightDim ? (night ? "NIGHT" : "DAY") : "OFF"}</div>
      <div style="position:absolute;left:4px;top:48px;font-size:9px;line-height:14px">Brightness<br><span style="font-size:20px;color:#FFE000">${night ? 15 : 50}%</span></div>
      <div style="position:absolute;left:4px;top:96px;width:164px;height:8px;background:#222"><div style="width:${night ? 15 : 50}%;height:8px;background:#F5B400"></div></div>
      <div style="position:absolute;left:4px;top:112px;font-size:8px;line-height:12px;color:#ABB0AA">Dim 11:00 PM - 6:30 AM<br>Day 50% · Night 15%<br>Tap: ${S.ckPauseTap ? "pause 30 s" : "next view"}<br>${S.ck.pausedUntil > performance.now() ? "PAUSED" : "cycling"}</div>
      <div style="position:absolute;left:4px;bottom:4px;font-size:8px;color:#ABB0AA">BOOT: next view</div></div>`;
  } else {
    const q = [["SPX", "6,043", "+0.22%", 1], ["TSLA", "$431.22", "-1.48%", 0], ["BTC", "$97,412", "+1.05%", 1]];
    b.innerHTML = `<div style="position:absolute;top:81px;left:0;width:172px;height:239px;border:1px solid #3DACE0"><div style="position:absolute;left:4px;top:4px;font-size:8px;color:#ABB0AA">STOCKS &nbsp;SPX TSLA BTC</div>
      ${q.map((r, i) => `<div style="position:absolute;left:4px;top:${19 + i * 50}px;width:164px;height:44px;background:#101014"><div style="position:absolute;left:4px;top:3px;font-size:16px;font-weight:700">${r[0]}</div><div style="position:absolute;left:4px;top:23px;font-size:16px;font-weight:700;color:#FFE000">${r[1]}</div><div style="position:absolute;right:6px;top:7px;font-size:9px;color:${r[3] ? "#00FF00" : "#FF0000"}">${r[2]}</div></div>`).join("")}
      <div style="position:absolute;left:4px;top:169px;width:164px;height:28px;background:#101014;font-size:8px;color:#00FF00;padding:3px 2px">Futures point to a<br>higher open</div>
      <div style="position:absolute;left:4px;bottom:2px;font-size:8px;color:#808080">Yahoo &nbsp;SPX/^GSPC</div></div>`;
  }
}

// ================= TONY =================
function tonyHTML() {
  if (!PROP()) return `<div class="scr tony" id="scr"><div style="font-size:60px">📦</div><div class="big">Tony's 7" Hub</div><div class="sub2">Not built yet</div>
    <div class="slots"><div>—</div><div>—</div><div>—</div><div>—</div></div>
    <div class="sub2" style="font-size:14px;margin-top:10px">Switch to <b style="color:#ffd45c">Proposed</b> to preview Tony's customized 7-inch layout.</div>
    <div class="overlay-dim" id="dimOv" style="display:none"></div><div class="wake-toast" id="wakeToast"></div><div class="overlay-off" id="offOv"><span>Screen off · tap to wake</span></div></div>`;
  return dadHTML().split("Smitty's Hub").join("Tony's Hub");
}

// ================= shell / controls =================
const scaler = $("#scaler");
function versionLabel(dev) {
  const p = PROP();
  if (dev.id === "th10") return p ? "PROPOSED · v0.5.34-p19+" : "NOW · v0.5.34-p15";
  if (dev.id === "smitty") return p ? "PROPOSED · v1.0.11" : "NOW · v1.0.10";
  if (dev.id === "tony") return p ? "PROPOSED · Tony preview (v1.0.11 base)" : "NOW · not built yet";
  return p ? "PROPOSED · + Night Dim view" : "NOW · current carousel";
}
function badgeHTML(dev) { return `<div class="mode-badge ${PROP() ? "proposed" : "now"}" id="modeBadge">${versionLabel(dev)}</div>`; }
function frameHTML(dev) {
  if (dev.mini) return `<div class="mini-frame"><div class="glass" style="width:172px;height:320px">${ckHTML()}</div>${badgeHTML(dev)}<div class="boot" title="BOOT button: next view" data-act="cknext"></div><div class="rst"></div><div class="usb"></div><div class="lbl">BOOT</div></div>`;
  const inner = dev.id === "th10" ? thHTML() : dev.id === "tony" ? tonyHTML() : dadHTML();
  return `<div class="frame"><div class="cam"></div><div class="glass" style="width:${dev.w}px;height:${dev.h}px">${inner}</div>${badgeHTML(dev)}</div>`;
}
function currentDev() { return DEVICES.find(x => x.id === S.dev) || DEVICES[0]; }
function mount() {
  const dev = currentDev();
  S.dev = dev.id;
  scaler.innerHTML = frameHTML(dev);
  const fw = dev.mini ? 172 + 48 : dev.w + 44, fh = dev.mini ? 320 + 104 + 14 : dev.h + 48 + 40;
  scaler.style.width = fw + "px"; scaler.style.height = fh + "px";
  scaler.dataset.w = fw; scaler.dataset.h = fh;
  if (dev.id === "tony") { S.dad.tab = S.dad.tab; }
  $$(".dev-btn").forEach(b => b.classList.toggle("on", b.dataset.id === dev.id));
  try { localStorage.setItem("hus.dev", dev.id); } catch (e) {}
  location.hash = dev.id;
  renderAll();
  fit();
}
function fit() {
  const stage = $("#stage"), dev = currentDev();
  const fw = +scaler.dataset.w, fh = +scaler.dataset.h;
  const avail = stage.clientWidth - (window.innerWidth < 980 ? 20 : 44);
  let s = Math.min(1, avail / fw);
  if (dev.mini) s = Math.min(1.6, Math.max(s, Math.min(1.6, avail / fw)));
  scaler.style.transform = `scale(${s})`;
  $("#fit").style.width = fw * s + "px"; $("#fit").style.height = fh * s + "px";
  hidpiScale = s;
  const prevK = HIDPI_K;
  computeHiDPI();
  if (Math.abs(prevK - HIDPI_K) > 0.01) redrawCanvases();
}
function redrawCanvases() {
  const dev = currentDev();
  if (dev.id === "th10") renderTh();
  else if (dev.id === "bath") renderCk();
  else if (dev.id === "tony") { if (PROP()) renderDad(); }
  else renderDad();
}
window.addEventListener("resize", fit);
(() => { let mq; const watch = () => { try { mq = matchMedia("(resolution: " + (window.devicePixelRatio || 1) + "dppx)"); mq.addEventListener("change", () => { fit(); watch(); }, { once: true }); } catch (e) {} }; watch(); })();

function renderAll() {
  const dev = currentDev();
  if (S.ck.view >= ckN()) S.ck.view = 0;
  if (dev.id === "th10") { if (!PROP()) S.th.night = false; renderTh(); }
  else if (dev.id === "bath") renderCk();
  else if (dev.id === "tony") { if (PROP()) renderDad(); }
  else renderDad();
  $$(".seg-btn").forEach(b => b.classList.toggle("on", b.dataset.mode === S.mode));
  document.body.classList.toggle("mode-proposed", PROP());
  updateClocks();
  applyNight();
  renderPanel();
}
function dateLabel(short) {
  const dt = new Date(2026, 11, 23 + (S.dayOff || 0));
  const dn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dt.getDay()];
  const mn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][dt.getMonth()];
  return short ? `${dn} ${mn} ${dt.getDate()}` : `${dn}, ${mn} ${dt.getDate()}`;
}
function updateClocks() {
  $$("[data-date]").forEach(e => e.textContent = dateLabel(e.dataset.date === "short"));
  $$("[data-clock]").forEach(e => e.textContent = fmt12(S.t));
  $$("[data-hm]").forEach(e => e.textContent = hm(S.t));
  $$("[data-ampm]").forEach(e => e.textContent = ampm(S.t));
  if (S.dev === "bath") renderCk();
  if (S.dev === "smitty" && S.dad.tab === 1) { const e = $("#dhSide [data-hm]"); if (e) { e.textContent = hm(S.t); $("#dhSide [data-ampm]").textContent = ampm(S.t); } }
}
function applyNight() {
  const nm = nightModel();
  const dim = $("#dimOv"), off = $("#offOv"), toast = $("#wakeToast");
  if (!dim) return;
  if (!nm) { dim.style.opacity = 0; off.classList.remove("show"); toast.style.display = "none"; return; }
  dim.style.opacity = nm.dark ? 0 : nm.opa;
  off.classList.toggle("show", nm.dark);
  if (nm.woken) { const left = Math.max(0, Math.ceil((S.wakeUntil - performance.now()) / 1000)); toast.style.display = "block"; toast.textContent = `Awake · screen off again in ${left}s`; }
  else toast.style.display = "none";
  const lvl = nm.dark ? 0 : Math.max(0.08, 1 - (nm.opa || 0));
  document.documentElement.style.setProperty("--glow", "rgba(80,150,255," + (0.22 * lvl).toFixed(3) + ")");
  document.documentElement.style.setProperty("--refl", (0.25 + 0.75 * lvl).toFixed(3));
}
function tapScreen() {
  const nm = nightModel();
  if (!nm) return;
  if (nm.offWin) { S.wakeUntil = performance.now() + 60000; applyNight(); renderPanel(); }
}

// ---------- side panel ----------
function renderPanel() {
  const dev = currentDev();
  $("#bigTime").textContent = fmt12(S.t);
  $("#timeSlider").value = Math.floor(S.t);
  $("#clockState").textContent = S.run ? "running" : "paused";
  const chips = [["12:00 AM", 0], ["4:30 AM", 270], ["6:45 AM", 405], ["12:00 PM", 720], ["9:00 PM", 1260], ["9:30 PM", 1290], ["11:30 PM", 1410]];
  $("#timeChips").innerHTML = chips.map(c => `<button class="chip" data-t="${c[1]}">${c[0]}</button>`).join("");
  const nm = nightModel();
  const nc = $("#nightCard");
  nc.style.display = nm ? "" : "none";
  $("#settingsCard").style.display = "";
  if (nm) {
    const st = $("#nightState");
    st.className = "pill" + (nm.dark ? " off" : nm.woken ? " wake" : nm.dimWin || nm.bri < 100 ? " dim" : "");
    st.textContent = nm.dark ? "Screen off" : nm.woken ? "Woken by touch" : (nm.dimWin ? "Dimmed" : "Day");
    $("#nightInfo").innerHTML = `<span>Backlight</span><span>${nm.dark ? "Off" : nm.bri + "%" + (S.dev === "smitty" || S.dev === "tony" ? " (software overlay)" : "")}</span>
      <span>Auto dim</span><span>${nm.autodim ? fmt12(nm.dimS) + " – " + fmt12(nm.dimE) + " → " + nm.dimTxt : "Off"}</span>
      <span>Screen off</span><span>${nm.autooff ? fmt12(nm.offS) + " – " + fmt12(nm.offE) + " · tap wakes 60 s" : "Off"}</span>`;
    $("#wakeInfo").textContent = nm.offWin ? (nm.dark ? "Screen is off; a tap wakes it for 60 s." : "Inside the screen-off window.") : "Outside the screen-off window.";
    let h = "";
    for (let m = 0; m < 1440; m += 10) {
      const off = nm.autooff && inWin(m, nm.offS, nm.offE), dim = nm.autodim && inWin(m, nm.dimS, nm.dimE);
      if (off) h += `<i class="t-off" style="left:${m / 14.4}%;width:${10 / 14.4 + 0.05}%"></i>`;
      else if (dim) h += `<i class="t-dim" style="left:${m / 14.4}%;width:${10 / 14.4 + 0.05}%"></i>`;
    }
    h += `<i class="t-now" style="left:${S.t / 14.4}%"></i>`;
    $("#timeline").innerHTML = h;
  }
  renderSettings(dev);
  renderAbout(dev);
  const P = PROP();
  const caps = { smitty: "Smitty's Hub · Dad's 7-inch · " + (P ? "proposed v1.0.11" : "now v1.0.10") + " · tap tabs, buttons and cards on the screen", th10: "TarponHub10 · 10-inch · " + (P ? "proposed 0.5.34-p19+ · System › Night opens the Night display panel" : "now 0.5.34-p15 · no Night panel, fixed screen off 12:00 AM–4:00 AM"), bath: "Bathroom mini · TarponWeatherClock · Waveshare ESP32-C6-LCD-1.47 (172×320) · " + (P ? "proposed: adds a 5th Night Dim view" : "now: 4 views") + " · tap the screen or BOOT to change views", tony: P ? "Tony's 7-inch hub · proposed preview based on Smitty's Hub v1.0.11" : "Tony's 7-inch hub · not built yet · switch to Proposed for a preview" };
  $("#caption").textContent = caps[dev.id];
}
function winCtl(prefix, label, a, b) {
  return `<div class="win"><span style="width:44px">${label}</span><span class="adj"><button data-p="${prefix}" data-k="a" data-d="-15">−</button><b>${fmt12(a)}</b><button data-p="${prefix}" data-k="a" data-d="15">+</button></span><span>to</span><span class="adj"><button data-p="${prefix}" data-k="b" data-d="-15">−</button><b>${fmt12(b)}</b><button data-p="${prefix}" data-k="b" data-d="15">+</button></span></div>`;
}
function renderSettings(dev) {
  const body = $("#settingsBody");
  if (dev.id === "bath") {
    $("#settingsTitle").textContent = "Carousel";
    const V = ckViews();
    body.innerHTML = `<div class="set-row"><div class="lbl">Auto-cycle views<small>MAIN → WIDE → KCLW → STOCKS${PROP() ? " → NIGHT" : ""}, about 4 s each</small></div><button class="sw blue ${S.ck.auto ? "on" : ""}" data-act="ckauto"></button></div>
      <div class="set-row"><div class="lbl">View</div><div class="ckviews">${V.map((v, i) => `<button class="chip" data-act="ckview" data-v="${i}" style="${S.ck.view === i ? "border-color:#4aa3ff;background:#1d4f8f" : ""}">${v}</button>`).join("")}</div></div>
      <div class="set-row"><div class="lbl">Step</div><div class="row"><button class="btn" data-act="ckprev">‹ Prev</button><button class="btn" data-act="cknext">Next ›</button></div></div>` +
      (PROP() ? `<div class="set-row"><div class="lbl">Night Dim Mode <span class="newb">NEW</span><small>proposed: 50% by day, 15% from 11:00 PM to 6:30 AM</small></div><button class="sw ${S.ckNightDim ? "on" : ""}" data-act="cknightdim"></button></div>
      <div class="set-row"><div class="lbl">Pause on tap <span class="newb">NEW</span><small>proposed: a tap holds the current view for 30 s instead of advancing</small></div><button class="sw ${S.ckPauseTap ? "on" : ""}" data-act="ckpausetap"></button></div>` : `<div class="set-row"><div class="lbl">Now<small>4 views, a tap or BOOT advances to the next view. No night dimming.</small></div></div>`);
    return;
  }
  if (dev.id === "th10" && !PROP()) {
    $("#settingsTitle").textContent = "Device settings (v0.5.34-p15, running now)";
    body.innerHTML = `<div class="set-row"><div class="lbl">Brightness<small>5–100%, manual only</small></div><div class="row"><input type="range" min="5" max="100" value="${S.th.bri}" data-input="thbri"><b>${S.th.bri}%</b></div></div>
      <div class="set-row"><div class="lbl">Night screen off<small>fixed 12:00 AM – 4:00 AM, tap wakes 60 s. Not adjustable on p15.</small></div></div>
      <div class="set-row"><div class="lbl">Night display panel<small>Not in p15. Switch to <b>Proposed</b> to see it.</small></div></div>`;
    return;
  }
  if (dev.id === "tony" && !PROP()) {
    $("#settingsTitle").textContent = "Tony's hub";
    body.innerHTML = `<div class="set-row"><div class="lbl">Not built yet<small>Switch to <b>Proposed</b> to preview the planned layout and settings.</small></div></div>`;
    return;
  }
  const d = dev.id === "th10" ? S.th : S.dad;
  const p = dev.id === "th10" ? "th" : "dad";
  $("#settingsTitle").textContent = dev.id === "tony" ? "Template settings (Smitty's Hub defaults)" : "Device settings (mirrors the on-screen settings)";
  body.innerHTML = `<div class="set-row"><div class="lbl">Brightness<small>${p === "dad" ? "10–100%" : "5–100%"}</small></div><div class="row"><input type="range" min="${p === "dad" ? 10 : 5}" max="100" value="${d.bri}" data-input="${p}bri"><b>${d.bri}%</b></div></div>
    <div class="set-row"><div class="lbl">Auto Dim at Night<small>${p === "dad" ? "dims to a 30% overlay" : "dims backlight to 5%"}</small></div><button class="sw ${p === "dad" ? "blue" : ""} ${d.autodim ? "on" : ""}" data-p="${p}" data-toggle="autodim"></button></div>
    ${winCtl(p + "dim", "Dim", d.dimS, d.dimE)}
    <div class="set-row"><div class="lbl">Auto Screen Off at Night<small>tap wakes for 60 s</small></div><button class="sw ${p === "dad" ? "blue" : ""} ${d.autooff ? "on" : ""}" data-p="${p}" data-toggle="autooff"></button></div>
    ${winCtl(p + "off", "Off", d.offS, d.offE)}
    ${p === "dad" && PROP() ? `<div class="set-row"><div class="lbl">Auto-Update Overnight (3:00 AM) <span class="newb">NEW</span><small>updates install by themselves overnight</small></div><button class="sw blue ${S.dadAutoUpd ? "on" : ""}" data-act="autoupd"></button></div>` : ""}
    ${p === "th" ? `<div class="set-row"><div class="lbl">Night display panel</div><button class="btn" data-act="nightOpen">Open on screen</button></div>` : `<div class="set-row"><div class="lbl">Setup tab</div><button class="btn" data-act="tab" data-v="5">Open on screen</button></div>`}`;
}
function renderAbout(dev) {
  const P = PROP();
  const a = {
    smitty: "<b>Dad's 7-inch Smitty's Hub</b> (DadHub7 " + (P ? "proposed v1.0.11" : "v1.0.10") + "), 800×480. Tabs: Main, Tracker, Wx, News, Stocks, Setup. Night: Auto Dim 9:00 PM–6:45 AM (30% overlay, since this backlight is on/off only) and Auto Screen Off 11:30 PM–5:00 AM; a tap wakes it for 60 s.",
    th10: P ? "<b>TarponHub10</b> (10.1-inch, proposed firmware 0.5.34-p19+). Tabs: Home, Tesla, Weather, Aviation, Stocks, News, Events, TV, Cams, Chat, Energy, Rules, System. System › Night opens Night display: Brightness 5–100%, Auto Dim at Night (5%, 9:00 PM–6:45 AM), Auto Screen Off at Night (11:30 PM–5:00 AM, tap wakes 60 s). System also gets a Remote Reboot button (/api/reboot)." : "<b>TarponHub10</b> (10.1-inch, running firmware 0.5.34-p15 now). Tabs: Home, Tesla, Weather, Aviation, Stocks, News, Events, TV, Cams, Chat, Energy, Rules, System. No Night display panel and no Remote Reboot. The screen turns off on a fixed 12:00 AM–4:00 AM schedule; a tap wakes it for 60 s.",
    bath: (P ? "<b>Proposed:</b> adds a 5th NIGHT view with a Night Dim Mode indicator (50% by day, 15% from 11:00 PM to 6:30 AM) and optional pause-on-tap. " : "") + "<b>Bathroom mini display</b>: the tiny carousel display is the TarponWeatherClock on a <b>Waveshare ESP32-C6-LCD-1.47, 172×320 portrait</b> color TFT (not an OLED). It rotates MAIN (clock, weather, Tarpon radar), WIDE (FL–NC radar), KCLW (Clearwater Airpark METAR) and STOCKS (SPX, TSLA, BTC) about every 4 s; BOOT or a tap steps to the next view.",
    tony: P ? "<b>Tony's 7-inch hub</b>: proposed preview of Tony's customized layout, based on Smitty's Hub v1.0.11 with Auto-Update Overnight and the night settings." : "<b>Tony's 7-inch hub</b>: not built yet. Switch to Proposed to see the planned layout.",
  };
  $("#aboutBody").innerHTML = a[dev.id];
}

// ---------- events ----------
function adjust(d, idx, dir) { const keys = ["dimS", "dimE", "offS", "offE"]; const k = keys[idx]; d[k] = ((d[k] + dir * 15) % 1440 + 1440) % 1440; }
$("#devices").innerHTML = DEVICES.map(d => `<button class="dev-btn" data-id="${d.id}">${d.name}<small>${d.sub}</small></button>`).join("");
$("#devices").addEventListener("click", e => { const b = e.target.closest(".dev-btn"); if (!b) return; S.dev = b.dataset.id; S.wakeUntil = 0; mount(); });

document.body.addEventListener("click", e => {
  const chip = e.target.closest(".chip[data-t]");
  if (chip) { S.t = +chip.dataset.t; S.wakeUntil = 0; renderAll(); return; }
  const tg = e.target.closest("[data-toggle]");
  if (tg) { const d = tg.dataset.p === "th" ? S.th : S.dad; d[tg.dataset.toggle] = !d[tg.dataset.toggle]; renderAll(); return; }
  const wb = e.target.closest(".win button");
  if (wb) { const d = wb.dataset.p.startsWith("th") ? S.th : S.dad; const k = wb.dataset.p.slice(wb.dataset.p.startsWith("th") ? 2 : 3) + (wb.dataset.k === "a" ? "S" : "E"); d[k] = ((d[k] + (+wb.dataset.d)) % 1440 + 1440) % 1440; renderAll(); return; }
  const el = e.target.closest("[data-act]");
  const scr = e.target.closest("#scr");
  if (scr && $("#offOv") && $("#offOv").classList.contains("show")) { tapScreen(); return; }
  if (scr) { const nm = nightModel(); if (nm && nm.offWin && S.wakeUntil > performance.now()) S.wakeUntil = performance.now() + 60000; }
  if (!el) { if (scr && S.dev === "bath") { if (PROP() && S.ckPauseTap) { S.ck.pausedUntil = performance.now() + 30000; } else { S.ck.view = (S.ck.view + 1) % ckN(); } S.ck.last = performance.now(); renderCk(); renderPanel(); } return; }
  const a = el.dataset.act, v = el.dataset.v;
  const d = S.dad, t = S.th;
  switch (a) {
    case "tab": d.tab = +v; d.reader = -1; d.modal = ""; break;
    case "preset": d.preset = +v; break;
    case "gray": d.gray = !d.gray; break;
    case "radar": d.radar = !d.radar; break;
    case "region": d.region = +v; break;
    case "wxfc": d.wxFc = true; if (d.tab !== 2) d.tab = 2; break;
    case "wxradar": d.wxFc = false; break;
    case "news": d.newsPage += +v; break;
    case "read": d.reader = +v; break;
    case "closeRead": d.reader = -1; break;
    case "stock": d.stock = +v; break;
    case "range": d.range = +v; break;
    case "autodim": d.autodim = !d.autodim; break;
    case "autooff": d.autooff = !d.autooff; break;
    case "adj": adjust(d, Math.floor(+v / 2), (+v % 2) ? 1 : -1); break;
    case "ota": break;
    case "restart": { const b = el; b.textContent = b.dataset.armed ? "Restart (demo)" : "Tap again to restart"; b.dataset.armed = b.dataset.armed ? "" : "1"; return; }
    case "events": d.modal = "events"; break;
    case "clouds": d.modal = "clouds"; break;
    case "closeModal": d.modal = ""; break;
    case "thtab": t.tab = +v; t.night = false; break;
    case "tile": t.tiles[v] = !t.tiles[v]; break;
    case "tesla": t.tesla = +v; break;
    case "thnews": t.news = v; break;
    case "thev": t.ev = v; break;
    case "nightOpen": t.night = true; t.tab = 12; break;
    case "nightClose": t.night = false; break;
    case "thautodim": t.autodim = !t.autodim; break;
    case "thautooff": t.autooff = !t.autooff; break;
    case "thadj": adjust(t, Math.floor(+v / 2), (+v % 2) ? 1 : -1); break;
    case "autoupd": S.dadAutoUpd = !S.dadAutoUpd; break;
    case "cknightdim": S.ckNightDim = !S.ckNightDim; break;
    case "ckpausetap": S.ckPauseTap = !S.ckPauseTap; break;
    case "threboot": S.thRebootMsg = "Remote reboot requested (demo only, nothing is sent)"; break;
    case "ckauto": S.ck.auto = !S.ck.auto; S.ck.last = performance.now(); break;
    case "ckview": S.ck.view = +v; S.ck.last = performance.now(); break;
    case "cknext": S.ck.view = (S.ck.view + 1) % ckN(); S.ck.last = performance.now(); break;
    case "ckprev": S.ck.view = (S.ck.view + ckN() - 1) % ckN(); S.ck.last = performance.now(); break;
  }
  if (a === "ota") { const o = $("#dhOta"); if (o) o.textContent = "Checking... up to date (v1.0.10)"; return; }
  renderAll();
});
document.body.addEventListener("input", e => {
  const i = e.target;
  if (i.dataset && i.dataset.input === "dadbri") { S.dad.bri = +i.value; if (S.dev !== "smitty" && S.dev !== "tony") return; renderDad(); applyNight(); renderPanel(); }
  if (i.dataset && i.dataset.input === "thbri") { S.th.bri = +i.value; renderTh(); applyNight(); renderPanel(); }
});
$("#timeSlider").addEventListener("input", e => { S.t = +e.target.value; S.wakeUntil = 0; updateClocks(); applyNight(); renderPanel(); if (S.dev === "th10") renderNightPanel(); });
$("#runClock").addEventListener("change", e => { S.run = e.target.checked; renderPanel(); });
$("#realTime").addEventListener("click", () => { const n = new Date(); S.t = n.getHours() * 60 + n.getMinutes(); S.wakeUntil = 0; renderAll(); });
$("#tapWake").addEventListener("click", tapScreen);
$("#resetSettings").addEventListener("click", () => {
  if (S.dev === "bath") { S.ck.view = 0; S.ck.auto = true; }
  else Object.assign(S.dev === "th10" ? S.th : S.dad, DEFAULTS);
  renderAll();
});

// ---------- ticking ----------
setInterval(() => {
  S.sec = (S.sec + 1) % 60;
  if (S.run && S.sec === 0) { S.t = (S.t + 1) % 1440; updateClocks(); if (S.dev === "th10") renderNightPanel(); }
  if (S.dev === "bath") { $("#ckSec").style.width = Math.max(1, Math.round(S.sec / 60 * 164)) + "px"; if (S.ck.auto && !(PROP() && S.ck.pausedUntil > performance.now()) && performance.now() - S.ck.last > 4000) { S.ck.view = (S.ck.view + 1) % ckN(); S.ck.last = performance.now(); renderCk(); renderPanel(); } }
  applyNight(); if (nightModel()) { /* keep wake countdown fresh */ const w = $("#wakeInfo"); }
}, 1000);

// ---------- Now / Proposed ----------
const CHANGES = {
  smitty: {
    now: ["v1.0.10 as Dad has it today", "Setup: manual Check for Update button only", "Auto Dim 9:00 PM–6:45 AM (30% overlay), screen off 11:30 PM–5:00 AM"],
    prop: ["v1.0.11 (proposed)", "Adds Auto-Update Overnight (3:00 AM) toggle in Setup, so updates install without anyone tapping Update", "Adds Remote Reboot: ready indicator", "Adds Night Schedule status pill on Setup"],
  },
  th10: {
    now: ["v0.5.34-p15, what the 10-inch runs now", "System tab: no Night button or Night display panel", "No Remote Reboot button", "Fixed screen off 12:00 AM–4:00 AM, no night auto-dim settings"],
    prop: ["v0.5.34-p19+ (proposed)", "System › Night: Brightness 5–100%, Auto Dim at Night (5%, 9:00 PM–6:45 AM), Auto Screen Off at Night (11:30 PM–5:00 AM)", "Adds Remote Reboot (/api/reboot) button in System", "NEW badges mark the added controls"],
  },
  bath: {
    now: ["Current 4-view carousel: MAIN, WIDE, KCLW, STOCKS", "Tap or BOOT advances to the next view", "Backlight about 50%, no night dimming"],
    prop: ["Adds a 5th NIGHT view: Night Dim Mode indicator and brightness preset preview", "Proposed dim: 15% from 11:00 PM to 6:30 AM, 50% by day", "Optional pause-on-tap: a tap holds the view 30 s"],
  },
  tony: {
    now: ["Not built yet"],
    prop: ["Preview of Tony's 7-inch layout, based on Smitty's Hub v1.0.11", "Includes Auto-Update Overnight and the night settings"],
  },
};
function renderChanges() {
  const c = CHANGES[S.dev] || CHANGES.smitty;
  const p = PROP();
  $("#changes").classList.toggle("prop", p);
  const dev = currentDev();
  $("#changesH").textContent = p ? "What changes in Proposed · " + dev.name : "Now (current) · " + dev.name + " — switch to Proposed to see planned changes";
  $("#changesList").innerHTML = (p ? c.prop : c.now).map(x => "<li>" + x + "</li>").join("");
}
function setMode(m) {
  if (m !== "now" && m !== "proposed") return;
  S.mode = m; S.wakeUntil = 0; S.thRebootMsg = "";
  try { localStorage.setItem("hus.mode", m); } catch (e) {}
  if (S.dev === "smitty" || S.dev === "tony") S.dad.tab = 5;
  if (S.dev === "th10") { S.th.tab = 12; S.th.night = PROP(); }
  if (S.dev === "bath" && PROP()) { S.ck.view = 4; S.ck.auto = true; S.ck.last = performance.now(); }
  mount();
  renderChanges();
}
$("#modeBar").addEventListener("click", e => { const b = e.target.closest(".seg-btn"); if (b) setMode(b.dataset.mode); });
const _renderPanel = renderPanel;
renderPanel = function () { _renderPanel(); renderChanges(); };


// ---------- unlock code + requests to Grok Bot ----------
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

const VERSIONS = {
  smitty: { now: "v1.0.10", prop: "v1.0.11", prev: "v1.0.9" },
  th10: { now: "0.5.34-p15", prop: "0.5.34-p19+", prev: "the build before 0.5.34-p15" },
  bath: { now: "current 4-view carousel", prop: "proposed Night Dim view build", prev: "the previous bathroom build" },
  tony: { now: "not built yet", prop: "proposed Tony preview (Smitty's Hub v1.0.11 base)", prev: "the previous build" },
};
function renderActionSubs() {
  const v = VERSIONS[S.dev] || VERSIONS.smitty;
  $("#rollSub").textContent = currentDev().name + " · " + v.prop;
}
let reqKind = "suggest";
function reqText() {
  const dev = currentDev(), v = VERSIONS[S.dev] || VERSIONS.smitty;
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
  const dev = currentDev(), v = VERSIONS[S.dev] || VERSIONS.smitty;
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
const _renderChanges2 = renderChanges;
renderChanges = function () { _renderChanges2(); renderActionSubs(); };
renderLockState();
renderActionSubs();

// start
(() => { const h = location.hash.replace("#", ""); if (DEVICES.some(d => d.id === h)) S.dev = h; })();
S.ck.last = performance.now();
  mount();
})();
