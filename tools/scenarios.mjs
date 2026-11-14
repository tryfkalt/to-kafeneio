// Σενάρια δοκιμής (δύσκολες περιπτώσεις). Χρήση: ξεκίνα server με KF_OPEN=0 KF_SPEED=0.15 PORT=3200 KF_FIXED_PLAN=xafies,paroimies,diki,koutso και τρέξε: node tools/scenarios.mjs
const B = process.env.KF_BASE || 'http://localhost:3200';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (u, b) => fetch(B + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => Object.assign({ status: r.status }, await r.json().catch(() => ({}))));
const host = (action, extra) => post('/api/host', Object.assign({ action }, extra || {}));
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓', msg); } else { fails++; console.log('  ✗ FAIL:', msg); } };

class Client {
  constructor(name, i) { this.name = name; this.i = i; this.S = null; }
  async join(code) { const j = await post('/api/join', { code, name: this.name }); this.token = j.token; this.err = j.error; return j; }
  async sit() { const K = ['briki', 'gata', 'tavli', 'ouzo', 'psaras', 'giagia', 'bouzouki', 'frappe', 'chtapodi', 'komboloi', 'kaiki']; const Cc = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8']; return post('/api/act', { token: this.token, type: 'profile', kind: K[this.i % 11], color: Cc[this.i % 10], gender: this.i % 2 ? 'f' : 'm' }); }
  act(b) { return post('/api/act', Object.assign({ token: this.token }, b)); }
  connect() {
    this.ac = new AbortController();
    this.hb = setInterval(() => post('/api/hb', { token: this.token }).catch(() => {}), 3000);
    fetch(B + '/events?token=' + encodeURIComponent(this.token), { signal: this.ac.signal }).then(async (res) => {
      const rd = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) { const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n\n')) >= 0) { const ch = buf.slice(0, k); buf = buf.slice(k + 2); const ev = (ch.match(/^event: (.*)$/m) || [])[1]; const d = (ch.match(/^data: (.*)$/m) || [])[1]; if (ev === 'state' && d) this.S = JSON.parse(d); } }
    }).catch(() => {});
  }
  drop() { this.ac.abort(); clearInterval(this.hb); }
}
async function hostState() {
  const r = await fetch(B + '/events?role=host'); const rd = r.body.getReader(); let t = '';
  while (!/event: state\ndata: .*\n/.test(t)) { const { value } = await rd.read(); t += new TextDecoder().decode(value); }
  rd.cancel(); return JSON.parse(t.match(/event: state\ndata: (.*)\n/)[1]);
}
async function waitPhase(ph, ms = 20000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await hostState(); if (ph.includes(s.phase)) return s; await sleep(150); } return hostState(); }
// όλοι οι παίκτες κάνουν ό,τι πρέπει στην τρέχουσα φάση
async function playAll(cl, opts = {}) {
  for (const c of cl) {
    const S = c.S; if (!S || !S.p) continue; const p = S.p; const others = S.players.filter((x) => x.id !== S.me.id).map((x) => x.id);
    if (S.phase === 'answer' && p.ghostStep && !opts.noGhost) await c.act({ type: 'ghost', text: 'Του Παντελή ' + c.name });
    else if (S.phase === 'answer' && !p.done) await c.act({ type: 'answer', text: opts.text ? opts.text(c) : 'Απάντηση ' + c.name });
    if (S.phase === 'xf_vote' && !p.mine) await c.act({ type: 'vote', target: others[0] });
    if (S.phase === 'pr_duel' && !p.isAuthor && !p.mine) await c.act({ type: 'duel', side: 'a' });
    if (S.phase === 'dk_charge' && !p.mine) await c.act({ type: 'charge', target: others[0] });
    if (S.phase === 'dk_write' && p.role !== 'jury' && !p.done) await c.act({ type: 'testimony', text: (p.role === 'accused' ? 'Δικαιολογία ' : 'Μαρτυρία ') + c.name });
    if (S.phase === 'dk_vote' && !p.isAccused && !p.mine && !opts.noVerdict) { const l = (opts.pickLine ? opts.pickLine(p.lines) : null) || (p.lines || []).find((x) => !x.own); if (l && !l.own) await c.act({ type: 'linevote', key: l.key }); }
    if (S.phase === 'ks_guess' && !p.isAuthor && !p.mine) await c.act({ type: 'guess', target: others[0] });
    if (S.phase === 'fn_throw' && p.left > 0) { const e = p.entries.filter((x) => !x.mine); for (let k = 0; k < p.left; k++) await c.act({ type: 'plate', entry: e[k % e.length].key }); }
  }
}

