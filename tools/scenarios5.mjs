// Σενάρια για τα τραπέζια: Η Ζαβολιά και Οι Τραγιάσκες (+ η μηχανή λογικής).
// Χρήση: node tools/scenarios5.mjs   (ξεκινάει μόνο του τους servers, θύρες 3220–3222)
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const HATS = require(path.join(ROOT, 'hats.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓', msg); } else { fails++; console.log('  ✗ FAIL:', msg); } };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function startServer(port, env) {
  return spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(port), KF_OPEN: '0', KF_SPEED: '0.05', KF_HB_TIMEOUT: '20000', KF_MEMORY: '/tmp/kf-s5-' + port + '.json' }, env || {}), stdio: 'ignore' });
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

function engine() {
  console.log('\n— Η μηχανή λογικής —');
  const mk = (n, reds) => { const h = new Array(n).fill(1); reds.forEach((i) => { h[i] = 0; }); return h; };
  const AL = { t: 'atleast', c: 0, m: 1 };
  let s = HATS.solve(6, 2, 'all', AL, mk(6, [2]));
  ok(s.par[2] === 1 && s.par.filter((x) => x === 2).length === 5, 'μία κόκκινη: ο κόκκινος ξέρει στην 1η σιωπή, οι άλλοι στη 2η');
  s = HATS.solve(7, 2, 'all', AL, mk(7, [1, 4]));
  ok(s.par[1] === 2 && s.par[4] === 2 && s.par[0] === 3, 'δύο κόκκινες: οι κόκκινοι στη 2η, οι άλλοι στην 3η');
  s = HATS.solve(8, 2, 'all', AL, mk(8, [0, 3, 5]));
  ok(s.par[0] === 3 && s.par[1] === 4, 'τρεις κόκκινες: 3η και 4η σιωπή');
  s = HATS.solve(9, 2, 'all', { t: 'parity', c: 0, odd: 1 }, mk(9, [0, 3, 5]));
  ok(s.par.every((x) => x === 1), 'μονά-ζυγά: όλοι ξέρουν από την 1η σιωπή');
  s = HATS.solve(6, 2, 'ring', { t: 'exactly', c: 0, m: 1 }, mk(6, [2]));
  ok(s.solved && s.par[1] === 1 && s.par[3] === 1 && s.par[2] === 2, 'μόνο οι διπλανοί: οι γείτονες του κόκκινου ξέρουν πρώτοι');
  s = HATS.solve(4, 2, 'ring', { t: 'exactly', c: 0, m: 1 }, mk(4, [0]));
  ok(!s.solved, 'τραπέζι που δεν λύνεται αναγνωρίζεται (4 παίκτες, μία κόκκινη, μόνο διπλανοί)');
  ok(HATS.solve(5, 2, 'all', AL, mk(5, [])) === null, 'μοίρασμα που διαψεύδει τον Παντελή απορρίπτεται');
  ok(/Τουλάχιστον μία/.test(HATS.ruleText(AL)) && /ζυγός/.test(HATS.ruleText({ t: 'parity', c: 0, odd: 0 })), 'οι φράσεις του Παντελή βγαίνουν σωστά');
  const t0 = Date.now(); HATS.solve(16, 2, 'all', AL, mk(16, [1, 4, 9]));
  ok(Date.now() - t0 < 1500, '16 παίκτες λύνονται γρήγορα (' + (Date.now() - t0) + 'ms)');
}

