// Κοινά για TV και κινητά: τα γιορτινά και νέα τραπέζια (Πάρ' τα Όλα …).
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C;
  const K = '#1E130C', W = '#F7F3EA';

  KF.TABLES.forEach((t) => { delete t.fresh; });
  KF.TABLES.push(
    { k: 'partaola', name: 'Πάρ’ τα Όλα', tag: 'Η σβούρα της Πρωτοχρονιάς', text: 'Γυρίζεις τη σβούρα, βλέπεις μόνο εσύ τι έπεσε και λες ό,τι θες. Οι άλλοι φωνάζουν «Ψέματα!».', who: '3–16 ΠΑΙΚΤΕΣ', time: '10–15′', color: '#B8322A', on: W, icon: 'partaola', min: 3, fresh: true }
  );
  Object.assign(KF.ROUNDS, {
    partaola: { name: 'Πάρ’ τα Όλα', color: '#B8322A', on: W, icon: 'partaola' }
  });
  Object.assign(KF.AW, {
    mplofas: { m: 'Ο Μπλοφατζής', f: 'Η Μπλοφατζού', i: 'partaola', why: (a) => `Είπε ψέματα ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} και δεν τον/την έπιασε κανείς` },
    ntetektiv: { m: 'Ο Ντετέκτιβ', f: 'Η Ντετέκτιβ', i: 'partaola', why: (a) => `Έπιασε ${a.n} ${a.n === 1 ? 'ψέμα' : 'ψέματα'}` },
    tyxeros: { m: 'Ο Τυχερός', f: 'Η Τυχερή', i: 'partaola', why: (a) => `Πήρε το ταψί ολόκληρο ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'}` },
    timios: { m: 'Ο Τίμιος', f: 'Η Τίμια', i: 'partaola', why: (a) => `Τον/την αμφισβήτησαν ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} κι έλεγε αλήθεια` }
  });

  // Οι πλευρές της σβούρας: [σύντομο, ολόκληρο (αυτό που «λέει» ο παίκτης), χρώμα, emoji]
  KF.PTF = {
    put1: ['ΒΑΛΕ 1', 'Βάλε έναν', '#2F6FD0', '⬇️'],
    put2: ['ΒΑΛΕ 2', 'Βάλε δύο', '#1B4F9C', '⏬'],
    take1: ['ΠΑΡΕ 1', 'Πάρε έναν', '#2E9C78', '⬆️'],
    half: ['ΤΑ ΜΙΣΑ', 'Πάρε τα μισά', '#D99A1E', '🌗'],
    all: ['ΠΑΡ’ ΤΑ ΟΛΑ', 'Πάρ’ τα όλα!', '#B8322A', '💰'],
    everyone: ['ΒΑΛΤΕ ΟΛΟΙ', 'Βάλτε όλοι από έναν', '#8C6FE0', '🙌'],
    panteli: ['ΤΑ ΤΡΩΕΙ Ο ΠΑΝΤΕΛΗΣ', 'Ο Παντελής τρώει δύο', '#6B4A2E', '😋'],
    none: ['ΤΙΠΟΤΑ', 'Τίποτα', '#7A7F8C', '🤷']
  };
  KF.PTORDER = ['all', 'put1', 'take1', 'everyone', 'half', 'put2', 'panteli', 'none'];
  // τι σημαίνει κάθε πλευρά για αυτόν που γύρισε
  KF.PTDO = {
    put1: 'βάζει έναν κουραμπιέ στο ταψί', put2: 'βάζει δύο κουραμπιέδες στο ταψί', take1: 'παίρνει έναν από το ταψί',
    half: 'παίρνει τα μισά από το ταψί', all: 'παίρνει ΟΛΟ το ταψί', everyone: 'όλοι βάζουν από έναν στο ταψί',
    panteli: 'ο Παντελής τρώει δύο από το ταψί', none: 'δεν γίνεται τίποτα'
  };

  // Ο κουραμπιές: μικρό σχέδιο, άσπρο με ζάχαρη
  KF.kour = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true" style="flex: none"><path d="M6 24 Q6 10 20 9 Q34 10 34 24 Q30 31 20 31 Q10 31 6 24 Z" fill="#FFFDF7" stroke="${K}" stroke-width="2.6"/><path d="M9 22 Q20 17 31 22" fill="none" stroke="#E9DCC3" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="15" r="1.3" fill="#E5D7BC"/><circle cx="22" cy="13" r="1.3" fill="#E5D7BC"/><circle cx="27" cy="17" r="1.3" fill="#E5D7BC"/><circle cx="17" cy="20" r="1.1" fill="#E5D7BC"/></svg>`;

  // Η σβούρα από πάνω: οκτάγωνο με τις οκτώ πλευρές
  KF.svoura = (size, opt) => {
    const o = opt || {}; const R = 100; const n = KF.PTORDER.length; const pts = [];
    for (let i = 0; i < n; i++) { const a = (-90 - 180 / n + i * 360 / n) * Math.PI / 180; pts.push([Math.cos(a) * R, Math.sin(a) * R]); }
    const segs = KF.PTORDER.map((k, i) => {
      const f = KF.PTF[k]; const a = pts[i], b = pts[(i + 1) % n]; const mid = -90 + i * 360 / n; // κέντρο της πλευράς
      const label = f[0].length > 10 ? f[0].replace(' Ο ', '\nΟ ').split('\n') : [f[0]];
      return `<path d="M0 0 L${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} Z" fill="${f[2]}" stroke="${K}" stroke-width="3"/>
        <g transform="rotate(${mid + 90}) translate(0 -66)"><text text-anchor="middle" font-family="Fira Sans Extra Condensed, sans-serif" font-weight="900" fill="${W}" font-size="${label.length > 1 ? 9.5 : f[0].length > 7 ? 10.5 : 13}" letter-spacing=".5">${label.map((l, j) => `<tspan x="0" dy="${j ? 11 : 0}">${l}</tspan>`).join('')}</text></g>`;
    }).join('');
    return `<svg width="${size}" height="${size}" viewBox="-112 -112 224 224" aria-hidden="true">
      <polygon points="${pts.map((p) => p.map((x) => (x * 1.06).toFixed(1)).join(',')).join(' ')}" fill="${K}" transform="translate(4 7)" opacity=".35"/>
      ${segs}
      <circle r="24" fill="#8A5A34" stroke="${K}" stroke-width="3"/><circle r="12" fill="#B57A48" stroke="${K}" stroke-width="2.5"/><circle r="4" cx="-3" cy="-3" fill="#E2B07A"/>
    </svg>`;
  };
  // η γωνία που φέρνει μια πλευρά κάτω από τον δείκτη (πάνω)
  KF.svouraAngle = (k) => -KF.PTORDER.indexOf(k) * 360 / KF.PTORDER.length;

  // εικονίδιο για το παλιό σετ (λόμπι, οδηγίες): η σβούρα σε κύκλο
  const base = C.Icon;
  C.Icon = function (props) {
    const p = props || {};
    if (p.kind !== 'partaola') return base(props);
    const s = p.size || 64;
    return `<div style="width: ${s}px; height: ${s}px; flex: none; transform: rotate(${Number(p.rot) || 0}deg)"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="#FFE3DC" stroke="${K}" stroke-width="5"/><g transform="translate(60 62) scale(.38)">${KF.svoura(200).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg></div>`;
  };
  C.Icon.K = base.K;
})(window);
