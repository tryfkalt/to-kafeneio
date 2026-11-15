// Σενάρια για τα τραπέζια: Το Φλιτζάνι, Το Προξενιό, Το Πανηγύρι.
// Χρήση: node tools/scenarios6.mjs   (ξεκινάει μόνο του τους servers, θύρες 3250–3256)
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓', msg); } else { fails++; console.log('  ✗ FAIL:', msg); } };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function startServer(port, env) {
  return spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(port), KF_OPEN: '0', KF_SPEED: '0.05', KF_HB_TIMEOUT: '20000', KF_MEMORY: '/tmp/kf-s6-' + port + '.json' }, env || {}), stdio: 'ignore' });
}
async function waitUp(base) { for (let i = 0; i < 50; i++) { try { const r = await fetch(base + '/healthz'); if (r.ok) return; } catch (e) {} await sleep(100); } throw new Error('server did not start'); }
function api(base) {
  const post = (u, b) => fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => Object.assign({ status: r.status }, await r.json().catch(() => ({}))));
  return { post, host: (action, extra) => post('/api/host', Object.assign({ action }, extra || {})) };
}
class Client {
  constructor(base, A, name, i) { this.base = base; this.A = A; this.name = name; this.i = i; this.S = null; this.log = []; }
  async join(code) { const j = await this.A.post('/api/join', { code, name: this.name }); this.token = j.token; return j; }
  sit() { const K = ['briki', 'gata', 'tavli', 'ouzo', 'psaras', 'giagia', 'koulouri', 'frappe']; const C = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8', '#D8353B', '#1E8E8C', '#B9D23A', '#C3A2F0', '#8C96A6', '#8E2C48']; return this.A.post('/api/act', { token: this.token, type: 'profile', kind: K[this.i % 8], color: C[this.i % 16], gender: this.i % 2 ? 'f' : 'm' }); }
  act(b) { return this.A.post('/api/act', Object.assign({ token: this.token }, b)); }
  connect(onState, role) {
    this.ac = new AbortController();
    this.hb = setInterval(() => { if (this.token) this.A.post('/api/hb', { token: this.token }).catch(() => {}); }, 3000);
    const url = role === 'host' ? '/events?role=host' : '/events?token=' + encodeURIComponent(this.token);
    fetch(this.base + url, { signal: this.ac.signal }).then(async (res) => {
      const rd = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) { const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const ch = buf.slice(0, k); buf = buf.slice(k + 2); const ev = (ch.match(/^event: (.*)$/m) || [])[1]; const d = (ch.match(/^data: (.*)$/m) || [])[1]; if (ev === 'state' && d) { this.S = JSON.parse(d); if (onState) onState(this.S, this); } } }
    }).catch(() => {});
  }
  drop() { if (this.ac) this.ac.abort(); clearInterval(this.hb); }
}
async function room(port, names, table) {
  const base = 'http://localhost:' + port; const srv = startServer(port); await waitUp(base);
  const A = api(base); const tv = new Client(base, A, 'tv', 0); tv.states = [];
  tv.connect((S) => { tv.states.push(S); }, 'host'); await sleep(200);
  await A.host('tables');
  const P = names.map((n, i) => new Client(base, A, n, i));
  for (const p of P) { await p.join(tv.S.code); await p.sit(); }
  return { base, srv, A, tv, P, table };
}
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await sleep(60); } return false; };


const NAMES = ['Νίκος', 'Μαρία', 'Γιώργος', 'Ελένη', 'Κώστας', 'Δέσποινα', 'Θανάσης', 'Σοφία', 'Λευτέρης', 'Κατερίνα', 'Πέτρος', 'Άννα', 'Στέλιος', 'Ρένα', 'Φώτης', 'Λίτσα'];
// η «τηλεόραση» πατάει Συνέχεια σε κάθε οθόνη που περιμένει
function autoNext(A, tv) { const holds = new Set(); let last = -1; const t = setInterval(() => { const S = tv.S; if (S && S.hold && S.seq !== last) { last = S.seq; holds.add(S.phase); A.host('skip'); } }, 100); return { holds, stop: () => clearInterval(t) }; }
async function begin(port, n, table, onState) {
  const R = await room(port, NAMES.slice(0, n)); const { A, tv, P } = R;
  const acted = new Set();
  const wrap = (S, me) => { if (!S.me) return; const key = S.phase + S.seq + ':' + S.me.id; onState(S, me, (b, ms) => { if (acted.has(key)) return; acted.add(key); setTimeout(() => me.act(b).then((r) => { me.last = r; }), ms === undefined ? 20 + Math.random() * 80 : ms); }, acted.has(key)); };
  P.forEach((p) => p.connect(wrap)); await sleep(400);
  await A.host('table', { table }); await until(() => tv.S.table === table && tv.S.phase === 'lobby', 2000);
  return R;
}
const end = (R) => { R.P.forEach((p) => p.drop()); R.tv.drop(); R.srv.kill(); };
const sumGain = (S) => (S.p.standings || []).reduce((a, x) => a + x.score, 0);

