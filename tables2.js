// Τα υπόλοιπα «τραπέζια»:
//   flitzani  «Το Φλιτζάνι»: γράφεις το μέλλον ενός φίλου, η παρέα μαντεύει ποιος το έγραψε.
//   proxenio  «Το Προξενιό»: η παρέα γράφει το προφίλ σου, εσύ λες ΝΑΙ / ΟΧΙ στα μηνύματά τους.
//   panigyri  «Το Πανηγύρι»: τέσσερα αγωνίσματα με το κινητό, μετάλλια.
// Ίδια μορφή με το tables.js: κάθε φάση δηλώνει next / need / chair / host / player / act.
'use strict';

module.exports = function (X) {
  const { setPhase, D, shuffle, live, byId, addPts, now, cleanText } = X;
  const G = () => X.G;
  const MG = {}, MGP = {};
  const stat = (id, k, n) => { const p = byId(id); if (p) p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
  const rnd = (n) => Math.floor(Math.random() * n);
  const here = (id) => { const p = byId(id); return !!p && live(p); };
  const starters = () => shuffle(G().players.filter((p) => p.kind && live(p)).map((p) => p.id));
  const isHot = () => G().mode === 'hot';
  const INFO = { flitzani: { min: 4 }, proxenio: { min: 4, hot: true }, panigyri: { min: 2 } };
  // βραβεία: [κλειδί βραβείου, στατιστικό]. Ένα βραβείο ανά παίκτη.
  function finish(r, list) {
    const ps = r.ps.map(byId).filter(Boolean); const used = new Set(); const aw = [];
    for (const [key, k] of list) {
      const p = ps.filter((x) => (x.stats[k] || 0) > 0 && !used.has(x.id)).sort((a, b) => b.stats[k] - a.stats[k])[0];
      if (p) { used.add(p.id); aw.push({ key, id: p.id, n: p.stats[k] }); }
    }
    r.awards = aw; X.finalPhase();
  }
  const text = (b, max) => cleanText(b && b.text, max);

  // =====================================================================
  // ΤΟ ΦΛΙΤΖΑΝΙ
  // =====================================================================
  const FL = { yes: 500, guess: 200, fool: 100, vote: 300, syms: 12 };
  MG.flitzani = {
    start(r) { r.ps = starters(); r.round = 0; r.rounds = r.ps.length <= 6 ? 2 : 1; setPhase('fl_how', D('fl_how')); }
  };
  MGP.fl_how = {
    next(r) { flRound(r); },
    host(r, p) { Object.assign(p, { n: r.ps.length, rounds: r.rounds }); },
    player() {}
  };
  const flSyms = () => shuffle(Array.from({ length: FL.syms }, (_, i) => i)).slice(0, 3);
  function flRound(r) {
    const o = shuffle(r.ps.filter(here));
    if (o.length < 3) return flGroup(r);
    r.round++; r.syms = flSyms(); r.order = o; r.texts = {};
    r.target = {}; o.forEach((id, i) => { r.target[id] = o[(i + 1) % o.length]; });
    setPhase('fl_write', D('fl_write'));
  }
  const flBase = (r) => ({ syms: r.syms, round: r.round, rounds: r.rounds });
  MGP.fl_write = {
    next(r) {
      r.reads = shuffle(r.order.filter((id) => r.texts[id])).map((id) => ({ a: id, s: r.target[id], text: r.texts[id] }));
      r.ri = -1; flNext(r);
    },
    need: (r, act) => ({ need: act.filter((p) => r.order.includes(p.id)), have: Object.keys(r.texts) }),
    chair: (r, p, s) => (r.order.includes(p.id) ? s(r.texts[p.id] !== undefined) : 'seated'),
    host(r, p) { Object.assign(p, flBase(r), { done: Object.keys(r.texts), n: r.order.length }); },
    player(r, p, me) { Object.assign(p, flBase(r), { target: r.target[me.id] || null, done: r.texts[me.id] !== undefined, max: 140, spectator: !r.order.includes(me.id) }); },
    act(r, me, t, b) {
      if (t !== 'answer') return;
      if (!r.order.includes(me.id)) return { err: '', code: 409 };
      if (r.texts[me.id] !== undefined) return { err: 'already', code: 409 };
      const tx = text(b, 140); if (!tx) return { err: 'Γράψε κάτι πρώτα.', code: 400 };
      r.texts[me.id] = tx; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  function flNext(r) {
    r.ri++;
    if (r.ri >= r.reads.length) return r.round < r.rounds ? flRound(r) : flGroup(r);
    r.verdict = null; r.guess = {};
    setPhase('fl_read', D('fl_read'));
  }
  const flCur = (r) => r.reads[r.ri];
  const flCands = (r, me) => { const c = flCur(r); return r.order.filter((id) => id !== c.s && id !== me); };
  const flRole = (r, me) => { const c = flCur(r); return me === c.s ? 'subject' : me === c.a ? 'author' : r.order.includes(me) ? 'guess' : 'watch'; };
  MGP.fl_read = {
    next(r) {
      const c = flCur(r); const gain = {}; const add = (id, n) => { gain[id] = (gain[id] || 0) + n; addPts(id, n); };
      if (r.verdict === true) { add(c.a, FL.yes); stat(c.a, 'flYes'); }
      const right = []; let fooled = 0;
      Object.entries(r.guess).forEach(([id, g]) => { if (g === c.a) { right.push(id); add(id, FL.guess); stat(id, 'flGuess'); } else fooled++; });
      if (fooled) { add(c.a, fooled * FL.fool); stat(c.a, 'flFool', fooled); }
      c.res = { verdict: r.verdict, right, fooled, gain };
      setPhase('fl_reveal', D('fl_reveal'));
    },
    need: (r, act) => { const c = flCur(r); return { need: act.filter((p) => r.order.includes(p.id) && p.id !== c.a), have: Object.keys(r.guess).concat(r.verdict !== null ? [c.s] : []) }; },
    chair: (r, p, s) => { const c = flCur(r); return p.id === c.a || !r.order.includes(p.id) ? 'seated' : s(p.id === c.s ? r.verdict !== null : r.guess[p.id] !== undefined); },
    host(r, p) { const c = flCur(r); Object.assign(p, flBase(r), { text: c.text, s: c.s, idx: r.ri + 1, count: r.reads.length, done: Object.keys(r.guess).concat(r.verdict !== null ? [c.s] : []) }); },
    player(r, p, me) {
      const c = flCur(r); const role = flRole(r, me.id);
      Object.assign(p, { text: c.text, s: c.s, role, idx: r.ri + 1, count: r.reads.length });
      if (role === 'subject') p.mine = r.verdict;
      if (role === 'guess') { p.cands = flCands(r, me.id); p.mine = r.guess[me.id] || null; }
    },
    act(r, me, t, b) {
      const c = flCur(r); const role = flRole(r, me.id);
      if (t === 'flv') {
        if (role !== 'subject') return { err: '', code: 409 };
        if (r.verdict !== null) return { err: 'already', code: 409 };
        r.verdict = !!b.v; return {};
      }
      if (t === 'flg') {
        if (role !== 'guess') return { err: '', code: 409 };
        if (r.guess[me.id]) return { err: 'already', code: 409 };
        if (!flCands(r, me.id).includes(b.id)) return { err: '', code: 400 };
        r.guess[me.id] = b.id; return {};
      }
      void c;
    }
  };
  MGP.fl_reveal = {
    next(r) { flNext(r); },
    host(r, p) { const c = flCur(r); Object.assign(p, flBase(r), { text: c.text, s: c.s, a: c.a, res: c.res, idx: r.ri + 1, count: r.reads.length }); },
    player(r, p, me) { const c = flCur(r); Object.assign(p, { a: c.a, s: c.s, role: flRole(r, me.id), verdict: c.res.verdict, right: c.res.right.includes(me.id), fooled: c.res.fooled, gain: c.res.gain[me.id] || 0 }); }
  };
  // Τελευταίος γύρος: ένα φλιτζάνι για όλη την παρέα
  function flGroup(r) {
    r.order = r.ps.filter(here); r.syms = flSyms(); r.gtexts = {};
    if (r.order.length < 3) return flEnd(r);
    setPhase('fl_gwrite', D('fl_gwrite'));
  }
  const flEnd = (r) => finish(r, [['kafetzou', 'flYes'], ['mantis', 'flGuess'], ['poker', 'flFool']]);
  MGP.fl_gwrite = {
    next(r) {
      r.gopts = shuffle(Object.keys(r.gtexts)).map((id, i) => ({ key: 'g' + i, id, text: r.gtexts[id] }));
      if (r.gopts.length < 2) return flEnd(r);
      r.gvotes = {}; setPhase('fl_gvote', D('fl_gvote'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.order.includes(p.id)), have: Object.keys(r.gtexts) }),
    chair: (r, p, s) => (r.order.includes(p.id) ? s(r.gtexts[p.id] !== undefined) : 'seated'),
    host(r, p) { Object.assign(p, { syms: r.syms, done: Object.keys(r.gtexts), n: r.order.length }); },
    player(r, p, me) { Object.assign(p, { syms: r.syms, done: r.gtexts[me.id] !== undefined, max: 140, spectator: !r.order.includes(me.id) }); },
    act(r, me, t, b) {
      if (t !== 'answer') return;
      if (!r.order.includes(me.id)) return { err: '', code: 409 };
      if (r.gtexts[me.id] !== undefined) return { err: 'already', code: 409 };
      const tx = text(b, 140); if (!tx) return { err: 'Γράψε κάτι πρώτα.', code: 400 };
      r.gtexts[me.id] = tx; X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  MGP.fl_gvote = {
    next(r) {
      const n = {}; Object.values(r.gvotes).forEach((k) => { n[k] = (n[k] || 0) + 1; });
      r.gres = r.gopts.map((o) => ({ key: o.key, id: o.id, text: o.text, votes: n[o.key] || 0 })).sort((a, b) => b.votes - a.votes);
      r.gres.forEach((o) => { if (o.votes) { addPts(o.id, o.votes * FL.vote); stat(o.id, 'flVotes', o.votes); } });
      setPhase('fl_gres', D('fl_gres'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.order.includes(p.id)), have: Object.keys(r.gvotes) }),
    chair: (r, p, s) => (r.order.includes(p.id) ? s(r.gvotes[p.id] !== undefined) : 'seated'),
    host(r, p) { Object.assign(p, { syms: r.syms, opts: r.gopts.map((o) => ({ key: o.key, text: o.text })), done: Object.keys(r.gvotes) }); },
    player(r, p, me) { Object.assign(p, { opts: r.gopts.map((o) => ({ key: o.key, text: o.text, own: o.id === me.id })), mine: r.gvotes[me.id] || null, spectator: !r.order.includes(me.id) }); },
    act(r, me, t, b) {
      if (t !== 'flk') return;
      if (!r.order.includes(me.id)) return { err: '', code: 409 };
      if (r.gvotes[me.id]) return { err: 'already', code: 409 };
      const o = r.gopts.find((x) => x.key === b.key); if (!o || o.id === me.id) return { err: '', code: 400 };
      r.gvotes[me.id] = o.key; return {};
    }
  };
  MGP.fl_gres = {
    next(r) { flEnd(r); },
    host(r, p) { Object.assign(p, { res: r.gres, vote: FL.vote }); },
    player(r, p, me) { const o = r.gres.find((x) => x.id === me.id); Object.assign(p, { votes: o ? o.votes : 0, gain: o ? o.votes * FL.vote : 0, wrote: !!o }); }
  };

  // =====================================================================
  // ΤΟ ΠΡΟΞΕΝΙΟ
  // =====================================================================
  const PX = { line: 300, yes: 400, sup: 800, chem: 200, bet: 500, near: 200 };
  const PROMPTS = {
    normal: ['Ψάχνω κάποιον που…', 'Το μεγάλο μου ελάττωμα:', 'Το ιδανικό πρώτο ραντεβού:'],
    hot: ['Ψάχνω κάποιον που…', 'Στο κρεβάτι είμαι σαν…', 'Μετά το τρίτο ποτό, εγώ…']
  };
  const CANNED = ['Ψάχνω κάποιον που να πληρώνει τους καφέδες.', 'Το μεγάλο μου ελάττωμα: ροχαλίζω σαν τρακτέρ.', 'Το ιδανικό πρώτο ραντεβού: σουβλάκια στο χέρι.'];
  const CHEM = {
    normal: [['Διακοπές;', 'Θάλασσα', 'Βουνό'], ['Ποιος πληρώνει στο πρώτο ραντεβού;', 'Εγώ', 'Μισά-μισά'], ['Κυριακή πρωί;', 'Ύπνος ως το μεσημέρι', 'Καφές έξω'], ['Τι παραγγέλνουμε;', 'Σουβλάκια', 'Πίτσα'], ['Στο αυτοκίνητο;', 'Λαϊκά', 'Ξένα'], ['Το σπίτι μας;', 'Τακτοποιημένο', 'Ό,τι να \'ναι'], ['Κατοικίδιο;', 'Σκύλος', 'Γάτα'], ['Σάββατο βράδυ;', 'Έξω μέχρι το πρωί', 'Καναπές και ταινία'], ['Στον καβγά;', 'Το συζητάμε αμέσως', 'Μουτρώνω λίγο πρώτα'], ['Ο γάμος μας;', 'Μεγάλος, με όλο το χωριό', 'Μικρός, λίγοι και καλοί'], ['Καφές;', 'Φραπές', 'Φρέντο'], ['Στο σινεμά;', 'Κωμωδία', 'Θρίλερ'], ['Ποιος μαγειρεύει;', 'Εγώ', 'Ο άλλος'], ['Το καλοκαίρι;', 'Νησί', 'Χωριό'], ['Μηνύματα;', 'Απαντάω αμέσως', 'Απαντάω όποτε θυμηθώ'], ['Ξυπνητήρι;', 'Ένα και σηκώνομαι', 'Πέντε αναβολές']],
    hot: [['Το πρώτο φιλί;', 'Στο πρώτο ραντεβού', 'Ας περιμένει λίγο'], ['Στο κρεβάτι, τα φώτα;', 'Ανοιχτά', 'Σβηστά'], ['Μήνυμα στις 3 τα ξημερώματα;', 'Το στέλνω', 'Κρατιέμαι'], ['Ζήλια;', 'Λίγη, έχει πλάκα', 'Καθόλου'], ['Ο πρώην / η πρώην;', 'Φίλοι', 'Μπλοκ παντού'], ['Το πρωί μετά;', 'Αγκαλιά', 'Καφές και φεύγω'], ['Πιο σέξι;', 'Το χιούμορ', 'Το βλέμμα'], ['Φλερτ σε τρίτους;', 'Αθώο είναι', 'Ούτε να το σκέφτεσαι'], ['Κοινό ντους;', 'Εννοείται', 'Ο καθένας μόνος του'], ['Πού;', 'Κρεβάτι, κλασικά', 'Όπου μας βρει'], ['Γνωριμία με γονείς;', 'Από τον πρώτο μήνα', 'Όσο πιο αργά γίνεται'], ['Ο κωδικός του κινητού;', 'Τον ξέρει το ταίρι μου', 'Είναι μυστικό'], ['Σεξ το πρωί;', 'Ό,τι καλύτερο', 'Πρώτα καφές'], ['Παιχνίδια στο κρεβάτι;', 'Ό,τι πεις', 'Κλασικά και καλά'], ['Γυμνό μπάνιο;', 'Πάμε τώρα', 'Μόνο στο σπίτι'], ['Σέξτινγκ;', 'Τέχνη', 'Ποτέ γραπτώς'], ['Μετά το σεξ;', 'Αγκαλιά', 'Σουβλάκι'], ['Πόσο συχνά;', 'Κάθε μέρα', 'Λίγο αλλά καλό']]
  };
  MG.proxenio = {
    start(r) { r.ps = starters(); r.bach = r.ps.slice(0, r.ps.length <= 5 ? 2 : 3); r.bi = -1; r.pairs = []; setPhase('px_how', D('px_how')); }
  };
  MGP.px_how = {
    next(r) { pxNext(r); },
    host(r, p) { Object.assign(p, { n: r.ps.length, bach: r.bach }); },
    player() {}
  };
  function pxNext(r) {
    r.bi++;
    while (r.bi < r.bach.length && !here(r.bach[r.bi])) r.bi++;
    if (r.bi >= r.bach.length) return pxDate(r);
    r.b = r.bach[r.bi];
    r.writers = shuffle(r.ps.filter((id) => id !== r.b && here(id)));
    if (r.writers.length < 2) return pxDate(r);
    const pr = PROMPTS[isHot() ? 'hot' : 'normal'];
    r.prompt = {}; r.writers.forEach((id, i) => { r.prompt[id] = pr[i % pr.length]; });
    r.texts = {}; r.profile = []; r.msgs = []; r.superUsed = false;
    setPhase('px_bio', D('px_bio'));
  }
  const pxBase = (r) => ({ b: r.b, idx: r.bi + 1, count: r.bach.length });
  const pxWrite = (key, max) => ({
    need: (r, act) => ({ need: act.filter((p) => r.writers.includes(p.id)), have: Object.keys(r.texts) }),
    chair: (r, p, s) => (r.writers.includes(p.id) ? s(r.texts[p.id] !== undefined) : 'seated'),
    act(r, me, t, b) {
      if (t !== 'answer') return;
      if (!r.writers.includes(me.id)) return { err: '', code: 409 };
      if (r.texts[me.id] !== undefined) return { err: 'already', code: 409 };
      const tx = text(b, max); if (!tx) return { err: 'Γράψε κάτι πρώτα.', code: 400 };
      r.texts[me.id] = tx; X.fx({ type: 'done', id: me.id }); return {};
    }
  });
  MGP.px_bio = Object.assign(pxWrite('bio', 90), {
    next(r) {
      r.lines = shuffle(Object.keys(r.texts)).map((id, i) => ({ key: 'l' + i, id, prompt: r.prompt[id], text: r.texts[id] }));
      if (!r.lines.length) r.lines = CANNED.map((tx, i) => ({ key: 'l' + i, id: null, prompt: 'Ο Παντελής λέει:', text: tx }));
      r.keep = Math.min(3, Math.max(1, r.lines.length - 1)); r.picked = null;
      setPhase('px_pick', D('px_pick'));
    },
    host(r, p) { Object.assign(p, pxBase(r), { done: Object.keys(r.texts), n: r.writers.length }); },
    player(r, p, me) { Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : r.writers.includes(me.id) ? 'w' : 'watch', prompt: r.prompt[me.id] || '', done: r.texts[me.id] !== undefined, max: 90 }); }
  });
  const pxLines = (r) => r.lines.map((l) => ({ key: l.key, prompt: l.prompt, text: l.text }));
  MGP.px_pick = {
    next(r) {
      if (!r.picked) r.picked = shuffle(r.lines.map((l) => l.key)).slice(0, r.keep);
      r.profile = r.lines.filter((l) => r.picked.includes(l.key));
      r.profile.forEach((l) => { if (l.id) { addPts(l.id, PX.line); stat(l.id, 'pxLine'); } });
      setPhase('px_profile', D('px_profile'));
    },
    need: (r, act) => ({ need: act.filter((p) => p.id === r.b), have: r.picked ? [r.b] : [] }),
    structural: true,
    chair: (r, p, s) => (p.id === r.b ? s(!!r.picked) : 'seated'),
    host(r, p) { Object.assign(p, pxBase(r), { lines: pxLines(r), keep: r.keep }); },
    player(r, p, me) { Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : 'watch', keep: r.keep, done: !!r.picked }); if (me.id === r.b) p.lines = pxLines(r); },
    act(r, me, t, b) {
      if (t !== 'ppick') return;
      if (me.id !== r.b) return { err: '', code: 409 };
      if (r.picked) return { err: 'already', code: 409 };
      const keys = Array.isArray(b.keys) ? [...new Set(b.keys.map(String))] : [];
      if (keys.length !== r.keep || !keys.every((k) => r.lines.some((l) => l.key === k))) return { err: `Διάλεξε ${r.keep}.`, code: 400 };
      r.picked = keys; return {};
    }
  };
  const pxProfile = (r, names) => r.profile.map((l) => ({ prompt: l.prompt, text: l.text, id: names ? l.id : undefined }));
  MGP.px_profile = {
    next(r) { r.texts = {}; setPhase('px_open', D('px_open')); },
    host(r, p) { Object.assign(p, pxBase(r), { profile: pxProfile(r, true), pts: PX.line }); },
    player(r, p, me) { Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : 'watch', gain: r.profile.filter((l) => l.id === me.id).length * PX.line }); }
  };
  MGP.px_open = Object.assign(pxWrite('open', 100), {
    next(r) {
      r.msgs = shuffle(Object.keys(r.texts)).map((id) => ({ id, text: r.texts[id], v: null }));
      r.mi = 0;
      if (!r.msgs.length) return pxMatch(r);
      setPhase('px_swipe', D('px_swipe'));
    },
    host(r, p) { Object.assign(p, pxBase(r), { profile: pxProfile(r), done: Object.keys(r.texts), n: r.writers.length }); },
    player(r, p, me) { Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : r.writers.includes(me.id) ? 'w' : 'watch', profile: pxProfile(r), done: r.texts[me.id] !== undefined, max: 100 }); }
  });
  function pxJudge(r) {
    const m = r.msgs[r.mi]; if (!m.v) m.v = 'no';
    if (m.v === 'super') { r.superUsed = true; addPts(m.id, PX.sup); stat(m.id, 'pxMatch', 2); }
    else if (m.v === 'yes') { addPts(m.id, PX.yes); stat(m.id, 'pxMatch'); }
    setPhase('px_swiped', D('px_swiped'));
  }
  MGP.px_swipe = {
    next(r) { pxJudge(r); },
    chair: (r, p, s) => (p.id === r.b ? s(false) : 'seated'),
    host(r, p) { Object.assign(p, pxBase(r), { profile: pxProfile(r), text: r.msgs[r.mi].text, mi: r.mi + 1, mcount: r.msgs.length, superLeft: !r.superUsed }); },
    player(r, p, me) { Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : 'watch', text: r.msgs[r.mi].text, mine: r.msgs[r.mi].id === me.id, mi: r.mi + 1, mcount: r.msgs.length, superLeft: !r.superUsed }); },
    act(r, me, t, b) {
      if (t !== 'pswipe') return;
      if (me.id !== r.b) return { err: '', code: 409 };
      const m = r.msgs[r.mi]; if (m.v) return { err: 'already', code: 409 };
      const v = b.v === 'super' && !r.superUsed ? 'super' : b.v === 'yes' ? 'yes' : b.v === 'no' ? 'no' : null;
      if (!v) return { err: '', code: 400 };
      m.v = v; pxJudge(r); return {};
    }
  };
  MGP.px_swiped = {
    next(r) { r.mi++; if (r.mi < r.msgs.length) return setPhase('px_swipe', D('px_swipe')); pxMatch(r); },
    host(r, p) { const m = r.msgs[r.mi]; Object.assign(p, pxBase(r), { profile: pxProfile(r), text: m.text, id: m.id, v: m.v, mi: r.mi + 1, mcount: r.msgs.length, pts: m.v === 'super' ? PX.sup : m.v === 'yes' ? PX.yes : 0 }); },
    player(r, p, me) { const m = r.msgs[r.mi]; Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : 'watch', id: m.id, v: m.v, mine: m.id === me.id, pts: m.id === me.id ? (m.v === 'super' ? PX.sup : m.v === 'yes' ? PX.yes : 0) : 0 }); }
  };
  function pxMatch(r) {
    const sup = r.msgs.find((m) => m.v === 'super'); const yes = r.msgs.filter((m) => m.v === 'yes');
    const partner = sup ? sup.id : yes.length ? yes[rnd(yes.length)].id : null;
    r.partner = partner;
    if (partner) r.pairs.push({ b: r.b, partner, sup: !!sup });
    setPhase('px_match', D('px_match'));
  }
  MGP.px_match = {
    next(r) { pxNext(r); },
    host(r, p) { Object.assign(p, pxBase(r), { msgs: r.msgs.map((m) => ({ id: m.id, text: m.text, v: m.v })), partner: r.partner, last: r.bi >= r.bach.length - 1 }); },
    player(r, p, me) { Object.assign(p, pxBase(r), { role: me.id === r.b ? 'b' : 'watch', partner: r.partner, mine: (r.msgs.find((m) => m.id === me.id) || {}).v || null }); }
  };
  // Το Ραντεβού: ένα ζευγάρι απαντά κρυφά σε 5 ερωτήσεις, οι άλλοι ποντάρουν πόσες θα ταιριάξουν
  function pxDate(r) {
    const ok = r.pairs.filter((x) => here(x.b) && here(x.partner));
    const pair = ok.find((x) => x.sup) || ok[0];
    if (!pair) return pxEnd(r);
    r.couple = [pair.b, pair.partner];
    r.qs = shuffle(CHEM[isHot() ? 'hot' : 'normal'].slice()).slice(0, 5);
    r.ans = {}; r.bets = {};
    setPhase('px_date', D('px_date'));
  }
  const pxEnd = (r) => finish(r, [['kazanova', 'pxMatch'], ['proxenitra', 'pxLine'], ['mantis', 'pxBet']]);
  MGP.px_date = {
    next(r) {
      const [a, b] = r.couple; const A = r.ans[a] || [], B = r.ans[b] || [];
      const rows = r.qs.map((q, i) => ({ q: q[0], o: [q[1], q[2]], a: A[i] === undefined ? null : A[i], b: B[i] === undefined ? null : B[i] }));
      rows.forEach((x) => { x.same = x.a !== null && x.a === x.b; });
      const m = rows.filter((x) => x.same).length; const gain = {};
      const add = (id, n) => { if (n) { gain[id] = (gain[id] || 0) + n; addPts(id, n); } };
      r.couple.forEach((id) => add(id, m * PX.chem));
      Object.entries(r.bets).forEach(([id, n]) => { if (n === m) { add(id, PX.bet); stat(id, 'pxBet'); } else if (Math.abs(n - m) === 1) add(id, PX.near); });
      r.chem = { rows, m, gain };
      setPhase('px_chem', D('px_chem'));
    },
    need: (r, act) => ({ need: act, have: Object.keys(r.ans).concat(Object.keys(r.bets)) }),
    chair: (r, p, s) => s(r.ans[p.id] !== undefined || r.bets[p.id] !== undefined),
    host(r, p) { Object.assign(p, { couple: r.couple, n: r.qs.length, done: Object.keys(r.ans).concat(Object.keys(r.bets)) }); },
    player(r, p, me) {
      const inC = r.couple.includes(me.id);
      Object.assign(p, { couple: r.couple, role: inC ? 'c' : 'bet', done: inC ? r.ans[me.id] !== undefined : r.bets[me.id] !== undefined, n: r.qs.length });
      if (inC) { p.qs = r.qs.map((q) => ({ q: q[0], o: [q[1], q[2]] })); p.other = r.couple.find((x) => x !== me.id); } else p.mine = r.bets[me.id] === undefined ? null : r.bets[me.id];
    },
    act(r, me, t, b) {
      const inC = r.couple.includes(me.id);
      if (t === 'pchem') {
        if (!inC) return { err: '', code: 409 };
        if (r.ans[me.id]) return { err: 'already', code: 409 };
        const a = Array.isArray(b.a) ? b.a.map(Number) : [];
        if (a.length !== r.qs.length || !a.every((x) => x === 0 || x === 1)) return { err: 'Απάντησε σε όλες.', code: 400 };
        r.ans[me.id] = a; return {};
      }
      if (t === 'pbet') {
        if (inC) return { err: '', code: 409 };
        if (r.bets[me.id] !== undefined) return { err: 'already', code: 409 };
        const n = Number(b.n); if (!Number.isInteger(n) || n < 0 || n > r.qs.length) return { err: '', code: 400 };
        r.bets[me.id] = n; return {};
      }
    }
  };
  MGP.px_chem = {
    next(r) { pxEnd(r); },
    host(r, p) { Object.assign(p, { couple: r.couple, rows: r.chem.rows, m: r.chem.m, bets: r.bets, gain: r.chem.gain }); },
    player(r, p, me) { Object.assign(p, { couple: r.couple, m: r.chem.m, gain: r.chem.gain[me.id] || 0, bet: r.bets[me.id] === undefined ? null : r.bets[me.id], inC: r.couple.includes(me.id) }); }
  };

  // =====================================================================
  // ΤΟ ΠΑΝΗΓΥΡΙ
  // =====================================================================
  const PN = { medal: [1000, 600, 300], part: 100, team: 500, tenAt: 10000, ordStart: 3, ordMax: 9, tries: 3, rope: 15 };
  const EVENTS = ['ten', 'order', 'plate', 'rope'];
  MG.panigyri = {
    start(r) { r.ps = starters(); r.ei = -1; r.medals = {}; r.played = 0; setPhase('pn_how', D('pn_how')); }
  };
  MGP.pn_how = {
    next(r) { pnEvent(r); },
    host(r, p) { Object.assign(p, { n: r.ps.length, events: EVENTS }); },
    player() {}
  };
  function pnEvent(r) {
    r.ei++;
    r.in = r.ps.filter(here);
    if (r.ei < EVENTS.length && EVENTS[r.ei] === 'rope' && r.in.length < 2) r.ei++;
    if (r.ei >= EVENTS.length || !r.in.length) return finish(r, [['protathlitis', 'pnGold'], ['metallia', 'pnMedal']]);
    r.ev = EVENTS[r.ei]; r.played++;
    if (r.ev === 'rope') { r.team = {}; shuffle(r.in.slice()).forEach((id, i) => { r.team[id] = i % 2 ? 'b' : 'a'; }); }
    setPhase('pn_ev', D('pn_ev'));
  }
  const pnBase = (r) => ({ ev: r.ev, idx: r.played, count: EVENTS.length });
  const pnIn = (r, me) => r.in.includes(me.id);
  MGP.pn_ev = {
    next(r) {
      if (r.ev === 'ten') { r.times = {}; r.t0 = now(); return setPhase('pn_ten', 16, true); }
      if (r.ev === 'order') { r.seq = Array.from({ length: PN.ordMax }, () => rnd(4)); r.lvl = PN.ordStart; r.alive = r.in.slice(); r.reach = {}; return pnOrdShow(r); }
      if (r.ev === 'plate') { r.try = 0; r.best = {}; return pnPlateWait(r); }
      r.taps = {}; r.lastB = 0; setPhase('pn_rope', PN.rope, true);
    },
    host(r, p) { Object.assign(p, pnBase(r), { team: r.ev === 'rope' ? r.team : null }); },
    player(r, p, me) { Object.assign(p, pnBase(r), { team: r.ev === 'rope' ? r.team[me.id] || null : null, spectator: !pnIn(r, me) }); }
  };
  // Κατάταξη και μετάλλια. rows: [{ id, score (μεγαλύτερο = καλύτερο, null = δεν έπαιξε), label }]
  function pnMedals(r, rows, extra) {
    const out = rows.map((x) => {
      if (x.score === null) return { id: x.id, place: null, label: x.label, pts: 0 };
      const place = 1 + rows.filter((y) => y.score !== null && y.score > x.score).length;
      const pts = place <= 3 ? PN.medal[place - 1] : PN.part;
      return { id: x.id, place, label: x.label, pts };
    }).sort((a, b) => (a.place || 99) - (b.place || 99));
    out.forEach((x) => {
      const bonus = extra && extra.bonus ? extra.bonus[x.id] || 0 : 0;
      x.bonus = bonus;
      if (x.pts + bonus) addPts(x.id, x.pts + bonus);
      if (x.place && x.place <= 3) { r.medals[x.id] = r.medals[x.id] || [0, 0, 0]; r.medals[x.id][x.place - 1]++; stat(x.id, 'pnMedal'); if (x.place === 1) stat(x.id, 'pnGold'); }
    });
    r.res = { rows: out, extra: extra || null };
    setPhase('pn_medals', D('pn_medals'));
  }
  MGP.pn_medals = {
    next(r) { pnEvent(r); },
    host(r, p) { Object.assign(p, pnBase(r), { rows: r.res.rows, extra: r.res.extra, medals: r.medals, last: r.ei >= EVENTS.length - 1 }); },
    player(r, p, me) { const x = r.res.rows.find((y) => y.id === me.id); Object.assign(p, pnBase(r), { place: x ? x.place : null, label: x ? x.label : '', pts: x ? x.pts + x.bonus : 0, spectator: !x }); }
  };
  // --- 1. Δέκα δευτερόλεπτα ---
  MGP.pn_ten = {
    next(r) {
      pnMedals(r, r.in.map((id) => { const ms = r.times[id]; return ms === undefined ? { id, score: null, label: 'δεν πάτησε' } : { id, score: -Math.abs(ms - PN.tenAt), label: (ms / 1000).toFixed(2).replace('.', ',') + '″' }; }));
    },
    need: (r, act) => ({ need: act.filter((p) => r.in.includes(p.id)), have: Object.keys(r.times) }),
    chair: (r, p, s) => (r.in.includes(p.id) ? s(r.times[p.id] !== undefined) : 'seated'),
    host(r, p) { Object.assign(p, pnBase(r), { done: Object.keys(r.times), n: r.in.length }); },
    player(r, p, me) { Object.assign(p, pnBase(r), { done: r.times[me.id] !== undefined, spectator: !pnIn(r, me) }); },
    act(r, me, t, b) {
      if (t !== 'pten') return;
      if (!pnIn(r, me)) return { err: '', code: 409 };
      if (r.times[me.id] !== undefined) return { err: 'already', code: 409 };
      const srv = now() - r.t0; const c = Number(b.ms);
      r.times[me.id] = Math.round(Number.isFinite(c) && Math.abs(c - srv) < 1500 ? c : srv);
      X.fx({ type: 'done', id: me.id }); return {};
    }
  };
  // --- 2. Η Παραγγελία ---
  function pnOrdShow(r) { r.prog = {}; r.fail = {}; setPhase('pn_ord_show', Math.ceil(r.lvl * 0.9 + 2.5), true); }
  const ordBase = (r) => Object.assign(pnBase(r), { lvl: r.lvl, alive: r.alive, max: PN.ordMax });
  MGP.pn_ord_show = {
    next(r) { setPhase('pn_ord_in', Math.ceil(5 + r.lvl * 1.5), true); },
    host(r, p) { Object.assign(p, ordBase(r), { seq: r.seq.slice(0, r.lvl) }); },
    player(r, p, me) { Object.assign(p, pnBase(r), { lvl: r.lvl, alive: r.alive.includes(me.id), spectator: !pnIn(r, me) }); }
  };
  MGP.pn_ord_in = {
    next(r) {
      const ok = r.alive.filter((id) => r.prog[id] === r.lvl && !r.fail[id]);
      r.alive.filter((id) => !ok.includes(id)).forEach((id) => { r.reach[id] = r.lvl - 1; });
      if (!ok.length || r.lvl >= PN.ordMax || (ok.length === 1 && r.in.length > 1)) {
        ok.forEach((id) => { r.reach[id] = r.lvl; });
        return pnMedals(r, r.in.map((id) => { const n = r.reach[id] === undefined ? 0 : r.reach[id]; return { id, score: n, label: n < PN.ordStart ? 'έχασε με την πρώτη' : `θυμήθηκε ${n}` }; }));
      }
      r.alive = ok; r.lvl++; pnOrdShow(r);
    },
    need: (r, act) => ({ need: act.filter((p) => r.alive.includes(p.id)), have: r.alive.filter((id) => r.fail[id] || r.prog[id] === r.lvl) }),
    structural: true,
    chair: (r, p, s) => (r.alive.includes(p.id) ? s(!!r.fail[p.id] || r.prog[p.id] === r.lvl) : 'seated'),
    host(r, p) { Object.assign(p, ordBase(r), { ok: r.alive.filter((id) => r.prog[id] === r.lvl), out: r.alive.filter((id) => r.fail[id]) }); },
    player(r, p, me) { Object.assign(p, pnBase(r), { lvl: r.lvl, alive: r.alive.includes(me.id), prog: r.prog[me.id] || 0, failed: !!r.fail[me.id], spectator: !pnIn(r, me) }); },
    act(r, me, t, b) {
      if (t !== 'ptap') return;
      if (!r.alive.includes(me.id) || r.fail[me.id] || r.prog[me.id] === r.lvl) return { err: '', code: 409 };
      const i = Number(b.i); const k = r.prog[me.id] || 0;
      if (i === r.seq[k]) { r.prog[me.id] = k + 1; return { data: { right: true } }; }
      r.fail[me.id] = true; return { data: { right: false } };
    }
  };
  // --- 3. Το Πιάτο (αντανακλαστικά) ---
  function pnPlateWait(r) { r.try++; r.early = {}; r.rt = {}; setPhase('pn_plate_wait', 2 + Math.random() * 4, true); }
  const plBase = (r) => Object.assign(pnBase(r), { try: r.try, tries: PN.tries });
  const plAct = (go) => (r, me, t) => {
    if (t !== 'pplate') return;
    if (!pnIn(r, me)) return { err: '', code: 409 };
    if (r.early[me.id] || r.rt[me.id] !== undefined) return { err: 'already', code: 409 };
    if (!go) { r.early[me.id] = true; return { data: { early: true } }; }
    const ms = Math.max(1, now() - r.go); r.rt[me.id] = ms;
    if (r.best[me.id] === undefined || ms < r.best[me.id]) r.best[me.id] = ms;
    return { data: { ms } };
  };
  MGP.pn_plate_wait = {
    next(r) { r.go = now(); setPhase('pn_plate_go', 3, true); },
    host(r, p) { Object.assign(p, plBase(r), { early: Object.keys(r.early) }); },
    player(r, p, me) { Object.assign(p, plBase(r), { early: !!r.early[me.id], spectator: !pnIn(r, me) }); },
    act: plAct(false)
  };
  MGP.pn_plate_go = {
    next(r) { setPhase('pn_plate_res', D('pn_plate_res')); },
    need: (r, act) => ({ need: act.filter((p) => r.in.includes(p.id) && !r.early[p.id]), have: Object.keys(r.rt) }),
    structural: true,
    host(r, p) { Object.assign(p, plBase(r), { early: Object.keys(r.early), n: Object.keys(r.rt).length }); },
    player(r, p, me) { Object.assign(p, plBase(r), { early: !!r.early[me.id], ms: r.rt[me.id] === undefined ? null : r.rt[me.id], spectator: !pnIn(r, me) }); },
    act: plAct(true)
  };
  MGP.pn_plate_res = {
    next(r) {
      if (r.try < PN.tries) return pnPlateWait(r);
      pnMedals(r, r.in.map((id) => (r.best[id] === undefined ? { id, score: null, label: 'δεν πρόλαβε' } : { id, score: -r.best[id], label: (r.best[id] / 1000).toFixed(3).replace('.', ',') + '″' })));
    },
    host(r, p) { Object.assign(p, plBase(r), { rt: r.rt, early: Object.keys(r.early), best: r.best }); },
    player(r, p, me) { Object.assign(p, plBase(r), { early: !!r.early[me.id], ms: r.rt[me.id] === undefined ? null : r.rt[me.id], best: r.best[me.id] === undefined ? null : r.best[me.id], spectator: !pnIn(r, me) }); }
  };
  // --- 4. Τράβα το σκοινί ---
  function ropeScore(r) {
    const sum = { a: 0, b: 0 }, cnt = { a: 0, b: 0 };
    r.in.forEach((id) => { const t = r.team[id]; cnt[t]++; sum[t] += r.taps[id] || 0; });
    const a = cnt.a ? sum.a / cnt.a : 0, b = cnt.b ? sum.b / cnt.b : 0;
    return { a: Math.round(a * 10) / 10, b: Math.round(b * 10) / 10, pos: Math.max(-1, Math.min(1, (b - a) / 25)) };
  }
  MGP.pn_rope = {
    next(r) {
      const s = ropeScore(r); const win = s.a === s.b ? null : s.a > s.b ? 'a' : 'b'; const bonus = {};
      r.in.forEach((id) => { bonus[id] = win === null ? PN.team / 2 : r.team[id] === win ? PN.team : 0; });
      pnMedals(r, r.in.map((id) => ({ id, score: r.taps[id] || 0, label: `${r.taps[id] || 0} τραβήγματα` })), { rope: s, win, team: r.team, bonus });
    },
    host(r, p) { Object.assign(p, pnBase(r), { team: r.team, rope: ropeScore(r) }); },
    player(r, p, me) { Object.assign(p, pnBase(r), { team: r.team[me.id] || null, taps: r.taps[me.id] || 0, spectator: !pnIn(r, me) }); },
    act(r, me, t, b) {
      if (t !== 'prope') return;
      if (!pnIn(r, me)) return { err: '', code: 409 };
      const n = Math.max(0, Math.min(12, Math.floor(Number(b.n) || 0)));
      r.taps[me.id] = (r.taps[me.id] || 0) + n;
      if (now() - r.lastB > 200) { r.lastB = now(); X.broadcast(); }
      return { quiet: true };
    }
  };

  const HOLD = ['fl_how', 'fl_reveal', 'fl_gres', 'px_how', 'px_profile', 'px_match', 'px_chem', 'pn_how', 'pn_ev', 'pn_medals'];
  const DUR = {
    fl_how: 120, fl_write: 100, fl_read: 35, fl_reveal: 60, fl_gwrite: 80, fl_gvote: 45, fl_gres: 120,
    px_how: 120, px_bio: 70, px_pick: 50, px_profile: 90, px_open: 70, px_swipe: 25, px_swiped: 5, px_match: 90, px_date: 75, px_chem: 120,
    pn_how: 120, pn_ev: 120, pn_medals: 90, pn_plate_res: 6
  };
  const TCAT = { fl_read: 'vote', fl_gvote: 'vote', px_pick: 'vote', px_swipe: 'vote', px_date: 'vote' };
  return { MG, MGP, DUR, TCAT, INFO, HOLD, SKIPPABLE: [], EVENTS, PN };
};
