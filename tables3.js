// Τα γιορτινά και τα καινούρια «τραπέζια»:
//   partaola  «Πάρ' τα Όλα»: η σβούρα της Πρωτοχρονιάς, με μπλόφα. Κουραμπιέδες για μάρκες.
// Ίδια μορφή με τα tables.js / tables2.js: κάθε φάση δηλώνει next / need / chair / host / player / act.
'use strict';

module.exports = function (X) {
  const { setPhase, D, shuffle, live, byId, addPts } = X;
  const G = () => X.G;
  const MG = {}, MGP = {};
  const stat = (id, k, n) => { const p = byId(id); if (p) p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
  const here = (id) => { const p = byId(id); return !!p && live(p); };
  const starters = () => shuffle(G().players.filter((p) => p.kind && live(p)).map((p) => p.id));
  const INFO = { partaola: { min: 3 } };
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

  const HOLD = ['pt_how', 'pt_table'];
  const DUR = { pt_how: 120, pt_spin: 12, pt_claim: 18, pt_doubt: 8, pt_reveal: 9, pt_table: 60 };
  const TCAT = {};
  return { MG, MGP, DUR, TCAT, INFO, HOLD, SKIPPABLE: [], PT, FACE_KEYS };
};
