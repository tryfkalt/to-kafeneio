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
})(window);
