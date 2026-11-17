// Τα «τραπέζια»: ολοκληρωμένα παιχνίδια με δικούς τους γύρους και δικό τους φινάλε.
//   zavolia    «Η Ζαβολιά»: ζαβολιάρηδες στο τραπέζι της πρέφας (νύχτες, κουβέντα, ψηφοφορία, φαντάσματα).
//   tragiaskes «Οι Τραγιάσκες»: παιχνίδι λογικής, 5 βράδια. Η σιωπή των άλλων σου λέει το χρώμα σου.
// Ίδια μορφή με το minigames.js: κάθε φάση δηλώνει next / need / chair / host / player / act.
'use strict';
const HATS = require('./hats.js');

module.exports = function (X) {
  const { setPhase, D, pick, shuffle, live, byId, addPts, fx } = X;
  const G = () => X.G;
  const MG = {}, MGP = {};
  const stat = (id, k, n) => { const p = byId(id); if (p) p.stats[k] = (p.stats[k] || 0) + (n === undefined ? 1 : n); };
  const rnd = (n) => Math.floor(Math.random() * n);
  const INFO = {
    vradia: { min: 3, hot: true },
    zavolia: { min: 5 },
    tragiaskes: { min: 4 }
  };
  const starters = () => shuffle(G().players.filter((p) => p.kind && live(p)).map((p) => p.id));
  const here = (r, id) => { const p = byId(id); return !!p && live(p); };

  // =====================================================================
  // Η ΖΑΒΟΛΙΑ
  // =====================================================================
  const ZV = { win: 1000, alive: 300, vote: 200, bet: 200, maxNights: 10 };
  // Πόσοι ζαβολιάρηδες και ποιοι ειδικοί ρόλοι, ανάλογα με την παρέα. calm = η πρώτη νύχτα περνάει χωρίς θύμα.
  const zvSetup = (n) => (n <= 5 ? { z: 1, sp: ['cop'], calm: true }
    : n === 6 ? { z: 1, sp: ['cop', 'yaya', 'tsiraki'], calm: true }
    : n <= 9 ? { z: 2, sp: ['cop', 'yaya'] }
    : n <= 12 ? { z: 3, sp: ['cop', 'yaya', 'drunk'] }
    : { z: 4, sp: ['cop', 'yaya', 'drunk', 'koumbaros'] });
  const isZ = (role) => role === 'zav' || role === 'zavk';
  const zTeam = (role) => isZ(role) || role === 'tsiraki';
  const zvAlive = (r) => r.ps.filter((id) => r.alive[id]);
  const zvPublic = (r, all) => r.ps.map((id) => ({ id, alive: !!r.alive[id], role: all || !r.alive[id] ? r.role[id] : null }));
  // τι κάνει ο καθένας τη νύχτα
  function zvJob(r, id) {
    const role = r.role[id];
    if (isZ(role)) return r.calm && r.night === 1 ? 'decoy' : 'hit';
    if (role === 'cop' || role === 'drunk') return 'check';
    if (role === 'yaya') return 'guard';
    return 'decoy';
  }
  function zvTargets(r, id) {
    const job = zvJob(r, id); const al = zvAlive(r);
    if (job === 'hit') return al.filter((x) => !isZ(r.role[x]));
    if (job === 'guard') return al.filter((x) => x !== r.lastGuard);
    if (job === 'check') return al.filter((x) => x !== id && !(r.copLog[id] || []).some((c) => c.id === x));
    return al.filter((x) => x !== id);
  }
  function zvWinner(r) {
    const al = zvAlive(r); const z = al.filter((id) => isZ(r.role[id])).length;
    if (z === 0) return 'k';
    if (z >= al.length - z) return 'z';
    if (r.night >= ZV.maxNights) return 'z';
    return null;
  }
  function zvKill(r, id, how) { r.alive[id] = false; r.dead.push({ id, how, night: r.night, role: r.role[id] }); }

  MG.zavolia = {
    start(r) {
      r.ps = starters(); const n = r.ps.length; const cfg = zvSetup(n);
      const roles = [];
      for (let i = 0; i < cfg.z; i++) roles.push(i === 1 ? 'zavk' : 'zav'); // με 2+ ζαβολιάρηδες, ένας είναι «μουλωχτός»
      roles.push(...cfg.sp);
      while (roles.length < n) roles.push('plain');
      const sh = shuffle(roles);
      r.role = {}; r.alive = {}; r.ps.forEach((id, i) => { r.role[id] = sh[i]; r.alive[id] = true; });
      r.cfg = { z: cfg.z, sp: cfg.sp, plain: n - cfg.z - cfg.sp.length };
      r.calm = !!cfg.calm; r.night = 0; r.dead = []; r.pend = {}; r.copLog = {}; r.seen = {}; r.acts = {}; r.lastGuard = null; r.kUsed = false;
      r.betsOk = {}; r.votesOk = {}; r.teamBet = {};
      setPhase('zv_how', D('zv_how'));
    }
  };
  function zvNight(r) { r.night++; r.acts = {}; r.dawn = null; setPhase('zv_night', D('zv_night')); }
  function zvEnd(r, win) {
    r.win = win;
    for (const id of r.ps) {
      const won = win === 'z' ? zTeam(r.role[id]) : !zTeam(r.role[id]);
      let pts = (r.pend[id] || 0) + (won ? ZV.win + (r.alive[id] ? ZV.alive : 0) : 0);
      if (r.teamBet[id] === win) pts += ZV.bet;
      r.gain = r.gain || {}; r.gain[id] = pts; addPts(id, pts);
    }
    const best = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
    const aw = [];
    if (win === 'z') { const z = r.ps.find((id) => isZ(r.role[id]) && r.alive[id]); if (z) aw.push({ key: 'zav', id: z, n: r.night }); }
    const cop = r.ps.find((id) => r.role[id] === 'cop'); const found = cop ? (r.copLog[cop] || []).filter((c) => c.bad).length : 0;
    if (cop && found) aw.push({ key: 'cop', id: cop, n: found });
    const nose = best(r.votesOk); if (nose && nose[1] > 0) aw.push({ key: 'nose', id: nose[0], n: nose[1] });
    const gh = best(r.betsOk); if (gh && gh[1] > 0) aw.push({ key: 'ghost', id: gh[0], n: gh[1] });
    r.awards = aw;
    setPhase('zv_end', D('zv_end'));
  }

  MGP.zv_how = {
    next(r) { setPhase('zv_roles', D('zv_roles')); },
    host(r, p) { Object.assign(p, { cfg: r.cfg, calm: r.calm, n: r.ps.length }); }
  };
  const zvMe = (r, me) => {
    const role = r.role[me.id]; if (!role) return { spectator: true };
    const shown = role === 'drunk' ? 'cop' : role;
    const o = { role: shown, alive: !!r.alive[me.id], night: r.night };
    if (isZ(role)) o.mates = r.ps.filter((id) => isZ(r.role[id]) && id !== me.id);
    if (role === 'tsiraki') o.bosses = r.ps.filter((id) => isZ(r.role[id]));
    if (role === 'cop' || role === 'drunk') o.checks = r.copLog[me.id] || [];
    return o;
  };
  MGP.zv_roles = {
    next(r) { zvNight(r); },
    need: (r, act) => ({ need: act.filter((p) => r.role[p.id]), have: Object.keys(r.seen) }),
    chair: (r, p, s) => (r.role[p.id] ? s(!!r.seen[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, { ps: zvPublic(r), seen: Object.keys(r.seen), cfg: r.cfg }); },
    player(r, p, me) { Object.assign(p, zvMe(r, me), { seen: !!r.seen[me.id], cfg: r.cfg, calm: r.calm }); },
    act(r, me, t) { if (t !== 'zseen' || !r.role[me.id]) return; r.seen[me.id] = true; fx({ type: 'done', id: me.id }); return {}; }
  };
  MGP.zv_night = {
    next(r) {
      const al = zvAlive(r); const zs = al.filter((id) => isZ(r.role[id]));
      let victim = null;
      if (!(r.calm && r.night === 1)) {
        const cnt = {}; zs.forEach((id) => { const t = r.acts[id]; if (t) cnt[t] = (cnt[t] || 0) + 1; });
        const top = Math.max(0, ...Object.values(cnt)); const c = Object.keys(cnt).filter((k) => cnt[k] === top);
        if (c.length === 1) victim = c[0];
        else if (c.length) { const lead = zs.find((id) => c.includes(r.acts[id])); victim = r.acts[lead]; }
      }
      const yaya = al.find((id) => r.role[id] === 'yaya'); const g = yaya ? r.acts[yaya] || null : null;
      r.lastGuard = g;
      const saved = !!victim && g === victim;
      if (victim && !saved) zvKill(r, victim, 'night');
      r.dawn = { victim: saved ? null : victim, saved, calm: r.calm && r.night === 1, role: victim && !saved ? r.role[victim] : null };
      setPhase('zv_dawn', D('zv_dawn'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.alive[p.id]), have: Object.keys(r.acts) }),
    structural: true,
    chair: (r, p, s) => (r.alive[p.id] ? s(!!r.acts[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, { ps: zvPublic(r), night: r.night, done: Object.keys(r.acts), calm: r.calm && r.night === 1 }); },
    player(r, p, me) {
      Object.assign(p, zvMe(r, me), { ps: zvPublic(r) });
      if (!r.alive[me.id]) return;
      p.job = zvJob(r, me.id); p.targets = zvTargets(r, me.id); p.mine = r.acts[me.id] || null;
      if (p.job === 'hit') p.matePicks = (p.mates || []).filter((id) => r.alive[id] && r.acts[id]).map((id) => ({ id, target: r.acts[id] }));
      if (p.job === 'check' && p.mine) { const c = (r.copLog[me.id] || []).find((x) => x.id === p.mine && x.night === r.night); p.found = c ? c.bad : null; }
    },
    act(r, me, t, b) {
      if (t !== 'zpick') return;
      if (!r.alive[me.id]) return { err: '', code: 409 };
      if (r.acts[me.id]) return { err: 'already', code: 409 };
      if (!zvTargets(r, me.id).includes(b.target)) return { err: 'Δεν γίνεται αυτό.', code: 400 };
      r.acts[me.id] = b.target;
      const role = r.role[me.id];
      if (role === 'cop') (r.copLog[me.id] = r.copLog[me.id] || []).push({ id: b.target, bad: r.role[b.target] === 'zav', night: r.night });
      if (role === 'drunk') (r.copLog[me.id] = r.copLog[me.id] || []).push({ id: b.target, bad: Math.random() < 0.35, night: r.night });
      fx({ type: 'done', id: me.id });
      return {};
    }
  };
  MGP.zv_dawn = {
    next(r) { const w = zvWinner(r); if (w) return zvEnd(r, w); setPhase('zv_talk', D('zv_talk')); },
    host(r, p) { Object.assign(p, { ps: zvPublic(r), night: r.night, dawn: r.dawn }); },
    player(r, p, me) { Object.assign(p, zvMe(r, me), { dawn: r.dawn, isVictim: r.dawn.victim === me.id }); }
  };
  MGP.zv_talk = {
    next(r) { r.votes = {}; r.bets = {}; setPhase('zv_vote', D('zv_vote')); },
    host(r, p) { Object.assign(p, { ps: zvPublic(r), night: r.night, dead: r.dead, cfg: r.cfg }); },
    player(r, p, me) { Object.assign(p, zvMe(r, me), { ps: zvPublic(r) }); }
  };
  MGP.zv_vote = {
    next(r) {
      const cnt = {}; let none = 0;
      Object.values(r.votes).forEach((t) => { if (t === 'none') none++; else cnt[t] = (cnt[t] || 0) + 1; });
      const top = Math.max(0, ...Object.values(cnt)); const c = Object.keys(cnt).filter((k) => cnt[k] === top);
      let out = c.length === 1 && top > none ? c[0] : null; let kSaved = false;
      if (out && r.role[out] === 'koumbaros' && !r.kUsed) { r.kUsed = true; kSaved = true; }
      Object.entries(r.votes).forEach(([v, t]) => { if (t !== 'none' && isZ(r.role[t]) && !zTeam(r.role[v])) { r.pend[v] = (r.pend[v] || 0) + ZV.vote; r.votesOk[v] = (r.votesOk[v] || 0) + 1; } });
      const outcome = out && !kSaved ? out : 'none';
      Object.entries(r.bets).forEach(([v, t]) => { if (t === outcome) { r.pend[v] = (r.pend[v] || 0) + ZV.bet; r.betsOk[v] = (r.betsOk[v] || 0) + 1; } });
      r.voteRes = { votes: Object.entries(r.votes), cnt, none, out: kSaved ? null : out, tie: !out, kSaved: kSaved ? out : null, role: out && !kSaved ? r.role[out] : null };
      if (out && !kSaved) { zvKill(r, out, 'vote'); stat(out, 'accused'); }
      setPhase('zv_out', D('zv_out'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.alive[p.id]), have: Object.keys(r.votes) }),
    structural: true,
    chair: (r, p, s) => (r.alive[p.id] ? s(!!r.votes[p.id]) : r.role[p.id] ? s(!!r.bets[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, { ps: zvPublic(r), night: r.night, done: Object.keys(r.votes), bets: Object.keys(r.bets).length }); },
    player(r, p, me) {
      Object.assign(p, zvMe(r, me), { ps: zvPublic(r) });
      if (r.alive[me.id]) { p.targets = zvAlive(r).filter((id) => id !== me.id); p.mine = r.votes[me.id] || null; }
      else if (r.role[me.id]) { p.ghost = true; p.targets = zvAlive(r); p.mine = r.bets[me.id] || null; p.teamBet = r.teamBet[me.id] || null; }
    },
    act(r, me, t, b) {
      if (t === 'zvote') {
        if (!r.alive[me.id]) return { err: '', code: 409 };
        if (r.votes[me.id]) return { err: 'already', code: 409 };
        if (b.target !== 'none' && (!r.alive[b.target] || b.target === me.id)) return { err: '', code: 400 };
        r.votes[me.id] = b.target; fx({ type: 'done', id: me.id }); return {};
      }
      if (t === 'zbet') {
        if (r.alive[me.id] || !r.role[me.id]) return { err: '', code: 409 };
        if (r.bets[me.id]) return { err: 'already', code: 409 };
        if (b.target !== 'none' && !r.alive[b.target]) return { err: '', code: 400 };
        r.bets[me.id] = b.target; return {};
      }
      if (t === 'zteam') {
        if (r.alive[me.id] || !r.role[me.id] || r.teamBet[me.id]) return { err: '', code: 409 };
        if (b.team !== 'z' && b.team !== 'k') return { err: '', code: 400 };
        r.teamBet[me.id] = b.team; return {};
      }
    }
  };
  MGP.zv_out = {
    next(r) { const w = zvWinner(r); if (w) return zvEnd(r, w); zvNight(r); },
    host(r, p) { Object.assign(p, { ps: zvPublic(r), night: r.night, res: r.voteRes }); },
    player(r, p, me) { Object.assign(p, zvMe(r, me), { res: { out: r.voteRes.out, kSaved: r.voteRes.kSaved, role: r.voteRes.role }, isOut: r.voteRes.out === me.id, betOk: !!r.bets[me.id] && r.bets[me.id] === (r.voteRes.out || 'none'), bet: !!r.bets[me.id] }); }
  };
  MGP.zv_end = {
    next() { X.finalPhase(); },
    host(r, p) { Object.assign(p, { ps: zvPublic(r, true), win: r.win, nights: r.night, dead: r.dead, gain: r.gain, checks: r.copLog }); },
    player(r, p, me) { const role = r.role[me.id]; Object.assign(p, { role, win: r.win, won: role ? (r.win === 'z' ? zTeam(role) : !zTeam(role)) : null, gain: (r.gain || {})[me.id] || 0, spectator: !role }); }
  };

  // =====================================================================
  // ΟΙ ΤΡΑΓΙΑΣΚΕΣ
  // =====================================================================
  // Τρία βράδια, ένας κανόνας («τουλάχιστον μία κόκκινη»), όλο και περισσότερες κόκκινες.
  // Μετά από κάθε σιωπή ο Παντελής εξηγεί τι σημαίνει αυτό που έγινε, και η παρέα πατάει «Συνέχεια».
  const TR = { nights: 3, lesson: 5, pure: 1000, late: 500, luck: 100, wrong: -500 };
  const NIGHTS = ['Ζέσταμα', 'Η σιωπή μιλάει', 'Ο τελικός'];
  const AL1 = { t: 'atleast', c: 0, m: 1 };
  function trDeal(n, ni) {
    const reds = Math.min(n - 1, ni === 0 ? 1 : ni === 1 ? 2 : (n >= 6 && Math.random() < 0.5 ? 3 : 2));
    const h = new Array(n).fill(1); shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, reds).forEach((i) => { h[i] = 0; });
    const s = HATS.solve(n, 2, 'all', AL1, h, 7);
    return { k: 2, view: 'all', rule: AL1, hats: h, par: s.par, reds, name: NIGHTS[ni] || NIGHTS[1], text: HATS.ruleText(AL1) };
  }
  function trNight(r) {
    const n = r.ps.length; const d = trDeal(n, r.night);
    r.k = d.k; r.view = d.view; r.rule = d.rule; r.text = d.text; r.name = d.name; r.reds = d.reds;
    r.hats = {}; r.par = {}; r.ps.forEach((id, i) => { r.hats[id] = d.hats[i]; r.par[id] = d.par[i]; });
    r.mult = r.night === TR.nights - 1 ? 2 : 1;
    r.maxSil = Math.max(...d.par);
    r.sil = 1; r.decl = {}; r.acted = {}; r.res = null;
    setPhase('tr_rule', D('tr_rule'));
  }
  function trSees(r, id) { const i = r.ps.indexOf(id); return i < 0 ? [] : HATS.sees(r.ps.length, r.view, i).map((j) => r.ps[j]); }
  // δημόσια εικόνα: ποιος σήκωσε τραγιάσκα, και ποιος «βιάστηκε» (δήλωσε πριν γίνει να το ξέρει)
  function trPublic(r, doneSil) {
    return r.ps.map((id) => {
      const d = r.decl[id]; const up = d && d.s <= doneSil ? d.s : null;
      return { id, up, guess: !!up && r.par[id] > up };
    });
  }
  // Τι βγαίνει λογικά από τις σιωπές ως τώρα (το λέει ο Παντελής δυνατά, για να μη χάνεται κανείς):
  //   none: κανείς δεν μπορούσε να το ξέρει → οι κόκκινες είναι τουλάχιστον s+1
  //   reds: οι κόκκινοι μπορούν πια να το ξέρουν → οι κόκκινες είναι ακριβώς s
  function trSay(r, doneSil) {
    if (doneSil < 1) return { s: 0, type: 'start' };
    const rushed = r.ps.filter((id) => r.decl[id] && r.decl[id].s === doneSil && r.par[id] > doneSil);
    const upNow = r.ps.filter((id) => r.decl[id] && r.decl[id].s === doneSil && r.par[id] <= doneSil).length;
    const missed = r.ps.filter((id) => r.par[id] === doneSil && !r.decl[id]).length;
    return doneSil < r.reds ? { s: doneSil, type: 'none', n: doneSil + 1, rushed, upNow } : { s: doneSil, type: 'reds', n: r.reds, rushed, upNow, missed };
  }
  const trBase = (r, doneSil) => ({ night: r.night + 1, nights: TR.nights, name: r.name, text: r.text, view: r.view, k: r.k, mult: r.mult, sil: r.sil, ps: trPublic(r, doneSil), say: trSay(r, doneSil) });
  function trScore(r) {
    r.res = {};
    for (const id of r.ps) {
      const d = r.decl[id]; const par = r.par[id]; let pts = 0, tag = 'silent';
      if (d) {
        if (d.c !== r.hats[id]) { pts = TR.wrong; tag = 'wrong'; }
        else if (d.s < par) { pts = TR.luck; tag = 'luck'; }
        else if (d.s === par) { pts = TR.pure; tag = 'pure'; }
        else { pts = TR.late; tag = 'late'; }
      }
      pts *= r.mult;
      r.res[id] = { c: d ? d.c : null, s: d ? d.s : null, par, pts, tag, hat: r.hats[id] };
      if (pts) addPts(id, pts);
      if (tag === 'pure') stat(id, 'trPure');
      if (tag === 'luck' || (tag === 'wrong' && d.s < par)) stat(id, 'trLuck');
      if (tag === 'silent' || tag === 'late') stat(id, 'trSleep');
    }
  }

  MG.tragiaskes = {
    start(r) { r.ps = starters(); r.night = 0; r.step = 1; setPhase('tr_how', D('tr_how')); }
  };
  // Το μάθημα: 5 καρτέλες, η καθεμία περιμένει «Συνέχεια»
  MGP.tr_how = {
    next(r) { if (r.step < TR.lesson) { r.step++; return setPhase('tr_how', D('tr_how')); } trNight(r); },
    host(r, p) { Object.assign(p, { n: r.ps.length, nights: TR.nights, step: r.step, steps: TR.lesson }); },
    player(r, p) { Object.assign(p, { step: r.step, steps: TR.lesson }); }
  };
  const trPlayer = (r, p, me, doneSil) => {
    Object.assign(p, trBase(r, doneSil));
    if (!r.ps.includes(me.id)) { p.spectator = true; return; }
    const vis = trSees(r, me.id);
    p.hats = r.ps.map((id) => ({ id, c: vis.includes(id) ? r.hats[id] : null, me: id === me.id }));
    const d = r.decl[me.id]; p.mine = d ? { c: d.c, s: d.s } : null; p.acted = !!r.acted[me.id];
  };
  MGP.tr_rule = {
    next(r) { setPhase('tr_sil', D('tr_sil')); },
    host(r, p) { Object.assign(p, trBase(r, 0)); },
    player(r, p, me) { trPlayer(r, p, me, 0); }
  };
  MGP.tr_sil = {
    next(r) {
      // τελευταία σιωπή (πια όλοι μπορούν να το ξέρουν) ή δήλωσαν όλοι: αποκάλυψη. Αλλιώς ο Παντελής εξηγεί.
      if (r.sil >= r.maxSil || r.ps.every((id) => r.decl[id] || !here(r, id))) { trScore(r); return setPhase('tr_explain', D('tr_explain')); }
      setPhase('tr_show', D('tr_show'));
    },
    need: (r, act) => ({ need: act.filter((p) => r.ps.includes(p.id) && !r.decl[p.id]), have: Object.keys(r.acted) }),
    structural: true,
    chair: (r, p, s) => (r.ps.includes(p.id) ? s(!!r.decl[p.id] || !!r.acted[p.id]) : 'seated'),
    host(r, p) { Object.assign(p, trBase(r, r.sil - 1), { acted: r.ps.filter((id) => r.acted[id] || r.decl[id]) }); },
    player(r, p, me) { trPlayer(r, p, me, r.sil - 1); },
    act(r, me, t, b) {
      if (t !== 'tdecl' && t !== 'tpass') return;
      if (!r.ps.includes(me.id)) return { err: '', code: 409 };
      if (r.decl[me.id] || r.acted[me.id]) return { err: 'already', code: 409 };
      if (t === 'tdecl') {
        const c = Number(b.c); if (!Number.isInteger(c) || c < 0 || c >= r.k) return { err: '', code: 400 };
        r.decl[me.id] = { c, s: r.sil };
      }
      r.acted[me.id] = true; fx({ type: 'done', id: me.id });
      return {};
    }
  };
  MGP.tr_show = {
    next(r) { r.sil++; r.acted = {}; setPhase('tr_sil', D('tr_sil')); },
    host(r, p) { Object.assign(p, trBase(r, r.sil), { fresh: r.ps.filter((id) => r.decl[id] && r.decl[id].s === r.sil) }); },
    player(r, p, me) { trPlayer(r, p, me, r.sil); }
  };
  MGP.tr_explain = {
    next(r) {
      r.night++;
      if (r.night < TR.nights) return trNight(r);
      const ps = r.ps.map(byId).filter(Boolean);
      const top = (k) => ps.filter((p) => (p.stats[k] || 0) > 0).sort((a, b) => b.stats[k] - a.stats[k])[0];
      const aw = []; const a = top('trPure'), b = top('trLuck'), c = top('trSleep');
      if (a) aw.push({ key: 'sherlock', id: a.id, n: a.stats.trPure });
      if (b) aw.push({ key: 'gambler', id: b.id, n: b.stats.trLuck });
      if (c && (!a || c.id !== a.id)) aw.push({ key: 'sleeper', id: c.id, n: c.stats.trSleep });
      r.awards = aw;
      X.finalPhase();
    },
    host(r, p) { Object.assign(p, trBase(r, r.sil), { res: r.res, reds: r.reds, last: r.night === TR.nights - 1 }); },
    player(r, p, me) { Object.assign(p, trBase(r, r.sil), { res: r.res[me.id] || null, reds: r.reds, spectator: !r.res[me.id] }); }
  };

  // Οθόνες που θέλουν διάβασμα: δεν φεύγουν με το ρολόι, περιμένουν «Συνέχεια» (με όριο ασφαλείας).
  const HOLD = ['zv_how', 'zv_dawn', 'zv_out', 'zv_end', 'tr_how', 'tr_rule', 'tr_show', 'tr_explain'];
  const DUR = { zv_how: 120, zv_roles: 30, zv_night: 45, zv_dawn: 90, zv_talk: 150, zv_vote: 40, zv_out: 90, zv_end: 120, tr_how: 120, tr_rule: 120, tr_sil: 45, tr_show: 120, tr_explain: 120 };
  const TCAT = { zv_roles: 'vote', zv_night: 'vote', zv_talk: 'vote', zv_vote: 'vote', tr_sil: 'speed' };
  return { MG, MGP, DUR, TCAT, INFO, HOLD, SKIPPABLE: ['zv_talk'], zvSetup, trDeal };
};
