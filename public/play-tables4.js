// Οθόνες κινητού: Παντομίμα (Βραδιά), Η Φήμη, Η Δημοπρασία.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, M = KF.M;
  const { hot, av, top, root, body, chipRow, beads, spacer } = KF.MX;
  const { err, note, big } = KF.PX;
  const INK = '#1E130C', CREAM = '#F7F3EA';
  const nm = (p) => E(p ? p.name : '—');
  const fmt = (n) => (KF.fmt ? KF.fmt(n) : String(n));
  const shell = (S, key, type, inner, clock) => root(key + ':' + S.seq, `${top(S)}${body(`${chipRow(S, type, clock === false ? '' : undefined)}${clock === false ? '' : beads(S)}${inner}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S) });
  const idle = (S, ui, icon, title, text) => M.idle(S, ui, { icon, title, sub: text });
  const field = `border: 4px solid ${INK}; background: ${CREAM}; color: ${INK}; box-shadow: 0 5px 0 ${INK};`;
  const bigBtn = (act, label, color, on, extra) => `<button data-act="${act}" ${on === false ? 'disabled' : ''} style="flex: none; width: 100%; height: 72px; border-radius: 22px; border: 4px solid ${INK}; background: ${on === false ? 'rgba(247,243,234,.25)' : color || '#F5C04A'}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 24px; box-shadow: 0 6px 0 ${INK}; cursor: pointer; touch-action: manipulation; ${extra || ''}">${label}</button>`;

  // =====================================================================
  // ΠΑΝΤΟΜΙΜΑ
  // =====================================================================
  function mimos(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'mimos';
    if (S.phase === 'mm_act') {
      if (!S.me || !S.me.kind) return null;
      if (d.mine) return shell(S, 'mma', ic, `${big('Παίξ’ το!', 32)}
        <div style="flex: none; border-radius: 24px; border: 5px solid ${INK}; background: #D2563A; color: ${CREAM}; padding: 26px 18px; text-align: center; box-shadow: 0 8px 0 ${INK}"><span style="display: block; font-weight: 800; font-size: 15px; letter-spacing: 2px; margin-bottom: 6px">Η ΛΕΞΗ ΣΟΥ</span><span style="font-weight: 900; font-size: 40px; line-height: 1.1">${E(d.word || '')}</span></div>
        ${note(S, 'Χωρίς λόγια, χωρίς ήχους, χωρίς να δείχνεις γράμματα. Σήκω όρθιος/α και κάνε το θέατρο!')}
        <div style="flex: none; font-weight: 900; font-size: 20px; text-align: center">Το βρήκαν: ${(d.found || []).length}</div>`);
      if (d.got) return M.result(S, { good: true, icon: ic, title: 'Το βρήκες!', sub: 'Κάτσε και απόλαυσε τους υπόλοιπους.', delta: d.got.pts });
      const a = pm[d.actor]; const tries = d.tries || []; const lastNear = tries.length && tries[tries.length - 1].near;
      return shell(S, 'mmg', ic, `<div style="display: flex; align-items: center; gap: 12px; flex: none">${av(a, 54)}<span style="font-weight: 900; font-size: 22px">Τι παίζει ${nm(a)};</span></div>
        <input id="mmg" data-static maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Γράψε τη μαντεψιά σου…" style="flex: none; display: block; width: 100%; height: 66px; box-sizing: border-box; padding: 0 18px; border-radius: 18px; ${field} font-family: inherit; font-weight: 800; font-size: 24px; outline: none">
        ${bigBtn('mgo', 'Αυτό είναι! ▶')}
        ${lastNear ? `<div style="flex: none; padding: 10px 14px; border-radius: 14px; background: #FFE7A3; color: ${INK}; font-weight: 900; font-size: 18px">🔥 Κοντά! Δοκίμασε κάτι παρόμοιο.</div>` : ''}${err(ui)}
        ${tries.length ? `<div style="display: flex; flex-wrap: wrap; gap: 6px; flex: none">${tries.slice().reverse().map((t) => `<span style="padding: 3px 10px; border-radius: 12px; background: rgba(247,243,234,.15); font-weight: 800; font-size: 15px; text-decoration: line-through">${E(t.g)}</span>`).join('')}</div>` : ''}
        ${note(S, 'Όσες μαντεψιές θες. Όσο πιο γρήγορα, τόσο περισσότεροι πόντοι.')}`);
    }
    if (S.phase === 'mm_a') {
      if (d.mine) return M.result(S, { good: (d.found || []).length > 0, icon: ic, title: (d.found || []).length ? `Σε κατάλαβαν ${(d.found || []).length}!` : 'Δεν σε κατάλαβε κανείς…', sub: `Η λέξη: «${d.word || ''}»`, delta: d.actorPts || 0 });
      if (d.got) return M.result(S, { good: true, icon: ic, title: 'Το βρήκες!', sub: `«${d.word || ''}»`, delta: d.got.pts });
      return M.result(S, { good: false, icon: ic, title: 'Δεν το βρήκες', sub: `Ήταν: «${d.word || ''}»`, delta: 0 });
    }
    return null;
  }

  // =====================================================================
  // Η ΦΗΜΗ
  // =====================================================================
  function fimi(S, ui) {
    const d = S.p || {}; const ic = 'fimi';
    if (d.spectator && S.phase !== 'fm_how') return idle(S, ui, ic, 'Η Φήμη', 'Μπήκες στη μέση. Δες την οθόνη, παίζεις στο επόμενο!');
    switch (S.phase) {
      case 'fm_how': return idle(S, ui, ic, 'Η Φήμη', 'Η οθόνη εξηγεί πώς παίζεται. Ετοίμασε τη μνήμη σου!');
      case 'fm_peek': return shell(S, 'fmp', ic, `${big(d.first ? 'Ο Παντελής σου ψιθυρίζει:' : 'Σου ψιθυρίζουν:', 24)}
        <div style="flex: none; border-radius: 22px; border: 5px solid ${INK}; background: #E5D9F6; color: ${INK}; padding: 20px 18px; box-shadow: 0 8px 0 ${INK}; font-weight: 900; font-size: 25px; line-height: 1.3">«${E(d.text || '')}»</div>
        ${note(S, '🤫 Μάθ’ το απέξω! Σε λίγα δευτερόλεπτα εξαφανίζεται.')}`);
      case 'fm_write':
        if (d.done) return idle(S, ui, ic, 'Τη μετέφερες!', 'Περιμένουμε τους υπόλοιπους να θυμηθούν…');
        return shell(S, 'fmw', ic, `${big('Γράψε τη φήμη', 28)}${note(S, 'Όπως τη θυμάσαι. Όσο πιο πιστά, τόσο περισσότεροι πόντοι.')}
          <textarea id="fmw" data-static maxlength="${d.max || 140}" rows="4" placeholder="Λένε ότι…" style="flex: none; display: block; width: 100%; height: 150px; box-sizing: border-box; resize: none; padding: 12px 16px; border-radius: 18px; ${field} outline: none; font-family: inherit; font-weight: 700; font-size: 20px; line-height: 1.3"></textarea>
          ${err(ui)}${bigBtn('fgo', 'Πάει παρακάτω ▶')}`);
      case 'fm_show':
        if (d.mine) return idle(S, ui, ic, `Φήμη ${d.idx} από ${d.count}`, `Εσύ έγραψες: «${d.mine}» (+${d.pts || 0})`);
        return idle(S, ui, ic, `Φήμη ${d.idx} από ${d.count}`, 'Δες στην οθόνη πού κατέληξε!');
    }
    return null;
  }

  // =====================================================================
  // Η ΔΗΜΟΠΡΑΣΙΑ
  // =====================================================================
  function dimo(S, ui) {
    const d = S.p || {}; const ic = 'dimo';
    if (d.spectator && S.phase !== 'dm_how') return idle(S, ui, ic, 'Η Δημοπρασία', 'Μπήκες στη μέση. Δες την οθόνη, παίζεις στο επόμενο!');
    const wallet = `<div style="flex: none; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 14px; border-radius: 16px; background: rgba(247,243,234,.12); font-weight: 900; font-size: 20px">👛 Έχεις <span style="color: #F5C04A">${fmt(d.me || 0)} δρχ.</span></div>`;
    switch (S.phase) {
      case 'dm_how': return idle(S, ui, ic, 'Η Δημοπρασία', `Ξεκινάς με ${fmt(d.start || 1000)} δραχμές. Η οθόνη εξηγεί τα υπόλοιπα.`);
      case 'dm_bid': {
        if (d.bid !== undefined) return idle(S, ui, ic, d.bid ? `Πόνταρες ${fmt(d.bid)} δρχ.` : 'Πάσο!', 'Περιμένουμε τις υπόλοιπες προσφορές…');
        const v = ui.dmv && ui.dmv.seq === S.seq ? ui.dmv.v : 0; const max = Math.max(0, d.me || 0);
        const inside = d.inside && KF.DMB[d.inside];
        const add = (n, l) => `<button data-act="dadd" data-v="${n}" style="height: 52px; border-radius: 14px; border: 3px solid ${INK}; background: ${CREAM}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 18px; box-shadow: 0 4px 0 ${INK}; cursor: pointer; touch-action: manipulation">${l}</button>`;
        return shell(S, 'dmb', ic, `${wallet}
          ${inside ? `<div style="flex: none; border-radius: 20px; border: 4px dashed #F5C04A; background: rgba(0,0,0,.35); padding: 12px 14px; display: flex; align-items: center; gap: 12px"><span style="font-size: 40px">${inside[3]}</span><span style="display: flex; flex-direction: column"><span style="font-weight: 800; font-size: 13px; letter-spacing: 2px; color: #F5C04A">🕵️ ΜΟΝΟ ΕΣΥ ΞΕΡΕΙΣ ΤΙ ΕΧΕΙ</span><span style="font-weight: 900; font-size: 22px">${E(inside[0])}</span><span style="font-weight: 700; font-size: 15px">${E(inside[1])}</span></span></div>`
            : note(S, '🕵️ Κάποιος ξέρει τι έχει το κουτί. Μήπως παρασύρει τους άλλους;')}
          <div style="flex: none; text-align: center; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; font-size: 64px; line-height: 1; color: #F5C04A">${fmt(v)} <span style="font-size: 26px; color: ${CREAM}">δρχ.</span></div>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; flex: none">${add(10, '+10')}${add(50, '+50')}${add(100, '+100')}${add(250, '+250')}${add(-50, '−50')}${add(-100, '−100')}${add('max', 'Όλα!')}${add('zero', '0')}</div>
          ${err(ui)}${spacer}
          ${bigBtn('dgo', v ? `Ποντάρω ${fmt(v)} δρχ.` : 'Πάσο (0)', v ? '#F5C04A' : CREAM)}`);
      }
      case 'dm_open': {
        const r = d.res || {}; const me = S.me && S.me.id; const b = KF.DMB[r.k] || KF.DMB.empty;
        if (r.win === me) { const net = r.k === 'share' ? -r.paid : r.gain - r.paid; return M.result(S, { good: net >= 0, icon: ic, title: `${b[3]} ${b[0]}!`, sub: `Το πήρες με ${fmt(r.paid)} δρχ. Τώρα έχεις ${fmt(d.me || 0)}.`, delta: null }); }
        if (r.k === 'steal' && r.from === me) return M.result(S, { good: false, icon: ic, title: 'Σε έκλεψαν!', sub: `Ο πορτοφολάς σού πήρε ${fmt(r.gain)} δρχ.`, delta: null });
        return idle(S, ui, ic, `${b[3]} ${b[0]}`, `${b[1]} · Έχεις ${fmt(d.me || 0)} δρχ.`);
      }
    }
    return null;
  }


  // =====================================================================
  // ΜΕΤΑΓΛΩΤΤΙΣΗ
  // =====================================================================
  function metag(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'metag';
    if (!S.me || !S.me.kind) return null;
    const who = d.who === 'p' ? 'ο Παντελής' : (pm[d.star] ? (pm[d.star].id === S.me.id ? 'εσύ (είσαι στο σκετσάκι!)' : pm[d.star].name) : 'ο πελάτης');
    switch (S.phase) {
      case 'mt_write':
        if (d.done) return idle(S, ui, ic, 'Η ατάκα σου μπήκε!', `«${d.mine}»`);
        return shell(S, 'mtw' + d.idx, ic, `<div style="flex: none; border-radius: 20px; border: 4px solid ${INK}; background: #2C5E8C; color: ${CREAM}; padding: 12px 16px"><span style="display: block; font-weight: 800; font-size: 13px; letter-spacing: 2px">ΤΟ ΣΚΕΤΣΑΚΙ (ΔΕΣ ΤΗΝ ΟΘΟΝΗ)</span><span style="font-weight: 800; font-size: 18px; line-height: 1.3">${E(KF.MTS[d.scene] || '')}</span></div>
          ${big(`Τι λέει ${E(who)};`, 24)}
          <textarea id="mtw" data-static maxlength="${d.max || 70}" rows="2" placeholder="Η ατάκα…" style="flex: none; display: block; width: 100%; height: 100px; box-sizing: border-box; resize: none; padding: 12px 16px; border-radius: 18px; ${field} outline: none; font-family: inherit; font-weight: 800; font-size: 21px; line-height: 1.3"></textarea>
          ${err(ui)}${bigBtn('mtgo', 'Στη μεταγλώττιση! 🎬')}`);
      case 'mt_show': return idle(S, ui, ic, 'Κοίτα την οθόνη!', `${d.n || 0} εκδοχές, μία μία. Σε λίγο ψηφίζεις την καλύτερη.`);
      case 'mt_vote': {
        if (d.mine !== null && d.mine !== undefined) return idle(S, ui, ic, 'Ψήφισες!', 'Περιμένουμε τους υπόλοιπους…');
        return shell(S, 'mtv' + d.idx, ic, `${big('Ποια ήταν η καλύτερη;', 24)}
          <div style="display: flex; flex-direction: column; gap: 8px; flex: none">${(d.opts || []).map((o) => `<button data-act="mtvote" data-v="${o.i}" ${o.own ? 'disabled' : ''} style="text-align: left; padding: 12px 14px; border-radius: 16px; border: 3px solid ${INK}; background: ${o.own ? 'rgba(247,243,234,.2)' : CREAM}; color: ${INK}; font-family: inherit; font-weight: 800; font-size: 17px; line-height: 1.25; box-shadow: ${o.own ? 'none' : `0 4px 0 ${INK}`}; cursor: pointer; touch-action: manipulation; opacity: ${o.own ? 0.55 : 1}"><b>${o.i + 1}.</b> «${E(o.text)}»${o.own ? ' <b>(δική σου)</b>' : ''}</button>`).join('')}</div>${err(ui)}`);
      }
      case 'mt_res':
        if (d.mine) return M.result(S, { good: d.n > 0, icon: ic, title: d.n ? `${d.n} ${d.n === 1 ? 'ψήφος' : 'ψήφοι'}!` : 'Καμία ψήφος…', sub: `«${d.mine}»`, delta: d.pts || 0 });
        return idle(S, ui, ic, 'Η καλύτερη μεταγλώττιση', d.top ? `«${d.top.text}»` : '');
    }
    return null;
  }

  M.tableView4 = (S, ui) => {
    if (/^mm_/.test(S.phase)) return mimos(S, ui);
    if (/^fm_/.test(S.phase)) return fimi(S, ui);
    if (/^dm_/.test(S.phase)) return dimo(S, ui);
    if (/^mt_/.test(S.phase)) return metag(S, ui);
    return M.tableView5 ? M.tableView5(S, ui) : null;
  };
})(window);
