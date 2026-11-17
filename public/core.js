// Κοινός κώδικας για τηλεόραση και κινητά.
(function (g) {
  'use strict';
  const KF = (g.KF = g.KF || {});
  KF.C = g.KF_C;

  KF.E = (x) => (x === null || x === undefined ? '' : String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  KF.fmt = (n) => Number(n || 0).toLocaleString('el-GR');
  KF.up = (s) => String(s || '').normalize('NFD').replace(/[̀́]/g, '').normalize('NFC').toLocaleUpperCase('el');
  KF.clock = (s) => Math.floor(s / 60) + ':' + String(Math.max(0, s) % 60).padStart(2, '0');

  // Γένος / πτώσεις για τα ονόματα
  KF.isF = (p) => p && p.gender === 'f';
  KF.art = (p) => (KF.isF(p) ? 'Η' : 'Ο');
  KF.accName = (p) => { if (!p) return ''; return !KF.isF(p) && /ς$/.test(p.name) ? p.name.slice(0, -1) : p.name; };
  KF.ton = (p) => (KF.isF(p) ? 'την ' : 'τον ') + KF.accName(p);
  KF.ston = (p) => (KF.isF(p) ? 'στην ' : 'στον ') + KF.accName(p);
  KF.TON = (p) => (KF.isF(p) ? 'ΤΗΝ' : 'ΤΟΝ');

  KF.ROUNDS = {
    xafies: { name: 'Ο Χαφιές', color: '#E3A92B', on: '#1E130C', icon: 'xafies' },
    paroimies: { name: 'Παροιμίες', color: '#5A7330', on: '#F7F3EA', icon: 'paroimies' },
    diki: { name: 'Η Δίκη', color: '#A8412C', on: '#F7F3EA', icon: 'diki' },
    koutso: { name: 'Κουτσομπολιό', color: '#B8336A', on: '#F7F3EA', icon: 'koutso' },
    final: { name: 'Το Γλέντι', color: '#F5C04A', on: '#1E130C', icon: 'plate' },
    quiz: { name: 'Τριβιαδόρικο', color: '#2F6FD0', on: '#F7F3EA', icon: 'quiz' },
    posa: { name: 'Πόσα;', color: '#E0603D', on: '#F7F3EA', icon: 'posa' },
    crowd: { name: 'Τι Λέει η Παρέα', color: '#2E9C78', on: '#F7F3EA', icon: 'crowd' },
    liar: { name: 'Ο Καλύτερος Ψεύτης', color: '#8C6FE0', on: '#F7F3EA', icon: 'liar' },
    pic: { name: 'Θολή Εικόνα', color: '#1E8EC0', on: '#F7F3EA', icon: 'pic' },
    draw: { name: 'Ζωγράφισε', color: '#D9577F', on: '#F7F3EA', icon: 'draw' }
  };

  // Βραβεία τελικού (κοινά για TV και κινητά)
  const AW = {
    suspect: { m: 'Ο Πιο Ύποπτος', f: 'Η Πιο Ύποπτη', i: 'xafies', why: (a, p) => `${KF.isF(p) ? 'Την' : 'Τον'} έδειξαν ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} για Χαφιέ` },
    gossip: { m: 'Ο Κουτσομπόλης', f: 'Η Κουτσομπόλα', i: 'koutso', why: (a) => `Μάντεψε ${a.n} από ${a.of}` },
    accused: { m: 'Ο Αιώνιος Κατηγορούμενος', f: 'Η Αιώνια Κατηγορούμενη', i: 'diki', why: (a) => `Στο εδώλιο ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'}` },
    poet: { m: 'Ο Ποιητής', f: 'Η Ποιήτρια', i: 'paroimies', why: (a) => `${a.n} ψήφοι στις Παροιμίες` },
    brain: { m: 'Ο Εγκυκλοπαιδιστής', f: 'Η Εγκυκλοπαιδίστρια', i: 'quiz', why: (a) => `${a.n} σωστές στο Τριβιαδόρικο` },
    liar: { m: 'Ο Παραμυθάς', f: 'Η Παραμυθού', i: 'liar', why: (a, p) => `Ξεγέλασε ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} με τα ψέματά ${KF.isF(p) ? 'της' : 'του'}` },
    artist: { m: 'Ο Πικάσο του Χωριού', f: 'Η Φρίντα του Χωριού', i: 'draw', why: (a) => `Τη ζωγραφιά ${a.n === 1 ? 'τη βρήκε 1' : 'τη βρήκαν ' + a.n}` },
    sheep: { m: 'Το Μαύρο Πρόβατο', f: 'Το Μαύρο Πρόβατο', i: 'crowd', why: (a, p) => `${KF.isF(p) ? 'Μόνη' : 'Μόνος'} ${a.n} ${a.n === 1 ? 'φορά' : 'φορές'} απέναντι σε όλους` }
  };
  KF.AW = AW;

  // Σκελετός: χρόνος που απομένει, με βάση τη στιγμή που ήρθε η κατάσταση.
  KF.secLeft = (S) => {
    if (!S || !S.total) return 0;
    const ms = S.paused ? S.left : S.left - (Date.now() - S._recv);
    return Math.max(0, Math.ceil(ms / 1000));
  };

  KF.byId = (S) => { const m = {}; (S.players || []).forEach((p) => { m[p.id] = p; }); return m; };

  // ---- Ελαφρύ "morph": αλλάζει μόνο ό,τι άλλαξε, ώστε να μη ξαναπαίζουν τα animations ----
  function same(a, b) {
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType !== 1) return true;
    if (a.tagName !== b.tagName) return false;
    const ka = a.getAttribute('data-key'), kb = b.getAttribute('data-key');
    return ka === kb;
  }
  function patchAttrs(a, b) {
    const isField = a.tagName === 'INPUT' || a.tagName === 'TEXTAREA';
    for (const at of Array.from(b.attributes)) {
      if (isField && at.name === 'value') continue;
      if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    }
    for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
    if (a.tagName === 'INPUT' && a.type !== 'checkbox') { /* η τιμή μένει του χρήστη */ }
  }
  function patchChildren(a, b) {
    const an = Array.from(a.childNodes), bn = Array.from(b.childNodes);
    for (let i = 0; i < bn.length; i++) {
      const x = an[i], y = bn[i];
      if (!x) { a.appendChild(document.importNode(y, true)); continue; }
      if (same(x, y)) patch(x, y);
      else a.replaceChild(document.importNode(y, true), x);
    }
    for (let i = an.length - 1; i >= bn.length; i--) a.removeChild(an[i]);
  }
  function patch(a, b) {
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    patchAttrs(a, b);
    if (a.tagName === 'TEXTAREA') return;
    if (a.getAttribute('data-static') !== null) return;
    patchChildren(a, b);
  }
  KF.morph = (el, html) => {
    const t = document.createElement('template');
    t.innerHTML = html;
    patchChildren(el, t.content);
  };

  // Online, η διεύθυνση της TV κρατάει δωμάτιο και κλειδί (/tv?room=…&key=…): πάνε μαζί σε κάθε αίτημα οικοδεσπότη.
  const HQ = /^\/tv\/?$/.test(location.pathname) ? location.search.slice(1) : '';
  const withHQ = (url) => (HQ && (url === '/api/host' || url.indexOf('/events?role=host') === 0) ? url + (url.indexOf('?') >= 0 ? '&' : '?') + HQ : url);
  // Αν το κινητό χάσει για λίγο το δίκτυο (π.χ. μόλις ξεκλείδωσε), οι κινήσεις του παίκτη ξαναστέλνονται
  // για λίγα δευτερόλεπτα αντί να χαθούν. Το heartbeat δεν ξαναστέλνεται (έρχεται ούτως ή άλλως κάθε 4″).
  const RETRY = { '/api/act': 1, '/api/join': 1, '/api/host': 1 };
  KF.post = async (url, body) => {
    url = withHQ(url);
    const base = url.split('?')[0]; const until = Date.now() + (RETRY[base] ? 9000 : 0);
    for (let k = 0; ; k++) {
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), cache: 'no-store' });
        let j = {}; try { j = await r.json(); } catch (e) {}
        return Object.assign({ ok: r.ok, status: r.status }, j);
      } catch (e) {
        if (Date.now() + 700 > until) return { ok: false, status: 0, error: 'Δεν υπάρχει σύνδεση με το παιχνίδι.' };
        await new Promise((res) => setTimeout(res, Math.min(2000, 400 + k * 400)));
      }
    }
  };

  // ---- Αναφορά σφαλμάτων στον server (logs/errors.log), το πολύ 10 ανά σελίδα ----
  let errN = 0;
  const report = (msg, src, line) => {
    if (errN++ >= 10) return;
    try { fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: /^\/tv/.test(location.pathname) ? 'tv' : 'phone', msg: String(msg), src, line, phase: KF._phase || '' }), keepalive: true }).catch(() => {}); } catch (e) {}
  };
  g.addEventListener('error', (e) => report(e.message, e.filename, e.lineno));
  g.addEventListener('unhandledrejection', (e) => report('promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
  KF.report = report;

  // ---- Σύνδεση (Server-Sent Events) με αυτόματη επανασύνδεση ----
  KF.connect = (url, h) => {
    url = withHQ(url);
    let es = null, alive = false, hiddenAt = 0, lastMsg = Date.now();
    const open = () => {
      if (es) { try { es.close(); } catch (e) {} }
      es = new EventSource(url);
      es.addEventListener('open', () => { alive = true; lastMsg = Date.now(); h.onConn && h.onConn(true); });
      es.addEventListener('error', () => { alive = false; h.onConn && h.onConn(false); if (es.readyState === 2) setTimeout(open, 1500); });
      es.addEventListener('state', (e) => { lastMsg = Date.now(); alive = true; h.onConn && h.onConn(true); const s = JSON.parse(e.data); s._recv = Date.now(); h.onState(s); });
      es.addEventListener('fx', (e) => { lastMsg = Date.now(); h.onFx && h.onFx(JSON.parse(e.data)); });
      es.addEventListener('ping', () => { lastMsg = Date.now(); if (!alive) { alive = true; h.onConn && h.onConn(true); } });
      es.addEventListener('gone', () => { try { es.close(); } catch (e) {} h.onGone && h.onGone(); });
    };
    open();
    const wake = () => {
      const longAway = hiddenAt && Date.now() - hiddenAt > 15000;
      hiddenAt = 0;
      if (!es || es.readyState === 2 || !alive || longAway) open();
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else wake(); });
    window.addEventListener('focus', wake);
    window.addEventListener('online', open);
    window.addEventListener('pageshow', (e) => { if (e.persisted) open(); });
    // Φύλακας: αν δεν ακούσαμε τίποτα για 20″ (ο server στέλνει σήμα κάθε 8″), η σύνδεση είναι νεκρή.
    setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - lastMsg > 20000) { lastMsg = Date.now(); alive = false; h.onConn && h.onConn(false); open(); }
      if (h.heartbeat) h.heartbeat().then((r) => {
        if (r && r.status === 401) { h.onGone && h.onGone(); return; }
        if (!r || !r.ok) { if (alive) { alive = false; h.onConn && h.onConn(false); } }
        else if (r.live === false || !alive) open();
      });
    }, 4000);
    return { reopen: open, close: () => es && es.close(), alive: () => alive };
  };

  // QR ως SVG
  KF.qrSvg = (text, px) => {
    if (!g.qrcode) return '';
    const q = g.qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg viewBox="0 0 ' + n + ' ' + n + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges" role="img" aria-label="QR για να μπεις στο παιχνίδι"><path d="' + d + '" fill="#1E130C"/></svg>';
  };
})(window);

