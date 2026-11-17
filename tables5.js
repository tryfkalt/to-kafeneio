// Το Χριστουγεννιάτικο Τραπέζι: Τον ξέρεις;, Η Μοιρασιά, Ταμπού του Ρεβεγιόν, Το Δώρο του Αιώνα, Χιονοπόλεμος.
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
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const INFO = { kseris: { min: 3, hot: true }, moirasia: { min: 3 }, tampou: { min: 4, hot: true }, doro: { min: 3, hot: true }, xioni: { min: 3 } };
  function finish(r, list) {
    const ps = (r.ps || []).map(byId).filter(Boolean); const used = new Set(); const aw = [];
    for (const [key, k] of list) {
      const p = ps.filter((x) => (x.stats[k] || 0) > 0 && !used.has(x.id)).sort((a, b) => b.stats[k] - a.stats[k])[0];
      if (p) { used.add(p.id); aw.push({ key, id: p.id, n: Math.round(p.stats[k]) }); }
    }
    r.awards = aw; X.finalPhase();
  }
  const inGame = (r, me) => r.ps.includes(me.id);

  // =====================================================================
  // ΤΟΝ ΞΕΡΕΙΣ;
  // Ένας είναι ο πρωταγωνιστής. «Τι θα έκανε ο Λάκης αν…;» Εκείνος απαντά κρυφά, οι άλλοι μαντεύουν.
  // Σωστή μαντεψιά +200. Ο πρωταγωνιστής +300 αν τον μάντεψαν οι μισοί και πάνω (έτσι συμφέρει να λέει την αλήθεια).
  // =====================================================================
  const KX = { right: 200, open: 300 };
  MG.kseris = {
    start(r) {
      r.ps = starters(); const subs = r.ps.slice(0, Math.min(r.ps.length, 5)); const per = subs.length <= 3 ? 3 : 2;
      r.items = []; for (let k = 0; k < per; k++) subs.forEach((sub) => r.items.push({ sub, q: X.takeContent('kseris', X.bank('kseris')) }));
      r.ii = -1; setPhase('kx_how', D('kx_how'));
    }
  };
  function kxNext(r) {
    r.ii++;
    while (r.ii < r.items.length && !here(r.items[r.ii].sub)) r.ii++;
    if (r.ii >= r.items.length || seated().length < 2) return kxEnd(r);
    const it = r.items[r.ii]; const sub = byId(it.sub);
    const fill = (t) => X.gx(String(t).replace(/\{X\}/g, sub.name), sub);
    it.text = fill(it.q.q);
    if (it.q.names) {
      const others = shuffle(seated().filter((id) => id !== it.sub)).slice(0, 3);
      it.opts = others.map((id) => ({ id }));
      if (it.opts.length < 3) it.opts.push({ t: 'Κανέναν, είναι άγιος/α' });
    } else it.opts = it.q.a.map((t) => ({ t: fill(t) }));
    r.pickS = null; r.guess = {}; r.res = null;
    setPhase('kx_q', D('kx_q'));
  }
  const kxBase = (r) => { const it = r.items[r.ii]; return { sub: it.sub, text: it.text, opts: it.opts, idx: r.ii + 1, count: r.items.length }; };
  MGP.kx_how = { next(r) { kxNext(r); }, host(r, p) { p.n = r.items.length; }, player(r, p, me) { p.spectator = !inGame(r, me); } };
  MGP.kx_q = {
    next(r) {
      const it = r.items[r.ii]; const g = r.guess; const ids = Object.keys(g);
      const right = r.pickS === null ? [] : ids.filter((id) => g[id] === r.pickS);
      right.forEach((id) => { addPts(id, KX.right); stat(id, 'kxKnow'); });
      let subPts = 0;
      if (r.pickS !== null && ids.length && right.length * 2 >= ids.length) { subPts = KX.open; addPts(it.sub, KX.open); stat(it.sub, 'kxOpen'); }
      if (r.pickS !== null && ids.length >= 2 && !right.length) stat(it.sub, 'kxMyst');
      const wrong = ids.filter((id) => !right.includes(id));
      r.res = { pick: r.pickS, guess: g, right, subPts, lone: ids.length >= 3 && wrong.length === 1 ? wrong[0] : null };
      setPhase('kx_a', D('kx_a'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.guess).concat(r.pickS !== null ? [r.items[r.ii].sub] : []) }),
    chair: (r, p, s) => s(p.id === r.items[r.ii].sub ? r.pickS !== null : r.guess[p.id] !== undefined),
    host(r, p) { Object.assign(p, kxBase(r), { done: Object.keys(r.guess), subDone: r.pickS !== null }); },
    player(r, p, me) { const it = r.items[r.ii]; Object.assign(p, kxBase(r), { mine: me.id === it.sub, my: me.id === it.sub ? r.pickS : (r.guess[me.id] ?? null) }); },
    act(r, me, t, b) {
      if (t !== 'kxpick') return;
      if (!me.kind) return { err: '', code: 409 };
      const it = r.items[r.ii]; const i = Number(b.i);
      if (!Number.isInteger(i) || i < 0 || i >= it.opts.length) return { err: 'Διάλεξε μία απάντηση.', code: 400 };
      if (me.id === it.sub) { if (r.pickS !== null) return { err: 'already', code: 409 }; r.pickS = i; }
      else { if (r.guess[me.id] !== undefined) return { err: 'already', code: 409 }; r.guess[me.id] = i; }
      X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.kx_a = {
    next(r) { kxNext(r); },
    host(r, p) { Object.assign(p, kxBase(r), { res: r.res, right: KX.right, open: KX.open }); },
    player(r, p, me) { const it = r.items[r.ii]; const res = r.res; Object.assign(p, kxBase(r), { res, mine: me.id === it.sub, my: me.id === it.sub ? res.pick : (res.guess[me.id] ?? null), pts: me.id === it.sub ? res.subPts : (res.right.includes(me.id) ? KX.right : 0) }); }
  };
  function kxEnd(r) { finish(r, [['kolitos', 'kxKnow'], ['anoixto', 'kxOpen'], ['mystirios', 'kxMyst']]); }

  // =====================================================================
  // Η ΜΟΙΡΑΣΙΑ ΤΗΣ ΠΡΩΤΟΧΡΟΝΙΑΣ
  // Δύο παίκτες, ένα ταψί με λεφτά. Τα λένε ΦΩΝΑΧΤΑ 30″, μετά πατάνε κρυφά «Μοιράζω» ή «Τα παίρνω».
  // Μοιράζω/Μοιράζω: μισά-μισά. Ένας «Τα παίρνω»: όλα σε αυτόν. Και οι δύο «Τα παίρνω»: κανείς τίποτα.
  // Οι υπόλοιποι ποντάρουν τι θα γίνει (+200). Με μονό αριθμό, ο τελευταίος παίζει με τον Παντελή.
  // =====================================================================
  const MO = { pots: [600, 800, 1000, 1200, 1500], bet: 200, max: 5 };
  const PANT = '__p';
  MG.moirasia = {
    start(r) {
      r.ps = starters(); const L = r.ps.slice(); r.pairs = [];
      while (L.length >= 2 && r.pairs.length < MO.max) r.pairs.push([L.shift(), L.shift()]);
      if (L.length && r.pairs.length < MO.max) r.pairs.push([L.shift(), PANT]);
      r.di = -1; r.log = []; setPhase('mo_how', D('mo_how'));
    }
  };
  const real = (id) => id !== PANT;
  function moNext(r) {
    r.di++;
    while (r.di < r.pairs.length && !r.pairs[r.di].filter(real).every(here)) r.di++;
    if (r.di >= r.pairs.length) return moEnd(r);
    r.pair = r.pairs[r.di]; r.pot = MO.pots[Math.min(r.di, MO.pots.length - 1)];
    r.bets = {}; r.ready = {}; r.ch = {}; r.res = null;
    if (r.pair.includes(PANT)) r.ch[PANT] = Math.random() < 0.6 ? 'take' : 'share';
    setPhase('mo_talk', D('mo_talk'));
  }
  const moBase = (r) => ({ pair: r.pair, pot: r.pot, idx: r.di + 1, count: r.pairs.length, panteli: r.pair.includes(PANT) });
  MGP.mo_how = { next(r) { moNext(r); }, host(r, p) { p.n = r.pairs.length; }, player(r, p, me) { p.spectator = !inGame(r, me); } };
  MGP.mo_talk = {
    next(r) { setPhase('mo_pick', D('mo_pick')); },
    // τελειώνει νωρίτερα μόνο αν πατήσουν «Τα είπαμε» και οι δύο (και έχουν ποντάρει όλοι οι άλλοι)
    need: (r, act) => ({ need: act, have: act.filter((p) => (r.pair.includes(p.id) ? r.ready[p.id] : r.bets[p.id])).map((p) => p.id) }),
    chair: (r, p, s) => s(r.pair.includes(p.id) ? !!r.ready[p.id] : !!r.bets[p.id]),
    host(r, p) { Object.assign(p, moBase(r), { nbets: Object.keys(r.bets).length, ready: Object.keys(r.ready) }); },
    player(r, p, me) { Object.assign(p, moBase(r), { mine: r.pair.includes(me.id), bet: r.bets[me.id] || null, ready: !!r.ready[me.id] }); },
    act(r, me, t, b) {
      if (!me.kind) return { err: '', code: 409 };
      if (t === 'moready' && r.pair.includes(me.id)) { r.ready[me.id] = 1; return {}; }
      if (t !== 'mobet') return;
      if (r.pair.includes(me.id)) return { err: '', code: 409 };
      if (!['deal', 'one', 'war'].includes(b.v)) return { err: '', code: 400 };
      r.bets[me.id] = b.v; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.mo_pick = {
    next(r) {
      r.pair.forEach((id) => { if (!r.ch[id]) r.ch[id] = 'share'; });
      const [a, b] = r.pair; const ca = r.ch[a], cb = r.ch[b]; const gain = {};
      let out;
      if (ca === 'share' && cb === 'share') { out = 'deal'; gain[a] = gain[b] = Math.floor(r.pot / 2); }
      else if (ca === 'take' && cb === 'take') { out = 'war'; gain[a] = gain[b] = 0; }
      else { out = 'one'; const w = ca === 'take' ? a : b; gain[w] = r.pot; gain[w === a ? b : a] = 0; }
      Object.entries(gain).forEach(([id, v]) => { if (real(id) && v) addPts(id, v); });
      r.pair.filter(real).forEach((id) => { if (out === 'one' && r.ch[id] === 'take') stat(id, 'moJudas'); if (out === 'deal') stat(id, 'moSaint'); if (r.ch[id] === 'share' && out === 'one') stat(id, 'moSucker'); });
      const winners = Object.keys(r.bets).filter((id) => r.bets[id] === out); winners.forEach((id) => { addPts(id, MO.bet); stat(id, 'moBet'); });
      r.res = { ch: Object.assign({}, r.ch), out, gain, bets: Object.assign({}, r.bets), winners };
      r.log.push({ pair: r.pair, out });
      setPhase('mo_reveal', D('mo_reveal'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.pair.includes(p.id)), have: Object.keys(r.ch).filter(real) }),
    chair: (r, p, s) => (r.pair.includes(p.id) ? s(!!r.ch[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, moBase(r), { done: Object.keys(r.ch).filter(real) }); },
    player(r, p, me) { Object.assign(p, moBase(r), { mine: r.pair.includes(me.id), choice: r.ch[me.id] || null, bet: r.bets[me.id] || null }); },
    act(r, me, t, b) {
      if (t !== 'mopick') return;
      if (!r.pair.includes(me.id)) return { err: '', code: 409 };
      if (r.ch[me.id]) return { err: 'already', code: 409 };
      if (!['share', 'take'].includes(b.v)) return { err: '', code: 400 };
      r.ch[me.id] = b.v; return {};
    }
  };
  MGP.mo_reveal = {
    next(r) { moNext(r); },
    host(r, p) { Object.assign(p, moBase(r), { res: r.res, betPts: MO.bet }); },
    player(r, p, me) { Object.assign(p, moBase(r), { res: r.res, mine: r.pair.includes(me.id), gain: r.res.gain[me.id] || 0, betWon: r.res.winners.includes(me.id), bet: r.res.bets[me.id] || null }); }
  };
  function moEnd(r) { finish(r, [['ioudas', 'moJudas'], ['agios', 'moSaint'], ['manteio', 'moBet'], ['koroido2', 'moSucker']]); }

  // =====================================================================
  // ΤΑΜΠΟΥ ΤΟΥ ΡΕΒΕΓΙΟΝ
  // Ένας περιγράφει λέξεις χωρίς να πει τις 4 απαγορευμένες. Οι άλλοι φωνάζουν.
  // Ο «χωροφύλακας» (1 ή 2 παίκτες) βλέπει την κάρτα και πατάει 🚨 αν ακούσει απαγορευμένη.
  // Σωστή +150 στον περιγραφέα (+100 σε όποιον το βρήκε, αν τον πατήσει). Ταμπού: −50 ο περιγραφέας, +50 ο χωροφύλακας.
  // =====================================================================
  const TB = { ok: 150, got: 100, buzz: 50, miss: 50, turns: 6 };
  MG.tampou = {
    start(r) {
      r.ps = starters(); r.order = r.ps.slice(0, Math.min(r.ps.length, TB.turns));
      r.deck = shuffle(X.bank('tampou').slice()); r.dk = 0; r.ti = -1; r.cid = 0;
      setPhase('tb_how', D('tb_how'));
    }
  };
  function tbCard(r) { if (r.dk >= r.deck.length) { r.deck = shuffle(r.deck); r.dk = 0; } r.card = r.deck[r.dk++]; r.cid++; }
  function tbNext(r) {
    r.ti++;
    while (r.ti < r.order.length && !here(r.order[r.ti])) r.ti++;
    if (r.ti >= r.order.length || seated().length < 3) return tbEnd(r);
    r.desc = r.order[r.ti];
    const s = seated(); const j = s.indexOf(r.desc); const np = s.length >= 6 ? 2 : 1;
    r.police = []; for (let k = 1; k <= np; k++) r.police.push(s[(j + k) % s.length]);
    r.found = []; r.buzzed = []; r.skipped = 0; r.pend = null; r.flash = null;
    setPhase('tb_ready', D('tb_ready'));
  }
  const tbBase = (r) => ({ desc: r.desc, police: r.police, found: r.found.map((f) => ({ w: f.w, by: f.by })), buzzed: r.buzzed.map((f) => ({ w: f.w, by: f.by })), skipped: r.skipped, idx: r.ti + 1, count: r.order.length, flash: r.flash });
  MGP.tb_how = { next(r) { tbNext(r); }, host(r, p) { p.n = r.order.length; }, player(r, p, me) { p.spectator = !inGame(r, me); } };
  MGP.tb_ready = {
    next(r) { tbCard(r); setPhase('tb_turn', D('tb_turn')); },
    host(r, p) { Object.assign(p, tbBase(r)); },
    player(r, p, me) { Object.assign(p, tbBase(r), { mine: me.id === r.desc, cop: r.police.includes(me.id) }); }
  };
  MGP.tb_turn = {
    next(r) { r.pend = null; setPhase('tb_sum', D('tb_sum')); },
    host(r, p) { Object.assign(p, tbBase(r)); },
    player(r, p, me) {
      const mine = me.id === r.desc; const cop = r.police.includes(me.id);
      Object.assign(p, tbBase(r), { mine, cop, card: mine || cop ? r.card : null, cid: r.cid, pend: mine && r.pend ? { w: r.pend.w } : null, cands: mine ? seated().filter((id) => id !== r.desc && !r.police.includes(id)) : null });
    },
    act(r, me, t, b) {
      if (t === 'tbok' || t === 'tbskip') {
        if (me.id !== r.desc) return { err: '', code: 409 };
        if (Number(b.cid) !== r.cid) return { err: '', code: 409, quiet: true };
        if (t === 'tbok') { addPts(me.id, TB.ok); stat(me.id, 'tbOk'); const f = { w: r.card.w, by: null }; r.found.push(f); r.pend = f; r.flash = { k: 'ok', w: r.card.w, n: r.cid }; X.fx({ type: 'tbok' }); }
        else { r.skipped++; r.flash = { k: 'skip', n: r.cid }; }
        tbCard(r); return {};
      }
      if (t === 'tbwho') {
        if (me.id !== r.desc || !r.pend) return { err: '', code: 409 };
        const g = byId(b.id); if (!g || g.id === r.desc) return { err: '', code: 400 };
        r.pend.by = g.id; addPts(g.id, TB.got); stat(g.id, 'tbGot'); r.pend = null; return {};
      }
      if (t === 'tbbuzz') {
        if (!r.police.includes(me.id)) return { err: '', code: 409 };
        if (Number(b.cid) !== r.cid) return { err: 'Πρόλαβε άλλος!', code: 409 };
        addPts(me.id, TB.buzz); addPts(r.desc, -TB.miss); stat(me.id, 'tbBuzz');
        r.buzzed.push({ w: r.card.w, by: me.id }); r.flash = { k: 'buzz', w: r.card.w, b: r.card.b, by: me.id, n: r.cid };
        X.fx({ type: 'tbbuzz', id: me.id }); tbCard(r); return {};
      }
    }
  };
  MGP.tb_sum = {
    next(r) { tbNext(r); },
    host(r, p) { Object.assign(p, tbBase(r), { pts: r.found.length * TB.ok - r.buzzed.length * TB.miss }); },
    player(r, p, me) { Object.assign(p, tbBase(r), { mine: me.id === r.desc, pts: r.found.length * TB.ok - r.buzzed.length * TB.miss }); }
  };
  function tbEnd(r) { finish(r, [['ritoras', 'tbOk'], ['xorofylakas', 'tbBuzz'], ['afti', 'tbGot']]); }

  // =====================================================================
  // ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ
  // 1) Ζωγράφισε ένα παράλογο δώρο. 2) Γράψε 2 κάρτες. 3) Παίρνεις 3 ξένες ζωγραφιές και 3 ξένες κάρτες:
  // φτιάξε ένα δώρο ΓΙΑ κάποιον της παρέας. 4) «Ο βασιλιάς του λόφου»: ο νικητής μένει, έρχεται το επόμενο.
  // Κάθε νίκη: +100 σε όποιον το ζωγράφισε, σε όποιον έγραψε την κάρτα και σε όποιον το έφτιαξε.
  // Στο τέλος ο παραλήπτης του νικητή λέει «Το θέλω» (+200 σε όποιον το έφτιαξε) ή «Πάρ' το πίσω».
  // =====================================================================
  const GF = { win: 100, champ: 300, want: 200, maxPts: 8000, maxStrokes: 300, card: 70 };
  const PAL = ['#1E130C', '#F7F3EA', '#D8353B', '#2F6FD0', '#2E9C78', '#F5C04A', '#E0603D', '#8C6FE0', '#A0673F', '#F08AA8'];
  const WID = [6, 14, 30, 60];
  const FALLBACK = [['🧦', 'Κάλτσες'], ['🧴', 'Σετ αφρόλουτρο'], ['📅', 'Ημερολόγιο συνεργείου'], ['🕯️', 'Κερί αρωματικό «Βουνό»'], ['🧣', 'Κασκόλ που έπλεξε η θεία']];
  MG.doro = {
    start(r) {
      r.ps = starters(); r.draw = {}; r.npts = {}; r.ddone = {}; r.cards = {}; r.ideas = {};
      const ideas = shuffle((G().mode === 'hot' ? X.content.doro.ideasHot.concat(X.content.doro.ideas) : X.content.doro.ideas).slice());
      r.ps.forEach((id, i) => { r.ideas[id] = ideas[i % ideas.length]; });
      setPhase('gf_how', D('gf_how'));
    }
  };
  MGP.gf_how = { next(r) { setPhase('gf_draw', D('gf_draw')); }, host() {}, player(r, p, me) { p.spectator = !inGame(r, me); } };
  MGP.gf_draw = {
    next(r) {
      r.drawings = r.ps.filter((id) => (r.draw[id] || []).length).map((id) => ({ id: 'd' + id, by: id, s: r.draw[id] }));
      let k = 0; while (r.drawings.length < Math.max(3, r.ps.length)) { const f = FALLBACK[k % FALLBACK.length]; r.drawings.push({ id: 'p' + k, by: null, e: f[0], name: f[1] }); k++; }
      setPhase('gf_card', D('gf_card'));
    },
    need: (r, act) => ({ need: act.filter((p) => inGame(r, p)), have: Object.keys(r.ddone) }),
    chair: (r, p, s) => (inGame(r, p) ? s(!!r.ddone[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, { done: Object.keys(r.ddone), drawing: r.ps.filter((id) => (r.draw[id] || []).length) }); },
    player(r, p, me) { Object.assign(p, { strokes: r.draw[me.id] || [], pal: PAL, wid: WID, idea: r.ideas[me.id], done: !!r.ddone[me.id], spectator: !inGame(r, me) }); },
    act(r, me, t, b) {
      if (!inGame(r, me)) return { err: '', code: 409 };
      if (t === 'gfdone') { if (!(r.draw[me.id] || []).length) return { err: 'Ζωγράφισε κάτι πρώτα!', code: 400 }; r.ddone[me.id] = 1; X.fx({ type: 'done', id: me.id }); return {}; }
      if (t !== 'stroke') return;
      const L = (r.draw[me.id] = r.draw[me.id] || []);
      if (b.op === 'clear') { L.length = 0; r.npts[me.id] = 0; return { quiet: true }; }
      if (b.op === 'undo') { const s = L.pop(); if (s) r.npts[me.id] -= s.p.length / 2; return { quiet: true }; }
      if (b.op !== 'add') return { err: '', code: 400 };
      const id = String(b.id || '').slice(0, 16); const pts = Array.isArray(b.p) ? b.p.slice(0, 600) : [];
      if (!id || pts.length < 2) return { err: '', code: 400 };
      if ((r.npts[me.id] || 0) > GF.maxPts) return { err: 'Γέμισε ο καμβάς!', code: 409 };
      const clean = []; for (let i = 0; i + 1 < pts.length; i += 2) clean.push(Math.max(0, Math.min(1000, Math.round(Number(pts[i]) || 0))), Math.max(0, Math.min(750, Math.round(Number(pts[i + 1]) || 0))));
      let s = L.find((x) => x.id === id);
      if (!s) { if (L.length >= GF.maxStrokes) return { err: 'Γέμισε ο καμβάς!', code: 409 }; s = { id, c: PAL.includes(b.c) ? b.c : PAL[0], w: WID.includes(Number(b.w)) ? Number(b.w) : WID[1], p: [] }; L.push(s); }
      s.p.push(...clean); r.npts[me.id] = (r.npts[me.id] || 0) + clean.length / 2;
      return { quiet: true };
    }
  };
  MGP.gf_card = {
    next(r) {
      r.cardList = []; let k = 0;
      r.ps.forEach((id) => (r.cards[id] || []).forEach((text, j) => r.cardList.push({ id: 'c' + id + j, by: id, text })));
      const fb = shuffle(X.content.doro.cards.slice());
      while (r.cardList.length < Math.max(3, r.ps.length + 2)) { r.cardList.push({ id: 'pc' + k, by: null, text: fb[k % fb.length] }); k++; }
      // ο καθένας παίρνει 3 ξένες ζωγραφιές και 3 ξένες κάρτες (όσο γίνεται, ίδιες φορές την καθεμία)
      const deal = (list, me) => { const pool = list.filter((x) => x.by !== me).sort((a, b) => (a.n || 0) - (b.n || 0) || Math.random() - 0.5).slice(0, 3); pool.forEach((x) => { x.n = (x.n || 0) + 1; }); return pool.map((x) => x.id); };
      r.offers = {}; shuffle(r.ps.slice()).forEach((id) => { r.offers[id] = { d: deal(r.drawings, id), c: deal(r.cardList, id) }; });
      r.gifts = []; r.takenD = {}; r.takenC = {};
      setPhase('gf_build', D('gf_build'));
    },
    need: (r, act) => ({ need: act.filter((p) => inGame(r, p)), have: Object.keys(r.cards) }),
    chair: (r, p, s) => (inGame(r, p) ? s(!!r.cards[p.id]) : 'seated'),
    host(r, p) { p.done = Object.keys(r.cards); },
    player(r, p, me) { Object.assign(p, { done: !!r.cards[me.id], max: GF.card, spectator: !inGame(r, me) }); },
    act(r, me, t, b) {
      if (t !== 'gfcard') return;
      if (!inGame(r, me)) return { err: '', code: 409 };
      if (r.cards[me.id]) return { err: 'already', code: 409 };
      const a = cleanText(b.a, GF.card), c = cleanText(b.b, GF.card);
      if (!a || !c || a.length < 3 || c.length < 3) return { err: 'Γράψε και τις δύο κάρτες.', code: 400 };
      r.cards[me.id] = [a, c]; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  const drawingOf = (r, id) => r.drawings.find((x) => x.id === id);
  const cardOf = (r, id) => r.cardList.find((x) => x.id === id);
  const pubDrawing = (d) => (d ? (d.s ? { id: d.id, s: d.s } : { id: d.id, e: d.e, name: d.name }) : null);
  function gfOffer(r, id) {
    const o = r.offers[id] || { d: [], c: [] }; let d = o.d.slice(); let c = o.c.slice();
    if (d.every((x) => r.takenD[x])) { const free = r.drawings.find((x) => !r.takenD[x.id] && x.by !== id) || r.drawings.find((x) => !r.takenD[x.id]); if (free && !d.includes(free.id)) d.push(free.id); }
    if (c.every((x) => r.takenC[x])) { const free = r.cardList.find((x) => !r.takenC[x.id] && x.by !== id) || r.cardList.find((x) => !r.takenC[x.id]); if (free && !c.includes(free.id)) c.push(free.id); }
    return { d, c };
  }
  function gfMake(r, by, d, c, to) {
    r.takenD[d] = by; r.takenC[c] = by; r.gifts.push({ id: 'g' + r.gifts.length, by, d, c, to, wins: 0 });
  }
  MGP.gf_build = {
    next(r) {
      r.ps.filter((id) => !r.gifts.some((g) => g.by === id) && here(id)).forEach((id) => {
        const o = gfOffer(r, id); const d = o.d.find((x) => !r.takenD[x]) || (r.drawings.find((x) => !r.takenD[x.id]) || {}).id; const c = o.c.find((x) => !r.takenC[x]) || (r.cardList.find((x) => !r.takenC[x.id]) || {}).id;
        const to = pick(seated().filter((x) => x !== id)); if (d && c && to) gfMake(r, id, d, c, to);
      });
      r.order = shuffle(r.gifts.map((g) => g.id));
      if (r.order.length < 2) { r.champ = r.order[0] || null; return gfWin(r); }
      r.champ = r.order[0]; r.ci = 1; gfDuel(r);
    },
    need: (r, act) => ({ need: act.filter((p) => inGame(r, p)), have: r.gifts.map((g) => g.by) }),
    chair: (r, p, s) => (inGame(r, p) ? s(r.gifts.some((g) => g.by === p.id)) : 'seated'),
    host(r, p) { p.done = r.gifts.map((g) => g.by); },
    player(r, p, me) {
      const mine = r.gifts.find((g) => g.by === me.id); const o = gfOffer(r, me.id);
      Object.assign(p, { done: !!mine, spectator: !inGame(r, me), cands: seated().filter((x) => x !== me.id),
        dr: o.d.map((id) => Object.assign(pubDrawing(drawingOf(r, id)), { taken: !!r.takenD[id] && r.takenD[id] !== me.id })),
        cards: o.c.map((id) => ({ id, text: cardOf(r, id).text, taken: !!r.takenC[id] && r.takenC[id] !== me.id })) });
    },
    act(r, me, t, b) {
      if (t !== 'gfbuild') return;
      if (!inGame(r, me)) return { err: '', code: 409 };
      if (r.gifts.some((g) => g.by === me.id)) return { err: 'already', code: 409 };
      const o = gfOffer(r, me.id);
      if (!o.d.includes(b.d) || !o.c.includes(b.c)) return { err: 'Διάλεξε ζωγραφιά και κάρτα.', code: 400 };
      if (r.takenD[b.d]) return { err: 'Αυτή τη ζωγραφιά την πήρε άλλος! Διάλεξε άλλη.', code: 409 };
      if (r.takenC[b.c]) return { err: 'Αυτή την κάρτα την πήρε άλλος! Διάλεξε άλλη.', code: 409 };
      if (!seated().includes(b.to) || b.to === me.id) return { err: 'Για ποιον είναι το δώρο;', code: 400 };
      gfMake(r, me.id, b.d, b.c, b.to); X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  const giftOf = (r, id) => r.gifts.find((g) => g.id === id);
  const pubGift = (r, g) => (g ? { id: g.id, d: pubDrawing(drawingOf(r, g.d)), card: cardOf(r, g.c).text, to: g.to, wins: g.wins } : null);
  function gfDuel(r) { r.ch = r.order[r.ci]; r.votes = {}; r.hit = null; setPhase('gf_battle', D('gf_battle')); }
  const voters = (r) => { const a = giftOf(r, r.champ), b = giftOf(r, r.ch); return seated().filter((id) => id !== a.by && id !== b.by); };
  MGP.gf_battle = {
    next(r) {
      const n0 = Object.values(r.votes).filter((v) => v === 0).length, n1 = Object.values(r.votes).filter((v) => v === 1).length;
      const win = n1 > n0 ? r.ch : r.champ; const lose = win === r.champ ? r.ch : r.champ; const g = giftOf(r, win); g.wins++;
      const credit = [drawingOf(r, g.d).by, cardOf(r, g.c).by, g.by];
      credit.forEach((id, k) => { if (id) { addPts(id, GF.win); stat(id, ['gfDraw', 'gfCard', 'gfBuild'][k]); } });
      r.hit = { win, lose, n: [n0, n1], stay: win === r.champ };
      r.champ = win; setPhase('gf_hit', D('gf_hit'));
    },
    need: (r, act) => { const v = voters(r); return { need: act.filter((p) => v.includes(p.id)), have: Object.keys(r.votes) }; },
    chair: (r, p, s) => (voters(r).includes(p.id) ? s(r.votes[p.id] !== undefined) : 'seated'),
    host(r, p) { Object.assign(p, { a: pubGift(r, giftOf(r, r.champ)), b: pubGift(r, giftOf(r, r.ch)), duel: r.ci, duels: r.order.length - 1, done: Object.keys(r.votes) }); },
    player(r, p, me) { Object.assign(p, { a: pubGift(r, giftOf(r, r.champ)), b: pubGift(r, giftOf(r, r.ch)), duel: r.ci, duels: r.order.length - 1, vote: r.votes[me.id] ?? null, can: voters(r).includes(me.id) }); },
    act(r, me, t, b) {
      if (t !== 'gfvote') return;
      if (!voters(r).includes(me.id)) return { err: 'Είναι δικό σου δώρο, δεν ψηφίζεις!', code: 409 };
      if (r.votes[me.id] !== undefined) return { err: 'already', code: 409 };
      const v = Number(b.v); if (v !== 0 && v !== 1) return { err: '', code: 400 };
      r.votes[me.id] = v; X.fx({ type: 'vote', id: me.id }); return {};
    }
  };
  MGP.gf_hit = {
    next(r) { r.ci++; if (r.ci < r.order.length) return gfDuel(r); gfWin(r); },
    host(r, p) { Object.assign(p, { hit: r.hit, a: pubGift(r, giftOf(r, r.hit.win)), b: pubGift(r, giftOf(r, r.hit.lose)), duel: r.ci, duels: r.order.length - 1 }); },
    player(r, p, me) { const g = giftOf(r, r.hit.win); Object.assign(p, { hit: r.hit, mineWin: !!g && [drawingOf(r, g.d).by, cardOf(r, g.c).by, g.by].includes(me.id) }); }
  };
  function gfWin(r) {
    const g = giftOf(r, r.champ); r.want = null;
    if (g) { addPts(g.by, GF.champ); stat(g.by, 'gfChamp'); }
    setPhase('gf_win', D('gf_win'));
  }
  const credits = (r, g) => (g ? { draw: drawingOf(r, g.d).by, card: cardOf(r, g.c).by, by: g.by } : null);
  MGP.gf_win = {
    next(r) { finish(r, [['periti', 'gfBuild'], ['zografos', 'gfDraw'], ['kartas', 'gfCard']]); },
    need: (r, act) => { const g = giftOf(r, r.champ); return { need: g ? act.filter((p) => p.id === g.to) : [], have: r.want !== null && g ? [g.to] : [] }; },
    chair: (r, p, s) => { const g = giftOf(r, r.champ); return g && p.id === g.to ? s(r.want !== null) : 'seated'; },
    host(r, p) { const g = giftOf(r, r.champ); Object.assign(p, { g: pubGift(r, g), cr: credits(r, g), want: r.want, champ: GF.champ, wantPts: GF.want }); },
    player(r, p, me) { const g = giftOf(r, r.champ); Object.assign(p, { g: pubGift(r, g), cr: credits(r, g), want: r.want, rec: !!g && g.to === me.id }); },
    act(r, me, t, b) {
      if (t !== 'gfwant') return;
      const g = giftOf(r, r.champ); if (!g || g.to !== me.id) return { err: '', code: 409 };
      if (r.want !== null) return { err: 'already', code: 409 };
      r.want = !!b.v; if (r.want) addPts(g.by, GF.want); X.fx({ type: r.want ? 'gfwant' : 'gfback' }); return {};
    }
  };

  // =====================================================================
  // ΧΙΟΝΟΠΟΛΕΜΟΣ
  // Στο κινητό: «Βρες το παράταιρο» ξανά και ξανά (+50 το καθένα, και κερδίζεις χιονόμπαλα).
  // Πέτα χιονόμπαλες σε άλλους: το κινητό τους σκεπάζεται με χιόνι και πρέπει να το τρίψουν για να συνεχίσουν.
  // Δύο γύροι (στον δεύτερο, διπλές χιονόμπαλες).
  // =====================================================================
  const XP = { ok: 50, hit: 25, maxBalls: 5, rounds: 2, gap: 450 };
  MG.xioni = {
    start(r) { r.ps = starters(); r.round = 0; r.tot = {}; setPhase('xp_how', D('xp_how')); }
  };
  function xpRound(r) {
    r.round++;
    if (r.round > XP.rounds || seated().length < 2) return xpEnd(r);
    r.prog = {}; r.balls = {}; r.hits = {}; r.thrown = {}; r.lastOk = {};
    r.ps.forEach((id) => { r.prog[id] = 0; r.balls[id] = 1; r.hits[id] = 0; r.thrown[id] = 0; });
    setPhase('xp_go', D('xp_go'));
  }
  const xpBase = (r) => ({ round: r.round, rounds: XP.rounds, prog: r.prog, balls: r.balls, hits: r.hits, order: r.ps });
  MGP.xp_how = { next(r) { xpRound(r); }, host() {}, player(r, p, me) { p.spectator = !inGame(r, me); } };
  MGP.xp_go = { next(r) { setPhase('xp_play', D('xp_play')); }, host(r, p) { Object.assign(p, xpBase(r)); }, player(r, p, me) { Object.assign(p, xpBase(r), { spectator: !inGame(r, me) }); } };
  MGP.xp_play = {
    next(r) {
      const rk = r.ps.slice().sort((a, b) => r.prog[b] - r.prog[a]);
      r.ps.forEach((id) => { r.tot[id] = (r.tot[id] || 0) + r.prog[id]; });
      r.res = { rk, prog: Object.assign({}, r.prog), hits: Object.assign({}, r.hits), thrown: Object.assign({}, r.thrown) };
      setPhase('xp_end', D('xp_end'));
    },
    host(r, p) { Object.assign(p, xpBase(r)); },
    player(r, p, me) { Object.assign(p, xpBase(r), { me: me.id, myBalls: r.balls[me.id] || 0, myHits: r.hits[me.id] || 0, myProg: r.prog[me.id] || 0, spectator: !inGame(r, me), dbl: r.round === 2 }); },
    act(r, me, t, b) {
      if (!inGame(r, me)) return { err: '', code: 409 };
      if (t === 'xpok') {
        const t0 = X.now(); if (r.lastOk[me.id] && t0 - r.lastOk[me.id] < XP.gap) return { err: '', code: 429, quiet: true };
        r.lastOk[me.id] = t0; r.prog[me.id]++; addPts(me.id, XP.ok); stat(me.id, 'xpOk');
        r.balls[me.id] = Math.min(XP.maxBalls, (r.balls[me.id] || 0) + (r.round === 2 ? 2 : 1)); return {};
      }
      if (t === 'xpthrow') {
        if ((r.balls[me.id] || 0) < 1) return { err: 'Δεν έχεις χιονόμπαλες!', code: 409, quiet: true };
        if (!r.ps.includes(b.to) || b.to === me.id) return { err: '', code: 400 };
        r.balls[me.id]--; r.hits[b.to]++; r.thrown[me.id]++; addPts(me.id, XP.hit); stat(me.id, 'xpThrow'); stat(b.to, 'xpHit');
        X.fx({ type: 'xpthrow', from: me.id, to: b.to }); return {};
      }
    }
  };
  MGP.xp_end = {
    next(r) { xpRound(r); },
    host(r, p) { Object.assign(p, xpBase(r), { res: r.res, ok: XP.ok }); },
    player(r, p, me) { Object.assign(p, xpBase(r), { res: r.res, mine: r.res.prog[me.id] || 0, rank: r.res.rk.indexOf(me.id) + 1 }); }
  };
  function xpEnd(r) { finish(r, [['skopeftis', 'xpThrow'], ['xionanthropos', 'xpHit'], ['ergatis', 'xpOk']]); }

  // =====================================================================
  // ΤΑ ΔΩΡΑ ΤΟΥ ΠΑΝΤΕΛΗ (μόνο στις γιορτές, στη Βραδιά, κάθε δύο γύρους)
  // Τρία κλειστά δώρα. Ο καθένας διαλέγει ένα (ίδιο δώρο = ίδια τύχη). Ο τελευταίος κρυφοκοιτάει ένα.
  // =====================================================================
  const GPX = { gold: 300, mid: 150, coal: -150, steal: 200, share: 100 };
  const giftTime = () => G().settings.table === 'vradia' && X.xmasNow() && G().planIdx < G().plan.length - 1 && G().planIdx % 2 === 1 && !(G().gpDone || {})[G().planIdx];
  function startGifts(then) {
    const g = G(); g.gpDone = g.gpDone || {}; g.gpDone[g.planIdx] = 1;
    const ks = shuffle(Object.keys(GPX)).slice(0, 3);
    const by = g.players.filter((p) => p.kind && live(p)).sort((a, b) => a.score - b.score);
    g.gp = { ks, picks: {}, then, last: by.length > 2 ? by[0].id : null, peek: Math.floor(Math.random() * 3), res: null };
    setPhase('gp_pick', D('gp_pick'));
  }
  MGP.gp_pick = {
    next() {
      const g = G(); const gp = g.gp; const ids = seated(); const lead = () => g.players.filter((p) => p.kind && live(p)).sort((a, b) => b.score - a.score);
      ids.forEach((id) => { if (gp.picks[id] === undefined) gp.picks[id] = Math.floor(Math.random() * 3); });
      const delta = {};
      const add = (id, n) => { delta[id] = (delta[id] || 0) + n; addPts(id, n); };
      ids.forEach((id) => {
        const k = gp.ks[gp.picks[id]];
        if (k === 'steal') { const L = lead().find((p) => p.id !== id); if (L) { add(L.id, -GPX.steal); add(id, GPX.steal); } }
        else if (k === 'share') ids.filter((x) => x !== id).forEach((x) => add(x, GPX.share));
        else add(id, GPX[k]);
      });
      gp.res = { delta }; setPhase('gp_open', D('gp_open'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(G().gp.picks) }),
    chair: (r, p, s) => s(G().gp.picks[p.id] !== undefined),
    host(r, p) { p.done = Object.keys(G().gp.picks); },
    player(r, p, me) { const gp = G().gp; Object.assign(p, { mine: gp.picks[me.id] ?? null, peek: gp.last === me.id ? { i: gp.peek, k: gp.ks[gp.peek] } : null }); },
    act(r, me, t, b) {
      if (t !== 'gppick') return; if (!me.kind) return { err: '', code: 409 };
      const gp = G().gp; if (gp.picks[me.id] !== undefined) return { err: 'already', code: 409 };
      const i = Number(b.i); if (![0, 1, 2].includes(i)) return { err: '', code: 400 };
      gp.picks[me.id] = i; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.gp_open = {
    next() { const then = G().gp.then; then(); },
    host(r, p) { const gp = G().gp; Object.assign(p, { ks: gp.ks, picks: gp.picks, delta: gp.res.delta, vals: GPX }); },
    player(r, p, me) { const gp = G().gp; Object.assign(p, { ks: gp.ks, mine: gp.picks[me.id], delta: gp.res.delta[me.id] || 0 }); }
  };

  const HOLD = ['kx_how', 'mo_how', 'tb_how', 'gf_how', 'xp_how'];
  const DUR = { kx_how: 120, kx_q: 22, kx_a: 8, mo_how: 120, mo_talk: 30, mo_pick: 12, mo_reveal: 9, tb_how: 120, tb_ready: 6, tb_turn: 45, tb_sum: 7,
    gf_how: 120, gf_draw: 80, gf_card: 50, gf_build: 50, gf_battle: 15, gf_hit: 4, gf_win: 14, xp_how: 120, xp_go: 4, xp_play: 50, xp_end: 9, gp_pick: 15, gp_open: 8 };
  const TCAT = { kx_q: 'vote', kx_a: 'reveal', mo_reveal: 'reveal', tb_sum: 'reveal', gf_draw: 'write', gf_card: 'write', gf_build: 'write', gf_battle: 'vote', xp_end: 'reveal' };
  return { MG, MGP, DUR, TCAT, INFO, HOLD, giftTime, startGifts };
};
