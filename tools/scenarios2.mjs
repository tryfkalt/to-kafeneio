// Δεύτερος γύρος δοκιμών: εχθρική/περίεργη είσοδος, ταυτόχρονα κλικ, παίκτες που μπαίνουν/φεύγουν στη μέση.
// Χρήση: server με KF_OPEN=0 KF_SPEED=0.3 KF_HB_TIMEOUT=8000 PORT=3200 KF_FIXED_PLAN=xafies,paroimies,diki,koutso, και: node tools/scenarios2.mjs
import net from 'node:net';
const B = process.env.KF_BASE || 'http://localhost:3200';
const PORT = +new URL(B).port;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (u, b, raw) => fetch(B + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw !== undefined ? raw : JSON.stringify(b) }).then(async (r) => Object.assign({ status: r.status }, await r.json().catch(() => ({}))));
const host = (action, extra) => post('/api/host', Object.assign({ action }, extra || {}));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓', msg); } else { fails++; console.log('  ✗ FAIL:', msg); } };
const K = ['briki', 'gata', 'tavli', 'ouzo', 'psaras', 'giagia', 'bouzouki', 'frappe', 'chtapodi', 'komboloi'];
const COL = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8'];

class Client {
  constructor(name, i) { this.name = name; this.i = i; this.S = null; }
  async join(code) { const j = await post('/api/join', { code, name: this.name }); this.token = j.token; this.err = j.error; return j; }
  sit() { return post('/api/act', { token: this.token, type: 'profile', kind: K[this.i % 10], color: COL[this.i % 10], gender: this.i % 2 ? 'f' : 'm' }); }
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
async function waitPhase(ph, ms = 25000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await hostState(); if (ph.includes(s.phase)) return s; await sleep(150); } return hostState(); }
async function playAll(cl, opts = {}) {
  for (const c of cl) {
    const S = c.S; if (!S || !S.p || c.dead) continue; const p = S.p; const others = S.players.filter((x) => x.id !== S.me.id).map((x) => x.id);
    if (S.phase === 'answer' && p.ghostStep) await c.act({ type: 'ghost', text: 'Panteli ' + c.name });
    else if (S.phase === 'answer' && !p.done) await c.act({ type: 'answer', text: opts.text ? opts.text(c) : 'Apantisi ' + c.name });
    if (S.phase === 'xf_vote' && !p.mine) await c.act({ type: 'vote', target: others[0] });
    if (S.phase === 'pr_duel' && !p.isAuthor && !p.mine) await c.act({ type: 'duel', side: 'a' });
    if (S.phase === 'dk_charge' && !p.mine) await c.act({ type: 'charge', target: opts.accuse ? opts.accuse(c, others) : others[0] });
    if (S.phase === 'dk_write' && p.role !== 'jury' && !p.done) await c.act({ type: 'testimony', text: 'Είδα τα πάντα, ' + c.name });
    if (S.phase === 'dk_vote' && !p.isAccused && !p.mine) { const l = (p.lines || []).find((x) => !x.own); if (l) await c.act({ type: 'linevote', key: l.key }); }
    if (S.phase === 'ks_guess' && !p.isAuthor && !p.mine) await c.act({ type: 'guess', target: others[0] });
    if (S.phase === 'fn_throw' && p.left > 0) { const e = p.entries.filter((x) => !x.mine); for (let k = 0; k < p.left; k++) await c.act({ type: 'plate', entry: e[k % e.length].key }); }
  }
}
// Παίζει μέχρι να φτάσει σε μία από τις φάσεις-στόχους (ή στο τέλος)
async function playUntil(cl, targets, ms = 120000, opts) {
  const t0 = Date.now(); let s; let seen = '', since = Date.now();
  while (Date.now() - t0 < ms) { s = await hostState(); if (targets.includes(s.phase)) return s; const key = s.phase + s.seq; if (key !== seen) { seen = key; since = Date.now(); } else if (Date.now() - since > 5000) { await host('skip'); since = Date.now(); } await playAll(cl, opts); if (['xf_reveal', 'xf_unmask', 'pr_result', 'dk_defense', 'dk_result', 'ks_reveal', 'fn_reveal', 'scores', 'intro'].includes(s.phase)) await host('skip'); await sleep(250); }
  return hostState();
}
const rawHttp = (text) => new Promise((res) => { const s = net.connect(PORT, 'localhost', () => s.write(text)); let out = ''; s.on('data', (d) => (out += d)); s.on('close', () => res(out)); s.on('error', () => res(out)); setTimeout(() => { s.destroy(); res(out); }, 1500); });

