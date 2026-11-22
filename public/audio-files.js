// Ήχοι από αρχεία: ό,τι mp3/ogg/wav υπάρχει στους φακέλους public/audio/{sfx,music} παίζει αντί για τον συνθετικό ήχο.
// Όπου λείπει αρχείο, μένει ο ήχος που φτιάχνει το ίδιο το παιχνίδι. Έτσι αλλάζεις σιγά σιγά, ένα ένα.
//   sfx/pop.mp3, sfx/smash.mp3 …          (ίδια ονόματα με τα εφέ του παιχνιδιού)
//   music/lobby-day.mp3, music/lobby-night.mp3, music/think.mp3, music/glenti.mp3 …  (-day/-night προαιρετικό)
(function (g) {
  'use strict';
  const SND = g.KF_SND, MUS = g.KF_MUSIC, KF = g.KF || (g.KF = {});
  const have = { sfx: {}, music: {} };
  const bufs = {}, prefetched = {};
  let ready = false;
  fetch('/api/audio', { cache: 'no-store' }).then((r) => r.json()).then((j) => {
    for (const k of ['sfx', 'music']) (j[k] || []).forEach((f) => { have[k][f.replace(/\.(mp3|ogg|wav|m4a)$/i, '')] = '/audio/' + k + '/' + encodeURIComponent(f); });
    ready = true;
    if (SND && have.sfx.whoosh) preload(have.sfx.whoosh);
    if (MUS && MUS._want !== undefined) applyMusic();
  }).catch(() => {});

  function fetchAudio(url) {
    return fetch(url).then((r) => {
      if (!r.ok) throw new Error('Audio request failed (' + r.status + '): ' + url);
      return r.arrayBuffer();
    });
  }

  function preload(url) {
    if (prefetched[url]) return;
    prefetched[url] = fetchAudio(url).catch((e) => {
      console.warn('Could not preload audio:', e);
      return null;
    });
  }

  function load(url) {
    if (bufs[url]) return bufs[url];
    const ctx = SND && SND.ac(); if (!ctx) return Promise.resolve(null);
    const data = prefetched[url] || fetchAudio(url);
    bufs[url] = data.then((a) => a || fetchAudio(url)).then((a) => new Promise((res) => ctx.decodeAudioData(a, res, () => res(null)))).catch(() => null);
    return bufs[url];
  }

  // ---- εφέ ----
  const DUCKY = { sting: 1, drum: 1, applause: 1, cheer: 1, rattle: 1, buzzer: 1 };
  if (SND) {
    const orig = SND.play.bind(SND);
    SND.play = function (name, delay) {
      const url = ready && have.sfx[name];
      if (!url) return orig(name, delay);
      if (SND.muted) return;
      const ctx = SND.ac(); if (!ctx) return;
      load(url).then((b) => {
        if (!b) return orig(name, delay);
        const s = ctx.createBufferSource(); s.buffer = b; const gn = ctx.createGain();
        const volume = typeof SND.volume === 'number' ? SND.volume : 0.55;
        const scale = typeof SND.volumeScale === 'number' ? SND.volumeScale : 1;
        gn.gain.value = volume * scale;
        s.connect(gn); gn.connect(ctx.destination); s.start(ctx.currentTime + 0.01 + (delay || 0));
        // χαμηλώνουμε τη μουσική μόνο για τα «μεγάλα» εφέ (στινγκ, χειροκρότημα κ.λπ.), όχι για κάθε κλικ
        if (MUS && (DUCKY[name] || b.duration > 1.6)) MUS.duck((delay || 0) + Math.min(b.duration, 3.5));
      });
    };
  }

  // ---- μουσική ----
  let cur = null; // { key, el }
  let duckUntil = 0, duckT = null;
  function musicUrl(track, hot) {
    if (!track) return null;
    const side = hot ? 'night' : 'day';
    return have.music[track + '-' + side] || have.music[track] || (track === 'glenti' && have.music[side + '-tension']);
  }
  function applyMusic() {
    const url = ready && musicUrl(MUS._want, MUS._hot);
    const ducked = performance.now() < duckUntil;
    const vol = Math.max(0, Math.min(1, (MUS.on ? MUS._level : 0) || 0)) * 0.7 * (ducked ? 0.62 : 1);
    if (!url) { if (cur) fade(cur.el, 0, true); cur = null; MUS._fileOn = false; return origSet(MUS._want, MUS._level, MUS._hot); }
    MUS._fileOn = true; origSet(MUS._want, 0, MUS._hot); // ο συνθέτης σωπαίνει
    if (!cur || cur.url !== url) {
      if (cur) fade(cur.el, 0, true);
      const el = new Audio(url); el.loop = true; el.volume = 0; el.play().catch(() => {});
      cur = { url, el };
    }
    fade(cur.el, vol, false);
  }
  function fade(el, to, stop) {
    clearInterval(el._f);
    el._f = setInterval(() => {
      const v = el.volume + (to - el.volume) * (to < el.volume ? 0.22 : 0.09);
      if (Math.abs(v - to) < 0.01) { el.volume = to; clearInterval(el._f); if (stop) { el.pause(); el.src = ''; } } else el.volume = v;
    }, 50);
  }
  let origSet = null;
  if (MUS) {
    origSet = MUS.set.bind(MUS);
    MUS.set = function (track, level, hot) { MUS._want = track; MUS._level = level; MUS._hot = !!hot; applyMusic(); };
    const origDuck = MUS.duck.bind(MUS);
    // απαλό χαμήλωμα: ένας στόχος (όχι πολλαπλασιασμός σε κάθε εφέ), ομαλό fade κάτω και πάνω
    MUS.duck = function (sec) {
      if (!MUS._fileOn) return origDuck(sec);
      const ms = (sec || 1.2) * 1000; duckUntil = Math.max(duckUntil, performance.now() + ms);
      applyMusic(); clearTimeout(duckT); duckT = setTimeout(() => applyMusic(), duckUntil - performance.now() + 30);
    };
  }

  KF.audioHave = have;
})(window);