async function flitzani(port, n) {
  console.log(`\n— Το Φλιτζάνι (${n} παίκτες) —`);
  const targets = {}; let selfTarget = 0, authorSeen = 0, ownVote = null;
  const R = await begin(port, n, 'flitzani', (S, me, go) => {
    const d = S.p || {};
    if (S.phase === 'fl_write' && !d.done && d.target) { targets[S.me.id] = d.target; if (d.target === S.me.id) selfTarget++; go({ type: 'answer', text: 'Βλέπω ' + S.me.name + ' ' + S.seq }); }
    if (S.phase === 'fl_read') { if (JSON.stringify(d).includes('"a"')) authorSeen++; if (d.role === 'subject' && d.mine === null) go({ type: 'flv', v: Math.random() < 0.6 }); if (d.role === 'guess' && !d.mine && d.cands.length) go({ type: 'flg', id: pick(d.cands) }); }
    if (S.phase === 'fl_gwrite' && !d.done && !d.spectator) go({ type: 'answer', text: 'Η παρέα θα ' + S.me.name });
    if (S.phase === 'fl_gvote' && !d.mine && !d.spectator) { const own = d.opts.find((o) => o.own); if (own && ownVote === null) { ownVote = 'pending'; me.act({ type: 'flk', key: own.key }).then((r) => { ownVote = r.status; }); } else go({ type: 'flk', key: pick(d.opts.filter((o) => !o.own)).key }, 150); }
  });
  const { A, tv } = R;
  ok(tv.S.minPlayers === 4, 'ελάχιστοι παίκτες: 4');
  if (n < 4) { ok((await A.host('start')).status === 400, 'με 3 δεν ξεκινάει'); return end(R); }
  ok((await A.host('start')).status === 200, 'ξεκινάει');
  await until(() => tv.S.phase === 'fl_how', 2000);
  ok(tv.S.phase === 'fl_how' && tv.S.hold, 'πρώτα «Πώς παίζεται», περιμένει Συνέχεια');
  tv.states.length = 0; const au = autoNext(A, tv);
  const done = await until(() => tv.S.phase === 'final', 120000); au.stop();
  ok(done, 'φτάνει στο φινάλε');
  const writes = tv.states.filter((S) => S.phase === 'fl_write'); const rounds = new Set(writes.map((S) => S.p.round));
  ok(rounds.size === (n <= 6 ? 2 : 1), `γύροι: ${rounds.size} (${n <= 6 ? 2 : 1} για ${n} παίκτες)`);
  ok(writes.every((S) => S.p.syms.length === 3 && new Set(S.p.syms).size === 3), 'τρία διαφορετικά σύμβολα');
  ok(selfTarget === 0 && Object.keys(targets).length === n, 'όλοι παίρνουν έναν φίλο, κανείς τον εαυτό του');
  const reads = tv.states.filter((S) => S.phase === 'fl_read'); const revs = tv.states.filter((S) => S.phase === 'fl_reveal');
  ok(reads.every((S) => S.p.a === undefined) && authorSeen === 0, 'ο συγγραφέας δεν φαίνεται πριν την αποκάλυψη (ούτε σε TV ούτε σε κινητό)');
  const idxs = new Set(revs.map((S) => S.p.round + ':' + S.p.idx));
  ok(idxs.size === n * rounds.size, `διαβάζονται όλες οι προφητείες (${idxs.size})`);
  ok(revs.every((S) => { const r = S.p.res; const exp = (r.verdict === true ? 500 : 0) + r.fooled * 100; return (r.gain[S.p.a] || 0) === exp && r.right.every((id) => r.gain[id] === 200); }), 'πόντοι: +500 «θα μου συμβεί», +100 ανά ξεγελασμένο, +200 σωστή μαντεψιά');
  ok(['fl_how', 'fl_reveal', 'fl_gres'].every((x) => au.holds.has(x)), 'οι αποκαλύψεις περιμένουν «Συνέχεια»');
  const gres = tv.states.filter((S) => S.phase === 'fl_gres').pop();
  ok(gres && gres.p.res.length === n && gres.p.res.reduce((a, x) => a + x.votes, 0) >= n - 1, 'το φλιτζάνι της παρέας: όλοι έγραψαν και ψήφισαν');
  ok(ownVote === 400, 'δεν ψηφίζεις τη δική σου προφητεία');
  ok((tv.S.p.awards || []).length >= 1, 'βγαίνουν βραβεία (' + (tv.S.p.awards || []).map((a) => a.key).join(', ') + ')');
  end(R);
}

