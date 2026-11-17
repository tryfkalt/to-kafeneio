// Κοινά για TV και κινητά: τα γιορτινά και νέα τραπέζια (Πάρ' τα Όλα …).
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C;
  const K = '#1E130C', W = '#F7F3EA';

  KF.TABLES.forEach((t) => { delete t.fresh; });
  KF.TABLES.push(
    { k: 'partaola', name: 'Πάρ’ τα Όλα', tag: 'Η σβούρα της Πρωτοχρονιάς', text: 'Γυρίζεις τη σβούρα, βλέπεις μόνο εσύ τι έπεσε και λες ό,τι θες. Οι άλλοι φωνάζουν «Ψέματα!».', who: '3–16 ΠΑΙΚΤΕΣ', time: '10–15′', color: '#B8322A', on: W, icon: 'partaola', min: 3, fresh: true }
    ,{ k: 'psema', name: 'Το Ψέμα', tag: 'Η τράπουλα της μπλόφας', text: 'Ρίχνεις χαρτιά κλειστά και λες τι είναι. Αν δεν σε πιστέψουν, φωνάζουν «Ψέμα!».', who: '3–16 ΠΑΙΚΤΕΣ', time: '10–15′', color: '#1E5C3A', on: W, icon: 'psema', min: 3, fresh: true }
    ,{ k: 'kompoloi', name: 'Το Κομπολόι', tag: 'Καυτή πατάτα με χάντρες', text: 'Γράψε μια λέξη στην κατηγορία και πέτα το κομπολόι σε άλλον. Κάπου θα σκάσει…', who: '3–16 ΠΑΙΚΤΕΣ', time: '5–10′', color: '#C26A1E', on: W, icon: 'kompoloi', min: 3, fresh: true }
  );
  Object.assign(KF.ROUNDS, {
    partaola: { name: 'Πάρ’ τα Όλα', color: '#B8322A', on: W, icon: 'partaola' },
    psema: { name: 'Το Ψέμα', color: '#1E5C3A', on: W, icon: 'psema' },
    kompoloi: { name: 'Το Κομπολόι', color: '#C26A1E', on: W, icon: 'kompoloi' },
    poios: { name: 'Ποιος θα…;', color: '#3D63C9', on: W, icon: 'poios' }
  });
  Object.assign(KF.AW, {
    mplofas: { m: 'Ο Μπλοφατζής', f: 'Η Μπλοφατζού', i: 'partaola', why: (a) => `Είπε ψέματα ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} και δεν τον/την έπιασε κανείς` },
    ntetektiv: { m: 'Ο Ντετέκτιβ', f: 'Η Ντετέκτιβ', i: 'partaola', why: (a) => `Έπιασε ${a.n} ${a.n === 1 ? 'ψέμα' : 'ψέματα'}` },
    tyxeros: { m: 'Ο Τυχερός', f: 'Η Τυχερή', i: 'partaola', why: (a) => `Πήρε το ταψί ολόκληρο ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'}` },
    servitoros: { m: 'Ο Σερβιτόρος', f: 'Η Σερβιτόρα', i: 'order', why: (a) => `Έβγαλε ${a.n} ${a.n === 1 ? 'παραγγελία' : 'παραγγελίες'} του Παντελή` },
    ordspy: { m: 'Το Μάτι', f: 'Το Μάτι', i: 'order', why: (a) => `Κατάλαβε ${a.n} ${a.n === 1 ? 'κρυφή παραγγελία' : 'κρυφές παραγγελίες'}` },
    kokamikazi: { m: 'Ο Καμικάζι', f: 'Η Καμικάζι', i: 'kompoloi', why: (a) => `Του/της έσκασε ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'}` },
    kotaxys: { m: 'Ο Ζογκλέρ', f: 'Η Ζογκλέρ', i: 'kompoloi', why: (a) => `Πέταξε το κομπολόι ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'}` },
    ysfirst: { m: 'Ο Πρώτος', f: 'Η Πρώτη', i: 'psema', why: () => 'Ξεφορτώθηκε πρώτος/η όλα τα χαρτιά' },
    ysdetective: { m: 'Το Λαγωνικό', f: 'Το Λαγωνικό', i: 'psema', why: (a) => `Έπιασε ${a.n} ${a.n === 1 ? 'ψέμα' : 'ψέματα'}` },
    yspsefths: { m: 'Ο Αθεόφοβος', f: 'Η Αθεόφοβη', i: 'psema', why: (a) => `${a.n} ${a.n === 1 ? 'ψέμα πέρασε' : 'ψέματα πέρασαν'} στο ντούκου` },
    ystimios: { m: 'Ο Αδικημένος', f: 'Η Αδικημένη', i: 'psema', why: (a) => `Τον/την είπαν ψεύτη ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} κι έλεγε αλήθεια` },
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

  // ---------- Το Κομπολόι ----------
  KF.kompoloi = (size, hot) => { let b = ''; const n = 14;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; const x = 60 + Math.cos(a) * 34; const y = 50 + Math.sin(a) * 30; b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="${hot ? '#E2552E' : '#C26A1E'}" stroke="${K}" stroke-width="3"/>`; }
    return `<svg viewBox="0 0 120 130" width="${size}" height="${Math.round(size * 130 / 120)}" style="display: block; overflow: visible"><path d="M60 80 L60 96" stroke="${K}" stroke-width="4"/><circle cx="60" cy="86" r="8" fill="#F5C04A" stroke="${K}" stroke-width="3"/>${b}<path d="M52 98 L48 124 M56 98 L55 126 M60 98 L60 127 M64 98 L65 126 M68 98 L72 124" stroke="#B8322A" stroke-width="4" stroke-linecap="round"/><rect x="50" y="94" width="20" height="8" rx="3" fill="#B8322A" stroke="${K}" stroke-width="3"/></svg>`; };

  // ---------- Το Ψέμα: τα χαρτιά ----------
  KF.YR = [null, ['Α', 'Άσσος', 'Άσσοι', 'Άσσους'], ['2', 'Δυάρι', 'Δυάρια', 'Δυάρια'], ['3', 'Τριάρι', 'Τριάρια', 'Τριάρια'], ['4', 'Τεσσάρι', 'Τεσσάρια', 'Τεσσάρια'], ['5', 'Πεντάρι', 'Πεντάρια', 'Πεντάρια'],
    ['6', 'Εξάρι', 'Εξάρια', 'Εξάρια'], ['7', 'Εφτάρι', 'Εφτάρια', 'Εφτάρια'], ['8', 'Οχτάρι', 'Οχτάρια', 'Οχτάρια'], ['9', 'Εννιάρι', 'Εννιάρια', 'Εννιάρια'], ['10', 'Δεκάρι', 'Δεκάρια', 'Δεκάρια'],
    ['Β', 'Βαλές', 'Βαλέδες', 'Βαλέδες'], ['Ν', 'Ντάμα', 'Ντάμες', 'Ντάμες'], ['Ρ', 'Ρήγας', 'Ρηγάδες', 'Ρηγάδες']];
  KF.YS = ['♠', '♥', '♦', '♣'];
  // «3 Ρηγάδες», «1 Άσσος»
  KF.yclaim = (n, r) => `${n} ${n === 1 ? KF.YR[r][1] : KF.YR[r][2]}`;
  // ένα χαρτί: ανοιχτό (c) ή κλειστό (c = null)
  KF.ycard = (c, w, extra) => {
    const h = Math.round(w * 1.4); const red = c && (c.s === 1 || c.s === 2);
    if (!c) return `<div style="flex: none; width: ${w}px; height: ${h}px; border-radius: ${Math.round(w * 0.12)}px; border: ${Math.max(2, Math.round(w / 30))}px solid ${K}; background: repeating-linear-gradient(45deg, #B8322A 0 ${Math.round(w / 10)}px, #9A2A23 ${Math.round(w / 10)}px ${Math.round(w / 5)}px); box-shadow: inset 0 0 0 ${Math.round(w / 14)}px #F7F3EA; ${extra || ''}"></div>`;
    const R = KF.YR[c.r][0]; const col = red ? '#C8302A' : K;
    return `<div style="flex: none; position: relative; width: ${w}px; height: ${h}px; border-radius: ${Math.round(w * 0.12)}px; border: ${Math.max(2, Math.round(w / 30))}px solid ${K}; background: #FFFDF7; color: ${col}; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; ${extra || ''}">
      <span style="position: absolute; left: ${Math.round(w * 0.08)}px; top: ${Math.round(w * 0.04)}px; font-size: ${Math.round(w * 0.32)}px; line-height: 1">${R}</span>
      <span style="position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-42%); text-align: center; font-size: ${Math.round(w * 0.55)}px; line-height: 1">${KF.YS[c.s]}</span>
      <span style="position: absolute; right: ${Math.round(w * 0.08)}px; bottom: ${Math.round(w * 0.04)}px; font-size: ${Math.round(w * 0.32)}px; line-height: 1; transform: rotate(180deg)">${R}</span></div>`;
  };

  // εικονίδιο για το παλιό σετ (λόμπι, οδηγίες): η σβούρα σε κύκλο
  const base = C.Icon;
  C.Icon = function (props) {
    const p = props || {};
    if (p.kind === 'poios') { const s2 = p.size || 64; return `<div style="width: ${s2}px; height: ${s2}px; flex: none"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="#D7E2FA" stroke="${K}" stroke-width="5"/><circle cx="38" cy="58" r="11" fill="#F7F3EA" stroke="${K}" stroke-width="4"/><path d="M22 88 q16 -20 32 0" fill="#F7F3EA" stroke="${K}" stroke-width="4"/><circle cx="82" cy="58" r="11" fill="#F7F3EA" stroke="${K}" stroke-width="4"/><path d="M66 88 q16 -20 32 0" fill="#F7F3EA" stroke="${K}" stroke-width="4"/><circle cx="60" cy="44" r="14" fill="#F5C04A" stroke="${K}" stroke-width="4"/><path d="M40 84 q20 -26 40 0" fill="#F5C04A" stroke="${K}" stroke-width="4"/><text x="60" y="30" text-anchor="middle" font-size="26" font-weight="900" fill="${K}">?</text></svg></div>`; }
    if (p.kind === 'order') { const s2 = p.size || 64; return `<div style="width: ${s2}px; height: ${s2}px; flex: none"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="#FFF1C9" stroke="${K}" stroke-width="5"/><rect x="36" y="28" width="48" height="64" rx="5" fill="#FFFFFF" stroke="${K}" stroke-width="4"/><path d="M44 46 H76 M44 58 H76 M44 70 H64" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M78 24 L92 38 L66 74 L56 78 L58 66 Z" fill="#F5C04A" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></svg></div>`; }
    if (p.kind === 'kompoloi') { const s2 = p.size || 64; return `<div style="width: ${s2}px; height: ${s2}px; flex: none; position: relative; border-radius: 50%; background: #FBE3C8; border: ${Math.max(2, Math.round(s2 / 24))}px solid ${K}; display: flex; align-items: center; justify-content: center; box-sizing: border-box">${KF.kompoloi(Math.round(s2 * 0.6))}</div>`; }
    if (p.kind === 'psema') { const s2 = p.size || 64; return `<div style="width: ${s2}px; height: ${s2}px; flex: none; transform: rotate(${Number(p.rot) || 0}deg)"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="#DDF0E3" stroke="${K}" stroke-width="5"/><rect x="30" y="28" width="38" height="54" rx="6" fill="#B8322A" stroke="${K}" stroke-width="4" transform="rotate(-14 49 55)"/><rect x="50" y="32" width="38" height="54" rx="6" fill="#FFFDF7" stroke="${K}" stroke-width="4" transform="rotate(10 69 59)"/><text x="72" y="70" text-anchor="middle" font-size="26" font-weight="900" fill="#C8302A" transform="rotate(10 69 59)">?</text></svg></div>`; }
    if (p.kind !== 'partaola') return base(props);
    const s = p.size || 64;
    return `<div style="width: ${s}px; height: ${s}px; flex: none; transform: rotate(${Number(p.rot) || 0}deg)"><svg viewBox="0 0 120 120" width="100%" height="100%"><circle cx="60" cy="60" r="52" fill="#FFE3DC" stroke="${K}" stroke-width="5"/><g transform="translate(60 62) scale(.38)">${KF.svoura(200).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg></div>`;
  };
  C.Icon.K = base.K;
})(window);
