// Ρομπότ-παίκτες για ΟΛΑ τα τραπέζια και τους γύρους της Βραδιάς, για να δοκιμάζεις μόνος σου.
// Χρήση:  node tools/tablebots.mjs 6            → 6 ρομπότ στο http://localhost:3000
//         node tools/tablebots.mjs 6 http://localhost:3000 ΑΒΕΖ   (διεύθυνση και κωδικός δωματίου, αν χρειάζεται)
// Στις Τραγιάσκες σκέφτονται σωστά τις περισσότερες φορές (και πού και πού μαντεύουν ή κοιμούνται).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const HATS = require(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'hats.js'));

const N = Number(process.argv[2]) || 5;
const BASE = process.argv[3] || 'http://localhost:' + (process.env.PORT || 3000);
let CODE = process.argv[4] || '';
const OFF = Number(process.argv[5]) || 0; // από ποιο όνομα ξεκινάμε (όταν προσθέτουμε ρομπότ σταδιακά)
const NAMES = ['Μήτσος', 'Κούλα', 'Λάκης', 'Τασούλα', 'Μπάμπης', 'Σούλα', 'Τάκης', 'Βούλα', 'Στέλιος', 'Ρένα', 'Φώτης', 'Λίτσα', 'Σάκης', 'Νίτσα', 'Μάκης'];
const KINDS = ['briki', 'komboloi', 'ouzo', 'tavli', 'gata', 'giagia', 'psaras', 'koulouri', 'chtapodi', 'bouzouki', 'frappe', 'kaiki'];
const COLORS = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8', '#D8353B', '#1E8E8C', '#B9D23A', '#C3A2F0', '#8C96A6', '#8E2C48'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const post = (u, b) => fetch(BASE + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json().catch(() => ({}))).catch(() => ({}));
const ruleOf_unused = (d) => (/Τουλάχιστον μία/.test(d.text) ? { t: 'atleast', c: 0, m: 1 } : /μονός/.test(d.text) ? { t: 'parity', c: 0, odd: 1 } : /ζυγός/.test(d.text) ? { t: 'parity', c: 0, odd: 0 } : /και τα τρία χρώματα, και/.test(d.text) ? { t: 'allone', k: 3, c: 2 } : /τρία χρώματα/.test(d.text) ? { t: 'all', k: 3 } : null);

const FORT = ['Βλέπω ψάρι δίπλα σε φίδι: κάποιος θα σου ζητήσει δανεικά.', 'Βλέπω δρόμο: θα χαθείς ψάχνοντας πάρκινγκ.', 'Βλέπω δαχτυλίδι. Η μάνα σου ήδη το ξέρει.', 'Βλέπω μάτι: σε ζηλεύουν για το μαλλί σου.', 'Βλέπω γράμμα: είναι από την εφορία.', 'Βλέπω βουνό από άπλυτα πιάτα.'];
const BIO = ['να με ξυπνάει με καφέ', 'κοιμάμαι με κάλτσες', 'σουβλάκια και μετά ύπνος', 'να αντέχει τη μάνα μου', 'λέω «5 λεπτά» και κάνω μία ώρα', 'βόλτα στη λαϊκή'];
const OPEN = ['Έχεις χάρτη; Χάθηκα στα μάτια σου.', 'Η μάνα μου σε εγκρίνει ήδη.', 'Κερνάω φραπέ. Εσύ φέρνεις κουλούρι;', 'Σε είδα στο καφενείο και ξέχασα την πρέφα.', 'Πιστεύεις στον έρωτα με την πρώτη παραγγελία;'];
function think(S) {
  // «Τουλάχιστον μία κόκκινη»: βλέπω m κόκκινες → μιλάω στη σιωπή m+1
  const d = S.p; const reds = d.hats.filter((h) => !h.me && h.c === 0); const m = reds.length;
  if (d.sil === m + 1) {
    if (Math.random() < 0.15) return null; // πού και πού κοιμάται
    return m === 0 ? 0 : (reds.every((h) => (d.ps.find((x) => x.id === h.id) || {}).up === m) ? 1 : 0);
  }
  return Math.random() < 0.06 ? pick([0, 1]) : null; // πού και πού μαντεύει
}

