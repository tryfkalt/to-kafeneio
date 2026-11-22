// Τα νέα παιχνίδια: Τριβιαδόρικο, Πόσα;, Τι Λέει η Παρέα, Ο Καλύτερος Ψεύτης, Θολή Εικόνα, Ζωγράφισε.
// Κάθε φάση δηλώνει: next (τι γίνεται όταν τελειώσει ο χρόνος), need (ποιοι πρέπει να απαντήσουν για να
// προχωρήσουμε νωρίτερα), chair (τι δείχνει η καρέκλα), host/player (τι στέλνουμε στην TV / στο κινητό) και act.
'use strict';

module.exports = function (X) {
  const { setPhase, D, pick, shuffle, live, byId, takeContent, takeCustom, bank, addPts, scoresPhase, fx, cleanText, now } = X;
  const G = () => X.G;
  const active = () => G().players.filter((p) => p.kind && live(p));
  const seated = () => G().players.filter((p) => p.kind);
  const stat = (id, k, n) => { const p = byId(id); if (p) p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
  const r10 = (n) => Math.round(n / 10) * 10;
  // Πόσο από τον χρόνο της φάσης έχει περάσει (0…1). Η παύση «παγώνει» το ρολόι.
  const elapsed = () => {
    const g = G(); if (!g.total) return 1;
    const left = g.paused ? g.pausedLeft : Math.max(0, g.deadline - now());
    return Math.min(1, Math.max(0, 1 - left / (g.total * 1000)));
  };
  const spd = (s) => Math.max(2, Math.round(s * (X.SPEED || 1)));

  // ---------- σύγκριση λέξεων: ελληνικά, greeklish, τόνοι, άρθρα, μικρά τυπογραφικά ----------
  const GR = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: '8', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'i', φ: 'f', χ: 'x', ψ: 'ps', ω: 'o' };
  function canon(s) {
    let t = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/αυ/g, 'αβ').replace(/ευ/g, 'εβ').replace(/au/g, 'av').replace(/eu/g, 'ev');
    let o = ''; for (const ch of t) o += GR[ch] !== undefined ? GR[ch] : ch;
    o = o.replace(/th/g, '8').replace(/ch/g, 'x').replace(/[^a-z0-9]+/g, ' ').trim();
    o = o.replace(/^(o|i|to|ta|oi|ena|enas|mia|ton|tin|ti|tis|tous|enan)\s+/, '');
    o = o.replace(/\s+/g, '');
    o = o.replace(/h/g, 'i').replace(/w/g, 'o').replace(/y/g, 'i').replace(/u/g, 'i').replace(/c/g, 'k').replace(/q/g, 'k');
    o = o.replace(/mp/g, 'b').replace(/nt/g, 'd').replace(/gk/g, 'g').replace(/gg/g, 'g');
    o = o.replace(/ei/g, 'i').replace(/oi/g, 'i').replace(/ai/g, 'e').replace(/ks/g, 'x');
    o = o.replace(/(.)\1+/g, '$1');
    return o;
  }
  function lev(a, b) {
    if (a === b) return 0; if (!a.length) return b.length; if (!b.length) return a.length;
    if (Math.abs(a.length - b.length) > 3) return 9;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  const tol = (L) => (L >= 9 ? 2 : L >= 5 ? 1 : 0);
  const sameWord = (ca, cb) => !!ca && !!cb && (ca === cb || lev(ca, cb) <= tol(Math.min(ca.length, cb.length)));
  function matchWord(guess, alts) {
    const cg = canon(guess); if (!cg) return { right: false, near: false };
    let near = false;
    for (const w of alts) {
      const cw = canon(w); if (!cw) continue;
      if (sameWord(cg, cw)) return { right: true };
      if (cw.length >= 4 && cg.includes(cw) && cg.length <= cw.length + 10) return { right: true };
      const d = lev(cg, cw);
      if (d <= (cw.length >= 6 ? 3 : 2) || (cg.length >= 3 && cw.startsWith(cg) && cg.length >= cw.length * 0.5)) near = true;
    }
    return { right: false, near };
  }
  X.canon = canon; X.matchWord = matchWord;

  const MG = {}, MGP = {};

  // =====================================================================
  // Τριβιαδόρικο: 5 ερωτήσεις, πόντοι ταχύτητας, σερί, και ένα «κάρφωμα» (παγώνει κάποιον για 4″)
  // =====================================================================
  const QZ = { base: 300, speed: 700, streak: 100, freeze: 4000, n: 5 };
  MG.quiz = {
    start(r) {
      r.qs = [];
      for (let i = 0; i < QZ.n; i++) { const hard = G().mode === 'hot' ? i >= 3 : i >= 1; const q = hard && X.CONTENT.quizHard ? takeContent('quizHard', bank('quizHard')) : takeContent('quiz', bank('quiz')); const ch = shuffle(q[1]); r.qs.push({ q: q[0], ch, ok: ch.indexOf(q[1][0]) }); }
      r.qi = 0; r.streak = {}; r.karf = {};
      qzStart(r);
    }
  };
  function qzStart(r) { r.ans = {}; r.gain = {}; r.frozen = {}; r.karfLog = []; setPhase('qz_q', D('qz_q')); }
  MGP.qz_q = {
    next(r) {
      const Q = r.qs[r.qi]; let fast = null;
      for (const p of seated()) {
        const a = r.ans[p.id];
        if (a && a.c === Q.ok) {
          const st = (r.streak[p.id] || 0) + 1; r.streak[p.id] = st;
          const pts = r10(QZ.base + QZ.speed * (1 - a.f)) + Math.min(3, st - 1) * QZ.streak;
          r.gain[p.id] = pts; addPts(p.id, pts); stat(p.id, 'quizRight');
          if (!fast || a.f < r.ans[fast].f) fast = p.id;
        } else r.streak[p.id] = 0;
      }
      r.fast = fast;
      setPhase('qz_a', D('qz_a'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.ans) }),
    chair: (r, p, s) => s(!!r.ans[p.id]),
    host(r, p) {
      const Q = r.qs[r.qi];
      Object.assign(p, { q: Q.q, ch: Q.ch, idx: r.qi + 1, count: r.qs.length, done: Object.keys(r.ans), karf: r.karfLog.slice(-4),
        frozen: Object.entries(r.frozen).filter(([, f]) => f.until > now()).map(([id, f]) => ({ id, by: f.by, ms: f.until - now() })) });
    },
    player(r, p, me) {
      const Q = r.qs[r.qi]; const fz = r.frozen[me.id];
      Object.assign(p, { q: Q.q, ch: Q.ch, idx: r.qi + 1, count: r.qs.length, mine: r.ans[me.id] ? r.ans[me.id].c : null, streak: r.streak[me.id] || 0,
        frozenMs: fz && fz.until > now() ? fz.until - now() : 0, frozenBy: fz ? fz.by : null, karfUsed: r.karf[me.id] || null,
        targets: active().filter((x) => x.id !== me.id && !r.ans[x.id] && !(r.frozen[x.id] && r.frozen[x.id].until > now())).map((x) => x.id) });
    },
    act(r, me, t, b) {
      if (t === 'qans') {
        if (r.ans[me.id]) return { err: 'already', code: 409 };
        const fz = r.frozen[me.id]; if (fz && fz.until > now()) return { err: 'Σε κάρφωσαν! Περίμενε λίγο…', code: 409 };
        const c = Number(b.c); if (!Number.isInteger(c) || c < 0 || c > 3) return { err: '', code: 400 };
        r.ans[me.id] = { c, f: elapsed() }; fx({ type: 'done', id: me.id }); return {};
      }
      if (t === 'karf') {
        if (r.karf[me.id]) return { err: 'Το κάρφωμα το έκανες ήδη σε αυτόν τον γύρο.', code: 409 };
        const tg = byId(b.target);
        if (!tg || !tg.kind || tg.id === me.id) return { err: '', code: 400 };
        if (r.ans[tg.id]) return { err: 'Πρόλαβε κι απάντησε!', code: 409 };
        if (r.frozen[tg.id] && r.frozen[tg.id].until > now()) return { err: 'Είναι ήδη καρφωμένος!', code: 409 };
        r.karf[me.id] = tg.id; r.frozen[tg.id] = { until: now() + QZ.freeze, by: me.id }; r.karfLog.push({ by: me.id, target: tg.id });
        stat(me.id, 'karf');
        fx({ type: 'kar', id: me.id, target: tg.id });
        const seq = G().seq; X.later(() => { if (G().seq === seq) X.broadcast(); }, QZ.freeze + 80);
        return {};
      }
    }
  };
  MGP.qz_a = {
    next(r) { r.qi++; if (r.qi < r.qs.length) return qzStart(r); scoresPhase(); },
    host(r, p) {
      const Q = r.qs[r.qi]; const picks = [[], [], [], []];
      Object.entries(r.ans).forEach(([id, a]) => picks[a.c].push(id));
      Object.assign(p, { q: Q.q, ch: Q.ch, ok: Q.ok, idx: r.qi + 1, count: r.qs.length, picks, gain: r.gain, streak: r.streak, fast: r.fast });
    },
    player(r, p, me) {
      const Q = r.qs[r.qi]; const a = r.ans[me.id];
      Object.assign(p, { q: Q.q, okText: Q.ch[Q.ok], mine: a ? a.c : null, right: !!a && a.c === Q.ok, gain: r.gain[me.id] || 0, streak: r.streak[me.id] || 0, fast: r.fast === me.id, idx: r.qi + 1, count: r.qs.length });
    }
  };

  // =====================================================================
  // Πόσα;: ο πιο κοντινός αριθμός. Μία ερώτηση «Πόσοι από εμάς…» με κρυφό ναι/όχι πρώτα.
  // =====================================================================
  const PS = { exact: 1000, tiers: [500, 250, 100] };
  MG.posa = {
    start(r) {
      const list = bank('posa'); const F = [], Gq = [];
      for (let k = 0; k < 60 && (F.length < 2 || Gq.length < 1); k++) {
        const it = takeContent('posa', list);
        if (it[0] === 'F' && F.length < 2 && !F.includes(it)) F.push(it);
        if (it[0] === 'G' && Gq.length < 1) Gq.push(it);
      }
      const items = F.map((x) => ({ kind: 'F', q: x[1], ans: x[2], unit: x[3] || '' }));
      if (Gq.length && active().length >= 3) items.splice(1, 0, { kind: 'G', pq: Gq[0][1], q: Gq[0][2], ans: null, unit: '' });
      r.items = items; r.ii = 0;
      psStart(r);
    }
  };
  function psStart(r) {
    const it = r.items[r.ii]; r.guess = {}; r.poll = {}; r.res = null;
    if (it.kind === 'G') setPhase('ps_poll', D('ps_poll')); else setPhase('ps_q', D('ps_q'));
  }
  MGP.ps_poll = {
    next(r) {
      const it = r.items[r.ii]; const v = Object.values(r.poll);
      it.n = v.length; it.ans = v.filter(Boolean).length;
      if (!it.n) { r.ii++; if (r.ii < r.items.length) return psStart(r); return scoresPhase(); }
      setPhase('ps_q', D('ps_q'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.poll) }),
    chair: (r, p, s) => s(r.poll[p.id] !== undefined),
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { pq: it.pq, done: Object.keys(r.poll), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, { pq: it.pq, mine: r.poll[me.id] === undefined ? null : r.poll[me.id], idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'poll') return;
      if (r.poll[me.id] !== undefined) return { err: 'already', code: 409 };
      r.poll[me.id] = !!b.v; fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.ps_q = {
    next(r) {
      const it = r.items[r.ii];
      const g = Object.entries(r.guess).map(([id, v]) => ({ id, v, d: Math.abs(v - it.ans) }));
      const ds = [...new Set(g.map((x) => x.d))].sort((a, b) => a - b);
      g.forEach((x) => {
        const rank = ds.indexOf(x.d);
        x.rank = rank + 1;
        x.pts = rank === 0 && x.d === 0 ? PS.exact : (PS.tiers[rank] || 0);
        if (x.pts) addPts(x.id, x.pts);
        if (x.d === 0) stat(x.id, 'exact');
      });
      g.sort((a, b) => a.d - b.d);
      r.res = g;
      setPhase('ps_a', D('ps_a'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.guess) }),
    chair: (r, p, s) => s(r.guess[p.id] !== undefined),
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { q: it.q, unit: it.unit, isG: it.kind === 'G', n: it.n || 0, done: Object.keys(r.guess), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, { q: it.q, unit: it.unit, isG: it.kind === 'G', n: it.n || 0, mine: r.guess[me.id] === undefined ? null : r.guess[me.id], idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'num') return;
      if (r.guess[me.id] !== undefined) return { err: 'already', code: 409 };
      const raw = String(b.v === undefined ? '' : b.v).replace(/[\s.,'’]/g, '');
      if (!/^\d{1,10}$/.test(raw)) return { err: 'Γράψε έναν αριθμό (μόνο ψηφία).', code: 400 };
      const v = Math.min(9999999999, Number(raw));
      r.guess[me.id] = v; fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.ps_a = {
    next(r) { r.ii++; if (r.ii < r.items.length) return psStart(r); scoresPhase(); },
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { q: it.q, unit: it.unit, ans: it.ans, isG: it.kind === 'G', n: it.n || 0, res: r.res || [], idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) {
      const it = r.items[r.ii]; const x = (r.res || []).find((y) => y.id === me.id);
      Object.assign(p, { q: it.q, unit: it.unit, ans: it.ans, isG: it.kind === 'G', mine: x ? x.v : null, pts: x ? x.pts : 0, rank: x ? x.rank : 0, d: x ? x.d : null, idx: r.ii + 1, count: r.items.length });
    }
  };

  // =====================================================================
  // Τι Λέει η Παρέα: γράψε ό,τι θα γράψουν οι περισσότεροι. Ο μοναχικός γίνεται «μαύρο πρόβατο».
  // =====================================================================
  const CR = { herd: 300, sheep: 100, n: 3 };
  MG.crowd = {
    start(r) {
      r.items = []; for (let i = 0; i < CR.n; i++) r.items.push((takeCustom && takeCustom('crowd')) || takeContent('crowd', bank('crowd')));
      r.ii = 0; crStart(r);
    }
  };
  function crStart(r) { r.ans = {}; r.res = null; setPhase('cr_q', D('cr_q')); }
  function herd(ans) {
    const groups = [];
    Object.entries(ans).forEach(([id, text]) => {
      const k = canon(text); if (!k) return;
      let g = groups.find((x) => x.key === k) || groups.find((x) => sameWord(x.key, k));
      if (!g) { g = { key: k, ids: [], texts: {} }; groups.push(g); }
      g.ids.push(id); g.texts[text] = (g.texts[text] || 0) + 1;
    });
    groups.forEach((g) => { g.text = Object.entries(g.texts).sort((a, b) => b[1] - a[1])[0][0]; delete g.texts; });
    groups.sort((a, b) => b.ids.length - a.ids.length);
    return groups;
  }
  MGP.cr_q = {
    next(r) {
      const groups = herd(r.ans); const pts = {};
      const max = groups.length ? groups[0].ids.length : 0;
      groups.forEach((g) => { g.win = max >= 2 && g.ids.length === max; if (g.win) g.ids.forEach((id) => { pts[id] = CR.herd; addPts(id, CR.herd); stat(id, 'herd'); }); });
      const singles = groups.filter((g) => g.ids.length === 1);
      let sheep = null;
      if (singles.length === 1 && Object.keys(r.ans).length >= 3 && max >= 2) {
        sheep = singles[0].ids[0]; singles[0].sheep = true;
        const p = byId(sheep); const loss = p ? Math.min(CR.sheep, p.score) : 0;
        if (loss) { p.score -= loss; pts[sheep] = -loss; }
        stat(sheep, 'sheep');
      }
      r.res = { groups: groups.map((g) => ({ text: g.text, ids: g.ids, win: !!g.win, sheep: !!g.sheep })), pts, sheep };
      setPhase('cr_a', D('cr_a'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.ans) }),
    chair: (r, p, s) => s(r.ans[p.id] !== undefined),
    host(r, p) { Object.assign(p, { prompt: r.items[r.ii], done: Object.keys(r.ans), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { Object.assign(p, { prompt: r.items[r.ii], done: r.ans[me.id] !== undefined, mine: r.ans[me.id] || '', max: 30, idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'herd') return;
      if (r.ans[me.id] !== undefined) return { err: 'already', code: 409 };
      const text = cleanText(b.text, 30); if (!text || !canon(text)) return { err: 'Γράψε κάτι πρώτα.', code: 400 };
      r.ans[me.id] = text; fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.cr_a = {
    next(r) { r.ii++; if (r.ii < r.items.length) return crStart(r); scoresPhase(); },
    host(r, p) { Object.assign(p, { prompt: r.items[r.ii], res: r.res, herdPts: CR.herd, idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) {
      const g = r.res.groups.find((x) => x.ids.includes(me.id));
      Object.assign(p, { prompt: r.items[r.ii], mine: r.ans[me.id] || null, size: g ? g.ids.length : 0, win: !!(g && g.win), sheep: r.res.sheep === me.id, pts: r.res.pts[me.id] || 0, top: r.res.groups[0] ? r.res.groups[0].text : null, idx: r.ii + 1, count: r.items.length });
    }
  };

  // =====================================================================
  // Ο Καλύτερος Ψεύτης: γράψε ένα πειστικό ψέμα για το κενό, μετά βρες την αλήθεια.
  // =====================================================================
  const LR = { truth: 500, fool: 250, minOpts: 5 };
  MG.liar = {
    start(r) {
      const n = active().length > 6 ? 2 : 3;
      r.items = []; for (let i = 0; i < n; i++) { const f = takeContent('liar', bank('liar')); r.items.push({ fact: f[0], truth: f[1], pan: f[2] || [] }); }
      r.ii = 0; lrStart(r);
    }
  };
  function lrStart(r) { r.lies = {}; r.picks = {}; r.opts = []; r.reveal = null; setPhase('lr_write', D('lr_write')); }
  MGP.lr_write = {
    next(r) {
      const it = r.items[r.ii]; const opts = []; const ct = canon(it.truth);
      Object.entries(r.lies).forEach(([id, text]) => {
        const k = canon(text);
        let o = opts.find((x) => x.k === k);
        if (!o) { o = { k, text, ids: [], kind: 'lie' }; opts.push(o); }
        o.ids.push(id);
      });
      opts.push({ k: ct, text: it.truth, ids: [], kind: 'truth' });
      for (const pl of shuffle(it.pan)) {
        if (opts.length >= LR.minOpts) break;
        const k = canon(pl); if (opts.some((x) => sameWord(x.k, k))) continue;
        opts.push({ k, text: pl, ids: [], kind: 'pan' });
      }
      r.opts = shuffle(opts).map((o, i) => Object.assign(o, { key: 'o' + i }));
      setPhase('lr_pick', D('lr_pick'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.lies) }),
    chair: (r, p, s) => s(r.lies[p.id] !== undefined),
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { fact: it.fact, done: Object.keys(r.lies), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, { fact: it.fact, done: r.lies[me.id] !== undefined, mine: r.lies[me.id] || '', max: 30, idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'lie') return;
      if (r.lies[me.id] !== undefined) return { err: 'already', code: 409 };
      const text = cleanText(b.text, 30); if (!text || !canon(text)) return { err: 'Γράψε κάτι πρώτα.', code: 400 };
      if (sameWord(canon(text), canon(r.items[r.ii].truth))) return { err: 'Αυτή είναι η αλήθεια! Γράψε ένα ψέμα.', code: 400 };
      r.lies[me.id] = text; fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.lr_pick = {
    next(r) {
      const gain = {}; const add = (id, n) => { gain[id] = (gain[id] || 0) + n; addPts(id, n); };
      r.opts.forEach((o) => { o.pickers = Object.keys(r.picks).filter((id) => r.picks[id] === o.key); });
      r.opts.forEach((o) => {
        if (o.kind === 'truth') o.pickers.forEach((id) => { add(id, LR.truth); stat(id, 'truth'); });
        if (o.kind === 'lie' && o.pickers.length) o.ids.forEach((id) => { add(id, LR.fool * o.pickers.length); stat(id, 'fooled', o.pickers.length); });
      });
      const shown = r.opts.filter((o) => o.kind !== 'truth' && o.pickers.length).sort((a, b) => (a.kind === 'pan') - (b.kind === 'pan') || a.pickers.length - b.pickers.length);
      shown.push(r.opts.find((o) => o.kind === 'truth'));
      r.reveal = shown; r.gain = gain;
      const step = 3.4;
      setPhase('lr_a', spd(3 + step * shown.length + 4), true);
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.picks) }),
    chair: (r, p, s) => s(r.picks[p.id] !== undefined),
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { fact: it.fact, opts: r.opts.map((o) => ({ key: o.key, text: o.text })), done: Object.keys(r.picks), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, { fact: it.fact, opts: r.opts.map((o) => ({ key: o.key, text: o.text, own: o.ids.includes(me.id) })), mine: r.picks[me.id] || null, idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'pickopt') return;
      if (r.picks[me.id]) return { err: 'already', code: 409 };
      const o = r.opts.find((x) => x.key === b.key);
      if (!o) return { err: '', code: 400 };
      if (o.ids.includes(me.id)) return { err: 'Αυτό είναι το δικό σου ψέμα!', code: 400 };
      r.picks[me.id] = o.key; fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.lr_a = {
    next(r) { r.ii++; if (r.ii < r.items.length) return lrStart(r); scoresPhase(); },
    host(r, p) {
      const it = r.items[r.ii];
      Object.assign(p, { fact: it.fact, truth: it.truth, step: 3.4, gain: r.gain, truthPts: LR.truth, foolPts: LR.fool,
        reveal: r.reveal.map((o) => ({ text: o.text, kind: o.kind, ids: o.ids, pickers: o.pickers })), idx: r.ii + 1, count: r.items.length });
    },
    player(r, p, me) {
      const it = r.items[r.ii]; const mine = r.opts.find((o) => o.key === r.picks[me.id]); const own = r.opts.find((o) => o.ids.includes(me.id));
      Object.assign(p, { fact: it.fact, truth: it.truth, gain: r.gain[me.id] || 0, picked: mine ? mine.kind : null, fooled: own ? own.pickers.length : 0, wrote: !!own, idx: r.ii + 1, count: r.items.length });
    }
  };

  // =====================================================================
  // Θολή Εικόνα: η εικόνα ξεσκεπάζεται κομμάτι-κομμάτι στην TV. Μία απάντηση· όσο νωρίτερα, τόσο περισσότεροι πόντοι.
  // =====================================================================
  const PC = { base: 200, speed: 800, n: 4, tiles: 40 };
  const pcShown = (f) => Math.min(1, 0.08 + f / 0.88); // πόσο έχει ξεσκεπαστεί (ίδιος τύπος και στην TV)
  MG.pic = {
    start(r) {
      const photos = (X.photos ? X.photos() : []).map((ph) => ({ photo: ph.file, name: ph.name }));
      const builtin = bank('pics').map((x) => ({ key: x[0], name: x[1] }));
      const pNames = [...new Set(photos.map((x) => x.name))];
      const bNames = [...new Set(builtin.map((x) => x.name).concat(X.CONTENT.pics.normal.map((x) => x[1])))];
      // οι φωτογραφίες της παρέας (φάκελος photos/): μέχρι οι μισές εικόνες του γύρου
      const want = Math.min(Math.floor(PC.n / 2), pNames.length);
      r.items = []; const usedNames = new Set();
      const add = (it, pool) => {
        if (usedNames.has(it.name)) return; usedNames.add(it.name);
        let wrong = shuffle(pool.filter((n) => n !== it.name)).slice(0, 3);
        if (wrong.length < 3) wrong = wrong.concat(shuffle(bNames.filter((n) => n !== it.name && !wrong.includes(n))).slice(0, 3 - wrong.length));
        const ch = shuffle([it.name].concat(wrong));
        r.items.push({ key: it.key || null, photo: it.photo || null, name: it.name, ch, ok: ch.indexOf(it.name) });
      };
      for (let k = 0; k < 20 && r.items.length < want; k++) add(takeContent('picph:' + photos.length, photos), pNames.length >= 4 ? pNames : pNames.concat(bNames));
      for (let k = 0; k < 30 && r.items.length < PC.n; k++) add(takeContent('pic', builtin), bNames);
      r.items = shuffle(r.items);
      r.ii = 0; pcStart(r);
    }
  };
  function pcStart(r) { r.ans = {}; r.gain = {}; r.order = shuffle(Array.from({ length: PC.tiles }, (_, i) => i)); setPhase('pc_q', D('pc_q')); }
  const pcSrc = (it) => (it.photo ? { photo: '/photos/' + encodeURIComponent(it.photo) } : { key: it.key });
  MGP.pc_q = {
    next(r) {
      const it = r.items[r.ii]; let fast = null;
      Object.entries(r.ans).forEach(([id, a]) => {
        if (a.c !== it.ok) return;
        const pts = r10(PC.base + PC.speed * (1 - pcShown(a.f)));
        r.gain[id] = pts; addPts(id, pts); stat(id, 'picRight');
        if (!fast || a.f < r.ans[fast].f) fast = id;
      });
      r.fast = fast;
      setPhase('pc_a', D('pc_a'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.ans) }),
    chair: (r, p, s) => s(!!r.ans[p.id]),
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, pcSrc(it), { ch: it.ch, order: r.order, tiles: PC.tiles, done: Object.keys(r.ans), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, { ch: it.ch, mine: r.ans[me.id] ? r.ans[me.id].c : null, idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'pans') return;
      if (r.ans[me.id]) return { err: 'already', code: 409 };
      const c = Number(b.c); if (!Number.isInteger(c) || c < 0 || c >= r.items[r.ii].ch.length) return { err: '', code: 400 };
      r.ans[me.id] = { c, f: elapsed() }; fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.pc_a = {
    next(r) { r.ii++; if (r.ii < r.items.length) return pcStart(r); scoresPhase(); },
    host(r, p) {
      const it = r.items[r.ii]; const picks = it.ch.map(() => []);
      Object.entries(r.ans).forEach(([id, a]) => picks[a.c] && picks[a.c].push(id));
      Object.assign(p, pcSrc(it), { name: it.name, ch: it.ch, ok: it.ok, picks, gain: r.gain, fast: r.fast, idx: r.ii + 1, count: r.items.length });
    },
    player(r, p, me) { const it = r.items[r.ii]; const a = r.ans[me.id]; Object.assign(p, { name: it.name, mine: a ? a.c : null, right: !!a && a.c === it.ok, gain: r.gain[me.id] || 0, fast: r.fast === me.id, idx: r.ii + 1, count: r.items.length }); }
  };

  // =====================================================================
  // Ζωγράφισε: ένας ζωγραφίζει στο κινητό, η TV δείχνει ζωντανά, οι άλλοι μαντεύουν γράφοντας.
  // =====================================================================
  const DR = { turns: 3, guess: [500, 400, 300, 250, 200], min: 150, artist: 100, artistMax: 600, maxPts: 30000, maxStrokes: 800 };
  const PAL = ['#1E130C', '#F7F3EA', '#D8353B', '#2F6FD0', '#2E9C78', '#F5C04A', '#E0603D', '#8C6FE0', '#A0673F', '#F08AA8'];
  const WID = [6, 14, 30, 60];
  MG.draw = {
    start(r) {
      const g = G(); g.drawn = g.drawn || {};
      const cand = shuffle(active()).sort((a, b) => (g.drawn[a.id] || 0) - (g.drawn[b.id] || 0));
      r.turns = cand.slice(0, Math.min(DR.turns, cand.length)).map((p) => p.id);
      r.ti = 0; drStart(r);
    }
  };
  function drStart(r) {
    while (r.ti < r.turns.length && !(byId(r.turns[r.ti]) && byId(r.turns[r.ti]).connected)) r.ti++;
    if (r.ti >= r.turns.length) return scoresPhase();
    const g = G(); const a = r.turns[r.ti];
    g.drawn[a] = (g.drawn[a] || 0) + 1;
    r.artist = a; r.word = String(takeContent('draw', bank('draw'))).split('|');
    r.strokes = []; r.npts = 0; r.got = {}; r.feed = []; r.lastGuess = {}; r.mine = {}; r.artistPts = 0;
    setPhase('dr_draw', D('dr_draw'));
  }
  const mask = (w) => Array.from(w).map((c) => (/\s/.test(c) ? ' ' : /[\p{L}\p{N}]/u.test(c) ? '_' : c)).join('');
  const guessers = () => active().filter((p) => p.id !== G().r.artist);
  MGP.dr_draw = {
    next(r) {
      const n = Object.keys(r.got).length;
      r.artistPts = Math.min(DR.artistMax, n * DR.artist);
      if (r.artistPts) { addPts(r.artist, r.artistPts); stat(r.artist, 'drawGot', n); }
      setPhase('dr_a', D('dr_a'));
    },
    need: () => ({ need: guessers(), have: Object.keys(G().r.got) }),
    chair: (r, p, s) => (p.id === r.artist ? 'typing' : s(!!r.got[p.id])),
    host(r, p) {
      Object.assign(p, { artist: r.artist, mask: mask(r.word[0]), strokes: r.strokes, feed: r.feed.slice(-9), got: Object.keys(r.got).sort((a, b) => r.got[a].order - r.got[b].order), idx: r.ti + 1, count: r.turns.length });
    },
    player(r, p, me) {
      const isA = me.id === r.artist;
      Object.assign(p, { artist: r.artist, isArtist: isA, idx: r.ti + 1, count: r.turns.length, mask: mask(r.word[0]), nGot: Object.keys(r.got).length });
      if (isA) Object.assign(p, { word: r.word[0], strokes: r.strokes, pal: PAL, wid: WID });
      else Object.assign(p, { got: r.got[me.id] ? r.got[me.id].pts : 0, tries: (r.mine[me.id] || []).slice(-4) });
    },
    act(r, me, t, b) {
      if (t === 'stroke') {
        if (me.id !== r.artist) return { err: '', code: 403 };
        if (b.op === 'clear') { r.strokes = []; r.npts = 0; fx({ type: 'draw', op: 'clear' }); return { quiet: true }; }
        if (b.op === 'undo') { const s = r.strokes.pop(); if (s) r.npts -= s.p.length / 2; fx({ type: 'draw', op: 'undo' }); return { quiet: true }; }
        if (b.op !== 'add') return { err: '', code: 400 };
        const id = String(b.id || '').slice(0, 16); const pts = Array.isArray(b.p) ? b.p.slice(0, 600) : [];
        if (!id || pts.length < 2) return { err: '', code: 400 };
        if (r.npts > DR.maxPts) return { err: 'Γέμισε ο καμβάς!', code: 409 };
        const clean = [];
        for (let i = 0; i + 1 < pts.length; i += 2) { clean.push(Math.max(0, Math.min(1000, Math.round(Number(pts[i]) || 0))), Math.max(0, Math.min(750, Math.round(Number(pts[i + 1]) || 0)))); }
        let s = r.strokes.find((x) => x.id === id);
        if (!s) {
          if (r.strokes.length >= DR.maxStrokes) return { err: 'Γέμισε ο καμβάς!', code: 409 };
          s = { id, c: PAL.includes(b.c) ? b.c : PAL[0], w: WID.includes(Number(b.w)) ? Number(b.w) : WID[1], p: [] };
          r.strokes.push(s);
        }
        s.p.push(...clean); r.npts += clean.length / 2;
        fx({ type: 'draw', op: 'add', s: { id: s.id, c: s.c, w: s.w, p: clean } });
        return { quiet: true };
      }
      if (t === 'dguess') {
        if (me.id === r.artist) return { err: '', code: 403 };
        if (r.got[me.id]) return { err: 'already', code: 409 };
        const t0 = now(); if (r.lastGuess[me.id] && t0 - r.lastGuess[me.id] < 300) return { err: 'Πιο σιγά!', code: 429, quiet: true };
        r.lastGuess[me.id] = t0;
        const text = cleanText(b.text, 30); if (!text || !canon(text)) return { err: 'Γράψε κάτι πρώτα.', code: 400 };
        const m = matchWord(text, r.word);
        if (m.right) {
          const order = Object.keys(r.got).length;
          const pts = DR.guess[order] || DR.min;
          r.got[me.id] = { pts, order }; addPts(me.id, pts); stat(me.id, 'drawRight');
          r.feed.push({ id: me.id, ok: true });
          fx({ type: 'guessed', id: me.id });
          return { data: { right: true, pts } };
        }
        r.feed.push({ id: me.id, text, near: !!m.near });
        if (r.feed.length > 30) r.feed.splice(0, r.feed.length - 30);
        (r.mine[me.id] = r.mine[me.id] || []).push({ text, near: !!m.near });
        fx({ type: 'dg', id: me.id });
        return { data: { right: false, near: !!m.near } };
      }
    }
  };
  MGP.dr_a = {
    next(r) { r.ti++; drStart(r); },
    host(r, p) {
      Object.assign(p, { artist: r.artist, word: r.word[0], strokes: r.strokes, got: Object.keys(r.got).sort((a, b) => r.got[a].order - r.got[b].order).map((id) => ({ id, pts: r.got[id].pts })), artistPts: r.artistPts, idx: r.ti + 1, count: r.turns.length });
    },
    player(r, p, me) {
      Object.assign(p, { artist: r.artist, isArtist: me.id === r.artist, word: r.word[0], gain: me.id === r.artist ? r.artistPts : (r.got[me.id] ? r.got[me.id].pts : 0), right: !!r.got[me.id], nGot: Object.keys(r.got).length, idx: r.ti + 1, count: r.turns.length });
    }
  };

  const DUR = { qz_q: 15, qz_a: 7, ps_poll: 15, ps_q: 25, ps_a: 10, cr_q: 35, cr_a: 9, lr_write: 45, lr_pick: 25, pc_q: 25, pc_a: 6, dr_draw: 75, dr_a: 7 };
  const TCAT = { qz_q: 'speed', qz_a: 'reveal', ps_poll: 'vote', ps_q: 'vote', ps_a: 'reveal', cr_q: 'write', cr_a: 'reveal', lr_write: 'write', lr_pick: 'vote', pc_q: 'speed', pc_a: 'reveal', dr_draw: 'speed', dr_a: 'reveal' };
  return { MG, MGP, DUR, TCAT, canon, matchWord, PAL, WID };
};