async function proxenio(port, n, hot) {
  console.log(`\n— Το Προξενιό (${n} παίκτες${hot ? ', καυτό' : ''}) —`);
  let nonB = null, bioAuthorLeak = 0; const prompts = new Set();
  const R = await begin(port, n, 'proxenio', (S, me, go) => {
    const d = S.p || {};
    if (S.phase === 'px_bio' && d.role === 'w' && !d.done) { prompts.add(d.prompt); go({ type: 'answer', text: 'ατάκα ' + S.me.name }); }
    if (S.phase === 'px_pick') { if (d.lines && JSON.stringify(d.lines).includes('"id"')) bioAuthorLeak++; if (d.role === 'b' && !d.done) go({ type: 'ppick', keys: d.lines.slice(0, d.keep).map((l) => l.key) }); else if (nonB === null) { nonB = 'pending'; me.act({ type: 'ppick', keys: ['l0'] }).then((r) => { nonB = r.status; }); } }
    if (S.phase === 'px_open' && d.role === 'w' && !d.done) go({ type: 'answer', text: 'γεια από ' + S.me.name });
    if (S.phase === 'px_swipe' && d.role === 'b') go({ type: 'pswipe', v: d.mi === 1 ? 'super' : d.mi === 2 ? 'super' : pick(['yes', 'no']) });
    if (S.phase === 'px_date' && !d.done) { if (d.role === 'c') go({ type: 'pchem', a: d.qs.map(() => (Math.random() < 0.5 ? 0 : 1)) }); else go({ type: 'pbet', n: Math.floor(Math.random() * 6) }); }
  });
  const { A, tv } = R;
  if (hot) await A.host('mode', { mode: 'hot' });
  ok((await A.host('start')).status === 200, 'ξεκινάει');
  await until(() => tv.S.phase === 'px_how', 2000);
  const F = n <= 5 ? 2 : 3;
  ok(tv.S.phase === 'px_how' && tv.S.p.bach.length === F, `ψάχνουν ταίρι ${F}`);
  tv.states.length = 0; const au = autoNext(A, tv);
  const done = await until(() => tv.S.phase === 'final', 150000); au.stop();
  ok(done, 'φτάνει στο φινάλε');
  const profs = tv.states.filter((S) => S.phase === 'px_profile'); const bs = new Set(profs.map((S) => S.p.b));
  ok(bs.size === F, 'κάθε υποψήφιος παίρνει προφίλ');
  ok(profs.every((S) => S.p.profile.length === Math.min(3, Math.max(1, n - 2)) && S.p.profile.every((l) => l.id && l.id !== S.p.b)), 'το προφίλ έχει τις ατάκες που κράτησε, γραμμένες από άλλους');
  ok(tv.states.filter((S) => S.phase === 'px_pick').every((S) => S.p.lines.every((l) => l.id === undefined)) && bioAuthorLeak === 0, 'οι ατάκες είναι ανώνυμες μέχρι να διαλέξει');
  ok(nonB === 409, 'μόνο ο υποψήφιος διαλέγει ατάκες');
  ok(prompts.size >= Math.min(3, n - 1), 'οι ατάκες έχουν διαφορετικές αρχές (' + prompts.size + ')');
  const sw = tv.states.filter((S) => S.phase === 'px_swiped'); const per = {}; sw.forEach((S) => { per[S.p.b + ':' + S.p.mi] = S.p; });
  ok(Object.keys(per).length === F * (n - 1), `κάθε μήνυμα κρίνεται (${Object.keys(per).length})`);
  const sup = {}; Object.values(per).forEach((x) => { if (x.v === 'super') sup[x.b] = (sup[x.b] || 0) + 1; });
  ok(Object.values(sup).every((x) => x === 1) && Object.keys(sup).length === F, 'ένα μόνο ΣΟΥΠΕΡ ΝΑΙ ανά υποψήφιο (το δεύτερο γίνεται απλό)');
  ok(Object.values(per).every((x) => x.pts === (x.v === 'super' ? 800 : x.v === 'yes' ? 400 : 0)), 'πόντοι: ΝΑΙ 400, ΣΟΥΠΕΡ ΝΑΙ 800');
  ok(tv.states.filter((S) => S.phase === 'px_swipe').every((S) => S.p.id === undefined), 'το μήνυμα είναι ανώνυμο όσο αποφασίζει');
  const chem = tv.states.filter((S) => S.phase === 'px_chem').pop();
  ok(chem && chem.p.rows.length === 5 && chem.p.m === chem.p.rows.filter((x) => x.same).length, 'ραντεβού: 5 ερωτήσεις, μετράει τις ίδιες απαντήσεις');
  ok(chem && chem.p.couple.every((id) => (chem.p.gain[id] || 0) === chem.p.m * 200) && Object.entries(chem.p.bets).every(([id, b]) => (chem.p.gain[id] || 0) === (b === chem.p.m ? 500 : Math.abs(b - chem.p.m) === 1 ? 200 : 0)), 'πόντοι ραντεβού: ζευγάρι 200 ανά ίδια, στοίχημα 500 / 200');
  ok(['px_how', 'px_profile', 'px_match', 'px_chem'].every((x) => au.holds.has(x)), 'προφίλ, ταίριασμα και χημεία περιμένουν «Συνέχεια»');
  ok((tv.S.p.awards || []).length >= 1, 'βγαίνουν βραβεία (' + (tv.S.p.awards || []).map((a) => a.key).join(', ') + ')');
  end(R);
}