async function bot(i) {
  const name = NAMES[i % NAMES.length] + (i >= NAMES.length ? i : '');
  const j = await post('/api/join', { code: CODE, name }); if (!j.token) { console.log(name, 'δεν μπήκε:', j.error || '?'); return; }
  const token = j.token; const act = (b) => post('/api/act', Object.assign({ token }, b));
  for (let k = 0; k < 16; k++) { const r = await act({ type: 'profile', kind: KINDS[(i + k) % KINDS.length], color: COLORS[(i * 3 + k) % COLORS.length], gender: i % 2 ? 'f' : 'm' }); if (r.ok) break; }
  setInterval(() => post('/api/hb', { token }), 4000);
  const done = new Set();
  const res = await fetch(BASE + '/events?token=' + encodeURIComponent(token));
  const rd = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
  for (;;) {
    const { value, done: end } = await rd.read(); if (end) break; buf += dec.decode(value, { stream: true }); let k;
    while ((k = buf.indexOf('\n\n')) >= 0) {
      const ch = buf.slice(0, k); buf = buf.slice(k + 2); const ev = (ch.match(/^event: (.*)$/m) || [])[1]; const data = (ch.match(/^data: (.*)$/m) || [])[1];
      if (ev !== 'state' || !data) continue;
      const S = JSON.parse(data); const d = S.p || {}; const key = S.phase + S.seq + (S.phase === 'ko_play' ? ':' + d.n + ':' + d.holder : S.phase === 'mm_act' ? ':' + (d.tries || []).length : S.phase === 'xp_play' ? ':' + (d.myProg || 0) + ':' + (d.myBalls || 0) : S.phase === 'tb_turn' ? ':' + d.cid + ':' + (d.pend ? 1 : 0) : S.phase === 'mo_talk' ? ':' + (d.bet || '') + (d.ready ? 1 : 0) : ''); if (done.has(key)) continue;
      const go = (b, ms) => { done.add(key); setTimeout(() => act(b), ms || 1200 + Math.random() * 5000); };
      if (S.phase === 'zv_roles' && d.role && !d.seen) go({ type: 'zseen' }, 1500 + Math.random() * 3000);
      else if (S.phase === 'zv_night' && d.alive && !d.mine && (d.targets || []).length) go({ type: 'zpick', target: (d.matePicks || [])[0] ? d.matePicks[0].target : pick(d.targets) });
      else if (S.phase === 'zv_vote' && d.alive && !d.mine) { const bad = (d.checks || []).find((c) => c.bad && d.targets.includes(c.id)); go({ type: 'zvote', target: bad ? bad.id : pick(d.targets) }); }
      else if (S.phase === 'zv_vote' && d.ghost && !d.mine) { done.add(key); act({ type: 'zteam', team: pick(['z', 'k']) }); setTimeout(() => act({ type: 'zbet', target: pick(d.targets) }), 2000); }
      // --- Το Φλιτζάνι ---
      else if ((S.phase === 'fl_write' || S.phase === 'fl_gwrite') && !d.done && !d.spectator) go({ type: 'answer', text: pick(FORT) }, 3000 + Math.random() * 9000);
      else if (S.phase === 'fl_read' && d.role === 'subject' && d.mine === null) go({ type: 'flv', v: Math.random() < 0.6 });
      else if (S.phase === 'fl_read' && d.role === 'guess' && !d.mine && d.cands.length) go({ type: 'flg', id: pick(d.cands) });
      else if (S.phase === 'fl_gvote' && !d.mine && !d.spectator) { const o = d.opts.filter((x) => !x.own); if (o.length) go({ type: 'flk', key: pick(o).key }); }
      // --- Το Προξενιό ---
      else if (S.phase === 'px_bio' && d.role === 'w' && !d.done) go({ type: 'answer', text: pick(BIO) }, 3000 + Math.random() * 8000);
      else if (S.phase === 'px_pick' && d.role === 'b' && !d.done) go({ type: 'ppick', keys: d.lines.slice(0, d.keep).map((l) => l.key) }, 5000);
      else if (S.phase === 'px_open' && d.role === 'w' && !d.done) go({ type: 'answer', text: pick(OPEN) }, 3000 + Math.random() * 8000);
      else if (S.phase === 'px_swipe' && d.role === 'b') go({ type: 'pswipe', v: d.superLeft && Math.random() < 0.3 ? 'super' : pick(['yes', 'no']) }, 3500);
      else if (S.phase === 'px_date' && !d.done) go(d.role === 'c' ? { type: 'pchem', a: d.qs.map(() => (Math.random() < 0.5 ? 0 : 1)) } : { type: 'pbet', n: 1 + Math.floor(Math.random() * 4) });
      // --- Το Πανηγύρι ---
      else if (S.phase === 'pn_ten' && !d.done && !d.spectator) { const ms = 8200 + Math.random() * 3600; go({ type: 'pten', ms }, ms); }
      else if (S.phase === 'pn_ord_in' && d.alive && !d.failed && d.prog < d.lvl) { done.add(key); (async () => { for (let k = d.prog; k < d.lvl; k++) { await new Promise((r) => setTimeout(r, 500 + Math.random() * 400)); const r = await act({ type: 'ptap', i: Math.floor(Math.random() * 4) }); if (!r.right) break; } })(); }
      else if (S.phase === 'pn_plate_go' && !d.early && d.ms === null && !d.spectator) go({ type: 'pplate' }, 220 + Math.random() * 400);
      else if (S.phase === 'pn_rope' && !d.spectator) { done.add(key); let k = 0; const t = setInterval(() => { if (++k > 55) return clearInterval(t); act({ type: 'prope', n: 1 + Math.floor(Math.random() * 3) }); }, 270); }
      // --- Πάρ' τα Όλα ---
      else if (S.phase === 'pt_spin' && d.mine && !d.spectator) go({ type: 'pspin' }, 1500 + Math.random() * 2500);
      else if (S.phase === 'pt_claim' && d.mine && !d.claim && d.faces) go({ type: 'pclaim', v: Math.random() < 0.4 ? pick(d.faces) : d.face }, 2000 + Math.random() * 3000);
      else if (S.phase === 'pt_doubt' && !d.mine && !d.doubted && !d.spectator && Math.random() < 0.35) go({ type: 'pdoubt' }, 600 + Math.random() * 2500);
      else if (S.phase === 'pw_q' && !d.mine && (d.cands || []).length) go({ type: 'pwvote', target: d.cands[Math.floor(Math.random() * Math.min(3, d.cands.length))] });
      else if (S.phase === 'mm_act' && !d.mine && !d.got) { const n = (d.tries || []).length; go({ type: 'mguess', text: n > 1 && Math.random() < 0.5 ? '__right__' : 'λάθος' + Math.floor(Math.random() * 1e4) }, 2000 + Math.random() * 4000); }
      else if (S.phase === 'fm_write' && !d.done && !d.spectator) go({ type: 'fwrite', text: 'Λένε ότι ο κυρ-Σταύρος πήρε κρυφά μηχανάκι ' + Math.floor(Math.random() * 100) });
      else if (S.phase === 'dm_bid' && d.bid === undefined && !d.spectator) go({ type: 'dbid', v: Math.random() < 0.25 ? 0 : Math.min(d.me || 0, Math.round(Math.random() * 400 / 10) * 10 + (d.inside && ['gold', 'big', 'double'].includes(d.inside) ? 300 : 0)) });
      else if (S.phase === 'mt_write' && !d.done) go({ type: 'mtline', text: ['Πάλι εσύ ρε;', 'Αυτό δεν το παρήγγειλα!', 'Βάλ’ το στον λογαριασμό του Λάκη.', 'Μάνα μου, τι έπαθα!'][Math.floor(Math.random() * 4)] + ' ' + Math.floor(Math.random() * 99) });
      else if (S.phase === 'mt_vote' && (d.mine === null || d.mine === undefined)) { const o = (d.opts || []).filter((x) => !x.own); if (o.length) go({ type: 'mtvote', i: o[Math.floor(Math.random() * o.length)].i }); }
      // --- Το Χριστουγεννιάτικο Τραπέζι ---
      else if (S.phase === 'gp_pick' && (d.mine === null || d.mine === undefined)) go({ type: 'gppick', i: Math.floor(Math.random() * 3) });
      else if (S.phase === 'kx_q' && (d.my === null || d.my === undefined) && d.opts) go({ type: 'kxpick', i: Math.floor(Math.random() * d.opts.length) });
      else if (S.phase === 'mo_talk' && !d.mine && !d.bet) go({ type: 'mobet', v: ['deal', 'one', 'war'][Math.floor(Math.random() * 3)] });
      else if (S.phase === 'mo_talk' && d.mine && !d.ready) go({ type: 'moready' }, 3000 + Math.random() * 4000);
      else if (S.phase === 'mo_pick' && d.mine && !d.choice) go({ type: 'mopick', v: Math.random() < 0.5 ? 'share' : 'take' });
      else if (S.phase === 'tb_turn' && d.mine && d.card) { if (d.pend && d.cands && d.cands.length && Math.random() < 0.7) go({ type: 'tbwho', id: d.cands[Math.floor(Math.random() * d.cands.length)] }, 600); else go({ type: Math.random() < 0.75 ? 'tbok' : 'tbskip', cid: d.cid }, 2500 + Math.random() * 4000); }
      else if (S.phase === 'tb_turn' && d.cop && d.card && Math.random() < 0.15) go({ type: 'tbbuzz', cid: d.cid }, 1500 + Math.random() * 3000);
      else if (S.phase === 'gf_draw' && !d.done && !d.spectator) { const pts = []; let x = 200 + Math.random() * 600, y = 200 + Math.random() * 350; for (let i = 0; i < 30; i++) { x += (Math.random() - 0.5) * 80; y += (Math.random() - 0.5) * 80; pts.push(Math.round(Math.max(0, Math.min(1000, x))), Math.round(Math.max(0, Math.min(750, y)))); }
        act({ type: 'stroke', op: 'add', id: 's' + Math.floor(Math.random() * 1e6), c: ['#D8353B', '#2F6FD0', '#1E130C', '#2E9C78'][Math.floor(Math.random() * 4)], w: 14, p: pts }); go({ type: 'gfdone' }, 2500 + Math.random() * 3000); }
      else if (S.phase === 'gf_card' && !d.done && !d.spectator) go({ type: 'gfcard', a: 'Χρόνια πολλά, ελπίζω να το μισήσεις ' + Math.floor(Math.random() * 99), b: 'Για κάποιον όχι και τόσο ξεχωριστό ' + Math.floor(Math.random() * 99) });
      else if (S.phase === 'gf_build' && !d.done && !d.spectator && d.dr) { const dd = d.dr.filter((x) => !x.taken); const cc = d.cards.filter((x) => !x.taken); if (dd.length && cc.length && d.cands.length) go({ type: 'gfbuild', d: dd[Math.floor(Math.random() * dd.length)].id, c: cc[Math.floor(Math.random() * cc.length)].id, to: d.cands[Math.floor(Math.random() * d.cands.length)] }); }
      else if (S.phase === 'gf_battle' && d.can && (d.vote === null || d.vote === undefined)) go({ type: 'gfvote', v: Math.random() < 0.5 ? 0 : 1 });
      else if (S.phase === 'gf_win' && d.rec && (d.want === null || d.want === undefined)) go({ type: 'gfwant', v: Math.random() < 0.6 });
      else if (S.phase === 'xp_play' && !d.spectator) { if ((d.myBalls || 0) > 0 && Math.random() < 0.5) { const o = (d.order || []).filter((id) => id !== S.me.id); go({ type: 'xpthrow', to: o[Math.floor(Math.random() * o.length)] }, 700 + Math.random() * 1500); } else go({ type: 'xpok' }, 900 + Math.random() * 1800); }
      // --- Το Κομπολόι ---
      else if (S.phase === 'ko_play' && d.mine) { const to = (d.order || []).filter((id) => id !== S.me.id && id !== d.prev); const w = 'λέξη' + Math.floor(Math.random() * 1e6); if (to.length) go({ type: 'kthrow', text: w, to: to[Math.floor(Math.random() * to.length)] }, 1200 + Math.random() * 2500); }
      // --- Το Ψέμα ---
      else if (S.phase === 'ys_turn' && d.mine && d.hand && d.hand.length) { const ok = d.hand.filter((c) => c.r === d.rank); const cs = (ok.length && Math.random() < 0.7 ? ok : d.hand.slice().sort(() => Math.random() - 0.5)).slice(0, 1 + Math.floor(Math.random() * Math.min(3, d.hand.length))); go({ type: 'yplay', cards: cs.map((c) => c.id) }, 2000 + Math.random() * 4000); }
      else if (S.phase === 'ys_doubt' && !d.mine && !d.doubter && !d.spectator && Math.random() < 0.3) go({ type: 'ydoubt' }, 800 + Math.random() * 3000);
      else if (S.phase === 'tr_sil' && d.hats && !d.mine && !d.acted) { const c = think(S); go(c === null ? { type: 'tpass' } : { type: 'tdecl', c }, 2500 + Math.random() * 6000); }
      // --- Η Βραδιά: τα κλασικά παιχνίδια (από το tools/bots.js) ---
      if (!done.has(key) && !S.paused) {
        const p = d; const others = S.players.filter((x) => x.id !== S.me.id).map((x) => x.id); const rt = S.round && S.round.type;
        const ANS = { xafies: ['30', '28', 'Ποτέ!', '35', 'Μετά το Μουντιάλ', '27'], paroimies: ['…παραγγέλνει φραπέ και φεύγει πριν αφρίσει.', '…παντρεύεται στα 22.', '…ξεχνάει το κινητό στο ταξί.'], final: ['Να ζήσουν και να κάνουν διαζύγιο φιλικά.', 'Ένα κιλό λουκουμάδες.', 'Τα ρέστα στο τραπέζι!'], koutso: ['Ήρθε με τη μάνα του.', 'Πλήρωσα και τα δύο.', 'Έκλαψε στο ορεκτικό.', 'Μαμά, μην ανοίξεις το δέμα.'] };
        let a = null;
        if (S.phase === 'answer' && !p.done && !p.ghostStep && ANS[rt]) a = { type: 'answer', text: pick(ANS[rt]) + ' ' + name.slice(0, 2) };
        else if (S.phase === 'answer' && p.ghostStep) a = { type: 'ghost', text: pick(['Ό,τι πει η γιαγιά.', 'Με το συμπάθιο, ένα ούζο.']) };
        else if (S.phase === 'xf_vote' && !p.mine) a = { type: 'vote', target: pick(others) };
        else if (S.phase === 'pr_duel' && !p.isAuthor && !p.mine) a = { type: 'duel', side: Math.random() < 0.65 ? 'a' : 'b' };
        else if (S.phase === 'dk_charge' && !p.mine) a = { type: 'charge', target: pick(others) };
        else if (S.phase === 'dk_write' && p.role !== 'jury' && !p.done) a = { type: 'testimony', text: pick(['Ήταν σκοτάδι, δεν φαινόταν τίποτα.', 'Τον είδα με τα μάτια μου, κρατούσε και τσιπούρο.', 'Έχω φωτογραφίες. Πολλές.']) };
        else if (S.phase === 'dk_vote' && !p.isAccused && !p.mine) { const ls = (p.lines || []).filter((l) => !l.own); if (ls.length) a = { type: 'linevote', key: pick(ls).key }; }
        else if (S.phase === 'ks_guess' && !p.isAuthor && !p.mine) a = { type: 'guess', target: pick(others) };
        else if (S.phase === 'qz_q' && p.mine === null) a = { type: 'qans', c: Math.floor(Math.random() * 4) };
        else if (S.phase === 'ps_poll' && p.mine === null) a = { type: 'poll', v: Math.random() < 0.5 };
        else if (S.phase === 'ps_q' && p.mine === null) a = { type: 'num', v: String(p.isG ? Math.floor(Math.random() * ((p.n || 5) + 1)) : Math.floor(Math.random() * 2500)) };
        else if (S.phase === 'cr_q' && !p.done) a = { type: 'herd', text: pick(['Καρπούζι', 'καρπουζι', 'Πεπόνι', 'Σύκο']) };
        else if (S.phase === 'lr_write' && !p.done) a = { type: 'lie', text: pick(['μπουζούκια', 'τηγανίτες', 'καμήλες', 'πιγκουίνους']) + ' ' + name.slice(0, 2) };
        else if (S.phase === 'lr_pick' && !p.mine) { const o = (p.opts || []).filter((x) => !x.own); if (o.length) a = { type: 'pickopt', key: pick(o).key }; }
        else if (S.phase === 'pc_q' && p.mine === null) a = { type: 'pans', c: Math.floor(Math.random() * (p.ch || [1]).length) };
        if (a) go(a, 600 + Math.random() * 2500);
        else if (S.phase === 'dr_draw') {
          done.add(key); const seq = S.seq;
          if (p.isArtist) (async () => { for (let q = 0; q < 14; q++) { await new Promise((r) => setTimeout(r, 250)); let x = 100 + Math.random() * 800, y = 100 + Math.random() * 550; const pts = []; for (let z = 0; z < 12; z++) { x += Math.random() * 60 - 30; y += Math.random() * 60 - 30; pts.push(Math.round(x), Math.round(y)); } await act({ type: 'stroke', op: 'add', id: 's' + seq + '_' + q, c: pick(['#1E130C', '#D8353B', '#2F6FD0']), w: pick([6, 14, 30]), p: pts }); } })();
          else (async () => { for (let q = 0; q < 5; q++) { await new Promise((r) => setTimeout(r, 900 + Math.random() * 1500)); const r = await act({ type: 'dguess', text: pick(['γάτα', 'σπίτι', 'καράβι', 'ήλιος', 'χταπόδι']) }); if (r.right || r.error === 'already') break; } })();
        } else if (S.phase === 'fn_throw' && p.left > 0) {
          done.add(key); const opts = (p.entries || []).filter((e) => !e.mine);
          if (opts.length) (async () => { for (let q = 0; q < 3; q++) { await new Promise((r) => setTimeout(r, 300 + Math.random() * 700)); await act({ type: 'plate', entry: pick(opts).key }); } })();
        }
      }
    }
  }
}

(async () => {
  if (!CODE) { const me = await fetch(BASE + '/api/me').then((r) => r.json()).catch(() => ({})); CODE = me.code || ''; }
  if (!CODE) { console.log('Δεν βρήκα κωδικό δωματίου. Δώσ’ τον: node tools/tablebots.mjs 6 ' + BASE + ' ΚΩΔΙΚΟΣ'); process.exit(1); }
  console.log(`${N} ρομπότ μπαίνουν στο ${BASE} (δωμάτιο ${CODE}). Ctrl+C για να φύγουν.`);
  for (let i = OFF; i < OFF + N; i++) { bot(i); await new Promise((r) => setTimeout(r, 150)); }
})();
