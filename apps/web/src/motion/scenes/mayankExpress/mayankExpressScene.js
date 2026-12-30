/**
 * MAYANK EXPRESS 2026 — Coach-to-Coach Animated Interactive Portfolio.
 *
 * Full cinematic state machine:
 *   - "opening":  Left door slides open -> Mayank jogs in wearing backpack
 *                 (+ SYS bot) with ginger cat trotting behind -> door closes ->
 *                 sets belongings down -> sits & opens glowing laptop.
 *   - "seated":   20s total station cycle (16s dwell + 4s transition) with a
 *                 live departure countdown bar on the overhead board. Timer
 *                 pauses while paused, dragging rings, or viewing the dialog.
 *   - "leaving":  Mayank closes laptop & packs backpack (SYS hops on!) -> cat
 *                 wakes -> right sliding door opens -> both run into the gap!
 *   - "panning":  Smooth horizontal camera pan across the dark ribbed accordion
 *                 inter-car gangway connector ("CAR 01 -> CAR 02") into the new
 *                 coach with its own bench upholstery color, stripe, and biome!
 *   - "entering": New coach left door opens -> Mayank & cat run in -> door
 *                 closes -> backpack/cat settle -> Mayank sits & opens laptop!
 */
import { EXPRESS_PORTFOLIO_CONFIG, STATIONS, STATION_COUNT_LABEL, TERMINAL_SCRIPTS, PHONE_TOASTS, BOT_LABELS } from "./stations";


  const W = 1400;
  const H = 740;
  const FRAME = { x: 14, y: 14, w: 1372, h: 712, r: 30 };
  const INNER = { x: 30, y: 30, w: 1340, h: 662, r: 22 };
  const WIN = { x: 184, y: 192, w: 1032, h: 230, r: 22 };
  const DWELL_SECONDS = 16;   // 16s seated + ~4s coach-to-coach = 20s per stop!
  const GANGWAY_W = 190;

  const SKY_KEYS = [
    { t: 0.00, top: [228, 168, 160], bot: [255, 224, 186], far: [112, 120, 162], hill: [70, 122, 112], wallTint: [250, 214, 182], wallA: 0.14, night: 0.15, warm: 0.45 },
    { t: 0.14, top: [128, 188, 236], bot: [224, 240, 250], far: [104, 146, 184], hill: [66, 142, 108], wallTint: [245, 242, 232], wallA: 0.02, night: 0.00, warm: 0.12 },
    { t: 0.34, top: [88, 158, 224], bot: [212, 236, 250], far: [86, 132, 174], hill: [56, 134, 100], wallTint: [238, 244, 255], wallA: 0.02, night: 0.00, warm: 0.04 },
    { t: 0.50, top: [232, 146, 94], bot: [254, 216, 156], far: [142, 104, 132], hill: [86, 108, 88], wallTint: [248, 188, 126], wallA: 0.16, night: 0.12, warm: 0.88 },
    { t: 0.60, top: [108, 72, 120], bot: [228, 132, 106], far: [64, 62, 114], hill: [48, 66, 88], wallTint: [204, 124, 114], wallA: 0.22, night: 0.50, warm: 0.92 },
    { t: 0.72, top: [12, 22, 56], bot: [36, 56, 108], far: [22, 34, 74], hill: [18, 42, 58], wallTint: [18, 28, 64], wallA: 0.30, night: 1.00, warm: 0.96 },
    { t: 0.88, top: [16, 26, 64], bot: [58, 70, 124], far: [30, 42, 84], hill: [26, 50, 66], wallTint: [28, 40, 78], wallA: 0.24, night: 0.88, warm: 0.86 },
    { t: 1.00, top: [228, 168, 160], bot: [255, 224, 186], far: [112, 120, 162], hill: [70, 122, 112], wallTint: [250, 214, 182], wallA: 0.14, night: 0.15, warm: 0.45 },
  ];

  const RING_PIVOT_Y = 144;
  const RING_SWING_LIMIT = 0.62;
  const RING_GRAVITY = 1450; // Canvas units per second squared.
  const RING_DAMPING = 2.6;
  const RING_SETTLE_TIME = 3.2;

  const STRAP_SPECS = [
    { x: 224, len: 64, color: "#f2a93b", hi: "#ffe09c", phase: 0.0 },
    { x: 280, len: 68, color: "#3ab395", hi: "#9cf0da", phase: 0.7 },
    { x: 336, len: 65, color: "#f2a93b", hi: "#ffe09c", phase: 1.4 },
    { x: 392, len: 69, color: "#3ab395", hi: "#9cf0da", phase: 2.1 },
    { x: 1008, len: 69, color: "#3ab395", hi: "#9cf0da", phase: 2.6 },
    { x: 1064, len: 65, color: "#f2a93b", hi: "#ffe09c", phase: 3.3 },
    { x: 1120, len: 68, color: "#3ab395", hi: "#9cf0da", phase: 4.0 },
    { x: 1176, len: 64, color: "#f2a93b", hi: "#ffe09c", phase: 4.7 },
  ];

  const REACTION_TIMERS = [
    "waveTimer", "botHappyTimer", "catPurrTimer", "duckQuackTimer",
    "booksBounceTimer", "plantRustleTimer", "craneSpinTimer", "luggageBumpTimer",
    "guitarStrumTimer", "gitWaveTimer", "phoneToastTimer",
  ];
  const REDUCED_MOTION_FEEDBACK = {
    mayank: "Mayank says hello",
    bot: "SYS booped",
    cat: "The cat is purring",
    chai: "Fresh masala chai!",
    duck: "Quack!",
    books: "OS · DSA · RTL",
    plant: "Leaves rustled",
    crane: "Paper crane tapped",
    luggage_left: "Hardware lab ready!",
    guitar: "Guitar string plucked",
    git: "+7 commits pushed!",
  };

  const TOP_CONTROLS = { width: 460, height: 38, playWidth: 48 };
  const FULLSCREEN_CONTROL = { x: 1342, y: 662, radius: 16 };
  const NEXT_CAR_CONTROL = { x: 66, y: 654 };

  const ROUTE_DOTS = STATIONS.map((_, i) => ({ x: 344 + (i * 714) / (STATIONS.length - 1), y: 92 }));

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function lerpRGB(c1, c2, t) { return [Math.round(lerp(c1[0], c2[0], t)), Math.round(lerp(c1[1], c2[1], t)), Math.round(lerp(c1[2], c2[2], t))]; }
  function rgbStr(c, a = 1) { return a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

  function sampleSky(phase) {
    const p = ((phase % 1) + 1) % 1;
    let k0 = SKY_KEYS[0], k1 = SKY_KEYS[1];
    for (let i = 0; i < SKY_KEYS.length - 1; i++) {
      if (p >= SKY_KEYS[i].t && p <= SKY_KEYS[i + 1].t) { k0 = SKY_KEYS[i]; k1 = SKY_KEYS[i + 1]; break; }
    }
    const u = 0.5 - 0.5 * Math.cos(((p - k0.t) / Math.max(0.0001, k1.t - k0.t)) * Math.PI);
    return {
      top: lerpRGB(k0.top, k1.top, u), bot: lerpRGB(k0.bot, k1.bot, u),
      far: lerpRGB(k0.far, k1.far, u), hill: lerpRGB(k0.hill, k1.hill, u),
      wallTint: lerpRGB(k0.wallTint, k1.wallTint, u), wallA: lerp(k0.wallA, k1.wallA, u),
      night: lerp(k0.night, k1.night, u), warm: lerp(k0.warm, k1.warm, u),
    };
  }

  export class MayankExpressScene {
    constructor(canvas, ink, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.ink = ink;
      this.fonts = {
        display: '"Space Grotesk", system-ui, sans-serif',
        rounded: '"Fredoka", system-ui, sans-serif',
        mono: '"JetBrains Mono", ui-monospace, monospace',
      };
      this.ink.boilEnabled = false;
      this.cb = callbacks;

      // RAM supersampled caches
      this.bezelCache = document.createElement("canvas");
      this.wallCache = document.createElement("canvas");
      this.floorCache = document.createElement("canvas");
      this.benchCaches = new Map();
      this.cacheKey = "";

      this.vw = window.innerWidth;
      this.vh = window.innerHeight;
      this.ox = 0; this.oy = 0; this.fitScale = 1; this.floorExtension = 0; this.dpr = 1; this.superScale = 2;

      this.isPlaying = true;
      this.pauseDwell = false; // set true while dialog is open
      this.t = 0;
      this.scrollDist = 0;
      this.speedMult = 1;
      this.speedFactor = 1;
      this.brakeTimer = 0;
      this.lastClackIdx = -1;
      this.todMode = "auto";
      this.weatherMode = "auto";
      this.lightsMode = "auto";
      this.soundActive = false;
      this.rainAmt = 0;
      this.snowAmt = 0;
      this.reduceMotion = !!callbacks.reduceMotion;

      // Station & Coach-to-Coach State Machine!
      this.activeStop = 0;
      this.targetStop = 0;
      this.phase = this.reduceMotion ? "seated" : "opening"; // opening | seated | leaving | panning | entering
      this.phaseTime = 0;
      this.phaseDur = this.reduceMotion ? 0 : 2.35;
      this.dwellTimer = 0;
      this.isManualTrip = false;
      this.tripDir = 1; // 1 = forward/right, -1 = backward/left
      this.stopFlash = 0;

      // Character & companion choreography state
      this.leftDoorOpen = this.reduceMotion ? 0 : 1;
      this.rightDoorOpen = 0;
      this.actorX = this.reduceMotion ? 688 : 96;
      this.actorMode = this.reduceMotion ? "seated" : "run_in"; // seated | packing | run_out | hidden | run_in | unpacking
      this.actorStride = 0;
      this.packProg = this.reduceMotion ? 0 : 1; // 0 = unpacked on bench, 1 = packed on back
      this.catX = this.reduceMotion ? 296 : 62;
      this.catRunning = !this.reduceMotion;
      this.catFlip = 1;

      this.mouseX = 0; this.mouseY = 0; this.smoothMX = 0; this.smoothMY = 0;
      this.hoverLX = 700; this.hoverLY = 370;
      this.hoverPointer = null;
      this.hoverZone = null;
      this.dragRingIdx = -1;
      this.ringGrabOffset = 0;
      this.ringSampleTime = 0;
      this.ringFeedback = null;

      this.bounceY = 0;
      this.blinkTimer = 3.0; this.blinkAmount = 0;
      this.waveTimer = 0; this.waveMax = 1.5; this.botHappyTimer = 0; this.botLabelIdx = 0;
      this.botBlinkTimer = 2.4; this.botBlink = 0;
      this.catPurrTimer = 0; this.duckQuackTimer = 0;
      this.booksBounceTimer = 0; this.plantRustleTimer = 0;
      this.craneSpinTimer = 0; this.luggageBumpTimer = 0;
      this.guitarStrumTimer = 0; this.gitWaveTimer = 0;
      this.terminalIdx = 0; this.phoneToastTimer = 0; this.phoneToastIdx = 0; this.phonePingTimer = 4.2;
      this.shutterFlash = 0;
      this.statusToast = { text: "", timer: 0 };

      this.steam = Array.from({ length: 10 }, (_, i) => ({ age: i / 10, drift: (Math.random() - 0.5) * 14, size: 7 + Math.random() * 6 }));
      this.sparks = [];
      this.shootingStar = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, timer: 4.5 };
      this.stars = Array.from({ length: 76 }, (_, i) => ({ x: (Math.sin(i * 19.3 + 2.1) * 0.5 + 0.5) * WIN.w, y: (Math.sin(i * 47.7 + 0.7) * 0.5 + 0.5) * 132, r: 0.75 + (i % 4) * 0.42, phase: i * 1.4 }));
      this.clouds = [
        { x: 90, y: 240, s: 0.92, layer: 0 }, { x: 320, y: 222, s: 1.16, layer: 1 },
        { x: 560, y: 248, s: 0.84, layer: 0 }, { x: 810, y: 228, s: 1.04, layer: 1 },
        { x: 1060, y: 244, s: 0.86, layer: 0 }, { x: 1260, y: 234, s: 0.96, layer: 1 },
      ];
      this.birds = Array.from({ length: 5 }, (_, i) => ({ x: 160 + i * 24, y: 232 + (i % 3) * 14, phase: i * 0.9 }));
      this.balloons = [
        { x: 240, y: 252, color: "#eb644f", stripe: "#fff3d0", s: 0.92, speed: 0.11 },
        { x: 820, y: 236, color: "#3ab395", stripe: "#ffe396", s: 0.74, speed: 0.08 },
      ];
      this.farTrain = { x: 1180 };
      this.rain = Array.from({ length: 96 }, (_, i) => ({ x: (i * 53) % WIN.w, y: (i * 37) % WIN.h, len: 16 + (i % 4) * 7, spd: 390 + (i % 5) * 48 }));
      this.glassDrops = Array.from({ length: 24 }, (_, i) => ({ x: 24 + (i * 54) % (WIN.w - 48), y: (i * 41) % WIN.h, r: 1.8 + (i % 3) * 1.0, spd: 12 + (i % 4) * 7 }));
      this.snow = Array.from({ length: 76 }, (_, i) => ({ x: (i * 61) % WIN.w, y: (i * 43) % WIN.h, r: 1.4 + (i % 3) * 1.15, spd: 28 + (i % 5) * 10, drift: i * 1.3 }));
      this.fireflies = Array.from({ length: 28 }, (_, i) => ({ x: (i * 49) % WIN.w, y: 288 + ((i * 29) % 116), r: 2.0 + (i % 3) * 0.8, phase: i * 1.7 }));
      this.dust = Array.from({ length: 26 }, (_, i) => ({ x: 190 + ((i * 47) % 1020), y: 185 + ((i * 59) % 415), r: 1.8 + (i % 3) * 0.8, phase: i * 1.1 }));
      this.zzz = Array.from({ length: 3 }, (_, i) => ({ age: i / 3 }));
      this.straps = STRAP_SPECS.map((s) => ({ angle: Math.sin(s.phase) * 0.03, vel: 0 }));

      this.sunPos = { x: 600, y: 260, visible: true };
      this.moonPos = { x: 600, y: 260, visible: false };

      this.resize();
    }

    setFonts(nextFonts = {}) {
      this.fonts = { ...this.fonts, ...nextFonts };
      this.rebuildCaches();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 3);
      this.vw = Math.max(320, window.innerWidth);
      this.vh = Math.max(240, window.innerHeight);
      const tw = Math.round(this.vw * this.dpr), th = Math.round(this.vh * this.dpr);
      if (this.canvas.width !== tw || this.canvas.height !== th) { this.canvas.width = tw; this.canvas.height = th; }
      this.fitScale = Math.min(this.vw / W, this.vh / H);
      this.ox = (this.vw - W * this.fitScale) * 0.5;
      this.oy = (this.vh - H * this.fitScale) * 0.5;
      this.floorExtension = this.vw > 560 ? Math.min(42, this.oy / this.fitScale) : 0;
      this.superScale = Math.min(3, Math.max(2, this.fitScale * this.dpr));
      this.rebuildCaches();
      if (this.hoverPointer) this.updateHoverPosition();
    }

    rebuildCaches() {
      const key = `${this.vw}x${this.vh}@${this.dpr.toFixed(2)}|${this.superScale.toFixed(2)}|${this.ink.boilEnabled}`;
      if (this.cacheKey === key) return;
      this.cacheKey = key;
      this.benchCaches.clear();

      // 1. Brushed anodized cobalt outer bezel
      this.bezelCache.width = Math.round(this.vw * this.dpr);
      this.bezelCache.height = Math.round(this.vh * this.dpr);
      const bctx = this.bezelCache.getContext("2d");
      bctx.scale(this.dpr, this.dpr);
      const bg = bctx.createLinearGradient(0, 0, 0, this.vh);
      bg.addColorStop(0, "#3d6ae6"); bg.addColorStop(0.08, "#2950c8"); bg.addColorStop(0.5, "#1f3fa3");
      bg.addColorStop(0.92, "#193180"); bg.addColorStop(1, "#11225c");
      bctx.fillStyle = bg; bctx.fillRect(0, 0, this.vw, this.vh);
      const brushed = this.ink.getBrushedPattern(bctx);
      if (brushed) { bctx.globalAlpha = 0.62; bctx.fillStyle = brushed; bctx.fillRect(0, 0, this.vw, this.vh); bctx.globalAlpha = 1; }
      bctx.fillStyle = this.ink.getHalftone(bctx, "rgba(8,14,36,0.16)", 7, 1.25, true);
      bctx.fillRect(0, this.vh * 0.56, this.vw, this.vh * 0.44);
      const sheen = bctx.createLinearGradient(0, 0, 0, 32);
      sheen.addColorStop(0, "rgba(255,255,255,0.2)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
      bctx.fillStyle = sheen; bctx.fillRect(0, 0, this.vw, 32);
      bctx.strokeStyle = "rgba(246,186,78,0.72)"; bctx.lineWidth = 2;
      bctx.beginPath(); bctx.roundRect(7.5, 7.5, this.vw - 15, this.vh - 15, 18); bctx.stroke();

      // 2. Supersampled static cabin walls (doors are drawn LIVE so they slide!)
      const sw = Math.round(W * this.superScale), sh = Math.round(H * this.superScale);
      this.wallCache.width = sw; this.wallCache.height = sh;
      const ictx = this.wallCache.getContext("2d");
      ictx.scale(this.superScale, this.superScale);
      const wg = ictx.createLinearGradient(0, INNER.y, 0, 592);
      wg.addColorStop(0, "#e3dbc9"); wg.addColorStop(0.18, "#f3eee2"); wg.addColorStop(0.55, "#f7f3ea"); wg.addColorStop(1, "#dfd6c2");
      ictx.fillStyle = wg; ictx.fillRect(INNER.x - 10, INNER.y - 16, INNER.w + 20, 566);
      [148, 224, 1176, 1252].forEach((px) => {
        ictx.strokeStyle = "rgba(20,30,59,0.14)"; ictx.lineWidth = 1.2;
        ictx.beginPath(); ictx.moveTo(px + 0.5, 146); ictx.lineTo(px + 0.5, 588); ictx.stroke();
        ictx.strokeStyle = "rgba(255,255,255,0.5)";
        ictx.beginPath(); ictx.moveTo(px + 1.5, 146); ictx.lineTo(px + 1.5, 588); ictx.stroke();
      });
      ictx.fillStyle = this.ink.getHalftone(ictx, "rgba(38,54,99,0.045)", 7, 1.05, true);
      ictx.fillRect(INNER.x - 10, INNER.y - 16, INNER.w + 20, 96);
      ictx.fillRect(INNER.x - 10, 420, INNER.w + 20, 175);
      const brass = ictx.createLinearGradient(0, 138, 0, 148);
      brass.addColorStop(0, "#8f6b32"); brass.addColorStop(0.32, "#f3d58e"); brass.addColorStop(0.65, "#c99b4d"); brass.addColorStop(1, "#6f5020");
      ictx.fillStyle = brass; ictx.fillRect(INNER.x, 139, INNER.w, 7);
      ictx.strokeStyle = "#141e3b"; ictx.lineWidth = 1.4;
      ictx.beginPath(); ictx.moveTo(INNER.x, 139.5); ictx.lineTo(INNER.x + INNER.w, 139.5);
      ictx.moveTo(INNER.x, 146.5); ictx.lineTo(INNER.x + INNER.w, 146.5); ictx.stroke();
      const topAO = ictx.createLinearGradient(0, INNER.y, 0, INNER.y + 34);
      topAO.addColorStop(0, "rgba(18,28,56,0.24)"); topAO.addColorStop(1, "rgba(18,28,56,0)");
      ictx.fillStyle = topAO; ictx.fillRect(INNER.x, INNER.y, INNER.w, 34);

      // 3. Supersampled oak wood-grain perspective floor
      this.floorCache.width = sw; this.floorCache.height = Math.round(126 * this.superScale);
      const fctx = this.floorCache.getContext("2d");
      fctx.scale(this.superScale, this.superScale);
      const fg = fctx.createLinearGradient(0, 0, 0, 120);
      fg.addColorStop(0, "#cda97c"); fg.addColorStop(0.28, "#dfc29a"); fg.addColorStop(0.85, "#c59f72"); fg.addColorStop(1, "#aa8358");
      fctx.fillStyle = fg; fctx.fillRect(0, 0, W, 126);
      for (let i = -7; i <= 7; i++) {
        const xT0 = 700 + i * 80, xT1 = 700 + (i + 1) * 80, xB0 = 700 + i * 112, xB1 = 700 + (i + 1) * 112;
        if (i % 2 === 0) {
          fctx.fillStyle = "rgba(116,76,36,0.08)"; fctx.beginPath();
          fctx.moveTo(xT0, 0); fctx.lineTo(xT1, 0); fctx.lineTo(xB1, 120); fctx.lineTo(xB0, 120); fctx.closePath(); fctx.fill();
        }
        fctx.strokeStyle = "rgba(92,58,26,0.09)"; fctx.lineWidth = 0.8;
        for (let g = 1; g <= 3; g++) { const u = g / 4; fctx.beginPath(); fctx.moveTo(lerp(xT0, xT1, u), 0); fctx.lineTo(lerp(xB0, xB1, u), 120); fctx.stroke(); }
      }
      fctx.strokeStyle = "rgba(38,26,16,0.34)"; fctx.lineWidth = 1.25;
      fctx.beginPath(); fctx.moveTo(INNER.x, 0.5); fctx.lineTo(INNER.x + INNER.w, 0.5);
      fctx.moveTo(INNER.x, 30.5); fctx.lineTo(INNER.x + INNER.w, 30.5);
      fctx.moveTo(INNER.x, 66.5); fctx.lineTo(INNER.x + INNER.w, 66.5);
      for (let i = -7; i <= 7; i++) { fctx.moveTo(700 + i * 80, 0); fctx.lineTo(700 + i * 112, 120); }
      fctx.stroke();
      [INNER.x, INNER.x + INNER.w - 108].forEach((tx) => {
        fctx.fillStyle = "#adb7c6"; fctx.fillRect(tx, 0, 108, 12);
        fctx.strokeStyle = "rgba(20,30,59,0.45)"; fctx.lineWidth = 1; fctx.strokeRect(tx + 0.5, 0.5, 107, 11);
      });
      const fAO = fctx.createLinearGradient(0, 0, 0, 26);
      fAO.addColorStop(0, "rgba(18,20,32,0.38)"); fAO.addColorStop(1, "rgba(18,20,32,0)");
      fctx.fillStyle = fAO; fctx.fillRect(190, 0, 1020, 26);
    }

    getBenchCache(stopIdx) {
      if (this.benchCaches.has(stopIdx)) return this.benchCaches.get(stopIdx);
      const st = STATIONS[stopIdx];
      const c = document.createElement("canvas");
      c.width = Math.round(W * this.superScale);
      c.height = Math.round(170 * this.superScale);
      const sctx = c.getContext("2d");
      sctx.scale(this.superScale, this.superScale);
      sctx.translate(0, -440);
      const fabric = this.ink.getFabricPattern(sctx);

      const hbox = sctx.createLinearGradient(0, 548, 0, 594);
      hbox.addColorStop(0, "#14203d"); hbox.addColorStop(0.25, "#23345e"); hbox.addColorStop(1, "#182442");
      sctx.fillStyle = hbox; sctx.strokeStyle = "#141e3b"; sctx.lineWidth = 2;
      sctx.beginPath(); sctx.roundRect(198, 548, 1004, 46, 5); sctx.fill(); sctx.stroke();
      for (let gx = 236; gx < 1164; gx += 16) { sctx.fillStyle = "rgba(10,16,32,0.55)"; sctx.fillRect(gx, 566, 8, 16); }

      [178, 1194].forEach((x0) => {
        const ag = sctx.createLinearGradient(x0, 0, x0 + 28, 0);
        ag.addColorStop(0, "#9e6f40"); ag.addColorStop(0.32, "#e4be8b"); ag.addColorStop(0.75, "#c99660"); ag.addColorStop(1, "#8c6034");
        sctx.fillStyle = ag; sctx.strokeStyle = "#141e3b"; sctx.lineWidth = 2.2;
        sctx.beginPath(); sctx.roundRect(x0, 460, 28, 134, 10); sctx.fill(); sctx.stroke();
        sctx.strokeStyle = "rgba(255,244,218,0.45)"; sctx.lineWidth = 1.6;
        sctx.beginPath(); sctx.moveTo(x0 + 6, 468); sctx.lineTo(x0 + 6, 582); sctx.stroke();
      });

      const segW = 988 / 6;
      for (let i = 0; i < 6; i++) {
        const sx = 206 + i * segW;
        const bg2 = sctx.createLinearGradient(0, 444, 0, 506);
        bg2.addColorStop(0, st.seat[0]); bg2.addColorStop(0.14, st.seat[1]); bg2.addColorStop(0.8, st.seat[2]); bg2.addColorStop(1, st.seat[3]);
        sctx.fillStyle = bg2; sctx.strokeStyle = "#141e3b"; sctx.lineWidth = 2.1;
        sctx.beginPath(); sctx.roundRect(sx, 444, segW + 1, 62, 12); sctx.fill();
        sctx.save(); sctx.clip();
        if (fabric) { sctx.fillStyle = fabric; sctx.fillRect(sx, 444, segW + 2, 62); }
        sctx.fillStyle = this.ink.getHalftone(sctx, "rgba(12,24,44,0.16)", 6, 1.15, true);
        sctx.fillRect(sx, 476, segW + 2, 34);
        sctx.strokeStyle = "rgba(255,255,255,0.34)"; sctx.lineWidth = 2.2;
        sctx.beginPath(); sctx.moveTo(sx + 10, 450); sctx.lineTo(sx + segW - 10, 450); sctx.stroke();
        sctx.fillStyle = "rgba(14,32,48,0.42)"; sctx.beginPath(); sctx.arc(sx + segW * 0.5, 474, 3.2, 0, Math.PI * 2); sctx.fill();
        sctx.restore(); sctx.stroke();

        const sg2 = sctx.createLinearGradient(0, 498, 0, 554);
        sg2.addColorStop(0, st.deck[0]); sg2.addColorStop(0.16, st.deck[1]); sg2.addColorStop(0.75, st.deck[2]); sg2.addColorStop(1, st.deck[3]);
        sctx.fillStyle = sg2; sctx.beginPath(); sctx.roundRect(sx - 1, 498, segW + 2, 54, 12); sctx.fill();
        sctx.save(); sctx.clip();
        if (fabric) { sctx.fillStyle = fabric; sctx.fillRect(sx - 1, 498, segW + 2, 54); }
        sctx.fillStyle = this.ink.getHalftone(sctx, "rgba(12,24,44,0.16)", 6, 1.15, true);
        sctx.fillRect(sx - 1, 524, segW + 2, 32);
        sctx.strokeStyle = "rgba(255,255,255,0.36)"; sctx.lineWidth = 2.0;
        sctx.beginPath(); sctx.moveTo(sx + 8, 506); sctx.lineTo(sx + segW - 8, 506); sctx.stroke();
        sctx.restore(); sctx.stroke();
      }
      this.benchCaches.set(stopIdx, c);
      return c;
    }

    // Smooth bidirectional coach transition launcher (left for previous, right for next!)
    jumpToStation(idx, manual = true, explicitDir = null) {
      const clamped = ((idx % STATIONS.length) + STATIONS.length) % STATIONS.length;
      const dir = explicitDir !== null ? (explicitDir < 0 ? -1 : 1) : (clamped < this.activeStop ? -1 : 1);
      if (this.reduceMotion || !this.isPlaying) {
        this.activeStop = clamped; this.targetStop = clamped; this.tripDir = dir;
        this.phase = "seated"; this.dwellTimer = 0; this.stopFlash = 1.0;
        this.leftDoorOpen = 0; this.rightDoorOpen = 0;
        this.actorX = 688; this.actorMode = "seated"; this.packProg = 0;
        this.catX = 296; this.catRunning = false;
        if (!this.isPlaying) this.syncWeather();
        this.showToast(`Stop ${STATIONS[clamped].number}: ${STATIONS[clamped].name}`);
        this.cb.onStationChange?.(clamped, STATIONS[clamped]);
        return;
      }
      if (clamped === this.activeStop && this.phase === "seated") {
        this.dwellTimer = 0;
        this.triggerBrake(0.8 * dir);
        return;
      }
      // If already mid-pan, update destination cleanly without flipping camera mid-air
      if (this.phase === "panning") { this.targetStop = clamped; return; }
      this.targetStop = clamped;
      this.tripDir = dir;
      this.isManualTrip = manual;
      this.phase = "leaving";
      this.phaseTime = 0;
      this.phaseDur = manual ? 1.15 : 1.55;
      this.dwellTimer = 0;
      this.triggerBrake(0.9 * dir);
      const arrow = dir < 0 ? "←" : "→";
      this.showToast(`${arrow} Car ${STATIONS[clamped].number}: ${STATIONS[clamped].name}`, 1.8);
    }

    nextStop() { this.jumpToStation(this.activeStop + 1, true, 1); }
    prevStop() { this.jumpToStation(this.activeStop - 1, true, -1); }

    screenToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: (clientX - rect.left - this.ox) / this.fitScale, y: (clientY - rect.top - this.oy) / this.fitScale };
    }

    showToast(text, dur = 1.6) {
      this.statusToast = { text, timer: dur };
      this.cb.onToast?.();
    }

    updateHoverPosition() {
      const { x, y } = this.screenToLogical(this.hoverPointer.x, this.hoverPointer.y);
      this.hoverLX = x;
      this.hoverLY = y;
    }

    clearHover() {
      this.hoverPointer = null;
    }

    refreshHover() {
      this.hoverZone = this.hoverPointer && this.dragRingIdx < 0 && this.phase !== "panning"
        ? this.hitTest(this.hoverLX, this.hoverLY)
        : null;
      const cursor = this.dragRingIdx >= 0 ? "grabbing"
        : this.hoverZone?.id === "ring" ? "grab"
        : this.hoverZone ? "pointer" : "";
      if (this.canvas.style.cursor !== cursor) this.canvas.style.cursor = cursor;
    }

    setPointer(clientX, clientY, time = performance.now(), canHover = true) {
      this.hoverPointer = canHover ? { x: clientX, y: clientY } : null;
      if (this.hoverPointer) this.updateHoverPosition();
      this.mouseX = Math.max(-1, Math.min(1, (clientX / this.vw) * 2 - 1));
      this.mouseY = Math.max(-1, Math.min(1, (clientY / this.vh) * 2 - 1));
      if (this.dragRingIdx >= 0) {
        if (!this.reduceMotion && time > this.ringSampleTime) {
          const index = this.dragRingIdx;
          const strap = this.straps[index];
          const pt = this.screenToLogical(clientX, clientY);
          const target = this.pointerRingAngle(pt, index) + this.ringGrabOffset;
          const angle = Math.max(-RING_SWING_LIMIT, Math.min(RING_SWING_LIMIT, target));
          const elapsed = (time - this.ringSampleTime) / 1000;
          const velocity = (angle - strap.angle) / Math.max(elapsed, 0.008);
          const blend = 1 - Math.exp(-elapsed / 0.045);
          strap.vel += (Math.max(-4.5, Math.min(4.5, velocity)) - strap.vel) * blend;
          strap.angle = angle;
          this.ringSampleTime = time;
        }
        return;
      }
    }

    pointerRingAngle(pt, index) {
      return -Math.atan2(pt.x - STRAP_SPECS[index].x, Math.max(18, pt.y - RING_PIVOT_Y - this.bounceY));
    }

    findRing(x, y, radius) {
      let nearest = -1;
      let distance = radius;
      STRAP_SPECS.forEach((spec, i) => {
        const angle = this.reduceMotion ? 0 : this.straps[i].angle;
        const length = spec.len * 0.56 + 20;
        const centerX = spec.x - Math.sin(angle) * length;
        const centerY = RING_PIVOT_Y + this.bounceY + Math.cos(angle) * length;
        const gap = Math.hypot(x - centerX, y - centerY);
        if (gap <= distance) {
          nearest = i;
          distance = gap;
        }
      });
      return nearest;
    }

    releaseDrag(time, { cancelled = false, tapped = false } = {}) {
      const index = this.dragRingIdx;
      if (index < 0) return;
      this.dragRingIdx = -1;
      this.hoverZone = null;

      const strap = this.straps[index];
      const decay = Math.exp(-Math.max(0, time - this.ringSampleTime) / 75);
      strap.vel *= cancelled || this.reduceMotion ? 0 : decay;
      if (tapped && !cancelled) this.nudgeRing(index);
      else this.ringFeedback = { index, remaining: this.reduceMotion ? 0.18 : RING_SETTLE_TIME };
    }

    nudgeRing(index = 3) {
      if (this.dragRingIdx >= 0 || this.phase === "panning") return false;
      if (!this.reduceMotion) this.straps[index].vel = 1.55;
      this.ringFeedback = { index, remaining: this.reduceMotion ? 0.18 : RING_SETTLE_TIME };
      return true;
    }

    tryStartDrag(clientX, clientY, time, pointerType) {
      if (this.phase === "panning") return false;
      const pt = this.screenToLogical(clientX, clientY);
      const radius = pointerType === "touch" ? Math.min(55, Math.max(24, 22 / this.fitScale)) : 24;
      const index = this.findRing(pt.x, pt.y, radius);
      if (index < 0) return false;

      const strap = this.straps[index];
      this.dragRingIdx = index;
      this.ringFeedback = null;
      this.hoverZone = null;
      this.ringGrabOffset = strap.angle - this.pointerRingAngle(pt, index);
      this.ringSampleTime = time;
      strap.vel = 0;
      return true;
    }

    resolveRingHits() {
      for (let i = 0; i < STRAP_SPECS.length - 1; i++) {
        const left = this.straps[i], right = this.straps[i + 1];
        const leftSpec = STRAP_SPECS[i], rightSpec = STRAP_SPECS[i + 1];
        if (rightSpec.x - leftSpec.x > 100) continue;

        const leftLength = leftSpec.len * 0.56 + 20;
        const rightLength = rightSpec.len * 0.56 + 20;
        const gapX = rightSpec.x - rightLength * Math.sin(right.angle) -
          (leftSpec.x - leftLength * Math.sin(left.angle));
        const gapY = rightLength * Math.cos(right.angle) - leftLength * Math.cos(left.angle);
        const distance = Math.hypot(gapX, gapY);
        if (distance >= 29 || distance < 0.001) continue;

        const nx = gapX / distance, ny = gapY / distance;
        const leftJacobian = Math.cos(left.angle) * nx + Math.sin(left.angle) * ny;
        const rightJacobian = -Math.cos(right.angle) * nx - Math.sin(right.angle) * ny;
        const leftFree = Number(this.dragRingIdx !== i);
        const rightFree = Number(this.dragRingIdx !== i + 1);
        const mass = leftFree * leftJacobian ** 2 + rightFree * rightJacobian ** 2;
        if (mass < 0.01) continue;

        const speed = leftJacobian * leftLength * left.vel + rightJacobian * rightLength * right.vel;
        const impulse = Math.max(0, -speed * 1.25) / mass;
        const correction = (29 - distance) * 0.8 / mass;
        left.vel += leftFree * leftJacobian * impulse / leftLength;
        right.vel += rightFree * rightJacobian * impulse / rightLength;
        left.angle += leftFree * leftJacobian * correction / leftLength;
        right.angle += rightFree * rightJacobian * correction / rightLength;
        left.angle = Math.max(-RING_SWING_LIMIT, Math.min(RING_SWING_LIMIT, left.angle));
        right.angle = Math.max(-RING_SWING_LIMIT, Math.min(RING_SWING_LIMIT, right.angle));
        if (speed < -25) this.cb.onRingHit?.();
      }
    }

    stepRings(dt, ambient = false) {
      if (this.ringFeedback) {
        this.ringFeedback.remaining -= dt;
        if (this.ringFeedback.remaining <= 0) this.ringFeedback = null;
      }
      if (this.reduceMotion) return;

      this.straps.forEach((strap, i) => {
        if (i === this.dragRingIdx) return;
        const trackSway = ambient ? Math.sin(this.t * 1.7 + STRAP_SPECS[i].phase) * 0.2 * this.speedFactor : 0;
        const length = STRAP_SPECS[i].len * 0.56 + 20;
        const steps = Math.max(1, Math.ceil(dt * 120));
        const step = dt / steps;
        for (let frame = 0; frame < steps; frame++) {
          const gravity = RING_GRAVITY / length;
          const acceleration = -gravity * Math.sin(strap.angle) - RING_DAMPING * strap.vel + trackSway;
          const midAngle = strap.angle + strap.vel * step / 2;
          const midVelocity = strap.vel + acceleration * step / 2;
          const midAcceleration = -gravity * Math.sin(midAngle) - RING_DAMPING * midVelocity + trackSway;
          const angle = strap.angle + midVelocity * step;
          strap.vel += midAcceleration * step;
          strap.angle = Math.max(-RING_SWING_LIMIT, Math.min(RING_SWING_LIMIT, angle));
          if (angle !== strap.angle && Math.sign(strap.vel) === Math.sign(angle)) strap.vel *= -0.22;
        }
      });
      this.resolveRingHits();
    }

    getTopControls() {
      const { width, height } = TOP_CONTROLS;
      const narrow = this.vw <= 560 && this.oy >= 90;
      const scale = narrow ? Math.min(340, this.vw - 32) / (width * this.fitScale) : 0.8;
      return {
        ...TOP_CONTROLS,
        scale,
        x: (W - width * scale) / 2,
        y: narrow ? -height * scale - 20 / this.fitScale : Math.max(-11, (12 - this.oy) / this.fitScale),
      };
    }

    hitTest(lx, ly) {
      for (let i = 0; i < ROUTE_DOTS.length; i++) {
        const { x, y } = ROUTE_DOTS[i];
        if (Math.abs(lx - x) <= 60 && ly >= y - 10 && ly <= y + 22) {
          const station = STATIONS[i];
          return { id: `dot_${i}`, stopIdx: i, label: station.tooltip };
        }
      }
      const ringIndex = this.findRing(lx, ly, 24);
      if (ringIndex >= 0) return { id: "ring", ringIndex, label: "Drag or tap the ring" };
      const top = this.getTopControls();
      const topX = (lx - top.x) / top.scale, topY = (ly - top.y) / top.scale;
      if (topX >= 0 && topX <= top.width && topY >= 0 && topY <= top.height) {
        return topX < top.playWidth
          ? { id: "play_badge", label: this.isPlaying ? "Pause (Space)" : "Play (Space)" }
          : { id: "plaque", label: "Open car directory" };
      }
      if (lx >= 274 && lx <= 1018 && ly >= 44 && ly <= 75) return { id: "station_banner", label: "Open station details" };
      if (lx >= 1020 && lx <= 1126 && ly >= 44 && ly <= 75) return { id: "weather", label: `Weather: ${this.getWeatherLabel()}` };
      if (lx >= 1310 && lx <= 1384 && ly >= 18 && ly <= 78) return { id: "boil", label: this.ink.boilEnabled ? "Crisp sharp mode" : "Ink Boil mode" };
      if (Math.hypot(lx - NEXT_CAR_CONTROL.x, ly - NEXT_CAR_CONTROL.y - this.floorExtension) <= 32) return { id: "next_stop", label: "Run to next car (N)" };
      if (Math.hypot(lx - FULLSCREEN_CONTROL.x, ly - FULLSCREEN_CONTROL.y - this.floorExtension) <= 22) return { id: "fullscreen", label: document.fullscreenElement ? "Exit fullscreen (F)" : "Fullscreen (F)" };
      if (Math.hypot(lx - 196, ly - 84) <= 28 || Math.hypot(lx - 1204, ly - 84) <= 28) return { id: "lights", label: `Lights: ${this.lightsMode}` };
      const station = STATIONS[this.activeStop];
      const primaryLabel = `Open ${station.primaryLabel ?? station.name} ↗`;
      if (lx >= 1264 && lx <= 1358 && ly >= 394 && ly <= 426) return { id: "enter_site", label: primaryLabel };
      if (lx >= 490 && lx <= 910 && ly >= 148 && ly <= 182) {
        return station.secondary
          ? { id: "secondary_site", label: `${station.secondary.label} ↗` }
          : { id: "section_site", label: primaryLabel };
      }
      if (lx >= 942 && lx <= 1024 && ly >= 446 && ly <= 526) return { id: "section_site", label: primaryLabel };
      if (this.sunPos.visible && Math.hypot(lx - this.sunPos.x, ly - this.sunPos.y - this.bounceY) <= 34) return { id: "tod", label: `Time: ${this.todMode}` };
      if (this.moonPos.visible && Math.hypot(lx - this.moonPos.x, ly - this.moonPos.y - this.bounceY) <= 34) return { id: "tod", label: `Time: ${this.todMode}` };
      if (lx >= 188 && lx <= 332 && ly >= 142 && ly <= 184) return { id: "luggage_left", label: "Hardware lab box" };
      if (lx >= 1068 && lx <= 1212 && ly >= 142 && ly <= 184) return { id: "guitar", label: "Strum guitar ♪" };
      if (Math.hypot(lx - 454, ly - 194) <= 26) return { id: "crane", label: "Spin paper crane" };
      if (lx >= 44 && lx <= 134 && ly >= 446 && ly <= 480) return { id: "git", label: "Push commit wave" };
      if (lx >= 44 && lx <= 134 && ly >= 486 && ly <= 550) return { id: "terminal", label: "Run terminal cmd" };
      if (lx >= 44 && lx <= 134 && ly >= 554 && ly <= 576) return { id: "chai", label: "Extra chai steam!" };
      if (lx >= 1264 && lx <= 1354 && ly >= 452 && ly <= 474) return { id: "tod", label: `Clock · Time: ${this.todMode}` };
      if (lx >= 1264 && lx <= 1354 && ly >= 475 && ly <= 496) return { id: "speed", label: `Speed: ${this.speedMult}×` };
      if (lx >= 1264 && lx <= 1354 && ly >= 502 && ly <= 544) return { id: "sound", label: this.soundActive ? "Mute audio (M)" : "Play train audio (M)" };
      if (lx >= 1264 && lx <= 1354 && ly >= 552 && ly <= 576) return { id: "awards_site", label: "Open Achievements ↗" };
      if (lx >= 1216 && lx <= 1254 && ly >= 286 && ly <= 338) return { id: "camera", label: "Snap PNG photo!" };
      if (lx >= 146 && lx <= 184 && ly >= 284 && ly <= 336) return { id: "station_banner", label: "Project notes" };
      if (this.actorMode === "seated" && lx >= 624 && lx <= 752 && ly >= 384 && ly <= 596) return { id: "mayank", label: "Say hi to Mayank!" };
      if (!this.catRunning && lx >= 242 && lx <= 354 && ly >= 456 && ly <= 532) return { id: "cat", label: "Pet sleeping cat" };
      if (lx >= 502 && lx <= 534 && ly >= 474 && ly <= 504) return { id: "phone", label: "Check notification" };
      if (lx >= 420 && lx <= 500 && ly >= 452 && ly <= 518) return { id: "chai", label: "Warm chai steam" };
      if (this.packProg < 0.25 && lx >= 848 && lx <= 918 && ly >= 412 && ly <= 468) return { id: "bot", label: "Boop SYS bot" };
      if (lx >= 1054 && lx <= 1114 && ly >= 438 && ly <= 474) return { id: "duck", label: "Debug with duck" };
      if (lx >= 1042 && lx <= 1126 && ly >= 475 && ly <= 520) return { id: "books", label: "CS textbook stack" };
      if (lx >= 1142 && lx <= 1204 && ly >= 508 && ly <= 598) return { id: "plant", label: "Rustle plant" };
      return null;
    }

    handleClick(clientX, clientY) {
      const pt = this.screenToLogical(clientX, clientY);
      const zone = this.hitTest(pt.x, pt.y);
      if (!zone) return null;
      if (zone.id.startsWith("dot_")) { this.jumpToStation(zone.stopIdx, true); return zone.id; }
      const feedback = REDUCED_MOTION_FEEDBACK[zone.id];
      if (this.reduceMotion && feedback) {
        if (zone.id === "cat") this.cb.onPurr?.();
        if (zone.id === "duck") this.cb.onQuack?.();
        if (zone.id === "guitar") this.cb.onGuitar?.();
        if (zone.id === "bot") this.cb.onBotBeep?.();
        this.showToast(feedback);
        return zone.id;
      }
      switch (zone.id) {
        case "enter_site": case "section_site":
          this.showToast(`Opening ${STATIONS[this.activeStop].name} ↗`, 1.4);
          this.cb.onOpenSite?.(STATIONS[this.activeStop]);
          break;
        case "secondary_site": {
          const station = STATIONS[this.activeStop];
          this.cb.onOpenSite?.(station, station.secondary.path);
          break;
        }
        case "awards_site":
          this.showToast("Opening Achievements ↗", 1.4);
          this.cb.onOpenSite?.(STATIONS[this.activeStop], EXPRESS_PORTFOLIO_CONFIG.stationPaths["07"]);
          break;
        case "play_badge": this.cb.onTogglePlay?.(); break;
        case "station_banner": case "plaque": this.cb.onOpenDialog?.(this.activeStop); break;
        case "weather": this.cycleWeather(); break;
        case "tod": this.cycleTimeOfDay(); break;
        case "speed": { const s = [0.5, 1, 2]; this.speedMult = s[(s.indexOf(this.speedMult) + 1) % 3]; this.showToast(`Speed: ${this.speedMult}×`); this.cb.onSwitch?.(); break; }
        case "lights": { const m = ["auto", "on", "off"]; this.lightsMode = m[(m.indexOf(this.lightsMode) + 1) % 3]; this.showToast(`Cabin lights: ${this.lightsMode.toUpperCase()}`); this.cb.onSwitch?.(); break; }
        case "sound": this.cb.onToggleSound?.(); break;
        case "boil": this.ink.boilEnabled = !this.ink.boilEnabled; this.rebuildCaches(); this.showToast(this.ink.boilEnabled ? "Ink Boil ON" : "Crisp Sharp Mode"); this.cb.onSwitch?.(); break;
        case "camera": this.shutterFlash = this.reduceMotion ? 0 : 1; this.showToast("Snapshot saved!"); this.cb.onSnapshot?.(); break;
        case "fullscreen": this.cb.onFullscreen?.(); break;
        case "next_stop": this.nextStop(); break;
        case "mayank": this.triggerWave(); break;
        case "bot": this.triggerBotHappy(); break;
        case "cat": this.triggerCatPurr(); break;
        case "chai": this.puffSteam(); this.showToast("Fresh masala chai!"); break;
        case "phone": this.phoneToastTimer = 2.0; this.phoneToastIdx = (this.phoneToastIdx + 1) % PHONE_TOASTS.length; this.cb.onBotBeep?.(); break;
        case "duck": this.duckQuackTimer = 1.35; this.cb.onQuack?.(); break;
        case "books": this.booksBounceTimer = 0.6; this.spawnSparks(1084, 466, ["OS", "DSA", "RTL"], "#f2a93b", 3); this.cb.onSwitch?.(); break;
        case "plant": this.plantRustleTimer = 1.0; this.spawnSparks(1172, 502, ["🍃", "✦"], "#52a874", 3); break;
        case "crane": this.craneSpinTimer = 1.6; this.spawnSparks(454, 192, ["✦", "✧"], "#fff6dc", 3); this.cb.onSwitch?.(); break;
        case "luggage_left": this.luggageBumpTimer = 0.6; this.showToast("Hardware lab ready!"); this.cb.onSwitch?.(); break;
        case "guitar": this.guitarStrumTimer = 1.2; this.spawnSparks(1140, 148, ["♪", "♫"], "#f2a93b", 4); this.cb.onGuitar?.(); break;
        case "git": this.gitWaveTimer = 1.6; this.showToast("+7 commits pushed!"); this.cb.onTerminal?.(); break;
        case "terminal": this.terminalIdx = (this.terminalIdx + 1) % (TERMINAL_SCRIPTS.length + 1); this.cb.onTerminal?.(); break;
      }
      return zone.id;
    }

    handleDoubleClick(clientX, clientY) {
      const pt = this.screenToLogical(clientX, clientY);
      if (pt.x >= WIN.x && pt.x <= WIN.x + WIN.w && pt.y >= WIN.y && pt.y <= WIN.y + WIN.h) {
        if (!this.reduceMotion) this.launchShootingStar();
        this.showToast("Make a wish! ✦", 1.3);
        this.cb.onWave?.();
      }
    }

    launchShootingStar() { this.shootingStar = { active: true, x: WIN.x + 220 + Math.random() * 620, y: WIN.y + 18 + Math.random() * 48, vx: -290, vy: 82, life: 1.05, timer: 6 }; }
    spawnSparks(x, y, labels, color, count) {
      const excess = this.sparks.length + count - 48;
      if (excess > 0) this.sparks.splice(0, excess);
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.85 + (i / Math.max(1, count - 1)) * Math.PI * 0.7;
        this.sparks.push({ x: x + (Math.random() - 0.5) * 28, y, vx: Math.cos(a) * (46 + Math.random() * 34), vy: Math.sin(a) * (54 + Math.random() * 26) - 18, life: 0.95 + Math.random() * 0.25, maxLife: 1.2, label: labels[i % labels.length], color });
      }
    }

    getCyclePhase() {
      if (this.todMode === "day") return 0.25;
      if (this.todMode === "golden") return 0.52;
      if (this.todMode === "night") return 0.76;
      // Smooth 24h cycle tied to station journey + continuous drift
      return ((this.activeStop * 0.125 + (this.dwellTimer / DWELL_SECONDS) * 0.125 + 0.14) % 1);
    }
    getTargetWeather() { return this.weatherMode !== "auto" ? this.weatherMode : (STATIONS[this.activeStop].weather || "clear"); }

    getWeatherLabel() {
      return this.weatherMode === "auto" ? `auto (${this.getTargetWeather()})` : this.weatherMode;
    }

    syncWeather() {
      const weather = this.getTargetWeather();
      this.rainAmt = weather === "rain" ? 1 : 0;
      this.snowAmt = weather === "snow" ? 1 : 0;
      this.cb.onRainLevel?.(this.rainAmt);
    }

    cycleWeather() {
      const modes = ["auto", "clear", "rain", "snow"];
      this.weatherMode = modes[(modes.indexOf(this.weatherMode) + 1) % modes.length];
      if (!this.isPlaying) this.syncWeather();
      this.showToast(`Weather: ${this.getWeatherLabel().toUpperCase()}`);
      this.cb.onSwitch?.();
    }

    cycleTimeOfDay() {
      const modes = ["auto", "day", "golden", "night"];
      this.todMode = modes[(modes.indexOf(this.todMode) + 1) % modes.length];
      this.showToast(`Time: ${this.todMode === "auto" ? "24H AUTO" : this.todMode.toUpperCase()}`);
      this.cb.onSwitch?.();
    }

    stepToast(dt) {
      this.statusToast.timer = Math.max(0, this.statusToast.timer - dt);
    }

    getClockText() {
      const m = Math.floor(((this.getCyclePhase() * 24 + 6) % 24) * 60);
      return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String((Math.floor(m / 5) * 5) % 60).padStart(2, "0")}`;
    }
    getSpeedKmh() { return Math.round(Math.max(0, Math.min(260, 128 * this.speedMult * this.speedFactor))); }
    triggerBrake(impulse = 1) {
      this.brakeTimer = 0.95;
      for (let i = 0; i < this.straps.length; i++) this.straps[i].vel += (2.1 + i * 0.12) * impulse;
    }
    triggerWave() { this.waveTimer = 1.5; this.waveMax = 1.5; this.spawnSparks(688, 378, ["</>", "{ }", "★", "✦"], "#f2a93b", 7); this.cb.onWave?.(); }
    triggerBotHappy() { this.botHappyTimer = 1.6; this.botLabelIdx = (this.botLabelIdx + 1) % BOT_LABELS.length; this.spawnSparks(882, 410, ["♥", "✦", "01"], "#5bc0eb", 5); this.cb.onBotBeep?.(); }
    triggerCatPurr() { this.catPurrTimer = 1.6; this.spawnSparks(296, 452, ["♪", "♥"], "#eb644f", 4); this.cb.onPurr?.(); }
    puffSteam() {
      for (let i = 0; i < 6; i++) this.steam.push({ age: i * 0.04, drift: (Math.random() - 0.5) * 22, size: 9 + Math.random() * 7, extra: true });
      if (this.steam.length > 26) this.steam.splice(0, this.steam.length - 26);
    }

    hasActiveReactions() {
      return this.dragRingIdx >= 0 || this.ringFeedback || this.statusToast.timer > 0 || this.shutterFlash > 0 ||
        this.shootingStar.active || this.sparks.length > 0 || this.steam.some((puff) => puff.extra) ||
        REACTION_TIMERS.some((timer) => this[timer] > 0);
    }

    stepReactions(dt, ambient = false) {
      for (const timer of REACTION_TIMERS) this[timer] = Math.max(0, this[timer] - dt);
      this.shutterFlash = Math.max(0, this.shutterFlash - dt * 3);
      this.stepToast(dt);

      for (let i = this.steam.length - 1; i >= 0; i--) {
        const st = this.steam[i];
        if (!ambient && !st.extra) continue;
        st.age += dt * 0.4 * (0.7 + 0.3 * this.speedMult);
        if (st.age >= 1) { if (st.extra) this.steam.splice(i, 1); else { st.age -= 1; st.drift = (Math.random() - 0.5) * 14; } }
      }
      if (ambient) this.zzz.forEach((z) => { z.age = (z.age + dt * 0.34) % 1; });
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i]; sp.life -= dt;
        if (sp.life <= 0) { this.sparks.splice(i, 1); continue; }
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 40 * dt;
      }
      if (this.shootingStar.active) {
        this.shootingStar.x += this.shootingStar.vx * dt; this.shootingStar.y += this.shootingStar.vy * dt; this.shootingStar.life -= dt;
        if (this.shootingStar.life <= 0) this.shootingStar.active = false;
      } else if (ambient && !this.reduceMotion && sampleSky(this.getCyclePhase()).night > 0.55) {
        this.shootingStar.timer -= dt;
        if (this.shootingStar.timer <= 0) { this.launchShootingStar(); this.shootingStar.timer = 5.5 + Math.random() * 5; }
      }
    }

    step(dt) {
      const cdt = Math.min(dt, 0.05);
      this.t += cdt * this.speedMult;
      this.smoothMX += (this.mouseX - this.smoothMX) * Math.min(1, cdt * 5.5);
      this.smoothMY += (this.mouseY - this.smoothMY) * Math.min(1, cdt * 5.5);

      // Update Coach-to-Coach & Character State Machine!
      this.updateChoreography(cdt);

      if (this.brakeTimer > 0) {
        this.brakeTimer = Math.max(0, this.brakeTimer - cdt);
        this.speedFactor += ((this.brakeTimer > 0.3 ? 0.32 : 1.0) - this.speedFactor) * Math.min(1, cdt * 6.5);
      } else this.speedFactor += (1 - this.speedFactor) * Math.min(1, cdt * 3.0);

      const wt = this.getTargetWeather();
      this.rainAmt += ((wt === "rain" ? 1 : 0) - this.rainAmt) * Math.min(1, cdt * 1.8);
      this.snowAmt += ((wt === "snow" ? 1 : 0) - this.snowAmt) * Math.min(1, cdt * 1.8);
      this.cb.onRainLevel?.(this.rainAmt);

      this.scrollDist += 96 * this.speedMult * this.speedFactor * cdt;
      this.stopFlash = Math.max(0, this.stopFlash - cdt * 1.4);

      const clackIdx = Math.floor(this.t / 3.2), cp = (this.t % 3.2) / 3.2;
      if (clackIdx !== this.lastClackIdx && this.speedFactor > 0.5) {
        this.lastClackIdx = clackIdx; this.cb.onBounce?.();
        for (let i = 0; i < this.straps.length; i++) if (!this.reduceMotion && i !== this.dragRingIdx) this.straps[i].vel += Math.sin(this.t * 1.5 + i * 0.8) * 0.24;
      }
      this.bounceY = (Math.sin(this.t * 2.1) * 0.6 - (Math.exp(-Math.pow((cp - 0.04) * 24, 2)) * 1.3 + Math.exp(-Math.pow((cp - 0.11) * 24, 2)) * 0.85)) * this.speedFactor;

      this.stepRings(cdt, true);

      this.farTrain.x -= 130 * this.speedMult * cdt;
      if (this.farTrain.x < -540) this.farTrain.x = WIN.w + 460 + Math.random() * 480;
      if (this.rainAmt > 0.02) {
        this.rain.forEach((r) => { r.x -= 140 * cdt; r.y += r.spd * cdt; if (r.y > WIN.h + 20 || r.x < -20) { r.y = -15; r.x = Math.random() * (WIN.w + 180); } });
        this.glassDrops.forEach((d) => { d.y += d.spd * cdt; d.x -= 8 * cdt; if (d.y > WIN.h + 8) { d.y = -6; d.x = 20 + Math.random() * (WIN.w - 40); } });
      }
      if (this.snowAmt > 0.02) {
        this.snow.forEach((s) => { s.y += s.spd * cdt; s.x += (Math.sin(this.t + s.drift) * 18 - 42 * this.speedFactor) * cdt; if (s.y > WIN.h + 6) { s.y = -6; s.x = Math.random() * WIN.w; } if (s.x < -8) s.x = WIN.w + 6; });
      }

      this.blinkTimer -= cdt;
      if (this.blinkTimer <= 0) { this.blinkTimer = 2.7 + Math.random() * 2.5; this.blinkAmount = 1; } else this.blinkAmount = Math.max(0, this.blinkAmount - cdt * 7.5);
      this.botBlinkTimer -= cdt;
      if (this.botBlinkTimer <= 0) { this.botBlinkTimer = 2.2 + Math.random() * 2.8; this.botBlink = 1; } else this.botBlink = Math.max(0, this.botBlink - cdt * 6.5);
      this.phonePingTimer -= cdt; if (this.phonePingTimer < -1.0) this.phonePingTimer = 6 + Math.random() * 4;

      this.stepReactions(cdt, true);
      this.ink.setBoil(Math.floor(this.t * 4.5), this.ink.boilEnabled);
    }

    updateChoreography(cdt) {
      if (this.phase === "seated") {
        this.leftDoorOpen += (0 - this.leftDoorOpen) * Math.min(1, cdt * 6);
        this.rightDoorOpen += (0 - this.rightDoorOpen) * Math.min(1, cdt * 6);
        this.actorX = 688; this.actorMode = "seated"; this.packProg = 0;
        this.catX = 296; this.catRunning = false;
        // Advance 20-second station cycle only when not dragging a ring or reading the dialog
        if (!this.pauseDwell && this.dragRingIdx < 0) {
          this.dwellTimer += cdt * this.speedMult;
          if (this.dwellTimer >= DWELL_SECONDS) {
            this.jumpToStation(this.activeStop + 1, false, 1);
          }
        }
        return;
      }

      this.phaseTime += cdt * (this.isManualTrip ? 1.15 : 1.0);
      const u = clamp01(this.phaseTime / Math.max(0.01, this.phaseDur));
      const dir = this.phase === "opening" ? 1 : this.tripDir;

      if (this.phase === "opening" || this.phase === "entering") {
        // Forward (dir=1): enter from left door & run left->right
        // Backward (dir=-1): enter from right door & run right->left
        const enterX = dir > 0 ? 92 : 1312;
        const catStart = dir > 0 ? 52 : 1348;
        if (u < 0.52) {
          const p = easeOut(u / 0.52);
          this.leftDoorOpen = dir > 0 ? 1 : 0;
          this.rightDoorOpen = dir < 0 ? 1 : 0;
          this.actorMode = "run_in";
          this.actorX = lerp(enterX, 688, p);
          this.actorStride += cdt * 15;
          this.packProg = 1;
          this.catRunning = true;
          this.catX = lerp(catStart, dir > 0 ? 296 : 420, easeOut(u / 0.52));
          this.catFlip = dir;
        } else if (u < 0.72) {
          const closeAmt = 1 - easeInOut((u - 0.52) / 0.2);
          this.leftDoorOpen = dir > 0 ? closeAmt : 0;
          this.rightDoorOpen = dir < 0 ? closeAmt : 0;
          this.actorMode = "unpacking";
          this.actorX = 688;
          this.packProg = closeAmt;
          if (dir < 0 && u < 0.64) {
            this.catRunning = true;
            this.catFlip = -1;
            this.catX = lerp(420, 296, easeOut((u - 0.52) / 0.12));
          } else {
            this.catRunning = false;
            this.catX = 296;
          }
        } else {
          this.leftDoorOpen = 0;
          this.rightDoorOpen = 0;
          this.actorMode = "seated";
          this.actorX = 688;
          this.packProg = 0;
          this.catRunning = false;
          this.catX = 296;
        }

        if (u >= 1) {
          const wasOpening = this.phase === "opening";
          this.phase = "seated";
          this.dwellTimer = 0;
          this.stopFlash = 0.85;
          this.waveTimer = wasOpening ? 1.25 : 0;
          this.waveMax = 1.25;
          this.cb.onStationChange?.(this.activeStop, STATIONS[this.activeStop]);
        }
        return;
      }

      if (this.phase === "leaving") {
        // 0.00-0.30: Pack laptop into backpack (+ SYS hops on), peek target door open
        // 0.30-0.42: Target door slides fully open, start running toward dir
        // 0.42-1.00: Run across coach into target doorway!
        if (u < 0.30) {
          const pk = easeInOut(u / 0.30);
          this.actorMode = "packing";
          this.actorX = 688;
          this.packProg = pk;
          this.leftDoorOpen = dir < 0 ? pk * 0.3 : 0;
          this.rightDoorOpen = dir > 0 ? pk * 0.3 : 0;
          this.catRunning = false;
          this.catX = 296;
        } else if (u < 0.42) {
          const sp = (u - 0.30) / 0.12;
          this.actorMode = "run_out";
          this.actorX = lerp(688, dir > 0 ? 760 : 616, sp);
          this.actorStride += cdt * 14;
          this.packProg = 1;
          this.leftDoorOpen = dir < 0 ? lerp(0.3, 1, sp) : 0;
          this.rightDoorOpen = dir > 0 ? lerp(0.3, 1, sp) : 0;
          this.catRunning = true;
          this.catX = lerp(296, dir > 0 ? 360 : 224, sp);
          this.catFlip = dir;
        } else {
          const rp = easeInOut((u - 0.42) / 0.58);
          this.actorMode = "run_out";
          this.actorX = lerp(dir > 0 ? 760 : 616, dir > 0 ? 1340 : 48, rp);
          this.actorStride += cdt * 16;
          this.packProg = 1;
          this.leftDoorOpen = dir < 0 ? 1 : 0;
          this.rightDoorOpen = dir > 0 ? 1 : 0;
          this.catRunning = true;
          this.catX = lerp(dir > 0 ? 360 : 224, dir > 0 ? 1290 : 54, rp);
          this.catFlip = dir;
        }

        if (u >= 1) {
          this.phase = "panning";
          this.phaseTime = 0;
          this.phaseDur = this.isManualTrip ? 0.85 : 1.05;
          this.actorMode = "hidden";
          this.triggerBrake(1.2 * dir);
          this.cb.onStationChange?.(this.targetStop, STATIONS[this.targetStop]);
        }
        return;
      }

      if (this.phase === "panning") {
        // Horizontal camera pan across inter-car gangway connector!
        if (u >= 1) {
          this.activeStop = this.targetStop;
          this.phase = "entering";
          this.phaseTime = 0;
          this.phaseDur = this.isManualTrip ? 1.55 : 1.95;
          this.leftDoorOpen = this.tripDir > 0 ? 1 : 0;
          this.rightDoorOpen = this.tripDir < 0 ? 1 : 0;
          this.actorMode = "run_in";
          this.actorX = this.tripDir > 0 ? 92 : 1312;
          this.packProg = 1;
          this.catX = this.tripDir > 0 ? 52 : 1348;
          this.catRunning = true;
          this.catFlip = this.tripDir;
          this.stopFlash = 0.9;
        }
      }
    }

    updateCelestialPositions(phase) {
      const { x, y, w } = WIN;
      const sun = phase / 0.62;
      const moon = (phase - 0.58) / 0.42;
      this.sunPos = {
        x: x + 90 + sun * (w - 180) - this.smoothMX * 10,
        y: y + 158 - Math.sin(clamp01(sun) * Math.PI) * 120,
        visible: sun >= -0.05 && sun <= 1.05,
      };
      this.moonPos = {
        x: x + 120 + moon * (w - 240) - this.smoothMX * 8,
        y: y + 132 - Math.sin(moon * Math.PI) * 90,
        visible: moon >= 0 && moon <= 1,
      };
    }

    render() {
      const ctx = this.ctx;
      const phase = this.getCyclePhase();
      this.updateCelestialPositions(phase);
      this.refreshHover();
      const sky = sampleSky(phase);
      const lightsOn = this.lightsMode === "on" ? true : this.lightsMode === "off" ? false : (sky.warm > 0.25 || sky.night > 0.2);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Full-bleed brushed anodized cobalt steel outer bezel
      ctx.drawImage(this.bezelCache, 0, 0, this.canvas.width, this.canvas.height);

      ctx.scale(this.dpr, this.dpr);
      ctx.translate(this.ox, this.oy);
      ctx.scale(this.fitScale, this.fitScale);

      // Inner cabin clip (gangway pan glides cleanly inside this exact bezel!)
      ctx.save();
      this.roundRect(ctx, INNER.x, INNER.y, INNER.w, INNER.h + this.floorExtension, INNER.r);
      ctx.clip();

      if (this.phase === "panning") {
        const u = easeInOut(clamp01(this.phaseTime / Math.max(0.01, this.phaseDur)));
        if (this.tripDir >= 0) {
          const shiftX = -u * (INNER.w + GANGWAY_W);
          // Outgoing coach A on the left (right door open)
          ctx.save(); ctx.translate(shiftX, this.bounceY);
          this.renderCoachInterior(ctx, this.activeStop, sky, lightsOn, 0, 1, false);
          ctx.restore();
          // Incoming coach B on the right (left door open)
          ctx.save(); ctx.translate(shiftX + INNER.w + GANGWAY_W, this.bounceY);
          this.renderCoachInterior(ctx, this.targetStop, sky, lightsOn, 1, 0, false);
          ctx.restore();
          this.drawGangway(ctx, INNER.x + INNER.w + shiftX, this.activeStop, this.targetStop, 1);
        } else {
          const shiftX = u * (INNER.w + GANGWAY_W);
          // Incoming coach B on the left (right door open)
          ctx.save(); ctx.translate(shiftX - (INNER.w + GANGWAY_W), this.bounceY);
          this.renderCoachInterior(ctx, this.targetStop, sky, lightsOn, 0, 1, false);
          ctx.restore();
          // Outgoing coach A on the right (left door open)
          ctx.save(); ctx.translate(shiftX, this.bounceY);
          this.renderCoachInterior(ctx, this.activeStop, sky, lightsOn, 1, 0, false);
          ctx.restore();
          this.drawGangway(ctx, shiftX + INNER.x - GANGWAY_W, this.targetStop, this.activeStop, -1);
        }
      } else {
        ctx.save();
        ctx.translate(0, this.bounceY);
        this.renderCoachInterior(ctx, this.activeStop, sky, lightsOn, this.leftDoorOpen, this.rightDoorOpen, true);
        ctx.restore();
      }

      const grain = this.ink.getGrainPattern(ctx);
      if (grain) {
        ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = grain;
        ctx.fillRect(INNER.x - 10, INNER.y - 16, INNER.w + 20, INNER.h + 32 + this.floorExtension); ctx.restore();
      }
      ctx.restore();

      // Razor-sharp inner anodized gasket rim
      this.roundRect(ctx, INNER.x, INNER.y, INNER.w, INNER.h + this.floorExtension, INNER.r);
      ctx.strokeStyle = "#0e1730"; ctx.lineWidth = 3.2; ctx.stroke();

      [[FRAME.x + 12, FRAME.y + 12], [FRAME.x + FRAME.w - 12, FRAME.y + 12], [FRAME.x + 12, FRAME.y + FRAME.h - 12]].forEach(([rx, ry]) => {
        const rg = ctx.createRadialGradient(rx - 1.5, ry - 1.5, 0.8, rx, ry, 5);
        rg.addColorStop(0, "#fff0b8"); rg.addColorStop(0.55, "#d8a448"); rg.addColorStop(1, "#7d5a1e");
        ctx.fillStyle = rg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(20,30,59,0.55)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(rx - 2.4, ry - 1); ctx.lineTo(rx + 2.4, ry + 1); ctx.stroke();
      });

      this.drawTopControls(ctx);
      this.drawCornerBadges(ctx);
      this.drawFullscreenRivet(ctx);
      this.drawHoverAndToasts(ctx);

      ctx.restore();

      if (this.shutterFlash > 0.01) {
        ctx.save(); ctx.scale(this.dpr, this.dpr);
        ctx.fillStyle = `rgba(255,255,255,${(this.shutterFlash * 0.78).toFixed(2)})`;
        ctx.fillRect(0, 0, this.vw, this.vh); ctx.restore();
      }
    }

    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    }

    drawGangway(ctx, gx, leftIdx, rightIdx, dir = 1) {
      ctx.save();
      // Deep roaring accordion vestibule between train cars (overlaps edges by 4px to kill seams)
      ctx.fillStyle = "#111728";
      ctx.fillRect(gx - 4, INNER.y - 10, GANGWAY_W + 8, INNER.h + 20);
      // Accordion rubber pleats
      for (let x = gx + 4; x < gx + GANGWAY_W - 6; x += 26) {
        ctx.fillStyle = (Math.floor((x - gx) / 26) % 2 === 0) ? "#1f2a46" : "#0e1424";
        ctx.fillRect(x, INNER.y - 4, 18, INNER.h + 8);
      }
      // Side steel vestibule bulkheads + ceiling lintel aligned with car brass rails
      ctx.fillStyle = "#2b354d";
      ctx.fillRect(gx - 4, INNER.y - 4, 10, INNER.h + 8);
      ctx.fillRect(gx + GANGWAY_W - 6, INNER.y - 4, 10, INNER.h + 8);
      ctx.fillStyle = "#39445f";
      ctx.fillRect(gx - 4, 138, GANGWAY_W + 8, 10);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(gx - 4, 138.5); ctx.lineTo(gx + GANGWAY_W + 4, 138.5);
      ctx.moveTo(gx - 4, 148.5); ctx.lineTo(gx + GANGWAY_W + 4, 148.5); ctx.stroke();
      // Wind-streaked bright track gap flash down the middle
      const mid = gx + GANGWAY_W * 0.5;
      ctx.strokeStyle = "rgba(255, 232, 164, 0.35)"; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const y = 80 + ((i * 110 + this.t * 420) % 580);
        ctx.beginPath(); ctx.moveTo(mid - 32, y); ctx.lineTo(mid + 32, y); ctx.stroke();
      }
      // Diamond steel coupler floor plate
      ctx.fillStyle = "#485266";
      ctx.fillRect(gx - 4, 586, GANGWAY_W + 8, 114);
      ctx.fillStyle = "#2a3244";
      for (let fx = gx + 6; fx < gx + GANGWAY_W - 8; fx += 18) {
        ctx.fillRect(fx, 594, 8, 3); ctx.fillRect(fx + 6, 616, 8, 3); ctx.fillRect(fx, 638, 8, 3);
      }
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(gx - 4, 586); ctx.lineTo(gx + GANGWAY_W + 4, 586); ctx.stroke();
      // Painted car transition stamp!
      ctx.fillStyle = "rgba(10,16,32,0.82)";
      ctx.beginPath(); ctx.roundRect(mid - 78, 336, 156, 62, 12); ctx.fill();
      ctx.strokeStyle = "#f2a93b"; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#f2a93b"; ctx.font = `700 17px ${this.fonts.mono}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(`CAR ${STATIONS[leftIdx].number} ${dir < 0 ? "←" : "→"} CAR ${STATIONS[rightIdx].number}`, mid, 356);
      ctx.fillStyle = "#e8eefc"; ctx.font = `600 11.5px ${this.fonts.mono}`;
      ctx.fillText(STATIONS[dir < 0 ? leftIdx : rightIdx].name, mid, 381);
      ctx.restore();
    }

    renderCoachInterior(ctx, stopIdx, sky, lightsOn, leftOpen, rightOpen, drawLiveActors) {
      const phase = this.getCyclePhase();
      const st = STATIONS[stopIdx];

      // Static walls & moldings from RAM cache
      ctx.drawImage(this.wallCache, 0, 0, W, H);
      this.drawInteriorAmbientTint(ctx, sky);
      this.drawOverheadBoard(ctx, stopIdx, sky);
      this.drawWallSconcesAndFairyLights(ctx, sky, lightsOn);

      // Panoramic window (for this coach's biome!)
      this.drawPanoramicWindow(ctx, stopIdx, phase, sky, lightsOn);
      this.drawLuggageRack(ctx);
      this.drawCarHeaderBanner(ctx, stopIdx, sky);

      // Floor from RAM cache + dynamic lighting + woven runner rug
      ctx.drawImage(this.floorCache, 0, 586, W, 126 + this.floorExtension);
      this.drawFloorLighting(ctx, sky);

      // Bench from per-coach RAM cache! (Distinct upholstery per box!)
      ctx.drawImage(this.getBenchCache(stopIdx), 0, 440, W, 170);
      this.drawBenchContactAO(ctx, drawLiveActors);
      this.drawBenchFrontTicker(ctx, stopIdx);

      // Fixed cozy props on bench + twin section stat card & centerpiece prop per car!
      this.drawChaiTray(ctx);
      this.drawBooksDuckAndPlant(ctx);
      this.drawLeftStatCard(ctx, stopIdx);
      this.drawCarBenchProp(ctx, stopIdx, sky);

      // Backpack + SYS robot slide smoothly to Mayank as he packs/unpacks (hidden during inter-car pan!)
      if (drawLiveActors && this.packProg < 0.98) {
        const bpX = lerp(882, 706, easeInOut(this.packProg));
        const bpY = lerp(486, 476, easeInOut(this.packProg));
        const bpAlpha = this.packProg < 0.72 ? 1 : (1 - (this.packProg - 0.72) / 0.26);
        this.drawSeatedBackpackAndBot(ctx, sky, bpX, bpY, clamp01(bpAlpha));
      }

      // Sleeping cat (either curled on cushion OR trotting along the aisle behind Mayank!)
      if (drawLiveActors) {
        if (this.catRunning) {
          this.drawTrottingCat(ctx, this.catX, 594, this.catFlip);
        } else {
          this.drawSleepingCat(ctx, this.catX, 502);
        }
      }

      // Mayank! Either seated coding, packing/unpacking, or running between doors!
      if (drawLiveActors) {
        if (this.actorMode === "seated") {
          this.drawMayankSeated(ctx, sky, 1);
        } else if (this.actorMode === "packing" || this.actorMode === "unpacking") {
          this.drawMayankSeated(ctx, sky, 1 - this.packProg);
        } else if (this.actorMode === "run_out" || this.actorMode === "run_in") {
          const facing = this.phase === "opening" ? 1 : this.tripDir;
          this.drawMayankRunning(ctx, this.actorX, 548, this.actorStride, sky, facing);
        }
      }

      // Animated sliding doors (drawn OVER actor edge when crossing doorway!)
      this.drawSlidingDoor(ctx, INNER.x, 146, 108, 444, leftOpen, st, phase, sky, "left");
      this.drawSlidingDoor(ctx, INNER.x + INNER.w - 108, 146, 108, 444, rightOpen, st, phase, sky, "right");

      // Wall displays (drawn right on door panels so they slide cleanly too!)
      this.drawWallDetailsOnDoors(ctx, sky, leftOpen, rightOpen, stopIdx);

      // Foreground brass poles, rings & crane
      this.drawPolesRingsAndCrane(ctx);
      this.drawPillarBadges(ctx, stopIdx);
      this.drawIndoorDust(ctx, sky);
      if (drawLiveActors) this.drawSparks(ctx);

      const vig = ctx.createRadialGradient(700, 355, 340, 700, 355, 760);
      vig.addColorStop(0, "rgba(10,16,34,0)");
      vig.addColorStop(1, `rgba(10,16,34,${(0.14 + sky.night * 0.14).toFixed(2)})`);
      ctx.fillStyle = vig; ctx.fillRect(INNER.x - 10, INNER.y - 16, INNER.w + 20, INNER.h + 32 + this.floorExtension);
    }

    drawSlidingDoor(ctx, dx, dy, dw, dh, openAmt, st, phase, sky, side) {
      // Dark roaring vestibule recess visible when door slides open!
      if (openAmt > 0.02) {
        ctx.save();
        ctx.fillStyle = "#101729";
        ctx.fillRect(dx, dy, dw, dh);
        ctx.strokeStyle = "rgba(255,224,148,0.28)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const ly = dy + 40 + ((i * 100 + this.t * 360) % 380);
          ctx.beginPath(); ctx.moveTo(dx + 16, ly); ctx.lineTo(dx + dw - 16, ly); ctx.stroke();
        }
        ctx.restore();
      }

      // Slide the actual brushed-aluminum door panel horizontally!
      const slide = openAmt * (dw - 14) * (side === "left" ? -1 : 1);
      ctx.save();
      ctx.beginPath(); ctx.rect(dx - 2, dy, dw + 4, dh);
      ctx.clip();
      ctx.translate(slide, 0);

      const dg = ctx.createLinearGradient(dx, 0, dx + dw, 0);
      dg.addColorStop(0, "#b8c4d6"); dg.addColorStop(0.3, "#d5deeb"); dg.addColorStop(0.7, "#c6d1e2"); dg.addColorStop(1, "#aebad0");
      ctx.fillStyle = dg; ctx.fillRect(dx, dy, dw, dh);
      const brushed = this.ink.getBrushedPattern(ctx);
      if (brushed) { ctx.globalAlpha = 0.5; ctx.fillStyle = brushed; ctx.fillRect(dx, dy, dw, dh); ctx.globalAlpha = 1; }
      ctx.fillStyle = this.ink.getHalftone(ctx, "rgba(20,30,59,0.06)", 6.5, 1.1, true);
      ctx.fillRect(dx, 420, dw, 170);

      // Coach-themed accent livery stripe!
      const sg = ctx.createLinearGradient(0, 428, 0, 442);
      sg.addColorStop(0, st.stripe[0]); sg.addColorStop(1, st.stripe[1]);
      ctx.fillStyle = sg; ctx.fillRect(dx, 428, dw, 14);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(dx, 428.5); ctx.lineTo(dx + dw, 428.5); ctx.moveTo(dx, 442.5); ctx.lineTo(dx + dw, 442.5); ctx.stroke();

      // Door window (leaves crisp breathing room above the ENTER SITE ↗ pill)
      const wx = side === "left" ? 48 : 1278, wy = 194, ww = 74, wh = 192;
      ctx.fillStyle = "#192d6e"; ctx.strokeStyle = "#0e1730"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(wx - 5.5, wy - 5.5, ww + 11, wh + 11, 16); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 11); ctx.clip();
      this.drawSkyAndCelestial(ctx, wx, wy, ww, wh, sky, false);
      ctx.fillStyle = rgbStr(sky.hill);
      ctx.beginPath(); ctx.moveTo(wx - 6, wy + wh + 6);
      const hs = this.scrollDist * 0.72 + (side === "left" ? 0 : 140);
      for (let sx = -6; sx <= ww + 10; sx += 8) ctx.lineTo(wx + sx, wy + 140 + Math.sin((sx + hs) * 0.025) * 16);
      ctx.lineTo(wx + ww + 10, wy + wh + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath(); ctx.moveTo(wx + 12, wy); ctx.lineTo(wx + 32, wy); ctx.lineTo(wx + 6, wy + wh); ctx.lineTo(wx - 14, wy + wh); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "#0e1730"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 11); ctx.stroke();

      // Rubber weatherstrip vertical seal
      const seam = side === "left" ? dx + dw : dx;
      ctx.fillStyle = "#1c2438"; ctx.fillRect(seam - 2, dy, 4, dh);
      ctx.restore();
    }

    drawWallDetailsOnDoors(ctx, sky, leftOpen, rightOpen, stopIdx) {
      const dw = 108, dy = 146, dh = 444;
      // Left door displays slide physically WITH the brushed aluminum panel (zero ghost fade!)
      if (leftOpen < 0.99) {
        const dx = INNER.x, slide = -leftOpen * (dw - 14);
        ctx.save();
        ctx.beginPath(); ctx.rect(dx - 2, dy, dw + 4, dh); ctx.clip();
        ctx.translate(slide, 0);
        ctx.fillStyle = "#fffdf8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(44, 448, 88, 32, 5); ctx.fill(); ctx.stroke();
        const shades = ["#dce3ef", "#86d3ba", "#3ab395", "#2950c8"];
        for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) {
          const idx = this.gitWaveTimer > 0 ? Math.min(3, Math.floor((Math.sin(this.gitWaveTimer * 10 - c * 0.7) * 0.5 + 0.5) * 4)) : Math.floor(Math.abs(Math.sin(c * 2.1 + r * 3.7 + this.t * 0.5)) * 4) % 4;
          ctx.fillStyle = shades[idx]; ctx.fillRect(51 + c * 10.8, 454 + r * 10.5, 8.2, 8.2);
        }
        ctx.fillStyle = "#10182f"; ctx.strokeStyle = "#3ab395"; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.roundRect(44, 488, 88, 60, 6); ctx.fill(); ctx.stroke();
        const termLines = this.terminalIdx === 0 ? STATIONS[stopIdx].terminal : TERMINAL_SCRIPTS[this.terminalIdx - 1];
        ctx.font = `700 8.2px ${this.fonts.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        termLines.forEach((txt, i) => { ctx.fillStyle = i % 2 === 0 ? "#ffe596" : "#7df2d4"; ctx.fillText(txt, 50, 500 + i * 12); });
        ctx.fillStyle = "#f2a93b"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(44, 554, 88, 19, 999); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#141e3b"; ctx.font = `700 8px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.fillText(STATIONS[stopIdx].leftPill, 88, 564);
        ctx.restore();
      }
      // Right door displays slide physically WITH the brushed aluminum panel!
      if (rightOpen < 0.99) {
        const dx = INNER.x + INNER.w - 108, slide = rightOpen * (dw - 14);
        ctx.save();
        ctx.beginPath(); ctx.rect(dx - 2, dy, dw + 4, dh); ctx.clip();
        ctx.translate(slide, 0);
        // EXPLICIT section redirect button on right door (pulses gently on Landing car 01!)
        const curSt = STATIONS[stopIdx];
        const isFirst = stopIdx === 0;
        const glow = isFirst ? 0.55 + 0.45 * Math.sin(this.t * 3.4) : 0;
        ctx.save();
        if (isFirst && rightOpen < 0.1) { ctx.shadowColor = "#f2a93b"; ctx.shadowBlur = 10 * glow; }
        ctx.fillStyle = this.hoverZone?.id === "enter_site" ? "#ffe396" : isFirst ? "#f2a93b" : curSt.accent;
        ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.roundRect(1266, 398, 92, 24, 999); ctx.fill(); ctx.stroke();
        ctx.restore();
        const darkText = this.hoverZone?.id === "enter_site" || ["landing", "education", "contact"].includes(curSt.key);
        ctx.fillStyle = darkText ? "#141e3b" : "#fffaf0";
        ctx.font = `700 ${curSt.cta.length > 11 ? 7.6 : 8.2}px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(curSt.cta, 1312, 410.5);

        ctx.fillStyle = "#10182f"; ctx.strokeStyle = "#c9a059"; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.roundRect(1268, 452, 88, 42, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = sky.night > 0.4 ? "#ffcf6e" : "#8be0c8";
        ctx.font = `700 13px ${this.fonts.mono}`; ctx.fillText(this.getClockText(), 1312, 465);
        ctx.fillStyle = "#f2a93b"; ctx.font = `700 9px ${this.fonts.mono}`; ctx.fillText(`${this.getSpeedKmh()} km/h`, 1312, 483);

        ctx.fillStyle = "#162040"; ctx.strokeStyle = this.soundActive ? "#3ab395" : "#141e3b"; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.roundRect(1268, 504, 88, 40, 6); ctx.fill(); ctx.stroke();
        for (let b = 0; b < 9; b++) {
          const bh = this.soundActive ? 6 + Math.abs(Math.sin(this.t * 5.2 + b * 0.8)) * 15 : 3 + (b % 3) * 1.8;
          ctx.fillStyle = this.soundActive ? (b % 3 === 0 ? "#f2a93b" : b % 3 === 1 ? "#3ab395" : "#5b82f6") : "#647299";
          ctx.fillRect(1276 + b * 8, 539 - bh, 5.2, bh);
        }
        ctx.fillStyle = this.soundActive ? "#8cf0d2" : "#aeb8d6"; ctx.font = `700 7.2px ${this.fonts.mono}`;
        ctx.fillText(this.soundActive ? "AUDIO ON" : "MUTED", 1312, 513);

        ctx.fillStyle = "#3ab395"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(1268, 554, 88, 19, 999); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#141e3b"; ctx.font = `700 8.2px ${this.fonts.mono}`; ctx.fillText("OSS · LFX ★", 1312, 564);
        ctx.restore();
      }
    }

    drawMayankRunning(ctx, x, footY, stride, sky, facing = 1) {
      // Lively side-facing / 3/4 expressive running rig with backpack + riding SYS bot!
      const bob = Math.abs(Math.sin(stride)) * 9;
      const swing = Math.sin(stride) * 0.65;
      ctx.save();
      ctx.translate(x, footY - bob);
      ctx.scale(facing, 1);

      // Floor running shadow
      ctx.fillStyle = "rgba(14,18,30,0.34)";
      ctx.beginPath(); ctx.ellipse(0, 60 + bob, 28, 6, 0, 0, Math.PI * 2); ctx.fill();

      // Back leg
      ctx.save(); ctx.translate(-4, 16); ctx.rotate(-swing);
      ctx.fillStyle = "#1b2440"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-9, 0, 18, 36, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff8eb"; ctx.beginPath(); ctx.roundRect(-10, 32, 24, 13, 6); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Amber backpack slung on back with SYS bot riding happily on top!
      ctx.save(); ctx.translate(-26, -18); ctx.rotate(-0.18 + Math.sin(stride) * 0.06);
      ctx.fillStyle = "#e6a642"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-20, -24, 34, 48, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1f3c96"; ctx.fillRect(-10, -24, 6, 24);
      // SYS bot peeking out the top of the backpack!
      ctx.save(); ctx.translate(-3, -32);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-4, -20); ctx.stroke();
      ctx.fillStyle = "#3ab395"; ctx.beginPath(); ctx.arc(-4, -21, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f7f3ea"; ctx.beginPath(); ctx.roundRect(-15, -10, 30, 20, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#10182e"; ctx.beginPath(); ctx.roundRect(-10, -6, 20, 12, 3); ctx.fill();
      ctx.fillStyle = "#6cf2d8"; ctx.beginPath(); ctx.arc(-3, 0, 2.2, 0, Math.PI * 2); ctx.arc(5, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();

      // Leaning cobalt hoodie torso
      ctx.save(); ctx.rotate(0.16);
      ctx.fillStyle = "#2950c8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-24, -36, 48, 56, 18); ctx.fill(); ctx.stroke();

      // Front leg
      ctx.restore();
      ctx.save(); ctx.translate(6, 16); ctx.rotate(swing);
      ctx.fillStyle = "#283862"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-9, 0, 18, 36, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff8eb"; ctx.beginPath(); ctx.roundRect(-9, 32, 26, 13, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2950c8"; ctx.fillRect(-8, 40, 24, 4);
      ctx.restore();

      // Swinging front arm
      ctx.save(); ctx.translate(8, -16); ctx.rotate(-swing * 0.9);
      ctx.fillStyle = "#2950c8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-7, 0, 15, 28, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e8ba96"; ctx.beginPath(); ctx.arc(1, 30, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Head with coral headphone band, glasses & determined smile matching seated Mayank!
      ctx.save(); ctx.translate(10, -64); ctx.rotate(0.1);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-2, -3, 33, Math.PI * 1.15, Math.PI * 1.88, false); ctx.stroke();
      ctx.strokeStyle = "#eb644f"; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.fillStyle = "#e8ba96"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.ellipse(0, 2, 29, 27, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1a1d30";
      ctx.beginPath(); ctx.moveTo(-30, 2); ctx.bezierCurveTo(-34, -30, -10, -38, 12, -32);
      ctx.bezierCurveTo(28, -28, 34, -14, 28, -2); ctx.quadraticCurveTo(10, -14, -14, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Coral headband rim peeking cleanly over hair
      ctx.strokeStyle = "#eb644f"; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(-2, -3, 33, Math.PI * 1.18, Math.PI * 1.72, false); ctx.stroke();
      ctx.fillStyle = "#1b284d"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.roundRect(-10, -6, 13, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f2a93b"; ctx.fillRect(-5, 0, 3.5, 10);
      // Warm cheek blush
      ctx.fillStyle = "rgba(235,118,108,0.34)";
      ctx.beginPath(); ctx.ellipse(10, 12, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      // Far glasses rim peeking past nose edge + crisp main round lens
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(26, 4, 6.2, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
      ctx.fillStyle = sky.night > 0.35 ? "rgba(108,242,216,0.16)" : "rgba(220,242,255,0.22)";
      ctx.beginPath(); ctx.arc(15, 4, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141e3b"; ctx.beginPath(); ctx.arc(17, 4, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(14.5, 4); ctx.stroke();
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(15, 14, 4, 0.1, Math.PI * 0.8); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    drawTrottingCat(ctx, x, y, flip = 1) {
      const hop = Math.abs(Math.sin(this.actorStride * 1.35)) * 7;
      ctx.save(); ctx.translate(x, y - hop); ctx.scale(flip, 1);
      ctx.fillStyle = "rgba(14,18,30,0.3)"; ctx.beginPath(); ctx.ellipse(0, 14 + hop, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // Legs
      const ls = Math.sin(this.actorStride * 1.4) * 5;
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-14 - ls, 14); ctx.moveTo(10, 4); ctx.lineTo(12 + ls, 14); ctx.stroke();
      // Body, tabby stripes & tail
      ctx.fillStyle = "#e39154"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(150,70,30,0.58)";
      ctx.beginPath(); ctx.ellipse(-6, -4, 3, 6, 0.2, 0, Math.PI * 2); ctx.ellipse(3, -5, 3, 6, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-18, -2); ctx.quadraticCurveTo(-30, -14, -22, -22 + Math.sin(this.t * 9) * 3); ctx.stroke();
      ctx.strokeStyle = "#e39154"; ctx.lineWidth = 3; ctx.stroke();
      // Alert head with both ears & pink inner ear!
      ctx.fillStyle = "#ee9f62"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(17, -15); ctx.lineTo(22, -25); ctx.lineTo(26, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(16, -8, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, -15); ctx.lineTo(12, -25); ctx.lineTo(17, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f7b2ad"; ctx.beginPath(); ctx.moveTo(11, -16); ctx.lineTo(12.5, -21); ctx.lineTo(15.5, -16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#141e3b"; ctx.beginPath(); ctx.arc(20, -8, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    drawSeatedBackpackAndBot(ctx, sky, bx, by, alpha = 1) {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.save(); ctx.translate(bx, by + Math.sin(this.t * 2.1 + 1.0) * 0.8); ctx.rotate(0.04);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.arc(0, -40, 10, Math.PI, 0, false); ctx.stroke();
      const bg = ctx.createLinearGradient(-36, -34, 36, 40);
      bg.addColorStop(0, "#f7c966"); bg.addColorStop(0.55, "#e29f3a"); bg.addColorStop(1, "#bd7b22");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-36, -34, 72, 74, 18); ctx.fill();
      ctx.save(); ctx.clip();
      const fabric = this.ink.getFabricPattern(ctx); if (fabric) { ctx.fillStyle = fabric; ctx.fillRect(-38, -36, 76, 78); }
      ctx.fillStyle = this.ink.getHalftone(ctx, "rgba(110,60,12,0.22)", 6, 1.2, true); ctx.fillRect(-38, 6, 76, 38); ctx.restore(); ctx.stroke();
      ctx.fillStyle = "#1f3c96"; ctx.fillRect(-21, -34, 8, 36); ctx.fillRect(13, -34, 8, 36);
      ctx.fillStyle = "#d9922c"; ctx.beginPath(); ctx.roundRect(-24, 5, 48, 25, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3ab395"; ctx.beginPath(); ctx.arc(17, -9, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141e3b"; ctx.font = `700 8px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(BOT_LABELS[this.botLabelIdx], 0, 18); ctx.restore();

      const ry = by - 44 + Math.sin(this.t * 3.0) * 1.4 - (this.botHappyTimer > 0 ? Math.sin(this.botHappyTimer * 14) * 5 : 0);
      ctx.save(); ctx.translate(bx, ry);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(Math.sin(this.t * 4) * 2.5, -26); ctx.stroke();
      const tip = this.botHappyTimer > 0 ? "#eb644f" : "#3ab395";
      ctx.save(); ctx.shadowColor = tip; ctx.shadowBlur = 7; ctx.fillStyle = tip;
      ctx.beginPath(); ctx.arc(Math.sin(this.t * 4) * 2.5, -27, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); ctx.stroke();
      const rg = ctx.createLinearGradient(0, -15, 0, 15); rg.addColorStop(0, "#ffffff"); rg.addColorStop(1, "#e2dac6");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.roundRect(-22, -15, 44, 30, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#10182e"; ctx.beginPath(); ctx.roundRect(-16, -9, 32, 18, 5); ctx.fill();
      const ec = this.botHappyTimer > 0 ? "#ffcf6e" : sky.night > 0.4 ? "#6cf2d8" : "#5bc0eb";
      ctx.save(); ctx.shadowColor = ec; ctx.shadowBlur = 6; ctx.fillStyle = ec; ctx.strokeStyle = ec; ctx.lineWidth = 2.1;
      if (this.botHappyTimer > 0.2) { ctx.beginPath(); ctx.arc(-6.5, 1, 3.2, Math.PI, 0, false); ctx.stroke(); ctx.beginPath(); ctx.arc(6.5, 1, 3.2, Math.PI, 0, false); ctx.stroke(); }
      else if (this.botBlink > 0.4) { ctx.fillRect(-10, -0.5, 6.5, 2); ctx.fillRect(3.5, -0.5, 6.5, 2); }
      else { ctx.beginPath(); ctx.arc(-6.5, 0, 2.9, 0, Math.PI * 2); ctx.arc(6.5, 0, 2.9, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); ctx.restore(); ctx.restore();
    }

    drawMayankSeated(ctx, sky, laptopOpen = 1) {
      const cx = 688, breath = Math.sin(this.t * 2.5) * 1.8;
      const tapL = Math.sin(this.t * 4.0) * 3.8, tapR = Math.sin(this.t * 4.0 + 1.4) * 2.4;
      const headBob = Math.sin(this.t * 3.8) * 1.6;
      ctx.save(); ctx.translate(cx, 480);

      [[-22, tapL], [22, tapR]].forEach(([lx, tap]) => {
        ctx.save(); ctx.translate(lx, 56);
        const lg = ctx.createLinearGradient(-13, 0, 13, 0);
        lg.addColorStop(0, "#192340"); lg.addColorStop(0.5, "#2c3c68"); lg.addColorStop(1, "#16203a");
        ctx.fillStyle = lg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(-13, 0, 26, 48, 10); ctx.fill(); ctx.stroke();
        ctx.translate(0, 48 + tap);
        ctx.fillStyle = "#fffaf0"; ctx.beginPath(); ctx.roundRect(-14, -6, 30, 17, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#2950c8"; ctx.fillRect(-13, 4, 28, 4.5); ctx.fillStyle = "#d2d8e6"; ctx.fillRect(-6, -3, 14, 2);
        ctx.restore();
      });

      ctx.save(); ctx.translate(0, 26 + breath * 0.6);
      const hg = ctx.createRadialGradient(-16, -12, 8, 0, 12, 62);
      hg.addColorStop(0, "#4672f0"); hg.addColorStop(0.6, "#2950c8"); hg.addColorStop(1, "#18307e");
      ctx.fillStyle = hg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-46, -28, 92, 74, 28); ctx.fill();
      ctx.save(); ctx.clip();
      const fabric = this.ink.getFabricPattern(ctx); if (fabric) { ctx.fillStyle = fabric; ctx.fillRect(-48, -30, 96, 78); }
      ctx.fillStyle = this.ink.getHalftone(ctx, "rgba(10,18,44,0.22)", 6, 1.2, true); ctx.fillRect(-48, 18, 96, 34); ctx.restore();
      ctx.stroke();
      ctx.fillStyle = "#1d3a96"; ctx.beginPath(); ctx.arc(0, -26, 24, 0, Math.PI, false); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fff6dc"; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.moveTo(-9, -15); ctx.lineTo(-9, 6); ctx.moveTo(9, -15); ctx.lineTo(9, 2); ctx.stroke();
      if (this.waveTimer > 0) {
        const elapsed = Math.max(0, this.waveMax - this.waveTimer);
        const lift = easeInOut(Math.min(1, elapsed / 0.2, this.waveTimer / 0.25));
        const sway = Math.sin(elapsed * 8.5) * 0.22 * lift;
        ctx.save();
        // Anchor at outer right shoulder and raise OUTWARD clear of chest & headphones!
        ctx.translate(40, -10);
        ctx.rotate(lerp(2.7, 1.02, lift));
        // Upper sleeve
        ctx.fillStyle = "#2950c8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(-8.5, -26, 17, 30, 8.5); ctx.fill(); ctx.stroke();
        // Bent forearm waving gently outward beside head
        ctx.translate(0, -24);
        ctx.rotate(lerp(0.2, -0.66 + sway, lift));
        ctx.fillStyle = "#2950c8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.3;
        ctx.beginPath(); ctx.roundRect(-7.5, -26, 15, 29, 7.5); ctx.fill(); ctx.stroke();
        // Hoodie cuff
        ctx.fillStyle = "#1d3a96"; ctx.beginPath(); ctx.roundRect(-8, -28, 16, 6, 3); ctx.fill(); ctx.stroke();
        // Friendly open palm + thumb (clear unmistakable "hi!" wave!)
        ctx.translate(0, -34);
        ctx.fillStyle = "#e8ba96"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.ellipse(-7, 2, 4.2, 6.2, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // thumb
        ctx.beginPath(); ctx.roundRect(-7.5, -9, 15, 16, 7.5); ctx.fill(); ctx.stroke(); // palm
        ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-2.5, -7); ctx.lineTo(-2.5, -2); ctx.moveTo(2.5, -7); ctx.lineTo(2.5, -2); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      if (laptopOpen > 0.05) {
        ctx.save(); ctx.translate(0, 38 + breath * 0.4); ctx.scale(1, laptopOpen);
        const glowA = (sky.night > 0.35 ? 0.48 : 0.2) * laptopOpen;
        const lg = ctx.createRadialGradient(0, -10, 6, 0, -10, 84);
        lg.addColorStop(0, `rgba(124,224,250,${glowA})`); lg.addColorStop(1, "rgba(116,214,240,0)");
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, -10, 84, 0, Math.PI * 2); ctx.fill();
        const lapG = ctx.createLinearGradient(-38, -20, 38, 26);
        lapG.addColorStop(0, "#f2f5fa"); lapG.addColorStop(0.5, "#dbe2ee"); lapG.addColorStop(1, "#b8c3d8");
        ctx.fillStyle = lapG; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.3;
        ctx.beginPath(); ctx.roundRect(-38, -20, 76, 46, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#2950c8"; ctx.font = `700 14px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("</>", 0, 2);
        ctx.fillStyle = "#f2a93b"; ctx.beginPath(); ctx.arc(-22, -7, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#3ab395"; ctx.beginPath(); ctx.arc(22, 13, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      ctx.save(); ctx.translate(0, -32 + breath * 0.8 + headBob);
      ctx.rotate(Math.sin(this.t * 1.9) * 0.025 + this.smoothMX * 0.05);
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.arc(0, -4, 41, Math.PI * 1.06, Math.PI * 1.94, false); ctx.stroke();
      ctx.strokeStyle = "#eb644f"; ctx.lineWidth = 3.5; ctx.stroke();
      const sk = ctx.createRadialGradient(-10, -8, 6, 0, 2, 42);
      sk.addColorStop(0, "#f6d0b0"); sk.addColorStop(0.75, "#e5b28c"); sk.addColorStop(1, "#c9926b");
      ctx.fillStyle = sk; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 2, 36, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [-36, 36].forEach((hx) => { ctx.fillStyle = "#1b284d"; ctx.beginPath(); ctx.roundRect(hx - 7.5, -9, 15, 26, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#f2a93b"; ctx.fillRect(hx - 2, -2, 4, 13); });
      ctx.fillStyle = "#1a1d30";
      ctx.beginPath(); ctx.moveTo(-37, -2); ctx.bezierCurveTo(-41, -35, -17, -45, 4, -41);
      ctx.bezierCurveTo(24, -43, 41, -28, 37, -2); ctx.quadraticCurveTo(26, -15, 13, -11);
      ctx.quadraticCurveTo(2, -20, -11, -11); ctx.quadraticCurveTo(-24, -17, -37, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(130,150,210,0.35)"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-4, -14, 20, Math.PI * 1.15, Math.PI * 1.65); ctx.stroke();
      ctx.fillStyle = "rgba(235,118,108,0.34)";
      ctx.beginPath(); ctx.ellipse(-18, 13, 6, 3.4, 0, 0, Math.PI * 2); ctx.ellipse(18, 13, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      const lx = this.smoothMX * 2.6, ly2 = this.smoothMY * 1.4;
      ctx.strokeStyle = "#1b1d2e"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(-17 + lx * 0.4, -7 + ly2 * 0.3); ctx.quadraticCurveTo(-12 + lx * 0.4, -9.5 + ly2 * 0.3, -7 + lx * 0.4, -7 + ly2 * 0.3);
      ctx.moveTo(7 + lx * 0.4, -7 + ly2 * 0.3); ctx.quadraticCurveTo(12 + lx * 0.4, -9.5 + ly2 * 0.3, 17 + lx * 0.4, -7 + ly2 * 0.3); ctx.stroke();
      ctx.strokeStyle = "#141e3b"; ctx.fillStyle = "#141e3b";
      if (this.waveTimer > 0.15) {
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(-12 + lx, 5 + ly2, 4.8, Math.PI, 0, false); ctx.stroke();
        ctx.beginPath(); ctx.arc(12 + lx, 5 + ly2, 4.8, Math.PI, 0, false); ctx.stroke();
      } else if (this.blinkAmount > 0.45) {
        ctx.lineWidth = 2.3;
        ctx.beginPath(); ctx.moveTo(-16 + lx, 4 + ly2); ctx.lineTo(-8 + lx, 4 + ly2); ctx.moveTo(8 + lx, 4 + ly2); ctx.lineTo(16 + lx, 4 + ly2); ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(-12 + lx, 4 + ly2, 2.9, 0, Math.PI * 2); ctx.arc(12 + lx, 4 + ly2, 2.9, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = sky.night > 0.35 ? "rgba(108,242,216,0.14)" : "rgba(220,242,255,0.18)";
      ctx.beginPath(); ctx.arc(-12 + lx * 0.4, 4 + ly2 * 0.4, 10.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12 + lx * 0.4, 4 + ly2 * 0.4, 10.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.arc(-12 + lx * 0.4, 4 + ly2 * 0.4, 10.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(12 + lx * 0.4, 4 + ly2 * 0.4, 10.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1.8 + lx * 0.4, 4 + ly2 * 0.4); ctx.lineTo(1.8 + lx * 0.4, 4 + ly2 * 0.4); ctx.stroke();
      ctx.strokeStyle = sky.night > 0.35 ? "rgba(130,248,226,0.82)" : "rgba(255,255,255,0.72)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-17 + lx * 0.4, ly2 * 0.4); ctx.lineTo(-13 + lx * 0.4, 5 + ly2 * 0.4); ctx.moveTo(7 + lx * 0.4, ly2 * 0.4); ctx.lineTo(11 + lx * 0.4, 5 + ly2 * 0.4); ctx.stroke();
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(lx * 0.3, 15, this.waveTimer > 0.15 ? 5.6 : 4, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.restore(); ctx.restore();
    }

    drawOverheadBoard(ctx, stopIdx, sky) {
      ctx.save();
      const bx = 266, by = 44, bw = 868, bh = 70, st = STATIONS[stopIdx];
      ctx.fillStyle = "rgba(12,20,44,0.22)"; ctx.beginPath(); ctx.roundRect(bx + 2, by + 5, bw, bh, 14); ctx.fill();
      const dg = ctx.createLinearGradient(0, by, 0, by + bh);
      dg.addColorStop(0, "#243563"); dg.addColorStop(0.5, "#172344"); dg.addColorStop(1, "#0f1830");
      ctx.fillStyle = dg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 13); ctx.fill(); ctx.stroke();

      ctx.fillStyle = sky.night > 0.4 ? "#fff3d0" : "#faf7f0";
      ctx.beginPath(); ctx.roundRect(bx + 12, by + 8, bw - 24, 22, 6); ctx.fill();
      ctx.fillStyle = "#141e3b"; ctx.font = `700 11.5px ${this.fonts.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      const rem = this.phase === "seated" ? ` · ${Math.ceil(Math.max(0, DWELL_SECONDS - this.dwellTimer))}s` : " · MOVING";
      ctx.fillText(`CAR ${st.number} / ${STATION_COUNT_LABEL}  —  ${st.name}${rem}  ▾`, bx + 22, by + 19.5);
      // Key metric / subtitle neatly filling the center of the overhead board!
      ctx.fillStyle = "#485880"; ctx.font = `700 9.5px ${this.fonts.mono}`; ctx.textAlign = "right";
      ctx.fillText(st.boardMeta, 1008, by + 19.5);

      const wx = this.getTargetWeather().toUpperCase();
      const wxIcon = wx === "RAIN" ? "🌧" : wx === "SNOW" ? "❄" : "✦";
      ctx.fillStyle = this.hoverZone?.id === "weather" ? "#d6e3ff" : "#eaf0ff";
      ctx.beginPath(); ctx.roundRect(1022, by + 10, 92, 18, 999); ctx.fill();
      ctx.fillStyle = "#2950c8"; ctx.font = `700 9.5px ${this.fonts.mono}`; ctx.textAlign = "center";
      ctx.fillText(`${wxIcon} ${wx}`, 1068, by + 19.5);

      // Subtle 20s dwell countdown bar right under the station label!
      const dwellFrac = this.phase === "seated" ? clamp01(this.dwellTimer / DWELL_SECONDS) : 1;
      ctx.fillStyle = "rgba(255,247,226,0.12)"; ctx.fillRect(bx + 16, by + 32, bw - 32, 2.5);
      ctx.fillStyle = st.accent; ctx.fillRect(bx + 16, by + 32, (bw - 32) * dwellFrac, 2.5);

      const lx0 = ROUTE_DOTS[0].x, lx1 = ROUTE_DOTS[ROUTE_DOTS.length - 1].x, ly = ROUTE_DOTS[0].y;
      ctx.strokeStyle = "rgba(255,247,226,0.24)"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.lineTo(lx1, ly); ctx.stroke();
      const pxEnd = lerp(lx0, lx1, stopIdx / (STATIONS.length - 1));
      ctx.save(); ctx.shadowColor = st.accent; ctx.shadowBlur = 8; ctx.strokeStyle = st.accent; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(lx0, ly); ctx.lineTo(pxEnd, ly); ctx.stroke(); ctx.restore();

      ROUTE_DOTS.forEach((d, i) => {
        const active = i === stopIdx, past = i < stopIdx;
        const hovered = this.hoverZone?.stopIdx === i;
        if (active) {
          const halo = 13 + this.stopFlash * 6 + Math.sin(this.t * 3.5) * 1.5;
          const rg = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, halo);
          rg.addColorStop(0, st.accent); rg.addColorStop(1, "rgba(242,169,59,0)");
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(d.x, d.y, halo, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = active ? st.accent : hovered || past ? "#eef3ff" : "#51608a";
        ctx.strokeStyle = "#0e1730"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(d.x, d.y, active ? 6.2 : 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = active || hovered ? "#fff6dc" : "rgba(232,238,252,0.72)"; ctx.font = `700 8px ${this.fonts.mono}`;
        ctx.textAlign = "center"; ctx.fillText(`${STATIONS[i].number} ${STATIONS[i].name}`, d.x, d.y + 13.5);
      });
      ctx.restore();
    }

    drawInteriorAmbientTint(ctx, sky) {
      if (sky.wallA > 0.01) { ctx.save(); ctx.fillStyle = rgbStr(sky.wallTint, sky.wallA); ctx.fillRect(INNER.x - 10, INNER.y - 16, INNER.w + 20, INNER.h + 32 + this.floorExtension); ctx.restore(); }
      if (sky.night < 0.55) {
        const a = (1 - sky.night) * (sky.warm > 0.4 ? 0.13 : 0.08), sx = INNER.x - 240 + ((this.t * 44) % (INNER.w + 560));
        ctx.save(); const beam = ctx.createLinearGradient(sx, INNER.y, sx - 120, INNER.y + INNER.h);
        beam.addColorStop(0, sky.warm > 0.4 ? `rgba(255,224,148,${a * 1.4})` : `rgba(255,252,232,${a * 1.2})`); beam.addColorStop(1, "rgba(255,244,200,0)");
        ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(sx, INNER.y - 10); ctx.lineTo(sx + 165, INNER.y - 10); ctx.lineTo(sx - 56, INNER.y + INNER.h + 10); ctx.lineTo(sx - 220, INNER.y + INNER.h + 10); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }

    drawWallSconcesAndFairyLights(ctx, sky, lit) {
      [196, 1204].forEach((sx) => {
        ctx.save();
        if (lit) {
          const cone = ctx.createRadialGradient(sx, 92, 6, sx, 162, 165);
          cone.addColorStop(0, `rgba(255,232,164,${sky.night > 0.35 ? 0.5 : 0.28})`); cone.addColorStop(0.55, `rgba(255,212,130,${sky.night > 0.35 ? 0.16 : 0.08})`); cone.addColorStop(1, "rgba(255,210,120,0)");
          ctx.fillStyle = cone; ctx.beginPath(); ctx.arc(sx, 148, 165, 0, Math.PI * 2); ctx.fill();
        }
        const bg = ctx.createLinearGradient(sx - 15, 72, sx + 15, 88); bg.addColorStop(0, "#8f6b32"); bg.addColorStop(0.4, "#f4d892"); bg.addColorStop(1, "#7c5a26");
        ctx.fillStyle = bg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(sx - 15, 72, 30, 16, 8); ctx.fill(); ctx.stroke();
        const og = ctx.createRadialGradient(sx - 2, 88, 1, sx, 90, 10); og.addColorStop(0, lit ? "#ffffff" : "#efeae0"); og.addColorStop(1, lit ? "#ffd578" : "#c7c0b2");
        ctx.fillStyle = og; ctx.beginPath(); ctx.arc(sx, 88, 9.5, 0, Math.PI, false); ctx.fill(); ctx.stroke(); ctx.restore();
      });
      ctx.save(); const swags = 4, startX = 196, seg = (1204 - 196) / swags;
      ctx.strokeStyle = "rgba(20,30,59,0.42)"; ctx.lineWidth = 1.3; ctx.beginPath();
      for (let s = 0; s < swags; s++) { const x0 = startX + s * seg; ctx.moveTo(x0, 122); ctx.quadraticCurveTo(x0 + seg * 0.5, 138, x0 + seg, 122); }
      ctx.stroke();
      const colors = ["#ffe28a", "#8cf0d2", "#ffb4a2", "#fff0b2"];
      for (let s = 0; s < swags; s++) for (let b = 1; b <= 5; b++) {
        const u = b / 6, bx = lerp(startX + s * seg, startX + (s + 1) * seg, u), by = 122 + 4 * u * (1 - u) * 16;
        const tw = 0.72 + 0.28 * Math.sin(this.t * 2.2 + s * 2 + b * 1.1);
        if (lit) { const bg = ctx.createRadialGradient(bx, by + 3, 1, bx, by + 3, 13); bg.addColorStop(0, `rgba(255,232,160,${(0.65 * tw).toFixed(2)})`); bg.addColorStop(1, "rgba(255,214,120,0)"); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by + 3, 13, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = lit ? colors[(s + b) % colors.length] : "#e6e0d2"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(bx, by + 3, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    drawSkyAndCelestial(ctx, x, y, w, h, sky, fullDetail) {
      const sg = ctx.createLinearGradient(0, y, 0, y + h);
      sg.addColorStop(0, rgbStr(sky.top)); sg.addColorStop(0.76, rgbStr(sky.bot));
      sg.addColorStop(1, rgbStr(lerpRGB(sky.bot, [255, 255, 255], sky.night > 0.5 ? 0.05 : 0.35)));
      ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
      if (sky.night > 0.12) {
        if (fullDetail) {
          ctx.save(); ctx.globalAlpha = sky.night * 0.28;
          const ag = ctx.createLinearGradient(x, y + 18, x + w, y + 96);
          ag.addColorStop(0, "rgba(58,179,149,0)"); ag.addColorStop(0.32, "rgba(58,179,149,0.9)"); ag.addColorStop(0.68, "rgba(116,138,240,0.85)"); ag.addColorStop(1, "rgba(58,179,149,0)");
          ctx.fillStyle = ag; ctx.beginPath(); ctx.moveTo(x, y + 66);
          for (let sx = 0; sx <= w; sx += 28) ctx.lineTo(x + sx, y + 48 + Math.sin(sx * 0.012 + this.t * 0.45) * 18);
          ctx.lineTo(x + w, y + 116); ctx.lineTo(x, y + 116); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        this.stars.forEach((st, i) => {
          if (!fullDetail && i % 5 !== 0) return;
          ctx.fillStyle = `rgba(255,250,228,${(sky.night * (0.45 + 0.55 * Math.sin(this.t * 1.4 + st.phase))).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(x + (fullDetail ? st.x : st.x % w), y + st.y, st.r, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (fullDetail && this.shootingStar.active) {
        const s = this.shootingStar, tg = ctx.createLinearGradient(s.x, s.y, s.x + 92, s.y - 26);
        tg.addColorStop(0, "rgba(255,252,232,1)"); tg.addColorStop(1, "rgba(255,250,224,0)");
        ctx.strokeStyle = tg; ctx.lineWidth = 2.8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + 92, s.y - 26); ctx.stroke();
      }
      if (fullDetail) {
        if (this.sunPos.visible) {
          const { x: sunX, y: sunY } = this.sunPos;
          const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 86);
          glow.addColorStop(0, sky.warm > 0.5 ? "rgba(255,204,118,0.82)" : "rgba(255,248,200,0.8)"); glow.addColorStop(1, "rgba(255,224,150,0)");
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 86, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = sky.warm > 0.5 ? "#ffd474" : "#fff6c8"; ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, Math.PI * 2); ctx.fill();
        }
        if (this.moonPos.visible) {
          const { x: mx, y: my } = this.moonPos;
          ctx.save(); ctx.globalAlpha = Math.min(1, sky.night * 1.15);
          ctx.fillStyle = "rgba(255,248,216,0.28)"; ctx.beginPath(); ctx.arc(mx, my, 42, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff6d4"; ctx.beginPath(); ctx.arc(mx, my, 19, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rgbStr(sky.top); ctx.beginPath(); ctx.arc(mx + 9, my - 4, 17, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
    }

    drawPanoramicWindow(ctx, stopIdx, phase, sky, lightsOn) {
      const { x, y, w, h, r } = WIN;
      ctx.save();
      const bezelG = ctx.createLinearGradient(0, y - 10, 0, y + h + 10);
      bezelG.addColorStop(0, "#122156"); bezelG.addColorStop(0.5, "#2344aa"); bezelG.addColorStop(1, "#142663");
      this.roundRect(ctx, x - 9, y - 9, w + 18, h + 18, r + 7);
      ctx.fillStyle = bezelG; ctx.fill(); ctx.strokeStyle = "#0d162e"; ctx.lineWidth = 2.8; ctx.stroke(); ctx.restore();

      ctx.save(); this.roundRect(ctx, x, y, w, h, r); ctx.clip();
      this.drawSkyAndCelestial(ctx, x, y, w, h, sky, true);

      const cloudSpan = w + 320;
      this.clouds.forEach((c) => {
        const cx = x + w + 140 - ((this.scrollDist * (c.layer === 0 ? 0.13 : 0.25) + (cloudSpan - c.x)) % cloudSpan) + this.smoothMX * (c.layer === 0 ? -5 : -11);
        ctx.save(); ctx.translate(cx, c.y + this.smoothMY * -2); ctx.scale(c.s, c.s);
        const cg = ctx.createLinearGradient(0, -28, 0, 14);
        cg.addColorStop(0, sky.night > 0.55 ? "#50649a" : sky.warm > 0.5 ? "#ffe8cc" : "#ffffff");
        cg.addColorStop(1, sky.night > 0.55 ? "#2e3d6b" : sky.warm > 0.5 ? "#df9e92" : "#cfe0f0");
        ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(-44, -6, 88, 20, 10);
        ctx.arc(-18, -8, 15, 0, Math.PI * 2); ctx.arc(4, -15, 19, 0, Math.PI * 2); ctx.arc(24, -6, 13, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });
      if (sky.night < 0.45) this.balloons.forEach((b) => {
        const bx = x + ((b.x - this.scrollDist * b.speed) % (w + 180) + (w + 180)) % (w + 180) - 90, by = b.y + Math.sin(this.t * 0.9 + b.x) * 8;
        ctx.save(); ctx.translate(bx, by); ctx.scale(b.s, b.s);
        ctx.fillStyle = b.color; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, -10, 14, Math.PI, 0, false); ctx.quadraticCurveTo(12, 6, 4, 12); ctx.lineTo(-4, 12); ctx.quadraticCurveTo(-12, 6, -14, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.stripe; ctx.beginPath(); ctx.ellipse(0, -6, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#141e3b"; ctx.beginPath(); ctx.moveTo(-3, 12); ctx.lineTo(-3, 18); ctx.moveTo(3, 12); ctx.lineTo(3, 18); ctx.stroke();
        ctx.fillStyle = "#8a5a36"; ctx.fillRect(-4, 18, 8, 5); ctx.restore();
      });
      if (sky.night < 0.6) {
        ctx.strokeStyle = sky.night > 0.35 ? "#d8dced" : "#1f2e54"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
        this.birds.forEach((bd) => {
          const bx = x + ((bd.x + this.t * 36) % (w + 120)) - 60, by = bd.y + Math.sin(this.t * 1.4 + bd.phase) * 5, flap = Math.sin(this.t * 6.5 + bd.phase) * 4.5;
          ctx.beginPath(); ctx.moveTo(bx - 7, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap); ctx.stroke();
        });
      }

      const farShift = this.scrollDist * 0.2 - this.smoothMX * 7;
      ctx.fillStyle = rgbStr(sky.far); ctx.beginPath(); ctx.moveTo(x - 10, y + h + 10);
      for (let sx = -10; sx <= w + 20; sx += 14) ctx.lineTo(x + sx, y + 128 - (Math.sin((sx + farShift) * 0.0062) * 28 + Math.cos((sx + farShift) * 0.013) * 14));
      ctx.lineTo(x + w + 20, y + h + 10); ctx.closePath(); ctx.fill();
      const haze = ctx.createLinearGradient(0, y + 102, 0, y + 160); haze.addColorStop(0, rgbStr(sky.bot, 0.28)); haze.addColorStop(1, rgbStr(sky.bot, 0));
      ctx.fillStyle = haze; ctx.fillRect(x, y + 102, w, 58);

      ctx.fillStyle = sky.night > 0.5 ? "rgba(22,32,58,0.8)" : "rgba(62,80,118,0.52)"; ctx.fillRect(x, y + 148, w, 6);
      for (let p = 0; p < w; p += 120) ctx.fillRect(x + p - ((this.scrollDist * 0.35) % 120), y + 154, 9, 46);
      const tx = x + this.farTrain.x;
      if (tx > x - 340 && tx < x + w + 60) for (let c = 0; c < 4; c++) {
        const cx0 = tx + c * 62; ctx.fillStyle = sky.night > 0.4 ? "#1d2d5c" : "#e3e9f6";
        ctx.beginPath(); ctx.roundRect(cx0, y + 135, 56, 13, 3); ctx.fill();
        ctx.fillStyle = sky.night > 0.3 ? "#ffe090" : "#4a72c8"; for (let wi = 0; wi < 4; wi++) ctx.fillRect(cx0 + 6 + wi * 12, y + 139, 8, 5);
      }

      this.drawBiomeLandmarks(ctx, stopIdx, x, y, w, h, sky);

      const hillShift = this.scrollDist * 0.7 - this.smoothMX * 14;
      ctx.beginPath(); ctx.moveTo(x - 10, y + h + 10);
      for (let sx = -10; sx <= w + 20; sx += 14) ctx.lineTo(x + sx, y + 172 - (Math.sin((sx + hillShift) * 0.0078 + 0.9) * 20 + Math.sin((sx + hillShift) * 0.018) * 7));
      ctx.lineTo(x + w + 20, y + h + 10); ctx.closePath();
      const hg = ctx.createLinearGradient(0, y + 146, 0, y + h);
      hg.addColorStop(0, rgbStr(lerpRGB(sky.hill, [180, 232, 178], sky.night > 0.45 ? 0.05 : 0.25)));
      hg.addColorStop(1, rgbStr(lerpRGB(sky.hill, [12, 22, 34], 0.35)));
      ctx.fillStyle = hg; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = this.ink.getHalftone(ctx, "rgba(12,24,44,0.2)", 6.5, 1.2, true); ctx.fillRect(x, y + 134, w, 108); ctx.restore();
      ctx.strokeStyle = "rgba(16,26,48,0.6)"; ctx.lineWidth = 1.6; ctx.stroke();

      const ts = 190, tSh = (this.scrollDist * 1.15) % ts;
      for (let tx0 = -ts; tx0 <= w + ts; tx0 += ts) {
        const px = x + tx0 - tSh; ctx.fillStyle = sky.night > 0.5 ? "#112438" : "#265c49";
        ctx.beginPath(); ctx.moveTo(px, y + h - 54); ctx.lineTo(px - 18, y + h + 4); ctx.lineTo(px + 18, y + h + 4); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = sky.night > 0.5 ? "#192030" : "#4d5654"; ctx.fillRect(x, y + h - 10, w, 10);
      ctx.fillStyle = "rgba(255,255,255,0.16)"; const slSh = (this.scrollDist * 2.5) % 44;
      for (let sx = -44; sx <= w + 44; sx += 44) ctx.fillRect(x + sx - slSh, y + h - 7, 22, 3);

      this.drawValleyWords(ctx, stopIdx, x, y, w, sky);

      const ps = 320, po = (this.scrollDist * 2.05) % ps;
      ctx.strokeStyle = sky.night > 0.5 ? "rgba(18,24,44,0.78)" : "rgba(20,30,59,0.44)"; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let px = -ps; px <= w + ps; px += ps) { const x0 = x + px - po; ctx.moveTo(x0, y + 36); ctx.quadraticCurveTo(x0 + ps * 0.5, y + 54, x0 + ps, y + 36); }
      ctx.stroke();
      for (let px = -ps; px <= w + ps; px += ps) {
        const sx = x + px - po; ctx.fillStyle = sky.night > 0.5 ? "rgba(14,20,40,0.88)" : "rgba(26,36,64,0.52)";
        ctx.fillRect(sx - 3, y, 6, h); ctx.fillRect(sx - 12, y + 32, 24, 4);
        const col = Math.sin(this.t * 2 + px * 0.01) > 0 ? "#3ab395" : "#f2a93b";
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 7; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx + 10, y + 184, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }

      if (this.rainAmt > 0.02) {
        ctx.strokeStyle = `rgba(216,238,255,${(0.55 * this.rainAmt).toFixed(2)})`; ctx.lineWidth = 1.3; ctx.beginPath();
        this.rain.forEach((r) => { ctx.moveTo(x + r.x, y + r.y); ctx.lineTo(x + r.x - 8, y + r.y + r.len); }); ctx.stroke();
        ctx.fillStyle = `rgba(235,246,255,${(0.7 * this.rainAmt).toFixed(2)})`;
        this.glassDrops.forEach((d) => { ctx.beginPath(); ctx.arc(x + d.x, y + d.y, d.r, 0, Math.PI * 2); ctx.fill(); });
      }
      if (this.snowAmt > 0.02) { ctx.fillStyle = `rgba(255,255,255,${(0.9 * this.snowAmt).toFixed(2)})`; this.snow.forEach((s) => { ctx.beginPath(); ctx.arc(x + s.x, y + s.y, s.r, 0, Math.PI * 2); ctx.fill(); }); }
      if (this.rainAmt < 0.2 && this.snowAmt < 0.2) this.fireflies.forEach((f) => {
        const fx = x + ((f.x - this.scrollDist * 0.45) % w + w) % w, fy = f.y + Math.sin(this.t * 2 + f.phase) * 7;
        const a = (sky.night > 0.35 ? 0.92 : 0.65) * (0.45 + 0.55 * Math.sin(this.t * 2.6 + f.phase));
        const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, f.r * 2.4); fg.addColorStop(0, `rgba(255,240,148,${a.toFixed(2)})`); fg.addColorStop(1, "rgba(255,220,90,0)");
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, f.r * 2.4, 0, Math.PI * 2); ctx.fill();
      });

      if (lightsOn && sky.night > 0.28) {
        ctx.save(); ctx.globalAlpha = sky.night * 0.14;
        for (let b = 0; b < 8; b++) {
          const gx = x + 120 + b * 116, gy = y + 26 + (b % 2) * 4;
          const gr = ctx.createRadialGradient(gx, gy, 1, gx, gy, 14); gr.addColorStop(0, "#ffe8a0"); gr.addColorStop(1, "rgba(255,232,160,0)");
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(gx, gy, 14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      const glintX = x - 200 + ((this.t * 52) % (w + 460));
      ctx.fillStyle = "rgba(255,255,255,0.085)"; ctx.beginPath(); ctx.moveTo(glintX, y); ctx.lineTo(glintX + 58, y); ctx.lineTo(glintX - 28, y + h); ctx.lineTo(glintX - 86, y + h); ctx.closePath(); ctx.fill();
      const topShadow = ctx.createLinearGradient(0, y, 0, y + 22); topShadow.addColorStop(0, "rgba(12,18,38,0.28)"); topShadow.addColorStop(1, "rgba(12,18,38,0)");
      ctx.fillStyle = topShadow; ctx.fillRect(x, y, w, 22);
      ctx.restore();
      this.roundRect(ctx, x, y, w, h, r); ctx.strokeStyle = "#0e1730"; ctx.lineWidth = 2.6; ctx.stroke();
    }

    drawBiomeLandmarks(ctx, stopIdx, x, y, w, h, sky) {
      const biome = STATIONS[stopIdx].biome;
      const shift = this.scrollDist * 0.44 - this.smoothMX * 10, baseLine = y + 172, ng = sky.night > 0.35, span = 290;
      ctx.save();
      for (let slot = -1; slot < Math.ceil(w / span) + 2; slot++) {
        ctx.save(); ctx.translate(x + slot * span - (shift % span), baseLine);
        if (biome === "solar") {
          ctx.strokeStyle = ng ? "#c8d6f0" : "#ffffff"; ctx.lineWidth = 3.8; ctx.beginPath(); ctx.moveTo(74, 0); ctx.lineTo(74, -74); ctx.stroke();
          ctx.save(); ctx.translate(74, -74); ctx.rotate(this.t * 1.55 + slot); ctx.lineWidth = 2.6;
          for (let b = 0; b < 3; b++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke(); }
          ctx.restore();
          for (let p = 0; p < 3; p++) {
            ctx.fillStyle = ng ? "#27477a" : "#2f5cd6"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(140 + p * 38, -10); ctx.lineTo(168 + p * 38, -10); ctx.lineTo(174 + p * 38, -30); ctx.lineTo(146 + p * 38, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = "#3ab395"; ctx.beginPath(); ctx.roundRect((this.t * 38 + slot * 90) % span, -8, 18, 7, 3); ctx.fill();
        } else if (biome === "river") {
          ctx.fillStyle = ng ? "rgba(48,162,138,0.42)" : "rgba(58,179,149,0.58)"; ctx.fillRect(0, -16, span + 4, 28);
          ctx.strokeStyle = "#e0c898"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(20, -16); ctx.lineTo(20, -68); ctx.moveTo(160, -16); ctx.lineTo(160, -68); ctx.moveTo(20, -64); ctx.quadraticCurveTo(90, -24, 160, -64); ctx.stroke();
          const bx = 92 + Math.sin(this.t * 0.9 + slot) * 16;
          ctx.fillStyle = "#fff8e8"; ctx.beginPath(); ctx.moveTo(bx, -16); ctx.lineTo(bx + 18, -16); ctx.lineTo(bx + 4, -44); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#eb644f"; ctx.fillRect(bx - 6, -16, 26, 6);
          ctx.fillStyle = "#fff6ee"; ctx.fillRect(226, -48, 12, 34);
          ctx.save(); ctx.shadowColor = "#f2a93b"; ctx.shadowBlur = 10; ctx.fillStyle = "#ffd674"; ctx.beginPath(); ctx.arc(232, -48, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        } else if (biome === "skyline") {
          [{ x: 18, w: 42, h: 72 }, { x: 70, w: 50, h: 102 }, { x: 132, w: 38, h: 64 }, { x: 182, w: 54, h: 86 }].forEach((tw, ti) => {
            ctx.fillStyle = ng ? "#152144" : "#283966"; ctx.fillRect(tw.x, -tw.h, tw.w, tw.h);
            for (let wy = 10; wy < tw.h - 10; wy += 13) for (let wx = 7; wx < tw.w - 8; wx += 11) {
              ctx.fillStyle = ((wx + wy + ti * 7 + slot * 3) % 5) !== 0 ? (ng ? "#ffe096" : "rgba(255,244,210,0.78)") : "rgba(20,30,59,0.35)"; ctx.fillRect(tw.x + wx, -tw.h + wy, 6, 6);
            }
            if (ti === 1 && Math.sin(this.t * 2.5 + slot) > 0.2) { ctx.save(); ctx.shadowColor = "#eb644f"; ctx.shadowBlur = 8; ctx.fillStyle = "#eb644f"; ctx.beginPath(); ctx.arc(tw.x + tw.w * 0.5, -tw.h - 5, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
          });
          ctx.strokeStyle = "#f2a93b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(208, -86); ctx.lineTo(208, -108); ctx.lineTo(246, -104); ctx.stroke();
        } else if (biome === "campus") {
          ctx.fillStyle = "#dec696"; ctx.fillRect(96, -68, 76, 68);
          ctx.fillStyle = "#2950c8"; ctx.beginPath(); ctx.arc(134, -68, 30, Math.PI, 0, false); ctx.fill();
          ctx.fillStyle = "#fff8e2"; ctx.beginPath(); ctx.arc(134, -48, 10, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(134, -48); ctx.lineTo(134 + Math.cos(this.t) * 6, -48 + Math.sin(this.t) * 6); ctx.stroke();
          [32, 64, 206, 242].forEach((tx, ti) => { ctx.fillStyle = ti % 2 === 0 ? "#3f7d64" : "#2b5e4a"; ctx.beginPath(); ctx.moveTo(tx, -58); ctx.lineTo(tx - 18, -6); ctx.lineTo(tx + 18, -6); ctx.closePath(); ctx.fill(); });
        } else if (biome === "studio") {
          ctx.strokeStyle = ng ? "#dbe4fb" : "#263663"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(86, 0); ctx.lineTo(98, -94); ctx.lineTo(110, 0); ctx.stroke();
          for (let r = 0; r < 3; r++) { const rad = 10 + ((this.t * 24 + r * 14) % 44); ctx.strokeStyle = `rgba(232,120,154,${(Math.max(0, 1 - rad / 44) * 0.72).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(98, -94, rad, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke(); }
          ctx.fillStyle = "#1b284d"; ctx.fillRect(166, -54, 68, 42); ctx.fillStyle = "#e8789a"; ctx.fillRect(172, -48, 56, 30); ctx.fillStyle = "#fff3d0"; ctx.fillRect(178, -36, 14 + Math.sin(this.t * 3 + slot) * 10, 6);
        } else if (biome === "alpine") {
          ctx.fillStyle = ng ? "#2d4372" : "#6482a8"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(84, -98); ctx.lineTo(172, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#f7f9fc"; ctx.beginPath(); ctx.moveTo(84, -98); ctx.lineTo(59, -68); ctx.lineTo(84, -60); ctx.lineTo(109, -68); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#eaeff8"; ctx.beginPath(); ctx.arc(218, -30, 18, Math.PI, 0, false); ctx.fill(); ctx.fillRect(206, -30, 24, 30);
          ctx.save(); ctx.shadowColor = "#6eb6d9"; ctx.shadowBlur = 9; ctx.fillStyle = `rgba(110,182,217,${0.55 + 0.45 * Math.sin(this.t * 3.2)})`; ctx.beginPath(); ctx.arc(218, -54, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        } else {
          ctx.strokeStyle = ng ? "rgba(240,200,80,0.52)" : "rgba(41,80,200,0.48)"; ctx.lineWidth = 2;
          for (let gx = 40; gx <= 220; gx += 46) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, -68); ctx.stroke();
            for (let gy = -18; gy >= -68; gy -= 22) { ctx.fillStyle = (gx + gy + Math.floor(this.t * 2.5)) % 2 === 0 ? "#f0c850" : "#3ab395"; ctx.beginPath(); ctx.arc(gx, gy, 4.2, 0, Math.PI * 2); ctx.fill(); }
          }
          ctx.beginPath(); ctx.moveTo(40, -40); ctx.lineTo(224, -40); ctx.stroke();
          ctx.save(); ctx.shadowColor = "#fff6dc"; ctx.shadowBlur = 10; ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(40 + ((this.t * 92 + slot * 40) % 184), -40, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    drawValleyWords(ctx, stopIdx, x, y, w, sky) {
      const words = STATIONS[stopIdx].words || ["MAYANK SHARMA", "PORTFOLIO 2026"];
      const span = 1240, total = words.length * span, pos = (this.scrollDist * 0.56) % total;
      ctx.save(); ctx.font = `700 56px ${this.fonts.display}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      words.forEach((word, i) => {
        let wx = i * span - pos + w * 0.5 + 80;
        if (wx < -span * 0.6) wx += total; if (wx > total - span * 0.6) wx -= total; if (wx < -420 || wx > w + 420) return;
        ctx.save(); ctx.translate(x + wx, y + 66 + Math.sin(this.t * 1.1 + i) * 2.5);
        ctx.lineWidth = 8.5; ctx.strokeStyle = "rgba(14,22,46,0.92)"; ctx.strokeText(word, 2.5, 3.5);
        ctx.lineWidth = 6.2; ctx.strokeStyle = "#141e3b"; ctx.strokeText(word, 0, 0);
        const lg = ctx.createLinearGradient(0, -26, 0, 26); lg.addColorStop(0, sky.night > 0.45 ? "#fff4cf" : "#ffffff"); lg.addColorStop(1, sky.night > 0.45 ? "#f5cf7a" : "#ece2c8");
        ctx.fillStyle = lg; ctx.fillText(word, 0, 0); ctx.restore();
      });
      ctx.restore();
    }

    drawBenchFrontTicker(ctx, stopIdx) {
      // Sleek recessed transit LED info readouts on left & right halves of the front heater plinth (clear of shoes & plant)
      const st = STATIONS[stopIdx];
      ctx.save();
      [
        { x: 224, w: 382, text: st.tickerL },
        { x: 774, w: 364, text: st.tickerR },
      ].forEach((bar) => {
        ctx.fillStyle = "rgba(9,14,28,0.82)";
        ctx.strokeStyle = "rgba(255,247,226,0.14)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(bar.x, 560, bar.w, 22, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = st.accent;
        ctx.beginPath(); ctx.arc(bar.x + 11, 571, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#eef3ff";
        ctx.font = `700 8.4px ${this.fonts.mono}`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(bar.text, bar.x + 8 + bar.w * 0.5, 571.5);
      });
      ctx.restore();
    }

    drawLeftStatCard(ctx, stopIdx) {
      // Miniature brass-rimmed stat easel card centered at x=383 (between cat pillow 344 and chai tray 422)
      const st = STATIONS[stopIdx];
      const [big, small] = st.stat;
      ctx.save();
      ctx.fillStyle = "rgba(10,20,36,0.28)";
      ctx.beginPath(); ctx.ellipse(383, 513, 25, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(383, 498);
      ctx.rotate(-0.04);
      ctx.fillStyle = "#141f3d"; ctx.strokeStyle = st.accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-27, -30, 54, 42, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = st.accent;
      ctx.font = `700 ${big.length >= 4 ? 12.5 : 15}px ${this.fonts.display}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(big, 0, -14);
      ctx.fillStyle = "#eef3ff";
      ctx.font = `700 7.4px ${this.fonts.mono}`;
      ctx.fillText(small, 0, 2);
      ctx.restore();
    }

    drawCarHeaderBanner(ctx, stopIdx, sky) {
      // Unique architectural marquee centered on the ivory wall strip above the window (x: 486..914, y: 151..179)
      const st = STATIONS[stopIdx], key = st.key;
      ctx.save();
      const bx = 486, by = 152, bw = 428, bh = 25;
      const hover = this.hoverZone?.id === (st.secondary ? "secondary_site" : "section_site");
      ctx.fillStyle = "rgba(14,20,38,0.16)";
      ctx.beginPath(); ctx.roundRect(bx + 2, by + 3, bw, bh, 999); ctx.fill();

      if (key === "landing") {
        ctx.fillStyle = hover ? "#fff0c2" : "#182856";
        ctx.strokeStyle = "#f2a93b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 999); ctx.fill(); ctx.stroke();
        ctx.fillStyle = hover ? "#141e3b" : "#ffe7a3";
        ctx.font = `700 10px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(`${st.secondary.label.toUpperCase()} ↗`, 700, by + 13);
      } else if (key === "projects") {
        ctx.fillStyle = "#2b1625"; ctx.strokeStyle = "#e8789a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill(); ctx.stroke();
        ["#f2a93b", "#3ab395", "#5b82f6", "#eb644f"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(bx + 14 + i * 16, by + 6, 11, 13); });
        ctx.fillStyle = "#fff3f7"; ctx.font = `700 9.6px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("42 SHIPPED PROJECTS · 8 FEATURED", 734, by + 13);
      } else if (key === "experience") {
        ctx.fillStyle = "#142246"; ctx.strokeStyle = "#5b82f6"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#3ab395"; ctx.beginPath(); ctx.arc(bx + 18, by + 12.5, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hover ? "#ffe596" : "#e8eefc"; ctx.font = `700 9.4px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(`${st.secondary.label.toUpperCase()} ↗`, 706, by + 13);
      } else if (key === "education") {
        ctx.fillStyle = "#1e4732"; ctx.strokeStyle = "#b88a54"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = hover ? "#ffe596" : "#f2f8ef"; ctx.font = `700 9.5px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(`${st.secondary.label.toUpperCase()} ↗`, 700, by + 13);
      } else {
        ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill();
        ctx.save(); ctx.clip();
        for (let sx = bx - 8; sx < bx + bw + 8; sx += 22) {
          ctx.fillStyle = sx % 44 === 0 ? "#eb644f" : "#2950c8";
          ctx.fillRect(sx, by, 10, 4); ctx.fillRect(sx, by + bh - 4, 10, 4);
        }
        ctx.restore(); ctx.stroke();
        ctx.fillStyle = "#141e3b"; ctx.font = `700 9.4px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("LET'S TALK  ·  MAIL · GITHUB · LINKEDIN", 700, by + 13);
      }
      ctx.restore();
    }

    drawCarBenchProp(ctx, stopIdx, sky) {
      // Unique cozy prop standing on the open cushion between backpack (918) and books (1047) at x = 982!
      const key = STATIONS[stopIdx].key;
      const px = 982, py = 504;
      ctx.save();
      ctx.fillStyle = "rgba(10,20,36,0.3)";
      ctx.beginPath(); ctx.ellipse(px, 514, 30, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(px, py);

      if (key === "landing") {
        ctx.rotate(-0.08);
        ctx.fillStyle = "#f2a93b"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-28, -28, 56, 34, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#141e3b"; ctx.font = `700 8px ${this.fonts.mono}`; ctx.textAlign = "center";
        ctx.fillText("ADMIT 1", 0, -14); ctx.fillText("MS · 2026", 0, -3);
      } else if (key === "projects") {
        ctx.rotate(-0.06);
        ctx.fillStyle = "#1c2238"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-25, -28, 50, 34, 5); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(-25, -28); ctx.rotate(-0.2 + Math.sin(this.t * 1.8) * 0.08);
        ctx.fillStyle = "#fffaf0"; ctx.fillRect(0, -10, 50, 10); ctx.strokeRect(0, -10, 50, 10);
        ctx.fillStyle = "#141e3b";
        for (let i = 0; i < 4; i++) ctx.fillRect(6 + i * 12, -10, 6, 10);
        ctx.restore();
        ctx.fillStyle = "#e8789a"; ctx.font = `700 13px ${this.fonts.mono}`; ctx.textAlign = "center";
        ctx.fillText("42", 0, -6);
      } else if (key === "experience") {
        ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(-10, -40, 20, 12, 4); ctx.stroke();
        ctx.fillStyle = "#2950c8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-26, -32, 52, 38, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#182d73"; ctx.fillRect(-26, -18, 52, 6);
        ctx.fillStyle = "#f2a93b"; ctx.beginPath(); ctx.roundRect(-6, -20, 12, 10, 2); ctx.fill(); ctx.stroke();
      } else if (key === "education") {
        ctx.fillStyle = "#fff6e0"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-28, -10, 56, 16, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#eb644f"; ctx.fillRect(-4, -12, 8, 20);
        ctx.fillStyle = "#1a233d";
        ctx.beginPath(); ctx.moveTo(-26, -24); ctx.lineTo(0, -36); ctx.lineTo(26, -24); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#f2a93b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(18, -18); ctx.lineTo(18, -6 + Math.sin(this.t * 3) * 2); ctx.stroke();
      } else {
        ctx.rotate(0.05);
        ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-27, -30, 54, 36, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-26, -29); ctx.lineTo(0, -10); ctx.lineTo(26, -29); ctx.stroke();
        ctx.fillStyle = "#eb644f"; ctx.beginPath(); ctx.arc(0, -11, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffaf0"; ctx.font = `700 8px ${this.fonts.mono}`; ctx.textAlign = "center";
        ctx.fillText("@", 0, -8);
      }
      ctx.restore();
    }

    drawLuggageRack(ctx) {
      const bump = this.luggageBumpTimer > 0 ? Math.sin(this.luggageBumpTimer * 28) * 3.5 : 0;
      const drawRack = (rx, rw, isLeft) => {
        ctx.save();
        ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(rx, 182); ctx.lineTo(rx + rw, 182); ctx.stroke();
        ctx.strokeStyle = "#e8c47a"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.6;
        for (let k = 0; k <= 6; k++) { const sx = rx + (rw / 6) * k; ctx.beginPath(); ctx.moveTo(sx, 172); ctx.lineTo(sx, 182); ctx.stroke(); }
        if (isLeft) {
          ctx.save(); ctx.translate(0, bump);
          const sg = ctx.createLinearGradient(0, 150, 0, 181); sg.addColorStop(0, "#d17e52"); sg.addColorStop(1, "#8e4d2d");
          ctx.fillStyle = sg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.roundRect(rx + 6, 150, 74, 31, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#f2a93b"; ctx.fillRect(rx + 22, 150, 7, 31); ctx.fillRect(rx + 56, 150, 7, 31);
          ctx.fillStyle = "#3ab395"; ctx.fillRect(rx + 33, 160, 19, 11);
          ctx.fillStyle = "#e6ca9c"; ctx.beginPath(); ctx.roundRect(rx + 86, 154, 62, 27, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#141e3b"; ctx.font = `700 8px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.fillText("HW LAB", rx + 117, 170);
          ctx.restore();
        } else {
          ctx.save(); ctx.translate(0, this.guitarStrumTimer > 0 ? Math.sin(this.guitarStrumTimer * 28) * 2.5 : 0);
          const dg = ctx.createLinearGradient(0, 152, 0, 181); dg.addColorStop(0, "#50caa9"); dg.addColorStop(1, "#27836b");
          ctx.fillStyle = dg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.roundRect(rx + 18, 152, 82, 29, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#141e3b"; ctx.fillRect(rx + 36, 152, 6, 29); ctx.fillRect(rx + 74, 152, 6, 29);
          const gg = ctx.createLinearGradient(0, 156, 0, 181); gg.addColorStop(0, "#3b4260"); gg.addColorStop(1, "#1e2234");
          ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(rx + 108, 156, 112, 25, 11); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#f2a93b"; ctx.beginPath(); ctx.arc(rx + 202, 168, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        ctx.restore();
      };
      drawRack(186, 240, true); drawRack(974, 240, false);
    }

    drawFloorLighting(ctx, sky) {
      ctx.save();
      if (sky.night > 0.35) { ctx.fillStyle = `rgba(18,24,42,${(sky.night * 0.42).toFixed(2)})`; ctx.fillRect(INNER.x - 10, 586, INNER.w + 20, 126 + this.floorExtension); }
      ctx.fillStyle = "rgba(18,16,14,0.32)"; ctx.beginPath(); ctx.roundRect(592, 598, 200, 46, 6); ctx.fill();
      const rg = ctx.createLinearGradient(0, 594, 0, 640); rg.addColorStop(0, sky.night > 0.5 ? "#8b453d" : "#cc5f4e"); rg.addColorStop(1, sky.night > 0.5 ? "#5a2a24" : "#9c3e32");
      ctx.fillStyle = rg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(590, 594, 198, 46, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f2a93b"; ctx.fillRect(606, 604, 166, 26); ctx.fillStyle = sky.night > 0.5 ? "#1f355c" : "#2950c8"; ctx.fillRect(622, 610, 134, 14);
      ctx.strokeStyle = "#e6d8bc"; ctx.lineWidth = 1.5;
      for (let fy = 600; fy <= 634; fy += 6.5) { ctx.beginPath(); ctx.moveTo(585, fy); ctx.lineTo(590, fy); ctx.moveTo(788, fy); ctx.lineTo(793, fy); ctx.stroke(); }
      const patchX = INNER.x + ((this.t * 48) % (INNER.w + 260)) - 160;
      ctx.fillStyle = sky.night > 0.5 ? "rgba(255,224,152,0.1)" : "rgba(255,250,224,0.26)";
      ctx.beginPath(); ctx.moveTo(patchX, 586); ctx.lineTo(patchX + 168, 586); ctx.lineTo(patchX + 108, 692); ctx.lineTo(patchX - 58, 692); ctx.closePath(); ctx.fill(); ctx.restore();
    }

    drawBenchContactAO(ctx, live) {
      ctx.save(); ctx.fillStyle = "rgba(10,20,36,0.34)";
      ctx.beginPath(); ctx.ellipse(478, 518, 58, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1084, 516, 42, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1172, 595, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
      if (live && !this.catRunning) { ctx.beginPath(); ctx.ellipse(296, 520, 50, 7.5, 0, 0, Math.PI * 2); ctx.fill(); }
      if (live && this.packProg < 0.25) { ctx.beginPath(); ctx.ellipse(882, 524, 42, 7.5, 0, 0, Math.PI * 2); ctx.fill(); }
      if (live && (this.actorMode === "seated" || this.actorMode === "packing" || this.actorMode === "unpacking")) {
        ctx.beginPath(); ctx.ellipse(688, 526, 48, 8.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(14,18,30,0.38)"; ctx.beginPath(); ctx.ellipse(666, 598, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(710, 598, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    drawSleepingCat(ctx, cx, cy) {
      const breath = Math.sin(this.t * 1.9) * 2.2;
      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = "#ece3cc"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.roundRect(-48, 2, 96, 18, 9); ctx.fill(); ctx.stroke();
      const catG = ctx.createRadialGradient(-8, -14, 4, 0, -4, 38); catG.addColorStop(0, "#f5b072"); catG.addColorStop(0.65, "#df8848"); catG.addColorStop(1, "#ad5b2b");
      ctx.fillStyle = catG; ctx.beginPath(); ctx.ellipse(0, -4 - breath * 0.35, 34, 20 + breath * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(150,70,30,0.6)"; ctx.beginPath(); ctx.ellipse(-8, -14, 4.5, 8, 0.25, 0, Math.PI * 2); ctx.ellipse(4, -15, 4.5, 8, 0.1, 0, Math.PI * 2); ctx.ellipse(15, -12, 4, 7, -0.1, 0, Math.PI * 2); ctx.fill();
      const tailW = Math.sin(this.t * (this.catPurrTimer > 0 ? 7 : 1.6)) * 5;
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(26, 4); ctx.quadraticCurveTo(44, tailW, 38, -14 + tailW); ctx.stroke();
      ctx.strokeStyle = "#e39154"; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = "#ee9f62"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.arc(-18, -4, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-28, -14); ctx.lineTo(-24, -27 + (this.catPurrTimer > 0 ? -3 : 0)); ctx.lineTo(-16, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, -17); ctx.lineTo(-7, -26); ctx.lineTo(-4, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f7b2ad"; ctx.beginPath(); ctx.moveTo(-25, -16); ctx.lineTo(-23, -22); ctx.lineTo(-19, -17); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(-22, -4, 3.5, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.strokeStyle = "rgba(255,248,236,0.7)"; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-30, -2); ctx.lineTo(-38, -4); ctx.moveTo(-30, 1); ctx.lineTo(-38, 2); ctx.stroke();
      if (this.catPurrTimer <= 0) this.zzz.forEach((z, zi) => { ctx.fillStyle = `rgba(255,246,220,${(Math.sin(z.age * Math.PI) * 0.8).toFixed(2)})`; ctx.font = `700 ${10 + zi * 2}px ${this.fonts.mono}`; ctx.fillText(zi % 2 === 0 ? "z" : "Z", -16 + z.age * 24, -28 - z.age * 36); });
      ctx.restore();
    }

    drawChaiTray(ctx) {
      ctx.save();
      const trayG = ctx.createLinearGradient(0, 496, 0, 518); trayG.addColorStop(0, "#e2ba86"); trayG.addColorStop(1, "#a67646");
      ctx.fillStyle = trayG; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(422, 496, 112, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d97a54"; ctx.beginPath(); ctx.moveTo(430, 496); ctx.lineTo(454, 496); ctx.lineTo(450, 476); ctx.lineTo(434, 476); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e6906a"; ctx.beginPath(); ctx.roundRect(431, 473, 22, 5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#52a874"; ctx.beginPath(); ctx.ellipse(442, 469, 8, 12, -0.35, 0, Math.PI * 2); ctx.ellipse(447, 470, 7, 10, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.roundRect(458, 484, 44, 12, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#eb644f"; ctx.fillRect(490, 484, 5, 16);
      const ping = this.phonePingTimer < 0 || this.phoneToastTimer > 0;
      ctx.fillStyle = ping ? "#8be8ff" : "#1f2a4a"; ctx.beginPath(); ctx.roundRect(508, 484, 20, 12, 3); ctx.fill(); ctx.stroke();
      if (ping) { const pg = ctx.createRadialGradient(518, 490, 2, 518, 490, 16); pg.addColorStop(0, "rgba(139,232,255,0.55)"); pg.addColorStop(1, "rgba(139,232,255,0)"); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(518, 490, 16, 0, Math.PI * 2); ctx.fill(); }
      if (this.phoneToastTimer > 0) { ctx.fillStyle = "#fffdf8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(472, 444, 96, 22, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#141e3b"; ctx.font = `700 9px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(PHONE_TOASTS[this.phoneToastIdx], 520, 455.5); }
      const mx = 474, my = 474;
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx + 12, my + 4, 6.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke(); ctx.strokeStyle = "#f7f3ea"; ctx.lineWidth = 2.4; ctx.stroke();
      const mg = ctx.createLinearGradient(mx - 11, 0, mx + 11, 0); mg.addColorStop(0, "#e2dacb"); mg.addColorStop(0.32, "#ffffff"); mg.addColorStop(1, "#cfc4b0");
      ctx.fillStyle = mg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.roundRect(mx - 11, my - 8, 22, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#df8244"; ctx.fillRect(mx - 10, my, 20, 6); ctx.fillStyle = "#b06c3a"; ctx.beginPath(); ctx.ellipse(mx, my - 8, 9.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      this.steam.forEach((st) => {
        const sx = mx + Math.sin(st.age * 5.2 + st.drift) * 9 + st.drift * 0.35, sy = my - 12 - st.age * 58, rad = st.size * (0.7 + st.age * 0.9);
        const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad); sg.addColorStop(0, `rgba(255,252,244,${(Math.sin(st.age * Math.PI) * 0.42).toFixed(2)})`); sg.addColorStop(1, "rgba(255,252,244,0)");
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    drawBooksDuckAndPlant(ctx) {
      const bx = 1084, bHop = this.booksBounceTimer > 0 ? Math.abs(Math.sin(this.booksBounceTimer * 16)) * 5 : 0;
      ctx.save();
      [{ y: 500, w: 74, c: "#2950c8", label: "OS" }, { y: 486, w: 66, c: "#eb644f", label: "DSA" }, { y: 472, w: 58, c: "#3ab395", label: "VLSI" }].forEach((bk, bi) => {
        ctx.fillStyle = bk.c; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.roundRect(bx - bk.w / 2, bk.y - bHop * (bi * 0.35), bk.w, 14, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(bx - bk.w / 2 + 4, bk.y + 2 - bHop * (bi * 0.35), bk.w - 8, 2);
        ctx.fillStyle = "#fff6dc"; ctx.font = `700 8px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(bk.label, bx, bk.y + 7.5 - bHop * (bi * 0.35));
      });
      const hop = this.duckQuackTimer > 0 ? Math.abs(Math.sin(this.duckQuackTimer * 18)) * 9 : bHop;
      ctx.save(); ctx.translate(bx, 464 - hop);
      ctx.fillStyle = "#ffd94a"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.ellipse(0, 1, 14, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-8, -10, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ef7d3b"; ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(-22, -7); ctx.lineTo(-15, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141e3b"; ctx.beginPath(); ctx.arc(-11, -12, 1.8, 0, Math.PI * 2); ctx.fill();
      if (this.duckQuackTimer > 0.1) { ctx.fillStyle = "#fffdf8"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(-24, -44, 52, 20, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#141e3b"; ctx.font = `700 9.5px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.fillText("quack!", 2, -33.5); }
      ctx.restore();
      const px = 1172, py = 594, potG = ctx.createLinearGradient(px - 20, 0, px + 20, 0);
      potG.addColorStop(0, "#b85c39"); potG.addColorStop(0.35, "#eb8f67"); potG.addColorStop(1, "#a24e30");
      ctx.fillStyle = potG; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 16, py); ctx.lineTo(px + 16, py); ctx.lineTo(px + 20, py - 34); ctx.lineTo(px - 20, py - 34); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e68a62"; ctx.beginPath(); ctx.roundRect(px - 22, py - 38, 44, 6, 3); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(px, py - 38); ctx.rotate(Math.sin(this.t * 1.4) * 0.05 + (this.plantRustleTimer > 0 ? Math.sin(this.plantRustleTimer * 24) * 0.18 : 0));
      [[-18, -28, -0.55], [0, -42, 0], [18, -26, 0.55]].forEach(([lx, ly, rot]) => {
        ctx.save(); ctx.strokeStyle = "#266244"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(lx, ly); ctx.stroke();
        ctx.translate(lx, ly); ctx.rotate(rot); ctx.fillStyle = "#48a675"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.ellipse(0, -4, 10, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#2c734e"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -14); ctx.stroke(); ctx.restore();
      });
      ctx.restore(); ctx.restore();
    }

    drawPolesRingsAndCrane(ctx) {
      [164, 1236].forEach((px) => {
        ctx.save(); ctx.fillStyle = "rgba(18,16,14,0.28)"; ctx.beginPath(); ctx.ellipse(px, 607, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        const pg = ctx.createLinearGradient(px - 5.5, 0, px + 5.5, 0); pg.addColorStop(0, "#7c5c26"); pg.addColorStop(0.28, "#f7e09e"); pg.addColorStop(0.42, "#ffffff"); pg.addColorStop(0.72, "#c69745"); pg.addColorStop(1, "#6b4d1d");
        ctx.fillStyle = pg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(px - 5, 144, 10, 460, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#c9a059"; ctx.beginPath(); ctx.roundRect(px - 10, 599, 20, 10, 4); ctx.fill(); ctx.stroke(); ctx.restore();
      });
      const railG = ctx.createLinearGradient(0, 140, 0, 148); railG.addColorStop(0, "#8f6b32"); railG.addColorStop(0.35, "#fae4a8"); railG.addColorStop(1, "#7c5a26");
      ctx.fillStyle = railG; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.roundRect(160, 140, 1080, 8, 4); ctx.fill(); ctx.stroke();
      STRAP_SPECS.forEach((spec, i) => {
        const phys = this.straps[i]; ctx.save(); ctx.translate(spec.x, RING_PIVOT_Y); ctx.rotate(this.reduceMotion ? 0 : phys.angle);
        ctx.fillStyle = "#1b284d"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.roundRect(-5, -5, 10, 12, 3); ctx.fill(); ctx.stroke();
        const sLen = spec.len * 0.56; ctx.fillStyle = "#2950c8"; ctx.beginPath(); ctx.roundRect(-3.5, 6, 7, sLen, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e8bc66"; ctx.beginPath(); ctx.arc(0, sLen * 0.55 + 6, 1.8, 0, Math.PI * 2); ctx.fill();
        const ry = sLen + 20; ctx.lineWidth = 7.5; ctx.strokeStyle = "#141e3b"; ctx.beginPath(); ctx.arc(0, ry, 14, 0, Math.PI * 2); ctx.stroke();
        const highlighted = this.dragRingIdx === i || this.hoverZone?.ringIndex === i ||
          (this.ringFeedback?.index === i && this.ringFeedback.remaining > (this.reduceMotion ? 0 : RING_SETTLE_TIME - 0.22));
        ctx.lineWidth = 3.8; ctx.strokeStyle = highlighted ? "#fff6dc" : spec.color; ctx.beginPath(); ctx.arc(0, ry, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.4; ctx.strokeStyle = spec.hi; ctx.beginPath(); ctx.arc(0, ry, 14, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke(); ctx.restore();
      });
      ctx.save(); ctx.translate(454, 144); ctx.rotate(Math.sin(this.t * 1.4) * 0.08 + (this.craneSpinTimer > 0 ? Math.sin(this.craneSpinTimer * 12) * 0.16 : 0));
      ctx.strokeStyle = "rgba(20,30,59,0.45)"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 48); ctx.stroke();
      ctx.translate(0, 52); ctx.scale(Math.cos(this.t * (this.craneSpinTimer > 0 ? 7.5 : 0.65)) * 0.35 + 0.65, 1);
      ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(0, -10); ctx.lineTo(18, -6); ctx.lineTo(4, 6); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }

    drawPillarBadges(ctx, stopIdx = 0) {
      const st = STATIONS[stopIdx];
      ctx.save(); ctx.translate(164, 310); ctx.rotate(-0.04);
      ctx.fillStyle = "rgba(14,20,38,0.28)"; ctx.beginPath(); ctx.roundRect(-15, -23, 34, 50, 4); ctx.fill();
      ctx.fillStyle = this.hoverZone?.id === "station_banner" ? "#fff2b2" : "#ffe596"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.roundRect(-17, -25, 34, 50, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141e3b"; ctx.font = `700 11px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(st.sticky, 0, -6); ctx.fillRect(-10, 6, 20, 2); ctx.fillRect(-10, 12, 14, 2); ctx.restore();
      ctx.save(); ctx.translate(1236, 310); ctx.rotate(0.03);
      ctx.fillStyle = "rgba(14,20,38,0.28)"; ctx.beginPath(); ctx.roundRect(-16, -22, 36, 48, 6); ctx.fill();
      ctx.fillStyle = this.hoverZone?.id === "camera" ? "#ffe396" : "#fffaf0"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-18, -24, 36, 48, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141e3b"; ctx.beginPath(); ctx.roundRect(-11, -12, 22, 16, 4); ctx.fill();
      ctx.fillStyle = "#3ab395"; ctx.beginPath(); ctx.arc(0, -4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-1.8, -5.8, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#141e3b"; ctx.font = `700 8.5px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("PNG", 0, 14); ctx.restore();
    }

    drawIndoorDust(ctx, sky) {
      if (sky.night > 0.6) return;
      this.dust.forEach((d) => {
        const dx = d.x + Math.sin(this.t * 0.6 + d.phase) * 14, dy = d.y + Math.cos(this.t * 0.45 + d.phase) * 10;
        const dg = ctx.createRadialGradient(dx, dy, 0.2, dx, dy, d.r); dg.addColorStop(0, "rgba(255,248,214,0.62)"); dg.addColorStop(1, "rgba(255,248,214,0)");
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, d.r, 0, Math.PI * 2); ctx.fill();
      });
    }

    drawSparks(ctx) {
      this.sparks.forEach((sp) => {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, sp.life / sp.maxLife));
        ctx.font = `700 14px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineWidth = 3.5; ctx.strokeStyle = "#141e3b"; ctx.strokeText(sp.label, sp.x, sp.y);
        ctx.fillStyle = sp.color; ctx.fillText(sp.label, sp.x, sp.y); ctx.restore();
      });
    }

    drawTopControls(ctx) {
      const { x, y, width, height, playWidth, scale } = this.getTopControls();
      const cy = height / 2;
      const playX = playWidth / 2;
      const directoryHover = this.hoverZone?.id === "plaque";
      const playHover = this.hoverZone?.id === "play_badge";

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const fill = ctx.createLinearGradient(0, 0, 0, height);
      fill.addColorStop(0, directoryHover ? "#fff0c4" : "#fffaf0");
      fill.addColorStop(1, directoryHover ? "#f5d792" : "#ece2c8");
      ctx.fillStyle = fill;
      ctx.strokeStyle = "#141e3b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, height / 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = playHover ? "#182d74" : this.isPlaying ? "#2950c8" : "#9c3829";
      ctx.beginPath();
      ctx.arc(playX, cy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff6dc";
      if (this.isPlaying) {
        ctx.fillRect(playX - 4.5, cy - 5, 3, 10);
        ctx.fillRect(playX + 1.5, cy - 5, 3, 10);
      } else {
        ctx.beginPath();
        ctx.moveTo(playX - 3.5, cy - 5.5);
        ctx.lineTo(playX + 5.5, cy);
        ctx.lineTo(playX - 3.5, cy + 5.5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.font = `700 20px ${this.fonts.display}`;
      ctx.fillStyle = "#141e3b";
      ctx.fillText("MAYANK SHARMA", playWidth + 10, cy);

      const yearX = width - 174;
      ctx.fillStyle = "#2950c8";
      ctx.beginPath();
      ctx.roundRect(yearX, cy - 12, 72, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#fff6dc";
      ctx.font = `700 14px ${this.fonts.mono}`;
      ctx.textAlign = "center";
      ctx.fillText("2026", yearX + 36, cy);

      ctx.fillStyle = "#176653";
      ctx.font = `700 15px ${this.fonts.mono}`;
      ctx.textAlign = "right";
      ctx.fillText("CARS ▾", width - 18, cy);
      ctx.restore();
    }

    drawFullscreenRivet(ctx) {
      const { x: cx, y, radius } = FULLSCREEN_CONTROL;
      const cy = y + this.floorExtension;
      const hover = this.hoverZone?.id === "fullscreen";
      ctx.save(); const rg = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, radius);
      rg.addColorStop(0, hover ? "#ffe9a8" : "#f7dc96"); rg.addColorStop(1, "#b4822e");
      ctx.fillStyle = rg; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 1.8; ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 2); ctx.lineTo(cx - 5, cy - 5); ctx.lineTo(cx - 2, cy - 5); ctx.moveTo(cx + 2, cy - 5); ctx.lineTo(cx + 5, cy - 5); ctx.lineTo(cx + 5, cy - 2);
      ctx.moveTo(cx - 5, cy + 2); ctx.lineTo(cx - 5, cy + 5); ctx.lineTo(cx - 2, cy + 5); ctx.moveTo(cx + 2, cy + 5); ctx.lineTo(cx + 5, cy + 5); ctx.lineTo(cx + 5, cy + 2);
      ctx.stroke(); ctx.restore();
    }

    drawCornerBadges(ctx) {
      const pulse = 1 + Math.sin(this.t * 2.6) * 0.03;
      ctx.save(); ctx.translate(1346, 48); ctx.rotate(0.14 + Math.sin(this.t * 1.6) * 0.03); ctx.scale(pulse, pulse);
      ctx.fillStyle = "#141e3b"; ctx.beginPath(); ctx.roundRect(-28, -19, 60, 42, 11); ctx.fill();
      ctx.fillStyle = this.ink.boilEnabled ? "#eb644f" : "#f2a93b"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-32, -23, 60, 42, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141e3b"; ctx.font = `700 20px ${this.fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("</>", -2, -1); ctx.restore();
      ctx.save(); ctx.translate(NEXT_CAR_CONTROL.x, NEXT_CAR_CONTROL.y + this.floorExtension); ctx.rotate(this.t * 0.25); ctx.scale(pulse, pulse);
      ctx.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rad = i % 2 === 0 ? 25 : 11; if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
      ctx.closePath(); ctx.fillStyle = "#3ab395"; ctx.fill(); ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.stroke();
      ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }

    drawHoverAndToasts(ctx) {
      if (this.statusToast.timer > 0) {
        const a = Math.min(1, this.statusToast.timer * 2.5);
        ctx.save(); ctx.globalAlpha = a; ctx.font = `700 12px ${this.fonts.mono}`;
        const tw = ctx.measureText(this.statusToast.text).width + 26;
        ctx.fillStyle = "#141e3b"; ctx.beginPath(); ctx.roundRect(700 - tw / 2 + 2, 162, tw, 28, 999); ctx.fill();
        ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#141e3b"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.roundRect(700 - tw / 2, 159, tw, 28, 999); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#141e3b"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(this.statusToast.text, 700, 173.5); ctx.restore();
      }
      if (this.hoverZone && this.dragRingIdx < 0) {
        ctx.save(); ctx.font = `700 10.5px ${this.fonts.mono}`;
        const tw = ctx.measureText(this.hoverZone.label).width + 18;
        let tx = Math.max(20, Math.min(W - tw - 20, this.hoverLX - tw * 0.5)), ty = this.hoverLY - 34;
        if (ty < 20) ty = this.hoverLY + 22;
        ctx.fillStyle = "rgba(14,22,46,0.94)"; ctx.strokeStyle = "#f2a93b"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(tx, ty, tw, 22, 999); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffaf0"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(this.hoverZone.label, tx + tw / 2, ty + 11.5); ctx.restore();
      }
    }
  }
