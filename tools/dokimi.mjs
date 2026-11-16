// Δοκιμή με ένα κλικ: ανοίγει το παιχνίδι και βάζει ρομπότ στο τραπέζι.
// Χρήση:  node tools/dokimi.mjs            → 5 ρομπότ, κανονικοί χρόνοι
//         node tools/dokimi.mjs 7          → 7 ρομπότ
//         node tools/dokimi.mjs 7 0.5      → 7 ρομπότ, χρόνοι στο μισό (πιο γρήγορη δοκιμή)
//         node tools/dokimi.mjs 5 1 γιορτινό   → με αναμμένο το 🎄 Γιορτινό
// Μετά άνοιξε στον browser το http://localhost:3000/tv, διάλεξε τραπέζι και πάτα «Ξεκινάμε».
// Μπορείς να μπεις κι εσύ από το κινητό σου (QR στην οθόνη). Ctrl+C κλείνει τα πάντα.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const N = Number(process.argv[2]) || 5;
const SPEED = Number(process.argv[3]) || 1;
const XMAS = /γιορτ|xmas|christmas/i.test(process.argv[4] || '');
const PORT = Number(process.env.PORT) || 3000;
const env = Object.assign({}, process.env, { PORT: String(PORT), KF_SPEED: String(SPEED) });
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
    if (ok) break; await new Promise((r) => setTimeout(r, 250));
  }
  console.log(`\n  Τηλεόραση: http://localhost:${PORT}/tv   ·   ${N} ρομπότ${SPEED !== 1 ? ` · χρόνοι ×${SPEED}` : ''}${XMAS ? ' · 🎄 Γιορτινό' : ''}\n`);
  bots = spawn(process.execPath, [path.join(ROOT, 'tools', 'tablebots.mjs'), String(N), `http://localhost:${PORT}`], { cwd: ROOT, stdio: 'inherit' });
})();
