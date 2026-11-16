// Νέα εμφάνιση (v1.4): «μέρα» για το Καφενείο (Κανονικό) και «νύχτα» για το Σκυλάδικο (Καυτό).
// Αλλάζει το ίδιο το «γράψιμο» όλων των οθονών χωρίς να πειράζει την καθεμία χωριστά:
//  - φόντο: τσιμεντοπλακάκι + τέντα τη μέρα, τούβλο + λαμπιόνια τη νύχτα (όχι ακτίνες)
//  - όχι μαύρα περιγράμματα και σκληρές σκιές: μαλακές σκιές, χρώμα αντί για γραμμή
//  - πιο ζωηρή παλέτα, ο Παντελής μπάρμαν τη νύχτα
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C;
  if (!KF || !C) return;
  const NAVY = '#1B2A4A';
  KF.CLUB = 'Το Σκυλάδικο';
  KF.CAFE = 'Το Καφενείο';
  KF.TH = {
    navy: NAVY, tom: '#E8452C', mus: '#F5B700', aeg: '#1F5FC9', tur: '#0E8C84', pink: '#E0478C', vio: '#6E44CC', cream: '#FFF3DC', paper: '#FFF8EA', mute: '#6B5B47',
    nbg: '#150D20', npink: '#FF4FB0', ncyan: '#3FD8F0', namb: '#FFB347', nvio: '#B98CFF', ncor: '#FF6A5C', nlime: '#7CF29A', ntxt: '#EDE6F2', nmute: '#A89DBE', ncard: '#1E1430'
  };
  const T = KF.TH;
  const NEON = [T.npink, T.ncyan, T.namb, T.nvio, T.ncor, T.nlime];
  KF.glow = (c, s) => { s = s || 1; return `0 0 ${Math.round(6 * s)}px ${c}, 0 0 ${Math.round(18 * s)}px ${c}, 0 0 ${Math.round(42 * s)}px ${c}`; };

  // ---------- ποιο θέμα ----------
  let night = false;
  KF.theme = (S) => {
    document.body.classList.toggle('kf-calm', !!(S && S.calm));
    const x = !!(S && S.xmas); const zv = !!(S && x && S.table === 'zavolia' && S.phase !== 'title' && S.phase !== 'tables');
    if (x !== KF._xmas || zv !== KF._zv) { KF._xmas = x; KF._zv = zv; last = null; document.body.classList.toggle('kf-xmas', x); }
    const n = !!S && S.mode === 'hot';
    if (n !== night || !document.body.dataset.theme) { night = n; document.body.dataset.theme = n ? 'night' : 'day'; last = null; }
  };
  KF.isNight = () => night;

  // ---------- μετασχηματισμός του HTML κάθε οθόνης ----------
  const soft = (n) => `0 ${Math.round(n * 1.2)}px ${Math.round(n * 2.4 + 6)}px rgba(5,40,38,.30)`;
  const DAY = [
    [/border(-top|-bottom|-left|-right)?: ?(\d+(?:\.\d+)?)px (dashed|dotted) #1E130C/g, (m, s, w, st) => `border${s || ''}: ${w}px ${st} rgba(27,42,74,.38)`],
    [/border(-top|-bottom|-left|-right)?: ?(\d+(?:\.\d+)?)px solid #1E130C/g, (m, s, w) => `border${s || ''}: ${w}px solid transparent`],
    [/(-?\d+)px (\d+)px 0 #1E130C/g, (m, x, y) => soft(Math.max(Math.abs(+x), +y))],
    [/0 (\d+)px 0 #1E130C/g, (m, n) => soft(+n)],
    [/text-shadow: ?0 (\d+)px 0 #1E130C/g, (m, n) => `text-shadow: 0 ${n}px ${+n * 2 + 2}px rgba(5,40,38,.45)`],
    [/-webkit-text-stroke: ?\d+px #1E130C;?/g, ''],
    [/#1E130C/g, NAVY],
    [/#E3A92B/g, T.mus], [/#C8553D/g, T.tom], [/#1B4F9C/g, T.aeg], [/#F8CC52/g, '#FFD24D'],
    [/repeating-conic-gradient\([^;"]*\)/g, 'none']
  ];
  const NIGHT = [
    [/border(-top|-bottom|-left|-right)?: ?(\d+(?:\.\d+)?)px (solid|dashed|dotted) #1E130C/g, (m, s, w, st) => `border${s || ''}: ${Math.min(+w, 3)}px ${st} rgba(185,140,255,.35)`],
    [/(-?\d+)px (\d+)px 0 #1E130C/g, () => '0 10px 26px rgba(0,0,0,.55)'],
    [/0 (\d+)px 0 #1E130C/g, () => '0 10px 26px rgba(0,0,0,.55)'],
    [/text-shadow: ?0 (\d+)px 0 #1E130C/g, 'text-shadow: 0 2px 8px rgba(0,0,0,.7)'],
    [/-webkit-text-stroke: ?\d+px #1E130C;?/g, ''],
    [/#1E130C/g, NAVY],
    [/repeating-conic-gradient\([^;"]*\)/g, 'none'],
    [/του Καφενείου/g, 'του Σκυλάδικου'],
    [/ΕΔΡΑ: ΤΟ ΚΑΦΕΝΕΙΟ/g, 'ΕΔΡΑ: ΤΟ ΣΚΥΛΑΔΙΚΟ'],
    [/του καφενείου/g, 'του σκυλάδικου'],
    [/([Ττ]ο) καφενείο/g, '$1 σκυλάδικο'],
    [/([Ττ]ο) Καφενείο/g, '$1 Σκυλάδικο']
  ];
  let last = null, lastOut = '';
  KF.skin = (html) => {
    if (typeof html !== 'string' || !html) return html;
    if (html.startsWith('<div class="h01"')) return html;
    const key = (night ? 'n' : 'd') + (KF._zv ? 'k' : '') + html;
    if (key === last) return lastOut;
    const L = night ? NIGHT : DAY;
    const fix = (t) => { for (const [re, rep] of L) t = t.replace(re, rep); if (KF._zv) for (const [re, rep] of KALI) t = t.replace(re, rep); return t; };
    // ό,τι είναι ανάμεσα σε <!--noskin--> και <!--/noskin--> μένει όπως είναι
    const out = html.split(/(<!--noskin-->[\s\S]*?<!--\/noskin-->)/).map((part) => (part.startsWith('<!--noskin-->') ? part : fix(part))).join('');
    last = key; lastOut = out;
    return out;
  };
  const morph = KF.morph;
  KF.morph = (el, html) => morph(el, KF.skin(html));

  // ---------- φόντο ----------
  KF.awning = (w, stripe, h, drop, cols) => {
    stripe = stripe || 96; h = h || 70; drop = drop || 20; cols = cols || [T.tom, T.cream];
    let rects = '';
    for (let x = 0; x < w + stripe; x += stripe) rects += `<rect x="${x}" y="0" width="${stripe}" height="${h + drop}" fill="${cols[(x / stripe) % 2]}"/>`;
    let d = `M0 0 H${w} V${h}`;
    for (let x = w; x > 0; x -= stripe) d += ` A${stripe / 2} ${drop} 0 0 1 ${x - stripe} ${h}`;
    const id = 'aw' + w + '-' + stripe;
    return `<svg width="${w}" height="${h + drop}" viewBox="0 0 ${w} ${h + drop}" aria-hidden="true" style="position: absolute; left: 0; top: 0; filter: drop-shadow(0 8px 8px rgba(0,0,0,.22))"><defs><clipPath id="${id}"><path d="${d} Z"/></clipPath></defs><g clip-path="url(#${id})">${rects}<rect x="0" y="0" width="${w}" height="8" fill="rgba(0,0,0,.16)"/></g></svg>`;
  };
  KF.lights = (w, n, top, amp) => {
    let s = `<svg width="${w}" height="${top + amp + 46}" style="position: absolute; left: 0; top: 0" aria-hidden="true"><path d="M0 ${top - 4} Q ${w / 8} ${top + amp * 1.7} ${w / 4} ${top - 4} T ${w / 2} ${top - 4} T ${w * 3 / 4} ${top - 4} T ${w} ${top - 4}" stroke="#3A3046" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * w / n; const y = top + Math.abs(Math.sin(x / (w / 4) * Math.PI)) * amp; const c = NEON[i % NEON.length];
      s += `<g class="${i % 3 === 0 ? 'th-tw' : ''}" style="animation-delay: ${((i % 5) * 0.35).toFixed(2)}s; filter: drop-shadow(0 0 8px ${c}) drop-shadow(0 0 18px ${c})"><rect x="${(x - 5).toFixed(0)}" y="${(y - 6).toFixed(0)}" width="10" height="8" fill="#4A4058"/><ellipse cx="${x.toFixed(0)}" cy="${(y + 9).toFixed(0)}" rx="9" ry="12" fill="${c}"/></g>`;
    }
    return s + '</svg>';
  };
  C.Backdrop = function (props) {
    const hot = (props || {}).mode === 'hot';
    if (!hot) return `<div class="th-day" style="width: 1920px; height: 1080px; position: relative; overflow: hidden">
      <div style="position: absolute; inset: 0; background: radial-gradient(ellipse 1150px 700px at 50% 55%, rgba(9,60,56,0) 0%, rgba(9,60,56,.5) 100%)"></div>
      ${KF.awning(1920, 96, 44, 16)}${KF._xmas ? KF.garland(1920, 58) + KF.snow() : ''}</div>`;
    return `<div class="th-night" style="width: 1920px; height: 1080px; position: relative; overflow: hidden">
      <div style="position: absolute; inset: 0; background: radial-gradient(ellipse 900px 520px at 25% 35%, rgba(255,79,176,.13), transparent 70%), radial-gradient(ellipse 900px 520px at 80% 75%, rgba(63,216,240,.10), transparent 70%)"></div>
      <div class="kf-smoke" style="position: absolute; left: 100px; top: 380px; width: 1000px; height: 360px; background: radial-gradient(closest-side, rgba(225,205,255,.10), rgba(225,205,255,0))"></div>
      <div class="kf-smoke" style="position: absolute; left: 900px; top: 220px; width: 1100px; height: 380px; background: radial-gradient(closest-side, rgba(255,190,225,.08), rgba(255,190,225,0)); animation-delay: -5s"></div>
      ${KF.lights(1920, 26, 14, 34)}${KF._xmas ? KF.garland(1920, 30, true) + KF.snow(true) : ''}
      <div style="position: absolute; inset: 0; box-shadow: inset 0 0 260px rgba(0,0,0,.7); pointer-events: none"></div></div>`;
  };
  C.Backdrop.K = function () {};

  // ---------- Γιορτινά: χιόνι, γιρλάντα, σκούφος ----------
  // Ο σκούφος του Αϊ-Βασίλη πάνω στο κεφάλι του Παντελή (συντεταγμένες του σχεδίου του, 400×640)
  const HAT = `<g stroke="#1E130C" stroke-width="6" stroke-linejoin="round"><path d="M110 120 Q122 34 214 22 Q302 14 334 96 Q312 76 292 112 Q202 86 110 120 Z" fill="#D8353B"/><path d="M150 70 Q190 44 240 40" fill="none" stroke="#F06A5E" stroke-width="7" stroke-linecap="round"/><path d="M98 120 Q200 76 304 120 Q310 142 300 150 Q200 110 102 150 Q92 142 98 120 Z" fill="#FFFFFF"/><circle cx="338" cy="104" r="24" fill="#FFFFFF"/></g>`;
  // Γιρλάντα με μπάλες κρεμασμένη στο πάνω μέρος
  KF.garland = (w, y, neon) => {
    const n = Math.round(w / 120); const seg = w / n; let d = `M0 ${y}`; const balls = []; const C = neon ? ['#FF4FB0', '#3FD8F0', '#FFB347', '#7CF29A'] : ['#D8353B', '#F5B700', '#1F5FC9', '#FFFFFF'];
    for (let i = 0; i < n; i++) { const x0 = i * seg, x1 = x0 + seg; d += ` Q${(x0 + seg / 2).toFixed(0)} ${y + 34} ${x1.toFixed(0)} ${y}`; balls.push(`<g transform="translate(${(x0 + seg / 2).toFixed(0)} ${y + 18})"><line x1="0" y1="0" x2="0" y2="14" stroke="${neon ? '#B98CFF' : '#1E130C'}" stroke-width="2"/><circle cy="26" r="13" fill="${C[i % 4]}" stroke="${neon ? 'none' : '#1E130C'}" stroke-width="3" ${neon ? `style="filter: drop-shadow(0 0 6px ${C[i % 4]})"` : ''}/><rect x="-5" y="10" width="10" height="6" rx="2" fill="#E3A92B"/></g>`); }
    return `<svg width="${w}" height="${y + 70}" viewBox="0 0 ${w} ${y + 70}" style="position: absolute; left: 0; top: 0; pointer-events: none" aria-hidden="true">
      <path d="${d}" fill="none" stroke="${neon ? '#1E5C3A' : '#1F6B3A'}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${neon ? '#2E8B57' : '#2E8B57'}" stroke-width="8" stroke-dasharray="3 9" stroke-linecap="round"/>${balls.join('')}</svg>`;
  };
  // Χιόνι που πέφτει (CSS)· στη «Λιγότερη κίνηση» σταματάει
  KF.snow = (neon) => { let h = ''; for (let i = 0; i < 46; i++) { const x = (i * 41.7) % 1920, s = 6 + (i * 7) % 12, dur = 9 + (i * 13) % 11, dl = -((i * 3.7) % 18); h += `<span class="th-snow" style="left: ${x.toFixed(0)}px; width: ${s}px; height: ${s}px; animation-duration: ${dur}s; animation-delay: ${dl.toFixed(1)}s; opacity: ${neon ? 0.55 : 0.85}"></span>`; } return `<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; overflow: hidden">${h}</div>`; };
  // Ζαβολιά τα Χριστούγεννα: οι ζαβολιάρηδες γίνονται καλικάντζαροι
  const KALI = [
    [/Μουλωχτός Ζαβολιάρης/g, 'Μουλωχτός Καλικάντζαρος'], [/Ζαβολιάρηδες/g, 'Καλικάντζαροι'], [/ζαβολιάρηδες/g, 'καλικάντζαροι'], [/ζαβολιάρηδων/g, 'καλικάντζαρων'],
    [/Ζαβολιάρης/g, 'Καλικάντζαρος'], [/ζαβολιάρης/g, 'καλικάντζαρος'], [/Ζαβολιάρη/g, 'Καλικάντζαρο'], [/ζαβολιάρη/g, 'καλικάντζαρο'], [/ζαβολιάρα/g, 'καλικαντζαρίνα'],
    [/ΖΑΒΟΛΙΑΡΗΔΕΣ/g, 'ΚΑΛΙΚΑΝΤΖΑΡΟΙ'], [/ΖΑΒΟΛΙΑΡΗΣ/g, 'ΚΑΛΙΚΑΝΤΖΑΡΟΣ'], [/Η ΖΑΒΟΛΙΑ/g, 'ΟΙ ΚΑΛΙΚΑΝΤΖΑΡΟΙ'], [/Η Ζαβολιά/g, 'Οι Καλικάντζαροι'],
    [/🃏/g, '👺'], [/ΝΥΧΤΑ (\d)/g, 'ΔΩΔΕΚΑΗΜΕΡΟ · ΝΥΧΤΑ $1']
  ];

  // ---------- ο Παντελής: μέρα καφετζής, νύχτα μπάρμαν ----------
  const basePk = C.Panteli;
  const SHAKER = '<path d="M36 62 Q52 50 68 62 L66 74 L38 74 Z" fill="#AEB8C6" stroke-width="6"/><path d="M30 76 H74 L64 172 Q52 180 40 172 Z" fill="#D5DCE6" stroke-width="6"/><path d="M40 88 L46 160" fill="none" stroke="#FFFFFF" stroke-width="7"/><path d="M34 104 H70" fill="none" stroke-width="4"/>';
  const pkCache = {};
  C.Panteli = function (props) {
    const p = props || {}; const hot = p.mode === 'hot'; const key = (hot ? 'n' : 'd') + (KF._xmas ? 'x' : '') + (p.size || 300);
    if (pkCache[key]) return pkCache[key];
    let s = basePk(Object.assign({}, p, { mode: 'normal' })).replace(/#1E130C/g, NAVY);
    if (hot) {
      s = s.replace('Ο Κυρ-Παντελής, ο καφετζής', 'Ο θείος Παντελής, μπάρμαν')
        .replace(/<g fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="\.9">[\s\S]*?<\/g>\n?/, '')
        .replace(/<path d="M90 146 L84 206" stroke-width="16"\/><path d="M90 146 L84 206" stroke="#3B2416" stroke-width="9"\/>\n?/, '')
        .replace(/<path d="M20 96 L84 96[\s\S]*?<path d="M30 118 Q22 136 28 156" fill="none" stroke="#F2B27A" stroke-width="7"\/>/, SHAKER)
        .replace('Q74 334 118 318 Z" fill="#F7F3EA"', 'Q74 334 118 318 Z" fill="#2A2238"')
        .replace(/fill="url\(#pk-check\)"/, 'fill="#14101E"')
        .replace(`<circle cx="200" cy="340" r="4" fill="${NAVY}"/>`, `<path d="M200 340 L176 326 L176 354 Z M200 340 L224 326 L224 354 Z" fill="${T.npink}" stroke-width="4"/><circle cx="200" cy="340" r="7" fill="#C2307F" stroke-width="4"/>`)
        .replace('<rect x="166" y="506" width="68" height="52" rx="8" fill="#F7F3EA" stroke-width="5"/>', `<rect x="166" y="506" width="68" height="14" rx="4" fill="${T.namb}" stroke-width="4"/>`)
        .replace('<path d="M214 506 L222 478 L230 480 L224 508" fill="#E3A92B" stroke-width="4"/>', '')
        .replace('<g opacity="0">', '<g>')
        .replace(/<path d="M306 104 L314 114[\s\S]*?stroke-width="2\.5"\/>/, '')
        .replace('flex: none;', `flex: none; filter: drop-shadow(0 0 10px ${T.npink}) drop-shadow(0 0 28px rgba(255,79,176,.4));`);
    }
    if (KF._xmas) s = s.replace(/<\/svg>(?![\s\S]*<\/svg>)/, HAT + '</svg>');
    s = s.replace(/pk-check/g, 'pk-check-' + key);
    pkCache[key] = s;
    return s;
  };
  C.Panteli.K = basePk.K;

  // ---------- εικονίδια τραπεζιών (επίπεδα) ----------
  KF.ticon = (k, size, line, fill, fill2) => {
    const st = `stroke="${line}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;
    const B = {
      partaola: `<rect x="45" y="6" width="10" height="22" rx="4" fill="${fill2}" ${st}/><path d="M12 42 Q50 18 88 42 L57 86 Q50 93 43 86 Z" fill="${fill}" ${st}/><path d="M17 46 Q50 30 83 46" fill="none" ${st}/><path d="M28 60 Q50 48 72 60" fill="none" ${st}/><path d="M7 58 Q2 66 7 74 M93 58 Q98 66 93 74" fill="none" ${st}/>`,
      kseris: `<path d="M30 88 v-12 c-12 -6 -16 -18 -14 -30 c3 -16 18 -26 34 -24 c16 2 28 14 28 30 c0 8 -4 12 -2 18 l6 8 h-8 v8 c0 4 -4 6 -8 6 h-10 v-4z" fill="${fill}" ${st}/><path d="M42 40 q8 -10 16 -2 q4 8 -6 12 v6 M52 66 v1" fill="none" ${st}/>`,
      moirasia: `<ellipse cx="50" cy="66" rx="40" ry="16" fill="${fill2}" ${st}/><circle cx="34" cy="52" r="9" fill="${fill}" ${st}/><circle cx="52" cy="46" r="9" fill="${fill}" ${st}/><circle cx="68" cy="54" r="9" fill="${fill}" ${st}/><path d="M50 10 v26" fill="none" stroke-dasharray="6 5" ${st}/>`,
      tampou: `<path d="M14 26 h62 a10 10 0 0 1 10 10 v24 a10 10 0 0 1 -10 10 h-32 l-16 14 v-14 h-14 a10 10 0 0 1 -10 -10 v-24 a10 10 0 0 1 10 -10z" fill="${fill}" ${st}/><path d="M30 34 L64 62 M64 34 L30 62" fill="none" ${st}/>`,
      doro: `<rect x="16" y="42" width="68" height="46" rx="5" fill="${fill}" ${st}/><rect x="12" y="30" width="76" height="14" rx="4" fill="${fill2}" ${st}/><path d="M50 30 v58" fill="none" ${st}/><path d="M50 30 C36 8 20 16 32 28 M50 30 C64 8 80 16 68 28" fill="none" ${st}/>`,
      xioni: `<circle cx="46" cy="56" r="30" fill="${fill}" ${st}/><path d="M80 14 l-10 10 M90 30 l-14 2 M68 6 l-2 14" fill="none" ${st}/>`,
      fimi: `<path d="M14 24 h56 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-30 l-16 14 v-14 h-10 a10 10 0 0 1 -10 -10 v-22 a10 10 0 0 1 10 -10z" fill="${fill}" ${st}/><circle cx="30" cy="45" r="4" fill="${fill2}" ${st}/><circle cx="44" cy="45" r="4" fill="${fill2}" ${st}/><circle cx="58" cy="45" r="4" fill="${fill2}" ${st}/><path d="M78 16 q10 -6 16 4 M82 8 q14 -8 20 6" fill="none" ${st}/>`,
      dimo: `<g transform="rotate(-30 50 50)"><rect x="44" y="40" width="12" height="46" rx="3" fill="${fill2}" ${st}/><rect x="26" y="20" width="48" height="22" rx="5" fill="${fill}" ${st}/></g><rect x="12" y="84" width="46" height="10" rx="3" fill="${fill2}" ${st}/>`,
      kompoloi: `<path d="M50 64 L50 74" fill="none" ${st}/><circle cx="50" cy="16" r="6" fill="${fill}" ${st}/><circle cx="65" cy="19" r="6" fill="${fill}" ${st}/><circle cx="76" cy="28" r="6" fill="${fill}" ${st}/><circle cx="80" cy="40" r="6" fill="${fill}" ${st}/><circle cx="76" cy="52" r="6" fill="${fill}" ${st}/><circle cx="65" cy="61" r="6" fill="${fill}" ${st}/><circle cx="50" cy="64" r="6" fill="${fill}" ${st}/><circle cx="35" cy="61" r="6" fill="${fill}" ${st}/><circle cx="24" cy="52" r="6" fill="${fill}" ${st}/><circle cx="20" cy="40" r="6" fill="${fill}" ${st}/><circle cx="24" cy="28" r="6" fill="${fill}" ${st}/><circle cx="35" cy="19" r="6" fill="${fill}" ${st}/><path d="M44 76 L40 94 M50 76 L50 96 M56 76 L60 94" fill="none" ${st}/><rect x="42" y="72" width="16" height="7" rx="3" fill="${fill2}" ${st}/>`,
      psema: `<rect x="14" y="22" width="44" height="62" rx="7" fill="${fill2}" transform="rotate(-14 36 53)" ${st}/><rect x="40" y="18" width="44" height="62" rx="7" fill="${fill}" transform="rotate(10 62 49)" ${st}/><path d="M56 40 Q62 32 70 36 Q76 42 68 48 Q63 51 63 57 M63 65 L63 66" fill="none" transform="rotate(10 62 49)" ${st}/>`,
      vradia: `<path d="M40 28 L30 12 M58 28 L68 12" fill="none" ${st}/><rect x="14" y="28" width="72" height="52" rx="10" fill="${fill}" ${st}/><rect x="22" y="36" width="44" height="36" rx="6" fill="${fill2}" ${st}/><path d="M44 45 L46.5 51.5 L53 54 L46.5 56.5 L44 63 L41.5 56.5 L35 54 L41.5 51.5 Z" fill="${line}"/><circle cx="76" cy="45" r="4" fill="${line}"/><circle cx="76" cy="60" r="4" fill="${line}"/><path d="M26 80 L22 88 M74 80 L78 88" fill="none" ${st}/>`,
      zavolia: `<rect x="18" y="20" width="40" height="58" rx="6" fill="${fill2}" transform="rotate(-14 38 49)" ${st}/><rect x="42" y="22" width="40" height="58" rx="6" fill="${fill}" transform="rotate(10 62 51)" ${st}/><path d="M62 40 C54 48 54 56 62 56 C70 56 70 48 62 40 Z M62 56 L58 64 H66 Z" fill="${line}" transform="rotate(10 62 51)"/>`,
      tragiaskes: `<path d="M16 62 Q18 34 50 30 Q80 30 84 54 L86 62 Z" fill="${fill}" ${st}/><path d="M10 66 Q48 52 92 62 Q90 72 70 72 L18 74 Q8 72 10 66 Z" fill="${fill2}" ${st}/><path d="M34 34 Q46 46 50 30" fill="none" ${st}/><circle cx="50" cy="30" r="4" fill="${line}"/>`,
      flitzani: `<ellipse cx="50" cy="80" rx="36" ry="9" fill="${fill2}" ${st}/><path d="M24 44 H72 L66 76 Q48 84 30 76 Z" fill="${fill}" ${st}/><path d="M72 50 Q90 50 86 62 Q83 70 70 68" fill="none" ${st}/><path d="M38 34 Q32 26 38 18 M50 34 Q44 26 50 16 M62 34 Q56 26 62 18" fill="none" ${st}/>`,
      proxenio: `<path d="M50 82 C22 62 12 48 18 34 C24 20 42 20 50 34 C58 20 76 20 82 34 C88 48 78 62 50 82 Z" fill="${fill}" ${st}/><path d="M14 74 L86 24" ${st}/><path d="M86 24 L74 24 M86 24 L84 36" ${st}/>`,
      panigyri: `<path d="M50 18 L86 70 H14 Z" fill="${fill}" ${st}/><path d="M50 18 L36 70 M50 18 L64 70" fill="none" ${st}/><path d="M42 70 Q50 56 58 70" fill="${fill2}" ${st}/><path d="M50 18 V6 L64 10 L50 14" fill="${fill2}" ${st}/><path d="M10 74 H90" ${st}/>`
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${B[k] || B.vradia}</svg>`;
  };
  KF.NEON = NEON;
})(window);