async function panigyri(port, n) {
  console.log(`\n— Το Πανηγύρι (${n} παίκτες) —`);
  const seqSeen = { n: 0 }; let ordLeak = 0; const teamOf = {};
  const R = await begin(port, n, 'panigyri', (S, me, go, was) => {
    const d = S.p || {}; const i = me.i;
    if (S.phase === 'pn_ten' && !d.done) go({ type: 'pten', ms: 9000 + i * 400 }, 9000 + i * 400);
    if (S.phase === 'pn_ord_show' && d.seq) ordLeak++;
    if (S.phase === 'pn_ord_in' && d.alive && !d.failed && d.prog < d.lvl && !was) {
      // ο παίκτης i θυμάται μέχρι 3+i πράγματα· μετά κάνει λάθος
      const seq = R.tv.states.filter((x) => x.phase === 'pn_ord_show' && x.p.lvl === d.lvl).pop().p.seq;
      go({}, 0); (async () => { for (let k = 0; k < d.lvl; k++) { const right = d.lvl <= 3 + i; const r = await me.act({ type: 'ptap', i: right ? seq[k] : (seq[k] + 1) % 4 }); if (!r.right) break; } })();
    }
    if (S.phase === 'pn_plate_wait' && i === 0 && d.try === 1 && !d.early) go({ type: 'pplate' }, 50);
    if (S.phase === 'pn_plate_go' && !d.early && d.ms === null) go({ type: 'pplate' }, 150 + i * 60);
    if (S.phase === 'pn_rope') { teamOf[S.me.id] = d.team; if (!was) { go({}, 0); let k = 0; const t = setInterval(() => { if (++k > 20 || R.tv.S.phase !== 'pn_rope') return clearInterval(t); me.act({ type: 'prope', n: d.team === 'a' ? 3 : 1 }); }, 300); } }
  });
  const { A, tv } = R;
  ok(tv.S.minPlayers === 2, 'ελάχιστοι παίκτες: 2');
  ok((await A.host('start')).status === 200, 'ξεκινάει');
  await until(() => tv.S.phase === 'pn_how', 2000);
  tv.states.length = 0; const au = autoNext(A, tv);
  const done = await until(() => tv.S.phase === 'final', 240000); au.stop();
  ok(done, 'φτάνει στο φινάλε');
  const meds = tv.states.filter((S) => S.phase === 'pn_medals'); const by = {}; meds.forEach((S) => { by[S.p.ev] = S.p; });
  ok(Object.keys(by).join(',') === 'ten,order,plate,rope', 'τέσσερα αγωνίσματα με τη σειρά (' + Object.keys(by).join(', ') + ')');
  const id = (i) => R.P[i].S.me.id;
  ok(by.ten.rows.find((x) => x.id === id(Math.min(2, n - 1))).place === (n >= 3 ? 1 : 2) || n < 3, 'Δέκα Δευτερόλεπτα: κερδίζει ο πιο κοντινός στο 10');
  ok(by.ten.rows.every((x) => x.pts === (x.place === 1 ? 1000 : x.place === 2 ? 600 : x.place === 3 ? 300 : 100)), 'μετάλλια: 1000 / 600 / 300, οι υπόλοιποι 100');
  ok(ordLeak === 0, 'Η Παραγγελία: το κινητό δεν βλέπει ποτέ τη σειρά');
  ok(by.order.rows[0].id === id(n - 1) && by.order.rows[0].place === 1, 'Η Παραγγελία: κερδίζει όποιος θυμάται περισσότερα (' + by.order.rows[0].label + ')');
  ok(tv.states.some((S) => S.phase === 'pn_ord_in' && S.p.out.length > 0), 'ένα λάθος σε βγάζει');
  const pr1 = tv.states.filter((S) => S.phase === 'pn_plate_res' && S.p.try === 1).pop();
  ok(pr1 && pr1.p.early.includes(id(0)) && pr1.p.rt[id(0)] === undefined, 'Το Πιάτο: όποιος πατήσει νωρίς χάνει την προσπάθεια');
  ok(tv.states.filter((S) => S.phase === 'pn_plate_res').length >= 3 && by.plate.rows.every((x) => x.place), 'Το Πιάτο: τρεις προσπάθειες, μετράει η καλύτερη');
  const a = Object.values(teamOf).filter((x) => x === 'a').length, b = Object.values(teamOf).filter((x) => x === 'b').length;
  ok(Math.abs(a - b) <= 1 && a + b === n, `Σκοινί: ισορροπημένα χωριά (${a} – ${b})`);
  ok(by.rope.extra.win === 'a' && by.rope.rows.every((x) => x.bonus === (teamOf[x.id] === 'a' ? 500 : 0)), 'Σκοινί: κερδίζει το χωριό που πατάει πιο γρήγορα, +500 ο καθένας');
  ok(['pn_how', 'pn_ev', 'pn_medals'].every((x) => au.holds.has(x)), 'οδηγίες και μετάλλια περιμένουν «Συνέχεια»');
  const tot = {}; meds.forEach((S) => { if (S.p.__c) return; }); Object.values(by).forEach((p) => p.rows.forEach((x) => { tot[x.id] = (tot[x.id] || 0) + x.pts + x.bonus; }));
  ok((tv.S.p.standings || []).every((x) => x.score === (tot[x.id] || 0)), 'τελικοί πόντοι = άθροισμα αγωνισμάτων');
  ok((tv.S.p.awards || []).length >= 1, 'βγαίνουν βραβεία (' + (tv.S.p.awards || []).map((a) => a.key).join(', ') + ')');
  void seqSeen; end(R);
}

(async () => {
  await Promise.all([
    (async () => { await flitzani(3250, 3); await flitzani(3250, 5); })(),
    flitzani(3251, 9),
    proxenio(3252, 4),
    proxenio(3253, 8, true),
    panigyri(3254, 2),
    panigyri(3255, 6)
  ]);
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν`);
  process.exit(fails ? 1 : 0);
})();
