/* Jingle Bells (public domain) as pulse, triangle, and noise, plus wind and the little mechanical sounds. No audio files. */
(function () {
  const N = {
    C3: 130.81, D3: 146.83, F3: 174.61, G3: 196,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25,
  };
  const QUARTER = 0.34;

  // Chorus, then verse. Durations are in quarter notes. 0 is a rest.
  const MELODY = [
    [N.E4, 1], [N.E4, 1], [N.E4, 1.5], [N.E4, 0.5],
    [N.E4, 1], [N.E4, 1], [N.E4, 1.5], [N.E4, 0.5],
    [N.E4, 1], [N.G4, 1], [N.C5, 1], [N.D5, 1],
    [N.E5, 2], [0, 2],
    [N.F4, 1], [N.F4, 1], [N.F4, 1], [N.F4, 1],
    [N.F4, 1], [N.E4, 1], [N.E4, 1], [N.E4, 1],
    [N.E4, 1], [N.D4, 1], [N.D4, 1], [N.E4, 1],
    [N.D4, 2], [N.G4, 2],
    [N.E4, 1], [N.E4, 1], [N.E4, 1.5], [N.E4, 0.5],
    [N.E4, 1], [N.E4, 1], [N.E4, 1.5], [N.E4, 0.5],
    [N.E4, 1], [N.G4, 1], [N.C5, 1], [N.D5, 1],
    [N.E5, 2], [0, 2],
    [N.F4, 1], [N.F4, 1], [N.F4, 1], [N.F4, 1],
    [N.F4, 1], [N.E4, 1], [N.E4, 1], [N.E4, 1],
    [N.G4, 1], [N.G4, 1], [N.F4, 1], [N.D4, 1],
    [N.C4, 2], [0, 2],

    [N.G4, 1.5], [N.E4, 0.5], [N.D4, 1], [N.C4, 1],
    [N.G4, 2], [0, 2],
    [N.A4, 1.5], [N.F4, 0.5], [N.E4, 1], [N.D4, 1],
    [N.G4, 2], [0, 2],
    [N.G4, 1], [N.G4, 1], [N.A4, 1], [N.B4, 1],
    [N.C5, 2], [N.A4, 2],
    [N.G4, 1.5], [N.E4, 0.5], [N.D4, 1], [N.C4, 1],
    [N.D4, 2], [N.G4, 2],
    [N.G4, 1.5], [N.E4, 0.5], [N.D4, 1], [N.C4, 1],
    [N.G4, 2], [0, 2],
    [N.A4, 1.5], [N.F4, 0.5], [N.E4, 1], [N.D4, 1],
    [N.G4, 2], [0, 2],
    [N.G4, 1], [N.G4, 1], [N.A4, 1], [N.B4, 1],
    [N.C5, 1], [N.C5, 1], [N.A4, 1], [N.A4, 1],
    [N.G4, 1], [N.G4, 1], [N.F4, 1], [N.D4, 1],
    [N.C4, 2], [0, 2],
  ];

  const BASS_ROOTS = [
    N.C3, N.C3, N.C3, N.C3, N.F3, N.C3, N.G3, N.G3,
    N.C3, N.C3, N.C3, N.C3, N.F3, N.C3, N.G3, N.C3,
    N.C3, N.C3, N.D3, N.G3, N.C3, N.F3, N.C3, N.G3,
    N.C3, N.C3, N.D3, N.G3, N.C3, N.F3, N.G3, N.C3,
  ];

  const bus = {
    ctx: null,
    master: null,
    musicGain: null,
    roomGain: null,
    windGain: null,
    started: false,
    muted: false,
    place: "outside",
    musicTimer: 0,
    fireTimer: 0,

    isRunning() {
      return !!(this.ctx && this.ctx.state === "running");
    },

    async start() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") await this.ctx.resume();
        return;
      }
      const ctx = new AudioContext();
      this.ctx = ctx;
      // Resume before any heavy setup, while the click is still a user gesture.
      const resumed = ctx.resume();
      this.master = ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(ctx.destination);

      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = 1;
      this.musicGain.connect(this.master);

      this.roomGain = ctx.createGain();
      this.roomGain.gain.value = 1;
      this.roomGain.connect(this.master);

      this._wind();
      this._buildSong();
      this._pump();
      this._crackle();
      this.started = true;
      this.applyPlace();
      this._primeMedia();
      await resumed;
      if (ctx.state === "suspended") await ctx.resume();
    },

    _primeMedia() {
      if (this.primed) return;
      this.primed = true;
      const clip = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=");
      clip.volume = 0.2;
      const played = clip.play();
      if (played && played.catch) played.catch(() => {});
    },

    setMuted(on) {
      this.muted = on;
      if (!this.master) return;
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(on ? 0 : 1, t + 0.05);
    },

    setPlace(place) {
      this.place = place;
      this.applyPlace();
    },

    applyPlace() {
      if (!this.windGain) return;
      const t = this.ctx.currentTime;
      const wind = this.place === "outside" ? 0.2 : this.place === "yard" ? 0.11 : 0.045;
      const gain = this.windGain.gain;
      gain.cancelScheduledValues(t);
      gain.setValueAtTime(gain.value, t);
      gain.linearRampToValueAtTime(wind, t + 0.35);
    },

    duckMusic(on) {
      if (!this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      this._ramp(this.musicGain.gain, on ? 0.02 : 1, t, 0.7);
      if (this.roomGain) this._ramp(this.roomGain.gain, on ? 0.06 : 1, t, 0.7);
    },

    _ramp(param, value, t, dur) {
      param.cancelScheduledValues(t);
      const now = Number.isFinite(param.value) ? param.value : value;
      param.setValueAtTime(now, t);
      param.linearRampToValueAtTime(value, t + dur);
    },

    _wind() {
      const ctx = this.ctx;
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      const gain = ctx.createGain();
      gain.gain.value = 0.2;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.roomGain);
      src.start();
      this.windGain = gain;
    },

    _buildSong() {
      let eighth = 0;
      const grid = [];
      const place = (index) => {
        while (grid.length <= index) grid.push([]);
      };
      for (const [freq, beats] of MELODY) {
        const steps = Math.round(beats * 2);
        if (freq > 0) {
          place(eighth);
          grid[eighth].push({
            kind: "tone",
            freq,
            dur: beats * QUARTER * 0.9,
            wave: "square",
            vol: 0.07,
          });
        }
        eighth += steps;
      }
      BASS_ROOTS.forEach((freq, bar) => {
        const at = bar * 8;
        place(at + 4);
        grid[at].push({ kind: "tone", freq, dur: QUARTER * 1.35, wave: "triangle", vol: 0.11 });
        grid[at + 4].push({ kind: "tone", freq: freq * 1.5, dur: QUARTER * 1.15, wave: "triangle", vol: 0.08 });
      });
      for (let i = 0; i < eighth; i++) {
        place(i);
        const pos = i % 8;
        if (pos === 0) grid[i].push({ kind: "kick" });
        if (pos === 2 || pos === 6) grid[i].push({ kind: "bell", vol: 0.05 });
        if (pos === 4) grid[i].push({ kind: "bell", vol: 0.03 });
      }
      this._grid = grid;
      this._loopEighths = eighth;
      this._eighth = QUARTER / 2;
      this._cursor = 0;
      this._t0 = this.ctx.currentTime + 0.08;
    },

    _pump() {
      const ctx = this.ctx;
      const ahead = ctx.currentTime + 0.4;
      while (this._cursor < 1000000) {
        const when = this._t0 + this._cursor * this._eighth;
        if (when > ahead) break;
        const late = when < ctx.currentTime - 0.06;
        if (!late) {
          const events = this._grid[this._cursor % this._loopEighths];
          for (let i = 0; i < events.length; i++) {
            const ev = events[i];
            if (ev.kind === "tone") this._tone(ev.freq, ev.dur, ev.wave, ev.vol, this.musicGain, when);
            else this._drum(ev.kind, when, ev.vol);
          }
        }
        this._cursor++;
      }
      this.musicTimer = window.setTimeout(() => this._pump(), 90);
    },

    _drum(kind, when, vol) {
      if (kind === "kick") this._tone(82, 0.08, "sine", 0.1, this.musicGain, when);
      if (kind === "bell") {
        this._tone(1976, 0.045, "square", vol, this.musicGain, when);
        this._noise(0.03, 3400, vol * 0.45, this.musicGain, when);
      }
    },

    _crackle() {
      const go = () => {
        if (this.started && (this.place === "inside" || this.place === "cake")) {
          const dur = 0.04 + Math.random() * 0.07;
          const ctx = this.ctx;
          const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
          }
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.value = 700 + Math.random() * 1600;
          const gain = ctx.createGain();
          gain.gain.value = 0.09;
          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.roomGain);
          src.start();
        }
        this.fireTimer = window.setTimeout(go, 160 + Math.random() * 640);
      };
      go();
    },

    _tone(freq, dur, type, vol, dest, when) {
      if (!this.ctx) return;
      const t = when == null ? this.ctx.currentTime : when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, dur));
      osc.connect(gain);
      gain.connect(dest || this.roomGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },

    _noise(dur, freq, vol, dest, when) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = freq;
      const gain = ctx.createGain();
      const t = when == null ? ctx.currentTime : when;
      gain.gain.setValueAtTime(Math.max(0.0002, vol), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest || this.roomGain);
      src.start(t);
      src.stop(t + dur + 0.02);
    },

    blip() { this._tone(660, 0.06, "square", 0.03, this.roomGain); },
    pickup() {
      this._noise(0.03, 2800, 0.05);
      this._tone(280, 0.045, "triangle", 0.06, this.roomGain);
      window.setTimeout(() => this._noise(0.07, 640, 0.07), 45);
      window.setTimeout(() => {
        this._tone(540, 0.04, "square", 0.028, this.roomGain);
        this._noise(0.025, 1900, 0.035);
      }, 95);
    },
    acquire() {
      if (!this.ctx || !this.roomGain) return;
      this.pickup();
      const t = this.ctx.currentTime + 0.08;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this._tone(freq, 0.26, "triangle", 0.05, this.roomGain, t + i * 0.07);
        this._tone(freq * 2, 0.18, "sine", 0.012, this.roomGain, t + i * 0.07);
      });
      this._noise(0.09, 3400, 0.025, this.roomGain, t + 0.22);
    },
    loadTape() {
      this._noise(0.2, 480, 0.08);
      this._tone(190, 0.18, "triangle", 0.04, this.roomGain);
      window.setTimeout(() => {
        this._noise(0.055, 120, 0.16);
        this._tone(88, 0.1, "sine", 0.09, this.roomGain);
      }, 380);
      window.setTimeout(() => {
        this._noise(0.03, 2400, 0.045);
        this._tone(1320, 0.03, "square", 0.03, this.roomGain);
      }, 470);
    },
    step() {
      if (!this.ctx || !this.roomGain) return;
      this._stepSide = (this._stepSide || 1) * -1;
      this._foot(this._stepSide);
      const side = this._stepSide;
      window.setTimeout(() => this._snowCrunch(side, 0.35), 55);
    },

    boards(count) {
      if (!this.ctx || !this.roomGain) return;
      const n = count || 3;
      this._boardToken = (this._boardToken || 0) + 1;
      const token = this._boardToken;
      for (let i = 0; i < n; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const amount = i === n - 1 ? 0.72 : 1;
        window.setTimeout(() => {
          if (this._boardToken !== token) return;
          this._board(side, amount);
        }, i * 230);
      }
    },

    _board(side, amount) {
      const ctx = this.ctx;
      if (!ctx || !this.roomGain) return;
      const t = ctx.currentTime;
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, side * 0.6));
      pan.connect(this.roomGain);

      const osc = ctx.createOscillator();
      const body = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(78, t + 0.07);
      body.gain.setValueAtTime(0.0001, t);
      body.gain.exponentialRampToValueAtTime(0.14 * amount, t + 0.006);
      body.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(body);
      body.connect(pan);
      osc.start(t);
      osc.stop(t + 0.1);

      const dur = 0.06;
      const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const u = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - u, 1.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const wood = ctx.createBiquadFilter();
      wood.type = "bandpass";
      wood.frequency.value = 280 + Math.random() * 140;
      wood.Q.value = 1.4;
      const woodGain = ctx.createGain();
      woodGain.gain.value = 0.22 * amount;
      src.connect(wood);
      wood.connect(woodGain);
      woodGain.connect(pan);
      src.start(t);
      src.stop(t + dur + 0.02);

      if (Math.random() < 0.4) {
        const creak = ctx.createOscillator();
        const cg = ctx.createGain();
        creak.type = "sine";
        creak.frequency.setValueAtTime(480, t);
        creak.frequency.exponentialRampToValueAtTime(260, t + 0.08);
        cg.gain.setValueAtTime(0.0001, t);
        cg.gain.exponentialRampToValueAtTime(0.035 * amount, t + 0.02);
        cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        creak.connect(cg);
        cg.connect(pan);
        creak.start(t);
        creak.stop(t + 0.1);
      }
    },

    _foot(side) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, side * 0.75));
      pan.connect(this.roomGain);

      const osc = ctx.createOscillator();
      const heel = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.1);
      heel.gain.setValueAtTime(0.0001, t);
      heel.gain.exponentialRampToValueAtTime(0.34, t + 0.012);
      heel.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(heel);
      heel.connect(pan);
      osc.start(t);
      osc.stop(t + 0.15);

      const dur = 0.1;
      const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const u = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - u, 1.5);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const board = ctx.createBiquadFilter();
      board.type = "bandpass";
      board.frequency.value = 240 + Math.random() * 90;
      board.Q.value = 0.8;
      const boardGain = ctx.createGain();
      boardGain.gain.value = 0.28;
      src.connect(board);
      board.connect(boardGain);
      boardGain.connect(pan);
      src.start(t);
      src.stop(t + dur + 0.02);
    },

    _snowCrunch(side, amount) {
      if (!this.ctx || !this.roomGain) return;
      const ctx = this.ctx;
      const dur = 0.13 + Math.random() * 0.04;
      const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.4);
        const spike = Math.random() < 0.22 ? 1 : 0.15;
        data[i] = (Math.random() * 2 - 1) * env * spike;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const high = ctx.createBiquadFilter();
      high.type = "highpass";
      high.frequency.value = 1400 + Math.random() * 900;
      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 5400;
      const gain = ctx.createGain();
      gain.gain.value = 0.2 * amount;
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, side * 0.45));
      src.connect(high);
      high.connect(low);
      low.connect(gain);
      gain.connect(pan);
      pan.connect(this.roomGain);
      src.start();
    },

    tick() {
      if (!this.ctx) return;
      this._tone(880 + Math.random() * 160, 0.016, "square", 0.013, this.roomGain);
      this._noise(0.01, 3400, 0.01);
    },
    knock() {
      this._noise(0.06, 180, 0.12);
      window.setTimeout(() => this._noise(0.05, 140, 0.1), 160);
      window.setTimeout(() => this._noise(0.08, 90, 0.12), 320);
    },
    insert() {
      this._noise(0.09, 220, 0.1);
      this._tone(180, 0.12, "sine", 0.05, this.roomGain);
    },
    clunk() { this._noise(0.07, 120, 0.12); },
    stamp() {
      if (!this.ctx || !this.roomGain) return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(110, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.28, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.roomGain);
      osc.start(t);
      osc.stop(t + 0.2);
      this._noise(0.06, 160, 0.2);
    },
    whoosh() { this._noise(0.45, 900, 0.07); },

    blow() {
      if (!this.ctx || !this.roomGain) return;
      const ctx = this.ctx;
      const dur = 0.75;
      const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        const env = Math.sin(Math.PI * t);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.setValueAtTime(380, ctx.currentTime);
      low.frequency.linearRampToValueAtTime(1600, ctx.currentTime + 0.28);
      low.frequency.linearRampToValueAtTime(640, ctx.currentTime + dur);
      const gain = ctx.createGain();
      gain.gain.value = 0.2;
      src.connect(low);
      low.connect(gain);
      gain.connect(this.roomGain);
      src.start();
      this._noise(0.4, 2400, 0.028, this.roomGain, ctx.currentTime + 0.32);
    },

    cheer() {
      if (!this.ctx || !this.roomGain) return;
      const t = this.ctx.currentTime + 0.04;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this._tone(freq, 0.45, "triangle", 0.055, this.roomGain, t + i * 0.1);
        this._tone(freq * 2, 0.28, "sine", 0.012, this.roomGain, t + i * 0.1);
      });
      this._tone(1568, 0.6, "triangle", 0.035, this.roomGain, t + 0.46);
    },
  };

  window.CabinAudio = bus;
})();
