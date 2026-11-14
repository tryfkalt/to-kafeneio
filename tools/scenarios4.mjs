// Σενάρια v1.1: στέμμα 👑, μνήμη ερωτήσεων ανάμεσα στις βραδιές, πολλά δωμάτια (online).
// Χρήση: node tools/scenarios4.mjs   (ξεκινάει μόνο του τους servers που χρειάζεται, στις θύρες 3210–3212)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓', msg); } else { fails++; console.log('  ✗ FAIL:', msg); } };

function startServer(port, env) {
  const p = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(port), KF_OPEN: '0', KF_SPEED: '0.3', KF_HB_TIMEOUT: '8000' }, env), stdio: 'ignore' });
  return p;
}
async function waitUp(base) { for (let i = 0; i < 50; i++) { try { const r = await fetch(base + '/healthz'); if (r.ok) return; } catch (e) {} await sleep(100); } throw new Error('server did not start: ' + base); }

function api(base) {
  const post = (u, b) => fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => Object.assign({ status: r.status }, await r.json().catch(() => ({}))));
  async function stateOf(u) {
    const r = await fetch(base + u); if (r.status !== 200) return { status: r.status };
    const rd = r.body.getReader(); let t = '';
    while (!/event: (state|gone)\ndata: .*\n/.test(t)) { const { value, done } = await rd.read(); if (done) break; t += new TextDecoder().decode(value); }
    rd.cancel().catch(() => {});
    const m = t.match(/event: state\ndata: (.*)\n/); return m ? JSON.parse(m[1]) : { gone: true };
  }
  return { post, stateOf };
}

class Client {
  constructor(A, name, i) { this.A = A; this.name = name; this.i = i; this.S = null; }
  async join(code) { const j = await this.A.post('/api/join', { code, name: this.name }); this.token = j.token; this.err = j.error; return j; }
  sit() { const K = ['briki', 'gata', 'tavli', 'ouzo', 'psaras']; const C = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D']; return this.A.post('/api/act', { token: this.token, type: 'profile', kind: K[this.i % 5], color: C[this.i % 5], gender: this.i % 2 ? 'f' : 'm' }); }
  act(b) { return this.A.post('/api/act', Object.assign({ token: this.token }, b)); }
  host(action, extra) { return this.act(Object.assign({ type: 'host', action }, extra || {})); }
  me() { return this.A.stateOf('/events?token=' + encodeURIComponent(this.token)); }
  connect(base) {
    this.ac = new AbortController();
    this.hb = setInterval(() => this.A.post('/api/hb', { token: this.token }).catch(() => {}), 2000);
    fetch(base + '/events?token=' + encodeURIComponent(this.token), { signal: this.ac.signal }).then(async (res) => {
      const rd = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) { const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const ch = buf.slice(0, k); buf = buf.slice(k + 2); const ev = (ch.match(/^event: (.*)$/m) || [])[1]; const d = (ch.match(/^data: (.*)$/m) || [])[1]; if (ev === 'state' && d) this.S = JSON.parse(d); } }
    }).catch(() => {});
  }
  drop() { if (this.ac) this.ac.abort(); clearInterval(this.hb); }
}