async function tragiaskes(port, n, smart) {
  console.log(`\n— Οι Τραγιάσκες (${n} παίκτες${smart ? ', τέλειοι σκεπτόμενοι' : ', τυχαίοι'}) —`);
  const names = ['Νίκος', 'Μαρία', 'Γιώργος', 'Ελένη', 'Κώστας', 'Δέσποινα', 'Θανάσης', 'Σοφία', 'Λευτέρης', 'Κατερίνα', 'Πέτρος', 'Άννα'].slice(0, n);
  const R = await room(port, names);
  const { A, tv, P } = R;
  let leaks = 0, selfLeak = 0, ringWide = 0, acted = new Set(), nights = new Set(), hard = new Set(), explains = [];
  const onState = (S, me) => {
    const d = S.p || {};
    if (!/^tr_/.test(S.phase)) return;
    if (d.hats) {
      const mine = d.hats.find((h) => h.me); if (mine && mine.c !== null) selfLeak++;
      if (d.view === 'ring' && d.hats.length > 3 && d.hats.filter((h) => h.c !== null).length !== 2) ringWide++;
    }
    if (S.phase === 'tr_explain' && d.res) explains.push({ night: d.night, id: S.me.id, res: d.res });
    if (S.phase !== 'tr_sil') return;
    const key = S.seq + ':' + S.me.id; if (acted.has(key) || d.mine || d.acted || d.spectator) return; acted.add(key);
    nights.add(d.night); hard.add(d.view + d.k);
    let c = null;
    if (smart) {
      // τέλειος σκεπτόμενος στο «τουλάχιστον μία κόκκινη»: μετράει τις κόκκινες που βλέπει (m) και μιλάει στη σιωπή m+1
      const redsSeen = d.hats.filter((h) => !h.me && h.c === 0); const m = redsSeen.length;
      if (d.sil === m + 1) c = m === 0 ? 0 : (redsSeen.every((h) => (d.ps.find((x) => x.id === h.id) || {}).up === m) ? 1 : 0);
    } else if (Math.random() < 0.35) c = Math.floor(Math.random() * d.k);
    setTimeout(() => { c === null ? me.act({ type: 'tpass' }) : me.act({ type: 'tdecl', c }); }, 30 + Math.random() * 120);
  };
  P.forEach((p) => { p.rule = (d) => (/Τουλάχιστον μία/.test(d.text) ? { t: 'atleast', c: 0, m: 1 } : /μονός/.test(d.text) ? { t: 'parity', c: 0, odd: 1 } : /ζυγός/.test(d.text) ? { t: 'parity', c: 0, odd: 0 } : /και τα τρία χρώματα, και/.test(d.text) ? { t: 'allone', k: 3, c: 2 } : /τρία χρώματα/.test(d.text) ? { t: 'all', k: 3 } : { t: 'atleast', c: 0, m: 1 }); p.connect(onState); });
  await sleep(400);
  ok((await A.host('table', { table: 'tragiaskes' })).status === 200 && tv.S.phase === 'lobby' || (await until(() => tv.S.phase === 'lobby', 1000)), 'διαλέγεις τραπέζι → λόμπι');
  ok(tv.S.table === 'tragiaskes' && tv.S.minPlayers === 4, 'το λόμπι ξέρει το τραπέζι και το ελάχιστο (4)');
  ok((await A.host('start')).status === 200, 'ξεκινάει');
  await until(() => tv.S.phase === 'tr_how', 2000);
  ok(tv.S.phase === 'tr_how' && tv.S.p.step === 1 && tv.S.p.steps === 5, 'πρώτα το μάθημα, καρτέλα 1 από 5');
  ok(tv.S.hold === true, 'το μάθημα περιμένει «Συνέχεια»');
  const seq0 = tv.S.seq; await sleep(900);
  ok(tv.S.phase === 'tr_how' && tv.S.seq === seq0, 'δεν προχωράει μόνο του όσο διαβάζουμε');
  const crown = P.find((p) => p.S && p.S.me && p.S.me.crown); const other = P.find((p) => p !== crown);
  ok((await other.act({ type: 'host', action: 'skip' })).status !== 200 && tv.S.p.step === 1, 'μόνο το στέμμα πατάει «Συνέχεια» από κινητό');
  await crown.act({ type: 'host', action: 'skip' }); await until(() => tv.S.p.step === 2, 1500);
  ok(tv.S.phase === 'tr_how' && tv.S.p.step === 2, 'το στέμμα πατάει «Συνέχεια» → καρτέλα 2');
  tv.states.length = 0;
  // από εδώ και πέρα η «τηλεόραση» πατάει Συνέχεια σε κάθε οθόνη που περιμένει
  const holds = new Set(); let lastHold = -1;
  const auto = setInterval(() => { const S = tv.S; if (S && S.hold && S.seq !== lastHold) { lastHold = S.seq; holds.add(S.phase); A.host('skip'); } }, 120);
  const done = await until(() => tv.S.phase === 'final', 150000); clearInterval(auto);
  ok(['tr_how', 'tr_rule', 'tr_explain'].every((x) => holds.has(x)), 'οι οθόνες που θέλουν διάβασμα περιμένουν «Συνέχεια» (' + [...holds].join(', ') + ')');
  ok(tv.states.filter((S) => S.phase === 'tr_sil').every((S) => !S.hold), 'η σιωπή έχει ρολόι, όχι «Συνέχεια»');
  ok(tv.states.every((S) => !/^tr_/.test(S.phase) || !JSON.stringify(S.p.ps || []).includes('lamp')), 'η οθόνη δεν προδίδει ποιος «μπορεί να ξέρει»');
  ok(tv.states.filter((S) => S.phase === 'tr_show').every((S) => S.p.say && (S.p.say.type === 'none' || S.p.say.type === 'reds')), 'μετά από κάθε σιωπή ο Παντελής εξηγεί τι σημαίνει');
  ok(tv.states.filter((S) => /^tr_(rule|sil|show|explain)$/.test(S.phase)).every((S) => /Τουλάχιστον μία/.test(S.p.text) && S.p.k === 2 && S.p.view === 'all'), 'ένας κανόνας σε όλα τα βράδια');
  ok(done, 'το παιχνίδι φτάνει στο φινάλε');
  tv.states.forEach((S) => { if (/^tr_(rule|sil|show)$/.test(S.phase) && JSON.stringify(S.p).includes('"hat"')) leaks++; if (/^tr_(rule|sil|show)$/.test(S.phase) && S.p.hats) leaks++; });
  ok(leaks === 0, 'η τηλεόραση δεν δείχνει ποτέ χρώματα πριν την αποκάλυψη');
  ok(selfLeak === 0, 'κανένα κινητό δεν μαθαίνει το δικό του χρώμα');
  ok(ringWide === 0, 'στο «μόνο οι διπλανοί» βλέπεις ακριβώς δύο τραγιάσκες');
  ok(nights.size === 3, 'παίχτηκαν και τα 3 βράδια (' + [...nights].join(',') + ')');
  const ex = tv.states.filter((S) => S.phase === 'tr_explain');
  ok(ex.length >= 3 && ex.every((S) => S.p.res && Object.keys(S.p.res).length === n), 'σε κάθε αποκάλυψη υπάρχει αποτέλεσμα για όλους');
  const tot = {}; const seenN = new Set();
  ex.forEach((S) => { if (seenN.has(S.p.night)) return; seenN.add(S.p.night); Object.entries(S.p.res).forEach(([id, r]) => { tot[id] = (tot[id] || 0) + r.pts; }); });
  const st = tv.S.p.standings || [];
  ok(st.length === n && st.every((x) => x.score === (tot[x.id] || 0)), 'οι τελικοί πόντοι = άθροισμα των βραδιών');
  const all = ex.flatMap((S) => Object.values(S.p.res).map((r) => Object.assign({ m: S.p.mult }, r)));
  ok(all.every((r) => (r.tag === 'pure') === (r.s !== null && r.c === r.hat && r.s === r.par)), '«καθαρή σκέψη» μόνο όταν είναι σωστό ακριβώς στη σιωπή του');
  ok(all.every((r) => r.tag !== 'wrong' || r.pts === -500 * r.m), 'λάθος = −500 (διπλό στον τελικό)');
  ok(all.every((r) => r.tag !== 'luck' || (r.s < r.par && r.pts === 100 * r.m)), 'σωστό πριν γίνει δυνατό = βιαστικό, 100 πόντοι');
  ok(all.every((r) => r.tag !== 'late' || r.pts === 500 * r.m) && all.every((r) => r.tag !== 'pure' || r.pts === 1000 * r.m), 'σωστό στην ώρα του 1000, πιο αργά 500');
  ok(ex.some((S) => S.p.mult === 2 && S.p.last) && ex.filter((S) => S.p.mult === 2).every((S) => S.p.night === 3), 'διπλοί πόντοι μόνο στο 3ο βράδυ');
  if (smart) {
    const nonRing = ex.filter((S) => S.p.view !== 'ring');
    const pure = nonRing.flatMap((S) => Object.values(S.p.res)).filter((r) => r.tag === 'pure').length;
    const cnt = nonRing.length ? nonRing.flatMap((S) => Object.values(S.p.res)).length : 1;
    ok(pure / cnt > 0.9, 'τέλειοι σκεπτόμενοι παίρνουν «καθαρή σκέψη» σχεδόν πάντα (' + pure + '/' + cnt + ')');
    ok(all.filter((r) => r.tag === 'wrong').length === 0, 'τέλειοι σκεπτόμενοι δεν κάνουν ποτέ λάθος');
  }
  ok((tv.S.p.awards || []).length >= 1, 'βγαίνουν βραβεία (' + (tv.S.p.awards || []).map((a) => a.key).join(', ') + ')');
  P.forEach((p) => p.drop()); tv.drop(); R.srv.kill();
}

