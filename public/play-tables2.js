// Οθόνες κινητού: Το Φλιτζάνι, Το Προξενιό, Το Πανηγύρι.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, M = KF.M;
  const { hot, av, top, root, body, lbl, btn, chipRow, beads, tvHint, spacer } = KF.MX;
  const { sub, err, note, big, panel, grid } = KF.PX;
  const INK = '#1E130C', CREAM = '#F7F3EA';
  const nm = (p) => E(p ? p.name : '—');
  const shell = (S, key, type, inner, clock) => root(key + ':' + S.seq, `${top(S)}${body(`${chipRow(S, type, clock === false ? '' : undefined)}${clock === false ? '' : beads(S)}${inner}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S) });
  const quote = (t, label, color) => `<div class="kf-marble" style="flex: none; border: 4px solid ${INK}; border-radius: 20px; box-shadow: 0 6px 0 ${INK}; padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 4px; color: ${INK}">${label ? lbl(label, color || '#A8412C') : ''}<span style="font-weight: 800; font-size: ${String(t).length > 70 ? 19 : 23}px; line-height: 1.2">${t}</span></div>`;
  const bigBtn = (act, v, text, bgc, col, h, dis) => `<button data-act="${act}" ${v !== undefined ? `data-v="${E(v)}"` : ''} ${dis ? 'disabled' : ''} style="flex: 1; min-width: 0; height: ${h || 76}px; border-radius: 20px; border: 4px solid ${INK}; background: ${bgc}; color: ${col || '#FFFFFF'}; font-family: inherit; font-weight: 900; font-size: 21px; line-height: 1.1; box-shadow: 0 6px 0 ${INK}; cursor: pointer; opacity: ${dis ? 0.4 : 1}">${text}</button>`;
  const idle = (S, ui, icon, title, text) => M.idle(S, ui, { icon, title, sub: text });

  // =====================================================================
  // ΤΟ ΦΛΙΤΖΑΝΙ
  // =====================================================================
  const symChips = (d) => `<span style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px">${(d.syms || []).map((i) => `<span style="font-weight: 800; font-size: 17px; padding: 3px 10px; border-radius: 12px; background: rgba(106,79,192,.16); border: 2px solid #6A4FC0">${KF.SYMS[i][0]} ${KF.SYMS[i][1]} = ${KF.SYMS[i][2]}</span>`).join('')}</span>`;
  function flitzani(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'flitzani';
    switch (S.phase) {
      case 'fl_how': return idle(S, ui, ic, 'Το Φλιτζάνι', 'Η οθόνη εξηγεί πώς παίζεται. Διαβάστε το με την ησυχία σας.');
      case 'fl_write': case 'fl_gwrite': {
        if (d.spectator) return idle(S, ui, ic, 'Γράφουν προφητείες', 'Μπήκες στη μέση. Παίζεις στο επόμενο!');
        if (d.done) return M.sentMsg(S, ui, 'Το έστειλες!', 'Περίμενε να γράψουν και οι άλλοι.');
        const group = S.phase === 'fl_gwrite'; const p = pm[d.target];
        return M.write(S, ui, { label: group ? 'ΤΟ ΦΛΙΤΖΑΝΙ ΤΗΣ ΠΑΡΕΑΣ' : `ΔΙΑΒΑΖΕΙΣ ΤΟ ΦΛΙΤΖΑΝΙ: ${E(KF.up(p ? p.name : ''))}`, prompt: `${group ? 'Τι βλέπεις στο μέλλον όλης της παρέας;' : `Γράφεις για ${E(KF.ton(p))}. Τι βλέπεις στο μέλλον ${KF.isF(p) ? 'της' : 'του'};`}${symChips(d)}`, color: '#6A4FC0', field: 'Η ΠΡΟΦΗΤΕΙΑ ΣΟΥ', ph: 'Βλέπω…', tip: group ? 'Μετά ψηφίζετε την καλύτερη προφητεία.' : 'Κανείς δεν θα ξέρει ότι το έγραψες εσύ.' });
      }
      case 'fl_read': {
        const s = pm[d.s];
        if (d.role === 'author') return idle(S, ui, ic, 'Η δική σου προφητεία!', 'Κάνε τον αδιάφορο. Οι άλλοι μαντεύουν ποιος την έγραψε.');
        if (d.role === 'watch') return idle(S, ui, ic, 'Προφητεία στην οθόνη', 'Δες τι λέει η καφετζού.');
        if (d.role === 'subject') {
          if (d.mine !== null && d.mine !== undefined) return idle(S, ui, ic, d.mine ? 'Είπες: θα μου συμβεί!' : 'Είπες: ούτε στον ύπνο μου', 'Σε λίγο μαθαίνεις ποιος το έγραψε.');
          return shell(S, 'flv', ic, `${quote('«' + E(d.text) + '»', 'Η ΚΑΦΕΤΖΟΥ ΛΕΕΙ ΓΙΑ ΣΕΝΑ', '#6A4FC0')}${big('Θα σου συμβεί;', 30)}${err(ui)}${spacer}
            <div style="display: flex; flex-direction: column; gap: 12px; flex: none">${bigBtn('flv', '1', '✨ Θα μου συμβεί!', '#2E9C78')}${bigBtn('flv', '0', '🙅 Ούτε στον ύπνο μου', '#A8412C')}</div>`);
        }
        return shell(S, 'flg', ic, `${quote('«' + E(d.text) + '»', `ΓΙΑ ${E(KF.up(KF.ton(s)))}`, '#6A4FC0')}${lbl(d.mine ? 'ΔΙΑΛΕΞΕΣ. ΠΕΡΙΜΕΝΕ ΤΗΝ ΑΠΟΚΑΛΥΨΗ.' : 'ΠΟΙΟΣ ΤΟ ΕΓΡΑΨΕ; ΠΑΤΑ ΕΝΑΝ.', '#F5C04A')}${grid(S, d.cands || [], d.mine, 'flg', { locked: !!d.mine })}${err(ui)}${spacer}`);
      }
      case 'fl_reveal': {
        const a = pm[d.a];
        if (d.role === 'author') return M.result(S, { good: d.gain > 0, icon: ic, title: d.verdict === true ? 'Θα συμβεί!' : 'Δεν έπιασε', sub: d.fooled ? `Ξεγέλασες ${d.fooled === 1 ? 'έναν' : d.fooled}.` : 'Σε κατάλαβαν όλοι.', delta: d.gain });
        if (d.role === 'guess') return M.result(S, { good: d.right, icon: ic, title: d.right ? 'Το βρήκες!' : 'Δεν το βρήκες', sub: `Το έγραψε: ${a ? a.name : '—'}`, delta: d.gain });
        return idle(S, ui, ic, `Το έγραψε: ${a ? a.name : '—'}`, 'Η συνέχεια στην οθόνη.');
      }
      case 'fl_gvote': {
        if (d.spectator) return idle(S, ui, ic, 'Ψηφίζουν', 'Δες τις προφητείες στην οθόνη.');
        return shell(S, 'flk', ic, `${lbl(d.mine ? 'ΨΗΦΙΣΕΣ. ΠΕΡΙΜΕΝΕ ΤΟΥΣ ΑΛΛΟΥΣ.' : 'ΠΟΙΑ ΠΡΟΦΗΤΕΙΑ ΣΟΥ ΑΡΕΣΕ ΠΙΟ ΠΟΛΥ;', '#F5C04A')}
          <div style="display: flex; flex-direction: column; gap: 8px; flex: none">${(d.opts || []).map((o) => { const on = d.mine === o.key; return `<button data-act="flk" data-v="${o.key}" ${o.own || d.mine ? 'disabled' : ''} style="text-align: left; padding: 10px 14px; border-radius: 16px; border: 3px solid ${on ? '#F5C04A' : 'rgba(247,243,234,.3)'}; background: ${on ? 'rgba(245,192,74,.2)' : 'rgba(247,243,234,.08)'}; color: ${CREAM}; font-family: inherit; font-weight: 700; font-size: 17px; line-height: 1.2; opacity: ${o.own || (d.mine && !on) ? 0.5 : 1}">«${E(o.text)}»${o.own ? ' <b>(η δική σου)</b>' : ''}</button>`; }).join('')}</div>${err(ui)}`);
      }
      case 'fl_gres': return d.wrote ? M.result(S, { good: d.votes > 0, icon: ic, title: d.votes ? `${d.votes} ${d.votes === 1 ? 'ψήφος' : 'ψήφοι'}!` : 'Καμία ψήφος', sub: 'για την προφητεία σου', delta: d.gain }) : idle(S, ui, ic, 'Τα αποτελέσματα', 'Κοίτα την οθόνη.');
    }
    return null;
  }

  // =====================================================================
  // ΤΟ ΠΡΟΞΕΝΙΟ
  // =====================================================================
  function proxenio(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'proxenio'; const b = pm[d.b]; const f = KF.isF(b);
    switch (S.phase) {
      case 'px_how': return idle(S, ui, ic, 'Το Προξενιό', 'Η οθόνη εξηγεί πώς παίζεται. Διαβάστε το με την ησυχία σας.');
      case 'px_bio':
        if (d.role === 'b') return idle(S, ui, ic, 'Γράφουν το προφίλ σου!', 'Σε λίγο διαλέγεις ποιες ατάκες θα κρατήσεις.');
        if (d.role !== 'w') return idle(S, ui, ic, 'Γράφουν προφίλ', 'Μπήκες στη μέση. Δες την οθόνη.');
        if (d.done) return M.sentMsg(S, ui, 'Το έστειλες!', `Για να δούμε αν θα το κρατήσει ${f ? 'η' : 'ο'} ${b ? b.name : ''}.`);
        return M.write(S, ui, { label: `ΠΡΟΦΙΛ: ${E(KF.up(b ? b.name : ''))}`, prompt: `${E(d.prompt)} <u>&nbsp;…&nbsp;</u>`, color: '#C93D7E', field: `ΣΥΜΠΛΗΡΩΣΕ ΣΑΝ ΝΑ ΤΟ ΓΡΑΦΕΙ ${f ? 'Η' : 'Ο'} ${E(KF.up(b ? b.name : ''))}`, tip: 'Αν κρατήσει την ατάκα σου, παίρνεις 300 πόντους.' });
      case 'px_pick': {
        if (d.role !== 'b') return idle(S, ui, ic, `${b ? b.name : ''} διαλέγει`, 'Οι ατάκες είναι στην οθόνη. Ποιες θα κρατήσει;');
        if (d.done) return idle(S, ui, ic, 'Διάλεξες!', 'Το προφίλ σου βγαίνει στην οθόνη.');
        const pk = ui.pp && ui.pp.seq === S.seq ? ui.pp.keys : [];
        return shell(S, 'ppk', ic, `${lbl(`ΚΡΑΤΑ ${d.keep === 1 ? 'ΤΗΝ ΑΤΑΚΑ' : 'ΤΙΣ ' + d.keep + ' ΑΤΑΚΕΣ'} ΠΟΥ ΣΟΥ ΑΡΕΣΟΥΝ (${pk.length}/${d.keep})`, '#F5C04A')}
          <div style="display: flex; flex-direction: column; gap: 8px; flex: none">${(d.lines || []).map((l) => { const on = pk.includes(l.key); return `<button data-act="ppk" data-v="${l.key}" aria-pressed="${on}" style="text-align: left; padding: 9px 14px; border-radius: 16px; border: 3px solid ${on ? '#F5C04A' : 'rgba(247,243,234,.3)'}; background: ${on ? 'rgba(245,192,74,.22)' : 'rgba(247,243,234,.08)'}; color: ${CREAM}; font-family: inherit; display: flex; flex-direction: column; gap: 2px"><span class="kf-lbl" style="font-size: 12px; color: #FFB3D1">${E(KF.up(l.prompt))}</span><span style="font-weight: 800; font-size: 17px; line-height: 1.2">${on ? '✓ ' : ''}${E(l.text)}</span></button>`; }).join('')}</div>
          ${err(ui)}${btn(S, 'Αυτές κρατάω', 'ppgo', undefined, { disabled: pk.length !== d.keep || ui.busy })}`);
      }
      case 'px_profile': return d.gain ? M.result(S, { good: true, icon: ic, title: 'Κράτησε την ατάκα σου!', sub: 'Μπήκε στο προφίλ.', delta: d.gain }) : idle(S, ui, ic, d.role === 'b' ? 'Το προφίλ σου!' : 'Το προφίλ είναι έτοιμο', 'Διαβάστε το στην οθόνη.');
      case 'px_open':
        if (d.role === 'b') return idle(S, ui, ic, 'Σου γράφουν μηνύματα!', 'Σε λίγο τα βλέπεις ένα-ένα και λες ΝΑΙ ή ΟΧΙ.');
        if (d.role !== 'w') return idle(S, ui, ic, 'Γράφουν μηνύματα', 'Δες την οθόνη.');
        if (d.done) return M.sentMsg(S, ui, 'Το έστειλες!', 'Θα πει ΝΑΙ;');
        return M.write(S, ui, { label: `ΠΡΩΤΟ ΜΗΝΥΜΑ ${E(KF.up(KF.ston(b)))}`, prompt: `Τι θα ${f ? 'της' : 'του'} έγραφες για να πει ΝΑΙ;`, color: '#C93D7E', field: 'ΤΟ ΜΗΝΥΜΑ ΣΟΥ', ph: 'Γεια σου…', tip: 'ΝΑΙ = 400 πόντοι. ΣΟΥΠΕΡ ΝΑΙ = 800.' });
      case 'px_swipe':
        if (d.role !== 'b') return idle(S, ui, ic, d.mine ? 'Το δικό σου μήνυμα!' : `Μήνυμα ${d.mi} από ${d.mcount}`, d.mine ? 'Κράτα την ανάσα σου…' : `${b ? b.name : ''}: ναι ή όχι;`);
        return shell(S, 'psw', ic, `${quote(E(d.text), `ΜΗΝΥΜΑ ${d.mi} ΑΠΟ ${d.mcount}`, '#C93D7E')}${big('Τι λες;', 30)}${err(ui)}${spacer}
          <div style="display: flex; gap: 10px; flex: none">${bigBtn('psw', 'no', '❌<br>ΟΧΙ', '#A8412C', '#FFFFFF', 96)}${bigBtn('psw', 'yes', '💚<br>ΝΑΙ', '#2E9C78', '#FFFFFF', 96)}</div>
          ${bigBtn('psw', 'super', d.superLeft ? '⭐ ΣΟΥΠΕΡ ΝΑΙ (μόνο μία φορά)' : '⭐ Το Σούπερ Ναι το έδωσες', '#F5C04A', INK, 60, !d.superLeft)}`);
      case 'px_swiped':
        if (d.mine) return M.result(S, { good: d.v !== 'no', icon: ic, title: d.v === 'super' ? 'ΣΟΥΠΕΡ ΝΑΙ! ⭐' : d.v === 'yes' ? 'Είπε ΝΑΙ! 💚' : 'Είπε ΟΧΙ', sub: 'στο μήνυμά σου', delta: d.pts });
        return idle(S, ui, ic, d.v === 'no' ? 'ΟΧΙ ❌' : d.v === 'super' ? 'ΣΟΥΠΕΡ ΝΑΙ ⭐' : 'ΝΑΙ 💚', `Το έγραψε: ${pm[d.id] ? pm[d.id].name : '—'}`);
      case 'px_match': { const q = pm[d.partner];
        return idle(S, ui, ic, q ? (d.role === 'b' ? `Ταίριαξες με: ${q.name}` : `${b ? b.name : ''} & ${q.name}`) : 'Κανένα ταίρι', 'Η συνέχεια στην οθόνη.'); }
      case 'px_date': {
        if (d.done) return idle(S, ui, ic, 'Έτοιμο!', 'Περίμενε τους άλλους.');
        if (d.role === 'c') {
          const a = ui.chem && ui.chem.seq === S.seq ? ui.chem.a : []; const q = (d.qs || [])[a.length]; const o = pm[d.other];
          if (!q) return idle(S, ui, ic, 'Στέλνω…', '');
          return shell(S, 'pch' + a.length, ic, `${panel(`<span style="font-weight: 800; font-size: 16px; line-height: 1.25">Ραντεβού με: <b>${nm(o)}</b>. Απάντησε ειλικρινά: θέλουμε να δούμε αν ταιριάζετε.</span>`)}
            ${quote(E(q.q), `ΕΡΩΤΗΣΗ ${a.length + 1} ΑΠΟ ${d.n}`, '#C93D7E')}${err(ui)}${spacer}
            <div style="display: flex; flex-direction: column; gap: 12px; flex: none">${bigBtn('pch', '0', E(q.o[0]), '#2F6FD0')}${bigBtn('pch', '1', E(q.o[1]), '#C93D7E')}</div>`);
        }
        const [x, y] = (d.couple || []).map((id) => pm[id]);
        return shell(S, 'pbet', ic, `${quote(`${nm(x)} &amp; ${nm(y)} απαντούν κρυφά σε ${d.n} ερωτήσεις.`, 'ΤΟ ΡΑΝΤΕΒΟΥ', '#C93D7E')}${big(`Πόσες απαντήσεις θα είναι ίδιες;`, 24)}${note(S, 'Ακριβώς = 500 πόντοι. Έναν πάνω ή κάτω = 200.')}${err(ui)}${spacer}
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; flex: none">${Array.from({ length: d.n + 1 }, (_, i) => bigBtn('pbet', String(i), String(i), '#F5C04A', INK, 72)).join('')}</div>`);
      }
      case 'px_chem': return M.result(S, { good: d.gain > 0, icon: ic, title: d.inC ? `${d.m} στις 5 ίδιες` : d.bet === d.m ? 'Το βρήκες ακριβώς!' : d.bet !== null && Math.abs(d.bet - d.m) === 1 ? 'Παραλίγο!' : 'Έπεσες έξω', sub: d.inC ? 'οι απαντήσεις σας' : `Ήταν ${d.m}${d.bet !== null ? ', είπες ' + d.bet : ''}.`, delta: d.gain });
    }
    return null;
  }

  // =====================================================================
  // ΤΟ ΠΑΝΗΓΥΡΙ
  // =====================================================================
  const round = (act, text, bgc, extra) => `<button data-act="${act}" style="width: 290px; height: 290px; align-self: center; flex: none; border-radius: 50%; border: 8px solid ${INK}; background: ${bgc}; color: #FFFFFF; font-family: inherit; font-weight: 900; font-size: 34px; line-height: 1.1; box-shadow: 0 12px 0 ${INK}; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent">${text}${extra || ''}</button>`;
  const sec = (ms) => (ms / 1000).toFixed(3).replace('.', ',') + '″';
  function panigyri(S, ui) {
    const d = S.p || {}; const ic = 'panigyri'; const e = KF.EVENTS[d.ev];
    if (S.phase === 'pn_how') return idle(S, ui, ic, 'Το Πανηγύρι', 'Η οθόνη εξηγεί πώς παίζεται. Διαβάστε το με την ησυχία σας.');
    if (d.spectator) return idle(S, ui, ic, e ? e.name : 'Το Πανηγύρι', 'Μπήκες στη μέση. Παίζεις στο επόμενο αγώνισμα!');
    switch (S.phase) {
      case 'pn_ev': return idle(S, ui, ic, d.team ? `Είσαι: ${KF.VILLAGE[d.team].name}` : `${e.e} ${e.name}`, 'Η οθόνη εξηγεί τι κάνεις. Διαβάστε το και πατήστε «Συνέχεια».');
      case 'pn_ten':
        if (!ui.pt || ui.pt.seq !== S.seq) ui.pt = { seq: S.seq, t0: performance.now() };
        if (d.done) return idle(S, ui, ic, 'Πάτησες!', 'Πόσο κοντά στο 10 έπεσες; Δες την οθόνη.');
        return shell(S, 'pten', ic, `${big('Πάτα όταν νομίζεις ότι πέρασαν ακριβώς 10 δευτερόλεπτα.', 22)}${spacer}${round('pten', 'ΠΑΤΑ<br>ΣΤΑ 10″', '#1B6FB0')}${spacer}${tvHint('Το ρολόι είναι στην οθόνη, και κρύβεται!')}`, false);
      case 'pn_ord_show': return idle(S, ui, ic, d.alive ? 'Κοίτα την οθόνη!' : 'Βγήκες', d.alive ? `Θυμήσου τη σειρά: ${d.lvl} πράγματα.` : 'Δες ποιος θα αντέξει.');
      case 'pn_ord_in': {
        if (!d.alive) return idle(S, ui, ic, 'Βγήκες', 'Δες ποιος θα αντέξει.');
        if (d.failed) return M.result(S, { good: false, icon: ic, title: 'Λάθος!', sub: 'Βγήκες από την Παραγγελία.', delta: 0 });
        if (d.prog >= d.lvl) return idle(S, ui, ic, 'Σωστά! ✓', 'Περίμενε τον επόμενο γύρο.');
        return shell(S, 'ptap', ic, `${big('Πάτα την παραγγελία με τη σειρά', 22)}
          <div style="display: flex; gap: 6px; justify-content: center; flex: none">${Array.from({ length: d.lvl }, (_, i) => `<span style="width: 22px; height: 22px; border-radius: 50%; border: 3px solid ${CREAM}; background: ${i < d.prog ? '#9ED3BE' : 'transparent'}"></span>`).join('')}</div>${spacer}
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: none">${KF.ORDER.map((o, i) => `<button data-act="ptap" data-v="${i}" style="height: 138px; border-radius: 24px; border: 5px solid ${INK}; background: ${o[2]}; color: #FFFFFF; font-family: inherit; font-weight: 900; font-size: 20px; box-shadow: 0 7px 0 ${INK}; display: flex; flex-direction: column; align-items: center; justify-content: center; touch-action: manipulation"><span style="font-size: 60px; line-height: 1.1">${o[0]}</span>${o[1]}</button>`).join('')}</div>`);
      }
      case 'pn_plate_wait': case 'pn_plate_go':
        if (d.early) return M.result(S, { good: false, icon: ic, title: 'Βιάστηκες!', sub: `Η προσπάθεια ${d.try} δεν μετράει.`, delta: 0 });
        if (d.ms) return idle(S, ui, ic, sec(d.ms), 'Ο χρόνος σου. Δες την οθόνη.');
        return shell(S, 'pplate', ic, `${big(`Προσπάθεια ${d.try} από ${d.tries}`, 24)}${note(S, 'Κοίτα την ΟΘΟΝΗ. Πάτα μόλις πέσει το πιάτο. Όχι πριν!')}${spacer}${round('pplate', 'ΠΑΤΑ ΜΟΛΙΣ<br>ΠΕΣΕΙ', '#2E9C78')}${spacer}`, false);
      case 'pn_plate_res': return idle(S, ui, ic, d.early ? 'Άκυρο' : d.ms ? sec(d.ms) : 'Δεν πρόλαβες', d.best ? `Ο καλύτερός σου χρόνος: ${sec(d.best)}` : 'Έχεις κι άλλη προσπάθεια.');
      case 'pn_rope': {
        const v = KF.VILLAGE[d.team] || KF.VILLAGE.a; const n = Math.max(d.taps || 0, ui.rope && ui.rope.seq === S.seq ? ui.rope.n : 0);
        return shell(S, 'prope', ic, `${big(v.name, 28)}${spacer}${round('prope', 'ΤΡΑΒΑ!', v.c, `<br><span id="ropen" class="kf-num" style="font-size: 56px">${n}</span>`)}${spacer}${note(S, 'Πάτα όσο πιο γρήγορα μπορείς!')}`);
      }
      case 'pn_medals': return M.result(S, { good: !!d.place && d.place <= 3, icon: ic, title: d.place ? (d.place <= 3 ? KF.MEDAL[d.place - 1] + ' ' : '') + d.place + 'η θέση' : 'Χωρίς θέση', sub: d.label, delta: d.pts });
    }
    return null;
  }

  M.tableView2 = (S, ui) => {
    if (/^fl_/.test(S.phase)) return flitzani(S, ui);
    if (/^px_/.test(S.phase)) return proxenio(S, ui);
    if (/^pn_/.test(S.phase)) return panigyri(S, ui);
    if (M.tableView3) return M.tableView3(S, ui);
    return null;
  };
})(window);
