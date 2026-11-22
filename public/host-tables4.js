// Οθόνες τηλεόρασης: Παντομίμα (Βραδιά), Η Φήμη, Η Δημοπρασία.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, H = KF.H;
  const HX = KF.HX; const { av, bg, timer, root, P } = HX;
  const C = g.KF_C;
  const { head, howCard } = KF.TX;
  const INK = '#1E130C', CREAM = '#F7F3EA';
  const nm = (p) => E(p ? p.name : '—');
  const fmt = (n) => (KF.fmt ? KF.fmt(n) : String(n));
  const hot = (S) => HX.hot(S);
  const txt = (S) => (hot(S) ? '#FFF1F6' : CREAM);
  const st = document.createElement('style');
  st.textContent = `@keyframes t4In{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes t4Pop{0%{opacity:0;transform:scale(.3)}70%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:none}}
@keyframes t4Float{0%{opacity:0;transform:translateY(20px) scale(.8)}15%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
@keyframes t4Shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
.t4-in{animation:t4In .5s cubic-bezier(.2,.8,.2,1) both}.t4-pop{animation:t4Pop .55s cubic-bezier(.3,1.4,.5,1) both}.t4-shake{animation:t4Shake .5s ease-in-out infinite}
.kf-calm .t4-shake{animation:none}`;
  document.head.appendChild(st);
  const rhead = (S, extra) => `<div style="position: absolute; left: 110px; top: 54px; display: flex; gap: 16px; align-items: center">${HX.roundChip(S)}${extra ? HX.chip(S, extra, hot(S) ? '#2A0A1C' : CREAM, hot(S) ? '#FFF1F6' : INK) : ''}</div>`;

  // =====================================================================
  // ΠΑΝΤΟΜΙΜΑ
  // =====================================================================
  const RED = '#D2563A';
  const baseIntro = H.intro;
  H.intro = (S, ui) => {
    if (!S.round || S.round.type !== 'mimos') return baseIntro(S, ui);
    return root(S, `${bg(S, true)}
  <div class="kf-pop" style="position: absolute; left: 150px; top: 250px; width: 560px; height: 560px; border-radius: 50%; border: 10px solid ${INK}; box-sizing: border-box; background: repeating-conic-gradient(${RED} 0deg 10deg, #F6C2B0 10deg 20deg); box-shadow: 0 16px 0 ${INK}; display: flex; align-items: center; justify-content: center">
    <div style="width: 380px; height: 380px; border-radius: 50%; border: 10px solid ${INK}; box-sizing: border-box; background: ${CREAM}; display: flex; align-items: center; justify-content: center"><div class="kf-wiggle">${C.Icon({ kind: 'mimos', size: 290 })}</div></div></div>
  <div style="position: absolute; left: 800px; top: 220px; width: 960px; display: flex; flex-direction: column; gap: 24px">
    <span class="kf-lbl kf-drop" style="align-self: flex-start; font-size: 34px; height: 60px; padding: 0 22px; display: inline-flex; align-items: center; border-radius: 30px; border: 5px solid ${INK}; background: ${RED}; color: ${CREAM}; box-shadow: 0 6px 0 ${INK}">ΓΥΡΟΣ ${S.round.n} ΑΠΟ ${S.round.of}</span>
    <h1 class="kf-sign kf-stamp" style="margin: 0; font-size: 150px; animation-delay: .3s">Παντομίμα</h1>
    <p class="kf-rise" style="margin: 0; font-weight: 800; font-size: 46px; line-height: 1.15; color: ${hot(S) ? '#FFF1F6' : INK}; ${hot(S) ? `text-shadow: 0 3px 0 ${INK}` : ''}; animation-delay: .6s">Ένας παίζει μια λέξη χωρίς να μιλάει. Οι άλλοι γράφουν στο κινητό. Όσο πιο γρήγορα, τόσο περισσότεροι πόντοι!</p>
    <div class="kf-card kf-marble kf-rise" style="padding: 20px 28px; display: flex; flex-direction: column; gap: 8px; color: ${INK}; animation-delay: .85s"><span class="kf-lbl" style="font-size: 26px; color: ${RED}">ΑΠΑΓΟΡΕΥΕΤΑΙ</span><span style="font-weight: 800; font-size: 38px; line-height: 1.2">Να μιλάς, να γράφεις, να δείχνεις γράμματα. Μόνο κίνηση!</span></div>
  </div>`);
  };
  const step = (d) => (d.count > 1 ? `ΣΕΙΡΑ ${d.idx} / ${d.count}` : '');
  H.mm_act = (S) => { const d = S.p; const pm = P(S); const a = pm[d.actor]; const found = d.found || [];
    return root(S, `${bg(S, false)}${rhead(S, step(d))}
  <div style="position: absolute; left: 110px; top: 170px; width: 760px; display: flex; flex-direction: column; align-items: center; gap: 18px">
    <div class="t4-shake" style="transform-origin: 50% 90%">${av(a, 300)}</div>
    <span class="kf-sign" style="font-size: 84px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}; text-align: center">${nm(a)}</span>
    <span style="font-weight: 900; font-size: 38px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}; text-align: center">παίζει μια λέξη. Μαντέψτε στο κινητό!</span>
    <span style="font-weight: 800; font-size: 30px; color: ${txt(S)}; opacity: .85">🤐 Χωρίς λόγια, χωρίς γράμματα</span>
  </div>
  <div style="position: absolute; left: 960px; top: 160px">${timer(S, 300)}</div>
  <div style="position: absolute; left: 1300px; top: 170px; width: 520px; display: flex; flex-direction: column; gap: 14px">
    <div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 18px 22px; display: flex; flex-direction: column; gap: 10px">
      <span class="kf-lbl" style="font-size: 22px; letter-spacing: 3px; color: #2E9C78">ΤΟ ΒΡΗΚΑΝ · ${found.length} / ${d.n || 0}</span>
      ${found.length ? found.map((f, i) => `<span class="t4-pop" style="display: flex; align-items: center; gap: 10px; font-weight: 900; font-size: 26px">${av(pm[f.id], 46)}${nm(pm[f.id])}<span style="margin-left: auto; color: #2E9C78">+${f.pts}</span>${i === 0 ? ' 🥇' : ''}</span>`).join('') : '<span style="font-weight: 700; font-size: 24px">Κανείς ακόμα…</span>'}
    </div>
  </div>
  <div style="position: absolute; left: 960px; top: 520px; width: 860px; display: flex; flex-wrap: wrap; gap: 12px; align-content: flex-start">
    ${(d.guesses || []).slice(-10).reverse().map((x, i) => `<span class="${i === 0 ? 't4-pop' : ''}" style="display: inline-flex; align-items: center; gap: 8px; padding: 4px 18px 4px 4px; border-radius: 30px; background: rgba(255,255,255,${i === 0 ? '.95' : '.7'}); color: ${INK}; font-weight: 800; font-size: 26px; text-decoration: line-through; text-decoration-color: ${RED}">${av(pm[x.id], 40)}${E(x.g)}</span>`).join('')}
  </div>`); };
  H.mm_a = (S) => { const d = S.p; const pm = P(S); const a = pm[d.actor]; const found = d.found || [];
    return root(S, `${bg(S, false)}${rhead(S, step(d))}
  <div style="position: absolute; left: 0; right: 0; top: 170px; display: flex; flex-direction: column; align-items: center; gap: 10px">
    <span class="kf-lbl" style="font-size: 30px; letter-spacing: 4px; color: ${txt(S)}">${nm(a).toLocaleUpperCase('el')} ΕΠΑΙΖΕ</span>
    <span class="kf-sign kf-stamp" style="font-size: ${d.word && d.word.length > 18 ? 100 : 140}px; line-height: 1; color: #F5C04A; text-shadow: 0 8px 0 ${INK}; text-align: center; max-width: 1700px">${E(d.word || '')}</span>
  </div>
  <div style="position: absolute; left: 0; right: 0; top: 520px; display: flex; justify-content: center; flex-wrap: wrap; gap: 18px 24px; padding: 0 120px">
    ${found.length ? found.map((f, i) => `<div class="t4-pop" style="display: flex; align-items: center; gap: 12px; padding: 8px 22px 8px 8px; border-radius: 50px; background: ${CREAM}; color: ${INK}; animation-delay: ${(0.3 + i * 0.12).toFixed(2)}s">${av(pm[f.id], 70)}<span style="font-weight: 900; font-size: 32px">${nm(pm[f.id])}</span><span class="kf-num" style="font-size: 36px; color: #2E9C78">+${f.pts}</span></div>`).join('')
      : `<span class="kf-sign" style="font-size: 70px; color: ${txt(S)}; text-shadow: 0 5px 0 ${INK}">Κανείς δεν το βρήκε! 🙈</span>`}
  </div>
  ${found.length ? `<div class="t4-in" style="position: absolute; left: 0; right: 0; top: 820px; text-align: center; font-weight: 900; font-size: 36px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}; animation-delay: 1s">🎭 ${nm(a)}: +${d.actorPts} για την ερμηνεία</div>` : ''}`); };

  // =====================================================================
  // Η ΦΗΜΗ
  // =====================================================================
  const VIO = '#7A4FB8';
  const ftag = (d) => `ΒΗΜΑ ${d.step} ΑΠΟ ${d.steps}`;
  H.fm_how = (S) => howCard(S, 'Η Φήμη', [
    'Ο Παντελής <b>ψιθυρίζει μια φήμη</b> στον καθένα. Τη βλέπεις στο κινητό <b>για λίγα δευτερόλεπτα</b>.',
    'Μετά τη <b>γράφεις από μνήμης</b>. Τη δική σου εκδοχή τη βλέπει ο επόμενος, που την ξαναγράφει, και πάει λέγοντας.',
    'Όσο πιο πιστά τη μεταφέρεις, τόσο περισσότεροι πόντοι (<b>έως 300</b> ανά βήμα).',
    'Στο τέλος βλέπουμε <b>πού κατέληξε</b> κάθε φήμη. Και γελάμε.'
  ]);
  const whisper = (S, title, sub, extra) => root(S, `${bg(S, false)}${head(S, 'Η ΦΗΜΗ', ftag(S.p))}
  <div style="position: absolute; left: 0; right: 0; top: 230px; display: flex; flex-direction: column; align-items: center; gap: 24px">
    <span class="t4-pop" style="font-size: 160px; line-height: 1">${extra || '🤫'}</span>
    <span class="kf-sign" style="font-size: 96px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}; text-align: center">${title}</span>
    <span style="font-weight: 800; font-size: 40px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}; text-align: center; max-width: 1300px">${sub}</span>
  </div>
  <div style="position: absolute; right: 120px; top: 150px">${timer(S, 240)}</div>`);
  H.fm_peek = (S) => whisper(S, S.p.step === 1 ? 'Ο Παντελής ψιθυρίζει…' : 'Η φήμη πάει παρακάτω…', 'Κοίτα <b>τώρα</b> το κινητό σου και μάθε τη φήμη απέξω. Σε λίγο εξαφανίζεται!');
  H.fm_write = (S) => { const d = S.p; const pm = P(S); const done = d.done || [];
    return root(S, `${bg(S, false)}${head(S, 'Η ΦΗΜΗ', ftag(d))}
  <div style="position: absolute; left: 0; right: 0; top: 230px; display: flex; flex-direction: column; align-items: center; gap: 22px">
    <span style="font-size: 140px; line-height: 1">✍️</span>
    <span class="kf-sign" style="font-size: 90px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}">Γράψτε τη φήμη!</span>
    <span style="font-weight: 800; font-size: 38px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">Όπως τη θυμάστε. Λέξη προς λέξη, αν μπορείτε.</span>
  </div>
  <div style="position: absolute; right: 120px; top: 150px">${timer(S, 240)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 760px; display: flex; justify-content: center; flex-wrap: wrap; gap: 14px">
    ${S.players.filter((p) => p.kind).map((p) => { const ok = done.includes(p.id); return `<div style="position: relative; opacity: ${ok ? 1 : 0.5}">${av(p, 90)}${ok ? `<span class="t4-pop" style="position: absolute; right: -6px; top: -6px; width: 40px; height: 40px; border-radius: 50%; background: #2E9C78; border: 4px solid ${INK}; color: ${CREAM}; font-weight: 900; font-size: 22px; display: flex; align-items: center; justify-content: center">✓</span>` : ''}</div>`; }).join('')}
  </div>`); };
  H.fm_show = (S) => { const d = S.p; const pm = P(S); const ch = d.chain || []; const n = ch.length;
    const fs = n > 5 ? 28 : 32;
    return root(S, `${bg(S, false)}${head(S, 'Η ΦΗΜΗ', `ΦΗΜΗ ${d.idx} ΑΠΟ ${d.count}`)}
  <div style="position: absolute; left: 110px; right: 110px; top: 140px; bottom: 120px; display: flex; flex-direction: column; justify-content: center; gap: ${n > 5 ? 12 : 18}px">
    ${ch.map((x, i) => { const p = x.by ? pm[x.by] : null; const last = i === n - 1;
      return `<div class="t4-in" style="display: flex; align-items: center; gap: 18px; padding: ${n > 5 ? 10 : 14}px 22px; border-radius: 22px; background: ${i === 0 ? '#E5D9F6' : last ? '#FFE7A3' : CREAM}; color: ${INK}; border: 4px solid ${INK}; box-shadow: 0 5px 0 ${INK}; animation-delay: ${(i * 1.3).toFixed(1)}s">
        <span style="flex: none; width: 70px; display: flex; justify-content: center">${p ? av(p, 64) : '<span style="font-size: 52px">🤫</span>'}</span>
        <span style="flex: none; width: 170px; font-weight: 900; font-size: 22px; line-height: 1.1">${i === 0 ? 'Ο Παντελής ψιθύρισε' : nm(p)}${last && i ? '<br><span style="color: #B8322A">ΚΑΤΕΛΗΞΕ:</span>' : ''}</span>
        <span style="flex: 1; min-width: 0; font-weight: ${i === 0 || last ? 900 : 700}; font-size: ${fs}px; line-height: 1.22; ${x.skip ? 'opacity: .55' : ''}">«${E(x.text)}»${x.skip ? ' <span style="font-size: 20px">(δεν έγραψε)</span>' : ''}</span>
        ${x.by && !x.skip ? `<span class="kf-num" style="flex: none; font-size: 30px; color: #2E9C78">+${x.pts}</span>` : ''}</div>`; }).join('')}
  </div>
  <div style="position: absolute; left: 0; right: 0; bottom: 34px; display: flex; justify-content: center"><span class="t4-in" style="padding: 8px 22px; border-radius: 24px; background: rgba(0,0,0,.4); color: ${CREAM}; font-weight: 800; font-size: 24px; animation-delay: ${(n * 1.3).toFixed(1)}s">Enter ή «Συνέχεια» στο κινητό του οικοδεσπότη για την επόμενη</span></div>`); };

  // =====================================================================
  // Η ΔΗΜΟΠΡΑΣΙΑ
  // =====================================================================
  const GOLD = '#9C7A1E';
  const dtag = (d) => `ΚΟΥΤΙ ${d.lot} ΑΠΟ ${d.lots}`;
  const purse = (S, d, mark) => { const pm = P(S); const ids = (d.order || []).slice().sort((a, b) => (d.cash[b] || 0) - (d.cash[a] || 0)); const sm = ids.length > 8;
    return `<div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 16px 20px; display: flex; flex-direction: column; gap: ${sm ? 4 : 8}px">
      <span class="kf-lbl" style="font-size: 20px; letter-spacing: 3px; color: ${GOLD}">ΤΑ ΠΟΡΤΟΦΟΛΙΑ</span>
      ${ids.map((id) => { const p = pm[id]; if (!p) return ''; return `<span style="display: flex; align-items: center; gap: 10px; font-weight: 900; font-size: ${sm ? 20 : 24}px">${av(p, sm ? 34 : 44)}<span style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(p)}</span>${mark ? mark(id) : ''}<span class="kf-num" style="font-size: ${sm ? 22 : 28}px">${fmt(d.cash[id] || 0)} δρχ.</span></span>`; }).join('')}</div>`; };
  H.dm_how = (S) => howCard(S, 'Η Δημοπρασία', [
    `Ο καθένας ξεκινά με <b>${fmt(S.p.start || 1000)} δραχμές</b>. Ο Παντελής βγάζει στο σφυρί <b>κλειστά κουτιά</b>.`,
    'Κάθε κουτί κρύβει κάτι: λίρες, λαχεία, λουκούμια… ή <b>τον λογαριασμό</b>. Κάποια κάνουν και κόλπα.',
    'Σε κάθε κουτί, <b>ένας στην τύχη ξέρει</b> τι έχει μέσα. Μπορεί να σε παρασύρει. Ή να μπλοφάρει.',
    'Κρυφές προσφορές από το κινητό. Ο μεγαλύτερος πλειοδότης <b>πληρώνει</b> και το ανοίγει. Στο τέλος, <b>κάθε δραχμή = 1 πόντος</b>.'
  ]);
  H.dm_bid = (S) => { const d = S.p; const done = d.done || [];
    return root(S, `${bg(S, false)}${head(S, 'Η ΔΗΜΟΠΡΑΣΙΑ', dtag(d))}
  <div style="position: absolute; left: 110px; top: 170px; width: 1060px; display: flex; flex-direction: column; align-items: center; gap: 20px">
    <div class="t4-shake" style="animation-duration: 1.6s">${KF.dmBox(380, false)}</div>
    <span class="kf-sign" style="font-size: 88px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}">Πόσα δίνετε;</span>
    <span style="font-weight: 800; font-size: 34px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">🕵️ Κάποιος από εσάς ξέρει τι έχει μέσα…</span>
    <span style="font-weight: 900; font-size: 28px; color: ${txt(S)}; opacity: .9">Πόνταραν: ${done.length} / ${(d.order || []).length}</span>
  </div>
  <div style="position: absolute; left: 1290px; top: 150px; width: 560px; display: flex; flex-direction: column; gap: 16px">
    <div style="display: flex; align-items: center; gap: 18px">${timer(S, 150)}<span style="font-weight: 900; font-size: 34px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">Κρυφές προσφορές στο κινητό</span></div>
    ${purse(S, d, (id) => (done.includes(id) ? '<span style="color: #2E9C78">✓</span>' : ''))}
  </div>`); };
  H.dm_open = (S) => { const d = S.p; const pm = P(S); const r = d.res || {}; const b = KF.DMB[r.k] || KF.DMB.empty; const w = pm[r.win];
    const bids = Object.entries(r.bids || {}).sort((a, c) => c[1] - a[1]);
    let line = 'Κανείς δεν το ήθελε! Το κουτί γυρίζει στον Παντελή.';
    if (w) {
      if (r.k === 'steal') line = `Πήρε ${fmt(r.gain)} δρχ. από ${nm(pm[r.from])}!`;
      else if (r.k === 'share') line = 'Τα 400 δρχ. μοιράστηκαν σε όλους τους άλλους!';
      else if (r.k === 'double') line = `Οι δραχμές διπλασιάστηκαν: +${fmt(r.gain)} δρχ.!`;
      else line = `${r.gain >= 0 ? '+' : '−'}${fmt(Math.abs(r.gain))} δρχ.`;
    }
    return root(S, `${bg(S, false)}${head(S, 'Η ΔΗΜΟΠΡΑΣΙΑ', dtag(d))}
  <div style="position: absolute; left: 110px; top: 160px; width: 1060px; display: flex; flex-direction: column; align-items: center; gap: 14px">
    <div style="position: relative">${KF.dmBox(300, true, r.k)}<span class="t4-pop" style="position: absolute; left: 50%; top: 36%; transform: translate(-50%, -50%); font-size: 120px; line-height: 1; animation-delay: .4s">${b[3]}</span></div>
    <span class="kf-sign kf-stamp" style="font-size: 92px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}; animation-delay: .6s">${E(b[0])}</span>
    <span style="font-weight: 800; font-size: 32px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">${E(b[1])}</span>
    ${w ? `<div class="kf-card t4-in" style="position: relative; display: flex; align-items: center; gap: 18px; padding: 14px 26px; background: ${CREAM}; color: ${INK}; animation-delay: 1s">${av(w, 80)}<span style="display: flex; flex-direction: column"><span style="font-weight: 900; font-size: 34px">${nm(w)} το πήρε με ${fmt(r.paid)} δρχ.</span><span style="font-weight: 900; font-size: 30px; color: ${r.gain - r.paid >= 0 && r.k !== 'share' ? '#2E9C78' : '#B8322A'}">${line}</span></span></div>`
      : `<span class="kf-sign" style="font-size: 50px; color: ${txt(S)}">${line}</span>`}
  </div>
  <div style="position: absolute; left: 1290px; top: 150px; width: 560px; display: flex; flex-direction: column; gap: 16px">
    <div class="kf-card t4-in" style="position: relative; background: #FFFFFF; color: ${INK}; padding: 16px 20px; display: flex; flex-direction: column; gap: 6px; animation-delay: .3s">
      <span class="kf-lbl" style="font-size: 20px; letter-spacing: 3px; color: ${GOLD}">ΟΙ ΠΡΟΣΦΟΡΕΣ</span>
      ${bids.length ? bids.slice(0, 8).map(([id, v], i) => `<span style="display: flex; align-items: center; gap: 10px; font-weight: 900; font-size: 22px">${av(pm[id], 34)}<span style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(pm[id])}${id === r.insider ? ' 🕵️' : ''}</span><span class="kf-num" style="font-size: 26px; color: ${i === 0 && v > 0 ? '#2E9C78' : INK}">${v ? fmt(v) + ' δρχ.' : 'πάσο'}</span></span>`).join('') : '<span style="font-weight: 700; font-size: 22px">Κανείς δεν πόνταρε.</span>'}
      ${r.insider && pm[r.insider] ? `<span style="font-weight: 700; font-size: 19px; color: #6A5E50">🕵️ = ήξερε τι είχε μέσα</span>` : ''}
    </div>
    ${purse(S, d)}
  </div>`); };

  // =====================================================================
  // ΜΕΤΑΓΛΩΤΤΙΣΗ: βουβά σκετσάκια (6″, σε επανάληψη) με τον Παντελή κι έναν από την παρέα
  // =====================================================================
  const BLUE = '#2C5E8C';
  // Όλα τα σκετσάκια: 6″ σε επανάληψη. Σκηνικό 1100×600, πάτωμα από y=430, τα πόδια πατάνε στο ~576.
  const sc = document.createElement('style');
  sc.textContent = `.mt-stage *{animation-duration:6s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.mt-stage .mt-o{transform-origin:50% 100%}.mt-stage .mt-arm{transform-origin:50% 12px}
@keyframes mtSub{0%{opacity:0;transform:translateY(10px)}4%,96%{opacity:1;transform:none}100%{opacity:0}}
@keyframes mtIn{0%{transform:translateX(520px)}28%,100%{transform:none}}
@keyframes mtInStep{0%,28%{translate:0 0}4%,12%,20%{translate:0 -10px}8%,16%,24%{translate:0 0}}
@keyframes mtFade{0%,45%{opacity:0}50%,100%{opacity:1}}
/* καφές */
@keyframes mtCupHand{0%,26%{opacity:1}28%,100%{opacity:0}}
@keyframes mtCupTbl{0%,26%{opacity:0}28%,100%{opacity:1}}
@keyframes mtLeanIn{0%,32%{transform:none}42%,50%{transform:rotate(9deg) translateX(20px)}56%{transform:rotate(-16deg) translateX(-30px)}62%,100%{transform:rotate(-10deg) translateX(-22px)}}
@keyframes mtBug{0%,46%{opacity:0;transform:translateY(30px) scale(.2)}52%{opacity:1;transform:translateY(-30px) scale(1.15)}56%,64%,72%,80%,88%,96%{opacity:1;transform:translateY(-24px) rotate(-12deg)}60%,68%,76%,84%,92%,100%{opacity:1;transform:translateY(-24px) rotate(12deg)}}
@keyframes mtArmsUp{0%,52%{transform:none}58%,100%{transform:rotate(var(--r,160deg))}}
@keyframes mtShrug{0%,70%{transform:none}76%{transform:translateY(-14px)}82%{transform:none}88%{transform:translateY(-14px)}94%,100%{transform:none}}
/* δίσκος */
@keyframes mtTripP{0%{transform:translateX(520px)}36%{transform:translateX(60px)}46%{transform:translateX(0) rotate(-32deg)}56%,100%{transform:translateX(-30px) rotate(-82deg) translateY(40px)}}
@keyframes mtTray{0%,36%{opacity:1;transform:translateX(520px)}0%{transform:translateX(520px)}36%{transform:translateX(60px)}40%,100%{opacity:0;transform:translateX(30px)}}
@keyframes mtFlyA{0%,38%{opacity:0;transform:translate(60px,0)}39%{opacity:1;transform:translate(60px,0)}52%{transform:translate(-120px,-170px) rotate(-200deg)}66%,100%{opacity:1;transform:translate(-260px,240px) rotate(-380deg)}}
@keyframes mtFlyB{0%,38%{opacity:0;transform:translate(60px,0)}39%{opacity:1;transform:translate(60px,0)}54%{transform:translate(-20px,-230px) rotate(160deg)}70%,100%{opacity:1;transform:translate(-90px,250px) rotate(330deg)}}
@keyframes mtFlyC{0%,38%{opacity:0;transform:translate(60px,0)}39%{opacity:1;transform:translate(60px,0)}50%{transform:translate(110px,-150px) rotate(120deg)}64%,100%{opacity:1;transform:translate(150px,240px) rotate(260deg)}}
/* ψίθυρος */
@keyframes mtWave{0%,4%,12%,20%{transform:rotate(150deg)}8%,16%,24%{transform:rotate(120deg)}28%,100%{transform:rotate(10deg)}}
@keyframes mtStoop{0%,18%{transform:none}30%,52%{transform:rotate(-14deg) translateX(-40px)}58%{transform:rotate(-6deg) translateX(-30px)}66%{transform:rotate(30deg) translateX(10px)}76%,100%{transform:rotate(78deg) translate(-30px,-20px)}}
@keyframes mtBubble{0%,26%{opacity:0;transform:scale(.3)}32%,50%{opacity:1;transform:none}54%,100%{opacity:0;transform:scale(.9)}}
@keyframes mtStars{0%,76%{opacity:0;transform:rotate(0)}80%{opacity:1}100%{opacity:1;transform:rotate(360deg)}}
@keyframes mtWhistle{0%,80%{opacity:0;transform:translateY(10px)}86%,100%{opacity:1;transform:translateY(-12px)}}
/* τάβλι */
@keyframes mtDice{0%,55%{opacity:1}56%,100%{opacity:0}0%{transform:translate(0,-10px) rotate(0)}8%{transform:translate(40px,-80px) rotate(200deg)}16%{transform:translate(80px,0) rotate(360deg)}20%,30%{transform:translate(80px,0) rotate(360deg)}38%{transform:translate(40px,-80px) rotate(560deg)}46%,100%{transform:translate(0,0) rotate(720deg)}}
@keyframes mtRed{0%,20%{opacity:0;transform:scale(.6)}48%,100%{opacity:.75;transform:scale(1.15)}}
@keyframes mtShake{0%,30%{transform:none}34%,42%,50%{transform:translateX(-6px)}38%,46%,54%{transform:translateX(6px)}58%,100%{transform:none}}
@keyframes mtBoard{0%,56%{transform:none;opacity:1}66%{transform:translate(120px,-250px) rotate(-170deg)}78%,100%{transform:translate(330px,170px) rotate(-300deg);opacity:1}}
@keyframes mtChk{0%,56%{opacity:0;transform:none}58%{opacity:1}72%{transform:translate(var(--x1),var(--y1))}86%,100%{opacity:1;transform:translate(var(--x2),150px)}}
@keyframes mtLaugh{0%,60%{transform:none}66%,74%,82%,90%{transform:translateY(-12px) rotate(-3deg)}70%,78%,86%,94%,100%{transform:none}}
/* τηλέφωνο */
@keyframes mtFume{0%,10%{transform:none;filter:none}30%{transform:rotate(-2deg)}40%{transform:rotate(3deg) scale(1.02)}48%{transform:rotate(-3deg) scale(1.04);filter:saturate(1.5) hue-rotate(-12deg)}56%,100%{transform:scale(1.04);filter:saturate(1.8) hue-rotate(-20deg)}}
@keyframes mtSay1{0%,4%{opacity:0;transform:scale(.4)}8%,20%{opacity:1;transform:none}24%,100%{opacity:0}}
@keyframes mtSay2{0%,24%{opacity:0;transform:scale(.4)}28%,38%{opacity:1;transform:none}42%,100%{opacity:0}}
@keyframes mtSay3{0%,42%{opacity:0;transform:scale(.4)}46%,58%{opacity:1;transform:scale(1.15)}62%,100%{opacity:0}}
@keyframes mtHandset{0%,58%{transform:none;opacity:1}72%{transform:translate(-300px,-200px) rotate(-420deg)}80%{transform:translate(-560px,40px) rotate(-640deg);opacity:1}81%,100%{opacity:0}}
@keyframes mtDuck{0%,62%{transform:none}68%,82%{transform:translateY(70px)}90%,100%{transform:none}}
/* γάτα */
@keyframes mtCatRun{0%{opacity:1;transform:translateX(0)}42%,58%{opacity:1;transform:translateX(-1260px)}59%{opacity:0;transform:translateX(-1260px)}60%{opacity:0;transform:translateX(-640px) translateY(-190px)}66%,100%{opacity:1;transform:translateX(-640px) translateY(-190px)}}
@keyframes mtChaseP{0%,10%{opacity:1;transform:translateX(0)}58%{opacity:1;transform:translateX(-1260px)}59%,80%{opacity:0;transform:translateX(-1260px)}81%{opacity:1;transform:translateX(200px)}100%{opacity:1;transform:translateX(-420px)}}
@keyframes mtHop{0%,100%{translate:0 0}50%{translate:0 -16px}}
@keyframes mtPant{0%,84%{opacity:0}88%,100%{opacity:1}}
/* λογαριασμός */
@keyframes mtPat{0%,36%{transform:rotate(10deg)}40%,48%{transform:rotate(-8deg)}44%,52%{transform:rotate(14deg)}56%,100%{transform:rotate(-20deg)}}
@keyframes mtPocket{0%,55%{opacity:0;transform:scaleY(.2)}60%,100%{opacity:1;transform:none}}
@keyframes mtMoth{0%,60%{opacity:0;transform:none}64%{opacity:1}100%{opacity:1;transform:translate(160px,-250px)}}
@keyframes mtGape{0%,66%{transform:none}72%,100%{transform:translateY(-10px) scale(1.04)}}
/* χορός */
@keyframes mtClimb{0%,10%{transform:none;z-index:1}20%{transform:translate(40px,-90px) scale(.95);z-index:6}28%,100%{transform:translate(70px,-104px) scale(.9);z-index:6}}
@keyframes mtSway{0%,28%{transform:none}36%{transform:rotate(-10deg)}44%{transform:rotate(10deg)}52%{transform:rotate(-10deg) translateY(-6px)}60%{transform:rotate(10deg)}68%{transform:rotate(-12deg) translateY(-6px)}76%{transform:rotate(12deg)}84%{transform:rotate(-10deg)}92%,100%{transform:rotate(6deg)}}
@keyframes mtFlower{0%,40%{opacity:0;transform:translateY(-80px) rotate(0)}44%{opacity:1}100%{opacity:1;transform:translateY(560px) rotate(var(--r,300deg))}}
@keyframes mtPeek{0%,34%{opacity:0;transform:scale(.6)}40%,76%{opacity:1;transform:none}82%,90%{opacity:1;transform:translateY(28px)}96%,100%{opacity:1;transform:none}}
@keyframes mtLamp{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.kf-calm .mt-stage *{animation-iteration-count:1!important;animation-fill-mode:forwards}`;
  document.head.appendChild(sc);
  const A = (name, extra) => `animation-name: ${name}; ${extra || ''}`;
  // keyframes με παράμετρο «πότε»: φτιάχνονται μία φορά ανά ποσοστό
  const KD = {}; const ksc = document.createElement('style'); document.head.appendChild(ksc);
  const KA = (kind, a) => { const nm = 'mt' + kind + a; if (KD[nm]) return nm; KD[nm] = 1;
    const T = {
      Show: `@keyframes ${nm}{0%,${a}%{opacity:0;transform:scale(.4) translateY(20px)}${Math.min(100, a + 6)}%,100%{opacity:1;transform:none}}`,
      Boom: `@keyframes ${nm}{0%,${a}%{opacity:0;transform:scale(.2)}${Math.min(100, a + 3)}%{opacity:1;transform:scale(1.35)}${Math.min(100, a + 9)}%,100%{opacity:1;transform:scale(1)}}`,
      Cover: `@keyframes ${nm}{0%,${a}%{transform:none}${Math.min(100, a + 5)}%,100%{transform:rotate(var(--r,150deg))}}`
    };
    ksc.textContent += T[kind] + '\n'; return nm; };
  const E2 = (e, s) => `<span style="font-size: ${s || 90}px; line-height: 1; display: inline-block">${e}</span>`;
  const abs = (x, y, inner, st) => `<div style="position: absolute; left: ${x}px; top: ${y}px; ${st || ''}">${inner}</div>`;
  const say = (text, st, tail) => `<div style="position: relative; display: inline-block; padding: 10px 20px; border-radius: 22px; background: #FFFFFF; border: 5px solid ${INK}; font-weight: 900; font-size: 34px; line-height: 1.1; color: ${INK}; white-space: nowrap; ${st || ''}">${text}<span style="position: absolute; ${tail === 'r' ? 'right: 26px' : 'left: 26px'}; bottom: -18px; width: 26px; height: 26px; background: #FFFFFF; border-right: 5px solid ${INK}; border-bottom: 5px solid ${INK}; transform: rotate(${tail === 'r' ? 45 : 45}deg) skew(10deg, 10deg)"></span></div>`;
  // ο «πελάτης»: η φατσούλα του παίκτη πάνω σε σώμα στο χρώμα του, με χέρια και πόδια (κουτί 240×400, βάση = πέλματα)
  // o: { lArm, rArm, body, wrap, extra } = στυλ/animation για κάθε κομμάτι
  const guest = (p, o) => { o = o || {}; const col = (p && p.color) || '#888';
    const arm = (x, st) => `<div class="mt-arm" style="position: absolute; left: ${x}px; top: 136px; width: 36px; height: 128px; border-radius: 18px; background: ${col}; border: 5px solid ${INK}; box-sizing: border-box; ${st || ''}"><div style="position: absolute; left: 2px; bottom: -6px; width: 26px; height: 26px; border-radius: 50%; background: #EDB78F; border: 4px solid ${INK}; box-sizing: border-box"></div></div>`;
    return `<div class="mt-o" style="position: relative; width: 240px; height: 400px; ${o.wrap || ''}">
      <div style="position: absolute; left: 82px; top: 268px; width: 34px; height: 132px; border-radius: 10px; background: #2B2F45; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; left: 124px; top: 268px; width: 34px; height: 132px; border-radius: 10px; background: #2B2F45; border: 5px solid ${INK}; box-sizing: border-box"></div>
      ${arm(26, o.lArm)}${arm(178, o.rArm)}
      <div class="mt-o" style="position: absolute; left: 52px; top: 120px; width: 136px; height: 172px; border-radius: 60px 60px 22px 22px; background: ${col}; border: 6px solid ${INK}; box-sizing: border-box; ${o.body || ''}"></div>
      ${o.pockets ? `<div style="position: absolute; left: 34px; top: 236px; width: 172px; display: flex; justify-content: space-between; ${A('mtPocket')}; transform-origin: 50% 0"><span style="width: 34px; height: 44px; border-radius: 4px 4px 14px 14px; background: #F7F3EA; border: 4px solid ${INK}"></span><span style="width: 34px; height: 44px; border-radius: 4px 4px 14px 14px; background: #F7F3EA; border: 4px solid ${INK}"></span></div>` : ''}
      <div style="position: absolute; left: 45px; top: 0">${o.red ? `<div style="position: absolute; inset: -6px; border-radius: 50%; background: #FF3B2E; ${A('mtRed')}"></div>` : ''}<div style="position: relative">${av(p, 150)}</div></div>
      ${o.extra || ''}</div>`;
  };
  // ο Παντελής 260px: ύψος 416, κεφάλι στο (130,116)
  const pan = (S, extra) => `<div class="mt-o" style="position: relative; width: 260px; height: 416px">${C.Panteli({ mode: S.mode, size: 260 })}${extra || ''}</div>`;
  const chair = (x) => `<div style="position: absolute; left: ${x}px; top: 250px; width: 150px; height: 326px">
      <div style="position: absolute; left: 0; top: 0; width: 18px; height: 326px; border-radius: 8px; background: #8A5A2B; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; left: 132px; top: 0; width: 18px; height: 326px; border-radius: 8px; background: #8A5A2B; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; left: 6px; top: 20px; width: 138px; height: 16px; background: #A06A35; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; left: 6px; top: 64px; width: 138px; height: 16px; background: #A06A35; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; left: -6px; top: 172px; width: 162px; height: 22px; border-radius: 6px; background: #C9A15A; border: 5px solid ${INK}; box-sizing: border-box"></div></div>`;
  // τραπέζι με καρό τραπεζομάντιλο (κρύβει τα πόδια του καθιστού)
  const table = (x, w, top) => { x = x == null ? 220 : x; w = w || 520; top = top || ''; return `<div style="position: absolute; left: ${x}px; top: 396px; width: ${w}px; height: 180px; z-index: 3">
      <div style="position: absolute; left: 30px; top: 100px; width: 22px; height: 80px; background: #6B4422; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; right: 30px; top: 100px; width: 22px; height: 80px; background: #6B4422; border: 5px solid ${INK}; box-sizing: border-box"></div>
      <div style="position: absolute; left: 0; top: 0; width: ${w}px; height: 112px; border-radius: 10px 10px 18px 18px; border: 5px solid ${INK}; box-sizing: border-box; background: linear-gradient(90deg, rgba(200,85,61,.5) 50%, transparent 0) 0 0 / 40px 40px, linear-gradient(rgba(200,85,61,.5) 50%, transparent 0) 0 0 / 40px 40px, #F7F3EA"></div>${top}</div>`; };
  KF.mtScene = (S, k, starId) => {
    const p = P(S)[starId];
    const tbl = (inner) => table(220, 520, inner);
    const seat = (o) => `${chair(150)}${abs(140, 112, guest(p, o), 'z-index: 2')}`;
    const sets = {
      kafes: () => `${seat({ wrap: A('mtLeanIn'), lArm: `--r: 165deg; ${A('mtArmsUp')}`, rArm: `--r: -165deg; ${A('mtArmsUp')}`,
          extra: abs(70, -70, say('!!!', 'font-size: 46px'), `opacity: 0; ${A(KA('Show', 52))}`) })}
        ${tbl(abs(330, -66, E2('☕', 80), A('mtCupTbl')) + abs(352, -96, E2('🪳', 56), A('mtBug')))}
        ${abs(760, 160, pan(S, abs(-30, 130, E2('☕', 80), A('mtCupHand')) + abs(170, 0, E2('💧', 50), `opacity: 0; ${A(KA('Show', 72))}`)), A('mtIn') + 'z-index: 4')}`,
      diskos: () => `${seat({ lArm: `--r: 172deg; ${A(KA('Cover', 50))}`, rArm: `--r: -172deg; ${A(KA('Cover', 50))}` , extra: abs(150, -50, say('Όχι!', 'font-size: 40px'), `opacity: 0; ${A(KA('Show', 48))}`) })}
        ${tbl('')}
        ${abs(620, 540, E2('🍌', 60), 'z-index: 4; transform: rotate(-20deg)')}
        ${abs(760, 160, pan(S), A('mtTripP') + 'z-index: 5; transform-origin: 30% 100%')}
        <div style="position: absolute; left: 720px; top: 230px; width: 200px; height: 14px; border-radius: 7px; background: #B8BCC2; border: 4px solid ${INK}; z-index: 6; ${A('mtTray')}"><span style="position: absolute; left: 10px; bottom: 8px">${E2('🍺', 54)}${E2('🍷', 54)}${E2('🍽️', 54)}</span></div>
        ${abs(730, 170, E2('🍺', 60), 'z-index: 6; opacity: 0; ' + A('mtFlyA'))}${abs(790, 170, E2('🍷', 60), 'z-index: 6; opacity: 0; ' + A('mtFlyB'))}${abs(850, 170, E2('🍽️', 60), 'z-index: 6; opacity: 0; ' + A('mtFlyC'))}
        ${abs(420, 440, E2('💥', 130), `z-index: 7; opacity: 0; ${A(KA('Boom', 64))}`)}${abs(820, 420, E2('💥', 100), `z-index: 7; opacity: 0; ${A(KA('Boom', 68))}`)}`,
      psithyros: () => `${seat({ rArm: A('mtWave'), extra: abs(170, -10, E2('🎵', 54), `opacity: 0; ${A('mtWhistle')}`) })}
        ${tbl('')}
        ${abs(560, 160, pan(S, abs(70, -60, E2('‼️', 70), `opacity: 0; ${A(KA('Show', 50))}`) + `<div style="position: absolute; left: 40px; top: 30px; width: 180px; height: 70px; display: flex; justify-content: space-around; opacity: 0; ${A('mtStars')}; transform-origin: 50% 50%">${E2('💫', 46)}${E2('⭐', 40)}${E2('💫', 46)}</div>`), A('mtStoop') + 'z-index: 4; transform-origin: 40% 100%')}
        ${abs(250, 24, say('ψ ψ ψ…', '', 'l'), `z-index: 6; opacity: 0; ${A('mtBubble')}`)}`,
      tavli: () => `${seat({ red: true, wrap: A('mtShake'), lArm: `--r: 170deg; ${A(KA('Cover', 54))}`, rArm: `--r: -170deg; ${A(KA('Cover', 54))}`, extra: abs(150, -40, E2('💢', 70), `opacity: 0; ${A(KA('Show', 40))}`) })}
        ${tbl(`<div style="position: absolute; left: 120px; top: -26px; width: 260px; height: 30px; ${A('mtBoard')}; transform-origin: 50% 100%"><div style="width: 260px; height: 30px; border-radius: 6px; border: 5px solid ${INK}; box-sizing: border-box; background: #B07A3C repeating-linear-gradient(90deg, #7A4A22 0 20px, #E7C58F 20px 40px)"></div></div>
          ${abs(200, -84, E2('🎲', 46), A('mtDice'))}${abs(240, -84, E2('🎲', 46), A('mtDice', 'animation-delay: -.2s'))}
          ${[[-80, -200, -160], [40, -260, 60], [140, -180, 230], [-20, -230, -60]].map(([x1, y1, x2], i) => abs(200 + i * 20, -40, `<span style="display: block; width: 34px; height: 34px; border-radius: 50%; background: ${i % 2 ? '#F7F3EA' : '#2B2F45'}; border: 4px solid ${INK}"></span>`, `opacity: 0; --x1: ${x1}px; --y1: ${y1}px; --x2: ${x2}px; ${A('mtChk')}`)).join('')}`)}
        ${abs(790, 160, pan(S, abs(150, -30, say('Χα χα!', 'font-size: 36px', 'r'), `opacity: 0; ${A(KA('Show', 62))}`)), A('mtLaugh') + 'z-index: 4')}`,
      tilefono: () => `${seat({ wrap: A('mtDuck') })}
        ${tbl(abs(60, -66, E2('☕', 70)))}
        <div style="position: absolute; left: 820px; top: 420px; width: 240px; height: 156px; border-radius: 10px; background: #7A4A22; border: 6px solid ${INK}; box-sizing: border-box; z-index: 5"><div style="position: absolute; left: -12px; right: -12px; top: -14px; height: 26px; border-radius: 8px; background: #A06A35; border: 5px solid ${INK}"></div></div>
        ${abs(890, 352, E2('☎️', 70), 'z-index: 6')}
        ${abs(810, 150, pan(S, abs(-10, 80, E2('📞', 70), A('mtHandset'))), A('mtFume') + 'z-index: 4')}
        ${abs(600, 80, say('Ναι…', 'font-size: 32px', 'r'), `z-index: 7; opacity: 0; ${A('mtSay1')}`)}${abs(560, 70, say('ΤΙ ΕΙΠΕΣ;', 'font-size: 38px', 'r'), `z-index: 7; opacity: 0; ${A('mtSay2')}`)}${abs(500, 50, say('ΑΚΟΥΣΕ ΝΑ ΔΕΙΣ!!', 'font-size: 42px; background: #FFE2DA', 'r'), `z-index: 7; opacity: 0; ${A('mtSay3')}`)}
        ${abs(60, 300, E2('💥', 110), `z-index: 8; opacity: 0; ${A(KA('Boom', 78))}`)}`,
      gata: () => `${seat({ wrap: A('mtLaugh'), extra: abs(160, -40, say('Χα!', 'font-size: 34px'), `opacity: 0; ${A(KA('Show', 62))}`) })}
        ${tbl('')}
        ${abs(1120, 500, `<div style="${A('mtHop', 'animation-duration: .35s')}">${E2('🐈', 80)}<span style="position: absolute; left: -14px; top: 30px">${E2('🍬', 40)}</span></div>`, 'z-index: 6; ' + A('mtCatRun'))}
        ${abs(1240, 160, `<div style="${A('mtHop', 'animation-duration: .4s')}">${pan(S, abs(-60, 160, E2('🧹', 110), 'transform: rotate(-30deg)') + abs(170, 10, E2('💦', 50), `opacity: 0; ${A('mtPant')}`))}</div>`, 'z-index: 5; ' + A('mtChaseP'))}`,
      logariasmos: () => `${seat({ pockets: true, lArm: A('mtPat'), rArm: A('mtPat', 'animation-direction: reverse'), extra: abs(160, -46, say('Ε… 😅', 'font-size: 34px'), `opacity: 0; ${A(KA('Show', 72))}`) + abs(30, 230, E2('🦋', 54), `opacity: 0; ${A('mtMoth')}`) })}
        ${tbl(abs(300, -40, `<span style="display: inline-block; padding: 4px 10px; background: #FFFFFF; border: 4px solid ${INK}; border-radius: 6px; font-weight: 900; font-size: 26px; color: ${INK}">ΛΟΓ/ΣΜΟΣ</span>`, `opacity: 0; ${A(KA('Show', 26))}`))}
        ${abs(760, 160, pan(S, abs(60, -50, E2('‼️', 64), `opacity: 0; ${A(KA('Show', 64))}`)), A('mtIn') + 'z-index: 4')}`,
      xoros: () => `${chair(150)}
        ${tbl('')}
        ${abs(140, 112, guest(p, { lArm: 'transform: rotate(130deg)', rArm: 'transform: rotate(-130deg)', body: A('mtSway') }), A('mtClimb') + 'z-index: 2')}
        ${[60, 240, 420, 600, 780, 960].map((x, i) => abs(x, -60, E2(i % 2 ? '🌸' : '🌺', 50), `opacity: 0; --r: ${200 + i * 60}deg; ${A('mtFlower', `animation-delay: ${(i * 0.18).toFixed(2)}s`)}`)).join('')}
        ${abs(790, 160, pan(S, abs(66, 46, E2('🙈', 120), `opacity: 0; ${A('mtPeek')}`)), 'z-index: 4')}`
    };
    // σκηνικό: τοίχος, παράθυρο με θάλασσα, ράφι, φωτογραφία, λάμπα, ξύλινο πάτωμα
    return `<div class="mt-stage" style="position: relative; isolation: isolate; width: 1100px; height: 600px; border-radius: 30px; overflow: hidden; border: 8px solid ${INK}; box-shadow: 0 14px 0 ${INK}; background: linear-gradient(#F4E2C0 0 300px, #5E9C94 300px 430px, #9C6B3E 430px); font-family: 'Commissioner', sans-serif">
      <div style="position: absolute; left: 0; right: 0; top: 296px; height: 10px; background: #3E6F68"></div>
      <div style="position: absolute; left: 0; right: 0; top: 430px; bottom: 0; background: repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 3px, transparent 3px 120px), linear-gradient(rgba(0,0,0,.18), transparent 40%)"></div>
      <div style="position: absolute; left: 40px; top: 36px; width: 250px; height: 180px; border-radius: 10px; border: 8px solid #FFFFFF; outline: 5px solid ${INK}; overflow: hidden; background: linear-gradient(#9ED3E8 0 58%, #2F7FB5 58%)">
        <div style="position: absolute; right: 30px; top: 22px; width: 46px; height: 46px; border-radius: 50%; background: #FFD24D"></div>
        <div style="position: absolute; left: 50%; top: 0; bottom: 0; width: 8px; margin-left: -4px; background: #FFFFFF"></div>
        <div style="position: absolute; left: 30px; top: 108px; font-size: 34px">⛵</div></div>
      <div style="position: absolute; left: 420px; top: 60px; width: 110px; height: 80px; border: 6px solid #8A5A2B; outline: 4px solid ${INK}; background: #E6D2A8; display: flex; align-items: center; justify-content: center; font-size: 44px">🏛️</div>
      <div style="position: absolute; left: 600px; top: 0; width: 6px; height: 70px; background: ${INK}; transform-origin: 50% 0; ${A('mtLamp', 'animation-duration: 3s')}"><div style="position: absolute; left: -36px; top: 66px; width: 78px; height: 40px; border-radius: 40px 40px 6px 6px; background: #2F6F5E; border: 5px solid ${INK}"></div><div style="position: absolute; left: -110px; top: 104px; width: 226px; height: 200px; background: radial-gradient(ellipse at 50% 0, rgba(255,230,150,.55), rgba(255,230,150,0) 70%)"></div></div>
      <div style="position: absolute; right: 40px; top: 110px; width: 230px; height: 14px; background: #8A5A2B; border: 4px solid ${INK}"></div>
      <div style="position: absolute; right: 54px; top: 44px; display: flex; gap: 10px; align-items: flex-end">${['#2E7A5A', '#C8553D', '#E3A92B', '#2C5E8C'].map((c, i) => `<span style="width: 34px; height: ${54 + (i % 2) * 14}px; border-radius: 12px 12px 4px 4px; background: ${c}; border: 4px solid ${INK}"></span>`).join('')}</div>
      ${(sets[k] || sets.kafes)()}
      <div style="position: absolute; left: 18px; top: 14px; padding: 4px 14px; border-radius: 12px; background: rgba(0,0,0,.6); color: #FFF; font-weight: 900; font-size: 22px; letter-spacing: 2px; z-index: 9">● ΒΟΥΒΟ</div></div>`;
  };
  const speaker = (S, d) => (d.who === 'p' ? 'Ο ΠΑΝΤΕΛΗΣ' : nm(P(S)[d.star]).toLocaleUpperCase('el'));
  const subLine = (txt, extra) => `<div style="position: absolute; left: 0; right: 0; bottom: 26px; display: flex; justify-content: center; padding: 0 40px; ${extra || ''}"><span style="padding: 8px 22px; border-radius: 12px; background: rgba(0,0,0,.72); color: #FFE14D; font-weight: 900; font-size: ${txt.length > 50 ? 34 : 42}px; line-height: 1.2; text-align: center">${txt}</span></div>`;
  const stageAt = (S, d, subs) => `<div style="position: absolute; left: 110px; top: 160px">${KF.mtScene(S, d.scene, d.star)}<div style="position: absolute; inset: 0; pointer-events: none">${subs || ''}</div></div>`;
  const baseIntro2 = H.intro;
  H.intro = (S, ui) => {
    if (!S.round || S.round.type !== 'metag') return baseIntro2(S, ui);
    return root(S, `${bg(S, true)}
  <div class="kf-pop" style="position: absolute; left: 150px; top: 250px; width: 560px; height: 560px; border-radius: 50%; border: 10px solid ${INK}; box-sizing: border-box; background: repeating-conic-gradient(${BLUE} 0deg 10deg, #A9C3DE 10deg 20deg); box-shadow: 0 16px 0 ${INK}; display: flex; align-items: center; justify-content: center">
    <div style="width: 380px; height: 380px; border-radius: 50%; border: 10px solid ${INK}; box-sizing: border-box; background: ${CREAM}; display: flex; align-items: center; justify-content: center"><div class="kf-wiggle">${C.Icon({ kind: 'metag', size: 290 })}</div></div></div>
  <div style="position: absolute; left: 800px; top: 220px; width: 960px; display: flex; flex-direction: column; gap: 24px">
    <span class="kf-lbl kf-drop" style="align-self: flex-start; font-size: 34px; height: 60px; padding: 0 22px; display: inline-flex; align-items: center; border-radius: 30px; border: 5px solid ${INK}; background: ${BLUE}; color: ${CREAM}; box-shadow: 0 6px 0 ${INK}">ΓΥΡΟΣ ${S.round.n} ΑΠΟ ${S.round.of}</span>
    <h1 class="kf-sign kf-stamp" style="margin: 0; font-size: 130px; animation-delay: .3s">Μεταγλώττιση</h1>
    <p class="kf-rise" style="margin: 0; font-weight: 800; font-size: 46px; line-height: 1.15; color: ${hot(S) ? '#FFF1F6' : INK}; ${hot(S) ? `text-shadow: 0 3px 0 ${INK}` : ''}; animation-delay: .6s">Ένα βουβό σκετσάκι με τον Παντελή κι έναν από εσάς. Γράψτε την ατάκα που λείπει. Μετά βλέπουμε όλες τις εκδοχές και ψηφίζουμε.</p>
  </div>`);
  };
  H.mt_write = (S) => { const d = S.p; const done = d.done || [];
    return root(S, `${bg(S, false)}${rhead(S, d.count > 1 ? `ΣΚΗΝΗ ${d.idx} / ${d.count}` : '')}
  ${stageAt(S, d, subLine(`${speaker(S, d)}: « ✍️ … ; »`))}
  <div style="position: absolute; left: 1290px; top: 160px; width: 520px; display: flex; flex-direction: column; gap: 20px">
    <div style="display: flex; align-items: center; gap: 18px">${timer(S, 170)}<span style="font-weight: 900; font-size: 36px; line-height: 1.1; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">Τι λέει ${d.who === 'p' ? 'ο Παντελής' : nm(P(S)[d.star])};</span></div>
    <div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 18px 22px; font-weight: 800; font-size: 26px; line-height: 1.25">Γράψτε την ατάκα στο κινητό. Η καλύτερη μπαίνει στο σκετσάκι!</div>
    <div style="display: flex; flex-wrap: wrap; gap: 10px">${S.players.filter((p) => p.kind).map((p) => `<div style="position: relative; opacity: ${done.includes(p.id) ? 1 : 0.45}">${av(p, 64)}${done.includes(p.id) ? `<span style="position: absolute; right: -4px; top: -4px; width: 30px; height: 30px; border-radius: 50%; background: #2E9C78; border: 3px solid ${INK}; color: ${CREAM}; font-weight: 900; font-size: 17px; display: flex; align-items: center; justify-content: center">✓</span>` : ''}</div>`).join('')}</div>
  </div>`); };
  H.mt_show = (S) => { const d = S.p; const L = d.lines || []; const stp = d.step || 6;
    const subs = L.map((t, i) => subLine(`${speaker(S, d)}: «${E(t)}»`, `opacity: 0; animation: mtSub ${stp}s linear ${i * stp}s 1 both;`)).join('');
    return root(S, `${bg(S, false)}${rhead(S, d.count > 1 ? `ΣΚΗΝΗ ${d.idx} / ${d.count}` : '')}
  ${stageAt(S, d, subs)}
  <div style="position: absolute; left: 1290px; top: 170px; width: 520px; display: flex; flex-direction: column; gap: 18px">
    <span class="kf-sign" style="font-size: 72px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}">Πάμε από την αρχή!</span>
    <span style="font-weight: 800; font-size: 30px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">Κάθε εκδοχή μία φορά. Θυμηθείτε την καλύτερη: σε λίγο ψηφίζουμε.</span>
    <div style="display: flex; gap: 8px">${L.map((_, i) => `<span style="width: 34px; height: 34px; border-radius: 50%; border: 4px solid ${INK}; background: ${CREAM}; color: ${INK}; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; animation: mtSub ${stp}s linear ${i * stp}s 1 both; opacity: .35">${i + 1}</span>`).join('')}</div>
  </div>`); };
  H.mt_vote = (S) => { const d = S.p; const L = d.lines || []; const done = d.done || [];
    return root(S, `${bg(S, false)}${rhead(S, 'ΨΗΦΙΣΤΕ ΣΤΟ ΚΙΝΗΤΟ')}
  <div style="position: absolute; right: 110px; top: 40px">${timer(S, 150)}</div>
  <div style="position: absolute; left: 110px; right: 110px; top: 210px; display: grid; grid-template-columns: repeat(${L.length > 4 ? 2 : 1}, minmax(0, 1fr)); gap: 16px 24px">
    ${L.map((t, i) => `<div class="t4-in" style="display: flex; align-items: center; gap: 18px; padding: 14px 22px; border-radius: 20px; background: ${CREAM}; color: ${INK}; border: 4px solid ${INK}; box-shadow: 0 5px 0 ${INK}; animation-delay: ${(i * 0.08).toFixed(2)}s"><span class="kf-num" style="flex: none; font-size: 40px; color: ${BLUE}">${i + 1}</span><span style="font-weight: 900; font-size: ${L.length > 6 ? 26 : 32}px; line-height: 1.2">«${E(t)}»</span></div>`).join('')}
  </div>
  <div style="position: absolute; left: 0; right: 0; bottom: 40px; text-align: center; font-weight: 900; font-size: 30px; color: ${txt(S)}; text-shadow: 0 3px 0 ${INK}">Ψήφισαν ${done.length} / ${S.players.filter((p) => p.kind).length}</div>`); };
  H.mt_res = (S) => { const d = S.p; const pm = P(S); const rows = (d.res && d.res.rows) || []; const win = rows[0] && rows[0].n ? rows[0] : null;
    return root(S, `${bg(S, false)}${rhead(S, 'Η ΚΑΛΥΤΕΡΗ ΜΕΤΑΓΛΩΤΤΙΣΗ')}
  ${win ? stageAt(S, d, subLine(`${speaker(S, d)}: «${E(win.text)}»`)) : ''}
  <div style="position: absolute; left: ${win ? 1290 : 110}px; right: 110px; top: 160px; display: flex; flex-direction: column; gap: 10px">
    ${rows.slice(0, 7).map((x, i) => `<div class="t4-in" style="display: flex; align-items: center; gap: 12px; padding: 8px 14px; border-radius: 16px; background: ${i === 0 && x.n ? '#FFE7A3' : CREAM}; color: ${INK}; border: 3px solid ${INK}; animation-delay: ${(0.2 + i * 0.12).toFixed(2)}s">${av(pm[x.id], 58)}<span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-weight: 900; font-size: 24px">${nm(pm[x.id])}</span><span style="font-weight: 700; font-size: 23px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical">«${E(x.text)}»</span></span><span class="kf-num" style="flex: none; font-size: 28px; color: #2E9C78">${x.n ? '+' + x.n * (d.per || 200) : ''}</span></div>`).join('')}
  </div>`); };
})(window);
