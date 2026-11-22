// Οθόνες τηλεόρασης: Το Χριστουγεννιάτικο Τραπέζι.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, H = KF.H;
  const HX = KF.HX; const { av, bg, timer, root, P } = HX;
  const C = g.KF_C;
  const { head, howCard } = KF.TX;
  const INK = '#1E130C', CREAM = '#F7F3EA', GOLD = '#F5C04A', GREEN = '#2E9C78', RED = '#B8322A';
  const nm = (p) => E(p ? p.name : '—');
  const fmt = (n) => (KF.fmt ? KF.fmt(n) : String(n));
  const txt = (S) => (HX.hot(S) ? '#FFF1F6' : CREAM);
  const big = (S, t, s, extra) => `<span class="kf-sign" style="font-size: ${s}px; line-height: 1; color: ${GOLD}; text-shadow: 0 6px 0 ${INK}; ${extra || ''}">${t}</span>`;
  const say = (S, t, s) => `<span style="font-weight: 800; font-size: ${s || 32}px; line-height: 1.2; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">${t}</span>`;
  const tick = (ok, s) => (ok ? `<span class="t4-pop" style="position: absolute; right: -6px; top: -6px; width: ${s}px; height: ${s}px; border-radius: 50%; background: ${GREEN}; border: 4px solid ${INK}; color: ${CREAM}; font-weight: 900; font-size: ${Math.round(s * 0.55)}px; display: flex; align-items: center; justify-content: center">✓</span>` : '');
  const faces = (S, ids, done, sz) => `<div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center">${ids.map((id) => { const p = P(S)[id]; if (!p) return ''; const ok = done.includes(id); return `<div style="position: relative; opacity: ${ok ? 1 : 0.5}">${av(p, sz)}${tick(ok, Math.round(sz * 0.42))}</div>`; }).join('')}</div>`;
  const seatedIds = (S) => S.players.filter((p) => p.kind).map((p) => p.id);
  const sc = document.createElement('style');
  sc.textContent = `@keyframes t5Flip{0%{transform:rotateY(90deg)}100%{transform:none}}
@keyframes t5Flash{0%{opacity:0;transform:scale(.6)}15%{opacity:1;transform:scale(1.08)}25%{transform:none}85%{opacity:1}100%{opacity:0}}
@keyframes t5Unwrap{0%{transform:none}100%{transform:translateY(-120%) rotate(-12deg);opacity:0}}
@keyframes t5UnwrapR{0%{transform:none}100%{transform:translateY(120%) rotate(10deg);opacity:0}}
@keyframes t5Splat{0%{transform:scale(1)}30%{transform:scale(.86) rotate(-6deg)}60%{transform:scale(1.06) rotate(4deg)}100%{transform:none}}
@keyframes t5Snow{0%{opacity:0}20%{opacity:1}100%{opacity:0}}
.t5-flip{animation:t5Flip .6s cubic-bezier(.3,1.4,.5,1) both}.t5-flash{animation:t5Flash 2.6s ease both}.t5-splat{animation:t5Splat .6s ease}
.kf-calm .t5-flash{animation-duration:.01s;opacity:1}`;
  document.head.appendChild(sc);

  // =====================================================================
  // ΤΟΝ ΞΕΡΕΙΣ;
  // =====================================================================
  const BLUE = '#3D63C9';
  H.kx_how = (S) => howCard(S, 'Τον ξέρεις;', [
    'Κάθε ερώτηση έχει <b>πρωταγωνιστή</b>: «Τι θα έκανε ο Λάκης αν…;»',
    'Ο πρωταγωνιστής <b>απαντά κρυφά</b> στο κινητό. Οι άλλοι <b>μαντεύουν</b> τι διάλεξε.',
    'Σωστή μαντεψιά: <b>+200</b>. Πολλές ερωτήσεις έχουν για απαντήσεις <b>ονόματα της παρέας</b>. Καλή τύχη.',
    'Αν τον μαντέψουν οι μισοί και πάνω, ο πρωταγωνιστής παίρνει <b>+300</b>. Άρα συμφέρει να λέει την αλήθεια.'
  ]);
  const kxOpt = (S, o, i, extra, inner) => { const pm = P(S); const L = ['Α', 'Β', 'Γ', 'Δ'][i];
    const body = o.id ? `<span style="display: flex; align-items: center; gap: 16px">${av(pm[o.id], 70)}<span style="font-weight: 900; font-size: 40px">${nm(pm[o.id])}</span></span>` : `<span style="font-weight: 900; font-size: ${o.t.length > 40 ? 28 : 34}px; line-height: 1.15">${E(o.t)}</span>`;
    return `<div style="position: relative; display: flex; align-items: center; gap: 18px; min-height: 100px; padding: 12px 22px; border-radius: 22px; background: ${CREAM}; color: ${INK}; border: 5px solid ${INK}; box-shadow: 0 6px 0 ${INK}; ${extra || ''}"><span class="kf-num" style="flex: none; width: 54px; height: 54px; border-radius: 50%; background: ${BLUE}; color: ${CREAM}; display: flex; align-items: center; justify-content: center; font-size: 30px">${L}</span>${body}${inner || ''}</div>`; };
  const kxLeft = (S, d) => { const s = P(S)[d.sub]; return `<div style="position: absolute; left: 110px; top: 170px; width: 360px; display: flex; flex-direction: column; align-items: center; gap: 14px">
    ${av(s, 280)}${big(S, nm(s), s && s.name.length > 9 ? 60 : 76, 'text-align: center')}${say(S, 'είναι ο πρωταγωνιστής', 26)}</div>`; };
  const kxQ = (S, d) => `<div style="position: absolute; left: 540px; top: 160px; width: 1000px"><div class="kf-card kf-marble" style="padding: 26px 34px; color: ${INK}"><span style="font-weight: 900; font-size: ${d.text.length > 70 ? 46 : 56}px; line-height: 1.1">${E(d.text)}</span></div></div>`;
  H.kx_q = (S) => { const d = S.p; const pm = P(S);
    return root(S, `${bg(S, false)}${head(S, 'ΤΟΝ ΞΕΡΕΙΣ;', `ΕΡΩΤΗΣΗ ${d.idx} ΑΠΟ ${d.count}`)}${kxLeft(S, d)}${kxQ(S, d)}
  <div style="position: absolute; left: 540px; top: 440px; width: 1000px; display: flex; flex-direction: column; gap: 16px">${d.opts.map((o, i) => kxOpt(S, o, i)).join('')}</div>
  <div style="position: absolute; left: 1600px; top: 160px; width: 260px; display: flex; flex-direction: column; align-items: center; gap: 18px">${timer(S, 200)}
    <span style="padding: 8px 16px; border-radius: 18px; background: ${d.subDone ? GREEN : 'rgba(0,0,0,.35)'}; color: ${CREAM}; font-weight: 900; font-size: 22px; text-align: center">${d.subDone ? `🤫 ${nm(pm[d.sub])} απάντησε` : `${nm(pm[d.sub])} σκέφτεται…`}</span>
    ${faces(S, seatedIds(S).filter((id) => id !== d.sub), d.done || [], 64)}</div>`); };
  H.kx_a = (S) => { const d = S.p; const pm = P(S); const r = d.res || {}; const s = pm[d.sub];
    const byOpt = (i) => Object.keys(r.guess || {}).filter((id) => r.guess[id] === i);
    let line;
    if (r.pick === null || r.pick === undefined) line = `${nm(s)} δεν απάντησε! 🙈`;
    else if (!Object.keys(r.guess || {}).length) line = 'Κανείς δεν μάντεψε…';
    else if (!r.right.length) line = `Κανείς δεν ${KF.isF && KF.isF(s) ? 'την' : 'τον'} ξέρει! 😱`;
    else if (r.subPts) line = `${r.right.length} το βρήκαν! +${d.open} ${KF.isF && KF.isF(s) ? 'στην' : 'στον'} ${nm(s)}`;
    else line = `Μόνο ${r.right.length} το βρήκαν.`;
    return root(S, `${bg(S, false)}${head(S, 'ΤΟΝ ΞΕΡΕΙΣ;', `ΕΡΩΤΗΣΗ ${d.idx} ΑΠΟ ${d.count}`)}${kxLeft(S, d)}${kxQ(S, d)}
  <div style="position: absolute; left: 540px; top: 440px; width: 1000px; display: flex; flex-direction: column; gap: 16px">${d.opts.map((o, i) => { const hit = r.pick === i; const g2 = byOpt(i);
      return kxOpt(S, o, i, hit ? `background: #FFE7A3; transform: scale(1.03); box-shadow: 0 8px 0 ${INK}, 0 0 0 8px ${GOLD}` : 'opacity: .72',
        `<span style="margin-left: auto; display: flex; gap: 6px; align-items: center">${g2.map((id) => av(pm[id], 44)).join('')}${hit ? `<span class="kf-stamp t5-flip" style="margin-left: 10px; padding: 2px 14px; border-radius: 12px; border: 5px solid ${RED}; color: ${RED}; font-weight: 900; font-size: 30px; transform: rotate(-6deg)">ΑΥΤΟ!</span>` : ''}</span>`); }).join('')}</div>
  <div style="position: absolute; left: 540px; top: 900px; width: 1300px; display: flex; flex-direction: column; gap: 6px">${say(S, line, 40)}
    ${r.lone ? say(S, `Μόνο ${nm(pm[r.lone])} έπεσε έξω. Συζητήστε. 👀`, 30) : ''}</div>`); };

  // =====================================================================
  // Η ΜΟΙΡΑΣΙΑ
  // =====================================================================
  const MCOL = '#C9962B';
  H.mo_how = (S) => howCard(S, 'Η Μοιρασιά', [
    'Δύο παίκτες, ένα <b>ταψί με λεφτά</b>. Έχουν <b>30″</b> να τα πουν <b>φωναχτά</b>, μπροστά σε όλους.',
    'Μετά πατάνε κρυφά <b>🤝 Μοιράζω</b> ή <b>💰 Τα παίρνω</b>.',
    'Και οι δύο μοιράζουν: <b>μισά-μισά</b>. Ένας τα παίρνει: <b>όλα δικά του</b>. Και οι δύο τα παίρνουν: <b>κανείς τίποτα</b>.',
    'Οι υπόλοιποι <b>ποντάρουν</b> τι θα γίνει (+200). Με μονό αριθμό, ο τελευταίος παίζει με <b>τον Παντελή</b>.'
  ]);
  const moFace = (S, id, sz) => (id === '__p' ? `<div style="width: ${sz}px; height: ${sz}px; overflow: hidden; display: flex; justify-content: center">${C.Panteli({ mode: S.mode, size: sz })}</div>` : av(P(S)[id], sz));
  const moName = (S, id) => (id === '__p' ? 'Ο Παντελής' : nm(P(S)[id]));
  const tapsi = (pot) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px">${C.Icon({ kind: 'moirasia', size: 220 })}<span class="kf-num" style="font-size: 76px; color: ${GOLD}; text-shadow: 0 5px 0 ${INK}">${fmt(pot)}</span></div>`;
  const moDuo = (S, d, mid, under) => `<div style="position: absolute; left: 110px; right: 110px; top: 230px; display: flex; align-items: center; justify-content: space-between">
    ${d.pair.map((id, i) => `<div style="width: 460px; display: flex; flex-direction: column; align-items: center; gap: 14px; ${i ? 'order: 3' : ''}">${moFace(S, id, 340)}${big(S, moName(S, id), 70, 'text-align: center')}${under ? under(id) : ''}</div>`).join('')}
    <div style="order: 2; display: flex; flex-direction: column; align-items: center; gap: 10px">${mid}</div></div>`;
  H.mo_talk = (S) => { const d = S.p; const tot = seatedIds(S).filter((id) => !d.pair.includes(id)).length;
    return root(S, `${bg(S, false)}${head(S, 'Η ΜΟΙΡΑΣΙΑ', `ΤΑΨΙ ${d.idx} ΑΠΟ ${d.count}`)}
  ${moDuo(S, d, `${tapsi(d.pot)}${big(S, 'ΜΙΛΗΣΤΕ!', 96)}${say(S, d.panteli ? 'Πείσε τον Παντελή. Αν μπορείς.' : 'Φωναχτά, μπροστά σε όλους.', 30)}`, (id) => ((d.ready || []).includes(id) ? say(S, '✓ Τα είπαμε', 26) : ''))}
  <div style="position: absolute; left: 0; right: 0; top: 880px; display: flex; justify-content: center; align-items: center; gap: 30px">${timer(S, 140)}
    ${say(S, `Οι υπόλοιποι ποντάρουν: 🤝 συμφωνία · 🗡️ προδοσία · 💥 πόλεμος &nbsp;·&nbsp; ${d.nbets || 0} / ${tot}`, 28)}</div>`); };
  H.mo_pick = (S) => { const d = S.p; const done = d.done || [];
    return root(S, `${bg(S, false)}${head(S, 'Η ΜΟΙΡΑΣΙΑ', `ΤΑΨΙ ${d.idx} ΑΠΟ ${d.count}`)}
  ${moDuo(S, d, `${tapsi(d.pot)}${big(S, 'Αποφασίζουν…', 80)}`, (id) => (id === '__p' ? say(S, '😏', 50) : done.includes(id) ? say(S, '✓ Αποφάσισε', 28) : say(S, '🤔', 50)))}
  <div style="position: absolute; left: 0; right: 0; top: 880px; display: flex; justify-content: center">${timer(S, 140)}</div>`); };
  H.mo_reveal = (S) => { const d = S.p; const pm = P(S); const r = d.res || {}; const [a, b] = d.pair;
    const card = (id, i) => { const c = r.ch[id]; return `<span class="t5-flip" style="padding: 10px 26px; border-radius: 20px; border: 5px solid ${INK}; background: ${c === 'take' ? RED : GREEN}; color: ${CREAM}; font-weight: 900; font-size: 40px; box-shadow: 0 6px 0 ${INK}; animation-delay: ${0.8 + i * 1.1}s">${c === 'take' ? '💰 ΤΑ ΠΑΙΡΝΩ' : '🤝 ΜΟΙΡΑΖΩ'}</span>`; };
    const w = r.out === 'one' ? (r.ch[a] === 'take' ? a : b) : null;
    const v = r.out === 'deal' ? ['ΣΥΜΦΩΝΙΑ!', GREEN, `${fmt(Math.floor(d.pot / 2))} ο καθένας`] : r.out === 'war' ? ['ΠΟΛΕΜΟΣ!', RED, 'Κανείς δεν παίρνει τίποτα'] : ['ΠΡΟΔΟΣΙΑ!', '#8C3B5A', `${moName(S, w)} τα πήρε όλα: ${fmt(d.pot)}`];
    return root(S, `${bg(S, false)}${head(S, 'Η ΜΟΙΡΑΣΙΑ', `ΤΑΨΙ ${d.idx} ΑΠΟ ${d.count}`)}
  ${moDuo(S, d, `<div class="t5-flip" style="animation-delay: 3s; display: flex; flex-direction: column; align-items: center; gap: 10px"><span class="kf-stamp" style="padding: 4px 26px; border-radius: 18px; border: 7px solid ${v[1]}; color: ${v[1]}; background: ${CREAM}; font-weight: 900; font-size: 74px; transform: rotate(-4deg)">${v[0]}</span>${say(S, v[2], 34)}</div>`, (id) => card(id, d.pair.indexOf(id)))}
  <div class="t5-flip" style="position: absolute; left: 0; right: 0; top: 880px; display: flex; justify-content: center; align-items: center; gap: 14px; animation-delay: 3.6s">${(r.winners || []).length ? `${say(S, `Το μάντεψαν (+${d.betPts}):`, 30)}${r.winners.map((id) => av(pm[id], 60)).join('')}` : say(S, 'Κανείς δεν το μάντεψε!', 30)}</div>`); };

  // =====================================================================
  // ΤΑΜΠΟΥ
  // =====================================================================
  H.tb_how = (S) => howCard(S, 'Ταμπού του Ρεβεγιόν', [
    'Με τη σειρά, ένας <b>περιγράφει λέξεις</b> από το κινητό του. Οι άλλοι <b>φωνάζουν</b> μαντεψιές.',
    'Απαγορεύεται να πει τη λέξη ή <b>4 απαγορευμένες λέξεις</b>. Και χειρονομίες!',
    'Ο <b>🚨 χωροφύλακας</b> βλέπει την κάρτα και πατάει τη σειρήνα αν ακούσει ταμπού: −50 ο περιγραφέας, +50 αυτός.',
    'Κάθε σωστή: <b>+150</b> στον περιγραφέα, <b>+100</b> σε όποιον το βρήκε. Δύσκολη; Πατάς <b>Πάσο</b>.'
  ]);
  H.tb_ready = (S) => { const d = S.p; const pm = P(S);
    return root(S, `${bg(S, false)}${head(S, 'ΤΑΜΠΟΥ', `ΣΕΙΡΑ ${d.idx} ΑΠΟ ${d.count}`)}
  <div style="position: absolute; left: 0; right: 0; top: 200px; display: flex; flex-direction: column; align-items: center; gap: 20px">
    ${av(pm[d.desc], 300)}${big(S, `Περιγράφει: ${nm(pm[d.desc])}`, 84)}
    <div style="display: flex; align-items: center; gap: 14px">${say(S, '🚨 Χωροφύλακας:', 36)}${d.police.map((id) => `${av(pm[id], 64)}${say(S, nm(pm[id]), 36)}`).join('')}</div>
    ${say(S, 'Όλοι οι άλλοι: φωναχτά τις μαντεψιές σας!', 32)}</div>`); };
  const tbList = (S, d) => `<div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 18px 22px; display: flex; flex-direction: column; gap: 8px; max-height: 620px; overflow: hidden">
      <span class="kf-lbl" style="font-size: 22px; letter-spacing: 3px; color: ${GREEN}">ΒΡΕΘΗΚΑΝ · ${d.found.length}</span>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">${d.found.map((f) => `<span style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 16px; background: #D4EEDF; font-weight: 900; font-size: 24px">${f.by ? av(P(S)[f.by], 30) : '✅'} ${E(f.w)}</span>`).join('') || '<span style="font-weight: 700; font-size: 22px">—</span>'}</div>
      ${d.buzzed.length ? `<span class="kf-lbl" style="font-size: 22px; letter-spacing: 3px; color: ${RED}; margin-top: 8px">ΤΑΜΠΟΥ · ${d.buzzed.length}</span><div style="display: flex; flex-wrap: wrap; gap: 8px">${d.buzzed.map((f) => `<span style="padding: 4px 14px; border-radius: 16px; background: #F8D3CB; font-weight: 900; font-size: 22px; text-decoration: line-through">${E(f.w)}</span>`).join('')}</div>` : ''}
      ${d.skipped ? `<span style="font-weight: 800; font-size: 20px; color: #6A5E50">⏭ πάσο: ${d.skipped}</span>` : ''}</div>`;
  H.tb_turn = (S) => { const d = S.p; const pm = P(S); const f = d.flash;
    let fl = '';
    if (f && f.k === 'ok') fl = `<div data-key="fl${f.n}" class="t5-flash" style="display: flex; flex-direction: column; align-items: center; gap: 8px">${big(S, '✅ ΣΩΣΤΟ!', 100)}${big(S, E(f.w), 70, `color: ${CREAM}`)}</div>`;
    else if (f && f.k === 'buzz') fl = `<div data-key="fl${f.n}" class="t5-flash" style="display: flex; flex-direction: column; align-items: center; gap: 10px"><span class="kf-stamp" style="padding: 6px 30px; border-radius: 20px; border: 8px solid ${RED}; background: ${CREAM}; color: ${RED}; font-weight: 900; font-size: 96px; transform: rotate(-5deg)">🚨 ΤΑΜΠΟΥ!</span>${say(S, `Η λέξη ήταν <b>${E(f.w)}</b> · απαγορευμένες: ${f.b.map(E).join(', ')}`, 30)}${say(S, `Τον/την έπιασε ${nm(pm[f.by])}`, 28)}</div>`;
    else if (f && f.k === 'skip') fl = `<div data-key="fl${f.n}" class="t5-flash">${big(S, '⏭ ΠΑΣΟ', 90, `color: ${CREAM}`)}</div>`;
    return root(S, `${bg(S, false)}${head(S, 'ΤΑΜΠΟΥ', `ΣΕΙΡΑ ${d.idx} ΑΠΟ ${d.count}`)}
  <div style="position: absolute; left: 110px; top: 170px; width: 380px; display: flex; flex-direction: column; align-items: center; gap: 14px">${av(pm[d.desc], 240)}${big(S, nm(pm[d.desc]), 60)}${say(S, 'περιγράφει', 28)}
    <div style="display: flex; align-items: center; gap: 10px; margin-top: 10px">${say(S, '🚨', 40)}${d.police.map((id) => av(pm[id], 56)).join('')}</div></div>
  <div style="position: absolute; left: 520px; top: 160px; width: 700px; display: flex; flex-direction: column; align-items: center; gap: 26px">${timer(S, 260)}
    <div style="display: flex; gap: 40px; align-items: baseline"><span class="kf-num" style="font-size: 120px; color: ${GOLD}; text-shadow: 0 6px 0 ${INK}">✅ ${d.found.length}</span>${d.buzzed.length ? `<span class="kf-num" style="font-size: 80px; color: #FF9A8A; text-shadow: 0 5px 0 ${INK}">🚨 ${d.buzzed.length}</span>` : ''}</div>
    <div style="min-height: 260px; display: flex; align-items: center; justify-content: center">${fl || say(S, 'Φωνάξτε!', 50)}</div></div>
  <div style="position: absolute; left: 1290px; top: 160px; width: 520px">${tbList(S, d)}</div>`); };
  H.tb_sum = (S) => { const d = S.p; const pm = P(S);
    return root(S, `${bg(S, false)}${head(S, 'ΤΑΜΠΟΥ', `ΣΕΙΡΑ ${d.idx} ΑΠΟ ${d.count}`)}
  <div style="position: absolute; left: 110px; top: 190px; width: 640px; display: flex; flex-direction: column; align-items: center; gap: 18px">${av(pm[d.desc], 260)}${big(S, nm(pm[d.desc]), 70)}
    <span class="kf-num t4-pop" style="font-size: 110px; color: ${d.pts >= 0 ? GOLD : '#FF9A8A'}; text-shadow: 0 6px 0 ${INK}">${d.pts >= 0 ? '+' : '−'}${fmt(Math.abs(d.pts))}</span></div>
  <div style="position: absolute; left: 860px; top: 170px; width: 950px">${tbList(S, d)}</div>`); };

  // =====================================================================
  // ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ
  // =====================================================================
  H.gf_how = (S) => howCard(S, 'Το Δώρο του Αιώνα', [
    '<b>Ζωγράφισε</b> ένα παράλογο χριστουγεννιάτικο δώρο. Μετά γράψε <b>2 κάρτες</b> («Χρόνια πολλά. Ελπίζω να το μισήσεις.»).',
    'Ανακατεύουμε. Παίρνεις <b>3 ξένες ζωγραφιές</b> και <b>3 ξένες κάρτες</b>, και φτιάχνεις ένα δώρο <b>ΓΙΑ κάποιον της παρέας</b>.',
    'Τα δώρα παλεύουν ανά δύο: <b>ο νικητής μένει</b>, έρχεται το επόμενο. Ψηφίζουν όλοι (εκτός από όσους τα έφτιαξαν).',
    'Κάθε νίκη: <b>+100</b> στον ζωγράφο, στον ποιητή και σε όποιον το έφτιαξε. Στο τέλος ο παραλήπτης λέει «Το θέλω» ή «Πάρ’ το πίσω».'
  ]);
  const gfWait = (S, title, sub, ids, done, extra) => root(S, `${bg(S, false)}${head(S, 'ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ', '')}
  <div style="position: absolute; left: 0; right: 0; top: 200px; display: flex; flex-direction: column; align-items: center; gap: 24px">
    <div class="kf-wiggle">${C.Icon({ kind: 'doro', size: 230 })}</div>${big(S, title, 96)}${say(S, sub, 36)}${extra || ''}</div>
  <div style="position: absolute; right: 120px; top: 150px">${timer(S, 220)}</div>
  <div style="position: absolute; left: 120px; right: 120px; top: 820px">${faces(S, ids, done, 90)}</div>`);
  H.gf_draw = (S) => gfWait(S, 'Ζωγραφίστε ένα δώρο!', 'Όσο πιο παράλογο, τόσο καλύτερα. Δεν θα ξέρει κανείς ποιος το ζωγράφισε.', seatedIds(S), S.p.done || []);
  H.gf_card = (S) => gfWait(S, 'Γράψτε 2 κάρτες!', '«Για κάποιον ξεχωριστό. Όχι και τόσο ξεχωριστό.»', seatedIds(S), S.p.done || []);
  H.gf_build = (S) => gfWait(S, 'Φτιάξτε το δώρο σας!', 'Μία ζωγραφιά + μία κάρτα + για ποιον είναι. Όλα ανακατεμένα.', seatedIds(S), S.p.done || []);
  // το δώρο: η ζωγραφιά σε κουτί με κορδέλα και η κάρτα κρεμασμένη δίπλα
  KF.giftBox = (S, gft, w, extra) => { if (!gft) return ''; const pm = P(S); const to = pm[gft.to];
    return `<div style="position: relative; width: ${w}px; ${extra || ''}">
      <div style="position: relative; padding: ${Math.round(w * 0.035)}px; border-radius: ${Math.round(w * 0.05)}px; background: ${RED}; border: 6px solid ${INK}; box-shadow: 0 10px 0 ${INK}">
        <div style="position: absolute; left: 50%; top: 0; bottom: 0; width: ${Math.round(w * 0.06)}px; transform: translateX(-50%); background: ${GOLD}; border-left: 4px solid ${INK}; border-right: 4px solid ${INK}"></div>
        <div style="position: relative; border: 5px solid ${INK}; border-radius: ${Math.round(w * 0.03)}px; overflow: hidden">${KF.drawSVG(gft.d, w - Math.round(w * 0.07) - 22)}</div>
        <span style="position: absolute; left: 50%; top: -${Math.round(w * 0.09)}px; transform: translateX(-50%); font-size: ${Math.round(w * 0.16)}px; line-height: 1">🎀</span></div>
      <div style="position: relative; margin: -14px auto 0; width: 86%; transform: rotate(-1.5deg); padding: 12px 18px; border-radius: 10px; background: #FFFDF5; border: 4px solid ${INK}; box-shadow: 0 6px 0 ${INK}; color: ${INK}">
        <span style="display: flex; align-items: center; gap: 8px; font-weight: 900; font-size: ${Math.round(w * 0.045)}px; color: ${RED}">ΓΙΑ: ${av(to, Math.round(w * 0.07))} ${nm(to)}</span>
        <span style="display: block; font-family: 'Commissioner', sans-serif; font-style: italic; font-weight: 800; font-size: ${Math.round(w * (gft.card.length > 45 ? 0.045 : 0.055))}px; line-height: 1.2">«${E(gft.card)}»</span></div></div>`; };
  H.gf_battle = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ', `ΜΑΧΗ ${d.duel} ΑΠΟ ${d.duels}`)}
  <div style="position: absolute; left: 120px; top: 190px">${KF.giftBox(S, d.a, 700)}<span class="kf-num" style="position: absolute; left: -30px; top: -40px; width: 90px; height: 90px; border-radius: 50%; background: ${GOLD}; border: 5px solid ${INK}; display: flex; align-items: center; justify-content: center; font-size: 50px; color: ${INK}">1</span>
    ${d.a.wins ? `<span style="position: absolute; right: -10px; top: -46px; padding: 6px 16px; border-radius: 20px; background: ${INK}; color: ${GOLD}; font-weight: 900; font-size: 28px">👑 ${d.a.wins} ${d.a.wins === 1 ? 'νίκη' : 'νίκες'}</span>` : ''}</div>
  <div style="position: absolute; left: 1100px; top: 190px">${KF.giftBox(S, d.b, 700)}<span class="kf-num" style="position: absolute; left: -30px; top: -40px; width: 90px; height: 90px; border-radius: 50%; background: ${GOLD}; border: 5px solid ${INK}; display: flex; align-items: center; justify-content: center; font-size: 50px; color: ${INK}">2</span></div>
  <div style="position: absolute; left: 860px; top: 380px; width: 200px; display: flex; flex-direction: column; align-items: center; gap: 16px">${big(S, 'VS', 90)}${timer(S, 170)}${say(S, `Ψήφισαν ${(d.done || []).length}`, 26)}</div>`); };
  H.gf_hit = (S) => { const d = S.p; const h = d.hit || {};
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ', `ΜΑΧΗ ${d.duel} ΑΠΟ ${d.duels}`)}
  <div style="position: absolute; left: 120px; top: 190px">${KF.giftBox(S, d.a, 760)}<span style="position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%) rotate(-8deg)"><span class="kf-stamp t5-flip" style="display: block; padding: 6px 30px; border-radius: 20px; border: 8px solid ${GREEN}; background: ${CREAM}; color: ${GREEN}; font-weight: 900; font-size: 84px; white-space: nowrap">${h.stay ? 'ΜΕΝΕΙ!' : 'ΚΕΡΔΙΖΕΙ!'}</span></span></div>
  <div style="position: absolute; left: 1180px; top: 300px; opacity: .45; filter: grayscale(.7); transform: rotate(4deg)">${KF.giftBox(S, d.b, 560)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 960px; text-align: center">${say(S, `Ψήφοι ${Math.max(...(h.n || [0, 0]))} – ${Math.min(...(h.n || [0, 0]))}`, 36)}</div>`); };
  H.gf_win = (S) => { const d = S.p; const pm = P(S); const cr = d.cr || {};
    const who = (ic, id, l) => `<span style="display: flex; align-items: center; gap: 12px; font-weight: 900; font-size: 30px">${ic} ${id ? av(pm[id], 54) : C.Panteli ? `<span style="width: 54px; height: 54px; overflow: hidden; display: inline-flex">${C.Panteli({ mode: S.mode, size: 54 })}</span>` : ''}<span><span style="font-weight: 700; font-size: 22px; opacity: .8">${l}</span><br>${id ? nm(pm[id]) : 'ο Παντελής'}</span></span>`;
    const verdict = d.want === null || d.want === undefined ? say(S, `${nm(pm[d.g && d.g.to])} αποφασίζει: το θέλει;`, 34) : d.want ? `<span class="kf-stamp t5-flip" style="padding: 6px 26px; border-radius: 18px; border: 7px solid ${GREEN}; color: ${GREEN}; background: ${CREAM}; font-weight: 900; font-size: 62px">😍 ΤΟ ΘΕΛΩ! (+${d.wantPts})</span>` : `<span class="kf-stamp t5-flip" style="padding: 6px 26px; border-radius: 18px; border: 7px solid ${RED}; color: ${RED}; background: ${CREAM}; font-weight: 900; font-size: 62px">🙅 ΠΑΡ’ ΤΟ ΠΙΣΩ!</span>`;
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ', 'ΤΟ ΔΩΡΟ ΤΗΣ ΧΡΟΝΙΑΣ')}
  <div style="position: absolute; left: 120px; top: 150px; width: 820px">
    ${KF.giftBox(S, d.g, 820)}
    <div style="position: absolute; left: 0; top: 0; width: 50%; height: 640px; background: repeating-linear-gradient(45deg, #C8302A 0 30px, #2E7A5A 30px 60px); border: 6px solid ${INK}; animation: t5Unwrap 1.2s ease-in .8s both"></div>
    <div style="position: absolute; left: 50%; top: 0; width: 50%; height: 640px; background: repeating-linear-gradient(-45deg, #C8302A 0 30px, #2E7A5A 30px 60px); border: 6px solid ${INK}; animation: t5UnwrapR 1.2s ease-in .8s both"></div>
  </div>
  <div class="t5-flip" style="position: absolute; left: 1020px; top: 170px; width: 800px; display: flex; flex-direction: column; gap: 22px; animation-delay: 2s">
    ${big(S, '🏆 Το Δώρο της Χρονιάς', 76)}
    <div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 22px 26px; display: flex; flex-direction: column; gap: 14px">${who('🎨', cr.draw, 'Ζωγραφιά')}${who('✍️', cr.card, 'Κάρτα')}${who('🎀', cr.by, `Το έφτιαξε (+${d.champ})`)}</div>
    <div>${verdict}</div></div>`); };

  // =====================================================================
  // ΧΙΟΝΟΠΟΛΕΜΟΣ
  // =====================================================================
  H.xp_how = (S) => howCard(S, 'Χιονοπόλεμος', [
    'Στο κινητό: <b>βρες το παράταιρο</b>, ξανά και ξανά. Κάθε σωστό <b>+50</b> και μία <b>χιονόμπαλα ❄</b>.',
    'Πάτα τη φατσούλα κάποιου για να του <b>πετάξεις χιονόμπαλα</b> (+25). Το κινητό του σκεπάζεται με χιόνι.',
    'Σε χτύπησαν; <b>Τρίψε την οθόνη</b> για να ξεπαγώσεις και συνέχισε.',
    'Δύο γύροι των 50″. Στον δεύτερο, <b>διπλές χιονόμπαλες</b>. Κάνε το δικό σου, χάλα των άλλων!'
  ]);
  const arena = (S, d, extra, o) => { o = o || {}; const pm = P(S); const ids = d.order || []; const n = ids.length; const sz = Math.round((n > 10 ? 110 : n > 6 ? 150 : 210) * (o.k || 1));
    const max = Math.max(5, ...ids.map((id) => (d.prog || {})[id] || 0));
    return `<div style="position: absolute; left: 110px; right: 110px; top: 160px; bottom: ${o.bottom || 140}px; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: ${o.k ? '24px 40px' : '40px 50px'}">${ids.map((id) => { const p = pm[id]; if (!p) return ''; const pr = (d.prog || {})[id] || 0; const hb = (d.hits || {})[id] || 0;
      return `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; width: ${sz + 60}px">
        <div data-xp="${id}" style="position: relative">${av(p, sz)}${hb ? `<span style="position: absolute; right: -10px; bottom: -6px; padding: 2px 10px; border-radius: 14px; background: #DCEBF7; border: 3px solid ${INK}; color: ${INK}; font-weight: 900; font-size: ${Math.round(sz * 0.16)}px">☃ ${hb}</span>` : ''}</div>
        <span style="font-weight: 900; font-size: ${Math.round(sz * 0.17)}px; color: ${txt(S)}; text-shadow: 0 2px 0 ${INK}; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(p)}</span>
        <div style="width: 100%; height: 26px; border-radius: 13px; background: rgba(0,0,0,.3); overflow: hidden"><div style="width: ${Math.round(100 * pr / max)}%; height: 100%; border-radius: 13px; background: ${GOLD}; transition: width .3s"></div></div>
        <span style="font-weight: 900; font-size: ${Math.round(sz * 0.15)}px; color: ${txt(S)}">${pr} ✓ · ${'❄'.repeat((d.balls || {})[id] || 0) || '—'}</span></div>`; }).join('')}</div>${extra || ''}`; };
  H.xp_go = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${head(S, 'ΧΙΟΝΟΠΟΛΕΜΟΣ', `ΓΥΡΟΣ ${d.round} ΑΠΟ ${d.rounds}`)}${arena(S, d, '', { k: (d.order || []).length > 5 ? 0.62 : 0.8, bottom: 340 })}
  <div style="position: absolute; left: 0; right: 0; top: 770px; display: flex; flex-direction: column; align-items: center; gap: 10px">${big(S, d.round === 2 ? 'Διπλές χιονόμπαλες! Έτοιμοι;' : 'Έτοιμοι;', 90)}${timer(S, 150)}</div>`); };
  H.xp_play = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${head(S, 'ΧΙΟΝΟΠΟΛΕΜΟΣ', `ΓΥΡΟΣ ${d.round} ΑΠΟ ${d.rounds}${d.round === 2 ? ' · ΔΙΠΛΕΣ ❄' : ''}`)}
  <div style="position: absolute; right: 110px; top: 40px">${timer(S, 140)}</div>${arena(S, d)}`); };
  H.xp_end = (S) => { const d = S.p; const pm = P(S); const r = d.res || {}; const rk = r.rk || [];
    return root(S, `${bg(S, false)}${head(S, 'ΧΙΟΝΟΠΟΛΕΜΟΣ', `ΤΕΛΟΣ ΓΥΡΟΥ ${d.round}`)}
  <div style="position: absolute; left: 260px; right: 260px; top: 180px; display: flex; flex-direction: column; gap: 14px">${rk.slice(0, 8).map((id, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 18px; padding: 10px 22px; border-radius: 26px; background: ${i === 0 ? '#FFE7A3' : CREAM}; color: ${INK}; border: 4px solid ${INK}; animation-delay: ${(i * 0.1).toFixed(1)}s">
      <span class="kf-num" style="width: 50px; font-size: 40px">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${av(pm[id], 64)}<span style="flex: 1; font-weight: 900; font-size: 34px">${nm(pm[id])}</span>
      <span style="font-weight: 800; font-size: 24px; color: #4A90C8">❄ πέταξε ${(r.thrown || {})[id] || 0} · ☃ έφαγε ${(r.hits || {})[id] || 0}</span><span class="kf-num" style="width: 120px; text-align: right; font-size: 40px; color: ${GREEN}">${(r.prog || {})[id] || 0} ✓</span></div>`).join('')}</div>`); };

  // =====================================================================
  // ΤΑ ΔΩΡΑ ΤΟΥ ΠΑΝΤΕΛΗ (ενδιάμεσο στη Βραδιά, στις γιορτές)
  // =====================================================================
  KF.GPK = { gold: ['🪙', 'Χρυσές λίρες', '+300'], mid: ['🍬', 'Κουτί λουκούμια', '+150'], coal: ['🪨', 'Κάρβουνο', '−150'], steal: ['👛', 'Πορτοφολάς', '+200 από τον πρώτο'], share: ['🍻', 'Κερνάει', '+100 σε όλους τους άλλους'] };
  const present = (i, open, k, extra) => `<div style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; ${extra || ''}">
    <div style="position: relative">${open ? `${KF.dmBox(300, true)}<span class="t4-pop" style="position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); font-size: 130px; line-height: 1">${KF.GPK[k][0]}</span>` : `${C.Icon({ kind: 'doro', size: 300 })}<span class="kf-num" style="position: absolute; right: -10px; top: -10px; width: 90px; height: 90px; border-radius: 50%; background: ${GOLD}; border: 5px solid ${INK}; display: flex; align-items: center; justify-content: center; font-size: 54px; color: ${INK}">${i + 1}</span>`}</div></div>`;
  H.gp_pick = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 0; right: 0; top: 70px; display: flex; flex-direction: column; align-items: center; gap: 8px">${big(S, '🎁 Τα δώρα του Παντελή', 96)}${say(S, 'Διάλεξε ένα δώρο στο κινητό. Ίδιο δώρο, ίδια τύχη. Ο τελευταίος κρυφοκοιτάει ένα!', 32)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 330px; display: flex; justify-content: center; gap: 120px">${[0, 1, 2].map((i) => present(i, false, null, `animation: t5Splat ${1.2 + i * 0.2}s ease-in-out infinite`)).join('')}</div>
  <div style="position: absolute; left: 0; right: 0; top: 820px; display: flex; justify-content: center; align-items: center; gap: 30px">${timer(S, 140)}${faces(S, seatedIds(S), d.done || [], 70)}</div>`); };
  H.gp_open = (S) => { const d = S.p; const pm = P(S);
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 0; right: 0; top: 70px; display: flex; justify-content: center">${big(S, '🎁 Τι είχαν μέσα;', 96)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 260px; display: flex; justify-content: center; gap: 90px">${d.ks.map((k, i) => { const who = Object.keys(d.picks || {}).filter((id) => d.picks[id] === i);
      return `<div class="t5-flip" style="width: 440px; display: flex; flex-direction: column; align-items: center; gap: 12px; animation-delay: ${(0.5 + i * 0.6).toFixed(1)}s">${present(i, true, k)}
        ${big(S, E(KF.GPK[k][1]), 56)}${say(S, KF.GPK[k][2], 32)}
        <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px">${who.map((id) => av(pm[id], 60)).join('') || say(S, 'κανείς', 26)}</div></div>`; }).join('')}</div>`); };
  // ---------- Κουτσομπολιό στις γιορτές: σαν οικογενειακό group ----------
  const baseKs = H.ks_guess;
  H.ks_guess = (S, ui) => {
    if (!S.xmas) return baseKs(S, ui);
    const d = S.p; const g = d.guessed || []; const elig = S.players.filter((p) => p.connected);
    const hh = new Date(); const tm = `0${(hh.getMinutes() % 4) + 2}:${String(hh.getSeconds()).padStart(2, '0')}`;
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 110px; top: 120px; width: 1240px; min-height: 560px; border-radius: 40px; border: 8px solid ${INK}; background: #E9DFD2; box-shadow: 0 16px 0 ${INK}; overflow: hidden; display: flex; flex-direction: column">
    <div style="flex: none; display: flex; align-items: center; gap: 18px; padding: 20px 28px; background: #2E7A5A; color: ${CREAM}">
      <span style="width: 70px; height: 70px; border-radius: 50%; background: ${CREAM}; display: flex; align-items: center; justify-content: center; font-size: 44px">🎄</span>
      <span style="display: flex; flex-direction: column"><span style="font-weight: 900; font-size: 40px">ΟΙΚΟΓΕΝΕΙΑ 🎄❤️</span><span style="font-weight: 700; font-size: 22px; opacity: .85">μαμά, μπαμπάς, θεία Ρούλα, παππούς και ${elig.length} ακόμα</span></span>
      <span class="kf-lbl" style="margin-left: auto; font-size: 24px">${d.idx} ΑΠΟ ${d.count}</span></div>
    <div style="flex: 1; padding: 30px 34px; display: flex; flex-direction: column; gap: 22px">
      <div style="align-self: flex-start; max-width: 80%; padding: 16px 22px; border-radius: 6px 26px 26px 26px; background: #FFFFFF; color: ${INK}; box-shadow: 0 3px 0 rgba(0,0,0,.15)"><span style="display: block; font-weight: 900; font-size: 22px; color: #B8336A">Θεία Ρούλα</span><span style="font-weight: 700; font-size: 34px; line-height: 1.2">${E(d.prompt)} 🙏🙏</span></div>
      <div class="t4-pop" style="align-self: flex-end; max-width: 82%; padding: 18px 24px; border-radius: 26px 6px 26px 26px; background: #D3F5C1; color: ${INK}; box-shadow: 0 3px 0 rgba(0,0,0,.15)"><span style="display: block; font-weight: 900; font-size: 22px; color: #2E7A5A">❓ Κάποιος από εσάς</span><span style="font-weight: 900; font-size: ${d.text.length > 60 ? 44 : 56}px; line-height: 1.15">${E(d.text)}</span><span style="display: block; text-align: right; font-weight: 700; font-size: 20px; color: #6A8A5A">${tm} ✓✓</span></div>
      <div style="align-self: flex-start; padding: 10px 18px; border-radius: 20px; background: #FFFFFF; color: #6A5E50; font-style: italic; font-weight: 700; font-size: 24px">η μαμά πληκτρολογεί…</div>
    </div></div>
  <div style="position: absolute; left: 1420px; top: 90px; width: 420px; display: flex; flex-direction: column; align-items: center; gap: 24px">${big(S, 'Ποιος το έστειλε;', 64, 'text-align: center')}${timer(S, 260)}
    ${say(S, `${g.length} / ${Math.max(0, elig.length - 1)} μάντεψαν`, 30)}${faces(S, S.players.map((p) => p.id), g, 60)}</div>`);
  };
  // ιπτάμενη χιονόμπαλα: από τη φατσούλα του ενός στη φατσούλα του άλλου
  KF.xpThrow = (e) => {
    const a = document.querySelector(`[data-xp="${e.from}"]`), b = document.querySelector(`[data-xp="${e.to}"]`); if (!a || !b) return;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); const s = Math.max(24, ra.width * 0.4);
    const ball = document.createElement('div');
    ball.style.cssText = `position: fixed; z-index: 90; left: ${ra.left + ra.width / 2 - s / 2}px; top: ${ra.top + ra.height / 2 - s / 2}px; width: ${s}px; height: ${s}px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFFFFF, #CFE4F5); border: 3px solid #1E130C; pointer-events: none`;
    document.body.appendChild(ball);
    const dx = rb.left - ra.left + (rb.width - ra.width) / 2, dy = rb.top - ra.top + (rb.height - ra.height) / 2;
    const anim = ball.animate([{ transform: 'translate(0,0) scale(.8)' }, { transform: `translate(${dx / 2}px, ${dy / 2 - 160}px) scale(1.2)` }, { transform: `translate(${dx}px, ${dy}px) scale(1)` }], { duration: document.body.classList.contains('kf-calm') ? 1 : 650, easing: 'ease-in' });
    anim.onfinish = () => { ball.remove(); b.classList.remove('t5-splat'); void b.offsetWidth; b.classList.add('t5-splat');
      const sp = document.createElement('div'); sp.textContent = '💥'; sp.style.cssText = `position: fixed; z-index: 91; left: ${rb.left + rb.width / 2 - s}px; top: ${rb.top + rb.height / 2 - s}px; font-size: ${s * 1.6}px; pointer-events: none; animation: t5Snow .7s ease both`;
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 700); };
  };
})(window);