async function zavolia(port, n) {
  console.log(`\n— Η Ζαβολιά (${n} παίκτες) —`);
  const names = ['Νίκος', 'Μαρία', 'Γιώργος', 'Ελένη', 'Κώστας', 'Δέσποινα', 'Θανάσης', 'Σοφία', 'Λευτέρης', 'Κατερίνα', 'Πέτρος', 'Άννα', 'Στέλιος', 'Ρένα'].slice(0, n);
  const R = await room(port, names);
  const { A, tv, P } = R;
  const acted = new Set(); const roles = {}; let copChecks = [], ghostBets = 0, deadActs = 0, mates = {};
  const onState = (S, me) => {
    const d = S.p || {}; if (!/^zv_/.test(S.phase)) return;
    if (d.role) roles[S.me.id] = d.role;
    if (d.mates) mates[S.me.id] = d.mates;
    if (d.checks) copChecks = copChecks.concat(d.checks.map((c) => Object.assign({ by: S.me.id }, c)));
    const key = S.phase + S.seq + ':' + S.me.id; if (acted.has(key)) return;
    const go = (b) => { acted.add(key); setTimeout(() => me.act(b), 20 + Math.random() * 100); };
    if (S.phase === 'zv_roles' && !d.seen && d.role) return go({ type: 'zseen' });
    if (S.phase === 'zv_night' && d.alive && !d.mine && d.targets && d.targets.length) return go({ type: 'zpick', target: pick(d.targets) });
    if (S.phase === 'zv_vote' && d.alive && !d.mine) return go({ type: 'zvote', target: Math.random() < 0.1 ? 'none' : pick(d.targets) });
    if (S.phase === 'zv_vote' && d.ghost && !d.mine) { ghostBets++; acted.add(key); me.act({ type: 'zteam', team: 'k' }); return me.act({ type: 'zbet', target: pick(d.targets.concat(['none'])) }); }
  };
  P.forEach((p) => p.connect(onState));
  await sleep(400);
  await A.host('table', { table: 'zavolia' });
  if (n < 5) {
    ok((await A.host('start')).status === 400, 'με λιγότερους από 5 δεν ξεκινάει');
    P.forEach((p) => p.drop()); tv.drop(); R.srv.kill(); return;
  }
  ok((await A.host('start')).status === 200, 'ξεκινάει');
  await until(() => tv.S.phase === 'zv_how', 2000);
  const cfg = tv.S.p.cfg;
  ok(cfg && cfg.z === (n <= 6 ? 1 : n <= 9 ? 2 : n <= 12 ? 3 : 4), `σωστός αριθμός ζαβολιάρηδων για ${n} (${cfg && cfg.z})`);
  ok(tv.S.hold === true, 'η κάρτα «Πώς παίζεται» περιμένει «Συνέχεια»');
  tv.states.length = 0;
  const holds = new Set(); let lastHold = -1;
  const auto = setInterval(() => { const S = tv.S; if (S && S.hold && S.seq !== lastHold) { lastHold = S.seq; holds.add(S.phase); A.host('skip'); } }, 120);
  const done = await until(() => tv.S.phase === 'final', 170000); clearInterval(auto);
  ok(done, 'το παιχνίδι τελειώνει');
  ok(['zv_how', 'zv_dawn', 'zv_out', 'zv_end'].every((x) => holds.has(x)), 'ξημέρωμα, αποτέλεσμα ψηφοφορίας και τέλος περιμένουν «Συνέχεια»');
  const live = tv.states.filter((S) => /^zv_(roles|night|dawn|talk|vote|out)$/.test(S.phase));
  ok(live.every((S) => (S.p.ps || []).every((x) => x.alive ? x.role === null : !!x.role)), 'η τηλεόραση δείχνει ρόλο μόνο για όσους βγήκαν');
  const end = tv.states.filter((S) => S.phase === 'zv_end').pop();
  ok(!!end && ['z', 'k'].includes(end.p.win), 'υπάρχει νικήτρια ομάδα (' + (end && end.p.win) + ')');
  const truth = Object.fromEntries(end.p.ps.map((x) => [x.id, x.role]));
  const zs = Object.keys(truth).filter((id) => truth[id] === 'zav' || truth[id] === 'zavk');
  ok(zs.length === cfg.z, 'οι ρόλοι στο τέλος ταιριάζουν με το στήσιμο');
  ok(Object.keys(roles).every((id) => roles[id] === truth[id] || (truth[id] === 'drunk' && roles[id] === 'cop')), 'κάθε κινητό είδε τον δικό του ρόλο (ο Μεθυσμένος νομίζει ότι είναι Χωροφύλακας)');
  ok(zs.every((id) => zs.length === 1 || (mates[id] || []).length === zs.length - 1), 'οι ζαβολιάρηδες ξέρουν ο ένας τον άλλον');
  const realCop = Object.keys(truth).find((id) => truth[id] === 'cop');
  ok(copChecks.filter((c) => c.by === realCop).every((c) => c.bad === (truth[c.id] === 'zav')), 'ο Χωροφύλακας παίρνει αληθινές απαντήσεις (ο Μουλωχτός φαίνεται καθαρός)');
  const aliveZ = end.p.ps.filter((x) => x.alive && (x.role === 'zav' || x.role === 'zavk')).length;
  const aliveO = end.p.ps.filter((x) => x.alive).length - aliveZ;
  ok(end.p.win === 'k' ? aliveZ === 0 : (aliveZ >= aliveO || end.p.nights >= 10), 'η νίκη βγαίνει σωστά (ζαβ. ' + aliveZ + ' / άλλοι ' + aliveO + ')');
  const g = end.p.gain; const winners = end.p.ps.filter((x) => (end.p.win === 'z') === ['zav', 'zavk', 'tsiraki'].includes(x.role));
  ok(winners.every((x) => g[x.id] >= 1000) && end.p.ps.every((x) => winners.includes(x) || g[x.id] < 1000), 'οι νικητές παίρνουν 1000+, οι άλλοι μόνο ό,τι μάζεψαν');
  if (n <= 6) { const d1 = tv.states.find((S) => S.phase === 'zv_dawn'); ok(d1 && d1.p.dawn.calm && !d1.p.dawn.victim, 'μικρή παρέα: η πρώτη νύχτα περνάει χωρίς θύμα'); }
  ok(ghostBets > 0 || end.p.dead.length === 0, 'τα φαντάσματα στοιχηματίζουν (' + ghostBets + ')');
  ok(tv.S.p.standings.length === n, 'τελική κατάταξη για όλους (' + tv.S.p.standings.length + '/' + n + ', φάση ' + tv.S.phase + ')');
  P.forEach((p) => p.drop()); tv.drop(); R.srv.kill();
}

(async () => {
  try {
    engine();
    await Promise.all([tragiaskes(3220, 6, false), zavolia(3222, 4), zavolia(3223, 5)]);
    await Promise.all([tragiaskes(3221, 12, true), zavolia(3224, 11), zavolia(3225, 14)]);
  } catch (e) { fails++; console.log('  ✗ FAIL: εξαίρεση', e); }
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν\n`);
  process.exit(fails ? 1 : 0);
})();