// Επιπλέον εικονίδια που δεν υπήρχαν στον καμβά: κλανιά (συννεφάκι) και «μπόχα» (το συννεφάκι όταν φουσκώνει).
(function () {
  const C = window.KF_C; if (!C || !C.Icon || C.Icon._fart) return;
  const base = C.Icon;
  const cloud = (fill, face) => `<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Κλανιά"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path d="M38 30 q-6 -7 0 -14 q6 -7 0 -14" fill="none" stroke="#7FA33A" stroke-width="5"/><path d="M60 26 q-6 -7 0 -14 q6 -7 0 -14" fill="none" stroke="#7FA33A" stroke-width="5"/><path d="M82 30 q-6 -7 0 -14 q6 -7 0 -14" fill="none" stroke="#7FA33A" stroke-width="5"/>
<path d="M26 86 C10 86 8 66 22 62 C18 46 38 38 47 49 C51 33 75 32 78 49 C92 42 108 56 99 70 C112 76 104 96 88 92 C82 104 62 105 57 95 C47 103 28 101 26 86 Z" fill="${fill}"/>
<path d="M33 68 Q36 58 46 56" fill="none" stroke="#E4F2B4" stroke-width="5"/>
${face ? '<path d="M44 74 l6 -4 l6 4 M66 74 l6 -4 l6 4" fill="none" stroke-width="4"/><path d="M52 86 q5 4 9 0 q5 -4 9 0" fill="none" stroke-width="4"/>' : ''}
</g></svg>`;
  const K = '#1E130C';
  const svg = (inner) => `<svg viewBox="0 0 120 120" width="100%" height="100%"><g stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const ICONS = {
    fart: cloud('#A9C94F', true), stink: cloud('#BFD86A', false),
    // Τριβιαδόρικο: καρτελάκι με ερωτηματικό
    quiz: svg(`<rect x="18" y="14" width="84" height="84" rx="18" fill="#2F6FD0"/><path d="M30 98 l-6 16 l22 -16" fill="#2F6FD0"/><path d="M46 44 q0 -16 14 -16 q15 0 15 13 q0 9 -9 13 q-6 3 -6 11 v4" fill="none" stroke="#F7F3EA" stroke-width="9"/><circle cx="60" cy="82" r="5.5" fill="#F7F3EA" stroke="none"/>`),
    // Πόσα;: άβακας
    posa: svg(`<rect x="14" y="16" width="92" height="88" rx="10" fill="#A0673F"/><rect x="24" y="26" width="72" height="68" rx="4" fill="#F7F3EA"/>${[40, 60, 80].map((y, r) => `<line x1="24" y1="${y}" x2="96" y2="${y}" stroke-width="3"/>${[0, 1, 2, 3].map((k) => `<circle cx="${(r === 1 ? 34 : r === 2 ? 50 : 38) + k * 11}" cy="${y}" r="6.5" fill="${['#E0603D', '#F5C04A', '#57C29A'][r]}" stroke-width="3"/>`).join('')}`).join('')}`),
    // Τι Λέει η Παρέα: προβατάκι
    crowd: svg(`<path d="M30 70 q-12 -2 -10 -16 q-4 -14 10 -18 q4 -14 20 -10 q10 -10 22 0 q16 -4 18 12 q12 6 4 20 q4 14 -12 16 q-6 10 -22 6 q-14 8 -24 -2 q-10 0 -6 -8z" fill="#F7F3EA"/><rect x="38" y="80" width="8" height="22" rx="3" fill="#1E130C"/><rect x="70" y="80" width="8" height="22" rx="3" fill="#1E130C"/><ellipse cx="94" cy="52" rx="14" ry="17" fill="#3A2A20"/><path d="M84 40 q-8 -6 -12 2" fill="#3A2A20"/><circle cx="98" cy="49" r="3" fill="#F7F3EA" stroke="none"/>`),
    // Ο Καλύτερος Ψεύτης: θεατρική μάσκα
    liar: svg(`<path d="M20 22 q40 -14 80 0 q4 44 -14 66 q-12 16 -26 16 q-14 0 -26 -16 q-18 -22 -14 -66z" fill="#8C6FE0"/><path d="M34 46 q8 -8 16 0 q-8 6 -16 0z" fill="#1E130C"/><path d="M70 46 q8 -8 16 0 q-8 6 -16 0z" fill="#1E130C"/><path d="M44 72 q16 14 32 0" fill="none" stroke-width="5"/><path d="M60 52 q-2 10 4 14" fill="none" stroke-width="3"/><path d="M28 30 q8 -4 14 0 M78 30 q8 -4 14 0" fill="none" stroke-width="3"/>`),
    // Θολή Εικόνα: κάδρο με πλακίδια
    pic: svg(`<rect x="12" y="18" width="96" height="80" rx="8" fill="#F5C04A"/><rect x="22" y="28" width="76" height="60" fill="#9ED3EE"/><circle cx="76" cy="44" r="8" fill="#F5C04A" stroke-width="3"/><path d="M22 88 l22 -28 l14 16 l12 -12 l28 24z" fill="#57C29A" stroke-width="3"/><rect x="22" y="28" width="19" height="15" fill="#1E8EC0" stroke-width="2"/><rect x="41" y="43" width="19" height="15" fill="#1E8EC0" stroke-width="2"/><rect x="60" y="58" width="19" height="15" fill="#1E8EC0" stroke-width="2"/><rect x="22" y="58" width="19" height="15" fill="#1E8EC0" stroke-width="2"/><rect x="79" y="73" width="19" height="15" fill="#1E8EC0" stroke-width="2"/>`),
    // Ζωγράφισε: μολύβι με μουτζούρα
    draw: svg(`<path d="M14 98 q20 -20 36 -6 q14 12 30 -4" fill="none" stroke="#D9577F" stroke-width="7"/><path d="M78 14 l26 26 l-50 50 l-30 6 l6 -30z" fill="#F5C04A"/><path d="M78 14 l26 26 l-10 10 l-26 -26z" fill="#F08AA8"/><path d="M30 66 l24 24" /><path d="M24 96 l6 -30 l24 24z" fill="#F7DDB5"/><path d="M24 96 l3 -12 l9 9z" fill="#1E130C"/>`)
  };
  C.Icon = function (props) {
    const p = props || {};
    if (!ICONS[p.kind]) return base(props);
    const s = p.size || 64;
    return `<div style="width: ${s}px; height: ${s}px; flex: none; transform: rotate(${Number(p.rot) || 0}deg)">${ICONS[p.kind]}</div>`;
  };
  C.Icon._fart = true; C.Icon.K = base.K;
})();
