// Ρομπότ-παίκτες για τα τραπέζια (Η Ζαβολιά, Οι Τραγιάσκες), για να δοκιμάζεις μόνος σου.
// Χρήση:  node tools/tablebots.mjs 6            → 6 ρομπότ στο http://localhost:3000
//         node tools/tablebots.mjs 6 http://localhost:3000 ΑΒΕΖ   (διεύθυνση και κωδικός δωματίου, αν χρειάζεται)
// Στις Τραγιάσκες σκέφτονται σωστά τις περισσότερες φορές (και πού και πού μαντεύουν ή κοιμούνται).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const HATS = require(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'hats.js'));

const N = Number(process.argv[2]) || 5;
const BASE = process.argv[3] || 'http://localhost:3000';
let CODE = process.argv[4] || '';
const NAMES = ['Μήτσος', 'Κούλα', 'Λάκης', 'Τασούλα', 'Μπάμπης', 'Σούλα', 'Τάκης', 'Βούλα', 'Στέλιος', 'Ρένα', 'Φώτης', 'Λίτσα', 'Σάκης', 'Νίτσα', 'Μάκης'];
const KINDS = ['briki', 'komboloi', 'ouzo', 'tavli', 'gata', 'giagia', 'psaras', 'koulouri', 'chtapodi', 'bouzouki', 'frappe', 'kaiki'];
const COLORS = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8', '#D8353B', '#1E8E8C', '#B9D23A', '#C3A2F0', '#8C96A6', '#8E2C48'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const post = (u, b) => fetch(BASE + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json().catch(() => ({}))).catch(() => ({}));
const ruleOf = (d) => (/Τουλάχιστον μία/.test(d.text) ? { t: 'atleast', c: 0, m: 1 } : /μονός/.test(d.text) ? { t: 'parity', c: 0, odd: 1 } : /ζυγός/.test(d.text) ? { t: 'parity', c: 0, odd: 0 } : /και τα τρία χρώματα, και/.test(d.text) ? { t: 'allone', k: 3, c: 2 } : /τρία χρώματα/.test(d.text) ? { t: 'all', k: 3 } : null);

function think(S) {
  const d = S.p; const rule = ruleOf(d); const order = d.hats.map((h) => h.id); const i = order.indexOf(S.me.id);
  if (!rule || (d.view === 'ring' && order.length > 3)) return Math.random() < 0.12 ? Math.floor(Math.random() * d.k) : null;
  const cands = [];
  for (let col = 0; col < d.k; col++) {
    const sol = HATS.solve(order.length, d.k, d.view, rule, d.hats.map((x) => (x.me ? col : x.c)), 7); if (!sol) continue;
    const fits = d.ps.every((x, j) => (d.finale ? (x.up ? true : j === i || sol.par[j] === 0 || sol.par[j] >= d.sil) : (x.lamp ? sol.par[j] === x.lamp : sol.par[j] === 0 || sol.par[j] >= d.sil)));
    if (fits) cands.push(col);
  }
  if (cands.length === 1) return Math.random() < 0.15 ? null : cands[0]; // πού και πού κοιμάται
  return Math.random() < 0.06 ? pick(cands.length ? cands : [0, 1]) : null; // πού και πού μαντεύει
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
      const S = JSON.parse(data); const d = S.p || {}; const key = S.phase + S.seq; if (done.has(key)) continue;
      const go = (b, ms) => { done.add(key); setTimeout(() => act(b), ms || 1200 + Math.random() * 5000); };
      if (S.phase === 'zv_roles' && d.role && !d.seen) go({ type: 'zseen' }, 1500 + Math.random() * 3000);
      else if (S.phase === 'zv_night' && d.alive && !d.mine && (d.targets || []).length) go({ type: 'zpick', target: (d.matePicks || [])[0] ? d.matePicks[0].target : pick(d.targets) });
      else if (S.phase === 'zv_vote' && d.alive && !d.mine) { const bad = (d.checks || []).find((c) => c.bad && d.targets.includes(c.id)); go({ type: 'zvote', target: bad ? bad.id : pick(d.targets) }); }
      else if (S.phase === 'zv_vote' && d.ghost && !d.mine) { done.add(key); act({ type: 'zteam', team: pick(['z', 'k']) }); setTimeout(() => act({ type: 'zbet', target: pick(d.targets) }), 2000); }
      else if (S.phase === 'tr_sil' && d.hats && !d.mine && !d.acted) { const c = think(S); go(c === null ? { type: 'tpass' } : { type: 'tdecl', c }, 2500 + Math.random() * 6000); }
    }
  }
}

(async () => {
  if (!CODE) { const me = await fetch(BASE + '/api/me').then((r) => r.json()).catch(() => ({})); CODE = me.code || ''; }
  if (!CODE) { console.log('Δεν βρήκα κωδικό δωματίου. Δώσ’ τον: node tools/tablebots.mjs 6 ' + BASE + ' ΚΩΔΙΚΟΣ'); process.exit(1); }
  console.log(`${N} ρομπότ μπαίνουν στο ${BASE} (δωμάτιο ${CODE}). Ctrl+C για να φύγουν.`);
  for (let i = 0; i < N; i++) { bot(i); await new Promise((r) => setTimeout(r, 150)); }
})();
