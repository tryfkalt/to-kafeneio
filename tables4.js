// Παντομίμα (γύρος της Βραδιάς), Η Φήμη και Η Δημοπρασία (τραπέζια).
// Ίδια μορφή με τα tables*.js: κάθε φάση δηλώνει next / need / chair / host / player / act.
'use strict';

module.exports = function (X) {
  const { setPhase, D, shuffle, live, byId, addPts, cleanText } = X;
  const G = () => X.G;
  const MG = {}, MGP = {};
  const stat = (id, k, n) => { const p = byId(id); if (p) p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
  const here = (id) => { const p = byId(id); return !!p && live(p); };
  const seated = () => G().players.filter((p) => p.kind && live(p)).map((p) => p.id);
  const starters = () => shuffle(seated());
  const hot = () => G().mode === 'hot';
  const INFO = { fimi: { min: 3, hot: true }, dimo: { min: 3 } };
  function finish(r, list) {
    const ps = r.ps.map(byId).filter(Boolean); const used = new Set(); const aw = [];
    for (const [key, k] of list) {
      const p = ps.filter((x) => (x.stats[k] || 0) > 0 && !used.has(x.id)).sort((a, b) => b.stats[k] - a.stats[k])[0];
      if (p) { used.add(p.id); aw.push({ key, id: p.id, n: Math.round(p.stats[k]) }); }
    }
    r.awards = aw; X.finalPhase();
  }

  // =====================================================================
  // ΠΑΝΤΟΜΙΜΑ (Βραδιά)
  // Ένας βλέπει μια λέξη στο κινητό του και την παίζει χωρίς να μιλάει. Οι άλλοι γράφουν μαντεψιές.
  // Όσο πιο γρήγορα το βρεις, τόσο περισσότεροι πόντοι (200–500). Ο ηθοποιός +150 για κάθε έναν που το βρήκε.
  // =====================================================================
  const MM = { min: 200, max: 500, actor: 150 };
  MG.mimos = {
    start(r) {
      const ids = shuffle(seated()); const n = Math.min(ids.length, ids.length > 8 ? 2 : 3);
      r.items = ids.slice(0, n).map((actor) => ({ actor, word: X.takeContent('mimos', X.bank('mimos')) }));
      r.ii = 0; mmStart(r);
    }
  };
  function mmStart(r) { r.found = []; r.guesses = []; r.tries = {}; r.t0 = X.now(); setPhase('mm_act', D('mm_act')); }
  const mmGuessers = (r) => seated().filter((id) => id !== r.items[r.ii].actor);
  MGP.mm_act = {
    next(r) { setPhase('mm_a', D('mm_a')); },
    need: (r, act) => ({ need: act.filter((p) => p.id !== r.items[r.ii].actor), have: r.found.map((f) => f.id) }),
    chair: (r, p, s) => (p.id === r.items[r.ii].actor ? 'seated' : s(r.found.some((f) => f.id === p.id))),
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { actor: it.actor, found: r.found, guesses: r.guesses.slice(-10), idx: r.ii + 1, count: r.items.length, n: mmGuessers(r).length }); },
    player(r, p, me) { const it = r.items[r.ii]; const mine = me.id === it.actor;
      Object.assign(p, { actor: it.actor, mine, word: mine ? it.word : null, found: r.found, got: r.found.find((f) => f.id === me.id) || null, tries: (r.tries[me.id] || []).slice(-4), idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'mguess') return;
      const it = r.items[r.ii];
      if (me.id === it.actor || !me.kind) return { err: '', code: 409 };
      if (r.found.some((f) => f.id === me.id)) return { err: 'already', code: 409 };
      const g = cleanText(b.text, 40); if (!g) return { err: 'Γράψε κάτι.', code: 400 };
      const m = X.matchWord(g, [it.word]);
      (r.tries[me.id] = r.tries[me.id] || []).push({ g, near: !!m.near && !m.right });
      if (m.right) {
        const left = Math.max(0, G().deadline - X.now()); const tot = Math.max(1, G().total || 1);
        const pts = Math.round(MM.min + (MM.max - MM.min) * Math.min(1, left / tot));
        r.found.push({ id: me.id, pts }); addPts(me.id, pts); addPts(it.actor, MM.actor); stat(me.id, 'mmGot'); stat(it.actor, 'mmActed');
        X.fx({ type: 'mmgot', id: me.id }); return { data: { right: true, pts } };
      }
      r.guesses.push({ id: me.id, g }); X.fx({ type: 'mmguess', id: me.id });
      return { data: { right: false, near: !!m.near } };
    }
  };
  MGP.mm_a = {
    next(r) { r.ii++; if (r.ii < r.items.length) return mmStart(r); X.scoresPhase(); },
    host(r, p) { const it = r.items[r.ii]; Object.assign(p, { actor: it.actor, word: it.word, found: r.found, idx: r.ii + 1, count: r.items.length, actorPts: r.found.length * MM.actor }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, { actor: it.actor, word: it.word, mine: me.id === it.actor, got: r.found.find((f) => f.id === me.id) || null, found: r.found, actorPts: r.found.length * MM.actor }); }
  };

  // =====================================================================
  // Η ΦΗΜΗ (σπασμένο τηλέφωνο)
  // Ο Παντελής ψιθυρίζει μια φήμη στον καθένα (6″ στο κινητό). Μετά τη γράφεις από μνήμης.
  // Τη δική σου εκδοχή τη βλέπει ο επόμενος, και πάει λέγοντας. Στο τέλος βλέπουμε πώς κατέληξε κάθε φήμη.
  // Πόντοι: όσο πιο πιστά τη μεταφέρεις, τόσο περισσότεροι (έως 300 ανά βήμα).
  // =====================================================================
  const FM = { max: 300, steps: 5 };
  const words = (s) => String(s || '').toLocaleLowerCase('el').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zα-ω0-9ς ]+/g, ' ').split(/\s+/).filter((w) => w.length > 1);
  function sim(a, b) {
    const A = words(a), B = words(b); if (!A.length || !B.length) return 0;
    const bag = {}; A.forEach((w) => { bag[w] = (bag[w] || 0) + 1; }); let hit = 0;
    B.forEach((w) => { if (bag[w]) { bag[w]--; hit++; } });
    return Math.min(1, (2 * hit) / (A.length + B.length));
  }
  MG.fimi = {
    start(r) {
      r.ps = starters(); const n = r.ps.length;
      r.steps = Math.min(n, FM.steps);
      r.chains = r.ps.map(() => [{ by: null, text: X.takeContent('fimi', X.bank('fimi')) }]);
      r.step = 0; r.show = -1;
      setPhase('fm_how', D('fm_how'));
    }
  };
  const fmChainOf = (r, id) => { const n = r.ps.length; const j = r.ps.indexOf(id); if (j < 0) return -1; return ((j - r.step) % n + n) % n; };
  const fmSeen = (r, c) => r.chains[c][r.chains[c].length - 1].text;
  MGP.fm_how = {
    next(r) { fmPeek(r); },
    host(r, p) { Object.assign(p, { steps: r.steps }); },
    player(r, p, me) { p.spectator = !r.ps.includes(me.id); }
  };
  function fmPeek(r) { r.writes = {}; setPhase('fm_peek', D('fm_peek')); }
  MGP.fm_peek = {
    next(r) { setPhase('fm_write', D('fm_write')); },
    host(r, p) { Object.assign(p, { step: r.step + 1, steps: r.steps }); },
    player(r, p, me) { const c = fmChainOf(r, me.id); Object.assign(p, { step: r.step + 1, steps: r.steps, text: c >= 0 ? fmSeen(r, c) : null, first: r.step === 0, spectator: c < 0 }); }
  };
  MGP.fm_write = {
    next(r) {
      r.ps.forEach((id) => {
        const c = fmChainOf(r, id); const seen = fmSeen(r, c); const w = r.writes[id];
        if (w) { const s = sim(seen, w); const pts = Math.round(FM.max * s); if (pts) addPts(id, pts); stat(id, 'fmMem', s); stat(id, 'fmMut', 1 - s); r.chains[c].push({ by: id, text: w, pts }); }
        else r.chains[c].push({ by: id, text: seen, skip: true, pts: 0 });
      });
      r.step++;
      if (r.step < r.steps) return fmPeek(r);
      r.show = 0; setPhase('fm_show', D('fm_show'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.ps.includes(p.id)), have: Object.keys(r.writes) }),
    chair: (r, p, s) => (r.ps.includes(p.id) ? s(!!r.writes[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, { step: r.step + 1, steps: r.steps, done: Object.keys(r.writes) }); },
    player(r, p, me) { Object.assign(p, { step: r.step + 1, steps: r.steps, done: !!r.writes[me.id], spectator: !r.ps.includes(me.id), max: 140 }); },
    act(r, me, t, b) {
      if (t !== 'fwrite') return;
      if (!r.ps.includes(me.id)) return { err: '', code: 409 };
      if (r.writes[me.id]) return { err: 'already', code: 409 };
      const w = cleanText(b.text, 140); if (!w || w.length < 4) return { err: 'Γράψε τη φήμη όπως τη θυμάσαι.', code: 400 };
      r.writes[me.id] = w; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.fm_show = {
    next(r) { r.show++; if (r.show < r.chains.length) return setPhase('fm_show', D('fm_show')); fmEnd(r); },
    host(r, p) { Object.assign(p, { chain: r.chains[r.show], idx: r.show + 1, count: r.chains.length }); },
    player(r, p, me) { const ch = r.chains[r.show]; const mine = ch.find((x) => x.by === me.id); Object.assign(p, { idx: r.show + 1, count: r.chains.length, mine: mine ? mine.text : null, pts: mine ? mine.pts : 0, start: ch[0].text, end: ch[ch.length - 1].text }); }
  };
  function fmEnd(r) { finish(r, [['papagalos', 'fmMem'], ['koutsompolis', 'fmMut']]); }

  // =====================================================================
  // Η ΔΗΜΟΠΡΑΣΙΑ
  // Ο Παντελής βγάζει στο σφυρί κλειστά κουτιά. Ο καθένας ξεκινά με 1.000 δραχμές.
  // Ένας στην τύχη ΞΕΡΕΙ τι έχει μέσα το κουτί (και μπορεί να μπλοφάρει). Κρυφές προσφορές από το κινητό.
  // Ο μεγαλύτερος πλειοδότης πληρώνει και ανοίγει το κουτί. Στο τέλος κάθε δραχμή είναι ένας πόντος.
  // =====================================================================
  const DM = { start: 1000 };
  const BOXES = [
    { k: 'gold', v: 900, w: 1 }, { k: 'big', v: 600, w: 2 }, { k: 'mid', v: 350, w: 2.5 }, { k: 'small', v: 150, w: 2 },
    { k: 'empty', v: 0, w: 2 }, { k: 'bill', v: -300, w: 1.5 }, { k: 'double', w: 0.8 }, { k: 'steal', v: 300, w: 1.2 }, { k: 'share', v: 400, w: 1 }
  ];
  const drawBox = () => { const tot = BOXES.reduce((s, b) => s + b.w, 0); let x = Math.random() * tot; for (const b of BOXES) { if ((x -= b.w) < 0) return b; } return BOXES[0]; };
  MG.dimo = {
    start(r) {
      r.ps = starters(); r.cash = {}; r.ps.forEach((id) => { r.cash[id] = DM.start; });
      const n = Math.min(8, Math.max(5, r.ps.length + 1)); r.lots = []; let last = null;
      for (let i = 0; i < n; i++) { let b; do { b = drawBox(); } while (b.k === last && Math.random() < 0.7); last = b.k; r.lots.push(b.k); }
      if (!r.lots.some((k) => BOXES.find((b) => b.k === k).v < 0)) r.lots[Math.floor(Math.random() * n)] = 'bill';
      r.li = -1; r.log = [];
      setPhase('dm_how', D('dm_how'));
    }
  };
  const box = (k) => BOXES.find((b) => b.k === k);
  function dmNext(r) {
    r.li++; const live2 = r.ps.filter(here);
    if (r.li >= r.lots.length || live2.length < 2) return dmEnd(r);
    r.bids = {}; r.res = null; r.insider = live2[Math.floor(Math.random() * live2.length)];
    setPhase('dm_bid', D('dm_bid'));
  }
  const dmBase = (r) => ({ cash: r.cash, lot: r.li + 1, lots: r.lots.length, order: r.ps });
  MGP.dm_how = {
    next(r) { dmNext(r); },
    host(r, p) { Object.assign(p, dmBase(r), { start: DM.start }); },
    player(r, p, me) { Object.assign(p, dmBase(r), { start: DM.start, spectator: !r.ps.includes(me.id) }); }
  };
  MGP.dm_bid = {
    next(r) {
      const bids = Object.entries(r.bids).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
      const k = r.lots[r.li]; const b = box(k); let win = null, paid = 0, gain = 0, from = null;
      if (bids.length) {
        win = bids[0][0]; paid = bids[0][1]; r.cash[win] -= paid;
        if (k === 'double') { gain = Math.max(0, r.cash[win]); r.cash[win] += gain; }
        else if (k === 'steal') { from = r.ps.filter((id) => id !== win).sort((a, c) => r.cash[c] - r.cash[a])[0]; gain = Math.min(b.v, Math.max(0, r.cash[from] || 0)); r.cash[from] -= gain; r.cash[win] += gain; }
        else if (k === 'share') { const others = r.ps.filter((id) => id !== win); const each = Math.floor(b.v / Math.max(1, others.length)); others.forEach((id) => { r.cash[id] += each; }); gain = 0; }
        else { gain = b.v; r.cash[win] += gain; }
        stat(win, 'dmWon'); const net = gain - paid; if (net < 0) stat(win, 'dmLoss', -net); else stat(win, 'dmGain', net);
        if (win === r.insider && net > 0) stat(win, 'dmInside');
      }
      r.res = { k, win, paid, gain, from, bids: Object.fromEntries(Object.entries(r.bids)), insider: r.insider };
      r.log.push({ k, win, paid, gain });
      setPhase('dm_open', D('dm_open'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.ps.includes(p.id)), have: Object.keys(r.bids) }),
    chair: (r, p, s) => (r.ps.includes(p.id) ? s(r.bids[p.id] !== undefined) : 'seated'),
    host(r, p) { Object.assign(p, dmBase(r), { done: Object.keys(r.bids), log: r.log.slice(-6) }); },
    player(r, p, me) { Object.assign(p, dmBase(r), { me: r.cash[me.id] || 0, bid: r.bids[me.id], inside: me.id === r.insider ? r.lots[r.li] : null, spectator: !r.ps.includes(me.id) }); },
    act(r, me, t, b) {
      if (t !== 'dbid') return;
      if (!r.ps.includes(me.id)) return { err: '', code: 409 };
      if (r.bids[me.id] !== undefined) return { err: 'already', code: 409 };
      const v = Math.floor(Number(b.v)); if (!Number.isFinite(v) || v < 0) return { err: 'Λάθος ποσό.', code: 400 };
      if (v > Math.max(0, r.cash[me.id])) return { err: 'Δεν έχεις τόσες δραχμές!', code: 400 };
      r.bids[me.id] = v; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.dm_open = {
    next(r) { dmNext(r); },
    host(r, p) { Object.assign(p, dmBase(r), { res: r.res }); },
    player(r, p, me) { Object.assign(p, dmBase(r), { res: r.res, me: r.cash[me.id] || 0, spectator: !r.ps.includes(me.id) }); }
  };
  function dmEnd(r) {
    r.ps.forEach((id) => { const c = Math.max(0, r.cash[id] || 0); if (c) addPts(id, c); });
    const rich = r.ps.slice().sort((a, b) => r.cash[b] - r.cash[a])[0]; if (rich) stat(rich, 'dmRich', r.cash[rich]);
    finish(r, [['megalemporos', 'dmRich'], ['korodo', 'dmLoss'], ['insider', 'dmInside'], ['syllektis', 'dmWon']]);
  }

  // =====================================================================
  // ΜΕΤΑΓΛΩΤΤΙΣΗ (Βραδιά)
  // Στην TV παίζει ένα βουβό σκετσάκι με τον Παντελή κι έναν από την παρέα. Όλοι γράφουν την ατάκα που λείπει.
  // Μετά το σκετσάκι ξαναπαίζει με κάθε ατάκα για υπότιτλο, και ψηφίζουμε την καλύτερη (+200 ανά ψήφο).
  // =====================================================================
  const MT = { vote: 200, max: 70 };
  // σκηνή → ποιος μιλάει: 'p' ο Παντελής, 'c' ο πελάτης
  const SCENES = { kafes: 'c', diskos: 'p', psithyros: 'p', tavli: 'c', tilefono: 'p', gata: 'p', logariasmos: 'c', xoros: 'c' };
  MG.metag = {
    start(r) {
      const n = seated().length > 8 ? 1 : 2;
      const keys = shuffle(Object.keys(SCENES)); const ids = shuffle(seated());
      r.items = keys.slice(0, n).map((k, i) => ({ k, who: SCENES[k], star: ids[i % ids.length] }));
      r.ii = 0; mtStart(r);
    }
  };
  function mtStart(r) { r.lines = {}; r.votes = {}; r.order = []; r.res = null; setPhase('mt_write', D('mt_write')); }
  const mtItem = (r) => r.items[r.ii];
  MGP.mt_write = {
    next(r) {
      r.order = shuffle(Object.keys(r.lines));
      if (r.order.length < 2) { r.res = { rows: r.order.map((id) => ({ id, text: r.lines[id], n: 0, by: [] })) }; return setPhase('mt_res', D('mt_res')); }
      setPhase('mt_show', Math.max(8, r.order.length * 6), true);
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.lines) }),
    chair: (r, p, s) => s(r.lines[p.id] !== undefined),
    host(r, p) { const it = mtItem(r); Object.assign(p, { scene: it.k, who: it.who, star: it.star, done: Object.keys(r.lines), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const it = mtItem(r); Object.assign(p, { scene: it.k, who: it.who, star: it.star, done: r.lines[me.id] !== undefined, mine: r.lines[me.id] || '', max: MT.max, idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'mtline') return;
      if (!me.kind) return { err: '', code: 409 };
      if (r.lines[me.id] !== undefined) return { err: 'already', code: 409 };
      const text = cleanText(b.text, MT.max); if (!text || text.length < 2) return { err: 'Γράψε την ατάκα.', code: 400 };
      r.lines[me.id] = text; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.mt_show = {
    next(r) { setPhase('mt_vote', D('mt_vote')); },
    host(r, p) { const it = mtItem(r); Object.assign(p, { scene: it.k, who: it.who, star: it.star, lines: r.order.map((id) => r.lines[id]), step: 6, idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { Object.assign(p, { n: r.order.length, idx: r.ii + 1, count: r.items.length }); }
  };
  MGP.mt_vote = {
    next(r) {
      const rows = r.order.map((id) => ({ id, text: r.lines[id], by: Object.keys(r.votes).filter((v) => r.votes[v] === id) }));
      rows.forEach((x) => { x.n = x.by.length; if (x.n) { addPts(x.id, x.n * MT.vote); stat(x.id, 'mtVotes', x.n); } });
      rows.sort((a, b) => b.n - a.n); r.res = { rows };
      setPhase('mt_res', D('mt_res'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.order.length > 1 || !r.lines[p.id]), have: Object.keys(r.votes) }),
    chair: (r, p, s) => s(r.votes[p.id] !== undefined),
    host(r, p) { const it = mtItem(r); Object.assign(p, { scene: it.k, who: it.who, star: it.star, lines: r.order.map((id) => r.lines[id]), done: Object.keys(r.votes), idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { Object.assign(p, { opts: r.order.map((id, i) => ({ i, text: r.lines[id], own: id === me.id })), mine: r.votes[me.id] !== undefined ? r.order.indexOf(r.votes[me.id]) : null, idx: r.ii + 1, count: r.items.length }); },
    act(r, me, t, b) {
      if (t !== 'mtvote') return;
      if (!me.kind) return { err: '', code: 409 };
      if (r.votes[me.id] !== undefined) return { err: 'already', code: 409 };
      const id = r.order[Number(b.i)]; if (!id) return { err: 'Διάλεξε μία ατάκα.', code: 400 };
      if (id === me.id) return { err: 'Όχι τη δική σου!', code: 400 };
      r.votes[me.id] = id; X.fx({ type: 'vote', id: me.id }); return {};
    }
  };
  MGP.mt_res = {
    next(r) { r.ii++; if (r.ii < r.items.length) return mtStart(r); X.scoresPhase(); },
    host(r, p) { const it = mtItem(r); Object.assign(p, { scene: it.k, who: it.who, star: it.star, res: r.res, per: MT.vote, idx: r.ii + 1, count: r.items.length }); },
    player(r, p, me) { const row = (r.res.rows || []).find((x) => x.id === me.id); Object.assign(p, { mine: row ? row.text : null, n: row ? row.n : 0, pts: row ? row.n * MT.vote : 0, top: (r.res.rows || [])[0] || null }); }
  };

  const HOLD = ['fm_how', 'fm_show', 'dm_how'];
  const DUR = { mm_act: 60, mm_a: 7, fm_how: 120, fm_peek: 7, fm_write: 40, fm_show: 90, dm_how: 120, dm_bid: 25, dm_open: 8, mt_write: 50, mt_vote: 25, mt_res: 10 };
  const TCAT = { mm_act: 'write', mm_a: 'reveal', fm_write: 'write', dm_bid: 'vote', dm_open: 'reveal', mt_write: 'write', mt_vote: 'vote', mt_res: 'reveal' };
  return { MG, MGP, DUR, TCAT, INFO, HOLD, SKIPPABLE: [], BOXES, sim };
};
