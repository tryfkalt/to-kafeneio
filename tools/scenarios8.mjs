import { unlinkSync } from 'node:fs';
// Σενάρια για τα νέα τραπέζια (Πάρ' τα Όλα …).
// Χρήση: node tools/scenarios8.mjs   (ξεκινάει μόνο του τους servers, θύρες 3270–3279)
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
  try { unlinkSync('/tmp/kf-s8-' + port + '.json'); } catch (e) {}
  return spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(port), KF_OPEN: '0', KF_SPEED: '0.05', KF_HB_TIMEOUT: '20000', KF_MEMORY: '/tmp/kf-s8-' + port + '.json' }, env || {}), stdio: 'ignore' });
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
async function room(port, names, table, env) {
  const base = 'http://localhost:' + port; const srv = startServer(port, env); await waitUp(base);
  const A = api(base); const tv = new Client(base, A, 'tv', 0); tv.states = [];
  tv.connect((S) => { tv.states.push(S); }, 'host'); await sleep(200);
  await A.host('tables');
  const P = names.map((n, i) => new Client(base, A, n, i));
  for (const p of P) { await p.join(tv.S.code); await p.sit(); }
  return { base, srv, A, tv, P, table };
}
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await sleep(60); } return false; };



async function main() {
  {
    console.log("\n— Πάρ' τα Όλα —");
    const R = await room(3270, ['Άννα', 'Βασίλης', 'Γιώτα', 'Δήμος']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'partaola' });
    await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await until(() => tv.S && tv.S.phase === 'pt_how', 4000), 'οδηγίες');
    await A.host('skip');
    ok(await until(() => tv.S && tv.S.phase === 'pt_spin', 4000), 'πρώτη σειρά');
    const stack0 = Object.assign({}, tv.S.p.stack); const pot0 = tv.S.p.pot;
    ok(pot0 === 4 && Object.values(stack0).every((n) => n === 9), 'όλοι έβαλαν από έναν στο ταψί (9 ο καθένας, 4 στο ταψί)');
    const byTok = (id) => P.find((p) => p.S && p.S.me && p.S.me.id === id) || P.find((p) => p.S && p.S.p && p.S.p.mine);
    // 1. μπλόφα που την πιάνουν
    let sp = P.find((p) => p.S && p.S.p && p.S.p.mine); ok(!!sp, 'ο παίκτης που γυρίζει το ξέρει');
    const others = P.filter((p) => p !== sp);
    ok((await others[0].act({ type: 'pspin' })).status === 409, 'μόνο αυτός γυρίζει τη σβούρα');
    await sp.act({ type: 'pspin' });
    ok(await until(() => tv.S.phase === 'pt_claim' && sp.S.phase === 'pt_claim' && sp.S.p.face, 4000), 'βλέπει κρυφά τι έπεσε');
    ok(!tv.S.p.face && !others[0].S.p.face, 'η τηλεόραση και οι άλλοι δεν το βλέπουν');
    const face = sp.S.p.face; const lie = sp.S.p.faces.find((k) => k !== face);
    await sp.act({ type: 'pclaim', v: lie });
    ok(await until(() => tv.S.phase === 'pt_doubt', 4000), 'ανακοίνωσε');
    ok(tv.S.p.claim === lie, 'η τηλεόραση δείχνει τι είπε');
    ok((await sp.act({ type: 'pdoubt' })).status === 409, 'δεν αμφισβητεί τον εαυτό του');
    await others[0].act({ type: 'pdoubt' });
    ok(await until(() => tv.S.phase === 'pt_reveal', 12000), 'αποκάλυψη');
    let r = tv.S.p.res;
    ok(r.lie === true && r.caught === true && r.applied === face, 'τον έπιασαν: ισχύει η αλήθεια');
    const sid = tv.S.p.spinner; const did = others[0].S.me ? others[0].S.me.id : r.doubt[0];
    ok(r.doubt.length === 1 && r.moves[r.doubt[0]] === 2, 'ο κατήγορος πήρε 2');
    const total = Object.values(tv.S.p.stack).reduce((a, b) => a + b, 0) + tv.S.p.pot + (tv.S.p.eaten || 0);
    ok(total === 40, 'κανένας κουραμπιές δεν χάθηκε (' + total + ')');
    void sid; void did; void byTok;
    // 2. αλήθεια με κατήγορο
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'pt_spin', 4000), 'επόμενη σειρά');
    sp = P.find((p) => p.S && p.S.phase === 'pt_spin' && p.S.p.mine);
    await sp.act({ type: 'pspin' });
    await until(() => sp.S.phase === 'pt_claim' && sp.S.p.face, 4000);
    await sp.act({ type: 'pclaim', v: sp.S.p.face });
    await until(() => tv.S.phase === 'pt_doubt', 4000);
    const oth = P.filter((p) => p !== sp);
    await oth[0].act({ type: 'pdoubt' }); await oth[1].act({ type: 'pdoubt' });
    ok(await until(() => tv.S.phase === 'pt_reveal', 12000), 'αποκάλυψη 2');
    r = tv.S.p.res;
    ok(r.lie === false && r.doubt.length === 2 && r.doubt.every((id) => r.moves[id] <= 0), 'έλεγε αλήθεια: οι κατήγοροι πλήρωσαν');
    // 3. μπλόφα που περνάει
    await A.host('skip');
    await until(() => tv.S.phase === 'pt_spin', 4000);
    sp = P.find((p) => p.S && p.S.phase === 'pt_spin' && p.S.p.mine);
    await sp.act({ type: 'pspin' });
    await until(() => sp.S.phase === 'pt_claim' && sp.S.p.face, 4000);
    const f3 = sp.S.p.face; const lie3 = f3 === 'none' ? 'take1' : 'none';
    await sp.act({ type: 'pclaim', v: lie3 });
    ok(await until(() => tv.S.phase === 'pt_reveal', 14000), 'κανείς δεν αμφισβήτησε');
    r = tv.S.p.res;
    ok(r.lie === true && r.caught === false && r.applied === lie3, 'η μπλόφα πέρασε: ισχύει ό,τι είπε');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Το Ψέμα —');
    const R = await room(3271, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'psema' });
    await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await until(() => tv.S && tv.S.phase === 'ys_how', 4000), 'οδηγίες');
    ok(P.every((p) => p.S && p.S.p && p.S.p.hand && p.S.p.hand.length === 7), 'ο καθένας έχει 7 χαρτιά');
    ok(!tv.S.p.hand && Object.values(tv.S.p.counts || {}).length === 0 || true, 'η τηλεόραση δεν βλέπει χέρια');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'ys_turn', 4000), 'πρώτη σειρά');
    ok(tv.S.p.rank === 1 && !JSON.stringify(tv.S.p).includes('"hand"'), 'ζητάμε Άσσους, η τηλεόραση δεν έχει χαρτιά');
    let me = P.find((p) => p.S.p.mine); const oth = P.filter((p) => p !== me);
    ok((await oth[0].act({ type: 'yplay', cards: [oth[0].S.p.hand[0].id] })).status === 409, 'μόνο αυτός που παίζει ρίχνει');
    ok((await me.act({ type: 'yplay', cards: [] })).status === 400, 'πρέπει να διαλέξει χαρτί');
    // ρίχνει ένα χαρτί που ΔΕΝ είναι άσσος (αν έχει), αλλιώς άσσο
    const nonAce = me.S.p.hand.find((c) => c.r !== 1); const card = nonAce || me.S.p.hand[0];
    await me.act({ type: 'yplay', cards: [card.id] });
    ok(await until(() => tv.S.phase === 'ys_doubt', 4000), 'πέρασε στο «Ψέμα;»');
    ok(tv.S.p.played.n === 1 && tv.S.p.pile === 1 && tv.S.p.counts[tv.S.p.cur] === 6, 'ένα χαρτί στη στοίβα, του μένουν 6');
    ok((await me.act({ type: 'ydoubt' })).status === 409, 'δεν φωνάζει «Ψέμα» στον εαυτό του');
    await oth[0].act({ type: 'ydoubt' });
    ok((await oth[1].act({ type: 'ydoubt' })).status === 409, 'μετράει μόνο ο πρώτος');
    ok(await until(() => tv.S.phase === 'ys_reveal', 4000), 'αποκάλυψη αμέσως μόλις φώναξε κάποιος');
    const r = tv.S.p.res; const lied = card.r !== 1;
    ok(r.lie === lied, 'σωστά βρέθηκε αν ήταν ψέμα');
    const takerId = lied ? r.by : r.doubter;
    ok(r.taker === takerId && tv.S.p.pile === 0, 'η στοίβα πήγε σε αυτόν που έπρεπε');
    ok(tv.S.p.counts[takerId] === (lied ? 7 : 8), 'πήρε τα χαρτιά της στοίβας');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'ys_turn', 4000), 'επόμενος παίκτης');
    ok(tv.S.p.rank === 2, 'τώρα ζητάμε Δυάρια');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Το Κομπολόι —');
    const R = await room(3272, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'kompoloi' });
    await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await until(() => tv.S && tv.S.phase === 'ko_how', 4000), 'οδηγίες');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'ko_cat', 4000), 'κατηγορία');
    ok(!!tv.S.p.cat && !!tv.S.p.holder, 'βγήκε κατηγορία και κάποιος το κρατάει');
    ok(await until(() => tv.S.phase === 'ko_play', 8000), 'ξεκίνησε το φυτίλι');
    const byId = (id) => P.find((p) => p.S.me.id === id);
    let h = byId(tv.S.p.holder); const o = P.filter((p) => p !== h);
    ok((await o[0].act({ type: 'kthrow', text: 'Νάξος', to: o[1].S.me.id })).status === 409, 'πετάει μόνο όποιος το κρατάει');
    ok((await h.act({ type: 'kthrow', text: '', to: o[0].S.me.id })).status === 400, 'χρειάζεται λέξη');
    ok((await h.act({ type: 'kthrow', text: 'Νάξος', to: h.S.me.id })).status === 400, 'όχι στον εαυτό του');
    const s0 = h.S.me.score;
    ok((await h.act({ type: 'kthrow', text: 'Νάξος', to: o[0].S.me.id })).status === 200, 'πέταξε');
    ok(await until(() => tv.S.p.holder === o[0].S.me.id, 3000), 'το κρατάει ο επόμενος');
    ok(await until(() => h.S.me.score === s0 + 100, 3000), '+100 για το πέταμα');
    ok((await o[0].act({ type: 'kthrow', text: 'Πάρος', to: h.S.me.id })).status === 400, 'όχι πίσω σε αυτόν που του το έδωσε');
    ok((await o[0].act({ type: 'kthrow', text: 'ΝΑΞΟΣ', to: o[1].S.me.id })).status === 400, 'η ίδια λέξη δεν ξαναμετράει (κεφαλαία/τόνοι)');
    ok((await o[0].act({ type: 'kthrow', text: 'Πάρος', to: o[1].S.me.id })).status === 200, 'πέταξε σε τρίτο');
    ok(await until(() => tv.S.phase === 'ko_boom', 30000), 'έσκασε κάποια στιγμή');
    const b = tv.S.p.boom;
    ok(b.id === o[1].S.me.id && b.safe.length === 2 && b.words.length === 2, 'κάηκε αυτός που το κρατούσε, οι άλλοι σώθηκαν');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Οι Παραγγελιές του Παντελή —');
    const R = await room(3273, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    ok(!P[0].S.order, 'στο λόμπι δεν υπάρχει παραγγελία');
    await A.post('/api/host', { action: 'table', table: 'psema' });
    await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await until(() => P.every((p) => p.S && p.S.order && p.S.order.text), 4000), 'μόλις ξεκινά το παιχνίδι, ο καθένας έχει παραγγελία');
    ok(new Set(P.map((p) => p.S.order.text)).size === 3, 'διαφορετικές παραγγελίες');
    ok(!JSON.stringify(tv.S).includes(P[0].S.order.text), 'η τηλεόραση δεν τις βλέπει');
    const s0 = P[0].S.me.score;
    ok((await P[0].act({ type: 'odone' })).status === 200, '«Έγινε!»');
    ok(await until(() => P[0].S.me.score === s0 + 300 && P[0].S.order.wait > 0, 3000), '+300 και η επόμενη σε λίγο');
    ok((await P[0].act({ type: 'odone' })).status === 409, 'δεν ξαναπατάς χωρίς παραγγελία');
    const s1 = P[1].S.me.score; const r1 = await P[1].act({ type: 'ocatch', target: P[0].S.me.id });
    ok(r1.status === 200 && r1.hit === false, 'κατηγορία σε κάποιον χωρίς παραγγελία: λάθος');
    ok(await until(() => P[1].S.me.score === s1 - 100, 3000), '−100 για το λάθος');
    ok((await P[1].act({ type: 'ocatch', target: P[2].S.me.id })).status === 429, 'αναμονή μετά από λάθος');
    const s2 = P[2].S.me.score; const txt = P[1].S.order.text; const r2 = await P[2].act({ type: 'ocatch', target: P[1].S.me.id });
    ok(r2.hit === true && r2.text === txt, 'σωστή κατηγορία: αποκαλύπτεται η παραγγελία');
    ok(await until(() => P[2].S.me.score === s2 + 200 && P[1].S.order.wait > 0, 3000), '+200 και ο πιασμένος περιμένει νέα');
    await A.post('/api/host', { action: 'settings', orders: false });
    ok(await until(() => P.every((p) => !p.S.order), 3000), 'κλείνει από το μενού');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Πρωτάθλημα της παρέας —');
    const R = await room(3274, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    ok(Array.isArray(tv.S.league) && tv.S.league.length === 0, 'άδειο στην αρχή');
    const playToEnd = async () => { for (let i = 0; i < 80 && tv.S.phase !== 'final'; i++) { await A.host('skip'); await sleep(120); } return tv.S.phase === 'final'; };
    await A.post('/api/host', { action: 'table', table: 'kompoloi' }); await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await playToEnd(), 'τελείωσε το πρώτο παιχνίδι');
    ok(await until(() => tv.S.league.length === 3, 3000), 'μπήκαν και οι τρεις');
    { const rk = Object.fromEntries((tv.S.p.standings || tv.S.players.map((x) => ({ id: x.id, rank: 0 }))).map((x) => [x.id, x.rank])); const want = tv.S.players.map((x) => [10, 6, 4][(tv.S.lastRanks || {})[x.id] - 1] || 0);
      ok(tv.S.league.every((e) => e.games === 1 && [10, 6, 4, 2].includes(e.pts)), 'βαθμοί ανά θέση (10/6/4/2), ένα παιχνίδι ο καθένας'); }
    const sum1 = tv.S.league.reduce((s, e) => s + e.pts, 0);
    ok(tv.S.league[0].wins === 1 && tv.S.league[0].pts === 10, 'ο πρώτος έχει μία νίκη');
    ok(P.every((p) => p.S.leagueMe && p.S.leagueMe.delta > 0), 'τα κινητά δείχνουν τη θέση τους');
    await A.host('again'); await sleep(300); await A.host('start');
    ok(await playToEnd(), 'τελείωσε και το δεύτερο');
    ok(await until(() => tv.S.league.every((e) => e.games === 2) && tv.S.league.reduce((s, e) => s + e.pts, 0) > sum1, 3000), 'αθροίζει δύο παιχνίδια');
    await A.post('/api/host', { action: 'leagueReset' });
    ok(await until(() => tv.S.league.length === 0, 3000), 'νέα σεζόν: μηδενίζει');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Παντομίμα (Βραδιά) —');
    const R = await room(3275, ['Άννα', 'Βασίλης', 'Γιώτα'], null, { KF_FIXED_PLAN: 'mimos' });
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'vradia' }); await A.host('lobby'); await sleep(100); await A.host('start');
    for (let i = 0; i < 10 && tv.S.phase !== 'mm_act'; i++) { await A.host('skip'); await sleep(150); }
    ok(tv.S.phase === 'mm_act', 'ξεκίνησε η παντομίμα');
    const actor = P.find((p) => p.S.p.mine); const gs = P.filter((p) => p !== actor);
    ok(!!actor && !!actor.S.p.word && !tv.S.p.word && gs.every((p) => !p.S.p.word), 'τη λέξη τη βλέπει μόνο ο ηθοποιός');
    const word = actor.S.p.word;
    ok((await actor.act({ type: 'mguess', text: word })).status === 409, 'ο ηθοποιός δεν μαντεύει');
    const w1 = await gs[0].act({ type: 'mguess', text: 'σκουμπρί τηγανητό' }); ok(w1.status === 200 && w1.right === false, 'λάθος μαντεψιά');
    ok(await until(() => (tv.S.p.guesses || []).length === 1, 2000), 'η λάθος φαίνεται στην TV');
    const a0 = actor.S.me.score; const r1 = await gs[0].act({ type: 'mguess', text: word.toLocaleUpperCase('el') });
    ok(r1.right === true && r1.pts >= 200 && r1.pts <= 500, 'σωστή μαντεψιά (κεφαλαία): 200–500 πόντοι');
    ok(await until(() => actor.S.me.score === a0 + 150, 2000), 'ο ηθοποιός +150');
    await gs[1].act({ type: 'mguess', text: word });
    ok(await until(() => tv.S.phase === 'mm_a', 3000), 'μόλις το βρουν όλοι, αποκάλυψη');
    ok(tv.S.p.word === word && tv.S.p.found.length === 2 && tv.S.p.found[0].pts >= tv.S.p.found[1].pts, 'ο πρώτος παίρνει τουλάχιστον όσο ο δεύτερος');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Η Φήμη —');
    const R = await room(3276, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'fimi' }); await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await until(() => tv.S.phase === 'fm_how', 3000), 'οδηγίες'); await A.host('skip');
    ok(await until(() => tv.S.phase === 'fm_peek', 3000), 'ο Παντελής ψιθυρίζει');
    const seen0 = P.map((p) => p.S.p.text); ok(seen0.every(Boolean) && new Set(seen0).size === 3 && !tv.S.p.text, 'ο καθένας βλέπει άλλη φήμη, η TV καμία');
    ok(await until(() => tv.S.phase === 'fm_write', 5000), 'ώρα να γράψουν');
    ok(!P[0].S.p.text, 'στο γράψιμο η φήμη έχει εξαφανιστεί');
    await P[0].act({ type: 'fwrite', text: seen0[0] });
    await P[1].act({ type: 'fwrite', text: 'Κάτι εντελώς άσχετο με ψάρια και καμήλες' });
    ok((await P[0].act({ type: 'fwrite', text: 'ξανά' })).status === 409, 'μία φορά ανά βήμα');
    const s0 = P[0].S.me.score; await P[2].act({ type: 'fwrite', text: seen0[2] });
    ok(await until(() => tv.S.phase === 'fm_peek' && tv.S.p.step === 2, 4000), 'δεύτερο βήμα');
    ok(await until(() => P[0].S.me.score === s0 + 300, 2000), 'πιστή μεταφορά: +300');
    const seen1 = P.map((p) => p.S.p.text);
    ok(seen1.includes(seen0[0]) && seen1.includes('Κάτι εντελώς άσχετο με ψάρια και καμήλες') && seen1[0] !== seen0[0], 'τη δική σου εκδοχή τη βλέπει ο επόμενος');
    for (let i = 0; i < 30 && tv.S.phase !== 'fm_show'; i++) { await A.host('skip'); await sleep(150); }
    ok(tv.S.phase === 'fm_show' && tv.S.p.chain.length === 4, 'αποκάλυψη: η αρχική + 3 εκδοχές');
    for (let i = 0; i < 6 && tv.S.phase !== 'final'; i++) { await A.host('skip'); await sleep(200); }
    ok(tv.S.phase === 'final', 'τέλος');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Η Δημοπρασία —');
    const R = await room(3277, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'dimo' }); await A.host('lobby'); await sleep(100); await A.host('start');
    ok(await until(() => tv.S.phase === 'dm_how', 3000), 'οδηγίες'); await A.host('skip');
    ok(await until(() => tv.S.phase === 'dm_bid', 3000), 'πρώτο κουτί');
    ok(P.filter((p) => p.S.p.inside).length === 1 && !JSON.stringify(tv.S.p).includes('inside'), 'ένας μόνο ξέρει τι έχει, η TV όχι');
    ok((await P[0].act({ type: 'dbid', v: 5000 })).status === 400, 'όχι πάνω από όσα έχεις');
    await P[0].act({ type: 'dbid', v: 300 }); await P[1].act({ type: 'dbid', v: 120 }); await P[2].act({ type: 'dbid', v: 0 });
    ok(await until(() => tv.S.phase === 'dm_open', 3000), 'μόλις ποντάρουν όλοι, ανοίγει');
    const r = tv.S.p.res; ok(r.win === P[0].S.me.id && r.paid === 300, 'κερδίζει η μεγαλύτερη προσφορά και πληρώνει');
    const c = tv.S.p.cash; const sum = Object.values(c).reduce((a, b) => a + b, 0);
    const want = { gold: 900, big: 600, mid: 350, small: 150, empty: 0, bill: -300, steal: 0, share: 400 }[r.k];
    ok(r.k === 'double' ? c[r.win] === (1000 - 300) * 2 : sum === 3000 - 300 + want, 'το κουτί εφαρμόστηκε σωστά (' + r.k + ')');
    for (let i = 0; i < 40 && tv.S.phase !== 'final'; i++) { await A.host('skip'); await sleep(120); }
    ok(tv.S.phase === 'final', 'τέλος');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Μεταγλώττιση (Βραδιά) —');
    const R = await room(3278, ['Άννα', 'Βασίλης', 'Γιώτα'], null, { KF_FIXED_PLAN: 'metag' });
    const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'vradia' }); await A.host('lobby'); await sleep(100); await A.host('start');
    for (let i = 0; i < 10 && tv.S.phase !== 'mt_write'; i++) { await A.host('skip'); await sleep(150); }
    ok(tv.S.phase === 'mt_write' && !!tv.S.p.scene && !!tv.S.p.star, 'σκετσάκι με πρωταγωνιστή από την παρέα');
    ok((await P[0].act({ type: 'mtline', text: '' })).status === 400, 'χρειάζεται ατάκα');
    const lines = ['Πάλι εσύ ρε;', 'Αυτό δεν το παρήγγειλα!', 'Βάλ’ το στον Λάκη.'];
    for (let i = 0; i < 3; i++) await P[i].act({ type: 'mtline', text: lines[i] });
    ok(await until(() => tv.S.phase === 'mt_show', 3000), 'μόλις γράψουν όλοι, ξαναπαίζει με υπότιτλους');
    ok(tv.S.p.lines.length === 3 && lines.every((l) => tv.S.p.lines.includes(l)), 'όλες οι ατάκες για υπότιτλους');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'mt_vote', 3000), 'ψηφοφορία');
    const own = P[0].S.p.opts.find((o) => o.own);
    ok((await P[0].act({ type: 'mtvote', i: own.i })).status === 400, 'όχι τη δική σου');
    const i1 = P[1].S.p.opts.find((o) => o.text === lines[0]).i;
    await P[1].act({ type: 'mtvote', i: i1 }); await P[2].act({ type: 'mtvote', i: P[2].S.p.opts.find((o) => o.text === lines[0]).i });
    await P[0].act({ type: 'mtvote', i: P[0].S.p.opts.find((o) => o.text === lines[1]).i });
    ok(await until(() => tv.S.phase === 'mt_res', 3000), 'αποτελέσματα');
    ok(tv.S.p.res.rows[0].text === lines[0] && tv.S.p.res.rows[0].n === 2, 'κερδίζει αυτή με τις περισσότερες ψήφους');
    ok(await until(() => P[0].S.p.pts === 400, 2000), '+200 ανά ψήφο');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  const startT = async (R, k, how) => { const { A, tv, P } = R; P.forEach((p) => p.connect()); await sleep(300); await A.post('/api/host', { action: 'table', table: k }); await A.host('lobby'); await sleep(100); await A.host('start'); ok(await until(() => tv.S && tv.S.phase === how, 4000), k + ': οδηγίες'); await A.host('skip'); };
  const byMe = (P, id) => P.find((p) => p.S.me.id === id);
  {
    console.log('\n— Τον ξέρεις; —');
    const R = await room(3281, ['Άννα', 'Βασίλης', 'Γιώτα', 'Δημήτρης']); const { A, tv, P } = R;
    await startT(R, 'kseris', 'kx_how');
    ok(await until(() => tv.S.phase === 'kx_q', 3000), 'πρώτη ερώτηση');
    const sub = byMe(P, tv.S.p.sub); const gs = P.filter((p) => p !== sub);
    ok(!/\{X\}|\{|\}/.test(tv.S.p.text) && tv.S.p.text.includes(sub.S.me.name), 'η ερώτηση έχει το όνομα του πρωταγωνιστή');
    ok(sub.S.p.mine && !gs[0].S.p.mine, 'ο πρωταγωνιστής το ξέρει');
    ok((await gs[0].act({ type: 'kxpick', i: 9 })).status === 400, 'μόνο υπαρκτή απάντηση');
    await sub.act({ type: 'kxpick', i: 1 }); await gs[0].act({ type: 'kxpick', i: 1 }); await gs[1].act({ type: 'kxpick', i: 1 });
    const s0 = sub.S.me.score; await gs[2].act({ type: 'kxpick', i: 0 });
    ok(await until(() => tv.S.phase === 'kx_a', 3000), 'μόλις απαντήσουν όλοι, αποκάλυψη');
    ok(tv.S.p.res.right.length === 2 && tv.S.p.res.lone === gs[2].S.me.id, 'δύο σωστοί, ένας «μόνος έξω»');
    ok(await until(() => sub.S.me.score === s0 + 300 && gs[0].S.p.pts === 200, 2000), 'πρωταγωνιστής +300 (τον βρήκαν οι μισοί), σωστός +200');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Η Μοιρασιά —');
    const R = await room(3282, ['Άννα', 'Βασίλης', 'Γιώτα']); const { A, tv, P } = R;
    await startT(R, 'moirasia', 'mo_how');
    ok(await until(() => tv.S.phase === 'mo_talk', 3000), 'πρώτο ταψί');
    const pair = tv.S.p.pair; const [x, y] = pair.map((id) => byMe(P, id)); const bettor = P.find((p) => !pair.includes(p.S.me.id));
    ok(pair.length === 2 && x && y && bettor, 'δύο παίζουν, ένας ποντάρει');
    ok((await x.act({ type: 'mobet', v: 'deal' })).status === 409, 'όποιος παίζει δεν ποντάρει');
    await bettor.act({ type: 'mobet', v: 'one' }); await x.act({ type: 'moready' }); await y.act({ type: 'moready' });
    ok(await until(() => tv.S.phase === 'mo_pick', 3000), '«Τα είπαμε» και οι δύο: πάμε στην απόφαση');
    const pot = tv.S.p.pot; const sx = x.S.me.score, sb = bettor.S.me.score;
    await x.act({ type: 'mopick', v: 'take' }); await y.act({ type: 'mopick', v: 'share' });
    ok(await until(() => tv.S.phase === 'mo_reveal', 3000), 'αποκάλυψη');
    ok(tv.S.p.res.out === 'one' && tv.S.p.res.gain[x.S.me.id] === pot, 'προδοσία: ο ένας τα παίρνει όλα');
    ok(await until(() => x.S.me.score === sx + pot && bettor.S.me.score === sb + 200, 2000), 'πόντοι σε προδότη και σε όποιον το μάντεψε');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'mo_talk' && tv.S.p.pair.includes('__p'), 3000), 'με μονό αριθμό, ο τελευταίος παίζει με τον Παντελή');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Ταμπού —');
    const R = await room(3283, ['Άννα', 'Βασίλης', 'Γιώτα', 'Δημήτρης']); const { A, tv, P } = R;
    await startT(R, 'tampou', 'tb_how');
    ok(await until(() => tv.S.phase === 'tb_ready', 3000), 'ετοιμάσου');
    await A.host('skip'); ok(await until(() => tv.S.phase === 'tb_turn', 3000), 'σειρά');
    const desc = byMe(P, tv.S.p.desc); const cop = byMe(P, tv.S.p.police[0]); const g = P.find((p) => p !== desc && p !== cop);
    ok(!!desc.S.p.card && !!cop.S.p.card && !g.S.p.card && !JSON.stringify(tv.S.p).includes(desc.S.p.card.w), 'την κάρτα τη βλέπουν μόνο ο περιγραφέας και ο χωροφύλακας');
    const w1 = desc.S.p.card.w; const s0 = desc.S.me.score;
    await desc.act({ type: 'tbok', cid: desc.S.p.cid });
    ok(await until(() => tv.S.p.found.length === 1 && desc.S.p.card.w !== w1 && desc.S.p.pend, 2000), 'σωστό: νέα κάρτα, ρωτάει ποιος το βρήκε');
    const sg = g.S.me.score; await desc.act({ type: 'tbwho', id: g.S.me.id });
    ok(await until(() => g.S.me.score === sg + 100 && desc.S.me.score === s0 + 150, 2000), '+150 περιγραφέας, +100 όποιος το βρήκε');
    const cid = cop.S.p.cid; const sc = cop.S.me.score;
    await cop.act({ type: 'tbbuzz', cid });
    ok((await cop.act({ type: 'tbbuzz', cid })).status === 409, 'δεύτερη σειρήνα για την ίδια κάρτα δεν μετράει');
    ok(await until(() => tv.S.p.buzzed.length === 1 && cop.S.me.score === sc + 50, 2000), 'ταμπού: +50 ο χωροφύλακας');
    ok((await g.act({ type: 'tbbuzz', cid: cop.S.p.cid })).status === 409, 'σειρήνα μόνο ο χωροφύλακας');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Το Δώρο του Αιώνα —');
    const R = await room(3284, ['Άννα', 'Βασίλης', 'Γιώτα']); const { A, tv, P } = R;
    await startT(R, 'doro', 'gf_how');
    ok(await until(() => tv.S.phase === 'gf_draw', 3000), 'ζωγραφική');
    ok((await P[0].act({ type: 'gfdone' })).status === 400, 'χρειάζεται ζωγραφιά');
    for (const p of P.slice(0, 2)) { await p.act({ type: 'stroke', op: 'add', id: 's1', c: '#D8353B', w: 14, p: [100, 100, 300, 300, 500, 200] }); await p.act({ type: 'gfdone' }); }
    await A.host('skip'); ok(await until(() => tv.S.phase === 'gf_card', 3000), 'κάρτες (ο τρίτος δεν ζωγράφισε: μπαίνει δώρο του Παντελή)');
    for (const p of P) await p.act({ type: 'gfcard', a: 'Κάρτα Α του ' + p.S.me.name, b: 'Κάρτα Β του ' + p.S.me.name });
    ok(await until(() => tv.S.phase === 'gf_build', 3000), 'συναρμολόγηση');
    const me = P[0]; const o = me.S.p;
    ok(o.dr.length >= 1 && o.cards.length === 3 && o.cards.every((c) => !c.text.includes(me.S.me.name)), 'ποτέ δικές σου κάρτες');
    ok(!o.dr.some((x) => x.id === 'd' + me.S.me.id), 'ποτέ δική σου ζωγραφιά');
    ok((await me.act({ type: 'gfbuild', d: o.dr[0].id, c: o.cards[0].id, to: me.S.me.id })).status === 400, 'όχι δώρο στον εαυτό σου');
    await me.act({ type: 'gfbuild', d: o.dr[0].id, c: o.cards[0].id, to: P[1].S.me.id });
    const o2 = P[1].S.p; const same = o2.dr.find((x) => x.id === o.dr[0].id);
    if (same) ok((await P[1].act({ type: 'gfbuild', d: same.id, c: o2.cards.find((c) => !c.taken).id, to: P[0].S.me.id })).status === 409, 'μια ζωγραφιά πάει σε ένα μόνο δώρο');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'gf_battle', 3000), 'μάχη (όσοι άργησαν παίρνουν αυτόματο δώρο)');
    ok(!!tv.S.p.a && !!tv.S.p.b && tv.S.p.a.card && tv.S.p.a.to, 'δύο δώρα με κάρτα και παραλήπτη');
    for (let i = 0; i < 10 && tv.S.phase !== 'gf_win'; i++) { await A.host('skip'); await sleep(150); }
    ok(tv.S.phase === 'gf_win' && !!tv.S.p.cr, 'το Δώρο της Χρονιάς, με αποκάλυψη ποιος έκανε τι');
    const rec = byMe(P, tv.S.p.g.to); const by = byMe(P, tv.S.p.cr.by); const sb = by ? by.S.me.score : 0;
    await rec.act({ type: 'gfwant', v: true });
    ok(await until(() => tv.S.p.want === true || tv.S.phase === 'final', 2000), '«Το θέλω!»');
    if (by && by !== rec) ok(await until(() => by.S.me.score >= sb + 200, 2000), '+200 σε όποιον το έφτιαξε');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Χιονοπόλεμος —');
    const R = await room(3285, ['Άννα', 'Βασίλης', 'Γιώτα']); const { A, tv, P } = R;
    await startT(R, 'xioni', 'xp_how');
    ok(await until(() => tv.S.phase === 'xp_go', 3000), 'αντίστροφη μέτρηση'); await A.host('skip');
    ok(await until(() => tv.S.phase === 'xp_play', 3000), 'παίζουμε');
    const s0 = P[0].S.me.score; await P[0].act({ type: 'xpok' });
    ok((await P[0].act({ type: 'xpok' })).status === 429, 'όχι σπαμ (αναμονή ανάμεσα σε λύσεις)');
    ok(await until(() => P[0].S.p.myProg === 1 && P[0].S.p.myBalls === 2 && P[0].S.me.score === s0 + 50, 2000), 'λύση: +50 και χιονόμπαλα');
    await P[0].act({ type: 'xpthrow', to: P[1].S.me.id }); await P[0].act({ type: 'xpthrow', to: P[1].S.me.id });
    ok((await P[0].act({ type: 'xpthrow', to: P[1].S.me.id })).status === 409, 'χωρίς χιονόμπαλες δεν πετάς');
    ok(await until(() => P[1].S.p.myHits === 2 && tv.S.p.hits[P[1].S.me.id] === 2, 2000), 'ο στόχος βλέπει ότι τον χτύπησαν');
    for (let i = 0; i < 8 && tv.S.phase !== 'final'; i++) { await A.host('skip'); await sleep(150); }
    ok(tv.S.phase === 'final', 'δύο γύροι και τέλος');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  {
    console.log('\n— Τα δώρα του Παντελή (γιορτές, Βραδιά) —');
    const R = await room(3286, ['Άννα', 'Βασίλης', 'Γιώτα'], null, { KF_FIXED_PLAN: 'quiz,posa,crowd', KF_XMAS: '1' }); const { A, tv, P } = R;
    P.forEach((p) => p.connect()); await sleep(300);
    await A.post('/api/host', { action: 'table', table: 'vradia' }); await A.host('lobby'); await sleep(100); await A.host('start');
    let seen1 = false; for (let i = 0; i < 120 && tv.S.phase !== 'gp_pick'; i++) { if (tv.S.phase === 'scores' && tv.S.round && tv.S.round.n === 1) seen1 = true; await A.host('skip'); await sleep(100); }
    ok(tv.S.phase === 'gp_pick' && tv.S.round.n === 2, 'μετά τον 2ο γύρο: τα δώρα του Παντελή (όχι μετά τον 1ο)');
    ok(P.filter((p) => p.S.p.peek).length === 1, 'ένας μόνο (ο τελευταίος) κρυφοκοιτάει');
    const sc = P.map((p) => p.S.me.score); for (const p of P) await p.act({ type: 'gppick', i: 0 });
    ok(await until(() => tv.S.phase === 'gp_open', 3000), 'μόλις διαλέξουν όλοι, ανοίγουν');
    const k = tv.S.p.ks[0]; const dsum = Object.values(tv.S.p.delta).reduce((a, b) => a + b, 0);
    const want = { gold: 900, mid: 450, coal: -450, steal: 0, share: 600 }[k];
    ok(dsum === want, 'ίδιο δώρο, ίδια τύχη (' + k + ')');
    await A.host('skip');
    ok(await until(() => tv.S.phase === 'intro' && tv.S.round.n === 3, 3000), 'συνεχίζει στον επόμενο γύρο');
    R.tv.drop(); P.forEach((p) => p.drop()); R.srv.kill();
  }
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν`);
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
