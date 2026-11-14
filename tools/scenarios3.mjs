// Δοκιμές για τα νέα παιχνίδια (Τριβιαδόρικο, Πόσα;, Τι Λέει η Παρέα, Ψεύτης, Θολή Εικόνα, Ζωγράφισε).
// Χρήση: server με KF_OPEN=0 KF_SPEED=0.3 PORT=3200 KF_FIXED_PLAN=quiz,posa,crowd,liar,pic,draw, και: node tools/scenarios3.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const CONTENT = require('../content.js');
const B = process.env.KF_BASE || 'http://localhost:3200';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (u, b) => fetch(B + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => Object.assign({ status: r.status }, await r.json().catch(() => ({}))));
const host = (action, extra) => post('/api/host', Object.assign({ action }, extra || {}));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓', msg); } else { fails++; console.log('  ✗ FAIL:', msg); } };
const K = ['briki', 'gata', 'tavli', 'ouzo', 'psaras', 'giagia'];
const COL = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0'];
class Client {
  constructor(name, i) { this.name = name; this.i = i; this.S = null; }
  async join(code) { const j = await post('/api/join', { code, name: this.name }); this.token = j.token; return j; }
  sit() { return post('/api/act', { token: this.token, type: 'profile', kind: K[this.i], color: COL[this.i], gender: this.i % 2 ? 'f' : 'm' }); }
  act(b) { return post('/api/act', Object.assign({ token: this.token }, b)); }
  connect() {
    this.ac = new AbortController();
    this.hb = setInterval(() => post('/api/hb', { token: this.token }).catch(() => {}), 3000);
    fetch(B + '/events?token=' + encodeURIComponent(this.token), { signal: this.ac.signal }).then(async (res) => {
      const rd = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) { const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const ch = buf.slice(0, k); buf = buf.slice(k + 2); const ev = (ch.match(/^event: (.*)$/m) || [])[1]; const d = (ch.match(/^data: (.*)$/m) || [])[1]; if (ev === 'state' && d) this.S = JSON.parse(d); } }
    }).catch(() => {});
  }
  drop() { if (this.ac) this.ac.abort(); clearInterval(this.hb); }
}
async function hostState() {
  const r = await fetch(B + '/events?role=host'); const rd = r.body.getReader(); let t = '';
  while (!/event: state\ndata: .*\n/.test(t)) { const { value } = await rd.read(); t += new TextDecoder().decode(value); }
  rd.cancel(); return JSON.parse(t.match(/event: state\ndata: (.*)\n/)[1]);
}
async function waitPhase(ph, ms = 30000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await hostState(); if (ph.includes(s.phase)) return s; await sleep(120); } return hostState(); }
async function skipTo(ph, ms = 60000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await hostState(); if (ph.includes(s.phase)) return s; await host('skip'); await sleep(150); } return hostState(); }
const cf = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const fresh = async (c) => { await sleep(250); return c.S; };

