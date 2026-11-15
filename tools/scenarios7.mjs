// Σενάρια για τις ρυθμίσεις v1.4: χωρίς χρόνο, λιγότερη κίνηση, χωρίς οδηγίες, θέσεις, κλειστό τραπέζι, κοινό, ερωτήσεις της παρέας, ήχοι, σφάλματα.
// Χρήση: node tools/scenarios7.mjs   (ξεκινάει μόνο του τους servers, θύρες 3260–3263)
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
  return spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(port), KF_OPEN: '0', KF_SPEED: '0.05', KF_HB_TIMEOUT: '20000', KF_MEMORY: '/tmp/kf-s7-' + port + '.json' }, env || {}), stdio: 'ignore' });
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
  // 1. Ρυθμίσεις, θέσεις, κλειστό τραπέζι, κοινό
  {
    console.log('\n— Ρυθμίσεις και είσοδος —');
    const R = await room(3260, ['Άννα', 'Βασίλης', 'Γιώτα']);
    const { A, tv } = R;
    await A.host('settings', { calm: true, skipHow: true, hideCode: true, maxPlayers: 4 });
    await sleep(150);
    ok(tv.S.settings.calm === true && tv.S.calm === true, 'λιγότερη κίνηση φτάνει στην οθόνη');
    ok(tv.S.settings.skipHow === true && tv.S.settings.hideCode === true, 'χωρίς οδηγίες + κρυφός κωδικός αποθηκεύονται');
    ok(tv.S.settings.maxPlayers === 4, 'θέσεις = 4');
    const d = new Client(R.base, A, 'Δήμος', 3); const jd = await d.join(tv.S.code);
    ok(!!jd.token, 'ο 4ος μπαίνει');
    const e = new Client(R.base, A, 'Ελένη', 4); const je = await e.join(tv.S.code);
    ok(je.status === 400 && je.full === true, 'ο 5ος βρίσκει γεμάτο τραπέζι και του προτείνεται το κοινό');
    await A.host('settings', { maxPlayers: 16, locked: true });
    const je2 = await e.join(tv.S.code);
    ok(je2.status === 400 && je2.full === true, 'κλειστό τραπέζι: κανείς νέος παίκτης');
    const ja = await A.post('/api/join', { code: tv.S.code, name: 'Θεατής', audience: true });
    ok(ja.audience === true && !!ja.token, 'μπαίνει στο κοινό');
    await sleep(150);
    ok(tv.S.audience === 1, 'η οθόνη μετράει 1 στο κοινό');
    const ra = await A.post('/api/aud', { token: ja.token, emoji: '👏' });
    ok(ra.ok === true && ra.audience === 1 && ra.players === 3, 'αντίδραση από το κοινό');
    const rb = await A.post('/api/aud', { token: 'xxx', emoji: '👏' });
    ok(rb.status === 401, 'άγνωστο κοινό απορρίπτεται');
    await A.host('settings', { maxPlayers: 99 }); await sleep(100);
    ok(tv.S.settings.maxPlayers === 16, 'άκυρος αριθμός θέσεων αγνοείται');
    // ερωτήσεις της παρέας
    const P0 = R.P[0];
    const c1 = await P0.act({ type: 'custom', kind: 'koutso', text: 'Ποιος θα ξεχάσει πάλι τα κλειδιά του;' });
    ok(c1.ok && c1.mine === 1, 'ερώτηση της παρέας μπαίνει');
    const c2 = await P0.act({ type: 'custom', kind: 'koutso', text: 'Ποιος θα ξεχάσει πάλι τα κλειδιά του;' });
    ok(c2.status === 400, 'διπλή ερώτηση απορρίπτεται');
    const c3 = await R.P[1].act({ type: 'custom', kind: 'diki', text: 'Κατηγορείται ότι τρώει από το πιάτο των άλλων' });
    ok(c3.ok, 'κατηγορία για τη Δίκη μπαίνει (το «Κατηγορείται ότι» κόβεται)');
    const c4 = await R.P[1].act({ type: 'custom', kind: 'crowd', text: 'ab' });
    ok(c4.status === 400, 'πολύ μικρή ερώτηση απορρίπτεται');
    await sleep(150);
    ok(tv.S.custom === 2, 'η οθόνη βλέπει 2 ερωτήσεις της παρέας');
    await A.host('customClear'); await sleep(150);
    ok(tv.S.custom === 0, 'σβήνονται όλες');
    // ήχοι, σφάλματα, σελίδα ήχων
    const au = await fetch(R.base + '/api/audio').then((r) => r.json());
    ok(Array.isArray(au.sfx) && Array.isArray(au.music), 'λίστα αρχείων ήχου');
    const lg = await A.post('/api/log', { role: 'tv', msg: 'δοκιμή' });
    ok(lg.ok === true, 'καταγραφή σφάλματος');
    const sp = await fetch(R.base + '/sounds'); ok(sp.status === 200 && (await sp.text()).includes('Οι ήχοι του Καφενείου'), 'σελίδα ήχων');
    const mf = await fetch(R.base + '/manifest.webmanifest'); ok(mf.status === 200, 'manifest για εγκατάσταση στο κινητό');
    R.tv.drop(); R.srv.kill();
  }
  // 2. Χωρίς οδηγίες: οι Τραγιάσκες περνάνε τα μαθήματα μόνες τους
  {
    console.log('\n— Χωρίς οδηγίες —');
    const R = await room(3261, ['Άννα', 'Βασίλης', 'Γιώτα', 'Δήμος']);
    const { A, tv } = R; R.P.forEach((p) => p.connect()); await sleep(300);
    await A.host('settings', { skipHow: true });
    await A.post('/api/host', { action: 'table', table: 'tragiaskes' });
    await A.host('lobby'); await sleep(100); await A.host('start');
    const got = await until(() => tv.S && tv.S.phase === 'tr_rule', 6000);
    ok(got, 'από τα μαθήματα κατευθείαν στον κανόνα της βραδιάς');
    R.tv.drop(); R.srv.kill();
  }
  // 3. Χωρίς χρόνο: η φάση γραψίματος κρατάει 30′ και ο χρονομετρητής δείχνει ∞
  {
    console.log('\n— Χωρίς χρόνο —');
    const R = await room(3262, ['Άννα', 'Βασίλης', 'Γιώτα'], null, { KF_FIXED_PLAN: 'koutso' }); R.P.forEach((p) => p.connect()); await sleep(300);
    const { A, tv } = R;
    await A.host('setup'); await A.host('settings', { time: { write: 'free' } });
    await A.host('lobby'); await sleep(100); await A.host('start');
    const got = await until(() => tv.S && tv.S.phase === 'answer', 8000);
    ok(got && tv.S.total >= 60, 'απάντηση χωρίς χρόνο (' + (tv.S && tv.S.total) + ' δευτ. με KF_SPEED)');
    R.tv.drop(); R.srv.kill();
  }
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν`);
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