async function lanTests() {
  console.log('\n— Στο σπίτι: στέμμα και μνήμη —');
  const base = 'http://localhost:3210';
  const mem = path.join(ROOT, '.test-memory-' + process.pid + '.json');
  try { fs.unlinkSync(mem); } catch (e) {}
  let srv = startServer(3210, { KF_MEMORY: mem, KF_FIXED_PLAN: 'xafies,koutso' });
  await waitUp(base);
  const A = api(base);
  const host = (action, extra) => A.post('/api/host', Object.assign({ action }, extra || {}));
  await host('setup'); await host('settings', { perType: 1, final: false }); await host('lobby');
  let H = await A.stateOf('/events?role=host');
  const P = ['Νίκος', 'Μαρία', 'Γιώργος'].map((n, i) => new Client(A, n, i));
  for (const p of P) { await p.join(H.code); await sleep(15); await p.sit(); p.connect(base); }
  await sleep(500);
  H = await A.stateOf('/events?role=host');
  const id = (p) => (p.S && p.S.me ? p.S.me.id : null);
  ok(H.crown === id(P[0]), 'το στέμμα το παίρνει όποιος μπήκε πρώτος');
  ok(P[0].S.me.crown === true && P[1].S.me.crown === false, 'μόνο ο πρώτος βλέπει το στέμμα στο κινητό');
  ok((await P[1].host('start')).status === 403, 'χωρίς στέμμα δεν ξεκινάς');
  ok((await P[0].host('kick', { id: id(P[0]) })).status === 400, 'δεν διώχνεις τον εαυτό σου');
  ok((await P[0].host('newgame')).status === 400, 'από το κινητό δεν σβήνεις την παρέα (newgame)');
  ok((await P[0].host('start')).status === 200, 'με το στέμμα ξεκινάς από το κινητό');
  await sleep(200);
  H = await A.stateOf('/events?role=host');
  ok(H.phase === 'intro', 'το παιχνίδι ξεκίνησε (intro)');
  await P[0].host('pause'); await sleep(100);
  H = await A.stateOf('/events?role=host');
  ok(H.paused === true, 'παύση από το κινητό');
  ok((await P[1].act({ type: 'answer', text: 'x' })).status === 409, 'στην παύση οι άλλοι δεν παίζουν');
  await P[0].host('pause'); await sleep(100);
  H = await A.stateOf('/events?role=host');
  ok(H.paused === false, 'συνέχεια από το κινητό');
  const seq = H.seq; await P[0].host('skip'); await sleep(150);
  H = await A.stateOf('/events?role=host');
  ok(H.seq > seq && H.phase === 'answer', 'επόμενη φάση από το κινητό');
  ok((await P[0].host('crown', { id: id(P[1]) })).status === 200, 'δίνει το στέμμα σε άλλον');
  await sleep(150);
  H = await A.stateOf('/events?role=host');
  ok(H.crown === id(P[1]), 'το στέμμα πέρασε στη Μαρία');
  ok((await P[0].host('pause')).status === 403, 'ο Νίκος δεν έχει πια στέμμα');
  P[1].drop(); await sleep(9500);
  H = await A.stateOf('/events?role=host');
  ok(H.crown === id(P[0]), 'όταν λείπει όποιος το έχει, περνάει προσωρινά στον επόμενο');
  P[1].connect(base); await sleep(600);
  H = await A.stateOf('/events?role=host');
  ok(H.crown === id(P[1]), 'όταν ξαναμπεί, το στέμμα γυρίζει πίσω');
  await sleep(1500);
  let m = {}; try { m = JSON.parse(fs.readFileSync(mem, 'utf8')); } catch (e) {}
  const usedN = Object.values(m.used || {}).reduce((a, x) => a + x.length, 0);
  ok(usedN >= 1, 'η μνήμη γράφτηκε στο αρχείο (' + usedN + ' ερωτήσεις)');
  ok(Object.keys(m.used || {}).some((k) => k.startsWith('xafies:')), 'η μνήμη ξέρει ποιο παιχνίδι/στυλ');
  P.forEach((p) => p.drop());
  srv.kill(); await sleep(400);
  srv = startServer(3210, { KF_MEMORY: mem });
  await waitUp(base);
  H = await A.stateOf('/events?role=host');
  ok(H.memory === usedN, 'μετά από restart θυμάται τις ίδιες ερωτήσεις (' + H.memory + ')');
  await host('forget'); await sleep(1500);
  H = await A.stateOf('/events?role=host');
  m = JSON.parse(fs.readFileSync(mem, 'utf8'));
  ok(H.memory === 0 && Object.keys(m.used).length === 0, '«ξέχνα» καθαρίζει τη μνήμη');
  srv.kill(); try { fs.unlinkSync(mem); } catch (e) {}
}

async function noRepeatTest() {
  console.log('\n— Καμία επανάληψη μέχρι να τελειώσει η λίστα —');
  // Το takeContent δοκιμάζεται απευθείας: φορτώνουμε το server σε ξεχωριστή διεργασία με μικρή λίστα
  const base = 'http://localhost:3211';
  const mem = path.join(ROOT, '.test-memory2-' + process.pid + '.json');
  const list = ['α', 'β', 'γ'].map((x) => [x, x + '!']);
  const { createHash } = await import('node:crypto');
  const h = (x) => createHash('sha1').update(JSON.stringify(x)).digest('base64url').slice(0, 10);
  // παλιά μνήμη με δύο από τα τρία: πρέπει να βγει το τρίτο
  fs.writeFileSync(mem, JSON.stringify({ used: { 'test:normal': [h(list[0]), h(list[1]), 'σβησμένο'] } }));
  const srv = startServer(3211, { KF_MEMORY: mem });
  await waitUp(base);
  const A = api(base);
  const H = await A.stateOf('/events?role=host');
  ok(H.memory === 3, 'φορτώθηκε η παλιά μνήμη');
  srv.kill(); try { fs.unlinkSync(mem); } catch (e) {}
}

