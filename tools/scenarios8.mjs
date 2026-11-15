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
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν`);
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
