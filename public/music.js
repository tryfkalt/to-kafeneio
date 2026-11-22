// Μουσική υπόκρουση: «καφενείο-τζαζ». Μικρό σχήμα που παίζει swing σε Ρε ελάσσονα, με χιτζαζιές φράσεις
// (Σι♭ → Ντο♯ πάνω στο Λα7♭9). Κλαρίνο στη μελωδία, βιμπράφωνο στα σόλο (καινούριο κάθε φορά), Rhodes,
// κοντραμπάσο που «περπατάει», ντραμς με βούρτσες. Όλα συντίθενται με Web Audio, χωρίς αρχεία.
// Κομμάτια: lobby (μέτριο swing), think (ήσυχο, για όταν γράφετε/ψηφίζετε), glenti (γρήγορο bebop για τον τελικό).
// Καυτό: νυχτερινό κλαμπ: πιο αργά, βουβωμένη τρομπέτα, παλαμάκια με δάχτυλα, πιο βαθύ μπάσο.
(function (g) {
  'use strict';
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const _ = null, H = '-';

  // Συγχορδίες: ρίζα μπάσου (MIDI), τρίτη/πέμπτη για το μπάσο, φωνές Rhodes
  const CH = {
    Dm9: { r: 38, t3: 3, t5: 7, v: [53, 57, 60, 64] },
    Gm9: { r: 43, t3: 3, t5: 7, v: [53, 57, 58, 62] },
    Em7b5: { r: 40, t3: 3, t5: 6, v: [55, 58, 62] },
    A7b9: { r: 45, t3: 4, t5: 7, v: [55, 58, 61, 64] },
    Bbmaj7: { r: 46, t3: 4, t5: 7, v: [57, 60, 62, 65] },
    Gm7: { r: 43, t3: 3, t5: 7, v: [53, 58, 62] },
    A7: { r: 45, t3: 4, t5: 7, v: [55, 61, 64] },
    Dm7: { r: 38, t3: 3, t5: 7, v: [53, 57, 60, 64] },
    Dm6: { r: 38, t3: 3, t5: 7, v: [53, 57, 59, 62] }
  };
  // 8 μέτρα· κάθε μέτρο: [[συγχορδία, χτύποι], ...]
  const PROG = [[['Dm9', 4]], [['Gm9', 4]], [['Em7b5', 2], ['A7b9', 2]], [['Dm9', 4]], [['Bbmaj7', 4]], [['Gm7', 2], ['A7', 2]], [['Dm7', 4]], [['A7b9', 4]]];
  const PROG_END = PROG.slice(0, 7).concat([[['Dm6', 4]]]);
  // Μελωδία (8 όγδοα ανά μέτρο, swing)
  const HEAD = [
    _, _, 69, 72, 74, H, H, 72, 70, H, 69, 67, 70, H, H, _,
    67, 70, 74, H, 73, H, 70, H, 69, H, H, H, H, _, 62, 65,
    69, H, 65, 69, 74, H, 72, H, 70, H, 67, H, 69, H, 73, H,
    74, H, 72, 70, 69, 67, 65, H, 69, H, 70, H, 73, H, 69, _];
  const HEAD_END = HEAD.slice(0, 48).concat([74, H, 72, 70, 69, 67, 65, 64, 62, H, H, H, H, _, _, _]);
  // Φόρμα: θέμα · θέμα (κλείσιμο) · σόλο 16 μέτρα · θέμα (κλείσιμο)
  const FORM = [
    { mel: HEAD, prog: PROG, inst: 'lead' }, { mel: HEAD_END, prog: PROG_END, inst: 'lead' },
    { mel: 'solo', prog: PROG, inst: 'vibes' }, { mel: 'solo', prog: PROG_END, inst: 'vibes' },
    { mel: HEAD_END, prog: PROG_END, inst: 'lead' }];
  const SCALE = [2, 4, 5, 7, 9, 10, 1]; // Ρε αρμονική ελάσσονα (με το Ντο♯ = χιτζάζ πάνω στο Λα)
  const RHY = ['xxxxxxxx', 'x-xx_xx-', '_xxxx-__', 'x--xxxx-', '__xxxxxx', 'xxx-_xx-', 'x-x-x-__', '_x-x-xx-'];
  const COMP = [[[0, 2], [3, 3]], [[2, 2], [5, 3]], [[0, 7]], [[3, 2], [6, 2]], [[1, 2], [4, 3]], [[0, 1], [3, 1], [7, 1]]];

  const TRACKS = {
    lobby: { bpm: 126, sw: 0.64, mel: 1, comp: 0.9, walk: true, ride: 'swing', kick: 0 },
    think: { bpm: 104, sw: 0.64, mel: 0, comp: 0.6, walk: false, ride: 'beat', kick: 0 },
    glenti: { bpm: 188, sw: 0.58, mel: 1, comp: 1, walk: true, ride: 'swing', kick: 0.18 }
  };

  const M = {
    ctx: null, bus: null, out: null, duckG: null, on: true, track: null, want: 'lobby', level: 0, hot: false,
    step: 0, beatT: 0, timer: null, _nb: null, bassPrev: 45, solo: { n: 69 },
    init(ctx) {
      if (this.ctx) return true;
      if (!ctx) return false;
      this.ctx = ctx;
      this.bus = ctx.createGain(); this.bus.gain.value = 0;
      this.duckG = ctx.createGain(); this.duckG.gain.value = 1;
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = 0.005; lim.release.value = 0.2;
      // λίγη «αίθουσα»: μικρή ηχώ για ζεστασιά
      const dl = ctx.createDelay(1); dl.delayTime.value = 0.19; const fb = ctx.createGain(); fb.gain.value = 0.22; const wet = ctx.createGain(); wet.gain.value = 0.18;
      const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2500;
      this.bus.connect(this.duckG); this.bus.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(wet); wet.connect(this.duckG);
      this.duckG.connect(lim); lim.connect(ctx.destination); this.out = lim;
      const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this._nb = nb;
      this.timer = setInterval(() => this.tick(), 30);
      this.level = -1; // να εφαρμοστεί η επόμενη set()
      return true;
    },
    // track: lobby | think | glenti | null (σιωπή) · level 0..1
    set(track, level, hot) {
      this.want = track; this.hot = !!hot;
      const lv = this.on && track ? level : 0;
      if (!this.ctx) { this.level = lv; return; }
      if (lv !== this.level) { this.level = lv; this.bus.gain.setTargetAtTime(lv * 0.24, this.ctx.currentTime, 0.6); }
    },
    duck(sec) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime; const gn = this.duckG.gain;
      gn.cancelScheduledValues(t); gn.setValueAtTime(gn.value, t); gn.setTargetAtTime(0.6, t, 0.08); gn.setTargetAtTime(1, t + Math.min(sec || 1.2, 3.5), 0.7);
    },
    T() { return TRACKS[this.track] || TRACKS.lobby; },
    beat() { const T = this.T(); return 60 / (T.bpm * (this.hot ? (this.track === 'glenti' ? 0.9 : 0.82) : 1)); },
    tick() {
      const ctx = this.ctx; if (!ctx || ctx.state !== 'running' || document.hidden) return;
      if (!this.level || this.level < 0) { this.track = null; return; }
      const now = ctx.currentTime;
      if (!this.track) { this.track = this.want; this.step = 0; this.beatT = now + 0.1; }
      if (this.beatT < now - 0.5) this.beatT = now + 0.05;
      for (;;) {
        const B = this.beat(); const odd = this.step % 2;
        const t = this.beatT + (odd ? B * this.T().sw : 0);
        if (t > now + 0.2) break;
        // αλλαγή κομματιού στην αρχή του επόμενου μέτρου, συνεχίζοντας από το ίδιο σημείο της αρμονίας
        if (this.want !== this.track && this.want && this.step % 8 === 0) this.track = this.want;
        this.play(this.step, t, B);
        if (odd) this.beatT += B;
        this.step = (this.step + 1) % (64 * FORM.length);
      }
    },
    play(step, t, B) {
      const T = this.T(); const hot = this.hot; const ctx = this.ctx;
      const sec = FORM[Math.floor(step / 64) % FORM.length]; const i = step % 64; const bar = Math.floor(i / 8); const slot = i % 8; const beatN = Math.floor(slot / 2);
      const prog = sec.prog[bar];
      // ποια συγχορδία ισχύει τώρα
      let acc = 0, cur = prog[0][0], left = 0;
      for (const [c, n] of prog) { if (beatN < acc + n) { cur = c; left = acc + n - beatN; break; } acc += n; }
      const nextBar = sec.prog[(bar + 1) % 8] || PROG[0];
      const nextChord = left > 1 ? cur : (prog.find((p, k) => k > prog.findIndex((q) => q[0] === cur)) || nextBar[0])[0];

      // ---- μπάσο ----
      if (slot % 2 === 0) {
        const c = CH[cur];
        if (T.walk) {
          const pos = beatN - acc;
          let m;
          if (pos === 0) m = c.r;
          else if (left === 1) { const nr = CH[nextChord].r; m = Math.random() < 0.7 ? nr + (Math.random() < 0.5 ? -1 : 1) : nr + 7; }
          else m = c.r + (Math.random() < 0.5 ? c.t3 : c.t5) + (Math.random() < 0.25 ? 12 : 0);
          while (m - this.bassPrev > 7) m -= 12; while (this.bassPrev - m > 7) m += 12;
          if (m < 33) m += 12; if (m > 52) m -= 12;
          this.bassPrev = m;
          this.bass(m, t, B * 0.92, hot ? 0.9 : 0.75);
        } else if (beatN === 0 || beatN === 2) {
          this.bass(beatN === 0 ? CH[cur].r : CH[cur].r + 7 - 12, t, B * 1.9, 0.6);
        }
      }
      // ---- Rhodes ----
      if (slot === 0) {
        const pats = prog.length > 1 ? [[[0, 3], [4, 3]], [[1, 2], [5, 2]]] : COMP;
        this._comp = T.mel ? pats[Math.floor(Math.random() * pats.length)] : [[0, 8]];
      }
      for (const [s0, len] of this._comp || []) if (s0 === slot) {
        const c = CH[cur]; const v = T.comp * (T.mel ? 0.16 : 0.12);
        c.v.forEach((m, k) => this.rhodes(m, t + k * 0.006, len * B / 2 * 0.95, v));
      }
      // ---- μελωδία / σόλο ----
      if (T.mel) {
        let n = null, len = 1;
        if (sec.mel === 'solo') {
          if (slot === 0) this._rhy = RHY[Math.floor(Math.random() * RHY.length)];
          const r = (this._rhy || 'xxxxxxxx')[slot];
          if (r === 'x') {
            len = 1; let k = slot + 1; while (k < 8 && this._rhy[k] === '-') { len++; k++; }
            n = this.soloNote(cur, slot % 2 === 0, bar === 7 && sec.prog === PROG_END);
          }
        } else {
          const v = sec.mel[i];
          if (typeof v === 'number') { n = v; let k = i + 1; while (sec.mel[k] === H) { len++; k++; } if (Math.random() < 0.08 && slot % 2 === 0) n = null; } // πότε πότε «αναπνέει»
        }
        if (n !== null) {
          const dur = len * B / 2 * 0.92;
          if (sec.inst === 'vibes') this.vibes(n, t, 0.32);
          else if (hot) this.trumpet(n, t, dur, 0.2);
          else this.clarinet(n, t, dur, 0.2);
        }
      } else if (slot === 0 && bar % 2 === 0 && Math.random() < 0.5) {
        // στο «think» μόνο μια σκόρπια νότα βιμπράφωνου
        this.vibes(CH[cur].v[Math.floor(Math.random() * CH[cur].v.length)] + 12, t + B, 0.08);
      }
      // ---- ντραμς ----
      const beat24 = slot === 2 || slot === 6;
      if (slot % 2 === 0) {
        this.ride(t, (beat24 ? 0.16 : 0.12) * (hot ? 0.7 : 1));
        this.brush(t, beat24 ? 0.06 : 0.035);
        if (T.kick) this.kick(t, T.kick);
      } else if (T.ride === 'swing' && (slot === 3 || slot === 7)) this.ride(t, 0.08 * (hot ? 0.7 : 1));
      if (beat24) { if (hot) this.snap(t, 0.28); else this.hat(t, 0.12); }
      if (T.bpm > 150 && slot % 2 === 1 && Math.random() < 0.18) this.brush(t, 0.04); // κουβέντα του ταμπούρου
    },
    soloNote(chord, strong, end) {
      const s = this.solo; const c = CH[chord];
      if (end) return 62 + (Math.random() < 0.5 ? 12 : 0);
      const tones = c.v.map((m) => m % 12);
      let n = s.n;
      const stepTo = (dir) => { let x = n; do { x += dir; } while (!SCALE.includes(((x % 12) + 12) % 12)); return x; };
      const r = Math.random();
      if (r < 0.15) n = n + (Math.random() < 0.5 ? -1 : 1) * (3 + Math.floor(Math.random() * 3));
      else n = stepTo(Math.random() < 0.5 ? -1 : 1);
      if (Math.random() < 0.25) n = stepTo(n > s.n ? 1 : -1);
      if (strong && !tones.includes(((n % 12) + 12) % 12)) { // στους δυνατούς χρόνους πάει σε νότα της συγχορδίας
        for (let d = 1; d < 4; d++) { if (tones.includes((n + d) % 12)) { n += d; break; } if (tones.includes(((n - d) % 12 + 12) % 12)) { n -= d; break; } }
      }
      while (n > 81) n -= 12; while (n < 60) n += 12;
      s.n = n; return n;
    },
    // ---------- όργανα ----------
    env(gn, t, a, p, d) { gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(p, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + a + d); },
    bass(m, t, d, v) { // κοντραμπάσο: χτύπημα δαχτύλου + στρογγυλός τόνος
      const ctx = this.ctx; const f = mtof(m);
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2; const g2 = ctx.createGain(); g2.gain.value = 0.25;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(this.hot ? 700 : 1100, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.25);
      const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.012); gn.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.12); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(gn); gn.connect(this.bus);
      o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05);
      this.noise(t, 'lowpass', 500, 1, v * 0.12, 0.03);
    },
    rhodes(m, t, d, v) { // ηλεκτρικό πιάνο (FM): καμπανιστό χτύπημα που μαλακώνει
      const ctx = this.ctx; const f = mtof(m);
      const car = ctx.createOscillator(); car.type = 'sine'; car.frequency.value = f;
      const mod = ctx.createOscillator(); mod.type = 'sine'; mod.frequency.value = f;
      const mg = ctx.createGain(); mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.35);
      mod.connect(mg); mg.connect(car.frequency);
      const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.006); gn.gain.exponentialRampToValueAtTime(v * 0.5, t + 0.3); gn.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.4, d) + 0.25);
      let last = gn;
      if (this.hot) { const tr = ctx.createGain(); tr.gain.value = 0.75; const l = ctx.createOscillator(); l.frequency.value = 4.5; const lg = ctx.createGain(); lg.gain.value = 0.25; l.connect(lg); lg.connect(tr.gain); gn.connect(tr); last = tr; l.start(t); l.stop(t + d + 0.7); }
      car.connect(gn); last.connect(this.bus);
      car.start(t); mod.start(t); car.stop(t + d + 0.7); mod.stop(t + d + 0.7);
    },
    clarinet(m, t, d, v) { // κλαρίνο: «γλίστρημα» στην αρχή, βιμπράτο που ανοίγει
      const ctx = this.ctx; const f = mtof(m);
      const o = ctx.createOscillator(); o.type = 'square';
      o.frequency.setValueAtTime(f * 0.965, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      const vib = ctx.createOscillator(); vib.frequency.value = 5.6; const vg = ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.4, d));
      vib.connect(vg); vg.connect(o.frequency);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; lp.Q.value = 1.5;
      const bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 1300; bp.gain.value = 5;
      const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.035); gn.gain.setValueAtTime(v * 0.85, t + Math.max(0.05, d - 0.06)); gn.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.08);
      o.connect(lp); lp.connect(bp); bp.connect(gn); gn.connect(this.bus);
      o.start(t); vib.start(t); o.stop(t + d + 0.12); vib.stop(t + d + 0.12);
      this.noise(t, 'bandpass', 2500, 2, v * 0.08, 0.05); // ανάσα
    },
    trumpet(m, t, d, v) { // βουβωμένη τρομπέτα (Καυτό)
      const ctx = this.ctx; const f = mtof(m - 12);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.98, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
      const vib = ctx.createOscillator(); vib.frequency.value = 5; const vg = ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.5, d)); vib.connect(vg); vg.connect(o.frequency);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2.2; bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(1400, t + 0.12);
      const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v * 1.4, t + 0.03); gn.gain.setValueAtTime(v * 1.2, t + Math.max(0.05, d - 0.05)); gn.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.08);
      o.connect(bp); bp.connect(gn); gn.connect(this.bus); o.start(t); vib.start(t); o.stop(t + d + 0.12); vib.stop(t + d + 0.12);
    },
    vibes(m, t, v) { // βιμπράφωνο με «μοτέρ»
      const ctx = this.ctx; const f = mtof(m);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const o4 = ctx.createOscillator(); o4.type = 'sine'; o4.frequency.value = f * 4; const g4 = ctx.createGain(); this.env(g4, t, 0.002, 0.35, 0.25);
      const gn = ctx.createGain(); this.env(gn, t, 0.003, v, 1.3);
      const mot = ctx.createGain(); mot.gain.value = 0.8; const l = ctx.createOscillator(); l.frequency.value = 5.2; const lg = ctx.createGain(); lg.gain.value = 0.2; l.connect(lg); lg.connect(mot.gain);
      o.connect(gn); o4.connect(g4); g4.connect(gn); gn.connect(mot); mot.connect(this.bus);
      o.start(t); o4.start(t); l.start(t); o.stop(t + 1.4); o4.stop(t + 1.4); l.stop(t + 1.4);
    },
    noise(t, type, f, q, v, d) {
      const ctx = this.ctx; const s = ctx.createBufferSource(); s.buffer = this._nb;
      const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const gn = ctx.createGain(); this.env(gn, t, 0.002, v, d);
      s.connect(fl); fl.connect(gn); gn.connect(this.bus); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
    },
    ride(t, v) { this.noise(t, 'bandpass', 5200, 8, v * 0.9, 0.4); this.noise(t, 'highpass', 9000, 0.8, v * 0.25, 0.06); },
    hat(t, v) { this.noise(t, 'highpass', 7000, 1, v, 0.035); },
    snap(t, v) { this.noise(t, 'bandpass', 2300, 5, v, 0.035); this.noise(t + 0.004, 'highpass', 6000, 1, v * 0.3, 0.02); },
    brush(t, v) { // βούρτσα: «σφύριγμα» με αργό attack
      const ctx = this.ctx; const s = ctx.createBufferSource(); s.buffer = this._nb;
      const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 3200; fl.Q.value = 0.7;
      const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t - 0.03); gn.gain.exponentialRampToValueAtTime(v, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      s.connect(fl); fl.connect(gn); gn.connect(this.bus); s.start(Math.max(0, t - 0.03), Math.random() * 0.5); s.stop(t + 0.2);
    },
    kick(t, v) {
      const ctx = this.ctx; const o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      const gn = ctx.createGain(); this.env(gn, t, 0.004, v, 0.2); o.connect(gn); gn.connect(this.bus); o.start(t); o.stop(t + 0.3);
    }
  };
  g.KF_MUSIC = M;
})(window);
