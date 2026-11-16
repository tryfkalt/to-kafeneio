// Κοινά για TV και κινητά: Το Χριστουγεννιάτικο Τραπέζι (Τον ξέρεις;, Η Μοιρασιά, Ταμπού, Το Δώρο του Αιώνα, Χιονοπόλεμος).
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C;
  const K = '#1E130C', W = '#F7F3EA';
  const X = 'xmas';
  KF.TABLES.push(
    { k: 'kseris', pack: X, name: 'Τον ξέρεις;', tag: 'Μπες στο μυαλό του φίλου σου', text: 'Ένας απαντά κρυφά «τι θα έκανε», οι άλλοι μαντεύουν. Το roast έρχεται μόνο του.', who: '3–16 ΠΑΙΚΤΕΣ', time: '5′', color: '#3D63C9', on: W, icon: 'kseris', min: 3, fresh: true },
    { k: 'moirasia', pack: X, name: 'Η Μοιρασιά', tag: 'Μοιράζω ή τα παίρνω;', text: 'Δύο παίκτες, ένα ταψί με λεφτά. Τα λένε φωναχτά, αποφασίζουν κρυφά. Οι άλλοι ποντάρουν.', who: '3–16 ΠΑΙΚΤΕΣ', time: '5′', color: '#C9962B', on: W, icon: 'moirasia', min: 3, fresh: true },
    { k: 'tampou', pack: X, name: 'Ταμπού του Ρεβεγιόν', tag: 'Πες το χωρίς να το πεις', text: 'Περιγράφεις χωρίς τις απαγορευμένες λέξεις. Ο χωροφύλακας ακούει και πατάει 🚨.', who: '4–16 ΠΑΙΚΤΕΣ', time: '5–7′', color: '#B8322A', on: W, icon: 'tampou', min: 4, fresh: true },
    { k: 'doro', pack: X, name: 'Το Δώρο του Αιώνα', tag: 'Ζωγράφισε, γράψε, χάρισε', text: 'Φτιάξε το πιο παράλογο δώρο από ξένες ζωγραφιές και κάρτες, για κάποιον της παρέας.', who: '3–16 ΠΑΙΚΤΕΣ', time: '6′', color: '#2E7A5A', on: W, icon: 'doro', min: 3, fresh: true },
    { k: 'xioni', pack: X, name: 'Χιονοπόλεμος', tag: 'Κάνε το δικό σου, χάλα των άλλων', text: 'Λύνε γρήγορα στο κινητό και πέτα χιονόμπαλες στους άλλους. Τρίψε για να ξεπαγώσεις!', who: '3–16 ΠΑΙΚΤΕΣ', time: '3′', color: '#4A90C8', on: W, icon: 'xioni', min: 3, fresh: true }
  );
  Object.assign(KF.ROUNDS, {
    kseris: { name: 'Τον ξέρεις;', color: '#3D63C9', on: W, icon: 'kseris' },
    moirasia: { name: 'Η Μοιρασιά', color: '#C9962B', on: W, icon: 'moirasia' },
    tampou: { name: 'Ταμπού', color: '#B8322A', on: W, icon: 'tampou' },
    doro: { name: 'Το Δώρο του Αιώνα', color: '#2E7A5A', on: W, icon: 'doro' },
    xioni: { name: 'Χιονοπόλεμος', color: '#4A90C8', on: W, icon: 'xioni' }
  });
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  Object.assign(KF.AW, {
    kolitos: { m: 'Ο Κολλητός', f: 'Η Κολλητή', i: 'kseris', why: (a) => `Μάντεψε ${pl(a.n, 'φορά', 'φορές')} τι θα έκαναν οι άλλοι` },
    anoixto: { m: 'Το Ανοιχτό Βιβλίο', f: 'Το Ανοιχτό Βιβλίο', i: 'kseris', why: (a) => `Τον/την μάντεψαν ${pl(a.n, 'φορά', 'φορές')}` },
    mystirios: { m: 'Ο Μυστήριος', f: 'Η Μυστήρια', i: 'kseris', why: (a) => `Κανείς δεν τον/την μάντεψε, ${pl(a.n, 'φορά', 'φορές')}` },
    ioudas: { m: 'Ο Ιούδας', f: 'Η Ιούδα', i: 'moirasia', why: (a) => `Τα πήρε όλα ${pl(a.n, 'φορά', 'φορές')}` },
    agios: { m: 'Ο Άγιος', f: 'Η Αγία', i: 'moirasia', why: (a) => `Μοίρασε τίμια ${pl(a.n, 'φορά', 'φορές')}` },
    manteio: { m: 'Το Μαντείο', f: 'Το Μαντείο', i: 'moirasia', why: (a) => `Μάντεψε ${pl(a.n, 'μοιρασιά', 'μοιρασιές')}` },
    koroido2: { m: 'Ο Αφελής', f: 'Η Αφελής', i: 'moirasia', why: (a) => `Εμπιστεύτηκε και την πάτησε ${pl(a.n, 'φορά', 'φορές')}` },
    ritoras: { m: 'Ο Ρήτορας', f: 'Η Ρήτορας', i: 'tampou', why: (a) => `Έβγαλε ${pl(a.n, 'λέξη', 'λέξεις')} χωρίς ταμπού` },
    xorofylakas: { m: 'Ο Χωροφύλακας', f: 'Η Χωροφύλακας', i: 'tampou', why: (a) => `Έπιασε ${pl(a.n, 'ταμπού', 'ταμπού')}` },
    afti: { m: 'Το Αυτί', f: 'Το Αυτί', i: 'tampou', why: (a) => `Βρήκε ${pl(a.n, 'λέξη', 'λέξεις')} πρώτος/η` },
    periti: { m: 'Ο Περιτυλιχτής', f: 'Η Περιτυλίχτρα', i: 'doro', why: (a) => `Τα δώρα του/της κέρδισαν ${pl(a.n, 'μάχη', 'μάχες')}` },
    zografos: { m: 'Ο Ζωγράφος', f: 'Η Ζωγράφος', i: 'doro', why: (a) => `Οι ζωγραφιές του/της κέρδισαν ${pl(a.n, 'μάχη', 'μάχες')}` },
    kartas: { m: 'Ο Ποιητής', f: 'Η Ποιήτρια', i: 'doro', why: (a) => `Οι κάρτες του/της κέρδισαν ${pl(a.n, 'μάχη', 'μάχες')}` },
    skopeftis: { m: 'Ο Ελεύθερος Σκοπευτής', f: 'Η Ελεύθερη Σκοπεύτρια', i: 'xioni', why: (a) => `Πέτυχε ${pl(a.n, 'χιονόμπαλα', 'χιονόμπαλες')}` },
    xionanthropos: { m: 'Ο Χιονάνθρωπος', f: 'Η Χιονογυναίκα', i: 'xioni', why: (a) => `Έφαγε ${pl(a.n, 'χιονόμπαλα', 'χιονόμπαλες')}` },
    ergatis: { m: 'Ο Εργάτης', f: 'Η Εργάτρια', i: 'xioni', why: (a) => `Έλυσε ${pl(a.n, 'γρίφο', 'γρίφους')}` }
  });

  // ζωγραφιά (γραμμές σε καμβά 1000×750) σε SVG· ή το «έτοιμο» δώρο του Παντελή
  KF.drawSVG = (d, w) => {
    const h = Math.round(w * 0.75);
    if (!d) return `<div style="width: ${w}px; height: ${h}px"></div>`;
    if (!d.s) return `<div style="width: ${w}px; height: ${h}px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #FFFFFF; border-radius: ${Math.round(w / 20)}px"><span style="font-size: ${Math.round(w * 0.4)}px; line-height: 1">${d.e || '🎁'}</span><span style="font-weight: 800; font-size: ${Math.max(11, Math.round(w / 14))}px; color: #6A5E50">${KF.E(d.name || '')}</span></div>`;
    const paths = d.s.map((s) => {
      const p = s.p; if (p.length <= 2) return `<circle cx="${p[0]}" cy="${p[1]}" r="${s.w / 2}" fill="${s.c}"/>`;
      let dd = `M${p[0]} ${p[1]}`; for (let i = 2; i + 1 < p.length; i += 2) dd += `L${p[i]} ${p[i + 1]}`;
      return `<path d="${dd}" fill="none" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join('');
    return `<svg viewBox="0 0 1000 750" width="${w}" height="${h}" style="display: block; background: #FFFFFF; border-radius: ${Math.round(w / 20)}px">${paths}</svg>`;
  };
  // «Βρες το παράταιρο»: ζευγάρια που μοιάζουν
  KF.XPP = [['🎄', '🌲'], ['⛄', '☃️'], ['🎁', '📦'], ['🔔', '🛎️'], ['⭐', '🌟'], ['🧦', '🧤'], ['🦌', '🐐'], ['🍷', '🍸'], ['🕯️', '🧨'], ['🍪', '🥠'], ['🎅', '🤶'], ['❄️', '💧'], ['🍊', '🍑'], ['🥂', '🍾']];

  const base = C.Icon;
  C.Icon = function (props) {
    const p = props || {}; const s = p.size || 64;
    const ring = (bgc, inner) => `<div style="width: ${s}px; height: ${s}px; flex: none"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="${bgc}" stroke="${K}" stroke-width="5"/>${inner}</svg></div>`;
    if (p.kind === 'kseris') return ring('#D7E2FA', `<path d="M40 92 v-12 c-12 -6 -16 -18 -14 -30 c3 -16 18 -26 34 -24 c16 2 28 14 28 30 c0 8 -4 12 -2 18 l6 8 h-8 v8 c0 4 -4 6 -8 6 h-10 v-4z" fill="${W}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><text x="60" y="64" text-anchor="middle" font-size="30" font-weight="900" fill="#3D63C9">?</text>`);
    if (p.kind === 'moirasia') return ring('#F8E7BC', `<ellipse cx="60" cy="70" rx="40" ry="16" fill="#B07A3C" stroke="${K}" stroke-width="4"/><ellipse cx="60" cy="64" rx="34" ry="11" fill="#D9A55A" stroke="${K}" stroke-width="3"/><circle cx="46" cy="56" r="8" fill="#F5C04A" stroke="${K}" stroke-width="3"/><circle cx="62" cy="50" r="8" fill="#F5C04A" stroke="${K}" stroke-width="3"/><circle cx="76" cy="57" r="8" fill="#F5C04A" stroke="${K}" stroke-width="3"/><path d="M60 22 v30" stroke="#B8322A" stroke-width="5" stroke-dasharray="6 5"/>`);
    if (p.kind === 'tampou') return ring('#F8D3CB', `<path d="M28 38 h56 a10 10 0 0 1 10 10 v20 a10 10 0 0 1 -10 10 h-30 l-14 12 v-12 h-12 a10 10 0 0 1 -10 -10 v-20 a10 10 0 0 1 10 -10z" fill="${W}" stroke="${K}" stroke-width="4"/><path d="M40 46 L76 72 M76 46 L40 72" stroke="#B8322A" stroke-width="7" stroke-linecap="round"/>`);
    if (p.kind === 'doro') return ring('#D4EEDF', `<rect x="28" y="50" width="64" height="44" rx="5" fill="#B8322A" stroke="${K}" stroke-width="4"/><rect x="24" y="40" width="72" height="14" rx="4" fill="#D8453A" stroke="${K}" stroke-width="4"/><rect x="54" y="40" width="12" height="54" fill="#F5C04A" stroke="${K}" stroke-width="3"/><path d="M60 40 C46 20 32 28 44 38 M60 40 C74 20 88 28 76 38" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`);
    if (p.kind === 'xioni') return ring('#DCEBF7', `<circle cx="56" cy="62" r="26" fill="#FFFFFF" stroke="${K}" stroke-width="4"/><path d="M42 54 q6 -6 12 -2 M60 74 q6 2 10 -4" fill="none" stroke="#9EC4E0" stroke-width="4" stroke-linecap="round"/><path d="M86 30 l-8 8 M92 42 l-10 2 M80 22 l-2 10" stroke="#4A90C8" stroke-width="4" stroke-linecap="round"/>`);
    return base(props);
  };
  C.Icon.K = base.K;
})(window);
