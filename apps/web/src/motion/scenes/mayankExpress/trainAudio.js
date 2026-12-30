/**
 * Cozy Web Audio soundscape for Mayank Express (muted by default;
 * click the live equalizer bars on the right wall to toggle ON/OFF!).
 */
const CUE_NAMES = ["cat", "guitar", "duck", "train", "robot", "station"];

export class TrainAudio {
    constructor() {
      this.ctx = null;
      this.samples = new Map();
      this.sampleBus = null;
      this.enabled = false;
      this.rumbleGain = null;
      this.rumbleSrc = null;
      this.rainGain = null;
      this.rainSrc = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.sampleBus = this.ctx.createGain();
        this.sampleBus.connect(this.ctx.destination);
        for (const name of CUE_NAMES) this.loadSample(name);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    setEnabled(flag) {
      this.enabled = flag;
      if (flag) {
        if (!this.ensureContext()) {
          this.enabled = false;
          return false;
        }
        this.sampleBus.gain.value = 1;
        this.startRumble();
      } else {
        if (this.sampleBus) this.sampleBus.gain.value = 0;
        for (const sample of this.samples.values()) {
          sample.source?.stop();
          sample.source = null;
        }
        this.stopRumble();
        this.setRainLevel(0);
      }
      return this.enabled;
    }

    async loadSample(name) {
      try {
        const response = await fetch(`/audio/express/${name}.wav`);
        if (!response.ok) return;
        const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
        this.samples.set(name, { buffer, source: null });
      } catch {
        // The procedural cue remains available if a sample cannot load.
      }
    }

    playSample(name) {
      const sample = this.samples.get(name);
      if (!sample) return false;
      sample.source?.stop();
      const source = this.ctx.createBufferSource();
      source.buffer = sample.buffer;
      source.connect(this.sampleBus);
      sample.source = source;
      source.onended = () => {
        source.disconnect();
        if (sample.source === source) sample.source = null;
      };
      source.start();
      return true;
    }

    startRumble() {
      if (!this.ctx || this.rumbleGain) return;
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        data[i] = (last + 0.025 * w) / 1.025;
        last = data[i];
        data[i] *= 2.2;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 105;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.048, this.ctx.currentTime + 0.55);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      this.rumbleSrc = src;
      this.rumbleGain = gain;

      const rbuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const rdata = rbuf.getChannelData(0);
      for (let i = 0; i < len; i++) rdata[i] = (Math.random() * 2 - 1) * 0.6;
      const rsrc = this.ctx.createBufferSource();
      rsrc.buffer = rbuf;
      rsrc.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2100;
      bp.Q.value = 0.7;
      const rg = this.ctx.createGain();
      rg.gain.value = 0;
      rsrc.connect(bp);
      bp.connect(rg);
      rg.connect(this.ctx.destination);
      rsrc.start();
      this.rainSrc = rsrc;
      this.rainGain = rg;
    }

    setRainLevel(level) {
      if (!this.rainGain || !this.ctx) return;
      const target = this.enabled ? Math.max(0, Math.min(1, level)) * 0.032 : 0;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }

    stopRumble() {
      if (this.rumbleGain && this.ctx) {
        const g = this.rumbleGain;
        const s = this.rumbleSrc;
        g.gain.cancelScheduledValues(this.ctx.currentTime);
        g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.09);
        setTimeout(() => { try { s.stop(); } catch (_) {} }, 300);
        this.rumbleGain = null;
        this.rumbleSrc = null;
      }
      if (this.rainGain && this.ctx) {
        const rg = this.rainGain;
        const rs = this.rainSrc;
        rg.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.09);
        setTimeout(() => { try { rs.stop(); } catch (_) {} }, 300);
        this.rainGain = null;
        this.rainSrc = null;
      }
    }

    tone(freqStart, freqEnd, dur, type = "sine", vol = 0.05) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
      }
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playClack() {
      if (!this.enabled || !this.ctx) return;
      if (this.playSample("train")) return;
      const now = this.ctx.currentTime;
      [0, 0.19].forEach((offset, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(i === 0 ? 84 : 70, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.08);
        gain.gain.setValueAtTime(0.042, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.095);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.11);
      });
    }

    playWave() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        gain.gain.setValueAtTime(0.052, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.24);
      });
    }

    playBotBeep() {
      if (!this.enabled || !this.ctx) return;
      if (this.playSample("robot")) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.setValueAtTime(940, now + 0.06);
      const filt = this.ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = 1800;
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    playQuack() {
      if (!this.enabled || !this.ctx) return;
      if (this.playSample("duck")) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(1100, now);
      filt.Q.value = 2.5;
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    playPurr() {
      if (!this.enabled || !this.ctx) return;
      if (this.playSample("cat")) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(310, now + 0.18);
      lfo.frequency.value = 26;
      lfoGain.gain.value = 0.02;
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.36);
      lfo.stop(now + 0.36);
    }

    playGuitarPluck() {
      if (!this.enabled || !this.ctx) return;
      if (this.playSample("guitar")) return;
      const now = this.ctx.currentTime;
      [329.63, 392.0, 493.88, 659.25].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(0.045, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.55);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.58);
      });
    }

    playShutter() {
      if (!this.enabled || !this.ctx) return;
      this.tone(1100, 260, 0.06, "triangle", 0.055);
      setTimeout(() => this.tone(820, 190, 0.08, "triangle", 0.04), 55);
    }

    playSwitch() {
      this.tone(540, 720, 0.065, "sine", 0.036);
    }

    playTerminalBlip() {
      this.tone(880, 960, 0.045, "square", 0.018);
    }

    playStopChime() {
      if (!this.enabled || !this.ctx) return;
      if (this.playSample("station")) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.042, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.42);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.44);
      });
    }
  }
