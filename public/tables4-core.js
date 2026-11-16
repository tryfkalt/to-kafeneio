// Κοινά για TV και κινητά: Η Φήμη, Η Δημοπρασία (τραπέζια) και η Παντομίμα (γύρος της Βραδιάς).
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C;
  const K = '#1E130C', W = '#F7F3EA';

  KF.TABLES.push(
    { k: 'fimi', name: 'Η Φήμη', tag: 'Το σπασμένο τηλέφωνο', text: 'Ο Παντελής σου ψιθυρίζει μια φήμη. Τη γράφεις από μνήμης για τον επόμενο. Πού θα καταλήξει;', who: '3–16 ΠΑΙΚΤΕΣ', time: '10′', color: '#7A4FB8', on: W, icon: 'fimi', min: 3, fresh: true },
    { k: 'dimo', name: 'Η Δημοπρασία', tag: 'Κλειστά κουτιά στο σφυρί', text: 'Κρυφές προσφορές για κουτιά που δεν ξέρεις τι έχουν. Κάποιος όμως ξέρει…', who: '3–16 ΠΑΙΚΤΕΣ', time: '10′', color: '#9C7A1E', on: W, icon: 'dimo', min: 3, fresh: true }
  );
  Object.assign(KF.ROUNDS, {
    fimi: { name: 'Η Φήμη', color: '#7A4FB8', on: W, icon: 'fimi' },
    dimo: { name: 'Η Δημοπρασία', color: '#9C7A1E', on: W, icon: 'dimo' },
    mimos: { name: 'Παντομίμα', color: '#D2563A', on: W, icon: 'mimos' },
    metag: { name: 'Μεταγλώττιση', color: '#2C5E8C', on: W, icon: 'metag' }
  });
  Object.assign(KF.AW, {
    papagalos: { m: 'Ο Παπαγάλος', f: 'Η Παπαγάλα', i: 'fimi', why: () => 'Μετέφερε τις φήμες σχεδόν λέξη προς λέξη' },
    koutsompolis: { m: 'Ο Κουτσομπόλης', f: 'Η Κουτσομπόλα', i: 'fimi', why: () => 'Οι φήμες άλλαζαν όταν περνούσαν από τα χέρια του/της' },
    megalemporos: { m: 'Ο Μεγαλέμπορος', f: 'Η Μεγαλέμπορος', i: 'dimo', why: (a) => `Τελείωσε με ${KF.fmt ? KF.fmt(a.n) : a.n} δραχμές` },
    korodo: { m: 'Το Κορόιδο', f: 'Το Κορόιδο', i: 'dimo', why: (a) => `Έχασε ${KF.fmt ? KF.fmt(a.n) : a.n} δραχμές σε κουτιά` },
    insider: { m: 'Ο Χαφιές του Σφυριού', f: 'Η Χαφιέ του Σφυριού', i: 'dimo', why: (a) => `Ήξερε τι είχε το κουτί και το βούτηξε ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'}` },
    syllektis: { m: 'Ο Συλλέκτης', f: 'Η Συλλέκτρια', i: 'dimo', why: (a) => `Πήρε ${a.n} ${a.n === 1 ? 'κουτί' : 'κουτιά'}` },
    mimos: { m: 'Ο Μίμος', f: 'Η Μίμος', i: 'mimos', why: (a) => `Τον/την κατάλαβαν ${a.n} φορές` }
  });

  // Μεταγλώττιση: τι γίνεται σε κάθε βουβό σκετσάκι (για το κινητό)
  KF.MTS = {
    kafes: 'Ο Παντελής σερβίρει καφέ. Ο πελάτης κοιτάει μέσα στο φλιτζάνι και τινάζεται.',
    diskos: 'Ο Παντελής κουβαλάει τον δίσκο, σκοντάφτει και τα σπάει όλα.',
    psithyros: 'Ο πελάτης ψιθυρίζει κάτι στον Παντελή. Εκείνος λιποθυμάει.',
    tavli: 'Ο πελάτης χάνει στο τάβλι και πετάει τα ζάρια στον αέρα.',
    tilefono: 'Ο Παντελής μιλάει στο τηλέφωνο, θυμώνει όλο και πιο πολύ και το πετάει.',
    gata: 'Μια γάτα κλέβει το λουκούμι και ο Παντελής την κυνηγάει.',
    logariasmos: 'Ο Παντελής φέρνει τον λογαριασμό. Ο πελάτης γυρίζει τις τσέπες του: άδειες.',
    xoros: 'Ο πελάτης ανεβαίνει στο τραπέζι και χορεύει. Ο Παντελής κλείνει τα μάτια.'
  };

  // Τα κουτιά της Δημοπρασίας: [τίτλος, εξήγηση, χρώμα, emoji]
  KF.DMB = {
    gold: ['Χρυσές λίρες', '+900 δραχμές', '#E3A92B', '🪙'],
    big: ['Μεγάλο λαχείο', '+600 δραχμές', '#2E9C78', '🎟️'],
    mid: ['Βαρέλι κρασί', '+350 δραχμές', '#8C3B5A', '🍷'],
    small: ['Κουτί λουκούμια', '+150 δραχμές', '#D9577F', '🍬'],
    empty: ['Άδειο κουτί', 'Τίποτα. Μόνο αέρας.', '#8A7F70', '💨'],
    bill: ['Λογαριασμός', '−300 δραχμές (πληρώνεις τα ποτά!)', '#B8322A', '🧾'],
    double: ['Διπλασιασμός', 'Διπλασιάζονται οι δραχμές σου!', '#3D63C9', '✖️2'],
    steal: ['Πορτοφολάς', 'Παίρνεις 300 από τον πιο πλούσιο', '#1E130C', '👛'],
    share: ['Κερνάει το μαγαζί', '400 μοιράζονται σε όλους τους ΑΛΛΟΥΣ', '#C26A1E', '🍻']
  };
  KF.dmBox = (s, open, k) => {
    const b = open && KF.DMB[k]; const c = b ? b[2] : '#9C7A1E';
    return `<svg viewBox="0 0 120 110" width="${s}" height="${Math.round(s * 110 / 120)}" style="display: block; overflow: visible">
      <rect x="14" y="40" width="92" height="62" rx="6" fill="${c}" stroke="${K}" stroke-width="5"/>
      <rect x="54" y="40" width="12" height="62" fill="#F5C04A" stroke="${K}" stroke-width="4"/>
      <g ${open ? 'transform="rotate(-24 10 36)"' : ''}><rect x="8" y="24" width="104" height="20" rx="5" fill="${c}" stroke="${K}" stroke-width="5"/><rect x="54" y="24" width="12" height="20" fill="#F5C04A" stroke="${K}" stroke-width="4"/>
      ${open ? '' : `<path d="M60 24 C46 6 34 12 44 22 M60 24 C74 6 86 12 76 22" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`}</g>
      ${open ? '' : `<text x="60" y="84" text-anchor="middle" font-size="34" font-weight="900" fill="${W}" stroke="${K}" stroke-width="1.5">?</text>`}</svg>`;
  };

  const base = C.Icon;
  C.Icon = function (props) {
    const p = props || {}; const s = p.size || 64;
    const ring = (bgc, inner) => `<div style="width: ${s}px; height: ${s}px; flex: none"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="${bgc}" stroke="${K}" stroke-width="5"/>${inner}</svg></div>`;
    if (p.kind === 'fimi') return ring('#E5D9F6', `<path d="M30 40 h50 a10 10 0 0 1 10 10 v16 a10 10 0 0 1 -10 10 h-26 l-14 12 v-12 h-10 a10 10 0 0 1 -10 -10 v-16 a10 10 0 0 1 10 -10z" fill="${W}" stroke="${K}" stroke-width="4"/><circle cx="44" cy="58" r="4" fill="${K}"/><circle cx="58" cy="58" r="4" fill="${K}"/><circle cx="72" cy="58" r="4" fill="${K}"/><path d="M84 30 q10 -6 16 4 M88 22 q14 -8 22 6" fill="none" stroke="#7A4FB8" stroke-width="4" stroke-linecap="round"/>`);
    if (p.kind === 'dimo') return ring('#F6E7BE', `<g transform="translate(60 64) rotate(-30)"><rect x="-8" y="-6" width="16" height="44" rx="4" fill="#8A5A2B" stroke="${K}" stroke-width="4"/><rect x="-26" y="-26" width="52" height="24" rx="6" fill="#B07A3C" stroke="${K}" stroke-width="4"/></g><rect x="22" y="86" width="44" height="10" rx="3" fill="#8A5A2B" stroke="${K}" stroke-width="4"/>`);
    if (p.kind === 'metag') return ring('#D3E1F0', `<rect x="24" y="34" width="72" height="46" rx="6" fill="#1E130C"/><rect x="30" y="40" width="60" height="34" rx="3" fill="#2C5E8C"/><path d="M52 48 l14 9 l-14 9z" fill="${W}"/><rect x="30" y="86" width="60" height="8" rx="4" fill="#F5C04A" stroke="${K}" stroke-width="3"/>`);
    if (p.kind === 'mimos') return ring('#FAD6CB', `<path d="M36 34 h48 v26 a24 24 0 0 1 -48 0z" fill="${W}" stroke="${K}" stroke-width="4"/><path d="M46 50 q4 -4 8 0 M66 50 q4 -4 8 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M50 66 q10 8 20 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M60 84 v10 M52 90 h16" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M84 40 l10 -6 M86 52 l12 0" stroke="#D2563A" stroke-width="4" stroke-linecap="round"/>`);
    return base(props);
  };
  C.Icon.K = base.K;
})(window);
