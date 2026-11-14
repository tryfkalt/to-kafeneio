// Δοκιμαστικοί παίκτες: node tools/bots.js 5 [--start]
const BASE = process.env.KF_BASE || 'http://localhost:3000';
const N = Number(process.argv[2] || 5);
const NAMES = process.env.KF_LONG ? ['Κωνσταντίνα', 'Χαραλάμπης', 'Αλεξάνδρα', 'Παναγιώτης', 'Σταυρούλα', 'Θεμιστοκλής', 'Ευαγγελία', 'Μιλτιάδης', 'Αικατερίνη', 'Περικλής', 'Ευτυχία', 'Αριστείδης', 'Παρασκευή', 'Λεωνίδας', 'Χρυσούλα'] : ['Μαρία', 'Γιώργος', 'Ελένη', 'Κώστας', 'Δέσποινα', 'Θανάσης', 'Σοφία', 'Λευτέρης', 'Κατερίνα', 'Νίκος', 'Βούλα', 'Μανώλης', 'Τασούλα', 'Στέλιος', 'Ρένα'];
const KINDS = ['gata', 'tavli', 'ouzo', 'psaras', 'giagia', 'bouzouki', 'frappe', 'chtapodi', 'komboloi'];
const COLORS = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8', '#D8353B', '#1E8E8C', '#B9D23A', '#C3A2F0', '#8C96A6', '#8E2C48'];
const ANS = { xafies: ['30', '28', 'Ποτέ!', '35', 'Μετά το Μουντιάλ', '27', '62'], paroimies: ['…παραγγέλνει φραπέ και φεύγει πριν αφρίσει.', '…παντρεύεται στα 22.', '…ξεχνάει το κινητό στο ταξί.', '…χάνει το λεωφορείο και την υπομονή του.'], final: ['Να ζήσουν και να κάνουν διαζύγιο φιλικά.', 'Ένα κιλό λουκουμάδες.', 'Τα ρέστα στο τραπέζι!', 'Ο θείος ξανά στο μικρόφωνο.'], koutso: ['Ήρθε με τη μάνα του.', 'Πλήρωσα και τα δύο.', 'Μου μίλαγε για κρυπτονομίσματα.', 'Έκλαψε στο ορεκτικό.', 'Ξέχασε το όνομά μου.'] };
const DK_EX = ['Ήταν σκοτάδι, δεν φαινόταν τίποτα.', 'Το έκανα για επιστημονικούς λόγους.', 'Ο δίδυμος αδερφός μου φταίει.', 'Η μαμά μου είπε ότι είναι ΟΚ.'];
const DK_WIT = ['Τον είδα με τα μάτια μου, κρατούσε και τσιπούρο.', 'Έχω φωτογραφίες. Πολλές φωτογραφίες.', 'Το είπε ο ίδιος στο γκρουπ, μετά το έσβησε.', 'Ήμουν κι εγώ εκεί, δυστυχώς.'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
if (process.env.KF_LONG) { const L = 'Κι εκεί που λέγαμε ότι τελείωσε, ήρθε και η θεία με το ταψί'; for (const k of Object.keys(ANS)) ANS[k] = ANS[k].concat([L.slice(0, k === 'xafies' ? 40 : 60), 'Ναι', 'Ωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωωω']); }
const post = (url, body) => fetch(BASE + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
const log = [];
async function bot(i) {
  const name = NAMES[i];
  const j = await post('/api/join', { code: process.env.KF_CODE, name });
  if (!j.token) { console.log('join failed', name, j); return; }
  const token = j.token;
  await post('/api/act', { token, type: 'profile', kind: KINDS[i % KINDS.length], color: COLORS[(i + 1) % COLORS.length], gender: ['Μαρία', 'Ελένη', 'Δέσποινα', 'Σοφία', 'Κατερίνα', 'Βούλα', 'Τασούλα', 'Ρένα', 'Κωνσταντίνα', 'Αλεξάνδρα', 'Σταυρούλα', 'Ευαγγελία', 'Αικατερίνη', 'Ευτυχία', 'Παρασκευή', 'Χρυσούλα'].includes(name) ? 'f' : 'm' });
  const done = new Set();
  setInterval(() => post('/api/hb', { token }).catch(() => {}), 4000);
  const res = await fetch(BASE + '/events?token=' + encodeURIComponent(token));
  const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
  for (;;) {
    const { value, done: end } = await reader.read(); if (end) break;
    buf += dec.decode(value, { stream: true });
    let k;
    while ((k = buf.indexOf('\n\n')) >= 0) {
      const chunk = buf.slice(0, k); buf = buf.slice(k + 2);
      const ev = (chunk.match(/^event: (.*)$/m) || [])[1]; const data = (chunk.match(/^data: (.*)$/m) || [])[1];
      if (ev !== 'state' || !data) continue;
      const S = JSON.parse(data); const p = S.p || {}; const key = S.phase + S.seq + (p.ghostStep ? 'g' : '');
      if (done.has(key) || S.paused) continue;
      const others = S.players.filter((x) => x.id !== S.me.id).map((x) => x.id);
      let act = null;
      if (S.phase === 'answer' && !p.done && !p.ghostStep) act = { type: 'answer', text: pick(ANS[S.round.type]) };
      else if (S.phase === 'xf_vote' && !p.mine) act = { type: 'vote', target: pick(others) };
      else if (S.phase === 'pr_duel' && !p.isAuthor && !p.mine) act = { type: 'duel', side: Math.random() < 0.65 ? 'a' : 'b' };
      else if (S.phase === 'dk_charge' && !p.mine) act = { type: 'charge', target: pick(others) };
      else if (S.phase === 'dk_write' && p.role !== 'jury' && !p.done) act = { type: 'testimony', text: pick(p.role === 'accused' ? DK_EX : DK_WIT) };
      else if (S.phase === 'dk_vote' && !p.isAccused && !p.mine) { const ls = (p.lines || []).filter((l) => !l.own); if (ls.length) act = { type: 'linevote', key: pick(ls).key }; }
      else if (S.phase === 'answer' && p.ghostStep) act = { type: 'ghost', text: pick(['Ό,τι πει η γιαγιά.', 'Με το συμπάθιο, ένα ούζο.', 'Πήγα για τσιγάρα.', 'Δεν είμαι εγώ ο Παντελής, ορκίζομαι.']) };
      else if (S.phase === 'ks_guess' && !p.isAuthor && !p.mine) act = { type: 'guess', target: pick(others) };
      // ---- νέα παιχνίδια ----
      if (S.phase === 'qz_q' && p.mine === null) act = { type: 'qans', c: Math.floor(Math.random() * 4) };
      else if (S.phase === 'ps_poll' && p.mine === null) act = { type: 'poll', v: Math.random() < 0.5 };
      else if (S.phase === 'ps_q' && p.mine === null) act = { type: 'num', v: String(p.isG ? Math.floor(Math.random() * (p.n + 1)) : Math.floor(Math.random() * 2500)) };
      else if (S.phase === 'cr_q' && !p.done) act = { type: 'herd', text: pick(['Καρπούζι', 'καρπουζι', 'karpouzi', 'Πεπόνι', 'Ροδάκινο', 'Σύκο']) };
      else if (S.phase === 'lr_write' && !p.done) act = { type: 'lie', text: pick(['μπουζούκια', 'τηγανίτες', 'καμήλες', 'πιγκουίνους', 'ο θείος Σταύρος', 'Μπάμπης']) + ' ' + name.slice(0, 2) };
      else if (S.phase === 'lr_pick' && !p.mine) { const o = (p.opts || []).filter((x) => !x.own); if (o.length) act = { type: 'pickopt', key: pick(o).key }; }
      else if (S.phase === 'pc_q' && p.mine === null) act = { type: 'pans', c: Math.floor(Math.random() * (p.ch || [1]).length) };
      if (S.phase === 'qz_q' && p.mine !== null && !p.karfUsed && (p.targets || []).length && Math.random() < 0.4 && !done.has(key + 'k')) {
        done.add(key + 'k'); setTimeout(() => post('/api/act', { token, type: 'karf', target: pick(p.targets) }), 100 + Math.random() * 400);
      }
      if (S.phase === 'dr_draw' && !done.has(key)) {
        done.add(key);
        const seq = S.seq;
        if (p.isArtist) {
          (async () => { for (let k = 0; k < 14; k++) { await new Promise((r) => setTimeout(r, 250)); const id = 's' + seq + '_' + k; let x = 100 + Math.random() * 800, y = 100 + Math.random() * 550; const pts = []; for (let q = 0; q < 12; q++) { x += Math.random() * 60 - 30; y += Math.random() * 60 - 30; pts.push(Math.round(x), Math.round(y)); } await post('/api/act', { token, type: 'stroke', op: 'add', id, c: pick(['#1E130C', '#D8353B', '#2F6FD0', '#2E9C78']), w: pick([6, 14, 30]), p: pts }); } })();
        } else {
          (async () => { for (let k = 0; k < 5; k++) { await new Promise((r) => setTimeout(r, 900 + Math.random() * 1500)); const r = await post('/api/act', { token, type: 'dguess', text: pick(['γάτα', 'σπίτι', 'καράβι', 'ήλιος', 'μουστάκι', 'ρε φίλε τι είναι αυτό', 'χταπόδι', 'μπανάνα']) }); if (r.right || r.error === 'already') break; } })();
        }
      }
      if (S.phase === 'fn_throw' && p.left > 0 && !done.has(key)) {
        done.add(key);
        const opts = p.entries.filter((e) => !e.mine);
        (async () => { for (let k = 0; k < 3; k++) { await new Promise((r) => setTimeout(r, 300 + Math.random() * 700)); await post('/api/act', { token, type: 'plate', entry: pick(opts.slice(0, Math.max(2, Math.ceil(opts.length / 2)))).key }); } })();
      }
      if (act) {
        done.add(key);
        setTimeout(async () => { const r = await post('/api/act', Object.assign({ token }, act)); if (!r.ok) log.push([name, S.phase, act.type, r.error]); }, 200 + Math.random() * 900);
      }
    }
  }
}
(async () => {
  for (let i = 0; i < N; i++) bot(i);
  setInterval(() => { if (log.length) { console.log('ERRORS', JSON.stringify(log.splice(0))); } }, 2000);
})();