(async () => {
  let s = await hostState();
  const code = s.code;
  console.log('\nΣ1 · Είσοδος: διπλό όνομα, λάθος κωδικός, λατινικά, όριο 10');
  await host('lobby');
  const cl = [];
  for (let i = 0; i < 10; i++) { const c = new Client(['Νίκος', 'Μαρία', 'Γιώργος', 'Ελένη', 'Κώστας', 'Δέσποινα', 'Θανάσης', 'Σοφία', 'Λευτέρης', 'Κατερίνα'][i], i); const j = await c.join(i === 1 ? code.replace(/./g, (ch) => ({ Α: 'a', Β: 'b', Ε: 'e', Ζ: 'z', Η: 'h', Ι: 'i', Κ: 'k', Μ: 'm', Ν: 'n', Ο: 'o', Ρ: 'p', Τ: 't', Υ: 'y', Χ: 'x' })[ch] || ch) : code); cl.push(c); if (i === 1) ok(!!j.token, 'κωδικός με πεζά λατινικά γίνεται δεκτός'); }
  ok(cl.every((c) => c.token), '10 παίκτες μπήκαν');
  cl.forEach((c) => c.connect()); await sleep(400);
  const dup = await post('/api/join', { code, name: 'ΝΊΚΟΣ' });
  ok(dup.status === 400 && /Υπάρχει ήδη/.test(dup.error), 'διπλό όνομα (άλλα κεφαλαία/τόνοι) απορρίπτεται όσο ο παίκτης είναι συνδεδεμένος: ' + (dup.error || dup.status));
  ok((await post('/api/join', { code: 'ΧΧΧΧ', name: 'Άγνωστος' })).status === 400, 'λάθος κωδικός απορρίπτεται');
  const extra = ['Περικλής', 'Βούλα', 'Μανώλης', 'Τασούλα', 'Στέλιος', 'Ρένα'];
  const XC = ['#D8353B', '#1E8E8C', '#B9D23A', '#C3A2F0', '#8C96A6', '#8E2C48'];
  const ej = []; for (const n of extra) { const j = await post('/api/join', { code, name: n }); ej.push(j); if (j.token) await post('/api/act', { token: j.token, type: 'profile', kind: 'briki', color: XC[ej.length - 1], gender: 'm' }); }
  ok(ej.every((j) => j.token), 'χωράνε μέχρι 16: μπήκαν άλλοι 6');
  const seventeenth = await post('/api/join', { code, name: 'Δέκατος Έβδομος' });
  ok(seventeenth.status === 400 && /γεμάτο/.test(seventeenth.error || ''), '17ος παίκτης: «το τραπέζι είναι γεμάτο»');
  { const hs = await hostState(); for (const p of hs.players.filter((x) => extra.includes(x.name))) await host('kick', { id: p.id }); }
  ok((await hostState()).players.every((p) => !extra.includes(p.name)), '«Ελευθέρωσε» τους 6 στο λόμπι: έφυγαν');
  ok((await post('/api/join', { code, name: 'Δέκατος Έβδομος' })).token, 'μετά το «Ελευθέρωσε» ξαναχωράει κόσμος');
  for (const c of cl) await c.sit();
  const taken = await cl[0].act({ type: 'profile', kind: 'briki', color: '#C93D7E', gender: 'm' });
  ok(taken.status === 400, 'χρώμα που έχει άλλος απορρίπτεται');
  await cl[0].act({ type: 'profile', kind: 'briki', color: '#2F6FD0', gender: 'm' });

  console.log('\nΣ2 · Κανόνες και μη έγκυρες κινήσεις, 10 παίκτες, όλοι οι γύροι + Γλέντι');
  await host('settings', { perType: 1, final: true, rounds: { xafies: true, paroimies: true, diki: true, koutso: true, quiz: false, posa: false, crowd: false, liar: false, pic: false, draw: false } });
  ok((await host('start')).ok, 'ξεκίνημα με 10');
  s = await waitPhase(['answer']);
  ok(s.round.type === 'xafies' && s.round.of === 5, 'πρώτος γύρος Χαφιές, «από 5» (4 γύροι + τελικός)');
  await sleep(300);
  const qs = new Set(cl.map((c) => c.S.p.prompt));
  ok(qs.size === 2, 'ακριβώς ένας παίκτης έχει διαφορετική ερώτηση (Χαφιές)');
  const empty = await cl[0].act({ type: 'answer', text: '   ' });
  ok(empty.status === 400, 'κενή απάντηση απορρίπτεται');
  const long = await cl[0].act({ type: 'answer', text: 'α'.repeat(500) });
  ok(long.ok, 'πολύ μεγάλη απάντηση κόβεται, δεν σπάει');
  const again = await cl[0].act({ type: 'answer', text: 'ξανά' });
  ok(again.status === 409, 'δεύτερη απάντηση στην ίδια φάση απορρίπτεται');
  const wrongPhase = await cl[1].act({ type: 'vote', target: cl[2].S.me.id });
  ok(wrongPhase.status === 409, 'ψήφος σε λάθος φάση απορρίπτεται');
  await playAll(cl);
  s = await waitPhase(['xf_reveal'], 6000);
  ok(s.phase === 'xf_reveal', 'όταν απαντήσουν όλοι, προχωράει νωρίτερα');
  ok((s.p.answers || []).length === 10 && s.p.answers.find((a) => a.text.length === 40), 'όλες οι απαντήσεις στην TV, η μεγάλη κομμένη στους 40 χαρακτήρες');
  await host('skip');
  s = await waitPhase(['xf_vote']); await sleep(300);
  ok((await cl[0].act({ type: 'vote', target: cl[0].S.me.id })).status === 400, 'ψήφος στον εαυτό σου απορρίπτεται');
  await playAll(cl);
  s = await waitPhase(['xf_unmask'], 8000);
  ok(s.phase === 'xf_unmask' && s.p.snitch, 'ξεσκέπασμα με Χαφιέ: ' + (s.p.caught ? 'τσακώθηκε' : 'γλίτωσε'));
  const sum1 = s.players.reduce((a, p) => a + p.score, 0);
  ok(sum1 === (s.p.caught ? 200 * s.p.catchers.length : 200 * s.p.catchers.length + 600), 'πόντοι Χαφιέ σωστοί (σύνολο ' + sum1 + ')');
  await host('skip'); s = await waitPhase(['scores']); await host('skip');
  s = await waitPhase(['intro']); ok(s.round.type === 'paroimies', 'μετά: Παροιμίες'); await host('skip');
  s = await waitPhase(['answer']); await sleep(300);
  // μόνο 3 απαντούν -> 2 μονομαχίες με τον Παντελή
  for (const c of cl.slice(0, 3)) await c.act({ type: 'answer', text: '…τέλος του ' + c.name });
  await host('skip');
  s = await waitPhase(['pr_duel']);
  ok(s.p.count === 2, 'με 3 απαντήσεις: 2 μονομαχίες (μπαίνει και ο Παντελής): ' + s.p.count);
  for (let k = 0; k < 2; k++) {
    await sleep(300); await playAll(cl);
    s = await waitPhase(['pr_result'], 8000);
    ok(s.phase === 'pr_result', 'μονομαχία ' + (k + 1) + ': αποτέλεσμα' + (s.p.skoupa ? ' με ΣΚΟΥΠΑ' : ''));
    await host('skip');
    s = await waitPhase(k === 0 ? ['pr_duel'] : ['scores']);
  }
  await host('skip'); s = await waitPhase(['intro']); ok(s.round.type === 'diki', 'μετά: Δίκη'); await host('skip');
  s = await waitPhase(['dk_charge']); await sleep(300); await playAll(cl);
  s = await waitPhase(['dk_write'], 8000); ok(s.p.accused, 'βγήκε κατηγορούμενος');
  ok((s.p.witnesses || []).length === 3, 'τρεις μάρτυρες κατηγορίας');
  await sleep(300);
  const accusedC = cl.find((c) => c.S.me.id === s.p.accused);
  const juryC = cl.find((c) => c.S.p.role === 'jury');
  ok(accusedC.S.p.role === 'accused' && /Κατηγορείσαι/.test(accusedC.S.p.prompt || ''), 'ο κατηγορούμενος βλέπει την κατηγορία και γράφει δικαιολογία');
  ok((await juryC.act({ type: 'testimony', text: 'δεν είμαι μάρτυρας' })).status === 403, 'οι ένορκοι δεν γράφουν');
  const accPts0 = (await hostState()).players.find((p) => p.id === accusedC.S.me.id).score;
  await playAll(cl);
  s = await waitPhase(['dk_vote'], 8000);
  ok(s.p.lines.length === 4 && s.p.lines.filter((l) => l.kind === 'excuse').length === 1, '3 μαρτυρίες + 1 δικαιολογία (ανακατεμένες)');
  ok(s.p.lines.every((l) => !l.id), 'στην ψήφο δεν φαίνεται ποιος έγραψε τι');
  await sleep(300);
  ok((await accusedC.act({ type: 'linevote', key: s.p.lines[0].key })).status === 409, 'ο κατηγορούμενος δεν ψηφίζει');
  const witC = cl.find((c) => c.S.p.role === 'witness'); const ownL = witC.S.p.lines.find((l) => l.own);
  ok(ownL && (await witC.act({ type: 'linevote', key: ownL.key })).status === 400, 'κανείς δεν ψηφίζει τη δική του ατάκα');
  // όλοι ψηφίζουν τη δικαιολογία -> αθώος
  await playAll(cl, { pickLine: (ls) => ls.find((l) => l.kind === 'excuse') });
  s = await waitPhase(['dk_result'], 8000);
  const exL = s.p.lines.find((l) => l.kind === 'excuse');
  ok(s.p.guilty === false && exL.votes.length === 9, 'όλοι ψήφισαν τη δικαιολογία: αθώος (9 ψήφοι)');
  const accPts1 = s.players.find((p) => p.id === accusedC.S.me.id).score;
  ok(accPts1 - accPts0 === 500 + 9 * 100, 'πόντοι κατηγορούμενου: +500 αθώωση +100 ανά ψήφο (' + (accPts1 - accPts0) + ')');
  await host('skip'); s = await waitPhase(['scores']); await host('skip');
  s = await waitPhase(['intro']); ok(s.round.type === 'koutso', 'μετά: Κουτσομπολιό'); await host('skip');
  s = await waitPhase(['answer']); await sleep(300); await playAll(cl);
  s = await waitPhase(['ks_guess'], 8000);
  ok(s.p.count === 6, 'Κουτσομπολιό με 10 απαντήσεις: δείχνει 6 (για ρυθμό): ' + s.p.count);
  await sleep(300);
  const author = cl.find((c) => c.S.p.isAuthor);
  ok(!!author && (await author.act({ type: 'guess', target: cl.find((c) => c !== author).S.me.id })).status === 400, 'ο συγγραφέας δεν μαντεύει');
  for (let k = 0; k < 6; k++) { await sleep(250); await playAll(cl); s = await waitPhase(['ks_reveal'], 8000); await host('skip'); s = await waitPhase(k < 5 ? ['ks_guess'] : ['scores']); }
  ok(s.phase === 'scores', 'τέλος Κουτσομπολιού');

  console.log('\nΣ3 · Γλέντι: πιάτα, όρια, Παντελής, ζεϊμπέκικο');
  await host('skip'); s = await waitPhase(['intro']); ok(s.round.type === 'final', 'μετά: Το Γλέντι'); await host('skip');
  s = await waitPhase(['answer']); await sleep(300); await playAll(cl, { noGhost: true }); await sleep(500);
  const ghosts = cl.filter((c) => c.S.p && c.S.p.ghostStep);
  ok(ghosts.length === 1, 'ακριβώς ένας κρυφός Παντελής');
  s = await hostState();
  ok(s.phase === 'answer' && s.p.done.length === 9, 'η TV δεν τον μετράει «έτοιμο» μέχρι να γράψει και του Παντελή (9/10)');
  await ghosts[0].act({ type: 'ghost', text: 'Η κρυφή του Παντελή' });
  s = await waitPhase(['fn_throw'], 8000); await sleep(300);
  ok(s.p.entries.length === 11 && s.p.entries.some((e) => e.text === 'Η κρυφή του Παντελή'), '10 απαντήσεις + 1 «του Παντελή» (γραμμένη από τον κρυφό) = 11');
  const gEnt = ghosts[0].S.p.entries.find((e) => e.text === 'Η κρυφή του Παντελή');
  ok(gEnt.mine && (await ghosts[0].act({ type: 'plate', entry: gEnt.key })).status === 400, 'ο κρυφός Παντελής δεν ρίχνει πιάτο στη «δική του»');
  const c0 = cl[0]; const mine = c0.S.p.entries.find((e) => e.mine); const other = c0.S.p.entries.find((e) => !e.mine);
  ok((await c0.act({ type: 'plate', entry: mine.key })).status === 400, 'πιάτο στη δική σου απάντηση απορρίπτεται');
  for (let k = 0; k < 3; k++) await c0.act({ type: 'plate', entry: other.key });
  ok((await c0.act({ type: 'plate', entry: other.key })).status === 400, '4ο πιάτο απορρίπτεται');
  await c0.act({ type: 'plate', op: 'reset' }); await sleep(200);
  ok(c0.S.p.left === 3, '«Μάζεψε τα πιάτα» τα επιστρέφει');
  const before = (await hostState()).players.reduce((a, p) => a + p.score, 0);
  for (const c of cl.filter((x) => x !== ghosts[0]).slice(0, 2)) { const ge = c.S.p.entries.find((e) => e.text === 'Η κρυφή του Παντελή'); await c.act({ type: 'plate', entry: ge.key }); }
  await playAll(cl);
  s = await waitPhase(['fn_reveal'], 8000);
  const after = s.players.reduce((a, p) => a + p.score, 0);
  const pPlates = s.p.results.filter((e) => e.id).reduce((a, e) => a + e.plates, 0);
  const expect = pPlates * 300 + (s.p.zeib.length ? 1000 * s.p.zeib.length : 0) + Object.values(s.p.taste).reduce((a, b) => a + b, 0) + (s.p.ghostPts || 0);
  ok(s.p.ghost === ghosts[0].S.me.id && s.p.ghostPts === s.p.panteliPlates * 300, 'ο κρυφός Παντελής παίρνει +300 για κάθε πιάτο στη «δική του» (' + s.p.panteliPlates + ' πιάτα)');
  ok(after - before === expect, `πόντοι Γλεντιού σωστοί (+${after - before}, πιάτα παικτών ${pPlates}, Παντελή ${s.p.panteliPlates})`);
  ok(s.p.results.every((e, i, a) => i === 0 || a[i - 1].plates <= e.plates), 'σειρά αποκάλυψης: από λίγα σε πολλά πιάτα');
  ok(s.total >= 20, 'ο χρόνος αποκάλυψης ακολουθεί τα animations (' + s.total + '″)');
  await host('skip'); s = await waitPhase(['scores']); await host('skip');
  s = await waitPhase(['final']);
  ok(s.phase === 'final' && s.p.standings.length === 10, 'τελικό βάθρο με 10');

  console.log('\nΣ4 · Ξανά ίδια παρέα, παύση, αποσύνδεση, είσοδος στη μέση');
  await host('again'); s = await waitPhase(['lobby']);
  ok(s.players.length === 10 && s.players.every((p) => p.score === 0), '«Ξανά, ίδια παρέα»: ίδιοι 10, μηδέν πόντοι');
  // μείωσε σε 3 παίκτες
  for (const c of cl.slice(3)) c.drop();
  await host('settings', { rounds: { xafies: true, paroimies: false, diki: false, koutso: false, quiz: false, posa: false, crowd: false, liar: false, pic: false, draw: false }, final: false });
  await sleep(5500);
  s = await hostState();
  ok(s.players.filter((p) => p.connected).length === 3, 'όσοι έφυγαν φαίνονται «εκτός» μετά από λίγα δευτερόλεπτα');
  await host('start'); s = await waitPhase(['answer']);
  // πάγωσε
  await host('pause'); let ps = await hostState(); const left1 = ps.left; await sleep(1500); ps = await hostState();
  ok(ps.paused && ps.left === left1, 'στην παύση ο χρόνος σταματάει');
  await host('pause'); ps = await hostState(); ok(!ps.paused && ps.left > 0, 'συνέχεια μετά την παύση');
  // καινούριος μπαίνει στη μέση
  const late = new Client('Αργοπορημένος', 3); const lj = await late.join(code);
  ok(!!lj.token || /γεμάτο/.test(lj.error || ''), 'είσοδος στη μέση του παιχνιδιού: ' + (lj.token ? 'μπήκε' : lj.error));
  if (lj.token) { late.connect(); await late.act({ type: 'profile', kind: 'kaiki', color: '#8E2C48', gender: 'm' }); await sleep(300); const la = await late.act({ type: 'answer', text: 'ήρθα!' }); ok(la.ok, 'ο αργοπορημένος απαντάει κανονικά'); }
  // ένας από τους 3 κόβεται: οι άλλοι δύο απαντούν, προχωράει χωρίς να τον περιμένει
  cl[2].drop();
  for (const c of cl.slice(0, 2)) await c.act({ type: 'answer', text: 'ναι' });
  const t0 = Date.now(); s = await waitPhase(['xf_reveal'], 15000);
  ok(s.phase === 'xf_reveal' && Date.now() - t0 < 9000, 'το παιχνίδι δεν περιμένει όποιον λείπει (' + Math.round((Date.now() - t0) / 1000) + '″)');
  // επιστροφή με το ίδιο token
  cl[2].connect(); await sleep(800); s = await hostState();
  ok(s.players.find((p) => p.name === 'Γιώργος').connected, 'επιστροφή με το ίδιο κινητό: ξανά μέσα, με τους πόντους του');
  await host('pause'); await host('skip'); s = await hostState();
  ok(!s.paused && s.phase === 'xf_vote', '«Παράλειψη φάσης» από την παύση: συνεχίζει στην επόμενη φάση');
  // ίδιο όνομα από άλλο κινητό όταν ο αρχικός λείπει -> παίρνει τη θέση του
  cl[1].drop(); await sleep(4500);
  const take = await post('/api/join', { code, name: 'Μαρία' });
  ok(!!take.token && take.resumed, 'ίδιο όνομα από άλλο κινητό (όταν ο αρχικός λείπει): παίρνει πίσω τη θέση');
  await host('newgame'); s = await hostState();
  ok(s.phase === 'tables' && s.players.length === 0, '«Νέο παιχνίδι»: καθαρό τραπέζι');
  console.log(`\n${passes} πέρασαν, ${fails} απέτυχαν\n`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
