// Τα γιορτινά και τα καινούρια «τραπέζια»:
//   partaola  «Πάρ' τα Όλα»: η σβούρα της Πρωτοχρονιάς, με μπλόφα. Κουραμπιέδες για μάρκες.
// Ίδια μορφή με τα tables.js / tables2.js: κάθε φάση δηλώνει next / need / chair / host / player / act.
'use strict';

module.exports = function (X) {
  const { setPhase, D, shuffle, live, byId, addPts, cleanText } = X;
  const G = () => X.G;
  const MG = {}, MGP = {};
  const stat = (id, k, n) => { const p = byId(id); if (p) p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
  const here = (id) => { const p = byId(id); return !!p && live(p); };
  const starters = () => shuffle(G().players.filter((p) => p.kind && live(p)).map((p) => p.id));
  const INFO = { partaola: { min: 3 }, psema: { min: 3 }, kompoloi: { min: 3, hot: true } };
  function finish(r, list) {
    const ps = r.ps.map(byId).filter(Boolean); const used = new Set(); const aw = [];
    for (const [key, k] of list) {
      const p = ps.filter((x) => (x.stats[k] || 0) > 0 && !used.has(x.id)).sort((a, b) => b.stats[k] - a.stats[k])[0];
      if (p) { used.add(p.id); aw.push({ key, id: p.id, n: p.stats[k] }); }
    }
    r.awards = aw; X.finalPhase();
  }

  // =====================================================================
  // ΠΑΡ' ΤΑ ΟΛΑ
  // Κάθε παίκτης ξεκινά με 10 κουραμπιέδες. Στην αρχή κάθε γύρου όλοι βάζουν έναν στο ταψί.
  // Με τη σειρά, ο καθένας γυρίζει τη σβούρα. Το αποτέλεσμα το βλέπει ΜΟΝΟ αυτός, στο κινητό του,
  // και ανακοινώνει ό,τι θέλει. Οι άλλοι έχουν λίγα δευτερόλεπτα να πατήσουν «Ψέματα!».
  //   Κανείς δεν τον αμφισβήτησε → ισχύει ό,τι είπε (ακόμα κι αν ήταν ψέμα).
  //   Τον έπιασαν να λέει ψέματα → δίνει 2 σε κάθε κατήγορο και ισχύει η αλήθεια.
  //   Έλεγε αλήθεια → κάθε κατήγορος του δίνει 2 και ισχύει αυτό που είπε.
  // Στο τέλος κάθε κουραμπιές αξίζει 100 πόντους.
  // =====================================================================
  const PT = { start: 10, ante: 1, fine: 2, worth: 100 };
  // [κλειδί, βάρος]: πόσο συχνά πέφτει κάθε πλευρά
  const FACES = [['put1', 2], ['put2', 1.2], ['take1', 2], ['half', 1.4], ['all', 0.8], ['everyone', 1], ['panteli', 0.8], ['none', 1.3]];
  const FACE_KEYS = FACES.map((f) => f[0]);
  const roll = () => { const tot = FACES.reduce((s, f) => s + f[1], 0); let x = Math.random() * tot; for (const [k, w] of FACES) { if ((x -= w) < 0) return k; } return 'none'; };

  MG.partaola = {
    start(r) {
      r.ps = starters(); r.stack = {}; r.ps.forEach((id) => { r.stack[id] = PT.start; });
      r.pot = 0; r.round = 0; r.rounds = r.ps.length <= 4 ? 3 : r.ps.length <= 8 ? 2 : 1;
      r.log = []; r.eaten = 0;
      setPhase('pt_how', D('pt_how'));
    }
  };
  const ptIn = (r, me) => r.ps.includes(me.id);
  const pay = (r, from, to, n) => { // από παίκτη σε παίκτη ή στο ταψί ('pot'), όσο έχει
    const have = from === 'pot' ? r.pot : (r.stack[from] || 0); const k = Math.max(0, Math.min(have, n));
    if (from === 'pot') r.pot -= k; else r.stack[from] -= k;
    if (to === 'pot') r.pot += k; else if (to) r.stack[to] = (r.stack[to] || 0) + k;
    return k;
  };
  function ptRound(r) {
    r.round++;
    r.order = r.ps.filter(here);
    if (r.order.length < 2 || r.round > r.rounds) return ptEnd(r);
    r.order.forEach((id) => pay(r, id, 'pot', PT.ante)); // όλοι βάζουν έναν
    r.ti = -1; ptNext(r);
  }
  function ptNext(r) {
    r.ti++;
    while (r.ti < r.order.length && !here(r.order[r.ti])) r.ti++;
    if (r.ti >= r.order.length) return setPhase('pt_table', D('pt_table'));
    r.spinner = r.order[r.ti]; r.face = null; r.claim = null; r.doubt = []; r.res = null; r.spun = false;
    setPhase('pt_spin', D('pt_spin'));
  }
  // εφαρμόζει μια πλευρά για τον παίκτη που γύρισε· επιστρέφει πόσα πήρε/έδωσε
  function apply(r, id, face) {
    const before = r.stack[id];
    if (face === 'put1') pay(r, id, 'pot', 1);
    else if (face === 'put2') pay(r, id, 'pot', 2);
    else if (face === 'take1') pay(r, 'pot', id, 1);
    else if (face === 'half') pay(r, 'pot', id, Math.floor(r.pot / 2));
    else if (face === 'all') { pay(r, 'pot', id, r.pot); stat(id, 'ptAll'); }
    else if (face === 'everyone') r.order.filter(here).forEach((x) => pay(r, x, 'pot', 1));
    else if (face === 'panteli') r.eaten += pay(r, 'pot', null, 2);
    return r.stack[id] - before;
  }
  const ptBase = (r) => ({ stack: r.stack, pot: r.pot, round: r.round, rounds: r.rounds, spinner: r.spinner, order: r.order, idx: r.ti + 1 });
  MGP.pt_how = {
    next(r) { ptRound(r); },
    host(r, p) { Object.assign(p, { n: r.ps.length, start: PT.start, rounds: r.rounds }); },
    player(r, p, me) { p.start = PT.start; p.spectator = !ptIn(r, me); }
  };
  MGP.pt_spin = {
    next(r) { if (!r.face) r.face = roll(); setPhase('pt_claim', D('pt_claim')); },
    need: (r, act) => ({ need: act.filter((p) => p.id === r.spinner), have: r.spun ? [r.spinner] : [] }),
    chair: (r, p, s) => (p.id === r.spinner ? s(r.spun) : 'seated'),
    host(r, p) { Object.assign(p, ptBase(r)); },
    player(r, p, me) { Object.assign(p, ptBase(r), { me: r.stack[me.id] || 0, mine: me.id === r.spinner, spectator: !ptIn(r, me) }); },
    act(r, me, t) {
      if (t !== 'pspin') return;
      if (me.id !== r.spinner) return { err: '', code: 409 };
      if (r.spun) return { err: 'already', code: 409 };
      r.spun = true; r.face = roll(); X.fx({ type: 'ptspin' }); return {};
    }
  };
  MGP.pt_claim = {
    next(r) {
      if (!r.claim) r.claim = r.face; // δεν διάλεξε: λέει την αλήθεια
      r.doubt = []; setPhase('pt_doubt', D('pt_doubt'));
    },
    need: (r, act) => ({ need: act.filter((p) => p.id === r.spinner), have: r.claim ? [r.spinner] : [] }),
    chair: (r, p, s) => (p.id === r.spinner ? s(!!r.claim) : 'seated'),
    host(r, p) { Object.assign(p, ptBase(r)); },
    player(r, p, me) {
      Object.assign(p, ptBase(r), { me: r.stack[me.id] || 0, mine: me.id === r.spinner, spectator: !ptIn(r, me) });
      if (me.id === r.spinner) { p.face = r.face; p.claim = r.claim; p.faces = FACE_KEYS; }
    },
    act(r, me, t, b) {
      if (t !== 'pclaim') return;
      if (me.id !== r.spinner) return { err: '', code: 409 };
      if (r.claim) return { err: 'already', code: 409 };
      if (!FACE_KEYS.includes(b.v)) return { err: '', code: 400 };
      r.claim = b.v; return {};
    }
  };
  MGP.pt_doubt = {
    next(r) {
      const s = r.spinner; const lie = r.claim !== r.face; const moves = {};
      const add = (id, n) => { moves[id] = (moves[id] || 0) + n; };
      let applied;
      if (!r.doubt.length) {
        applied = r.claim; add(s, apply(r, s, r.claim));
        if (lie) stat(s, 'ptLie');
      } else if (lie) {
        r.doubt.forEach((id) => { const k = pay(r, s, id, PT.fine); add(id, k); add(s, -k); stat(id, 'ptCatch'); });
        applied = r.face; add(s, apply(r, s, r.face));
      } else {
        r.doubt.forEach((id) => { const k = pay(r, id, s, PT.fine); add(s, k); add(id, -k); });
        applied = r.claim; add(s, apply(r, s, r.claim)); stat(s, 'ptHonest');
      }
      r.res = { lie, caught: lie && r.doubt.length > 0, applied, moves, doubt: r.doubt.slice() };
      r.log.push({ s, face: r.face, claim: r.claim, doubt: r.doubt.length });
      setPhase('pt_reveal', D('pt_reveal'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.order.includes(p.id) && p.id !== r.spinner), have: r.doubt }),
    chair: (r, p, s) => (p.id === r.spinner || !r.order.includes(p.id) ? 'seated' : s(r.doubt.includes(p.id))),
    host(r, p) { Object.assign(p, ptBase(r), { claim: r.claim, doubt: r.doubt }); },
    player(r, p, me) { Object.assign(p, ptBase(r), { me: r.stack[me.id] || 0, mine: me.id === r.spinner, claim: r.claim, doubted: r.doubt.includes(me.id), spectator: !ptIn(r, me) || !r.order.includes(me.id) }); },
    act(r, me, t) {
      if (t !== 'pdoubt') return;
      if (me.id === r.spinner || !r.order.includes(me.id)) return { err: '', code: 409 };
      if (r.doubt.includes(me.id)) return { err: 'already', code: 409 };
      r.doubt.push(me.id); X.fx({ type: 'ptdoubt', id: me.id }); return {};
    }
  };
  MGP.pt_reveal = {
    next(r) { ptNext(r); },
    host(r, p) { Object.assign(p, ptBase(r), { face: r.face, claim: r.claim, res: r.res, eaten: r.eaten }); },
    player(r, p, me) { Object.assign(p, ptBase(r), { me: r.stack[me.id] || 0, mine: me.id === r.spinner, face: r.face, claim: r.claim, res: r.res, delta: (r.res && r.res.moves[me.id]) || 0, spectator: !ptIn(r, me) }); }
  };
  MGP.pt_table = {
    next(r) { ptRound(r); },
    host(r, p) { Object.assign(p, ptBase(r), { last: r.round >= r.rounds }); },
    player(r, p, me) { Object.assign(p, ptBase(r), { me: r.stack[me.id] || 0, place: ptPlace(r, me.id), spectator: !ptIn(r, me) }); }
  };
  const ptPlace = (r, id) => 1 + r.ps.filter((x) => (r.stack[x] || 0) > (r.stack[id] || 0)).length;
  function ptEnd(r) {
    r.ps.forEach((id) => { if (r.stack[id]) addPts(id, r.stack[id] * PT.worth); stat(id, 'ptKour', r.stack[id] || 0); });
    finish(r, [['mplofas', 'ptLie'], ['ntetektiv', 'ptCatch'], ['tyxeros', 'ptAll'], ['timios', 'ptHonest']]);
  }

  // =====================================================================
  // ΤΟ ΨΕΜΑ
  // Μοιράζονται 7 χαρτιά στον καθένα (στο κινητό). Κάθε σειρά «ζητάμε» ένα νούμερο: Άσσους, μετά Δυάρια κ.ο.κ.
  // Αυτός που παίζει ρίχνει 1–4 χαρτιά κλειστά και λέει ότι είναι όλα το νούμερο που ζητάμε.
  // Οι άλλοι πατάνε «Ψέμα!» (μετράει ο πρώτος). Αν ήταν ψέμα, ο ψεύτης παίρνει όλη τη στοίβα.
  // Αν ήταν αλήθεια, τη στοίβα την παίρνει αυτός που φώναξε. Όποιος ξεφορτωθεί πρώτος τα χαρτιά του κερδίζει.
  // =====================================================================
  const YS = { hand: 7, maxPlay: 4, win: 1500, perLeft: 100, base: 800, catch: 200 };
  MG.psema = {
    start(r) {
      r.ps = starters(); const decks = Math.max(1, Math.ceil(r.ps.length * YS.hand / 44));
      let deck = []; let id = 0;
      for (let d = 0; d < decks; d++) for (let rk = 1; rk <= 13; rk++) for (let su = 0; su < 4; su++) deck.push({ id: 'c' + (id++), r: rk, s: su });
      deck = shuffle(deck);
      r.hand = {}; r.ps.forEach((pid) => { r.hand[pid] = deck.splice(0, YS.hand); });
      r.pile = []; r.rank = 1; r.ti = -1; r.turns = 0; r.maxTurns = r.ps.length * 5; r.last = null; r.winner = null;
      setPhase('ys_how', D('ys_how'));
    }
  };
  const ysIn = (r, me) => r.ps.includes(me.id);
  const counts = (r) => { const o = {}; r.ps.forEach((id) => { o[id] = (r.hand[id] || []).length; }); return o; };
  function ysNext(r) {
    if (r.winner || r.turns >= r.maxTurns) return ysEnd(r);
    const live = r.ps.filter(here); if (live.length < 2) return ysEnd(r);
    for (let k = 0; k < r.ps.length; k++) { r.ti = (r.ti + 1) % r.ps.length; if (here(r.ps[r.ti])) break; }
    r.cur = r.ps[r.ti]; r.played = null; r.doubter = null; r.res = null; r.turns++;
    setPhase('ys_turn', D('ys_turn'));
  }
  const ysBase = (r) => ({ counts: counts(r), pile: r.pile.length, rank: r.rank, cur: r.cur, order: r.ps, turn: r.turns, maxTurns: r.maxTurns });
  MGP.ys_how = {
    next(r) { ysNext(r); },
    host(r, p) { Object.assign(p, { n: r.ps.length, hand: YS.hand }); },
    player(r, p, me) { p.spectator = !ysIn(r, me); p.hand = r.hand[me.id] || []; }
  };
  function ysPlay(r, id, ids) {
    const h = r.hand[id] || []; const cards = ids.map((x) => h.find((c) => c.id === x)).filter(Boolean);
    if (!cards.length) cards.push(h[Math.floor(Math.random() * h.length)]); // δεν πρόλαβε: ρίχνει ένα στην τύχη
    r.hand[id] = h.filter((c) => !cards.includes(c));
    r.pile.push(...cards); r.played = { id, cards, n: cards.length, rank: r.rank };
  }
  MGP.ys_turn = {
    next(r) {
      if (!r.played) { if (!(r.hand[r.cur] || []).length) return ysNext(r); ysPlay(r, r.cur, []); }
      setPhase('ys_doubt', D('ys_doubt'));
    },
    need: (r, act) => ({ need: act.filter((p) => p.id === r.cur), have: r.played ? [r.cur] : [] }),
    chair: (r, p, s) => (p.id === r.cur ? s(!!r.played) : 'seated'),
    host(r, p) { Object.assign(p, ysBase(r)); },
    player(r, p, me) { Object.assign(p, ysBase(r), { mine: me.id === r.cur, hand: r.hand[me.id] || [], max: YS.maxPlay, spectator: !ysIn(r, me) }); },
    act(r, me, t, b) {
      if (t !== 'yplay') return;
      if (me.id !== r.cur) return { err: '', code: 409 };
      if (r.played) return { err: 'already', code: 409 };
      const ids = Array.isArray(b.cards) ? b.cards.filter((x) => typeof x === 'string').slice(0, YS.maxPlay) : [];
      const h = r.hand[me.id] || [];
      if (!ids.length || ids.some((x) => !h.find((c) => c.id === x)) || new Set(ids).size !== ids.length) return { err: 'Διάλεξε 1 έως 4 χαρτιά.', code: 400 };
      ysPlay(r, me.id, ids); X.fx({ type: 'ysplay', n: ids.length }); return {};
    }
  };
  MGP.ys_doubt = {
    next(r) {
      const pl = r.played; const lie = pl.cards.some((c) => c.r !== pl.rank); let taker = null;
      if (r.doubter) {
        taker = lie ? pl.id : r.doubter;
        if (lie) { stat(r.doubter, 'ysCatch'); addPts(r.doubter, YS.catch); } else stat(pl.id, 'ysHonest');
        r.hand[taker] = (r.hand[taker] || []).concat(r.pile); r.pile = [];
      } else if (lie) stat(pl.id, 'ysLie');
      if (!(r.hand[pl.id] || []).length && taker !== pl.id) r.winner = pl.id;
      r.res = { lie, doubter: r.doubter, taker, cards: pl.cards, n: pl.n, rank: pl.rank, by: pl.id, winner: r.winner };
      r.rank = r.rank % 13 + 1;
      setPhase('ys_reveal', D('ys_reveal'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.ps.includes(p.id) && p.id !== r.cur), have: r.doubter ? act.filter((p) => r.ps.includes(p.id) && p.id !== r.cur).map((p) => p.id) : [] }),
    chair: (r, p, s) => (p.id === r.cur || !r.ps.includes(p.id) ? 'seated' : s(r.doubter === p.id)),
    host(r, p) { Object.assign(p, ysBase(r), { played: { id: r.played.id, n: r.played.n, rank: r.played.rank }, doubter: r.doubter }); },
    player(r, p, me) { Object.assign(p, ysBase(r), { mine: me.id === r.cur, played: { id: r.played.id, n: r.played.n, rank: r.played.rank }, doubter: r.doubter, hand: r.hand[me.id] || [], spectator: !ysIn(r, me) }); },
    act(r, me, t) {
      if (t !== 'ydoubt') return;
      if (me.id === r.cur || !ysIn(r, me)) return { err: '', code: 409 };
      if (r.doubter) return { err: r.doubter === me.id ? 'already' : 'Πρόλαβε άλλος!', code: 409 };
      r.doubter = me.id; X.fx({ type: 'ysdoubt', id: me.id }); return {};
    }
  };
  MGP.ys_reveal = {
    next(r) { ysNext(r); },
    host(r, p) { Object.assign(p, ysBase(r), { res: r.res }); },
    player(r, p, me) { Object.assign(p, ysBase(r), { res: r.res, hand: r.hand[me.id] || [], spectator: !ysIn(r, me) }); }
  };
  function ysEnd(r) {
    r.ps.forEach((id) => { const n = (r.hand[id] || []).length; const pts = (id === r.winner ? YS.win : 0) + Math.max(0, YS.base - n * YS.perLeft); if (pts) addPts(id, pts); if (id === r.winner) stat(id, 'ysWin'); });
    finish(r, [['ysfirst', 'ysWin'], ['ysdetective', 'ysCatch'], ['yspsefths', 'ysLie'], ['ystimios', 'ysHonest']]);
  }

  // =====================================================================
  // ΤΟ ΚΟΜΠΟΛΟΪ (καυτή πατάτα)
  // Βγαίνει μια κατηγορία. Όποιος έχει το κομπολόι γράφει μια λέξη που ταιριάζει και το πετάει σε άλλον.
  // Δεν πετάς πίσω σε αυτόν που σου το πέταξε. Ένα κρυφό φυτίλι καίγεται: όταν σκάσει, όποιος το κρατάει «κάηκε».
  // Κάθε πέταμα +100. Όσοι δεν κάηκαν στον γύρο παίρνουν +150.
  // =====================================================================
  const KO = { throw: 100, safe: 150, rounds: 5, fuse: [22, 44] };
  const KO_CATS = {
    normal: ['Ελληνικό νησί', 'Φαγητό της γιαγιάς', 'Κάτι που έχει κάθε καφενείο', 'Ζώο της φάρμας', 'Ελληνική πόλη', 'Κάτι που παίρνεις στην παραλία', 'Ελληνικό τραγούδι (τίτλος)', 'Γλυκό', 'Χώρα της Ευρώπης', 'Κάτι στο ψυγείο', 'Επάγγελμα', 'Κάτι που κάνουμε το Πάσχα', 'Όνομα που ξεκινά από Μ', 'Ποδοσφαιρική ομάδα', 'Λαχανικό', 'Κάτι κόκκινο', 'Έπιπλο', 'Κάτι που κάνεις στον γάμο', 'Ελληνικό ποτό', 'Μέσο μεταφοράς', 'Κάτι που λέει η μάνα σου', 'Φρούτο', 'Κάτι που φοράς τον χειμώνα', 'Χριστουγεννιάτικο πράγμα', 'Παιχνίδι που παίζαμε μικροί'],
    hot: ['Κάτι που λες μετά το τρίτο ποτό', 'Μέρος για ραντεβού', 'Δικαιολογία για να μην απαντήσεις σε μήνυμα', 'Κάτι στο κομοδίνο', 'Ποτό που μετανιώνεις', 'Κάτι που κάνεις μεθυσμένος', 'Λέξη για τον/την πρώην', 'Σέξι επάγγελμα', 'Κάτι που κρύβεις από τη μάνα σου', 'Ατάκα για φλερτ', 'Τραγούδι για σκυλάδικο', 'Κάτι που βρίσκεις σε μπαρ', 'Δικαιολογία για να μείνεις σπίτι του/της', 'Κάτι άβολο στο πρώτο ραντεβού', 'Μέρος για φιλί']
  };
  MG.kompoloi = {
    start(r) {
      r.ps = starters(); r.round = 0; r.rounds = Math.min(KO.rounds, Math.max(3, r.ps.length));
      r.cats = shuffle(KO_CATS[G().mode === 'hot' ? 'hot' : 'normal'].slice()); r.next = null;
      setPhase('ko_how', D('ko_how'));
    }
  };
  const koIn = (r, me) => r.ps.includes(me.id);
  function koRound(r) {
    r.round++;
    const live = r.ps.filter(here);
    if (r.round > r.rounds || live.length < 2) return koEnd(r);
    r.cat = r.cats[(r.round - 1) % r.cats.length];
    r.holder = r.next && live.includes(r.next) ? r.next : live[Math.floor(Math.random() * live.length)];
    r.prev = null; r.words = []; r.used = {}; r.boom = null;
    setPhase('ko_cat', D('ko_cat'));
  }
  const koBase = (r) => ({ round: r.round, rounds: r.rounds, cat: r.cat, holder: r.holder, prev: r.prev, order: r.ps.filter(here), words: r.words.slice(-8), n: r.words.length });
  MGP.ko_how = {
    next(r) { koRound(r); },
    host(r, p) { Object.assign(p, { rounds: r.rounds }); },
    player(r, p, me) { p.spectator = !koIn(r, me); }
  };
  MGP.ko_cat = {
    next(r) { const f = KO.fuse[0] + Math.random() * (KO.fuse[1] - KO.fuse[0]); setPhase('ko_play', Math.max(4, f * (X.SPEED || 1)), true); },
    host(r, p) { Object.assign(p, koBase(r)); },
    player(r, p, me) { Object.assign(p, koBase(r), { mine: me.id === r.holder, spectator: !koIn(r, me) }); }
  };
  MGP.ko_play = {
    next(r) {
      const h = r.holder; stat(h, 'koBoom');
      const safe = r.ps.filter((id) => here(id) && id !== h); safe.forEach((id) => addPts(id, KO.safe));
      r.boom = { id: h, words: r.words.slice(), safe }; r.next = h;
      setPhase('ko_boom', D('ko_boom'));
    },
    host(r, p) { Object.assign(p, koBase(r), { hide: true }); },
    player(r, p, me) { Object.assign(p, koBase(r), { mine: me.id === r.holder, hide: true, spectator: !koIn(r, me) }); },
    act(r, me, t, b) {
      if (t !== 'kthrow') return;
      if (me.id !== r.holder) return { err: 'Δεν το έχεις εσύ πια!', code: 409 };
      const w = cleanText(b && b.text, 30); if (!w || w.length < 2) return { err: 'Γράψε μια λέξη πρώτα.', code: 400 };
      const key = w.toLocaleLowerCase('el').normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (r.used[key]) return { err: 'Αυτό το είπαν ήδη!', code: 400 };
      const live = r.ps.filter(here);
      if (!live.includes(b.to) || b.to === me.id) return { err: 'Διάλεξε σε ποιον το πετάς.', code: 400 };
      if (b.to === r.prev && live.length > 2) return { err: 'Όχι πίσω σε αυτόν/ή που σου το πέταξε!', code: 400 };
      r.used[key] = 1; r.words.push({ id: me.id, w }); addPts(me.id, KO.throw); stat(me.id, 'koThrow');
      r.prev = me.id; r.holder = b.to; X.fx({ type: 'kothrow', from: me.id, to: b.to });
      return {};
    }
  };
  MGP.ko_boom = {
    next(r) { koRound(r); },
    host(r, p) { Object.assign(p, koBase(r), { boom: r.boom }); },
    player(r, p, me) { Object.assign(p, koBase(r), { boom: r.boom, burnt: r.boom && r.boom.id === me.id, safe: !!(r.boom && r.boom.safe.includes(me.id)), spectator: !koIn(r, me) }); }
  };
  function koEnd(r) { finish(r, [['kokamikazi', 'koBoom'], ['kotaxys', 'koThrow']]); }

  // =====================================================================
  // ΠΟΙΟΣ ΘΑ…; (γύρος της Βραδιάς)
  // «Ποιος θα ξεχάσει τα κλειδιά του στον γάμο του;» Όλοι ψηφίζουν έναν από την παρέα (και τον εαυτό τους).
  // Όσοι ψήφισαν αυτόν που βγήκε πρώτος: +200 («ξέρεις την παρέα»). Ο «εκλεκτός»: +100 για την τιμή.
  // =====================================================================
  const PW = { herd: 200, chosen: 100 };
  MG.poios = {
    start(r) {
      const n = G().players.filter((p) => p.kind && live(p)).length > 8 ? 2 : 3;
      r.items = []; for (let i = 0; i < n; i++) r.items.push(X.takeContent('poios', X.bank('poios')));
      r.ii = 0; pwStart(r);
    }
  };
  function pwStart(r) { r.votes = {}; r.res = null; setPhase('pw_q', D('pw_q')); }
  const seated = () => G().players.filter((p) => p.kind && live(p)).map((p) => p.id);
  MGP.pw_q = {
    next(r) {
      const tally = {}; Object.values(r.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1; });
      const rows = Object.entries(tally).map(([id, n]) => ({ id, n, by: Object.keys(r.votes).filter((v) => r.votes[v] === id) })).sort((a, b) => b.n - a.n);
      const max = rows.length ? rows[0].n : 0; const top = rows.filter((x) => x.n === max && max > 0).map((x) => x.id);
      const pts = {};
      Object.entries(r.votes).forEach(([v, id]) => { if (top.includes(id) && top.length < 3) { pts[v] = (pts[v] || 0) + PW.herd; addPts(v, PW.herd); stat(v, 'pwHerd'); } });
      top.forEach((id) => { pts[id] = (pts[id] || 0) + PW.chosen; addPts(id, PW.chosen); stat(id, 'pwTop'); });
      r.res = { rows, top, pts, total: Object.keys(r.votes).length };
      setPhase('pw_a', D('pw_a'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.votes) }),
    chair: (r, p, s) => s(r.votes[p.id] !== undefined),
    host(r, p) { Object.assign(p, { q: r.items[r.ii], done: Object.keys(r.votes), idx: r.ii + 1, count: r.items.length, cands: seated() }); },
    player(r, p, me) { Object.assign(p, { q: r.items[r.ii], mine: r.votes[me.id] || null, idx: r.ii + 1, count: r.items.length, cands: seated() }); },
    act(r, me, t, b) {
      if (t !== 'pwvote') return;
      if (!me.kind) return { err: '', code: 409 };
      if (r.votes[me.id] !== undefined) return { err: 'already', code: 409 };
      if (!seated().includes(b.target)) return { err: 'Διάλεξε κάποιον από την παρέα.', code: 400 };
      r.votes[me.id] = b.target; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.pw_a = {
    next(r) { r.ii++; if (r.ii < r.items.length) return pwStart(r); X.scoresPhase(); },
    host(r, p) { Object.assign(p, { q: r.items[r.ii], res: r.res, idx: r.ii + 1, count: r.items.length, herd: PW.herd }); },
    player(r, p, me) { Object.assign(p, { q: r.items[r.ii], res: r.res, mine: r.votes[me.id] || null, pts: r.res.pts[me.id] || 0, idx: r.ii + 1, count: r.items.length }); }
  };

  const HOLD = ['pt_how', 'pt_table', 'ys_how', 'ko_how'];
  const DUR = { pt_how: 120, pt_spin: 12, pt_claim: 18, pt_doubt: 8, pt_reveal: 9, pt_table: 60, ys_how: 120, ys_turn: 30, ys_doubt: 7, ys_reveal: 7, ko_how: 120, ko_cat: 5, ko_play: 40, ko_boom: 9, pw_q: 25, pw_a: 9 };
  const TCAT = { pw_q: 'vote', pw_a: 'reveal', ys_reveal: 'reveal', pt_reveal: 'reveal', ko_boom: 'reveal' };
  return { MG, MGP, DUR, TCAT, INFO, HOLD, SKIPPABLE: [], PT, FACE_KEYS };
};
