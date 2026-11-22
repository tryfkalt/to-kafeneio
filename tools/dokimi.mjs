// Δοκιμή: ανοίγει το παιχνίδι σε λειτουργία δοκιμής, με κουμπιά «🤖 +1 / +3 ρομπότ» στο λόμπι.
// Μπαίνεις ΠΡΩΤΟΣ από το κινητό (παίρνεις το στέμμα) και μετά προσθέτεις ρομπότ (ή πλήκτρο B, Shift+B = +3).
// Χρήση:  node tools/dokimi.mjs            → κανένα ρομπότ στην αρχή, κανονικοί χρόνοι
//         node tools/dokimi.mjs 5          → 5 ρομπότ μπαίνουν αμέσως (όπως παλιά)
//         node tools/dokimi.mjs 0 0.5      → χρόνοι στο μισό (πιο γρήγορη δοκιμή)
//         node tools/dokimi.mjs 0 1 γιορτινό   → με αναμμένο το 🎄 Γιορτινό
//         node tools/dokimi.mjs 0 1 --port 4100   → σε συγκεκριμένη θύρα
// Αν η θύρα είναι πιασμένη (π.χ. από άλλο project), παίρνει μόνο του την επόμενη ελεύθερη.
// Ctrl+C κλείνει τα πάντα.
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const pi = args.indexOf('--port'); const WANT = pi >= 0 ? Number(args.splice(pi, 2)[1]) : Number(process.env.PORT) || 3000;
const N = Number(args[0]) || 0;
const SPEED = Number(args[1]) || 1;
const XMAS = /γιορτ|xmas|christmas/i.test(args[2] || '');
// η πρώτη ελεύθερη θύρα από εκεί που ζητήσαμε και πάνω
const free = (p) => new Promise((ok) => { const t = net.createServer(); t.once('error', () => ok(false)); t.once('listening', () => t.close(() => ok(true))); t.listen(p, '0.0.0.0'); });
let PORT = WANT; while (!(await free(PORT))) { PORT++; if (PORT > WANT + 50) { console.log('Δεν βρήκα ελεύθερη θύρα.'); process.exit(1); } }
if (PORT !== WANT) console.log(`  Η θύρα ${WANT} είναι πιασμένη (ίσως από άλλο project). Παίρνω την ${PORT}.`);
const env = Object.assign({}, process.env, { PORT: String(PORT), KF_SPEED: String(SPEED), KF_BOTS: '1' });
if (XMAS) env.KF_XMAS = '1';

const srv = spawn(process.execPath, ['server.js'], { cwd: ROOT, env, stdio: ['ignore', 'inherit', 'inherit'] });
let bots = null;
const bye = () => { if (bots) bots.kill(); srv.kill(); process.exit(0); };
process.on('SIGINT', bye); process.on('SIGTERM', bye);
srv.on('exit', (c) => { console.log('Ο server σταμάτησε (' + c + ').'); if (bots) bots.kill(); process.exit(c || 0); });

// περιμένουμε να ανοίξει ο server και μετά μπαίνουν τα ρομπότ
(async () => {
  for (let i = 0; i < 40; i++) {
    const ok = await fetch(`http://localhost:${PORT}/api/me`).then((r) => r.ok).catch(() => false);
    if (srv.exitCode !== null) return;
    if (ok) break; await new Promise((r) => setTimeout(r, 250));
  }
  console.log(`\n  Τηλεόραση: http://localhost:${PORT}/tv${SPEED !== 1 ? `   ·   χρόνοι ×${SPEED}` : ''}${XMAS ? ' · 🎄 Γιορτινό' : ''}`);
  console.log(N ? `  ${N} ρομπότ μπαίνουν τώρα.\n` : '  Μπες πρώτος από το κινητό και μετά πάτα «🤖 +1 ρομπότ» στο λόμπι (ή B).\n');
  if (!N) return;
  bots = spawn(process.execPath, [path.join(ROOT, 'tools', 'tablebots.mjs'), String(N), `http://localhost:${PORT}`], { cwd: ROOT, stdio: 'inherit' });
})();
