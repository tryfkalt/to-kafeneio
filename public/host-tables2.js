// Οθόνες τηλεόρασης: Το Φλιτζάνι, Το Προξενιό, Το Πανηγύρι.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, H = KF.H;
  const { av, bg, timer, root, P } = KF.HX;
  const { pts, head, nextBtn, howCard } = KF.TX;
  const INK = '#1E130C', CREAM = '#F7F3EA';

  const st = document.createElement('style');
  st.textContent = `@keyframes t2in{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}
@keyframes t2out{to{opacity:0}}
@keyframes t2flash{0%{opacity:0;transform:scale(.5)}15%{opacity:1;transform:scale(1)}80%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.8)}}
@keyframes t2drop{0%{transform:translateY(-700px) rotate(-40deg)}70%{transform:translateY(0) rotate(8deg)}100%{transform:translateY(0) rotate(0)}}
@keyframes t2pulse{0%,100%{opacity:.35}50%{opacity:1}}`;
  document.head.appendChild(st);

  const nm = (p) => E(p ? p.name : '—');
  const box = (x, y, w, h, inner, style) => `<div class="kf-card" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; ${h ? `height: ${h}px;` : ''} box-sizing: border-box; background: ${CREAM}; color: ${INK}; ${style || ''}">${inner}</div>`;
  const cap = (t, c) => `<span class="kf-lbl" style="font-size: 26px; letter-spacing: 2px; color: ${c || '#5B4636'}">${t}</span>`;
  const tag = (p, size) => `<span style="display: inline-flex; align-items: center; gap: 10px; padding: 4px 16px 4px 4px; border-radius: 40px; border: 4px solid ${INK}; background: #FFFFFF; color: ${INK}; font-weight: 900; font-size: ${size || 30}px; white-space: nowrap">${av(p, (size || 30) + 22)}${nm(p)}</span>`;
  // ποιοι τελείωσαν: όλοι οι παίκτες, οι έτοιμοι με ✓
  const who = (S, ids, done, size) => { const pm = P(S); return `<div style="display: flex; flex-wrap: wrap; gap: 12px">${ids.map((id) => { const ok = done.includes(id); return pm[id] ? `<div style="position: relative; opacity: ${ok ? 1 : 0.4}">${av(pm[id], size || 76)}${ok ? `<span style="position: absolute; right: -6px; bottom: -6px; width: 32px; height: 32px; border-radius: 50%; border: 3px solid ${INK}; background: #9ED3BE; font-weight: 900; font-size: 20px; display: flex; align-items: center; justify-content: center">✓</span>` : ''}</div>` : ''; }).join('')}</div>`; };
  const seated = (S) => S.players.filter((p) => p.kind && p.connected !== false).map((p) => p.id);
  // δεξιά στήλη: ρολόι, οδηγία, ποιοι τελείωσαν
  const side = (S, title, text, extra) => `<div style="position: absolute; left: 1290px; top: 150px; width: 550px; display: flex; flex-direction: column; gap: 18px">
      <div style="display: flex; align-items: center; gap: 20px">${S.hold ? '' : timer(S, 170)}<span style="font-weight: 900; font-size: 44px; line-height: 1.05; color: ${CREAM}; text-shadow: 0 4px 0 ${INK}">${title}</span></div>
      ${text ? `<div class="kf-card" style="background: #1B2C55; color: ${CREAM}; padding: 16px 22px; display: flex; flex-direction: column; gap: 4px">${cap('ΣΤΟ ΚΙΝΗΤΟ', '#F5C04A')}<span style="font-weight: 800; font-size: 31px; line-height: 1.2">${text}</span></div>` : ''}
      ${extra || ''}</div>`;
  const fit = (t, big, small, at) => (String(t).length > (at || 80) ? small : big);

  // =====================================================================
  // ΤΟ ΦΛΙΤΖΑΝΙ
  // =====================================================================
  const sym = (i, w) => { const s = KF.SYMS[i] || KF.SYMS[0]; return `<div class="kf-pop" style="width: ${w}px; box-sizing: border-box; padding: 16px 10px; border-radius: 26px; border: 5px solid ${INK}; background: #FFFFFF; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center">
      <span style="font-size: ${Math.round(w * 0.42)}px; line-height: 1.15">${s[0]}</span><span style="font-weight: 900; font-size: ${Math.round(w * 0.13)}px; line-height: 1">${s[1]}</span><span style="font-weight: 700; font-size: ${Math.round(w * 0.095)}px; color: #6A4FC0">σημαίνει: ${s[2]}</span></div>`; };
  const syms = (d, w) => `<div style="display: flex; gap: 24px; justify-content: center">${(d.syms || []).map((i) => sym(i, w)).join('')}</div>`;
  H.fl_how = (S) => howCard(S, 'Το Φλιτζάνι', [
    'Στο κινητό σου βγαίνει <b>ένας φίλος</b> και <b>τρία σύμβολα</b> από το φλιτζάνι του.',
    'Γράψε τι βλέπεις στο μέλλον του. Όσο πιο αστείο, τόσο καλύτερα!',
    'Κάθε προφητεία βγαίνει στην οθόνη <b>χωρίς όνομα</b>. Ο φίλος λέει αν «θα του συμβεί». Οι άλλοι μαντεύουν <b>ποιος την έγραψε</b>.',
    'Πόντοι: <b>+500</b> αν ο φίλος πει «θα μου συμβεί», <b>+200</b> αν βρεις ποιος έγραψε, <b>+100</b> για κάθε παίκτη που ξεγέλασες.'
  ]);
  const flWrite = (S, title, text) => {
    const d = S.p;
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΦΛΙΤΖΑΝΙ', title)}
  ${box(80, 150, 1160, 850, `<span style="font-weight: 900; font-size: 50px; line-height: 1.1; text-align: center">Το φλιτζάνι γύρισε. Βγήκαν τρία σύμβολα:</span>
    ${syms(d, 320)}
    <span style="font-weight: 700; font-size: 34px; line-height: 1.2; text-align: center; color: #3B2A1E">${text}</span>`, 'padding: 36px 40px; display: flex; flex-direction: column; justify-content: space-evenly; gap: 20px')}
  ${side(S, 'Γράφουν…', 'Γράψε την προφητεία σου και πάτα «Στείλ\' το».', who(S, seated(S), d.done || []))}`);
  };
  H.fl_write = (S) => flWrite(S, S.p.rounds > 1 ? `ΓΥΡΟΣ ${S.p.round} ΑΠΟ ${S.p.rounds}` : 'ΟΙ ΠΡΟΦΗΤΕΙΕΣ', 'Στο κινητό σου γράφει <b>για ποιον φίλο</b> διαβάζεις το φλιτζάνι. Γράψε το μέλλον του με όποια σύμβολα θες.');
  H.fl_gwrite = (S) => flWrite(S, 'ΤΟ ΦΛΙΤΖΑΝΙ ΤΗΣ ΠΑΡΕΑΣ', 'Τελευταίο φλιτζάνι: γράψε το μέλλον <b>όλης της παρέας</b>. Μετά ψηφίζετε την καλύτερη προφητεία.');
  const fortune = (S, d, stamp) => { const p = P(S)[d.s];
    return box(80, 150, 1160, 850, `<div style="display: flex; align-items: center; gap: 22px">${av(p, 130)}<div style="display: flex; flex-direction: column">${cap(`ΠΡΟΦΗΤΕΙΑ ${d.idx} ΑΠΟ ${d.count}`, '#6A4FC0')}<span style="font-weight: 900; font-size: 54px; line-height: 1.05">Η καφετζού λέει για ${E(KF.ton(p))}:</span></div></div>
    <div style="position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 20px 30px; border-radius: 30px; border: 5px solid ${INK}; background: #FFFFFF">
      <span style="font-weight: 800; font-size: ${fit(d.text, 66, 50)}px; line-height: 1.2; text-align: center">«${E(d.text)}»</span>${stamp || ''}</div>
    <div style="display: flex; gap: 14px; justify-content: center">${(d.syms || []).map((i) => `<span style="font-weight: 800; font-size: 26px; padding: 4px 14px; border-radius: 20px; border: 3px solid ${INK}; background: #E9E0FF">${KF.SYMS[i][0]} ${KF.SYMS[i][1]} = ${KF.SYMS[i][2]}</span>`).join('')}</div>`, 'padding: 30px 36px; display: flex; flex-direction: column; gap: 22px'); };
  H.fl_read = (S) => { const d = S.p; const p = P(S)[d.s];
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΦΛΙΤΖΑΝΙ', 'ΠΟΙΟΣ ΤΟ ΕΓΡΑΨΕ;')}${fortune(S, d)}
  ${side(S, 'Ψηφίζουν…', `<b>${nm(p)}:</b> θα σου συμβεί;<br><b>Οι υπόλοιποι:</b> ποιος το έγραψε;`, `<span style="align-self: flex-start; font-weight: 800; font-size: 30px; padding: 4px 18px; border-radius: 20px; background: rgba(30,19,12,.72); color: ${CREAM}">Απάντησαν ${(d.done || []).length}</span>`)}`); };
  H.fl_reveal = (S) => { const d = S.p; const pm = P(S); const r = d.res; const a = pm[d.a];
    const stamp = `<span class="kf-stamp" style="position: absolute; right: 24px; bottom: 18px; transform: rotate(-7deg); font-weight: 900; font-size: 40px; padding: 4px 18px; border-radius: 14px; border: 6px solid ${r.verdict === true ? '#2E7A5A' : '#A8412C'}; color: ${r.verdict === true ? '#2E7A5A' : '#A8412C'}; background: rgba(255,255,255,.9)">${r.verdict === true ? 'ΘΑ ΜΟΥ ΣΥΜΒΕΙ!' : r.verdict === false ? 'ΟΥΤΕ ΣΤΟΝ ΥΠΝΟ ΜΟΥ' : 'ΔΕΝ ΑΠΑΝΤΗΣΕ'}</span>`;
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΦΛΙΤΖΑΝΙ', 'Η ΑΠΟΚΑΛΥΨΗ')}${fortune(S, d, stamp)}
  ${side(S, '', '', `<div class="kf-card kf-rise" style="color: #1E130C; background: #FFFFFF; padding: 16px 22px; display: flex; flex-direction: column; gap: 10px; animation-delay: .5s">${cap('ΤΟ ΕΓΡΑΨΕ')}<div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap">${tag(a, 36)}${r.gain[d.a] ? pts(r.gain[d.a]) : ''}</div>
      <span style="font-weight: 700; font-size: 26px; line-height: 1.2; color: #3B2A1E">${r.verdict === true ? '+500 γιατί «θα συμβεί». ' : ''}${r.fooled ? `+${r.fooled * 100} γιατί ξεγέλασε ${r.fooled === 1 ? 'έναν' : r.fooled}.` : ''}</span></div>
    <div class="kf-card kf-rise" style="color: #1E130C; background: #CFE8D8; padding: 16px 22px; display: flex; flex-direction: column; gap: 10px; animation-delay: 1s">${cap('ΤΟ ΒΡΗΚΑΝ (+200)')}${r.right.length ? `<div style="display: flex; flex-wrap: wrap; gap: 8px">${r.right.map((id) => tag(pm[id], 26)).join('')}</div>` : '<span style="font-weight: 800; font-size: 30px">Κανείς!</span>'}</div>
    ${nextBtn(S, d.idx < d.count ? 'Επόμενη προφητεία' : 'Συνέχεια')}`)}`); };
  H.fl_gvote = (S) => { const d = S.p; const n = d.opts.length; const cols = n <= 4 ? 2 : 3; const fs = n <= 4 ? 40 : n <= 9 ? 32 : 24;
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΦΛΙΤΖΑΝΙ ΤΗΣ ΠΑΡΕΑΣ', 'ΨΗΦΙΣΤΕ ΤΗΝ ΚΑΛΥΤΕΡΗ')}
  <div style="position: absolute; left: 80px; top: 150px; width: 1180px; height: 860px; display: grid; grid-template-columns: repeat(${cols}, 1fr); grid-auto-rows: 1fr; gap: 16px">
    ${d.opts.map((o, i) => `<div class="kf-card kf-rise" style="color: #1E130C; background: #FFFFFF; color: ${INK}; padding: 12px 18px; display: flex; align-items: center; overflow: hidden; animation-delay: ${(i * 0.08).toFixed(2)}s"><span style="font-weight: 800; font-size: ${fs}px; line-height: 1.18">«${E(o.text)}»</span></div>`).join('')}
  </div>
  ${side(S, 'Ψηφίζουν…', 'Διάλεξε την προφητεία που σου άρεσε πιο πολύ. Όχι τη δική σου!', who(S, seated(S), d.done || []))}`); };
  H.fl_gres = (S) => { const d = S.p; const pm = P(S); const rows = d.res.slice(0, 7);
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΦΛΙΤΖΑΝΙ ΤΗΣ ΠΑΡΕΑΣ', 'ΤΙ ΨΗΦΙΣΑΤΕ')}
  <div style="position: absolute; left: 80px; top: 150px; width: 1180px; display: flex; flex-direction: column; gap: 12px">
    ${rows.map((o, i) => `<div class="kf-card kf-rise" style="background: ${i === 0 && o.votes ? '#FFF1B8' : '#FFFFFF'}; color: ${INK}; padding: 10px 18px; display: flex; align-items: center; gap: 16px; animation-delay: ${(i * 0.15).toFixed(2)}s">
      ${av(pm[o.id], 70)}<div style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-weight: 900; font-size: 24px">${nm(pm[o.id])}</span><span style="font-weight: 800; font-size: ${fit(o.text, 30, 24)}px; line-height: 1.15">«${E(o.text)}»</span></div>
      <span class="kf-num" style="font-size: 34px; white-space: nowrap">${o.votes} ${o.votes === 1 ? 'ψήφος' : 'ψήφοι'}</span>${o.votes ? pts(o.votes * d.vote) : ''}</div>`).join('')}
  </div>
  ${side(S, '', '', nextBtn(S, 'Συνέχεια: η κατάταξη'))}`); };

  // =====================================================================
  // ΤΟ ΠΡΟΞΕΝΙΟ
  // =====================================================================
  const PINK = '#C93D7E';
  const prof = (S, d, lines, hint) => { const p = P(S)[d.b];
    return box(80, 150, 700, 860, `<div style="flex: none; background: ${PINK}; color: ${CREAM}; padding: 20px 26px; border-bottom: 6px solid ${INK}; display: flex; align-items: center; gap: 20px">${av(p, 150)}<div style="display: flex; flex-direction: column; min-width: 0"><span class="kf-lbl" style="font-size: 24px; letter-spacing: 2px">ΠΡΟΦΙΛ ΓΝΩΡΙΜΙΩΝ · ${d.idx} ΑΠΟ ${d.count}</span><span class="kf-sign" style="font-size: 76px; line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm(p)}</span></div></div>
    <div style="flex: 1; min-height: 0; padding: 20px 26px; display: flex; flex-direction: column; gap: 14px; justify-content: center">
      ${lines && lines.length ? lines.map((l, i) => `<div class="kf-rise" style="padding: 10px 16px 12px; border-radius: 20px; border: 4px solid ${INK}; background: #FFFFFF; display: flex; flex-direction: column; gap: 2px; animation-delay: ${(i * 0.25).toFixed(2)}s">${cap(E(KF.up(l.prompt)), PINK)}<span style="font-weight: 800; font-size: ${fit(l.text, 34, 28, 50)}px; line-height: 1.15">${E(l.text)}</span>${l.id !== undefined && l.id !== null && P(S)[l.id] ? `<div style="display: flex; align-items: center; gap: 10px; margin-top: 4px"><span style="font-weight: 700; font-size: 22px; color: #5B4636">το έγραψε:</span>${tag(P(S)[l.id], 22)}${pts(d.pts || 300)}</div>` : ''}</div>`).join('')
        : `<span style="font-weight: 800; font-size: 40px; line-height: 1.2; text-align: center; color: #5B4636">${hint || ''}</span>`}
    </div>`, 'overflow: hidden; display: flex; flex-direction: column'); };
  H.px_how = (S) => { const d = S.p; const pm = P(S);
    return howCard(S, 'Το Προξενιό', [
      'Η παρέα γράφει το <b>προφίλ γνωριμιών</b> ενός παίκτη. Εκείνος κρατάει τις ατάκες που του αρέσουν.',
      'Μετά όλοι του στέλνουν <b>ένα πρώτο μήνυμα</b>, όπως σε εφαρμογή γνωριμιών.',
      'Εκείνος τα βλέπει ένα-ένα και πατάει <b>ΟΧΙ</b> ή <b>ΝΑΙ</b>. Έχει και ένα <b>ΣΟΥΠΕΡ ΝΑΙ</b>.',
      'Στο τέλος ένα ζευγάρι πάει <b>ραντεβού</b>: απαντούν κρυφά σε 5 ερωτήσεις και βλέπουμε αν ταιριάζουν.'
    ], `<div class="kf-card kf-rise" style="position: absolute; left: 1300px; top: 60px; width: 560px; box-sizing: border-box; background: #4A1230; color: ${CREAM}; padding: 26px 28px; display: flex; flex-direction: column; gap: 16px; animation-delay: .4s">
      <span class="kf-lbl" style="font-size: 30px; letter-spacing: 2px; color: #FFB3D1">ΑΠΟΨΕ ΨΑΧΝΟΥΝ ΤΑΙΡΙ</span>
      ${(d.bach || []).map((id) => `<div style="display: flex; align-items: center; gap: 16px; padding: 10px 14px; border-radius: 18px; background: rgba(247,243,234,.1)">${av(pm[id], 96)}<span style="font-weight: 900; font-size: 40px">${nm(pm[id])}</span></div>`).join('')}
      <span style="font-weight: 600; font-size: 24px; line-height: 1.2; color: #F0D5E2">Όλα είναι για πλάκα. Πόντους παίρνουν όσοι γράφουν τις καλύτερες ατάκες.</span></div>`); };
  H.px_bio = (S) => { const d = S.p; const p = P(S)[d.b];
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΤΟ ΠΡΟΦΙΛ')}${prof(S, d, null, `✍️<br>Η παρέα γράφει το προφίλ.<br>${nm(p)}, μην κοιτάς!`)}
  ${side(S, 'Γράφουν…', `Συμπλήρωσε την ατάκα που σου έτυχε, σαν να τη γράφει ${KF.isF(p) ? 'η' : 'ο'} ${nm(p)}.`, who(S, seated(S).filter((id) => id !== d.b), d.done || []))}`); };
  H.px_pick = (S) => { const d = S.p; const p = P(S)[d.b]; const n = d.lines.length; const cols = n <= 5 ? 1 : 2;
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΤΟ ΠΡΟΦΙΛ')}
  ${box(80, 150, 1180, 860, `<span style="font-weight: 900; font-size: 44px; line-height: 1.1">Τι έγραψε η παρέα για ${E(KF.ton(p))}:</span>
    <div style="flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(${cols}, 1fr); grid-auto-rows: 1fr; gap: 12px">${d.lines.map((l, i) => `<div class="kf-rise" style="padding: 8px 14px; border-radius: 18px; border: 4px solid ${INK}; background: #FFFFFF; display: flex; flex-direction: column; justify-content: center; overflow: hidden; animation-delay: ${(i * 0.1).toFixed(2)}s"><span class="kf-lbl" style="font-size: 19px; color: ${PINK}">${E(KF.up(l.prompt))}</span><span style="font-weight: 800; font-size: ${n > 8 ? 24 : 30}px; line-height: 1.12">${E(l.text)}</span></div>`).join('')}</div>`, 'padding: 24px 28px; display: flex; flex-direction: column; gap: 16px')}
  ${side(S, `${nm(p)} διαλέγει…`, `<b>${nm(p)}:</b> κράτα ${d.keep === 1 ? 'την ατάκα' : `τις ${d.keep} ατάκες`} που σου αρέσουν πιο πολύ. Όποιος τις έγραψε παίρνει +300.`)}`); };
  H.px_profile = (S) => { const d = S.p; const p = P(S)[d.b];
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΤΟ ΠΡΟΦΙΛ ΕΙΝΑΙ ΕΤΟΙΜΟ')}${prof(S, d, d.profile)}
  <div style="position: absolute; left: 840px; top: 150px; width: 1000px; display: flex; flex-direction: column; gap: 20px">
    <div class="kf-card" style="background: #1B2C55; color: ${CREAM}; padding: 20px 26px">${cap('ΤΙ ΓΙΝΕΤΑΙ ΤΩΡΑ', '#F5C04A')}<br><span style="font-weight: 800; font-size: 38px; line-height: 1.2">Το προφίλ είναι έτοιμο. Διαβάστε το! Μετά, όλοι στέλνετε ένα πρώτο μήνυμα ${E(KF.ston(p))}.</span></div>
    ${nextBtn(S, 'Συνέχεια: τα μηνύματα')}</div>`); };
  H.px_open = (S) => { const d = S.p; const p = P(S)[d.b];
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΤΑ ΜΗΝΥΜΑΤΑ')}${prof(S, d, d.profile)}
  <div style="position: absolute; left: 840px; top: 150px; width: 400px; display: flex; flex-direction: column; align-items: center; gap: 8px"><span style="font-size: 230px; line-height: 1.1">💌</span><span style="font-weight: 900; font-size: 44px; line-height: 1.1; text-align: center; color: ${CREAM}; text-shadow: 0 4px 0 ${INK}">Τι θα ${KF.isF(p) ? 'της' : 'του'} έγραφες;</span></div>
  ${side(S, 'Γράφουν…', `Γράψε το πρώτο μήνυμα που θα έστελνες ${E(KF.ston(p))}. Θέλεις να πει ΝΑΙ!`, who(S, seated(S).filter((id) => id !== d.b), d.done || []))}`); };
  const VERD = { yes: ['ΝΑΙ! 💚', '#2E7A5A'], super: ['ΣΟΥΠΕΡ ΝΑΙ! ⭐', '#D99A1E'], no: ['ΟΧΙ ❌', '#A8412C'] };
  const phone = (S, d, verdict) => `<div style="position: absolute; left: 840px; top: 150px; width: 600px; height: 860px; box-sizing: border-box; border-radius: 56px; border: 10px solid ${INK}; background: #23162B; box-shadow: 0 14px 0 ${INK}; padding: 34px 30px; display: flex; flex-direction: column; gap: 18px; color: ${CREAM}">
      <span class="kf-lbl" style="font-size: 26px; letter-spacing: 2px; text-align: center; color: #FFB3D1">ΜΗΝΥΜΑ ${d.mi} ΑΠΟ ${d.mcount}</span>
      <div data-key="msg${d.mi}" class="kf-pop" style="position: relative; flex: 1; min-height: 0; border-radius: 34px 34px 34px 8px; background: #FFFFFF; color: ${INK}; padding: 26px 28px; display: flex; align-items: center; justify-content: center"><span style="font-weight: 800; font-size: ${fit(d.text, 52, 40, 60)}px; line-height: 1.18; text-align: center">${E(d.text)}</span>
        ${verdict ? `<span class="kf-stamp" style="position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%) rotate(-6deg); white-space: nowrap; font-weight: 900; font-size: 50px; padding: 4px 22px; border-radius: 16px; border: 7px solid ${VERD[verdict][1]}; color: ${VERD[verdict][1]}; background: rgba(255,255,255,.94)">${VERD[verdict][0]}</span>` : ''}</div>
      <div style="flex: none; display: flex; justify-content: space-around; font-size: 64px; line-height: 1; opacity: ${verdict ? 0.35 : 1}"><span>❌</span><span>⭐</span><span>💚</span></div></div>`;
  H.px_swipe = (S) => { const d = S.p; const p = P(S)[d.b];
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΝΑΙ Ή ΟΧΙ;')}${prof(S, d, d.profile || [], `${nm(p)},<br>τι λες;`)}${phone(S, d)}
  <div style="position: absolute; left: 1480px; top: 150px; width: 380px; display: flex; flex-direction: column; gap: 18px; align-items: center">${timer(S, 170)}
    <div class="kf-card" style="background: #1B2C55; color: ${CREAM}; padding: 14px 18px"><span style="font-weight: 800; font-size: 27px; line-height: 1.25"><b>${nm(p)}</b> αποφασίζει στο κινητό:<br>❌ Όχι<br>💚 Ναι (+400 σε όποιον το έγραψε)<br>⭐ Σούπερ Ναι (+800)${d.superLeft ? ', μόνο μία φορά' : ': το χρησιμοποίησε'}</span></div></div>`); };
  H.px_swiped = (S) => { const d = S.p; const pm = P(S); const p = pm[d.b];
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΝΑΙ Ή ΟΧΙ;')}${prof(S, d, d.profile || [], `${nm(p)},<br>τι λες;`)}${phone(S, d, d.v)}
  <div class="kf-rise" style="position: absolute; left: 1480px; top: 150px; width: 380px; display: flex; flex-direction: column; gap: 14px; align-items: center">
    <div class="kf-card" style="background: #FFFFFF; color: ${INK}; padding: 16px 18px; display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; box-sizing: border-box">${cap('ΤΟ ΕΓΡΑΨΕ')}${av(pm[d.id], 150)}<span style="font-weight: 900; font-size: 40px">${nm(pm[d.id])}</span>${d.pts ? pts(d.pts) : ''}</div></div>`); };
  H.px_match = (S) => { const d = S.p; const pm = P(S); const p = pm[d.b]; const q = pm[d.partner]; const n = d.msgs.length;
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΤΟ ΤΑΙΡΙΑΣΜΑ')}
  ${box(80, 150, 900, 860, `${cap('ΟΛΑ ΤΑ ΜΗΝΥΜΑΤΑ', PINK)}<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; justify-content: flex-start">${d.msgs.map((m) => `<div style="display: flex; align-items: center; gap: 12px; padding: 6px 12px; border-radius: 16px; border: 3px solid ${INK}; background: ${m.v === 'no' ? '#EFEAE0' : m.v === 'super' ? '#FFF1B8' : '#CFE8D8'}">
      <span style="font-size: ${n > 9 ? 26 : 34}px; line-height: 1; flex: none">${m.v === 'no' ? '❌' : m.v === 'super' ? '⭐' : '💚'}</span>${av(pm[m.id], n > 9 ? 40 : 52)}<div style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-weight: 900; font-size: ${n > 9 ? 17 : 20}px">${nm(pm[m.id])}</span><span style="font-weight: 700; font-size: ${n > 9 ? 19 : 24}px; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(m.text)}</span></div></div>`).join('') || '<span style="font-weight: 800; font-size: 34px">Δεν έστειλε κανείς μήνυμα.</span>'}</div>`, 'padding: 22px 26px; display: flex; flex-direction: column; gap: 12px')}
  <div style="position: absolute; left: 1040px; top: 150px; width: 800px; display: flex; flex-direction: column; align-items: center; gap: 22px">
    ${q ? `<span class="kf-sign" style="font-size: 84px; color: ${CREAM}; text-shadow: 0 5px 0 ${INK}">Ταίριαξαν!</span>
    <div class="kf-pop" style="display: flex; align-items: center; gap: 20px">${av(p, 230)}<span style="font-size: 130px; line-height: 1">💘</span>${av(q, 230)}</div>
    <span style="font-weight: 900; font-size: 50px; color: ${CREAM}; text-shadow: 0 4px 0 ${INK}">${nm(p)} &amp; ${nm(q)}</span>`
      : `<span style="font-size: 200px; line-height: 1">💔</span><span style="font-weight: 900; font-size: 54px; text-align: center; color: ${CREAM}; text-shadow: 0 4px 0 ${INK}">${nm(p)}: είπε ΟΧΙ σε όλους!</span>`}
    ${nextBtn(S, d.last ? 'Συνέχεια: το ραντεβού' : 'Συνέχεια: επόμενο προφίλ')}</div>`); };
  H.px_date = (S) => { const d = S.p; const pm = P(S); const [a, b] = d.couple.map((id) => pm[id]);
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'ΤΟ ΡΑΝΤΕΒΟΥ')}
  ${box(80, 150, 1160, 860, `<div class="kf-pop" style="display: flex; align-items: center; justify-content: center; gap: 30px">${av(a, 260)}<span style="font-size: 150px; line-height: 1">🕯️</span>${av(b, 260)}</div>
    <span style="font-weight: 900; font-size: 60px; text-align: center">${nm(a)} &amp; ${nm(b)}: ραντεβού!</span>
    <span style="font-weight: 700; font-size: 36px; line-height: 1.25; text-align: center; color: #3B2A1E">Οι δυο τους απαντούν <b>κρυφά</b> σε ${d.n} ερωτήσεις, ο καθένας στο κινητό του.<br>Όσες περισσότερες ίδιες απαντήσεις, τόσο καλύτερη χημεία.</span>`, 'padding: 36px; display: flex; flex-direction: column; justify-content: space-evenly; align-items: center')}
  ${side(S, 'Απαντούν…', `<b>Το ζευγάρι:</b> απαντήστε στις ${d.n} ερωτήσεις.<br><b>Οι υπόλοιποι:</b> πόσες απαντήσεις θα είναι ίδιες; Ποντάρετε!`, who(S, seated(S), d.done || []))}`); };
  H.px_chem = (S) => { const d = S.p; const pm = P(S); const [a, b] = d.couple.map((id) => pm[id]); const pct = Math.round((d.m / d.rows.length) * 100);
    const exact = Object.keys(d.bets).filter((id) => d.bets[id] === d.m);
    const ans = (x, v) => `<span style="flex: 1; min-width: 0; text-align: center; font-weight: 800; font-size: 25px; line-height: 1.1; padding: 6px 8px; border-radius: 14px; border: 3px solid ${INK}; background: ${x.same ? '#CFE8D8' : '#FFFFFF'}">${v === null ? '—' : E(x.o[v])}</span>`;
    return root(S, `${bg(S)}${head(S, 'ΤΟ ΠΡΟΞΕΝΙΟ', 'Η ΧΗΜΕΙΑ')}
  ${box(80, 150, 1160, 860, `<div style="display: flex; align-items: center; gap: 12px"><span style="flex: 1.3"></span><div style="flex: 1; display: flex; flex-direction: column; align-items: center">${av(a, 84)}<span style="font-weight: 900; font-size: 24px">${nm(a)}</span></div><div style="flex: 1; display: flex; flex-direction: column; align-items: center">${av(b, 84)}<span style="font-weight: 900; font-size: 24px">${nm(b)}</span></div><span style="width: 60px"></span></div>
    ${d.rows.map((x, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 12px; animation-delay: ${(0.4 + i * 0.9).toFixed(1)}s"><span style="flex: 1.3; font-weight: 800; font-size: 28px; line-height: 1.1">${E(x.q)}</span>${ans(x, x.a)}${ans(x, x.b)}<span style="width: 60px; font-size: 44px; line-height: 1; text-align: center">${x.same ? '💚' : '✖️'}</span></div>`).join('')}`, 'padding: 22px 28px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px')}
  <div style="position: absolute; left: 1290px; top: 150px; width: 550px; display: flex; flex-direction: column; gap: 18px; align-items: stretch">
    <div class="kf-card kf-rise" style="background: ${pct >= 60 ? '#FFE0EC' : '#FFFFFF'}; color: ${INK}; padding: 14px 20px; display: flex; flex-direction: column; align-items: center; animation-delay: 5s">${cap('ΧΗΜΕΙΑ', PINK)}<span class="kf-num" style="font-size: 150px; line-height: 1">${pct}%</span><span style="font-weight: 800; font-size: 28px; text-align: center">${d.m} στις ${d.rows.length} ίδιες. ${pct >= 80 ? 'Κλείστε εκκλησία!' : pct >= 60 ? 'Κάτι γίνεται εδώ.' : pct >= 40 ? 'Θέλει δουλειά.' : 'Καλύτερα φίλοι.'}</span></div>
    <div class="kf-card kf-rise" style="color: #1E130C; background: #CFE8D8; color: ${INK}; padding: 14px 20px; display: flex; flex-direction: column; gap: 8px; animation-delay: 5.6s">${cap('ΤΟ ΒΡΗΚΑΝ ΑΚΡΙΒΩΣ (+500)')}${exact.length ? `<div style="display: flex; flex-wrap: wrap; gap: 8px">${exact.map((id) => tag(pm[id], 24)).join('')}</div>` : '<span style="font-weight: 800; font-size: 28px">Κανείς!</span>'}</div>
    ${nextBtn(S, 'Συνέχεια: η κατάταξη')}</div>`); };

  // =====================================================================
  // ΤΟ ΠΑΝΗΓΥΡΙ
  // =====================================================================
  const BLUE = '#1B6FB0';
  const evHead = (S, d) => head(S, `ΤΟ ΠΑΝΗΓΥΡΙ · ΑΓΩΝΙΣΜΑ ${d.idx} ΑΠΟ ${d.count}`, KF.up(KF.EVENTS[d.ev].name));
  const teams = (S, team, size) => { const pm = P(S); const col = (k) => `<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 20px; border: 4px solid ${INK}; background: ${KF.VILLAGE[k].c}; color: ${CREAM}"><span class="kf-lbl" style="font-size: 24px; text-align: center">${E(KF.up(KF.VILLAGE[k].name))}</span><div style="display: flex; flex-wrap: wrap; gap: 6px; justify-content: center">${Object.keys(team).filter((id) => team[id] === k).map((id) => `<div style="display: flex; flex-direction: column; align-items: center; width: ${size + 30}px">${av(pm[id], size)}<span style="font-weight: 800; font-size: 17px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm(pm[id])}</span></div>`).join('')}</div></div>`;
    return `<div style="display: flex; gap: 14px">${col('a')}${col('b')}</div>`; };
  H.pn_how = (S) => howCard(S, 'Το Πανηγύρι', [
    '<b>Τέσσερα γρήγορα αγωνίσματα.</b> Παίζετε όλοι μαζί, ο καθένας στο κινητό του.',
    'Πριν από κάθε αγώνισμα, η οθόνη εξηγεί τι κάνεις.',
    'Σε κάθε αγώνισμα: 🥇 1.000 πόντοι, 🥈 600, 🥉 300. Όλοι οι άλλοι παίρνουν 100.',
    'Στο τέλος κερδίζει όποιος μάζεψε τους περισσότερους πόντους.'
  ]);
  H.pn_ev = (S) => { const d = S.p; const e = KF.EVENTS[d.ev];
    return howCard(S, e.name, e.steps, `<div class="kf-card kf-rise" style="position: absolute; left: 1300px; top: 60px; width: 560px; box-sizing: border-box; background: #0F3554; color: ${CREAM}; padding: 26px 28px; display: flex; flex-direction: column; align-items: center; gap: 14px; animation-delay: .4s">
      <span class="kf-lbl" style="font-size: 30px; letter-spacing: 2px; color: #A9D8F5">ΑΓΩΝΙΣΜΑ ${d.idx} ΑΠΟ ${d.count}</span><span style="font-size: 190px; line-height: 1.15">${e.e}</span>
      ${d.team ? `<div style="align-self: stretch">${teams(S, d.team, 56)}</div>` : ''}</div>`, 'Έτοιμοι; Ξεκινάμε!'); };
  H.pn_ten = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${evHead(S, d)}
  ${box(80, 150, 1160, 860, `<div style="position: relative; width: 520px; height: 520px; border-radius: 50%; border: 14px solid ${INK}; background: #FFFFFF; display: flex; align-items: center; justify-content: center">
      ${[1, 2, 3].map((n) => `<span class="kf-num" style="position: absolute; font-size: 300px; line-height: 1; animation: t2flash 1s ${n - 1}s both">${n}</span>`).join('')}
      <span class="kf-num" style="position: absolute; font-size: 300px; line-height: 1; color: ${BLUE}; animation: t2in .4s 3.1s both">?</span></div>
    <span style="font-weight: 900; font-size: 46px; text-align: center; animation: t2in .4s 3.1s both">Το ρολόι κρύφτηκε. Συνέχισε να μετράς: πάτα στα 10!</span>`, 'padding: 30px; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly')}
  ${side({ hold: true }, 'Πάτησαν:', 'Πάτα το μεγάλο κουμπί όταν νομίζεις ότι πέρασαν ακριβώς 10 δευτερόλεπτα.', who(S, seated(S), d.done || []))}`); };
  const ordItem = (i, size) => { const o = KF.ORDER[i]; return `<div style="width: ${size}px; height: ${size}px; box-sizing: border-box; border-radius: ${Math.round(size * 0.2)}px; border: ${Math.max(4, Math.round(size / 40))}px solid ${INK}; background: ${o[2]}; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #FFFFFF"><span style="font-size: ${Math.round(size * 0.5)}px; line-height: 1.1">${o[0]}</span><span style="font-weight: 900; font-size: ${Math.round(size * 0.13)}px">${o[1]}</span></div>`; };
  const ordAlive = (S, d, ok, out) => { const pm = P(S); return `<div style="display: flex; flex-wrap: wrap; gap: 12px">${d.alive.map((id) => `<div style="position: relative; ${(out || []).includes(id) ? 'filter: grayscale(1); opacity: .5' : ''}">${av(pm[id], 76)}${(ok || []).includes(id) ? `<span style="position: absolute; right: -6px; bottom: -6px; width: 32px; height: 32px; border-radius: 50%; border: 3px solid ${INK}; background: #9ED3BE; font-weight: 900; font-size: 20px; display: flex; align-items: center; justify-content: center">✓</span>` : (out || []).includes(id) ? `<span style="position: absolute; right: -6px; bottom: -6px; font-size: 30px">❌</span>` : ''}</div>`).join('')}</div>`; };
  H.pn_ord_show = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${evHead(S, d)}
  ${box(80, 150, 1160, 860, `<span style="font-weight: 900; font-size: 50px">Η παραγγελία: ${d.lvl} πράγματα. Θυμήσου τη σειρά!</span>
    <div style="position: relative; width: 520px; height: 520px">${d.seq.map((x, i) => `<div style="position: absolute; inset: 0; animation: t2flash .9s ${(1 + i * 0.9).toFixed(1)}s both">${ordItem(x, 520)}</div>`).join('')}</div>
    <div style="display: flex; gap: 10px">${d.seq.map((_, i) => `<span style="width: 34px; height: 34px; border-radius: 50%; border: 4px solid ${INK}; background: #F5C04A; animation: t2in .2s ${(1 + i * 0.9).toFixed(1)}s both"></span>`).join('')}</div>`, 'padding: 30px; display: flex; flex-direction: column; align-items: center; justify-content: space-between')}
  ${side({ hold: true }, 'Παίζουν ακόμα:', 'Μην πατάς ακόμα. Κοίτα την οθόνη!', ordAlive(S, d))}`); };
  H.pn_ord_in = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${evHead(S, d)}
  ${box(80, 150, 1160, 860, `<span style="font-size: 260px; line-height: 1.1">🧾</span><span style="font-weight: 900; font-size: 64px; text-align: center">Τώρα πάτα την παραγγελία στο κινητό!</span>
    <div style="display: flex; gap: 16px">${[0, 1, 2, 3].map((i) => ordItem(i, 150)).join('')}</div>
    <span style="font-weight: 700; font-size: 34px; color: #3B2A1E">${d.lvl} πράγματα, με τη σειρά που τα είδες.</span>`, 'padding: 30px; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly')}
  ${side(S, 'Πατάνε…', 'Ένα λάθος και βγαίνεις.', ordAlive(S, d, d.ok, d.out))}`); };
  const names = (S, ids) => ids.map((id) => nm(P(S)[id])).join(', ');
  H.pn_plate_wait = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${evHead(S, d)}
  ${box(80, 150, 1760, 860, `${cap(`ΠΡΟΣΠΑΘΕΙΑ ${d.try} ΑΠΟ ${d.tries}`, BLUE)}<span style="font-weight: 900; font-size: 150px; line-height: 1; animation: t2pulse 1.2s infinite">Περίμενε…</span>
    <span style="font-weight: 800; font-size: 44px; text-align: center">Μην πατήσεις ακόμα! Πάτα μόλις πέσει το πιάτο.</span>
    <span style="font-weight: 800; font-size: 34px; min-height: 44px; color: #A8412C">${d.early.length ? 'Βιάστηκαν: ' + names(S, d.early) : ''}</span>`, 'padding: 30px; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; background: #FFF6DA')}`); };
  H.pn_plate_go = (S) => { const d = S.p;
    return root(S, `${bg(S, false)}${evHead(S, d)}
  ${box(80, 150, 1760, 860, `<span style="font-size: 430px; line-height: 1; animation: t2drop .25s both">🍽️</span><span class="kf-num" style="font-size: 190px; line-height: 1; color: #FFFFFF; -webkit-text-stroke: 5px ${INK}">ΤΩΡΑ!</span>`, 'padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #2E9C78')}`); };
  H.pn_plate_res = (S) => { const d = S.p; const pm = P(S);
    const rows = Object.keys(d.rt).sort((a, b) => d.rt[a] - d.rt[b]).slice(0, 8);
    return root(S, `${bg(S, false)}${evHead(S, d)}
  ${box(80, 150, 1760, 860, `${cap(`ΠΡΟΣΠΑΘΕΙΑ ${d.try} ΑΠΟ ${d.tries}`, BLUE)}
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 30px; align-self: stretch">${rows.map((id, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 16px; padding: 8px 18px; border-radius: 20px; border: 4px solid ${INK}; background: ${i === 0 ? '#FFF1B8' : '#FFFFFF'}; animation-delay: ${(i * 0.08).toFixed(2)}s">${av(pm[id], 76)}<span style="flex: 1; min-width: 0; font-weight: 900; font-size: 36px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm(pm[id])}</span><span class="kf-num" style="font-size: 44px">${(d.rt[id] / 1000).toFixed(3).replace('.', ',')}″</span></div>`).join('') || '<span style="font-weight: 800; font-size: 40px">Δεν πρόλαβε κανείς!</span>'}</div>
    <span style="font-weight: 800; font-size: 34px; min-height: 44px; color: #A8412C">${d.early.length ? 'Πάτησαν νωρίς (άκυρο): ' + names(S, d.early) : ''}</span>`, 'padding: 30px 40px; display: flex; flex-direction: column; align-items: center; justify-content: space-between')}`); };
  H.pn_rope = (S) => { const d = S.p; const r = d.rope;
    return root(S, `${bg(S, false)}${evHead(S, d)}
  <div style="position: absolute; left: 80px; top: 150px; width: 1500px">${teams(S, d.team, 84)}</div>
  <div style="position: absolute; left: 1620px; top: 150px">${timer(S, 200)}</div>
  ${box(80, 560, 1760, 450, `<div style="display: flex; justify-content: space-between; align-self: stretch"><span class="kf-num" style="font-size: 70px; color: ${KF.VILLAGE.a.c}">${Math.round(r.a)}</span><span style="font-weight: 900; font-size: 54px">ΠΑΤΑ! ΠΑΤΑ! ΠΑΤΑ!</span><span class="kf-num" style="font-size: 70px; color: ${KF.VILLAGE.b.c}">${Math.round(r.b)}</span></div>
    <div style="position: relative; align-self: stretch; height: 150px">
      <div style="position: absolute; left: 0; right: 0; top: 62px; height: 26px; border-radius: 13px; border: 5px solid ${INK}; background: repeating-linear-gradient(45deg, #C9A46A 0 18px, #A8824A 18px 36px)"></div>
      <div style="position: absolute; left: 50%; top: 0; bottom: 0; width: 8px; margin-left: -4px; background: ${INK}; border-radius: 4px"></div>
      <div style="position: absolute; left: ${(50 + r.pos * 42).toFixed(1)}%; top: 20px; margin-left: -55px; width: 110px; height: 110px; border-radius: 50%; border: 7px solid ${INK}; background: #D8353B; display: flex; align-items: center; justify-content: center; transition: left .25s linear"></div>
    </div>
    <div style="display: flex; justify-content: space-between; align-self: stretch"><span style="font-weight: 900; font-size: 34px; color: ${KF.VILLAGE.a.c}">◀ ${KF.VILLAGE.a.name}</span><span style="font-weight: 900; font-size: 34px; color: ${KF.VILLAGE.b.c}">${KF.VILLAGE.b.name} ▶</span></div>`, 'padding: 26px 40px; display: flex; flex-direction: column; justify-content: space-between; align-items: center')}`); };
  H.pn_medals = (S) => { const d = S.p; const pm = P(S); const rows = d.rows; const two = rows.length > 8; const x = d.extra;
    const tot = Object.keys(d.medals).map((id) => ({ id, m: d.medals[id] })).sort((a, b) => b.m[0] - a.m[0] || b.m[1] - a.m[1] || b.m[2] - a.m[2]).slice(0, 6);
    return root(S, `${bg(S)}${evHead(S, d)}
  ${box(80, 150, 1160, 860, `${x && x.rope ? `<div style="padding: 10px 18px; border-radius: 18px; border: 4px solid ${INK}; background: ${x.win ? KF.VILLAGE[x.win].c : '#5B4636'}; color: ${CREAM}; font-weight: 900; font-size: 34px; text-align: center">${x.win ? `Κέρδισε ο ${KF.VILLAGE[x.win].name}! +500 ο καθένας` : 'Ισοπαλία! +250 σε όλους'}</div>` : ''}
    <div style="flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(${two ? 2 : 1}, 1fr); grid-auto-rows: min-content; gap: 8px 16px; align-content: start">${rows.map((r, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 12px; padding: 5px 12px; border-radius: 18px; border: 4px solid ${INK}; background: ${r.place === 1 ? '#FFF1B8' : '#FFFFFF'}; animation-delay: ${(i * 0.1).toFixed(2)}s">
      <span style="width: 56px; text-align: center; font-size: ${r.place && r.place <= 3 ? 46 : 30}px; font-weight: 900; line-height: 1">${r.place && r.place <= 3 ? KF.MEDAL[r.place - 1] : r.place ? r.place + 'ος' : '—'}</span>${av(pm[r.id], two ? 54 : 66)}
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-weight: 900; font-size: ${two ? 24 : 30}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm(pm[r.id])}</span><span style="font-weight: 700; font-size: ${two ? 19 : 23}px; color: #5B4636">${E(r.label)}</span></div>${r.pts + r.bonus ? pts(r.pts + r.bonus) : ''}</div>`).join('')}</div>`, 'padding: 22px 26px; display: flex; flex-direction: column; gap: 12px')}
  <div style="position: absolute; left: 1290px; top: 150px; width: 550px; display: flex; flex-direction: column; gap: 18px">
    <div class="kf-card" style="background: #0F3554; color: ${CREAM}; padding: 16px 22px; display: flex; flex-direction: column; gap: 8px">${cap('ΤΑ ΜΕΤΑΛΛΙΑ ΩΣ ΤΩΡΑ', '#A9D8F5')}${tot.map((t) => `<div style="display: flex; align-items: center; gap: 12px">${av(pm[t.id], 50)}<span style="flex: 1; min-width: 0; font-weight: 800; font-size: 26px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm(pm[t.id])}</span><span style="font-size: 30px; white-space: nowrap">${'🥇'.repeat(t.m[0])}${'🥈'.repeat(t.m[1])}${'🥉'.repeat(t.m[2])}</span></div>`).join('')}</div>
    ${nextBtn(S, d.last ? 'Συνέχεια: η κατάταξη' : 'Επόμενο αγώνισμα')}</div>`); };
})(window);
