// Κινητό παίκτη: μπαίνει, παίζει, ξαναμπαίνει μόνο του αν κλείσει η οθόνη.
(function () {
  'use strict';
  const KF = window.KF, M = KF.M;
  const app = document.getElementById('app');
  const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };

  const qs = new URLSearchParams(location.search);
  const ui = { code: (qs.get('r') || '').toUpperCase().slice(0, 4), fromQr: !!qs.get('r'), name: LS.get('kf_name') || '', error: '', busy: false, pick: null, decoy: null, draft: '', coolUntil: 0, coolKind: null };
  let token = LS.get('kf_token');
  let S = null, conn = null, connected = false, lostAt = 0, lastSeq = -1, lastKey = '';

  // ---- κλίμακα ----
  let skipH = 0, crownH = 0, ordH = 0;
  // Οι οθόνες είναι σχεδιασμένες σε πλάτος 390. Αν κάποια δεν χωράει στο ύψος (μπάρες browser, μικρό κινητό),
  // μικραίνει όσο χρειάζεται (ως 72%) ώστε να μη χρειάζεται ποτέ σκρολ.
  function fit(fromResize) {
    // όσο γράφει (ανοιχτό πληκτρολόγιο) δεν αλλάζουμε κλίμακα στο resize, για να μη «χορεύει» η οθόνη
    const ae = document.activeElement; if (fromResize && ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && app.style.zoom) return;
    const s = Math.min(window.innerWidth / 390, 1.35);
    const bars = document.getElementById('bars');
    const avail = Math.max(300, window.innerHeight - skipH - (bars ? bars.offsetHeight : crownH + ordH));
    const setZ = (z) => { app.style.zoom = z; document.documentElement.style.setProperty('--ph', Math.floor(avail / z) + 'px'); };
    setZ(s);
    const r = app.firstElementChild; if (!r) return;
    const ph = Math.floor(avail / s);
    // πραγματικό ύψος: το κουτί της οθόνης (τα διακοσμητικά που «πέφτουν» δεν μετράνε)
    let H = r.offsetHeight;
    if (getComputedStyle(r).overflow === 'visible') for (const c of r.children) { if (getComputedStyle(c).position !== 'absolute') H = Math.max(H, c.offsetTop + c.offsetHeight); }
    if (H > ph + 2) setZ(Math.max(s * 0.72, (avail / H) * 0.995));
  }
  window.addEventListener('resize', () => fit(true)); fit();

  const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  // Μικροί ήχοι στο κινητό (χαμηλά). Στο iPhone ο διακόπτης σίγασης τους κλείνει.
  const SND = window.KF_SND;
  KF._phSnd = (function () { try { return localStorage.getItem('kf_phsnd') !== '0'; } catch (e) { return true; } })();
  if (SND) SND.setVolume(0.3);
  const beep = (n, d) => { if (SND && KF._phSnd && !document.hidden) SND.play(n, d); };

  // ---- Wake Lock όσο παίζουμε ----
  let wl = null;
  // Σε απλό http (Wi-Fi σπιτιού) οι browser δεν δίνουν Wake Lock· τότε παίζουμε ένα βουβό, αόρατο βιντεάκι (NoSleep.js)
  // ώστε να μη σβήνει η οθόνη. Βουβό για να μη σταματάει μουσική που παίζει από το ίδιο κινητό.
  let ns = null;
  async function keepAwake() {
    try { if ('wakeLock' in navigator && !document.hidden && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) { wl = null; }
    if ('wakeLock' in navigator || document.hidden || !window.NoSleep) return;
    try {
      if (!ns) { ns = new window.NoSleep(); const v = ns.noSleepVideo; if (v) { v.muted = true; v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); } }
      if (ns.noSleepVideo) await ns.enable();
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });
  document.addEventListener('pointerdown', () => { keepAwake(); if (SND && KF._phSnd) SND.ac(); }, { passive: true });

  // ---- ποια οθόνη ----
  function view() {
    if (!token) return ui.aud ? M.audience(ui) : M.join(ui);
    if (!S) return M.reconnect(null, '');
    if (!connected && lostAt && Date.now() - lostAt > 1500) return M.reconnect(S.me, S.code);
    if (!S.me.kind) return M.avatar(S, ui);
    if (S.paused) return M.paused(S);
    const p = S.p || {}; const pm = KF.byId(S); const ph = S.phase; const me = S.me;
    const tb = M.tableView ? M.tableView(S, ui) : null; if (tb) return tb;
    const gv = M.gameView(S, ui); if (gv) return gv;
    switch (ph) {
      case 'title': case 'tables': case 'setup': case 'lobby': return ui.cq ? M.customQ(S, ui) : M.lobby(S);
      case 'intro': return S.round.type === 'final'
        ? M.idle(S, ui, { icon: 'plate', title: 'Το Γλέντι!', sub: 'Τελικός γύρος: όλα μετράνε τριπλά. Κοίτα το twist στην οθόνη!' })
        : M.idle(S, ui, { icon: KF.ROUNDS[S.round.type].icon, title: KF.ROUNDS[S.round.type].name, sub: 'Ο Παντελής εξηγεί τον γύρο στην τηλεόραση.' });
      case 'fn_throw': return M.throw(S, ui);
      case 'fn_reveal': return p.wasGhost ? M.idle(S, ui, { icon: 'cup', title: 'Ήσουν ο Παντελής!', sub: 'Κοίτα την οθόνη: πόσα πιάτα σου χάρισαν;' }) : M.idle(S, ui, { icon: 'shards', title: 'Τα πιάτα σπάνε!', sub: 'Κοίτα την οθόνη: ποια απάντηση θα πάρει το ζεϊμπέκικο;' });
      case 'answer': if (!ui.prompt || p.prompt) ui.prompt = p.prompt; return p.done ? M.sent(S, ui) : M.answer(S, ui);
      case 'xf_reveal': return M.idle(S, ui, { icon: 'xafies', title: 'Συζητήστε!', sub: 'Δείτε τις απαντήσεις στην οθόνη. Ποιος είχε άλλη ερώτηση;' });
      case 'xf_vote': return M.vote(S, ui);
      case 'xf_unmask': {
        const sn = pm[p.snitch];
        const who = sn && !p.isSnitch ? sn : null;
        const whoText = sn ? `Ο Χαφιές ήταν ${KF.isF(sn) ? 'η' : 'ο'} <strong style="font-weight: 900">${KF.E(sn.name)}</strong>.` : '';
        if (p.isSnitch) return M.result(S, p.caught ? { good: false, title: 'Σε τσάκωσαν!', sub: `Σε βρήκαν ${p.catchers} στους ${p.voters}.`, delta: 0, note: 'Την επόμενη φορά, πιο φυσικά.' } : { good: true, icon: 'shh', title: 'Τους ξεγέλασες!', sub: 'Κανείς δεν σε κατάλαβε.', delta: p.delta });
        if (!p.voted) return M.result(S, { good: false, icon: 'xafies', title: 'Δεν ψήφισες!', delta: 0, who, whoText });
        return p.right ? M.result(S, { good: true, title: 'Μπράβο!', sub: `${KF.isF(sn) ? 'Την' : 'Τον'} τσάκωσες!`, delta: p.delta, who, whoText }) : M.result(S, { good: false, title: 'Την πάτησες!', delta: 0, note: 'Σε ξεγέλασε για τα καλά. Στον επόμενο γύρο κοίτα ποιος γελάει πρώτος.', who, whoText });
      }
      case 'pr_duel': return M.duel(S, ui);
      case 'pr_result': {
        const win = p.va === p.vb ? null : p.va > p.vb ? 'a' : 'b';
        if (p.isAuthor) { const myV = p.isAuthor === 'a' ? p.va : p.vb; return M.result(S, { good: myV > 0, icon: p.skoupa === p.isAuthor ? 'broom' : myV ? 'plate' : 'shards', title: p.skoupa === p.isAuthor ? 'ΣΚΟΥΠΑ!' : win === p.isAuthor ? 'Κέρδισες!' : win ? 'Έχασες…' : 'Ισοπαλία!', sub: `${myV} ${myV === 1 ? 'ψήφος' : 'ψήφοι'} για το δικό σου`, delta: p.myPts }); }
        return M.idle(S, ui, { icon: 'paroimies', title: win ? `Κέρδισε το ${win.toUpperCase()}!` : 'Ισοπαλία!', sub: p.mine ? (p.mine === win ? 'Ψήφισες τον νικητή.' : win ? 'Ψήφισες το άλλο. Γούστα είναι.' : 'Ήσουν μια από τις ψήφους.') : 'Κοίτα στην οθόνη ποιος τα έγραψε.' });
      }
      case 'dk_charge': return M.vote(S, ui);
      case 'dk_write':
        if (p.role === 'jury') return M.idle(S, ui, { icon: 'diki', title: 'Οι μάρτυρες γράφουν…', sub: 'Σε λίγο ψηφίζεις: ποια ατάκα πείθει, οι μαρτυρίες ή η δικαιολογία;' });
        if (!ui.prompt || p.prompt) ui.prompt = p.prompt;
        return p.done ? M.idle(S, ui, { icon: 'diki', title: p.role === 'accused' ? 'Η δικαιολογία κατατέθηκε!' : 'Η μαρτυρία κατατέθηκε!', sub: 'Περιμένουμε τους υπόλοιπους. Κάνε τον αθώο.' }) : M.answer(S, ui);
      case 'dk_vote': return p.isAccused ? M.idle(S, ui, { icon: 'diki', title: 'Οι ένορκοι αποφασίζουν…', sub: 'Κράτα το χαμόγελο. Σε κοιτάνε.' }) : M.lines(S, ui);
      case 'dk_result': {
        const f = KF.isF(KF.byId(S)[p.accused] || {});
        if (p.isAccused) return p.guilty ? M.result(S, { good: false, icon: 'diki', title: f ? 'ΕΝΟΧΗ!' : 'ΕΝΟΧΟΣ!', sub: 'Η ποινή σου:', delta: p.delta, note: p.penalty }) : M.result(S, { good: true, icon: 'carnation', title: f ? 'ΑΘΩΑ!' : 'ΑΘΩΟΣ!', sub: 'Η δικαιολογία σου τους έπεισε.', delta: p.delta });
        return M.result(S, { good: p.delta > 0, icon: 'diki', title: p.guilty ? (f ? 'ΕΝΟΧΗ!' : 'ΕΝΟΧΟΣ!') : (f ? 'ΑΘΩΑ!' : 'ΑΘΩΟΣ!'), sub: p.delta ? 'Πήρες ψήφους για την ατάκα σου.' : p.guilty ? 'Δες την οθόνη για την ποινή.' : 'Η δικαιολογία τους έπεισε.', delta: p.delta });
      }
      case 'ks_guess': return M.gossip(S, ui);
      case 'ks_reveal': {
        const a = pm[p.author];
        const whoText = a ? `Το έγραψε ${KF.isF(a) ? 'η' : 'ο'} <strong style="font-weight: 900">${KF.E(a.name)}</strong>.` : '';
        if (p.isAuthor) return M.result(S, p.fooled ? { good: true, icon: 'shh', title: 'Τους ξεγέλασες!', sub: `Σε πέρασαν για άλλον ${p.fooled} ${p.fooled === 1 ? 'φορά' : 'φορές'}.`, delta: p.delta } : { good: false, icon: 'koutso', title: 'Σε κατάλαβαν!', sub: 'Όλοι ήξεραν ότι ήσουν εσύ.', delta: 0 });
        if (!p.guessed) return M.result(S, { good: false, icon: 'koutso', title: 'Δεν μάντεψες!', delta: 0, who: a, whoText });
        return p.right ? M.result(S, { good: true, title: "Το 'πιασες!", delta: p.delta, who: a, whoText }) : M.result(S, { good: false, title: 'Την πάτησες!', delta: 0, who: a, whoText });
      }
      case 'scores': return M.standing(S, ui);
      case 'final': return M.final(S);
    }
    return M.idle(S, ui, {});
  }

  function render() {
    KF._hot = !!(S && S.mode === 'hot' && token);
    if (KF.theme) KF.theme({ mode: KF._hot ? 'hot' : 'normal', calm: !!(S && S.calm), xmas: !!(S && S.xmas), table: S && S.table, phase: S && S.phase });
    const html = view();
    const prevKey = app.firstElementChild && app.firstElementChild.getAttribute('data-key');
    KF.morph(app, html);
    // καινούρια οθόνη: το περιεχόμενο ανεβαίνει απαλά (η μπάρα με όνομα/πόντους μένει σταθερή)
    const r = app.firstElementChild;
    if (r && prevKey && r.getAttribute('data-key') !== prevKey && r.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      const kids = Array.from(r.children).filter((el) => getComputedStyle(el).position !== 'absolute');
      (kids.length > 1 ? kids.slice(1) : kids).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: i * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    }
    fit();
    const ta = document.getElementById('answer');
    if (ta && !ta.value && ui.draft) ta.value = ui.draft;
    drawHook();
    if (KF.afterRender) KF.afterRender(S, ui);
    // «Πάμε παρακάτω»: σε συζητήσεις/ψηφοφορίες, μόλις συμφωνήσουν τα 2/3, ο χρόνος κόβεται
    const sk = document.getElementById('skip');
    if (sk) {
      const k = S && S.skip && token && S.me && S.me.kind && connected && !(S.phase === 'dr_draw' && S.p && S.p.isArtist) ? S.skip : null;
      const mine = k && S.me && k.ids.includes(S.me.id);
      KF.morph(sk, k ? (k.done ? '<button disabled aria-pressed="true">⏩ Πάμε!</button>' : `<button data-act="skipvote" aria-pressed="${mine}">⏩ ${mine ? 'Ψήφισες να προχωρήσουμε ✓' : 'Κατασταλάξαμε; Πάμε παρακάτω'} <span class="n">${k.n}/${k.need}</span></button>`) : '');
      if (sk.offsetHeight !== skipH) { skipH = sk.offsetHeight; fit(); }
    }
    // 👑 Το στέμμα: ο οικοδεσπότης της παρέας ελέγχει το παιχνίδι από το κινητό του
    const od = document.getElementById('order');
    if (od) { KF.morph(od, orderHtml()); const b2 = od.querySelector('.od-bar'); const h2 = b2 ? b2.offsetHeight : 0; if (h2 !== ordH) { ordH = h2; fit(); } }
    const cr = document.getElementById('crown');
    if (cr) {
      KF.morph(cr, crownHtml());
      const bar = cr.querySelector('.cr-bar'); const h = bar ? bar.offsetHeight : 0;
      if (h !== crownH) { crownH = h; }
    }
    fit();
  }

  // 📝 Οι Παραγγελιές του Παντελή: κρυφή αποστολή στον πραγματικό κόσμο
  function orderHtml() {
    const o = S && token && connected && S.me && S.me.kind ? S.order : null;
    if (!o) { ui.ordOpen = false; ui.ordSeen = null; return ''; }
    const E = KF.E; const fresh = o.text && ui.ordSeen !== o.text;
    const bar = `<div class="od-bar"><button data-act="ordopen" class="${fresh ? 'new' : ''}">📝 ${o.text ? (fresh ? 'Νέα παραγγελία!' : 'Η παραγγελία σου') : `Παραγγελία σε ${o.wait}″`}</button></div>`;
    if (!ui.ordOpen) return bar;
    const others = S.players.filter((p) => p.kind && p.id !== S.me.id);
    const msg = ui.ordMsg ? `<div class="od-msg" style="background: ${ui.ordMsg[0] ? '#CDEFD6' : '#F6D2CB'}">${E(ui.ordMsg[1])}</div>` : '';
    return `${bar}<div class="cr-sheet" data-act="ordclose"><div class="cr-panel" data-stop="1" role="dialog" aria-label="Παραγγελία του Παντελή">
      <h2>📝 Παραγγελία</h2><p class="cr-sub">Κρυφή αποστολή. Κάν' την χωρίς να σε καταλάβουν και πάτα «Έγινε!».</p>
      ${o.text ? `<div class="od-paper">${E(o.text)}</div><button class="cr-big" data-act="odone" style="margin-top: 8px">✅ Έγινε! (+300)</button>` : `<p class="cr-sub">Η επόμενη έρχεται σε ${o.wait}″.</p>`}
      ${msg}
      <p class="cr-h">ΚΑΤΑΛΑΒΕΣ ΚΑΠΟΙΟΝ; (+200 / λάθος −100)</p>
      <div class="od-grid">${others.map((p) => `<button data-act="ocatch" data-v="${E(p.id)}" ${o.cool ? 'disabled' : ''}>🫵 ${E(p.name)}</button>`).join('')}</div>
      ${o.cool ? `<p class="cr-sub">Ξανά σε ${o.cool}″.</p>` : ''}
      <button class="cr-close" data-act="ordclose">Κλείσιμο</button></div></div>`;
  }

  function crownHtml() {
    if (!S || !token || !S.me || !S.me.crown || !connected) { ui.crownOpen = false; return ''; }
    const E = KF.E, ph = S.phase;
    const others = S.players.filter((p) => p.id !== S.me.id);
    const bar = `<div class="cr-bar"><button data-act="crownopen">👑 Οικοδεσπότης${ph === 'lobby' && S.count >= (S.minPlayers || 3) ? ' · Ξεκινάμε;' : ''}</button></div>`;
    if (!ui.crownOpen) return S.hold && !S.paused ? `<div class="cr-bar" style="display: flex; gap: 8px"><button data-act="h" data-v="skip" style="flex: 2; background: #F5C04A; color: #1E130C; font-weight: 900; font-size: 19px; min-height: 54px">Συνέχεια ▶</button><button data-act="crownopen" style="flex: none; width: 64px">👑</button></div>` : bar;
    const inGame = !['title', 'setup', 'lobby', 'final'].includes(ph);
    const big = [];
    if (ph === 'lobby') big.push(`<button class="cr-big" data-act="h" data-v="start" ${S.count >= (S.minPlayers || 3) ? '' : 'disabled'}>▶ Ξεκινάμε</button>`);
    if (inGame) big.push(S.paused ? `<button class="cr-big" data-act="h" data-v="pause">▶ Συνέχεια</button>` : `<button class="cr-big alt" data-act="h" data-v="pause">⏸ Διάλειμμα</button>`);
    if (inGame) big.push(`<button class="cr-big alt" data-act="h" data-v="skip">⏩ Επόμενη φάση</button>`);
    if (ph === 'final') big.push(`<button class="cr-big" data-act="h" data-v="again">🔁 Ξανά, με την ίδια παρέα</button>`);
    if (ph === 'title' || ph === 'setup') big.push(`<p class="cr-sub">Ο οικοδεσπότης στήνει ακόμα το τραπέζι στην τηλεόραση.</p>`);
    const rows = others.map((p) => `<div class="cr-row"><span>${E(p.name)}${p.connected ? '' : ' · εκτός'}</span>${p.connected ? `<button data-act="h" data-v="crown:${E(p.id)}">👑 Δώσ' το</button>` : ''}${ph === 'lobby' ? `<button class="kick" data-act="h" data-v="kick:${E(p.id)}">✕ Έξω</button>` : ''}</div>`).join('');
    return `${bar}<div class="cr-sheet" data-act="crownclose"><div class="cr-panel" data-stop="1" role="dialog" aria-label="Οικοδεσπότης">
      <h2>👑 Οικοδεσπότης</h2><p class="cr-sub">Ελέγχεις το παιχνίδι από το κινητό σου.</p>
      ${big.join('')}
      ${rows ? `<p class="cr-h">Η ΠΑΡΕΑ</p>${rows}` : ''}
      <button class="cr-close" data-act="crownclose">Κλείσιμο</button></div></div>`;
  }

  // ---- Ζωγράφισε: ο καμβάς του καλλιτέχνη ----
  const DRW = { seq: -1, strokes: [], cur: null, pend: null, q: Promise.resolve(), timer: null };
  const canvasEl = () => document.getElementById('kfc');
  function paint(x, s, from) {
    const p = s.p; x.strokeStyle = s.c; x.fillStyle = s.c; x.lineWidth = s.w; x.lineCap = 'round'; x.lineJoin = 'round';
    if (p.length <= 2) { x.beginPath(); x.arc(p[0], p[1], s.w / 2, 0, Math.PI * 2); x.fill(); return; }
    const st = Math.max(0, (from || 0) - 2);
    x.beginPath(); x.moveTo(p[st], p[st + 1]); for (let i = st + 2; i + 1 < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke();
  }
  function redraw() {
    const c = canvasEl(); if (!c) return; const x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 1000, 750);
    DRW.strokes.forEach((s) => paint(x, s, 0));
  }
  function cpos(c, e) {
    const r = c.getBoundingClientRect(); const z = parseFloat(app.style.zoom) || 1;
    let L = r.left, T = r.top, W = r.width, Hh = r.height;
    // παλιοί browsers με CSS zoom: το getBoundingClientRect δεν μετράει το zoom
    if (z !== 1 && Math.abs(W - c.offsetWidth) <= 2 && Math.abs(W - c.offsetWidth * z) > 2) { L *= z; T *= z; W *= z; Hh *= z; }
    return [Math.max(0, Math.min(1000, Math.round((e.clientX - L) / W * 1000))), Math.max(0, Math.min(750, Math.round((e.clientY - T) / Hh * 750)))];
  }
  function queue(body) { DRW.q = DRW.q.then(() => KF.post('/api/act', Object.assign({ token }, body))).catch(() => {}); }
  function flush() {
    const pd = DRW.pend; if (!pd || !pd.p.length) return;
    DRW.pend = DRW.cur ? { s: DRW.cur, p: [] } : null;
    queue({ type: 'stroke', op: 'add', id: pd.s.id, c: pd.s.c, w: pd.s.w, p: pd.p });
  }
  function bindCanvas(c) {
    c._bound = true;
    const ctx = c.getContext('2d');
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (er) {}
      if (DRW.cur) { flush(); DRW.cur = null; }
      const [x, y] = cpos(c, e);
      DRW.cur = { id: 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), c: ui.pcol || '#1E130C', w: Number(ui.pwid) || 14, p: [x, y] };
      DRW.strokes.push(DRW.cur); DRW.pend = { s: DRW.cur, p: [x, y] };
      paint(ctx, DRW.cur, 0);
      clearInterval(DRW.timer); DRW.timer = setInterval(flush, 100);
    });
    c.addEventListener('pointermove', (e) => {
      if (!DRW.cur) return; e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (evs.length ? evs : [e])) {
        const [x, y] = cpos(c, ev); const p = DRW.cur.p; const lx = p[p.length - 2], ly = p[p.length - 1];
        if (Math.abs(x - lx) + Math.abs(y - ly) < 4) continue;
        p.push(x, y); if (DRW.pend) DRW.pend.p.push(x, y);
        ctx.strokeStyle = DRW.cur.c; ctx.lineWidth = DRW.cur.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
      }
    });
    const end = () => { if (!DRW.cur) return; flush(); DRW.cur = null; DRW.pend = null; clearInterval(DRW.timer); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end); c.addEventListener('lostpointercapture', end);
  }
  function drawHook() {
    if (!S || !S.p || !((S.phase === 'dr_draw' && S.p.isArtist) || (S.phase === 'gf_draw' && !S.p.done && !S.p.spectator))) return;
    if (DRW.seq !== S.seq) { DRW.seq = S.seq; DRW.strokes = (S.p.strokes || []).map((s) => ({ id: s.id, c: s.c, w: s.w, p: s.p.slice() })); DRW.cur = null; DRW.pend = null; }
    const c = canvasEl(); if (!c) return;
    if (!c._bound) { bindCanvas(c); redraw(); }
  }

  // ---- σύνδεση ----
  function start() {
    if (conn) conn.close();
    conn = KF.connect('/events?token=' + encodeURIComponent(token), {
      onState: (s) => {
        S = s;
        const key = s.phase + ':' + s.seq;
        if (s.seq !== lastSeq) {
          ui.pick = null; ui.decoy = null; ui.error = ''; ui.busy = false; ui.gfb = null;
          if (s.phase !== 'answer') ui.draft = '';
          const turn = ['answer', 'xf_vote', 'pr_duel', 'dk_charge', 'ks_guess', 'fn_throw', 'qz_q', 'pc_q', 'ps_poll', 'ps_q', 'cr_q', 'lr_write', 'lr_pick', 'dr_draw'].includes(s.phase) || (s.phase === 'dk_write' && s.p && s.p.role !== 'jury') || (s.phase === 'dk_vote' && s.p && !s.p.isAccused);
          if (lastSeq !== -1 && turn) { vib([30, 60, 30]); beep('chime'); }
          lastSeq = s.seq;
        }
        lastKey = key;
        if (s.me && s.me.name) LS.set('kf_name', s.me.name);
        render(); keepAwake();
      },
      onConn: (on) => { if (on) { connected = true; lostAt = 0; } else if (connected || !lostAt) { connected = false; lostAt = Date.now(); } render(); },
      heartbeat: () => KF.post('/api/hb', { token }),
      onGone: () => { token = null; LS.del('kf_token'); S = null; ui.error = 'Ξεκίνησε νέο παιχνίδι. Πάτα «Μπαίνω» για να ξανακαθίσεις.'; render(); fetch('/api/me', { cache: 'no-store' }).then((x) => x.json()).then((r) => { if (r && r.code) { ui.code = r.code; render(); } }).catch(() => {}); }
    });
  }

  // ---- ενέργειες ----
  async function send(body) {
    ui.busy = true; render();
    const r = await KF.post('/api/act', Object.assign({ token }, body));
    ui.busy = false;
    if (!r.ok) { ui.error = r.error && r.error !== 'not now' && r.error !== 'already' ? r.error : ''; if (r.status === 401) { token = null; LS.del('kf_token'); } }
    else ui.error = '';
    render();
    return r;
  }

  async function join() {
    const code = [0, 1, 2, 3].map((i) => (document.getElementById('code' + i) || {}).value || '').join('');
    const name = ((document.getElementById('name') || {}).value || '').trim();
    ui.code = code; ui.name = name;
    if (code.length < 4) { ui.error = 'Γράψε τον κωδικό με τα 4 γράμματα από την τηλεόραση.'; return render(); }
    if (!name) { ui.error = 'Γράψε το όνομά σου.'; return render(); }
    ui.busy = true; ui.error = ''; render();
    const r = await KF.post('/api/join', { code, name });
    ui.busy = false;
    if (!r.ok || !r.token) { ui.error = r.error || 'Κάτι πήγε στραβά. Δοκίμασε ξανά.'; ui.full = !!r.full; vib(80); return render(); }
    token = r.token; LS.set('kf_token', token); LS.set('kf_name', name);
    vib(15);
    start();
  }

  // ---- κοινό ----
  async function audJoin() {
    const code = [0, 1, 2, 3].map((i) => (document.getElementById('code' + i) || {}).value || '').join('') || ui.code;
    const name = ((document.getElementById('name') || {}).value || '').trim() || ui.name || 'Θεατής';
    if ((code || '').length < 4) { ui.error = 'Γράψε τον κωδικό με τα 4 γράμματα από την τηλεόραση.'; return render(); }
    ui.busy = true; render();
    const r = await KF.post('/api/join', { code, name, audience: true });
    ui.busy = false;
    if (!r.ok || !r.token) { ui.error = r.error || 'Κάτι πήγε στραβά.'; return render(); }
    ui.aud = r.token; LS.set('kf_aud', r.token); ui.error = ''; ui.full = false;
    audPing(); render();
  }
  async function audPing(emoji) {
    if (!ui.aud) return;
    const r = await KF.post('/api/aud', { token: ui.aud, emoji });
    if (r.status === 401) { ui.aud = null; LS.del('kf_aud'); return render(); }
    if (r.ok) { ui.audInfo = r; if (!emoji) render(); }
  }
  if (!token && LS.get('kf_aud')) { ui.aud = LS.get('kf_aud'); audPing(); }
  setInterval(() => { if (ui.aud && !token && !document.hidden) audPing(); }, 10000);

  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-form="join"]'); if (f) { e.preventDefault(); join(); } });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (/^code\d$/.test(t.id)) {
      t.value = t.value.slice(-1).toUpperCase();
      const i = Number(t.id.slice(4));
      if (t.value && i < 3) document.getElementById('code' + (i + 1)).focus();
      if (t.value && i === 3) document.getElementById('name').focus();
    }
    if (t.id === 'answer') {
      ui.draft = t.value;
      const c = document.getElementById('count');
      if (c && S && S.p) { c.textContent = t.value.length + '/' + S.p.max; c.style.color = t.value.length >= S.p.max * 0.9 ? '#C8553D' : ''; }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.id === 'answer' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); act('send'); }
    if (e.target.id === 'num' && e.key === 'Enter') { e.preventDefault(); act('sendnum'); }
    if (/^code\d$/.test(e.target.id) && e.key === 'Backspace' && !e.target.value) { const i = Number(e.target.id.slice(4)); if (i > 0) document.getElementById('code' + (i - 1)).focus(); }
  });

  async function act(a, v) {
    if (a === 'audjoin') return audJoin();
    if (a === 'audleave') { ui.aud = null; LS.del('kf_aud'); return render(); }
    if (a === 'aud') { vib(12); beep('pop'); ui.audBurst = (ui.audBurst || 0) + 1; audPing(v); return; }
    if (a === 'ordopen') { ui.ordOpen = true; ui.ordMsg = null; if (S && S.order) ui.ordSeen = S.order.text; vib(10); return render(); }
    if (a === 'ordclose') { ui.ordOpen = false; return render(); }
    if (a === 'odone') { vib([30, 40, 30]); beep('stamp'); const r = await send({ type: 'odone' }); ui.ordMsg = r.ok ? [true, 'Μπράβο! +300. Η επόμενη έρχεται σε λίγο.'] : [false, r.error || 'Δεν πέρασε.']; return render(); }
    if (a === 'ocatch') { vib(30); const r = await send({ type: 'ocatch', target: v }); ui.ordMsg = !r.ok ? [false, r.error || 'Δεν πέρασε.'] : r.hit ? [true, `Τον/την έπιασες! Η παραγγελία ήταν: «${r.text}». +200`] : [false, 'Λάθος! Δεν είχε τέτοια παραγγελία. −100']; beep(r.hit ? 'stamp' : 'wrong'); return render(); }
    if (a === 'crownopen') { ui.crownOpen = true; vib(10); return render(); }
    if (a === 'crownclose') { ui.crownOpen = false; return render(); }
    if (a === 'h') {
      const [action, id] = String(v || '').split(':');
      vib(15); beep('pop');
      if (action !== 'kick') ui.crownOpen = false;
      const r = await KF.post('/api/act', { token, type: 'host', action, id });
      if (!r.ok && r.error) { ui.error = r.error; vib(60); }
      return render();
    }
    if (a === 'react') {
      vib(8);
      KF.post('/api/act', { token, type: 'react', kind: v });
      return;
    }
    // ---- τραπέζια: Η Ζαβολιά, Οι Τραγιάσκες ----
    if (a === 'zshow') { ui.zshow = !ui.zshow; vib(10); return render(); }
    if (a === 'zseen') { ui.zshow = false; vib(20); beep('pop'); return send({ type: 'zseen' }); }
    if (a === 'zsel') { ui.zp = { seq: S.seq, v }; vib(10); return render(); }
    if (a === 'zgo') {
      const t = ui.zp && ui.zp.seq === S.seq ? ui.zp.v : null; if (!t) return;
      vib(25); beep('send');
      return send({ type: S.phase === 'zv_night' ? 'zpick' : (S.p && S.p.ghost ? 'zbet' : 'zvote'), target: t });
    }
    if (a === 'zteam') { vib(20); beep('pop'); return send({ type: 'zteam', team: v }); }
    if (a === 'tsel') { const n = Number(v); ui.tp = ui.tp && ui.tp.seq === S.seq && ui.tp.v === n ? null : { seq: S.seq, v: n }; vib(10); return render(); }
    if (a === 'tgo') { const c = ui.tp && ui.tp.seq === S.seq ? ui.tp.v : null; if (c === null) return; vib([30, 40, 60]); beep('stamp'); return send({ type: 'tdecl', c }); }
    if (a === 'tpass') { vib(12); beep('pop'); return send({ type: 'tpass' }); }
    // ---- τραπέζια: Το Φλιτζάνι, Το Προξενιό, Το Πανηγύρι ----
    // ---- Πάρ' τα Όλα ----
    // ---- Το Χριστουγεννιάτικο Τραπέζι ----
    if (a === 'gppick') { vib([20, 30, 20]); beep('pop'); return send({ type: 'gppick', i: Number(v) }); }
    if (a === 'kxpick') { vib(20); beep('pop'); return send({ type: 'kxpick', i: Number(v) }); }
    if (a === 'mobet') { vib(20); beep('chime'); return send({ type: 'mobet', v }); }
    if (a === 'moready') { vib(15); return send({ type: 'moready' }); }
    if (a === 'mopick') { vib([40, 30, 40]); beep(v === 'take' ? 'thud' : 'chime'); return send({ type: 'mopick', v }); }
    if (a === 'tbok') { vib(30); beep('right'); return send({ type: 'tbok', cid: Number(v) }); }
    if (a === 'tbskip') { vib(10); beep('whoosh'); return send({ type: 'tbskip', cid: Number(v) }); }
    if (a === 'tbwho') { vib(10); return send({ type: 'tbwho', id: v }); }
    if (a === 'tbbuzz') { vib([80, 40, 80]); beep('buzzer'); return send({ type: 'tbbuzz', cid: Number(v) }); }
    if (a === 'gfdone') { vib(20); beep('chime'); return send({ type: 'gfdone' }); }
    if (a === 'gfcards') { const x = document.getElementById('gfa'), y = document.getElementById('gfb'); const A1 = x ? x.value.trim() : '', B1 = y ? y.value.trim() : ''; if (A1.length < 3 || B1.length < 3) { ui.error = 'Γράψε και τις δύο κάρτες.'; return render(); } vib(20); beep('whoosh'); return send({ type: 'gfcard', a: A1, b: B1 }); }
    if (a === 'gfsel') { const [k, id] = [v.slice(0, 1), v.slice(2)]; ui.gf = ui.gf && ui.gf.seq === S.seq ? ui.gf : { seq: S.seq }; ui.gf[k === 't' ? 'to' : k] = id; ui.error = ''; vib(8); beep('tink'); return render(); }
    if (a === 'gfbuild') { const s = ui.gf && ui.gf.seq === S.seq ? ui.gf : {}; if (!s.d || !s.c || !s.to) return; vib([20, 30, 40]); beep('whoosh'); const r = await send({ type: 'gfbuild', d: s.d, c: s.c, to: s.to }); if (!r.ok) { if (/ζωγραφιά/.test(r.error || '')) s.d = null; if (/κάρτα/.test(r.error || '')) s.c = null; render(); } return; }
    if (a === 'gfvote') { vib(25); beep('pop'); return send({ type: 'gfvote', v: Number(v) }); }
    if (a === 'gfwant') { vib([40, 30, 80]); beep(v === '1' ? 'right' : 'wrong'); return send({ type: 'gfwant', v: v === '1' }); }
    if (a === 'xpcell') {
      if (ui.xplock && ui.xplock > Date.now()) return;
      const z = ui.xpz; if (!z) return;
      if (Number(v) === z.odd) { vib(15); beep('tink'); KF.xpNew(ui, S); render(); KF.post('/api/act', { token, type: 'xpok' }).catch(() => {}); return; }
      vib(120); beep('wrong'); ui.xplock = Date.now() + 900; render(); setTimeout(render, 950); return;
    }
    if (a === 'xpthrow') { vib([20, 20, 60]); beep('whoosh'); KF.post('/api/act', { token, type: 'xpthrow', to: v }).catch(() => {}); return; }
    if (a === 'mtgo') { const ta = document.getElementById('mtw'); const text = ta ? ta.value.trim() : ''; if (text.length < 2) { ui.error = 'Γράψε την ατάκα.'; return render(); } vib(20); beep('whoosh'); return send({ type: 'mtline', text }); }
    if (a === 'mtvote') { vib(25); beep('pop'); return send({ type: 'mtvote', i: Number(v) }); }
    if (a === 'mgo') {
      const inp = document.getElementById('mmg'); const text = inp ? inp.value.trim() : ''; if (!text) { if (inp) inp.focus(); return; }
      vib(15); const r = await send({ type: 'mguess', text });
      if (r.ok && r.right) { vib([40, 30, 80]); beep('stamp'); } else { beep('tink'); const el = document.getElementById('mmg'); if (el) { el.value = ''; el.focus(); } }
      return;
    }
    if (a === 'fgo') { const ta = document.getElementById('fmw'); const text = ta ? ta.value.trim() : ''; if (text.length < 4) { ui.error = 'Γράψε τη φήμη όπως τη θυμάσαι.'; return render(); } vib(20); beep('whoosh'); return send({ type: 'fwrite', text }); }
    if (a === 'dadd') {
      const max = Math.max(0, (S.p && S.p.me) || 0); const cur = ui.dmv && ui.dmv.seq === S.seq ? ui.dmv.v : 0;
      const nv = v === 'max' ? max : v === 'zero' ? 0 : Math.min(max, Math.max(0, cur + Number(v)));
      ui.dmv = { seq: S.seq, v: nv }; vib(8); beep('tink'); return render();
    }
    if (a === 'dgo') { const val = ui.dmv && ui.dmv.seq === S.seq ? ui.dmv.v : 0; vib([20, 30, 40]); beep(val ? 'chime' : 'pop'); return send({ type: 'dbid', v: val }); }
    if (a === 'pwvote') { vib(25); beep('pop'); return send({ type: 'pwvote', target: v }); }
    if (a === 'kthrow') {
      const inp = document.getElementById('kow'); const text = inp ? inp.value.trim() : '';
      if (text.length < 2) { ui.error = 'Γράψε μια λέξη πρώτα.'; vib(80); if (inp) inp.focus(); return render(); }
      vib([20, 20, 40]); beep('whoosh'); return send({ type: 'kthrow', text, to: v });
    }
    if (a === 'ysel') {
      const cur = ui.ysel && ui.ysel.seq === S.seq ? ui.ysel.ids.slice() : []; const i = cur.indexOf(v);
      if (i >= 0) cur.splice(i, 1); else if (cur.length < ((S.p && S.p.max) || 4)) cur.push(v); else { vib(60); return; }
      ui.ysel = { seq: S.seq, ids: cur }; vib(10); beep('tink'); return render();
    }
    if (a === 'ygo') { const ids = ui.ysel && ui.ysel.seq === S.seq ? ui.ysel.ids : []; if (!ids.length) return; vib([20, 30, 40]); beep('whoosh'); return send({ type: 'yplay', cards: ids }); }
    if (a === 'ydoubt') { vib([40, 30, 80]); beep('buzzer'); return send({ type: 'ydoubt' }); }
    if (a === 'pspin') { vib([20, 30, 20, 30, 60]); beep('rattle'); return send({ type: 'pspin' }); }
    if (a === 'pclaim') { vib(30); beep('stamp'); return send({ type: 'pclaim', v }); }
    if (a === 'pdoubt') { vib([40, 30, 80]); beep('buzzer'); return send({ type: 'pdoubt' }); }
    if (a === 'flv') { vib(20); beep('pop'); return send({ type: 'flv', v: v === '1' }); }
    if (a === 'flg') { vib(20); beep('pop'); return send({ type: 'flg', id: v }); }
    if (a === 'flk') { vib(20); beep('pop'); return send({ type: 'flk', key: v }); }
    if (a === 'ppk') {
      const cur = ui.pp && ui.pp.seq === S.seq ? ui.pp.keys.slice() : []; const i = cur.indexOf(v);
      if (i >= 0) cur.splice(i, 1); else if (cur.length < (S.p.keep || 1)) cur.push(v); else { cur.shift(); cur.push(v); }
      ui.pp = { seq: S.seq, keys: cur }; vib(10); return render();
    }
    if (a === 'ppgo') { const keys = ui.pp && ui.pp.seq === S.seq ? ui.pp.keys : []; vib(25); beep('send'); return send({ type: 'ppick', keys }); }
    if (a === 'psw') { vib(v === 'no' ? 40 : [20, 40, 60]); beep(v === 'no' ? 'pop' : 'stamp'); return send({ type: 'pswipe', v }); }
    if (a === 'pch') {
      const cur = ui.chem && ui.chem.seq === S.seq ? ui.chem.a.slice() : []; cur.push(Number(v)); ui.chem = { seq: S.seq, a: cur }; vib(15); beep('pop');
      if (cur.length >= (S.p.n || 5)) return send({ type: 'pchem', a: cur });
      return render();
    }
    if (a === 'pbet') { vib(20); beep('pop'); return send({ type: 'pbet', n: Number(v) }); }
    if (a === 'pten') { const ms = ui.pt && ui.pt.seq === S.seq ? performance.now() - ui.pt.t0 : null; vib([30, 40, 60]); beep('stamp'); return send({ type: 'pten', ms }); }
    if (a === 'ptap') { vib(12); beep('pop'); const r = await send({ type: 'ptap', i: Number(v) }); if (r.ok && r.right === false) vib([80, 40, 80]); return; }
    if (a === 'pplate') { vib(20); beep('pop'); return send({ type: 'pplate' }); }
    if (a === 'prope') {
      const r = ui.rope && ui.rope.seq === S.seq ? ui.rope : (ui.rope = { seq: S.seq, n: (S.p && S.p.taps) || 0, pend: 0, t: null });
      r.n++; r.pend++; vib(5);
      const el = document.getElementById('ropen'); if (el) el.textContent = r.n;
      if (!r.t) r.t = setTimeout(() => { r.t = null; const n = r.pend; r.pend = 0; if (n && token) KF.post('/api/act', { token, type: 'prope', n }); }, 250);
      return;
    }
    if (a === 'skipvote') { vib(15); beep('pop'); return KF.post('/api/act', { token, type: 'skipvote' }); }
    if (a === 'cqopen') { ui.cq = true; ui.cqMsg = ''; beep('pop'); return render(); }
    if (a === 'cqclose') { ui.cq = false; ui.cqMsg = ''; return render(); }
    if (a === 'cqkind') { ui.cqKind = v; ui.cqMsg = ''; beep('tink'); return render(); }
    if (a === 'cqsend') {
      const ta = document.getElementById('cq'); const text = ta ? ta.value.trim() : '';
      if (!text) { ui.cqMsg = 'Γράψε κάτι πρώτα.'; ui.cqOk = false; vib(60); return render(); }
      const r = await KF.post('/api/act', { token, type: 'custom', kind: ui.cqKind || 'koutso', text });
      if (r.ok) { if (ta) ta.value = ''; ui.cqMsg = 'Μπήκε στο πακέτο! Γράψε κι άλλη.'; ui.cqOk = true; vib(30); beep('right'); }
      else { ui.cqMsg = r.error || 'Κάτι δεν πήγε καλά.'; ui.cqOk = false; vib(60); }
      return render();
    }
    if (a === 'phsnd') { KF._phSnd = !KF._phSnd; try { localStorage.setItem('kf_phsnd', KF._phSnd ? '1' : '0'); } catch (e) {} beep('pop'); return render(); }
    if (a === 'kind') { ui.kind = v; vib(10); return render(); }
    if (a === 'color') { ui.color = v; vib(10); return render(); }
    if (a === 'gender') { ui.gender = v; vib(10); return render(); }
    if (a === 'sit') { const r = await send({ type: 'profile', kind: ui.kind, color: ui.color, gender: ui.gender || S.me.gender }); if (r.ok) vib([20, 40, 20]); return; }
    if (a === 'unseat') { ui.kind = S.me.kind; ui.color = S.me.color; ui.gender = S.me.gender; return send({ type: 'unseat' }); }
    if (a === 'retry') { lostAt = Date.now(); if (conn) conn.reopen(); return render(); }
    if (a === 'send') {
      const ta = document.getElementById('answer'); const text = (ta ? ta.value : ui.draft).trim();
      if (!text) { ui.error = 'Γράψε κάτι πρώτα.'; vib(60); return render(); }
      ui.draft = text;
      if (S.phase === 'dr_draw') {
        if (ta) { ta.value = ''; ta.focus(); } ui.draft = '';
        const r = await KF.post('/api/act', { token, type: 'dguess', text });
        if (r.ok && r.right) { vib([30, 50, 30, 50, 80]); beep('right'); ui.gfb = null; }
        else if (r.ok) { vib(r.near ? [20, 30, 20] : 40); beep(r.near ? 'tink' : 'pop'); ui.gfb = { text, near: !!r.near, n: (ui.gfb ? ui.gfb.n : 0) + 1 }; }
        else if (r.status !== 429 && r.error && r.error !== 'already') ui.error = r.error;
        return render();
      }
      const type = { dk_write: 'testimony', cr_q: 'herd', lr_write: 'lie' }[S.phase] || (S.p && S.p.ghostStep ? 'ghost' : 'answer');
      const r = await send({ type, text });
      if (r.ok) { vib(25); beep('send'); ui.draft = ''; if (ta) { ta.value = ''; ta.blur(); } }
      return;
    }
    if (a === 'choose') { vib(20); beep('pop'); return send({ type: S.phase === 'pc_q' ? 'pans' : 'qans', c: Number(v) }); }
    if (a === 'karf') { vib([20, 30, 60]); beep('stamp'); return send({ type: 'karf', target: v }); }
    if (a === 'poll') { vib(20); beep('pop'); return send({ type: 'poll', v: v === '1' }); }
    if (a === 'pickopt') { vib(20); beep('pop'); return send({ type: 'pickopt', key: v }); }
    if (a === 'sendnum') {
      const el = document.getElementById('num'); const val = (el ? el.value : '').trim();
      if (!/\d/.test(val)) { ui.error = 'Γράψε έναν αριθμό.'; vib(60); return render(); }
      const r = await send({ type: 'num', v: val });
      if (r.ok) { vib(25); beep('send'); if (el) el.blur(); }
      return;
    }
    if (a === 'pcol') { ui.pcol = v; vib(8); return render(); }
    if (a === 'pwid') { ui.pwid = Number(v); vib(8); return render(); }
    if (a === 'undo') { if (DRW.cur) return; const s = DRW.strokes.pop(); if (!s) return; vib(10); redraw(); queue({ type: 'stroke', op: 'undo' }); return; }
    if (a === 'clearc') { if (!DRW.strokes.length) return; vib([10, 20, 10]); DRW.strokes = []; DRW.cur = null; DRW.pend = null; redraw(); queue({ type: 'stroke', op: 'clear' }); return; }
    if (a === 'linevote') { vib(20); beep('pop'); return send({ type: 'linevote', key: v }); }
    if (a === 'pick') { ui.pick = v; vib(10); return render(); }
    if (a === 'decoy') { ui.decoy = v; vib(10); return render(); }
    if (a === 'decoysend') { vib(25); beep('send'); ui.busy = true; render(); setTimeout(() => { ui.busy = false; render(); }, 400); return KF.post('/api/act', { token, type: 'decoy' }); }
    if (a === 'castvote') {
      if (!ui.pick) return;
      const type = S.phase === 'dk_charge' ? 'charge' : S.phase === 'ks_guess' ? 'guess' : 'vote';
      const r = await send({ type, target: ui.pick });
      if (r.ok) { ui.pick = null; vib(25); beep('send'); render(); }
      return;
    }
    if (a === 'duel') { vib(20); beep('pop'); return send({ type: 'duel', side: v }); }
    if (a === 'plate') { vib([15, 30, 40]); beep('smash'); return send({ type: 'plate', entry: v }); }
    if (a === 'platereset') { vib(10); return send({ type: 'plate', op: 'reset' }); }
    if (a === 'verdict') { vib(20); beep('stamp'); return send({ type: 'verdict', v }); }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const stop = e.target.closest('[data-stop]'); if (stop && b.contains(stop)) return; // κλικ μέσα στο πάνελ, όχι στο φόντο
    e.preventDefault();
    act(b.getAttribute('data-act'), b.getAttribute('data-v'));
  });

  // Χρονόμετρα: ανανέωση κάθε μισό δευτερόλεπτο, αλλά όχι ενώ ο παίκτης γράφει (για να μην τρεμοπαίζει)
  setInterval(() => { if (S && (S.total || (!connected && lostAt))) render(); }, 500);

  // ---- εκκίνηση ----
  (async () => {
    if (token) {
      const r = await fetch('/api/me?token=' + encodeURIComponent(token), { cache: 'no-store' }).then((x) => x.json()).catch(() => null);
      if (r && r.ok) return start();
      if (r && !r.ok) { token = null; LS.del('kf_token'); if (r.code) ui.code = r.code; }
      else if (!r) { lostAt = Date.now(); return start(); }
    }
    render();
    const nameEl = document.getElementById('name');
    if (nameEl && ui.code.length === 4) nameEl.focus();
  })();
})();