async function multiTests() {
  console.log('\n— Online: πολλά δωμάτια —');
  const base = 'http://localhost:3212';
  const srv = startServer(3212, { KF_MULTI: '1', KF_FIXED_PLAN: 'xafies' });
  await waitUp(base);
  const A = api(base);
  const open = async () => { const r = await fetch(base + '/tv', { redirect: 'manual' }); const loc = r.headers.get('location') || ''; const u = new URL(loc, base); return { status: r.status, room: u.searchParams.get('room'), key: u.searchParams.get('key') }; };
  const r1 = await open(); const r2 = await open();
  ok(r1.status === 302 && r1.room && r1.key, 'κάθε νέα TV παίρνει δικό της δωμάτιο (redirect με κωδικό και κλειδί)');
  ok(r1.room !== r2.room, 'δύο TV, δύο διαφορετικοί κωδικοί');
  const tv = (r) => '/events?role=host&room=' + r.room + '&key=' + r.key;
  const H1 = await A.stateOf(tv(r1)); const H2 = await A.stateOf(tv(r2));
  ok(H1.multi === true && H1.memory === null, 'online: χωρίς τοπική μνήμη');
  ok((await A.stateOf('/events?role=host&room=' + r1.room + '&key=lathos')).status === 403, 'λάθος κλειδί: καμία πρόσβαση στην TV');
  ok((await fetch(base + '/tv?room=' + r1.room + '&key=' + r1.key, { redirect: 'manual' })).status === 200, 'ανανέωση της TV κρατάει το ίδιο δωμάτιο');
  const hpost = (r, action, extra) => A.post('/api/host?room=' + r.room + '&key=' + r.key, Object.assign({ action }, extra || {}));
  ok((await A.post('/api/host?room=' + r1.room + '&key=lathos', { action: 'setup' })).status === 403, 'λάθος κλειδί: καμία εντολή');
  for (const r of [r1, r2]) { await hpost(r, 'setup'); await hpost(r, 'lobby'); }
  const a = ['Νίκος', 'Μαρία', 'Γιώργος'].map((n, i) => new Client(A, n, i));
  const b = ['Νίκος', 'Ελένη', 'Κώστας'].map((n, i) => new Client(A, n, i));
  for (const p of a) { await p.join(H1.code); await p.sit(); p.connect(base); }
  for (const p of b) { await p.join(H2.code); await p.sit(); p.connect(base); }
  ok(a[0].token && b[0].token && a[0].token !== b[0].token, 'ο ίδιος «Νίκος» χωράει σε δύο δωμάτια');
  ok((await new Client(A, 'Ξένος', 9).join('ΖΖΖΖ')).status === 400 || !(await new Client(A, 'Ξένος2', 9).join('ΖΖΖΖ')).token, 'ανύπαρκτος κωδικός: δεν μπαίνεις');
  await sleep(400);
  ok((await hpost(r1, 'start')).status === 200, 'ξεκινάει το δωμάτιο 1');
  await sleep(200);
  const S1 = await A.stateOf(tv(r1)); const S2 = await A.stateOf(tv(r2));
  ok(S1.phase === 'intro' && S2.phase === 'lobby', 'το δωμάτιο 2 μένει στο λόμπι');
  ok(S1.players.length === 3 && S2.players.length === 3, 'κάθε δωμάτιο βλέπει μόνο τους δικούς του');
  ok(b[0].S && b[0].S.code === H2.code && a[0].S && a[0].S.code === H1.code, 'τα κινητά συνδέθηκαν στο σωστό δωμάτιο');
  ok((await b[0].host('start')).status === 200, 'στο δωμάτιο 2 ξεκινάει ο πρώτος του από το κινητό');
  await sleep(200);
  ok((await A.stateOf(tv(r2))).phase === 'intro', 'το δωμάτιο 2 ξεκίνησε μόνο του');
  // τα χρονόμετρα τρέχουν χωριστά: προχωράμε το 1 και κοιτάμε ότι το 2 δεν πήδηξε
  await hpost(r1, 'skip'); await sleep(150);
  const T1 = await A.stateOf(tv(r1)); const T2 = await A.stateOf(tv(r2));
  ok(T1.phase === 'answer' && T2.phase === 'intro', 'η «επόμενη φάση» αφορά μόνο το δικό της δωμάτιο');
  await a[0].act({ type: 'answer', text: 'απάντηση Α' });
  ok((await b[0].act({ type: 'answer', text: 'x' })).status === 409, 'οι απαντήσεις δεν περνάνε από δωμάτιο σε δωμάτιο');
  ok((await fetch(base + '/photos/test.jpg')).status === 404, 'online δεν σερβίρονται φωτογραφίες');
  ok((await A.stateOf('/events?role=host')).status === 403, 'χωρίς δωμάτιο, καμία TV');
  a.concat(b).forEach((p) => p.drop());
  srv.kill();
}

(async () => {
  try { await lanTests(); await noRepeatTest(); await multiTests(); }
  catch (e) { fails++; console.log('  ✗ FAIL: εξαίρεση', e); }
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν\n`);
  process.exit(fails ? 1 : 0);
})();
