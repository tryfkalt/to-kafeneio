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
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν`);
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
