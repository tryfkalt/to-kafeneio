// Κοινά για TV και κινητά: τα «τραπέζια» (ολοκληρωμένα παιχνίδια), οι ρόλοι της Ζαβολιάς, οι τραγιάσκες.
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C;
  const K = '#1E130C';

  KF.TABLES = [
    { k: 'vradia', name: 'Η Βραδιά', tag: 'Το τηλεπαιχνίδι του καφενείου', text: 'Δέκα παιχνίδια ανακατεμένα: γράφεις, ψηφίζεις, μπλοφάρεις. Στο τέλος, Το Γλέντι.', who: '3–16 ΠΑΙΚΤΕΣ', time: '20–45′', color: '#E3A92B', on: K, icon: 'cup', min: 3 },
    { k: 'zavolia', name: 'Η Ζαβολιά', tag: 'Ποιος κλέβει στην πρέφα;', text: 'Το Παλέρμο του καφενείου. Κάποιοι κλέβουν στα χαρτιά: τη νύχτα βγάζουν έναν παίκτη εκτός, τη μέρα όλοι ψηφίζουν ποιον θα διώξουν.', who: '5–16 ΠΑΙΚΤΕΣ', time: '20–30′', color: '#2E7A5A', on: '#F7F3EA', icon: 'zavolia', min: 5 },
    { k: 'tragiaskes', name: 'Οι Τραγιάσκες', tag: 'Η σιωπή μιλάει', text: 'Όλοι βλέπουν την τραγιάσκα σου, εκτός από σένα. Βρες το χρώμα της με τη λογική. Ο Παντελής εξηγεί βήμα-βήμα.', who: '4–16 ΠΑΙΚΤΕΣ', time: '10–15′', color: '#A8412C', on: '#F7F3EA', icon: 'tragiaska', min: 4, fresh: true }
  ];
  KF.SOON = ['Το Προξενιό', 'Το Φλιτζάνι', 'Το Πανηγύρι'];
  KF.tableOf = (S) => KF.TABLES.find((t) => t.k === (S && S.table)) || KF.TABLES[0];

  Object.assign(KF.ROUNDS, {
    zavolia: { name: 'Η Ζαβολιά', color: '#2E7A5A', on: '#F7F3EA', icon: 'zavolia' },
    tragiaskes: { name: 'Οι Τραγιάσκες', color: '#A8412C', on: '#F7F3EA', icon: 'tragiaska' }
  });
  const times = (n) => (n === 1 ? 'φορά' : 'φορές');
  Object.assign(KF.AW, {
    sherlock: { m: 'Ο Σέρλοκ του Καφενείου', f: 'Η Σέρλοκ του Καφενείου', i: 'tragiaska', why: (a) => `${a.n} ${a.n === 1 ? 'καθαρή σκέψη' : 'καθαρές σκέψεις'}, ούτε μία μαντεψιά` },
    gambler: { m: 'Ο Τζογαδόρος', f: 'Η Τζογαδόρα', i: 'tragiaska', why: (a) => `Το έριξε στην τύχη ${a.n} ${times(a.n)}` },
    sleeper: { m: 'Ο Υπναράς', f: 'Η Υπναρού', i: 'tragiaska', why: (a, p) => `Το είχε μπροστά ${KF.isF(p) ? 'της' : 'του'} ${a.n} ${times(a.n)} και δεν μίλησε` },
    zav: { m: 'Ο Αρχιζαβολιάρης', f: 'Η Αρχιζαβολιάρα', i: 'zavolia', why: (a) => `Έκλεβε ${a.n} ${a.n === 1 ? 'νύχτα' : 'νύχτες'} και δεν τον πήρε κανείς χαμπάρι` },
    cop: { m: 'Ο Χωροφύλακας της Χρονιάς', f: 'Η Χωροφύλακας της Χρονιάς', i: 'zavolia', why: (a) => `Ξεσκέπασε ${a.n === 1 ? 'έναν ζαβολιάρη' : a.n + ' ζαβολιάρηδες'}` },
    nose: { m: 'Η Μύτη του Καφενείου', f: 'Η Μύτη του Καφενείου', i: 'zavolia', why: (a) => `Ψήφισε ζαβολιάρη ${a.n} ${times(a.n)}` },
    ghost: { m: 'Το Φάντασμα', f: 'Το Φάντασμα', i: 'zavolia', why: (a) => `Από τον άλλο κόσμο, ${a.n} ${a.n === 1 ? 'σωστό στοίχημα' : 'σωστά στοιχήματα'}` }
  });

  // ---------- Η Ζαβολιά: οι ρόλοι ----------
  KF.ZROLES = {
    zav: { name: 'Ζαβολιάρης', e: '🃏', team: 'z', color: '#C8553D', text: 'Είσαι ο «κακός». Κάθε νύχτα διαλέγεις ποιον παίκτη θα βγάλεις εκτός. Τη μέρα κάνε τον αθώο, να μη σε ψηφίσουν.' },
    zavk: { name: 'Μουλωχτός Ζαβολιάρης', e: '🦊', team: 'z', color: '#C8553D', text: 'Είσαι «κακός», όπως ο Ζαβολιάρης. Το καλό σου: αν σε ελέγξει ο Χωροφύλακας, θα σε δει αθώο.' },
    tsiraki: { name: 'Τσιράκι', e: '🐀', team: 'z', color: '#B8336A', text: 'Είσαι με τους «κακούς». Ξέρεις ποιος είναι ο Ζαβολιάρης (αυτός δεν σε ξέρει). Βοήθησέ τον να μην τον ψηφίσουν.' },
    cop: { name: 'Χωροφύλακας', e: '👮', team: 'k', color: '#2F6FD0', text: 'Κάθε νύχτα ελέγχεις έναν παίκτη και μαθαίνεις αν είναι Ζαβολιάρης. Πες το στους άλλους, αλλά πρόσεχε: αν σε καταλάβουν οι κακοί, θα σε βγάλουν εκτός.' },
    yaya: { name: 'Γιαγιά', e: '👵', team: 'k', color: '#8C6FE0', text: 'Κάθε νύχτα προστατεύεις έναν παίκτη (μπορείς και τον εαυτό σου). Αν οι κακοί διαλέξουν αυτόν, σώζεται. Όχι τον ίδιο δύο νύχτες στη σειρά.' },
    drunk: { name: 'Μεθυσμένος', e: '🍷', team: 'k', color: '#D99A1E', text: 'Νόμιζες ότι ήσουν ο Χωροφύλακας. Ήσουν απλώς μεθυσμένος: ό,τι «έβλεπες» τη νύχτα ήταν τυχαίο.' },
    koumbaros: { name: 'Κουμπάρος', e: '🤝', team: 'k', color: '#1E8E8C', text: 'Την πρώτη φορά που θα ψηφίσουν να σε διώξουν, γλιτώνεις και μένεις στο παιχνίδι.' },
    plain: { name: 'Θαμώνας', e: '☕', team: 'k', color: '#5A7330', text: 'Είσαι αθώος. Δεν κάνεις κάτι ειδικό τη νύχτα. Τη μέρα, βρες ποιοι είναι οι Ζαβολιάρηδες και ψήφισέ τους.' }
  };
  KF.zrole = (k) => KF.ZROLES[k] || KF.ZROLES.plain;

  // ---------- Οι Τραγιάσκες ----------
  KF.CAPS = [
    { name: 'Κόκκινη', up: 'ΚΟΚΚΙΝΗ', l: 'Κ', c: '#D8353B', d: '#8E1F24', on: '#FFFFFF' },
    { name: 'Μαύρη', up: 'ΜΑΥΡΗ', l: 'Μ', c: '#2B2622', d: '#000000', on: '#FFFFFF' },
    { name: 'Καφέ', up: 'ΚΑΦΕ', l: 'Φ', c: '#A0673F', d: '#6B4122', on: '#FFFFFF' }
  ];
  // τραγιάσκα: c = 0/1/2 χρώμα, null = άγνωστη (γκρι με ερωτηματικό)
  KF.cap = (c, size, opts) => {
    const o = opts || {}; const cap = c === null || c === undefined ? null : KF.CAPS[c];
    const fill = cap ? cap.c : '#B9B2A6', dark = cap ? cap.d : '#7D766B';
    const mark = cap ? (o.letter === false ? '' : `<text x="56" y="56" text-anchor="middle" font-family="Commissioner, sans-serif" font-weight="900" font-size="34" fill="${cap.on}" stroke="none">${cap.l}</text>`)
      : `<text x="56" y="58" text-anchor="middle" font-family="Commissioner, sans-serif" font-weight="900" font-size="40" fill="#1E130C" stroke="none">?</text>`;
    return `<div style="width: ${size}px; height: ${Math.round(size * 0.7)}px; flex: none"><svg viewBox="0 0 120 84" width="100%" height="100%"><g stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M10 60 Q6 22 52 12 Q98 4 106 46 L104 60 Z" fill="${fill}"/>
      <path d="M52 12 Q58 34 56 60" fill="none" stroke="${dark}" stroke-width="3"/><path d="M24 26 Q34 42 30 60" fill="none" stroke="${dark}" stroke-width="3"/><path d="M82 14 Q86 36 84 60" fill="none" stroke="${dark}" stroke-width="3"/>
      <path d="M58 60 Q92 52 116 64 Q118 74 104 76 Q80 68 58 72 Z" fill="${dark}"/>
      <circle cx="54" cy="12" r="5" fill="${dark}"/>${mark}</g></svg></div>`;
  };

  // Τι λέει ο Παντελής μετά από κάθε σιωπή: τι έγινε, τι σημαίνει, τι κάνεις τώρα. Απλά λόγια.
  const NF = ['καμία', 'μία', 'δύο', 'τρεις', 'τέσσερις', 'πέντε'];
  const reds = (n) => (n === 1 ? 'μία κόκκινη' : `${NF[n] || n} κόκκινες`);
  KF.trSay = (d, names) => {
    const y = d.say || { type: 'start' };
    const rush = (y.rushed || []).map((id) => names[id]).filter(Boolean);
    const rushLine = rush.length ? ` Βιάστηκ${rush.length > 1 ? 'αν' : 'ε'}: ${rush.join(', ')}. Δεν γινόταν να το ξέρ${rush.length > 1 ? 'ουν' : 'ει'} ακόμα, γι' αυτό μη βγάλετε συμπέρασμα από ${rush.length > 1 ? 'αυτές τις τραγιάσκες' : 'αυτή την τραγιάσκα'}.` : '';
    if (y.type === 'start') return {
      what: '', means: '',
      now: 'Δεν βλέπεις ΚΑΜΙΑ κόκκινη στο κινητό σου; Τότε η κόκκινη είναι η δική σου: δήλωσέ το! Βλέπεις έστω μία; Πάτα «Δεν ξέρω ακόμα».'
    };
    if (y.type === 'none') return {
      what: 'Κανείς δεν μπορούσε να ξέρει το χρώμα του.' + rushLine,
      means: y.s === 1
        ? 'Όποιος δεν έβλεπε καμία κόκκινη θα καταλάβαινε ότι τη φοράει ο ίδιος. Δεν έγινε. Άρα ΟΛΟΙ βλέπουν κόκκινη: οι κόκκινες είναι τουλάχιστον δύο.'
        : `Αν οι κόκκινες ήταν ${NF[y.s]}, όσοι τις φοράνε θα το είχαν καταλάβει τώρα. Δεν έγινε. Άρα είναι τουλάχιστον ${NF[y.n] || y.n}.`,
      now: `Βλέπεις ακριβώς ${reds(y.s)} στο κινητό σου; Τότε φοράς κι εσύ ΚΟΚΚΙΝΗ: δήλωσέ το! Βλέπεις περισσότερες; Πάτα «Δεν ξέρω ακόμα».`
    };
    return {
      what: (y.n === 1 ? 'Όποιος δεν βλέπει καμία κόκκινη μπορούσε τώρα να καταλάβει ότι τη φοράει ο ίδιος.' : `Όσοι βλέπουν ακριβώς ${reds(y.n - 1)} μπορούσαν τώρα να καταλάβουν ότι φοράνε κι αυτοί κόκκινη.`) + (y.missed ? (y.missed === 1 ? ' Ένας όμως δεν το δήλωσε, κρίμα!' : ` ${y.missed} όμως δεν το δήλωσαν, κρίμα!`) : '') + rushLine,
      means: y.n === 1 ? 'Η κόκκινη τραγιάσκα είναι ακριβώς μία.' : `Οι κόκκινες τραγιάσκες είναι ακριβώς ${NF[y.n] || y.n}.`,
      now: `Δεν έχεις δηλώσει ακόμα; Μέτρα: αν βλέπεις ${reds(y.n)} στο κινητό σου, η δική σου είναι ΜΑΥΡΗ. Δήλωσέ το! (Αν βλέπεις ${y.n === 1 ? 'καμία' : reds(y.n - 1)}, είσαι ΚΟΚΚΙΝΗ.)`
    };
  };
  KF.redsWord = reds;

  // ---------- εικονίδια ----------
  const svg = (inner) => `<svg viewBox="0 0 120 120" width="100%" height="100%"><g stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const ICONS = {
    // Η Ζαβολιά: δύο τραπουλόχαρτα, ένας άσος στο μανίκι
    zavolia: svg(`<rect x="22" y="22" width="52" height="76" rx="8" fill="#F7F3EA" transform="rotate(-12 48 60)"/><rect x="48" y="20" width="52" height="76" rx="8" fill="#F7F3EA" transform="rotate(10 74 58)"/>
      <path d="M76 44 q-12 12 0 22 q12 -10 0 -22z M76 60 v10" fill="#C8553D" transform="rotate(10 74 58)"/><text x="40" y="52" font-family="Commissioner, sans-serif" font-weight="900" font-size="24" fill="#1E130C" stroke="none" transform="rotate(-12 48 60)">Α</text>
      <path d="M38 62 q8 -8 16 0 q-8 6 -16 0z" fill="#1E130C" transform="rotate(-12 48 60)"/>`),
    tragiaska: `<svg viewBox="0 0 120 120" width="100%" height="100%"><g stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 18)">
      <path d="M10 60 Q6 22 52 12 Q98 4 106 46 L104 60 Z" fill="#A8412C"/><path d="M52 12 Q58 34 56 60" fill="none" stroke="#6E2A1C" stroke-width="3"/><path d="M24 26 Q34 42 30 60" fill="none" stroke="#6E2A1C" stroke-width="3"/><path d="M82 14 Q86 36 84 60" fill="none" stroke="#6E2A1C" stroke-width="3"/>
      <path d="M58 60 Q92 52 116 64 Q118 74 104 76 Q80 68 58 72 Z" fill="#6E2A1C"/><circle cx="54" cy="12" r="5" fill="#6E2A1C"/>
      <text x="56" y="56" text-anchor="middle" font-family="Commissioner, sans-serif" font-weight="900" font-size="38" fill="#F7F3EA" stroke="none">?</text></g></svg>`
  };
  const base = C.Icon;
  C.Icon = function (props) {
    const p = props || {};
    if (!ICONS[p.kind]) return base(props);
    const s = p.size || 64;
    return `<div style="width: ${s}px; height: ${s}px; flex: none; transform: rotate(${Number(p.rot) || 0}deg)">${ICONS[p.kind]}</div>`;
  };
  C.Icon.K = base.K;
})(window);