(async () => {
  await host('newgame');
  let s = await hostState(); const code = s.code;
  await host('lobby');
  await host('settings', { perType: 1, final: false, mode: process.env.KF_MODE || 'normal' });
  const names = ['Άλφα', 'Βήτα', 'Γάμμα', 'Δέλτα', 'Έψιλον'];
  const cl = names.map((n, i) => new Client(n, i));
  for (const c of cl) { await c.join(code); await c.sit(); c.connect(); }
  await sleep(600);
  const [A, Bc, Cc, Dc, Ec] = cl;
  const id = (c) => c.S.me.id;
  await host('start');

  console.log('\nΣ1 · Τριβιαδόρικο');
  s = await waitPhase(['qz_q']);
  ok(s.round.type === 'quiz' && s.p.ch.length === 4 && s.p.count === 5, 'ερώτηση με 4 επιλογές, 5 ερωτήσεις');
  ok(s.p.ok === undefined && (await fresh(A)).p.ok === undefined, 'η σωστή απάντηση δεν φτάνει ούτε στην TV ούτε στα κινητά πριν την ώρα της');
  let r = await A.act({ type: 'qans', c: 0 }); ok(r.ok, 'απάντηση');
  r = await A.act({ type: 'qans', c: 1 }); ok(r.status === 409, 'δεύτερη απάντηση απορρίπτεται');
  r = await A.act({ type: 'qans', c: 7 }); ok(r.status === 409 || r.status === 400, 'άκυρη επιλογή απορρίπτεται');
  r = await A.act({ type: 'karf', target: id(Bc) }); ok(r.ok, 'κάρφωμα');
  r = await A.act({ type: 'karf', target: id(Cc) }); ok(r.status === 409, 'δεύτερο κάρφωμα στον ίδιο γύρο απορρίπτεται');
  r = await Bc.act({ type: 'qans', c: 1 }); ok(r.status === 409 && /κάρφωσαν/.test(r.error || ''), 'ο καρφωμένος δεν μπορεί να απαντήσει');
  r = await Cc.act({ type: 'karf', target: id(A) }); ok(r.status === 409, 'δεν καρφώνεις όποιον έχει ήδη απαντήσει');
  r = await Cc.act({ type: 'karf', target: id(Cc) }); ok(r.status === 400, 'δεν καρφώνεις τον εαυτό σου');
  r = await Dc.act({ type: 'karf', target: id(Bc) }); ok(r.status === 409, 'δεν ξανακαρφώνεις κάποιον που είναι ήδη παγωμένος');
  await sleep(300);
  ok(Bc.S.p.frozenMs > 2500 && Bc.S.p.frozenBy === id(A), 'το κινητό του καρφωμένου ξέρει πόσο και ποιος');
  s = await hostState(); ok((s.p.frozen || []).some((f) => f.id === id(Bc)), 'η TV δείχνει ποιος είναι παγωμένος');
  for (const c of [Cc, Dc, Ec]) await c.act({ type: 'qans', c: c.i % 4 });
  await sleep(3900);
  r = await Bc.act({ type: 'qans', c: 1 }); ok(r.ok, 'μετά τα 4″ ο καρφωμένος απαντάει κανονικά');
  s = await waitPhase(['qz_a'], 4000); ok(s.phase === 'qz_a', 'μόλις απαντήσουν όλοι, πάμε στην απάντηση');
  {
    const okIdx = s.p.ok; const pick = { [id(A)]: 0, [id(Bc)]: 1, [id(Cc)]: 2, [id(Dc)]: 3, [id(Ec)]: 0 };
    const good = Object.keys(pick).every((pid) => (pick[pid] === okIdx ? s.p.gain[pid] >= 300 && s.p.gain[pid] <= 1000 : !s.p.gain[pid]));
    ok(good, 'πόντοι μόνο στη σωστή, 300…1000 ανάλογα με την ταχύτητα');
    ok(s.p.picks[okIdx].every((pid) => s.p.streak[pid] === 1), 'σερί 1 για όσους το βρήκαν');
    ok(s.p.fast === null || pick[s.p.fast] === okIdx, 'ο πιο γρήγορος είναι κάποιος που το βρήκε');
  }
  // 2η ερώτηση: όλοι ίδια επιλογή -> έλεγχος σερί
  let prev = s.p.streak;
  s = await skipTo(['qz_q']);
  for (const c of cl) await c.act({ type: 'qans', c: 0 });
  s = await waitPhase(['qz_a'], 5000);
  ok(cl.every((c) => (s.p.ok === 0 ? s.p.streak[id(c)] === (prev[id(c)] || 0) + 1 : s.p.streak[id(c)] === 0)), 'το σερί μετράει σωστά (ή μηδενίζεται)');
  ok(s.p.ok !== 0 || cl.every((c) => { const st = s.p.streak[id(c)]; const base = s.p.gain[id(c)] - Math.min(3, st - 1) * 100; return base >= 300 && base <= 1000 && (st < 2 || s.p.gain[id(c)] > 400); }), 'μπόνους σερί +100 πάνω από τους πόντους ταχύτητας');

  console.log('\nΣ2 · Πόσα;');
  s = await skipTo(['ps_q', 'ps_poll']);
  ok(s.phase === 'ps_q' && s.round.type === 'posa', 'πρώτα μια κανονική ερώτηση αριθμού');
  r = await A.act({ type: 'num', v: 'καμιά δεκαριά' }); ok(r.status === 400, 'κείμενο αντί για αριθμό απορρίπτεται');
  r = await A.act({ type: 'num', v: '12' }); ok(r.ok, 'αριθμός');
  r = await A.act({ type: 'num', v: '13' }); ok(r.status === 409, 'δεύτερη απάντηση απορρίπτεται');
  r = await Bc.act({ type: 'num', v: '1.000' }); ok(r.ok, '«1.000» γίνεται δεκτό');
  await Cc.act({ type: 'num', v: '5' }); await Dc.act({ type: 'num', v: '99999' }); await Ec.act({ type: 'num', v: '12' });
  s = await waitPhase(['ps_a'], 5000);
  {
    const res = s.p.res; const bv = res.find((x) => x.id === id(Bc));
    ok(bv && bv.v === 1000, '«1.000» μετράει ως 1000');
    ok(res.every((x, i) => i === 0 || res[i - 1].d <= x.d), 'κατάταξη από τον πιο κοντινό');
    const a = res.find((x) => x.id === id(A)), e = res.find((x) => x.id === id(Ec));
    ok(a.pts === e.pts && a.rank === e.rank, 'ίδια απάντηση = ίδια θέση, ίδιοι πόντοι');
    ok(res.filter((x) => x.rank === 1).every((x) => x.pts === (x.d === 0 ? 1000 : 500)), 'ο πιο κοντινός +500 (ακριβώς +1.000)');
  }
  s = await skipTo(['ps_poll']);
  ok(s.phase === 'ps_poll' && !!s.p.pq, 'κρυφή ερώτηση ναι/όχι');
  for (const [c, v] of [[A, true], [Bc, true], [Cc, false], [Dc, false], [Ec, true]]) await c.act({ type: 'poll', v });
  r = await A.act({ type: 'poll', v: false }); ok(r.status === 409, 'δεν αλλάζεις την κρυφή απάντηση');
  s = await waitPhase(['ps_q'], 5000); ok(s.p.isG && s.p.n === 5, '«Πόσοι από εμάς…» από τους 5');
  ok(!JSON.stringify(s).includes('"poll"'), 'κανείς δεν βλέπει ποιος είπε τι');
  await A.act({ type: 'num', v: '3' }); await Bc.act({ type: 'num', v: '2' }); await Cc.act({ type: 'num', v: '5' }); await Dc.act({ type: 'num', v: '0' }); await Ec.act({ type: 'num', v: '4' });
  s = await waitPhase(['ps_a'], 5000);
  ok(s.p.ans === 3 && s.p.res.find((x) => x.id === id(A)).pts === 1000, '3 είπαν ναι, όποιος το βρήκε ακριβώς +1.000');
  ok(s.p.res.filter((x) => x.rank === 2).every((x) => x.pts === 250) && s.p.res.filter((x) => x.rank === 2).length === 2, 'δεύτεροι (2 και 4) +250');

  console.log('\nΣ3 · Τι Λέει η Παρέα');
  s = await skipTo(['cr_q']);
  r = await A.act({ type: 'herd', text: '   ' }); ok(r.status === 400, 'κενό απορρίπτεται');
  await A.act({ type: 'herd', text: 'Καρπούζι' }); await Bc.act({ type: 'herd', text: 'karpouzi' }); await Cc.act({ type: 'herd', text: 'καρπουζι ' });
  await Dc.act({ type: 'herd', text: 'Πεπόνι' }); await Ec.act({ type: 'herd', text: 'σύκο' });
  s = await waitPhase(['cr_a'], 5000);
  {
    const g = s.p.res.groups;
    ok(g[0].ids.length === 3 && g[0].win, '«Καρπούζι», «karpouzi», «καρπουζι» = ίδια απάντηση, κερδίζουν');
    ok(g[0].text === 'Καρπούζι' || g[0].text === 'karpouzi' || g[0].text === 'καρπουζι', 'η κάρτα δείχνει μία από τις γραφές τους');
    ok(s.p.res.pts[id(A)] === 300 && !s.p.res.sheep, '+300 στο κοπάδι, κανένα μαύρο πρόβατο όταν οι μοναχικοί είναι δύο');
  }
  s = await skipTo(['cr_q']);
  const eBefore = (await hostState()).players.find((p) => p.name === 'Έψιλον').score;
  for (const c of [A, Bc, Cc, Dc]) await c.act({ type: 'herd', text: 'Σύκο!' });
  await Ec.act({ type: 'herd', text: 'μπανάνα' });
  s = await waitPhase(['cr_a'], 5000);
  ok(s.p.res.sheep === id(Ec), 'ο μόνος με άλλη απάντηση γίνεται μαύρο πρόβατο');
  ok(s.players.find((p) => p.name === 'Έψιλον').score === eBefore - Math.min(100, eBefore), 'μαύρο πρόβατο −100 (όχι κάτω από το μηδέν)');

  console.log('\nΣ4 · Ο Καλύτερος Ψεύτης');
  s = await skipTo(['lr_write']);
  const fact = s.p.fact; const item = [...CONTENT.liar.normal, ...CONTENT.liar.hot].find((x) => x[0] === fact);
  ok(!!item && !JSON.stringify(s).includes(item[1]), 'η αλήθεια δεν φαίνεται όσο γράφουν');
  r = await A.act({ type: 'lie', text: item[1].toUpperCase() }); ok(r.status === 400 && /αλήθεια/.test(r.error || ''), 'αν γράψεις την αλήθεια, σου λέει να γράψεις ψέμα');
  await A.act({ type: 'lie', text: 'κουλούρια' }); await Bc.act({ type: 'lie', text: 'Κουλουρια' }); await Cc.act({ type: 'lie', text: 'ζαχαρωτά' });
  await Dc.act({ type: 'lie', text: 'τυρόπιτες' }); await Ec.act({ type: 'lie', text: 'σαλιγκάρια' });
  s = await waitPhase(['lr_pick'], 5000);
  const opt = (t) => s.p.opts.find((o) => o.text.toLowerCase() === t.toLowerCase());
  ok(s.p.opts.filter((o) => cf(o.text).includes('κουλουρ')).length === 1, 'δύο ίδια ψέματα γίνονται μία επιλογή');
  ok(!!opt(item[1]) && s.p.opts.length >= 5, 'η αλήθεια ανάμεσα στις επιλογές (τουλάχιστον 5)');
  await sleep(200);
  ok(A.S.p.opts.find((o) => cf(o.text).includes('κουλουρ')).own && Bc.S.p.opts.find((o) => cf(o.text).includes('κουλουρ')).own, 'και οι δύο βλέπουν το ψέμα ως «δικό τους»');
  r = await A.act({ type: 'pickopt', key: opt('κουλούρια').key }); ok(r.status === 400, 'δεν διαλέγεις το δικό σου ψέμα');
  await A.act({ type: 'pickopt', key: opt(item[1]).key }); await Bc.act({ type: 'pickopt', key: opt(item[1]).key });
  await Cc.act({ type: 'pickopt', key: opt('κουλούρια').key }); await Dc.act({ type: 'pickopt', key: opt(item[1]).key }); await Ec.act({ type: 'pickopt', key: opt('ζαχαρωτά').key });
  s = await waitPhase(['lr_a'], 5000);
  ok(s.p.gain[id(A)] === 750 && s.p.gain[id(Bc)] === 750, 'αλήθεια +500 και +250 όταν πέσει κάποιος στο ψέμα σου (και στους δύο συγγραφείς)');
  ok(s.p.gain[id(Cc)] === 250 && s.p.gain[id(Dc)] === 500 && !s.p.gain[id(Ec)], 'οι υπόλοιποι πόντοι σωστοί');
  ok(s.p.reveal[s.p.reveal.length - 1].kind === 'truth', 'η αλήθεια αποκαλύπτεται τελευταία');
  { const sp = Number(process.env.KF_SPEED_TEST || 0.3); const want = Math.round((3 + s.p.step * s.p.reveal.length + 4) * sp); ok(Math.abs(s.total - want) <= 1, 'η αποκάλυψη κρατάει όσο χρειάζονται τα εφέ (' + s.total + '″ με ταχύτητα ×' + sp + ')'); }

  console.log('\nΣ5 · Θολή Εικόνα');
  s = await skipTo(['pc_q']);
  ok((s.p.key && (s.p.key in Object.fromEntries(CONTENT.pics.normal.concat(CONTENT.pics.hot).map((x) => [x[0], 1])))) || !!s.p.photo, 'εικόνα από τη συλλογή');
  ok(s.p.order.length === 40 && new Set(s.p.order).size === 40, '40 κομμάτια σε τυχαία σειρά');
  ok(!s.p.name && s.p.ch.length === 4 && new Set(s.p.ch).size === 4, 'το όνομα δεν φαίνεται, 4 διαφορετικές επιλογές');
  r = await A.act({ type: 'pans', c: 9 }); ok(r.status === 400, 'άκυρη επιλογή');
  r = await A.act({ type: 'pans', c: 0 }); ok(r.ok, 'απάντηση');
  r = await A.act({ type: 'pans', c: 1 }); ok(r.status === 409, 'μόνο μία απάντηση');
  for (const c of [Bc, Cc, Dc, Ec]) await c.act({ type: 'pans', c: c.i % 4 });
  s = await waitPhase(['pc_a'], 5000);
  ok(Object.entries(s.p.gain).every(([pid, g]) => g >= 200 && g <= 1000) && s.p.picks[s.p.ok].every((pid) => s.p.gain[pid]), 'πόντοι μόνο στη σωστή, 200…1000');

  console.log('\nΣ6 · Ζωγράφισε');
  s = await skipTo(['dr_draw']);
  const art = cl.find((c) => c.S.me.id === s.p.artist); const gs = cl.filter((c) => c !== art);
  await sleep(300);
  const word = art.S.p.word;
  ok(!!word && !JSON.stringify(s).includes(word) && gs.every((c) => !JSON.stringify(c.S).includes(word)), 'τη λέξη τη βλέπει μόνο ο ζωγράφος');
  r = await gs[0].act({ type: 'stroke', op: 'add', id: 'x', c: '#1E130C', w: 14, p: [1, 2, 3, 4] }); ok(r.status === 403, 'μόνο ο ζωγράφος ζωγραφίζει');
  r = await gs[0].act({ type: 'dguess', text: 'σίγουρα όχι αυτό' }); ok(r.ok && r.right === false, 'λάθος μαντεψιά');
  r = await gs[0].act({ type: 'dguess', text: 'ξανά' }); ok(r.status === 429, 'πολύ γρήγορες μαντεψιές κόβονται για λίγο');
  await art.act({ type: 'stroke', op: 'add', id: 's1', c: '#D8353B', w: 14, p: [10, 10, 20, 20] });
  await art.act({ type: 'stroke', op: 'add', id: 's1', c: '#D8353B', w: 14, p: [30, 30, 5000, -9] });
  await art.act({ type: 'stroke', op: 'add', id: 's2', c: 'red; evil', w: 999, p: [100, 100] });
  s = await hostState();
  ok(s.p.strokes.length === 2 && s.p.strokes[0].p.join() === '10,10,20,20,30,30,1000,0', 'οι γραμμές μαζεύονται και μένουν μέσα στον καμβά');
  ok(s.p.strokes[1].c === '#1E130C' && s.p.strokes[1].w === 14, 'άκυρο χρώμα/πάχος γίνεται προεπιλογή');
  await art.act({ type: 'stroke', op: 'undo' }); s = await hostState(); ok(s.p.strokes.length === 1, 'αναίρεση');
  await art.act({ type: 'stroke', op: 'clear' }); s = await hostState(); ok(s.p.strokes.length === 0, 'σβήσιμο');
  r = await gs[1].act({ type: 'dguess', text: word.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '') }); ok(r.right && r.pts === 500, 'ΚΕΦΑΛΑΙΑ χωρίς τόνους = σωστό, ο πρώτος +500');
  r = await gs[1].act({ type: 'dguess', text: word }); ok(r.status === 409, 'αφού το βρεις, δεν ξαναμαντεύεις');
  r = await gs[2].act({ type: 'dguess', text: 'ένα ' + word }); ok(r.right && r.pts === 400, '«ένα …» μετράει σωστό, ο δεύτερος +400');
  await sleep(400);
  r = await gs[3].act({ type: 'dguess', text: word }); ok(r.right && r.pts === 300, 'ο τρίτος +300');
  await sleep(400);
  r = await gs[0].act({ type: 'dguess', text: word }); ok(r.right && r.pts === 250, 'ο τέταρτος +250');
  s = await waitPhase(['dr_a'], 4000);
  ok(s.phase === 'dr_a' && s.p.artistPts === 400 && s.p.word === word, 'όλοι το βρήκαν: τέλος νωρίτερα, ζωγράφος +100 ανά σωστό');
  const artists = [s.p.artist];
  s = await skipTo(['dr_draw']); artists.push(s.p.artist);
  ok(artists[0] !== artists[1], 'κάθε ζωγραφιά άλλος ζωγράφος');

  console.log('\nΣ6β · «Πάμε παρακάτω» από τα κινητά');
  r = await A.act({ type: 'skipvote' }); s = await hostState();
  ok(r.ok && s.skip && s.skip.n === 1 && s.skip.need === 4, 'μία ψήφος για να προχωρήσουμε (χρειάζονται 4 στους 5)');
  r = await A.act({ type: 'skipvote' }); s = await hostState(); ok(s.skip.n === 0, 'ξαναπάτημα = ακύρωση');
  for (const c of [A, Bc, Cc]) await c.act({ type: 'skipvote' });
  s = await hostState(); ok(s.phase === 'dr_draw' && s.left > 5000, 'με 3 στους 5 δεν κόβεται ο χρόνος');
  await Dc.act({ type: 'skipvote' });
  s = await hostState(); ok(s.skip && s.skip.done && s.left <= 1600, 'με 4 στους 5 ο χρόνος κόβεται');
  s = await waitPhase(['dr_a'], 4000); ok(s.phase === 'dr_a', 'και πάμε παρακάτω');
  r = await A.act({ type: 'skipvote' }); ok(r.status === 409 && !s.skip, 'στις αποκαλύψεις δεν υπάρχει «πάμε παρακάτω»');

  console.log('\nΣ7 · Τέλος');
  s = await skipTo(['final'], 90000);
  ok(s.phase === 'final' && s.p.standings.length === 5, 'φτάσαμε στο τέλος');
  ok((s.p.awards || []).length > 0 && s.p.awards.every((a) => ['suspect', 'gossip', 'accused', 'poet', 'brain', 'liar', 'artist', 'sheep'].includes(a.key)), 'βραβεία από τα νέα παιχνίδια: ' + (s.p.awards || []).map((a) => a.key).join(', '));
  cl.forEach((c) => c.drop());
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν\n`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
