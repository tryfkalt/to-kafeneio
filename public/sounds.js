// Sound kit from the design canvas (DS-Sound): everything synthesized with Web Audio, no files.
(function(g){
  // πόση ώρα χαμηλώνει η μουσική για κάθε εφέ (τα μικρά κλικ δεν τη χαμηλώνουν)
  const DUCK = { sting: 2.4, drum: 2.2, rattle: 1.6, smash: 0.8, stamp: 0.8, buzzer: 1, applause: 2.6, cheer: 2.8, neon: 0.8, thud: 0.6 };
  const K = {
  _ac: null, _lib: null, _out: null, muted: false, volume: 0.55, volumeScale: 1,
  ac() {
    if (!this._ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this._ac = new AC(); }
    if (this._ac.state === 'suspended') this._ac.resume();
    return this._ac;
  },
  lib(ctx) {
    if (this._lib) return this._lib;
    const out = ctx.createGain(); out.gain.value = this.volume * this.volumeScale; this._out = out;
    const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
    const env = (g, t, a, p, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const tone = (t, type, f, v, a, d, f2) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, v, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + 0.05); };
    const nz = (t, type, f, q, v, a, d, f2) => { const s = ctx.createBufferSource(); s.buffer = nb; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d); fl.Q.value = q; const g = ctx.createGain(); env(g, t, a, v, d); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.05); };

    // ---- Ήχοι «χτισμένοι» δείγμα-δείγμα (πιο ρεαλιστικοί από απλούς ταλαντωτές). Κάθε φορά καινούρια παραλλαγή. ----
    const SR = ctx.sampleRate; const R = Math.random; const TAU = Math.PI * 2;
    const mk = (sec) => ctx.createBuffer(1, Math.ceil(sec * SR), SR);
    const norm = (d, peak) => { let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); if (m > 0) for (let i = 0; i < d.length; i++) d[i] *= peak / m; };
    const playBuf = (b, t, v, chain) => { const s = ctx.createBufferSource(); s.buffer = b; const g = ctx.createGain(); g.gain.value = v; let n = s; for (const f of chain || []) { n.connect(f); n = f; } n.connect(g); g.connect(out); s.start(t); };
    const filt = (type, f, q, gain) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; if (gain !== undefined) b.gain.value = gain; return b; };
    // Πιάτο που σπάει: γδούπος + κουδούνισμα πορσελάνης + δεκάδες θραύσματα που σκορπάνε/αναπηδούν + θρύμματα
    const plateBuf = () => {
      const b = mk(1.5); const d = b.getChannelData(0);
      const add = (t0, n, fn) => { const s0 = Math.floor(t0 * SR); for (let i = 0; i < n && s0 + i < d.length; i++) d[s0 + i] += fn(i / SR); };
      add(0, 0.09 * SR, (t) => 0.55 * Math.sin(TAU * (190 * t - 380 * t * t)) * Math.exp(-t * 40)); // χτύπημα στο πάτωμα
      add(0, 0.008 * SR, (t) => (R() * 2 - 1) * Math.exp(-t / 0.0018)); // «κρακ»
      for (let m = 0; m < 9; m++) { const f = 1700 + R() * 5600, a = 0.1 + R() * 0.12, dec = 0.03 + R() * 0.15, ph = R() * TAU; add(0.002, dec * 6 * SR, (t) => a * Math.sin(TAU * f * t + ph) * Math.exp(-t / dec)); }
      for (let k = 0; k < 46; k++) { // θραύσματα: πυκνά στην αρχή, μερικά αργότερα αναπηδούν
        const t0 = k < 34 ? -Math.log(1 - R() * 0.96) * 0.09 : 0.25 + R() * 0.75;
        const f = 2600 + R() * 6800, dec = 0.005 + R() * 0.03, a = (0.06 + R() * 0.12) * Math.exp(-t0 * 2.2), ph = R() * TAU;
        add(t0, dec * 6 * SR, (t) => a * (Math.sin(TAU * f * t + ph) + 0.4 * (R() * 2 - 1)) * Math.exp(-t / dec));
      }
      let lp = 0; // θρύμματα (υψίσυχνος θόρυβος με «κόκκους»)
      for (let i = 0; i < 0.6 * SR; i++) { const t = i / SR; const x = R() * 2 - 1; const hp = x - lp; lp = x; const grain = R() < 0.3 ? 1 : 0.25; d[i] += hp * 0.16 * grain * Math.exp(-t / 0.13); }
      norm(d, 0.95); return b;
    };
    // Κλανιά: παλμοί από «δόνηση» με ακανόνιστη περίοδο (jitter ανά κύκλο), λίγος υγρός θόρυβος, κόμπιασμα
    const fartBuf = () => {
      const r = R(); const kind = r < 0.28 ? 'squeak' : r < 0.62 ? 'brap' : 'sputter';
      const dur = kind === 'squeak' ? 0.35 + R() * 0.3 : kind === 'brap' ? 0.7 + R() * 0.8 : 0.8 + R() * 0.5;
      const f0 = kind === 'squeak' ? 150 + R() * 90 : kind === 'brap' ? 52 + R() * 30 : 68 + R() * 30;
      const b = mk(dur + 0.15); const d = b.getChannelData(0);
      const gaps = []; if (kind === 'sputter') { let x = 0.12 + R() * 0.1; while (x < dur - 0.1) { gaps.push([x, x + 0.03 + R() * 0.06]); x += 0.1 + R() * 0.18; } }
      const end = R() < 0.5 ? 1.35 : 0.8; // στο τέλος ή ανεβαίνει (τσίριγμα) ή πέφτει
      let t = 0, s = 0, wob = R() * TAU;
      while (t < dur) {
        const u = t / dur;
        const contour = (1 + 0.18 * Math.sin(Math.PI * u)) * (u > 0.75 ? 1 + (end - 1) * (u - 0.75) / 0.25 : 1);
        const f = f0 * contour * (1 + (R() - 0.5) * 0.32);
        const T = 1 / f; const n = Math.floor(T * SR); const open = 0.32 + R() * 0.22;
        let amp = Math.min(1, t / 0.025) * Math.min(1, (dur - t) / 0.07) * (0.75 + 0.25 * Math.sin(TAU * 7 * t + wob)) * (0.7 + R() * 0.3);
        if (gaps.some(([a, z]) => t > a && t < z)) amp *= 0.05;
        for (let i = 0; i < n && s + i < d.length; i++) {
          const x = i / (n * open);
          const v = x < 1 ? Math.pow(Math.sin(Math.PI * x), 2.4) * (1 - 0.4 * x) : -0.1 * Math.exp(-(x - 1) * 2);
          d[s + i] += amp * (v + (R() * 2 - 1) * 0.1 * Math.exp(-x * 3));
        }
        s += n; t += T;
      }
      norm(d, 0.9); return { b, kind };
    };
    const L = {
      boing: (t) => { const o = ctx.createOscillator(); const g = ctx.createGain(); const lfo = ctx.createOscillator(); const lg = ctx.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(460, t + 0.07); o.frequency.exponentialRampToValueAtTime(300, t + 0.32); lfo.frequency.value = 16; lg.gain.setValueAtTime(36, t); lg.gain.exponentialRampToValueAtTime(1, t + 0.5); lfo.connect(lg); lg.connect(o.frequency); env(g, t, 0.008, 0.45, 0.5); o.connect(g); g.connect(out); o.start(t); lfo.start(t); o.stop(t + 0.6); lfo.stop(t + 0.6); },
      pop: (t) => tone(t, 'sine', 420, 0.45, 0.003, 0.09, 1300),
      tink: (t) => { tone(t, 'sine', 1900, 0.25, 0.004, 0.3); tone(t, 'triangle', 3820, 0.1, 0.004, 0.2); },
      thud: (t) => { tone(t, 'sine', 140, 0.9, 0.005, 0.38, 42); nz(t, 'lowpass', 600, 1, 0.5, 0.003, 0.12); },
      stamp: (t) => { tone(t, 'sine', 120, 0.9, 0.004, 0.25, 50); nz(t, 'bandpass', 420, 1.5, 0.8, 0.002, 0.09); nz(t + 0.01, 'highpass', 2500, 1, 0.25, 0.002, 0.05); },
      smash: (t) => playBuf(plateBuf(), t, 0.85, [filt('highpass', 90, 0.7), filt('peaking', 3200, 1, 3)]),
      // Γαρύφαλλο: μαλακή προσγείωση → γλυκό κουδουνάκι (παίζει τη στιγμή που φτάνει στην οθόνη)
      flower: (t) => {
        tone(t, 'sine', 520, 0.2, 0.004, 0.09, 330); nz(t, 'lowpass', 1800, 0.8, 0.1, 0.003, 0.06);
        [1318.5, 1760, 2349.3].forEach((f, i) => { tone(t + 0.04 + i * 0.07, 'sine', f, 0.13 - i * 0.025, 0.004, 0.5); tone(t + 0.04 + i * 0.07, 'sine', f * 2.01, 0.025, 0.004, 0.25); });
      },
      fart: (t) => { const { b, kind } = fartBuf(); const lpf = kind === 'squeak' ? 2600 : 1250; playBuf(b, t, 1, [filt('highpass', 35, 0.7), filt('peaking', kind === 'squeak' ? 420 : 210, 1.1, 10), filt('lowpass', lpf, 0.6), filt('lowpass', lpf, 0.6)]); },
      rattle: (t) => { for (let k = 0; k < 32; k++) nz(t + k * 0.035 + Math.random() * 0.01, 'bandpass', 1400 + Math.random() * 900, 3, 0.35, 0.002, 0.03); tone(t + 1.15, 'sine', 120, 0.5, 0.004, 0.2, 60); },
      whoosh: (t) => nz(t, 'bandpass', 300, 1.2, 0.35, 0.3, 0.2, 2600),
      tick: (t) => { for (let k = 0; k < 4; k++) { nz(t + k * 0.5, 'highpass', 4000, 1, 0.3, 0.001, 0.015); tone(t + k * 0.5, 'sine', k % 2 ? 1500 : 1900, 0.2, 0.001, 0.03); } },
      buzzer: (t) => { [0, 0.32].forEach((o, i) => { tone(t + o, 'square', 220, 0.18, 0.005, i ? 0.4 : 0.22); tone(t + o, 'square', 233, 0.14, 0.005, i ? 0.4 : 0.22); }); },
      sting: (t) => { const D = 293.66; const pl = (tt, f, v, d) => { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6; lp.frequency.setValueAtTime(4200, tt); lp.frequency.exponentialRampToValueAtTime(700, tt + 0.35); const g = ctx.createGain(); env(g, tt, 0.004, v, d); lp.connect(g); g.connect(out); [1, 1.005, 2.002].forEach((m, i) => { const o = ctx.createOscillator(); o.type = i === 2 ? 'square' : 'sawtooth'; o.frequency.value = f * m; const og = ctx.createGain(); og.gain.value = i === 2 ? 0.25 : 0.5; o.connect(og); og.connect(lp); o.start(tt); o.stop(tt + d + 0.1); }); }; [1, 1.0595, 1.2599, 1.3348, 1.4983, 2].forEach((m, i) => pl(t + i * 0.12, D * m, 0.28, 0.4)); for (let k = 0; k < 7; k++) pl(t + 0.75 + k * 0.045, D * 2, 0.22 * (1 - k * 0.1), 0.25); pl(t + 1.1, D, 0.3, 1.2); pl(t + 1.1, D * 1.4983, 0.2, 1.2); },
      drum: (t) => { let tt = t; let gap = 0.09; while (tt < t + 1.5) { nz(tt, 'bandpass', 1800, 0.8, 0.3, 0.002, 0.05); tt += gap; gap = Math.max(0.028, gap * 0.93); } L.thud(t + 1.55); nz(t + 1.55, 'highpass', 3000, 0.7, 0.4, 0.004, 0.9); },
      splat: (t) => { nz(t, 'lowpass', 900, 4, 0.8, 0.004, 0.2, 200); tone(t, 'sine', 160, 0.5, 0.003, 0.12, 60); },
      neon: (t) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 100; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); [0, 0.06, 0.1, 0.22, 0.26, 0.5].forEach((x, i) => g.gain.setValueAtTime(i % 2 ? 0.0001 : 0.12, t + x)); g.gain.setValueAtTime(0.0001, t + 0.9); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 0.95); },
      right: (t) => { tone(t, 'sine', 880, 0.3, 0.004, 0.2); tone(t + 0.12, 'sine', 1320, 0.3, 0.004, 0.35); tone(t + 0.12, 'triangle', 2640, 0.08, 0.004, 0.25); },
      clap: (t, v) => { [0, 0.011, 0.023].forEach((o) => nz(t + o, 'bandpass', 1100 + Math.random() * 900, 1.4, v || 0.3, 0.002, 0.06)); },
      applause: (t) => { for (let k = 0; k < 70; k++) { const x = Math.pow(Math.random(), 0.8) * 2.6; L.clap(t + x, 0.12 + Math.random() * 0.16 * (1 - x / 3)); } },
      cheer: (t) => { L.applause(t); nz(t, 'bandpass', 700, 0.9, 0.35, 0.35, 1.6, 1100); nz(t + 0.1, 'bandpass', 1400, 1.5, 0.18, 0.3, 1.3, 1800); [0.15, 0.55, 1.0].forEach((o, i) => tone(t + o, 'sine', 1500 + i * 220, 0.06, 0.05, 0.25, 2400 + i * 300)); },
      chime: (t) => { tone(t, 'sine', 1046.5, 0.3, 0.004, 0.45); tone(t, 'triangle', 2093, 0.06, 0.004, 0.3); tone(t + 0.13, 'sine', 1568, 0.3, 0.004, 0.6); tone(t + 0.13, 'triangle', 3136, 0.05, 0.004, 0.4); },
      // Κάρφωμα: παγωμένο «τσακ» και κρυστάλλινο γλίστρημα προς τα κάτω
      freeze: (t) => { nz(t, 'highpass', 5000, 1, 0.5, 0.001, 0.05); tone(t, 'triangle', 3200, 0.16, 0.003, 0.5, 900); tone(t + 0.03, 'sine', 4200, 0.1, 0.003, 0.45, 1500); [2637, 3136, 3951].forEach((f, i) => tone(t + 0.12 + i * 0.06, 'sine', f, 0.08, 0.003, 0.35)); },
      send: (t) => { nz(t, 'bandpass', 900, 1.2, 0.25, 0.05, 0.12, 3200); tone(t + 0.08, 'sine', 660, 0.25, 0.004, 0.12, 1320); },
      wrong: (t) => { nz(t, 'highpass', 3200, 1, 0.35, 0.002, 0.04); nz(t + 0.14, 'highpass', 3200, 1, 0.35, 0.002, 0.04); tone(t + 0.05, 'triangle', 320, 0.25, 0.005, 0.35, 170); }
    };
    this._lib = L;
    return L;
  },
  play(name, delay) {
    if (this.muted) return;
    const ctx = this.ac(); if (!ctx) return;
    const L = this.lib(ctx); if (!L[name]) return;
    try { L[name](ctx.currentTime + 0.02 + (delay || 0)); } catch (e) {}
    const M = window.KF_MUSIC; if (M && M.ctx && DUCK[name]) M.duck((delay || 0) + DUCK[name]);
  },
  setVolume(v) { this.volume = v; if (this._out) this._out.gain.value = v * this.volumeScale; },
  setVolumeScale(v) {
    const scale = Math.max(0, Math.min(1, v));
    if (scale === this.volumeScale) return;
    this.volumeScale = scale;
    if (this._out && this._ac) this._out.gain.setTargetAtTime(this.volume * scale, this._ac.currentTime, 0.12);
  }
  };
  g.KF_SND = K;
})(window);
