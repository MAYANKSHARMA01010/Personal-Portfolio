/**
 * High-precision risograph, brushed-metal, fabric & grain texture engine.
 * Caches seamless offscreen tiles in RAM for razor-sharp Retina rendering
 * with zero per-frame allocation overhead.
 */
function hashSeed(n) {
    let x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  export class InkEngine {
    constructor() {
      this.boilFrame = 0;
      this.boilEnabled = false;
      this.halftoneCache = new Map();
      this.grainPattern = null;
      this.fabricPattern = null;
      this.brushedPattern = null;
      this.buildProceduralTiles();
    }

    setBoil(frame, enabled) {
      this.boilFrame = enabled ? (frame % 3) : 0;
      this.boilEnabled = enabled;
    }

    jitter(seed, amp = 1.0) {
      if (!this.boilEnabled && amp > 0) {
        return (hashSeed(seed * 1.13 + 7.4) - 0.5) * 2 * amp * 0.4;
      }
      return (hashSeed(seed * 1.13 + this.boilFrame * 43.7 + 7.4) - 0.5) * 2 * amp;
    }

    buildProceduralTiles() {
      // 1. Fine 256x256 warm optical film grain
      const gc = document.createElement("canvas");
      gc.width = 256;
      gc.height = 256;
      const g = gc.getContext("2d");
      const img = g.createImageData(256, 256);
      const rng = mulberry32(202604);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = rng();
        const warm = n > 0.5 ? 248 : 88;
        img.data[i] = warm;
        img.data[i + 1] = warm - (n > 0.5 ? 4 : 10);
        img.data[i + 2] = warm - (n > 0.5 ? 14 : 12);
        img.data[i + 3] = n > 0.88 ? 16 : n < 0.12 ? 12 : 3;
      }
      g.putImageData(img, 0, 0);
      this.grainCanvas = gc;

      // 2. Fine woven upholstery fabric twill tile (64x64)
      const fc = document.createElement("canvas");
      fc.width = 64;
      fc.height = 64;
      const f = fc.getContext("2d");
      const rngF = mulberry32(771122);
      for (let y = 0; y < 64; y += 2) {
        for (let x = 0; x < 64; x += 2) {
          const check = ((x + y) % 4 === 0);
          const v = rngF() * 0.04;
          f.fillStyle = check ? `rgba(255,255,255,${(0.03 + v).toFixed(3)})` : `rgba(10,18,36,${(0.05 + v).toFixed(3)})`;
          f.fillRect(x, y, 2, 1);
        }
      }
      this.fabricCanvas = fc;

      // 3. Fine anodized brushed metal streaks (128x128)
      const bc = document.createElement("canvas");
      bc.width = 128;
      bc.height = 128;
      const b = bc.getContext("2d");
      const rngB = mulberry32(991144);
      for (let y = 0; y < 128; y++) {
        const a = rngB() * 0.055;
        b.fillStyle = rngB() > 0.5 ? `rgba(255,255,255,${a.toFixed(3)})` : `rgba(8,14,32,${a.toFixed(3)})`;
        b.fillRect(0, y, 128, 1);
      }
      this.brushedCanvas = bc;
    }

    getGrainPattern(ctx) {
      if (!this.grainPattern) this.grainPattern = ctx.createPattern(this.grainCanvas, "repeat");
      return this.grainPattern;
    }

    getFabricPattern(ctx) {
      if (!this.fabricPattern) this.fabricPattern = ctx.createPattern(this.fabricCanvas, "repeat");
      return this.fabricPattern;
    }

    getBrushedPattern(ctx) {
      if (!this.brushedPattern) this.brushedPattern = ctx.createPattern(this.brushedCanvas, "repeat");
      return this.brushedPattern;
    }

    getHalftone(ctx, color, spacing = 7, radius = 1.35, stagger = true) {
      const key = `${color}|${spacing}|${radius}|${stagger}`;
      if (this.halftoneCache.has(key)) return this.halftoneCache.get(key);
      const tile = document.createElement("canvas");
      const s = spacing * 2;
      tile.width = s;
      tile.height = s;
      const tctx = tile.getContext("2d");
      tctx.fillStyle = color;
      const dot = (cx, cy) => {
        tctx.beginPath();
        tctx.arc(cx, cy, radius, 0, Math.PI * 2);
        tctx.fill();
      };
      dot(spacing * 0.5, spacing * 0.5);
      dot(spacing * 1.5, spacing * 1.5);
      if (stagger) {
        dot(spacing * 1.5, spacing * 0.5);
        dot(spacing * 0.5, spacing * 1.5);
      }
      const pat = ctx.createPattern(tile, "repeat");
      this.halftoneCache.set(key, pat);
      return pat;
    }

    roundedRectPath(ctx, x, y, w, h, r, seed = 1, amp = 0.6) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      const j = (s, a = amp) => this.jitter(seed + s, a);
      ctx.beginPath();
      ctx.moveTo(x + rad + j(1, amp * 0.3), y + j(2));
      ctx.quadraticCurveTo(x + w * 0.5, y + j(3, amp * 1.1), x + w - rad + j(4, amp * 0.3), y + j(5));
      ctx.quadraticCurveTo(x + w + j(6, amp * 0.5), y + j(7, amp * 0.5), x + w + j(8), y + rad + j(9, amp * 0.3));
      ctx.quadraticCurveTo(x + w + j(10, amp * 1.1), y + h * 0.5, x + w + j(11), y + h - rad + j(12, amp * 0.3));
      ctx.quadraticCurveTo(x + w + j(13, amp * 0.5), y + h + j(14, amp * 0.5), x + w - rad + j(15, amp * 0.3), y + h + j(16));
      ctx.quadraticCurveTo(x + w * 0.5, y + h + j(17, amp * 1.1), x + rad + j(18, amp * 0.3), y + h + j(19));
      ctx.quadraticCurveTo(x + j(20, amp * 0.5), y + h + j(21, amp * 0.5), x + j(22), y + h - rad + j(23, amp * 0.3));
      ctx.quadraticCurveTo(x + j(24, amp * 1.1), y + h * 0.5, x + j(25), y + rad + j(26, amp * 0.3));
      ctx.quadraticCurveTo(x + j(27, amp * 0.5), y + j(28, amp * 0.5), x + rad + j(1, amp * 0.3), y + j(2));
      ctx.closePath();
    }

    line(ctx, x1, y1, x2, y2, seed = 1, amp = 0.7, segLen = 22) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const steps = Math.max(2, Math.round(dist / segLen));
      const nx = -dy / dist;
      const ny = dx / dist;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const off = i === steps ? 0 : this.jitter(seed + i * 3.17, amp);
        ctx.lineTo(x1 + dx * t + nx * off, y1 + dy * t + ny * off);
      }
      ctx.stroke();
    }

    strokeInk(ctx, color = "#141e3b", width = 2.4) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.restore();
    }
  }