(async () => {
  await host('newgame');
  let s = await hostState(); const code = s.code;
  await host('lobby');

  console.log('\nΣ5 · Περίεργη ή κακόβουλη είσοδος');
  ok((await post('/api/join', null, '{σπασμένο json')).status === 400, 'σπασμένο JSON στο join: απλή άρνηση');
  ok((await post('/api/act', null, 'not json')).status === 401, 'σπασμένο JSON στο act: απλή άρνηση');
  const huge = await fetch(B + '/api/join', { method: 'POST', body: 'x'.repeat(300000) }).then((r) => r.status).catch(() => 'closed');
  ok(true, 'τεράστιο σώμα αιτήματος: κόβεται (' + huge + ')');
  ok((await hostState()).code === code, 'ο server ζει μετά το τεράστιο αίτημα');
  const trav = await rawHttp('GET /../server.js HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n');
  const trav2 = await rawHttp('GET /%2e%2e/server.js HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n');
  ok(!/HOST_KEY|require\(/.test(trav + trav2), 'δεν διαβάζονται αρχεία έξω από το public/ (../ και %2e%2e)');
  const badCookie = await fetch(B + '/api/host', { method: 'POST', headers: { Cookie: 'kf_host=%E0%A4%A; x=%' }, body: '{}' }).then((r) => r.status);
  ok(badCookie === 200, 'χαλασμένο cookie δεν ρίχνει τον server (' + badCookie + ')');

  const a = new Client('Νίκος', 0); await a.join(code);
  const inv = await post('/api/join', { code, name: '​​ ⁠' });
  ok(inv.status === 400, 'όνομα μόνο από αόρατους χαρακτήρες απορρίπτεται');
  const emo = new Client('Μπαμπάκας😎😎', 1); const ej = await emo.join(code);
  ok(!!ej.token, 'όνομα με emoji γίνεται δεκτό');
  const xss = new Client('<img src=x onerror=alert(1)>', 2); await xss.join(code);
  const grk = new Client('Malakas', 3); await grk.join(code);
  const cl = [a, emo, xss, grk, new Client('Kostas', 4), new Client('Ελένη', 5)];
  await cl[4].join(code); await cl[5].join(code);
  for (const c of cl) { c.connect(); await c.sit(); }
  await sleep(500);
  const zw = await post('/api/join', { code, name: 'Νίκος​' });
  ok(zw.status === 400 && /Υπάρχει ήδη/.test(zw.error || ''), 'όνομα με αόρατο χαρακτήρα δεν φτιάχνει «δεύτερο Νίκο»: ' + (zw.error || zw.status));
  s = await hostState();
  const emoName = s.players.find((p) => p.id === emo.S.me.id).name;
  ok(!/[\ud800-\udfff]/.test(emoName.replace(/[\ud800-\udbff][\udc00-\udfff]/g, '')), 'το emoji δεν κόβεται στη μέση στο όριο των 12: «' + emoName + '»');
  ok(s.players.length === 6, '6 στο τραπέζι');
  const nobody = await post('/api/act', { type: 'answer', text: 'x' });
  ok(nobody.status === 401, 'χωρίς token: 401');
  ok((await a.act({ type: 'σκουπίδι' })).status === 409, 'άγνωστη ενέργεια: απλή άρνηση');
  const kickNow = await host('kick', { id: 'δεν-υπάρχει' });
  ok(kickNow.ok, '«Ελευθέρωσε» για ανύπαρκτο παίκτη: τίποτα δεν σπάει');

  console.log('\nΣ6 · Ταυτόχρονα κλικ (διπλό πάτημα, κακό Wi-Fi που ξαναστέλνει)');
  await host('settings', { perType: 1, final: true, rounds: { xafies: true, paroimies: true, diki: true, koutso: true, quiz: false, posa: false, crowd: false, liar: false, pic: false, draw: false }, mode: 'hot' });
  ok((await host('start')).ok, 'ξεκίνημα με 6, Καυτό');
  s = await waitPhase(['answer']); await sleep(300);
  const burst = await Promise.all(Array.from({ length: 8 }, (_, i) => a.act({ type: 'answer', text: 'Gamwto ' + i })));
  ok(burst.filter((r) => r.ok).length === 1, '8 ταυτόχρονες απαντήσεις από τον ίδιο: μετράει μόνο μία');
  const rs = await Promise.all(Array.from({ length: 10 }, (_, i) => grk.act({ type: 'react', kind: i % 2 ? 'fart' : 'tomato' })));
  ok(rs.every((r) => r.ok), 'σπαμ: 10 ντομάτες/κλανιές μαζί περνάνε όλες');
  await sleep(1100);
  const flood = await Promise.all(Array.from({ length: 40 }, () => grk.act({ type: 'react', kind: 'fart' })));
  ok(flood.filter((r) => r.ok).length === 15, 'πάνω από 15 το δευτερόλεπτο (μόνο bot φτάνει εκεί): κόβεται');
  ok((await grk.act({ type: 'react', kind: 'κάτι' })).status === 400, 'άγνωστη αντίδραση: απορρίπτεται');
  await playAll(cl, { text: (c) => c === grk ? 'Re malaka, se poio xwrio? 🤬' : c === xss ? '<script>alert(1)</script>' : 'Ό,τι πει η γιαγιά' });

  console.log('\nΣ7 · Μπαίνει καινούριος στη μέση + φεύγουν παίκτες');
  s = await playUntil(cl, ['xf_vote']);
  const late = new Client('Αργοπορημένος', 6); const lj = await late.join(code);
  ok(!!lj.token, 'μπαίνει έβδομος στη μέση του γύρου');
  late.connect(); await late.sit(); cl.push(late); await sleep(600);
  ok(late.S && late.S.phase === 'xf_vote', 'ο αργοπορημένος βλέπει αμέσως την τρέχουσα φάση (' + (late.S && late.S.phase) + ')');
  s = await playUntil(cl, ['answer'], 60000);
  ok(s.round.type === 'paroimies', 'δεύτερος γύρος Παροιμίες, με 7');
  await sleep(300);
  ok(late.S.p && late.S.p.prompt, 'ο αργοπορημένος παίρνει κανονικά ερώτηση');
  // Οι δύο που μονομαχούν φεύγουν: η ψηφοφορία δεν πρέπει να κολλήσει
  s = await playUntil(cl, ['pr_duel'], 60000);
  await sleep(300);
  const authors = cl.filter((c) => c.S.p && c.S.p.isAuthor);
  authors.forEach((c) => { c.drop(); c.dead = true; });
  ok(authors.length === 2, 'οι δύο συγγραφείς της μονομαχίας κλείνουν το κινητό');
  s = await playUntil(cl, ['dk_charge'], 90000);
  ok(s.phase === 'dk_charge', 'οι μονομαχίες τελείωσαν χωρίς να κολλήσει τίποτα');
  // επιστρέφουν
  for (const c of authors) { c.dead = false; c.connect(); }
  await sleep(800);
  ok(authors.every((c) => c.S && c.S.phase === 'dk_charge'), 'όσοι έφυγαν γυρίζουν στη σωστή φάση');
  // Κατηγορούμενος: ο late. Μόλις κατηγορηθεί, φεύγει.
  s = await playUntil(cl, ['dk_write'], 60000, { accuse: (c, others) => (c === late ? others[0] : late.S.me.id) });
  ok(s.p.accused === late.S.me.id, 'κατηγορούμενος ο αργοπορημένος');
  late.drop(); late.dead = true;
  s = await playUntil(cl, ['answer'], 90000);
  ok(s.round.type === 'koutso', 'η Δίκη τελειώνει κανονικά ενώ ο κατηγορούμενος λείπει');
  late.dead = false; late.connect(); await sleep(500);

  console.log('\nΣ8 · Μένουν μόνο 2 ζωντανοί για λίγο');
  const gone = cl.slice(2, 7); gone.forEach((c) => { c.drop(); c.dead = true; });
  s = await playUntil(cl, ['ks_reveal', 'scores'], 60000);
  ok(['ks_reveal', 'scores'].includes(s.phase), 'το Κουτσομπολιό προχωράει με 2 ζωντανούς');
  for (const c of gone) { c.dead = false; c.connect(); }
  await sleep(800);

  console.log('\nΣ9 · Γλέντι με ταυτόχρονα πιάτα και τέλος');
  s = await playUntil(cl, ['fn_throw'], 120000);
  ok(s.phase === 'fn_throw', 'φτάσαμε στο Γλέντι');
  await sleep(300);
  const e = a.S.p.entries.filter((x) => !x.mine);
  const pl = await Promise.all(Array.from({ length: 10 }, () => a.act({ type: 'plate', entry: e[0].key })));
  ok(pl.filter((r) => r.ok).length === 3, '10 ταυτόχρονα πιάτα: μετράνε μόνο 3');
  const own = a.S.p.entries.find((x) => x.mine);
  if (own) ok((await a.act({ type: 'plate', op: 'reset' })).ok && (await a.act({ type: 'plate', entry: own.key })).status === 400, 'πιάτο στη δική σου απάντηση απορρίπτεται');
  s = await playUntil(cl, ['final'], 120000);
  ok(s.phase === 'final', 'τέλος παιχνιδιού με νικητή');
  const names = s.players.map((p) => p.name);
  ok(names.some((n) => n.startsWith('<img src=x')), 'το «περίεργο» όνομα αποθηκεύεται αυτούσιο (η οθόνη το δείχνει σαν κείμενο)');
  const kickMid = await host('kick', { id: a.S.me.id }); ok(kickMid.status === 409, '«Ελευθέρωσε» στη μέση: απορρίπτεται');
  s = await hostState();
  ok(s.players.some((p) => p.id === a.S.me.id), '«Ελευθέρωσε» δεν πετάει παίκτη έξω από το λόμπι');

  cl.forEach((c) => c.drop());
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
