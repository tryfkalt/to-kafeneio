// Οθόνες κινητού: Πάρ' τα Όλα.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, M = KF.M;
  const { hot, av, top, root, body, lbl, chipRow, beads, spacer } = KF.MX;
  const { err, note, big } = KF.PX;
  const INK = '#1E130C', CREAM = '#F7F3EA';
  const nm = (p) => E(p ? p.name : '—');
  const shell = (S, key, type, inner, clock) => root(key + ':' + S.seq, `${top(S)}${body(`${chipRow(S, type, clock === false ? '' : undefined)}${clock === false ? '' : beads(S)}${inner}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S) });
  const idle = (S, ui, icon, title, text) => M.idle(S, ui, { icon, title, sub: text });
  if (!document.getElementById('ko-css')) { const k = document.createElement('style'); k.id = 'ko-css'; k.textContent = '@keyframes koWob{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}.ko-wob{animation:koWob .35s ease-in-out infinite;transform-origin:50% 0}.kf-calm .ko-wob{animation:none}'; document.head.appendChild(k); }

  // =====================================================================
  // ΠΑΡ' ΤΑ ΟΛΑ
  // =====================================================================
  const F = (k) => KF.PTF[k] || KF.PTF.none;
  const myStack = (d) => `<div style="display: flex; align-items: center; justify-content: center; gap: 8px; flex: none; padding: 8px 14px; border-radius: 18px; background: rgba(247,243,234,.12); font-weight: 900; font-size: 20px">${KF.kour(30)} Έχεις ${d.me || 0} · στο ταψί ${d.pot || 0}</div>`;
  function partaola(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'partaola'; const sp = pm[d.spinner];
    if (d.spectator && S.phase !== 'pt_how') return idle(S, ui, ic, 'Πάρ’ τα Όλα', 'Μπήκες στη μέση. Δες την οθόνη, παίζεις στο επόμενο!');
    switch (S.phase) {
      case 'pt_how': return idle(S, ui, ic, 'Πάρ’ τα Όλα', `Η οθόνη εξηγεί πώς παίζεται. Ξεκινάς με ${d.start || 10} κουραμπιέδες.`);
      case 'pt_spin':
        if (!d.mine) return idle(S, ui, ic, `Γυρίζει ${KF.ton ? '' : ''}${nm(sp)}`, `Έχεις ${d.me || 0} κουραμπιέδες. Ετοιμάσου: μόλις πει τι έπεσε, μπορείς να πατήσεις «Ψέματα!».`);
        return shell(S, 'pspin', ic, `${big('Σειρά σου!', 34)}${note(S, 'Γύρνα τη σβούρα. Το αποτέλεσμα θα το δεις μόνο εσύ.')}${myStack(d)}${err(ui)}${spacer}
          <button data-act="pspin" style="flex: none; width: 260px; height: 260px; align-self: center; border-radius: 50%; border: 6px solid ${INK}; background: #F5C04A; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 30px; line-height: 1.1; box-shadow: 0 10px 0 ${INK}; cursor: pointer; touch-action: manipulation">🌀<br>Γύρνα τη<br>σβούρα!</button>${spacer}`);
      case 'pt_claim': {
        if (!d.mine) return idle(S, ui, ic, `${nm(sp)} κοιτάει κρυφά…`, 'Σε λίγο θα πει τι έπεσε. Αν δεν τον/την πιστεύεις, πάτα «Ψέματα!».');
        if (d.claim) return idle(S, ui, ic, `Είπες: «${F(d.claim)[1]}»`, 'Πόκερ φέις. Ας δούμε αν θα σε πιστέψουν…');
        const real = F(d.face);
        return shell(S, 'pclaim', ic, `<div style="flex: none; border-radius: 22px; border: 4px solid ${INK}; background: ${real[2]}; color: ${CREAM}; padding: 12px 16px; display: flex; align-items: center; gap: 12px">
            <span style="font-size: 44px">${real[3]}</span><span style="display: flex; flex-direction: column"><span style="font-weight: 800; font-size: 14px; letter-spacing: 2px">ΕΠΕΣΕ (ΜΟΝΟ ΕΣΥ ΤΟ ΞΕΡΕΙΣ)</span><span style="font-weight: 900; font-size: 26px; line-height: 1.05">${E(real[1])}</span></span></div>
          ${lbl('ΤΙ ΘΑ ΠΕΙΣ; ΑΛΗΘΕΙΑ Η ΜΠΛΟΦΑ', '#F5C04A')}
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; flex: none">${(d.faces || KF.PTORDER).map((k) => { const f = F(k); const truth = k === d.face;
            return `<button data-act="pclaim" data-v="${k}" style="min-height: 64px; padding: 6px 8px; border-radius: 16px; border: ${truth ? '4px solid #F5C04A' : `3px solid ${INK}`}; background: ${f[2]}; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 16px; line-height: 1.1; cursor: pointer; touch-action: manipulation">${f[3]} ${E(f[1])}${truth ? '<br><span style="font-size: 12px; letter-spacing: 1px">✓ ΑΛΗΘΕΙΑ</span>' : ''}</button>`; }).join('')}</div>
          ${myStack(d)}${err(ui)}`);
      }
      case 'pt_doubt': {
        const f = F(d.claim);
        if (d.mine) return idle(S, ui, ic, `Είπες: «${f[1]}»`, 'Κράτα σοβαρό πρόσωπο. Οι άλλοι αποφασίζουν αν σε πιστεύουν.');
        if (d.doubted) return idle(S, ui, ic, 'Είπες «Ψέματα!»', 'Ας δούμε αν είχες δίκιο…');
        return shell(S, 'pdoubt', ic, `<div style="flex: none; border-radius: 22px; border: 4px solid ${INK}; background: ${f[2]}; color: ${CREAM}; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px">
            <span style="font-weight: 800; font-size: 14px; letter-spacing: 2px">${nm(sp).toLocaleUpperCase('el')} ΛΕΕΙ:</span><span style="font-weight: 900; font-size: 30px; line-height: 1.05">«${E(f[1])}»</span></div>
          ${note(S, 'Αν πατήσεις και λέει ψέματα, σου δίνει 2. Αν λέει αλήθεια, του/της δίνεις εσύ 2.')}${spacer}
          <button data-act="pdoubt" style="flex: none; width: 100%; height: 220px; border-radius: 34px; border: 6px solid ${INK}; background: #B8322A; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 54px; box-shadow: 0 10px 0 ${INK}; cursor: pointer; touch-action: manipulation">🫵 ΨΕΜΑΤΑ!</button>
          ${spacer}${myStack(d)}${err(ui)}`);
      }
      case 'pt_reveal': {
        const r = d.res || {}; const n = d.delta || 0;
        const t = d.mine ? (r.caught ? 'Σε έπιασαν!' : r.lie ? 'Η μπλόφα πέρασε!' : r.doubt && r.doubt.length ? 'Σε αμφισβήτησαν άδικα!' : 'Είπες αλήθεια') : n > 0 ? 'Κέρδισες!' : n < 0 ? 'Έχασες' : r.lie ? (r.caught ? 'Τον/την έπιασαν!' : 'Ήταν μπλόφα!') : 'Έλεγε αλήθεια';
        return M.result(S, { good: n > 0 || (d.mine && r.lie && !r.caught), icon: ic, title: t, sub: `Έπεσε «${F(d.face)[1].replace(/!$/, '')}». Έχεις τώρα ${d.me || 0} κουραμπιέδες.`, delta: n * 100 });
      }
      case 'pt_table': return idle(S, ui, ic, `${d.place || '—'}η θέση`, `Έχεις ${d.me || 0} κουραμπιέδες (${(d.me || 0) * 100} πόντοι).`);
    }
    return null;
  }


  // =====================================================================
  // ΤΟ ΨΕΜΑ
  // =====================================================================
  const handView = (d, ui, S, pick) => { const sel = pick && ui.ysel && ui.ysel.seq === S.seq ? ui.ysel.ids : [];
    const h = (d.hand || []).slice().sort((a, b) => a.r - b.r || a.s - b.s); const w = h.length > 12 ? 44 : h.length > 8 ? 52 : 64;
    return `<div style="display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; flex: none; padding-top: 10px">${h.map((c) => { const on = sel.includes(c.id);
      return pick ? `<button data-act="ysel" data-v="${c.id}" aria-pressed="${on}" style="padding: 0; border: none; background: none; cursor: pointer; touch-action: manipulation; transform: ${on ? 'translateY(-10px)' : 'none'}; transition: transform .12s">${KF.ycard(c, w, on ? 'box-shadow: 0 0 0 4px #F5C04A' : '')}</button>` : KF.ycard(c, w); }).join('')}</div>`; };
  const RK = (r, f) => (KF.YR[r] || KF.YR[1])[f];
  function psema(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'psema'; const cur = pm[d.cur];
    if (d.spectator && S.phase !== 'ys_how') return idle(S, ui, ic, 'Το Ψέμα', 'Μπήκες στη μέση. Δες την οθόνη, παίζεις στο επόμενο!');
    switch (S.phase) {
      case 'ys_how': return shell(S, 'yshow', ic, `${big('Τα χαρτιά σου', 28)}${note(S, 'Η οθόνη εξηγεί πώς παίζεται. Κράτα τα χαρτιά σου κρυφά!')}${handView(d, ui, S)}`, false);
      case 'ys_turn': {
        if (!d.mine) return shell(S, 'ysw', ic, `${big(`Παίζει ${nm(cur)}`, 26)}${note(S, `Ζητάμε <b>${E(RK(d.rank, 2))}</b>. Ετοιμάσου για το «Ψέμα!».`)}${handView(d, ui, S)}`);
        const n = ui.ysel && ui.ysel.seq === S.seq ? ui.ysel.ids.length : 0;
        return shell(S, 'ysp', ic, `${big('Σειρά σου!', 30)}${note(S, `Ζητάμε <b>${E(RK(d.rank, 2))}</b>. Διάλεξε 1 έως ${d.max || 4} χαρτιά. Δεν έχεις; Μπλόφαρε!`)}${handView(d, ui, S, true)}${err(ui)}${spacer}
          <button data-act="ygo" ${n ? '' : 'disabled'} style="flex: none; height: 76px; border-radius: 22px; border: 4px solid ${INK}; background: ${n ? '#F5C04A' : 'rgba(247,243,234,.25)'}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 24px; box-shadow: 0 6px 0 ${INK}; cursor: pointer">${n ? `Ρίξ’ τα: «${E(KF.yclaim(n, d.rank))}»` : 'Διάλεξε χαρτιά'}</button>`);
      }
      case 'ys_doubt': {
        const pl = d.played || {};
        if (d.mine) return idle(S, ui, ic, `Είπες «${KF.yclaim(pl.n, pl.rank)}»`, 'Σοβαρό πρόσωπο. Θα σε πιστέψουν;');
        if (d.doubter) return idle(S, ui, ic, d.doubter === (S.me && S.me.id) ? 'Είπες «Ψέμα!»' : `«Ψέμα!» είπε ${nm(pm[d.doubter])}`, 'Τα χαρτιά γυρίζουν στην οθόνη…');
        return shell(S, 'ysd', ic, `<div style="flex: none; border-radius: 22px; border: 4px solid ${INK}; background: #1E5C3A; color: ${CREAM}; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px">
            <span style="font-weight: 800; font-size: 14px; letter-spacing: 2px">${nm(cur).toLocaleUpperCase('el')} ΛΕΕΙ:</span><span style="font-weight: 900; font-size: 30px; line-height: 1.05">«${E(KF.yclaim(pl.n, pl.rank))}»</span></div>
          ${note(S, 'Μετράει ο πρώτος που θα πατήσει. Αν έχεις δίκιο, τη στοίβα την παίρνει αυτός/ή. Αν όχι, εσύ.')}
          <button data-act="ydoubt" style="flex: none; width: 100%; height: 170px; border-radius: 30px; border: 6px solid ${INK}; background: #B8322A; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 50px; box-shadow: 0 10px 0 ${INK}; cursor: pointer; touch-action: manipulation">🫵 ΨΕΜΑ!</button>
          ${handView(d, ui, S)}${err(ui)}`);
      }
      case 'ys_reveal': {
        const r = d.res || {}; const me = S.me && S.me.id;
        if (r.taker === me) return M.result(S, { good: false, icon: ic, title: 'Πήρες τη στοίβα!', sub: `Έχεις τώρα ${(d.hand || []).length} χαρτιά.`, delta: 0 });
        if (r.winner === me) return M.result(S, { good: true, icon: ic, title: 'Ξεφορτώθηκες!', sub: 'Δεν έχεις άλλα χαρτιά.', delta: 1500 });
        if (r.doubter === me) return M.result(S, { good: true, icon: ic, title: 'Τον/την έπιασες!', sub: `Η στοίβα πήγε στον/στην ${(pm[r.by] || {}).name || ''}.`, delta: 200 });
        return idle(S, ui, ic, r.lie ? (r.doubter ? 'Ήταν ψέμα!' : 'Ψέμα που πέρασε') : 'Ήταν αλήθεια', `Σου μένουν ${(d.hand || []).length} χαρτιά.`);
      }
    }
    return null;
  }


  // =====================================================================
  // ΤΟ ΚΟΜΠΟΛΟΪ
  // =====================================================================
  const kcatBox = (d) => `<div style="flex: none; border-radius: 22px; border: 4px solid ${INK}; background: #C26A1E; color: ${CREAM}; padding: 12px 16px; display: flex; flex-direction: column; gap: 2px">
      <span style="font-weight: 800; font-size: 13px; letter-spacing: 2px">ΚΑΤΗΓΟΡΙΑ</span><span style="font-weight: 900; font-size: 26px; line-height: 1.1">${E(d.cat || '')}</span></div>`;
  const recent = (d) => (d.words && d.words.length ? `<div style="display: flex; flex-wrap: wrap; gap: 6px; flex: none">${d.words.slice(-6).reverse().map((w) => `<span style="padding: 3px 10px; border-radius: 14px; background: rgba(247,243,234,.16); font-weight: 800; font-size: 15px; text-decoration: line-through; opacity: .8">${E(w.w)}</span>`).join('')}</div>` : '');
  function kompoloi(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'kompoloi'; const me = S.me && S.me.id;
    if (d.spectator && S.phase !== 'ko_how') return idle(S, ui, ic, 'Το Κομπολόι', 'Μπήκες στη μέση. Δες την οθόνη, παίζεις στο επόμενο!');
    switch (S.phase) {
      case 'ko_how': return idle(S, ui, ic, 'Το Κομπολόι', 'Η οθόνη εξηγεί πώς παίζεται. Ετοίμασε τα δάχτυλα!');
      case 'ko_cat': return shell(S, 'kocat', ic, `${kcatBox(d)}${big(d.mine ? 'Ξεκινάς εσύ!' : `Ξεκινά ${nm(pm[d.holder])}`, 28)}${note(S, 'Σκέψου από τώρα μια λέξη…')}`, false);
      case 'ko_play': {
        if (!d.mine) return shell(S, 'kow', ic, `${kcatBox(d)}<div style="display: flex; align-items: center; gap: 12px; flex: none">${av(pm[d.holder], 56)}<span style="font-weight: 900; font-size: 24px">Το κρατάει ${nm(pm[d.holder])}</span></div>
          ${note(S, 'Σκέψου λέξη! Μπορεί να έρθει σε σένα από στιγμή σε στιγμή.')}${recent(d)}`, false);
        const others = (d.order || []).filter((id) => id !== me); const noBack = others.length > 1;
        return shell(S, 'kop' + d.n, ic, `<div style="display: flex; align-items: center; gap: 10px; flex: none"><span class="ko-wob" style="display: inline-block">${KF.kompoloi(46, true)}</span>${big('Το έχεις εσύ!', 28)}</div>${kcatBox(d)}
          <input id="kow" data-static maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Γράψε μια λέξη…" style="flex: none; display: block; width: 100%; height: 64px; box-sizing: border-box; padding: 0 18px; border: 4px solid ${INK}; border-radius: 18px; background: ${CREAM}; color: ${INK}; font-family: inherit; font-weight: 800; font-size: 24px; outline: none">
          ${recent(d)}${err(ui)}
          <span style="font-weight: 800; font-size: 16px; flex: none">…και πέτα το σε:</span>
          <div style="display: grid; grid-template-columns: repeat(${others.length > 6 ? 3 : 2}, 1fr); gap: 8px; flex: none">${others.map((id) => { const p = pm[id]; const off = noBack && id === d.prev;
            return `<button data-act="kthrow" data-v="${id}" ${off ? 'disabled' : ''} style="display: flex; align-items: center; gap: 8px; height: 64px; padding: 0 10px; border-radius: 18px; border: 4px solid ${INK}; background: ${off ? 'rgba(247,243,234,.2)' : '#F5C04A'}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 18px; box-shadow: ${off ? 'none' : `0 5px 0 ${INK}`}; cursor: pointer; touch-action: manipulation; opacity: ${off ? 0.5 : 1}">${av(p, 40)}<span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${off ? '↩ ' : ''}${nm(p)}</span></button>`; }).join('')}</div>`, false);
      }
      case 'ko_boom':
        if (d.burnt) return M.result(S, { good: false, icon: ic, title: 'ΜΠΑΜ! Κάηκες!', sub: 'Σου έσκασε στα χέρια.', delta: 0 });
        if (d.safe) return M.result(S, { good: true, icon: ic, title: 'Γλίτωσες!', sub: `Κάηκε ${(pm[d.boom && d.boom.id] || {}).name || ''}.`, delta: 150 });
        return idle(S, ui, ic, 'ΜΠΑΜ!', `Κάηκε ${nm(pm[d.boom && d.boom.id])}.`);
    }
    return null;
  }


  // =====================================================================
  // ΠΟΙΟΣ ΘΑ…; (Βραδιά)
  // =====================================================================
  function poios(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'poios'; const me = S.me && S.me.id;
    const qbox = `<div style="flex: none; border-radius: 22px; border: 4px solid ${INK}; background: #3D63C9; color: ${CREAM}; padding: 14px 16px; font-weight: 900; font-size: 24px; line-height: 1.2">${E(d.q || '')}</div>`;
    if (S.phase === 'pw_q') {
      if (!S.me || !S.me.kind) return null;
      if (d.mine) return idle(S, ui, ic, `Ψήφισες: ${nm(pm[d.mine])}`, 'Ας δούμε αν σκέφτεστε το ίδιο…');
      const ids = d.cands || [];
      return shell(S, 'pwq' + d.idx, ic, `${qbox}<span style="font-weight: 800; font-size: 16px; flex: none">Πάτα έναν (ναι, μπορείς και τον εαυτό σου):</span>
        <div style="display: grid; grid-template-columns: repeat(${ids.length > 6 ? 3 : 2}, 1fr); gap: 8px; flex: none">${ids.map((id) => { const p = pm[id]; if (!p) return '';
          return `<button data-act="pwvote" data-v="${id}" style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 6px; border-radius: 18px; border: 4px solid ${INK}; background: ${id === me ? '#FFE7A3' : CREAM}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 17px; box-shadow: 0 5px 0 ${INK}; cursor: pointer; touch-action: manipulation">${av(p, 56)}<span style="max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${id === me ? 'Εγώ!' : nm(p)}</span></button>`; }).join('')}</div>${err(ui)}`);
    }
    if (S.phase === 'pw_a') {
      const r = d.res || {}; const top = r.top || []; const names = top.map((id) => nm(pm[id])).join(' & ');
      if (top.includes(me)) return M.result(S, { good: true, icon: ic, title: 'Εσένα διάλεξαν!', sub: d.q || '', delta: d.pts || 0 });
      if (d.pts) return M.result(S, { good: true, icon: ic, title: 'Ξέρεις την παρέα!', sub: `Βγήκε: ${top.map((id) => (pm[id] || {}).name || '').join(' & ')}`, delta: d.pts });
      return M.result(S, { good: false, icon: ic, title: top.length ? `Βγήκε: ${top.map((id) => (pm[id] || {}).name || '').join(' & ')}` : 'Κανείς δεν ψήφισε', sub: d.mine ? `Εσύ ψήφισες ${(pm[d.mine] || {}).name || ''}.` : 'Δεν ψήφισες.', delta: 0 });
    }
    return null;
  }

  M.tableView3 = (S, ui) => {
    if (/^pt_/.test(S.phase)) return partaola(S, ui);
    if (/^ys_/.test(S.phase)) return psema(S, ui);
    if (/^ko_/.test(S.phase)) return kompoloi(S, ui);
    if (/^pw_/.test(S.phase)) return poios(S, ui);
    return M.tableView4 ? M.tableView4(S, ui) : null;
  };
})(window);
