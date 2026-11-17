// «Οι Τραγιάσκες»: η μηχανή λογικής.
// Κάθε παίκτης φοράει τραγιάσκα που δεν βλέπει. Ο Παντελής λέει κάτι αληθινό για όλες μαζί.
// Σε κάθε «σιωπή» όλοι μαθαίνουν ποιοι ξέρουν πια το χρώμα τους. Η μηχανή υπολογίζει, για τέλειους
// σκεπτόμενους, σε ποια σιωπή μπορεί ο καθένας να ξέρει (par). Με αυτό ξεχωρίζουμε τη σκέψη από τη μαντεψιά.
'use strict';

const COLORS = ['κόκκινη', 'μαύρη', 'καφέ'];
const COLORS_PL = ['κόκκινες', 'μαύρες', 'καφέ'];
const NUM_F = ['καμία', 'μία', 'δύο', 'τρεις', 'τέσσερις', 'πέντε', 'έξι', 'επτά', 'οκτώ'];

// Οι ανακοινώσεις του Παντελή: έλεγχος πάνω σε ολόκληρο το τραπέζι + η φράση του.
const RULES = {
  atleast: { ok: (h, a) => h.filter((x) => x === a.c).length >= a.m, text: (a) => (a.m === 1 ? `Τουλάχιστον μία τραγιάσκα είναι ${COLORS[a.c]}.` : `Τουλάχιστον ${NUM_F[a.m]} τραγιάσκες είναι ${COLORS_PL[a.c]}.`) },
  exactly: { ok: (h, a) => h.filter((x) => x === a.c).length === a.m, text: (a) => (a.m === 1 ? `Ακριβώς μία τραγιάσκα είναι ${COLORS[a.c]}.` : `Ακριβώς ${NUM_F[a.m]} τραγιάσκες είναι ${COLORS_PL[a.c]}.`) },
  parity: { ok: (h, a) => h.filter((x) => x === a.c).length % 2 === a.odd, text: (a) => `Οι ${COLORS_PL[a.c]} τραγιάσκες είναι ${a.odd ? 'μονός' : 'ζυγός'} αριθμός.` },
  // ένα μπλοκ: όλες οι κόκκινες κάθονται δίπλα-δίπλα στο (στρογγυλό) τραπέζι, και υπάρχει τουλάχιστον μία
  block: {
    ok: (h, a) => { const n = h.length; let k = 0, starts = 0; for (let i = 0; i < n; i++) { if (h[i] === a.c) { k++; if (h[(i + n - 1) % n] !== a.c) starts++; } } return k >= (a.m || 1) && k < n && starts === 1; },
    text: (a) => `Οι ${COLORS_PL[a.c]} τραγιάσκες${a.m > 1 ? ` είναι τουλάχιστον ${NUM_F[a.m]} και` : ''} κάθονται όλες μαζί, δίπλα-δίπλα.`
  },
  // όλα τα χρώματα υπάρχουν στο τραπέζι
  all: { ok: (h, a) => { for (let c = 0; c < a.k; c++) if (!h.includes(c)) return false; return true; }, text: () => 'Στο τραπέζι υπάρχουν και τα τρία χρώματα.' },
  // ακριβώς μία από κάποιο χρώμα + υπάρχουν όλα
  allone: { ok: (h, a) => { for (let c = 0; c < a.k; c++) if (!h.includes(c)) return false; return h.filter((x) => x === a.c).length === 1; }, text: (a) => `Υπάρχουν και τα τρία χρώματα, και ακριβώς μία τραγιάσκα είναι ${COLORS[a.c]}.` }
};
const ruleOk = (rule, hats) => RULES[rule.t].ok(hats, rule);
const ruleText = (rule) => RULES[rule.t].text(rule);

// view: 'all' (βλέπεις όλους τους άλλους) ή 'ring' (βλέπεις μόνο τους δύο διπλανούς σου)
function sees(n, view, i) {
  if (view === 'ring' && n > 3) return [(i + n - 1) % n, (i + 1) % n];
  const o = []; for (let j = 0; j < n; j++) if (j !== i) o.push(j); return o;
}

// Επιστρέφει { par: [σιωπή που μπορεί να ξέρει ο καθένας, ή 0 αν ποτέ], stages } για το πραγματικό μοίρασμα.
function solve(n, k, view, rule, hats, maxStages) {
  maxStages = maxStages || 8;
  const total = Math.pow(k, n);
  const pw = []; for (let i = 0; i < n; i++) pw.push(Math.pow(k, i));
  const digit = (w, i) => Math.floor(w / pw[i]) % k;
  let W = [];
  const tmp = new Array(n);
  for (let w = 0; w < total; w++) { for (let i = 0; i < n; i++) tmp[i] = digit(w, i); if (RULES[rule.t].ok(tmp, rule)) W.push(w); }
  const actual = hats.reduce((a, c, i) => a + c * pw[i], 0);
  if (!W.includes(actual)) return null;
  const ring = view === 'ring' && n > 3;
  const key = ring
    ? (w, i) => digit(w, (i + n - 1) % n) + k * digit(w, (i + 1) % n)
    : (w, i) => w - digit(w, i) * pw[i];
  const keySpace = ring ? k * k : total;
  const par = new Array(n).fill(0);
  let stages = 0;
  for (let s = 1; s <= maxStages; s++) {
    stages = s;
    const masks = [];
    for (let i = 0; i < n; i++) {
      const m = new Uint8Array(keySpace);
      for (let x = 0; x < W.length; x++) { const w = W[x]; m[key(w, i)] |= 1 << digit(w, i); }
      masks.push(m);
    }
    const one = (v) => v === 1 || v === 2 || v === 4;
    const sig = (w) => { let b = 0; for (let i = 0; i < n; i++) if (one(masks[i][key(w, i)])) b |= 1 << i; return b; };
    const sa = sig(actual);
    let news = 0;
    for (let i = 0; i < n; i++) if ((sa >> i) & 1 && !par[i]) { par[i] = s; news++; }
    if (par.every(Boolean)) break;
    const W2 = W.filter((w) => sig(w) === sa);
    if (W2.length === W.length && !news) break; // κόλλησε: κανείς δεν μαθαίνει τίποτα πια
    W = W2;
  }
  return { par, stages, solved: par.every(Boolean) };
}

module.exports = { COLORS, COLORS_PL, RULES, ruleOk, ruleText, sees, solve };
