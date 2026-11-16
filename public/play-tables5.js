// Οθόνες κινητού: Το Χριστουγεννιάτικο Τραπέζι.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, M = KF.M;
  const { hot, av, top, root, body, chipRow, beads, spacer } = KF.MX;
  const { err, note, big } = KF.PX;
  const INK = '#1E130C', CREAM = '#F7F3EA', GOLD = '#F5C04A', GREEN = '#2E9C78', RED = '#B8322A';
  const nm = (p) => E(p ? p.name : '—');
  const fmt = (n) => (KF.fmt ? KF.fmt(n) : String(n));
  const shell = (S, key, type, inner, clock) => root(key + ':' + S.seq, `${top(S)}${body(`${chipRow(S, type, clock === false ? '' : undefined)}${clock === false ? '' : beads(S)}${inner}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S) });
  const idle = (S, ui, icon, title, text) => M.idle(S, ui, { icon, title, sub: text });
  const field = `border: 4px solid ${INK}; background: ${CREAM}; color: ${INK}; box-shadow: 0 5px 0 ${INK};`;
  const btn = (act, v, label, color, extra, off) => `<button data-act="${act}" ${v !== undefined && v !== null ? `data-v="${E(String(v))}"` : ''} ${off ? 'disabled' : ''} style="flex: none; width: 100%; min-height: 64px; padding: 10px 14px; border-radius: 20px; border: 4px solid ${INK}; background: ${off ? 'rgba(247,243,234,.22)' : color || CREAM}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 20px; line-height: 1.2; box-shadow: ${off ? 'none' : `0 5px 0 ${INK}`}; cursor: pointer; touch-action: manipulation; opacity: ${off ? 0.55 : 1}; ${extra || ''}">${label}</button>`;
  const box = (bgc, label, text, size) => `<div style="flex: none; border-radius: 20px; border: 4px solid ${INK}; background: ${bgc}; color: ${CREAM}; padding: 12px 16px">${label ? `<span style="display: block; font-weight: 800; font-size: 13px; letter-spacing: 2px; margin-bottom: 2px">${label}</span>` : ''}<span style="font-weight: 900; font-size: ${size || 22}px; line-height: 1.2">${text}</span></div>`;
  const spect = (S, ui, ic, name) => idle(S, ui, ic, name, 'Μπήκες στη μέση. Δες την οθόνη, παίζεις στο επόμενο!');

  // =====================================================================
  // ΤΟΝ ΞΕΡΕΙΣ;
  // =====================================================================
  function kseris(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'kseris';
    if (d.spectator) return spect(S, ui, ic, 'Τον ξέρεις;');
    if (S.phase === 'kx_how') return idle(S, ui, ic, 'Τον ξέρεις;', 'Η οθόνη εξηγεί πώς παίζεται. Πόσο καλά ξέρεις τους φίλους σου;');
    const s = pm[d.sub]; const optL = (o) => (o.id ? `<span style="display: inline-flex; align-items: center; gap: 10px">${av(pm[o.id], 40)}${nm(pm[o.id])}</span>` : E(o.t));
    if (S.phase === 'kx_q') {
      if (!S.me || !S.me.kind) return null;
      if (d.my !== null && d.my !== undefined) return idle(S, ui, ic, d.mine ? 'Απάντησες κρυφά 🤫' : 'Μάντεψες!', d.mine ? 'Ας δούμε αν σε ξέρουν…' : 'Περιμένουμε τους υπόλοιπους…');
      return shell(S, 'kxq' + d.idx, ic, `${box('#3D63C9', d.mine ? 'ΕΣΥ ΕΙΣΑΙ Ο ΠΡΩΤΑΓΩΝΙΣΤΗΣ' : `ΤΙ ΘΑ ΕΛΕΓΕ ${(s ? s.name : '').toLocaleUpperCase('el')};`, E(d.text), 20)}
        ${note(S, d.mine ? 'Απάντησε ειλικρινά (κρυφά). Αν σε μαντέψουν οι μισοί και πάνω, +300.' : 'Μάντεψε τι θα διαλέξει. Σωστό = +200.')}
        <div style="display: flex; flex-direction: column; gap: 8px; flex: none">${d.opts.map((o, i) => btn('kxpick', i, `<span style="display: flex; align-items: center; gap: 10px; text-align: left"><b style="color: #3D63C9">${'ΑΒΓΔ'[i]}</b> ${optL(o)}</span>`)).join('')}</div>${err(ui)}`);
    }
    if (S.phase === 'kx_a') {
      const r = d.res || {}; const o = d.opts[r.pick]; const pl = o ? (o.id ? (pm[o.id] || {}).name : o.t) : '';
      if (d.mine) return M.result(S, { good: !!d.pts, icon: ic, title: d.pts ? 'Σε ξέρουν!' : 'Δεν σε ξέρουν!', sub: `Οι ${r.right ? r.right.length : 0} από τους ${Object.keys(r.guess || {}).length} το βρήκαν.`, delta: d.pts || 0 });
      if (r.pick === null || r.pick === undefined) return idle(S, ui, ic, 'Δεν απάντησε!', `${s ? s.name : ''} το σκεφτόταν ακόμα…`);
      return M.result(S, { good: !!d.pts, icon: ic, title: d.pts ? 'Τον/την ξέρεις!' : 'Έπεσες έξω!', sub: `Διάλεξε: ${pl}`, delta: d.pts || 0 });
    }
    return null;
  }

  // =====================================================================
  // Η ΜΟΙΡΑΣΙΑ
  // =====================================================================
  const BETS = [['deal', '🤝 Συμφωνία', 'Μοιράζουν και οι δύο', GREEN], ['one', '🗡️ Προδοσία', 'Ένας τα παίρνει όλα', '#8C3B5A'], ['war', '💥 Πόλεμος', 'Τα παίρνουν και οι δύο, μένουν με άδεια χέρια', RED]];
  function moirasia(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'moirasia';
    if (d.spectator) return spect(S, ui, ic, 'Η Μοιρασιά');
    if (S.phase === 'mo_how') return idle(S, ui, ic, 'Η Μοιρασιά', 'Η οθόνη εξηγεί πώς παίζεται. Ποιον εμπιστεύεσαι;');
    if (!S.me || !S.me.kind) return null;
    const other = (d.pair || []).find((id) => id !== S.me.id); const oname = other === '__p' ? 'τον Παντελή' : nm(pm[other]);
    const potLine = `<div style="flex: none; text-align: center; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; font-size: 56px; line-height: 1; color: ${GOLD}">💰 ${fmt(d.pot || 0)}</div>`;
    if (S.phase === 'mo_talk') {
      if (d.mine) return shell(S, 'mot', ic, `${potLine}${big('ΜΙΛΗΣΤΕ ΦΩΝΑΧΤΑ!', 30)}${note(S, `Εσύ και ${oname}. Πείσε, υποσχέσου, απείλησε. Μετά αποφασίζεις κρυφά.`)}${spacer}
        ${d.ready ? '<div style="flex: none; text-align: center; font-weight: 900; font-size: 20px">✓ Περιμένουμε και τον άλλον…</div>' : btn('moready', null, '✓ Τα είπαμε', GOLD)}`);
      const names = (d.pair || []).map((id) => (id === '__p' ? 'Παντελής' : (pm[id] || {}).name)).join(' & ');
      if (d.bet) { const b = BETS.find((x) => x[0] === d.bet); return idle(S, ui, ic, `Πόνταρες: ${b ? b[1] : ''}`, `Άκου τι λένε ${names}. Μην τους εμπιστεύεσαι.`); }
      return shell(S, 'mob', ic, `${box('#C9962B', 'ΠΟΝΤΑΡΕ (+200)', `${E(names)} θα…`, 22)}
        <div style="display: flex; flex-direction: column; gap: 8px; flex: none">${BETS.map((b) => btn('mobet', b[0], `${b[1]}<br><span style="font-weight: 700; font-size: 14px">${b[2]}</span>`, CREAM, `border-left: 12px solid ${b[3]}; text-align: left`)).join('')}</div>${err(ui)}`);
    }
    if (S.phase === 'mo_pick') {
      if (!d.mine) return idle(S, ui, ic, 'Αποφασίζουν…', d.bet ? `Πόνταρες: ${(BETS.find((x) => x[0] === d.bet) || [])[1] || ''}` : 'Δεν πόνταρες αυτή τη φορά.');
      if (d.choice) return idle(S, ui, ic, d.choice === 'take' ? 'Τα παίρνεις 💰' : 'Μοιράζεις 🤝', 'Κράτα σοβαρό πρόσωπο…');
      return shell(S, 'mop', ic, `${potLine}${big('Τι κάνεις;', 30)}${note(S, `Κρυφά. ${oname === 'τον Παντελή' ? 'Ο Παντελής έχει ήδη αποφασίσει.' : 'Ούτε ' + oname + ' βλέπει τι πατάς.'}`)}
        ${btn('mopick', 'share', '🤝 ΜΟΙΡΑΖΩ', GREEN, `min-height: 120px; font-size: 32px; color: ${CREAM}`)}
        ${btn('mopick', 'take', '💰 ΤΑ ΠΑΙΡΝΩ', RED, `min-height: 120px; font-size: 32px; color: ${CREAM}`)}${err(ui)}`);
    }
    if (S.phase === 'mo_reveal') {
      const r = d.res || {}; const t = r.out === 'deal' ? 'Συμφωνία!' : r.out === 'war' ? 'Πόλεμος!' : 'Προδοσία!';
      if (d.mine) return M.result(S, { good: (d.gain || 0) > 0, icon: ic, title: t, sub: r.out === 'one' ? (d.gain ? 'Τα πήρες όλα. Ιούδα!' : 'Σε πρόδωσαν!') : r.out === 'deal' ? 'Μισά-μισά, τίμια.' : 'Κανείς τίποτα.', delta: d.gain || 0 });
      if (d.bet) return M.result(S, { good: d.betWon, icon: ic, title: t, sub: d.betWon ? 'Το μάντεψες!' : 'Δεν το μάντεψες.', delta: d.betWon ? 200 : 0 });
      return idle(S, ui, ic, t, 'Δες την οθόνη!');
    }
    return null;
  }

  // =====================================================================
  // ΤΑΜΠΟΥ
  // =====================================================================
  function tampou(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'tampou';
    if (d.spectator) return spect(S, ui, ic, 'Ταμπού');
    if (S.phase === 'tb_how') return idle(S, ui, ic, 'Ταμπού του Ρεβεγιόν', 'Η οθόνη εξηγεί πώς παίζεται. Προσοχή στο στόμα!');
    const card = (c) => `<div style="flex: none; border-radius: 22px; border: 5px solid ${INK}; background: ${CREAM}; color: ${INK}; overflow: hidden; box-shadow: 0 7px 0 ${INK}">
      <div style="padding: 16px; background: #2E7A5A; color: ${CREAM}; text-align: center; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; font-size: ${c.w.length > 12 ? 34 : 44}px; line-height: 1">${E(c.w)}</div>
      <div style="padding: 10px 16px; display: flex; flex-direction: column; gap: 4px">${c.b.map((x) => `<span style="font-weight: 900; font-size: 22px; color: ${RED}">🚫 ${E(x)}</span>`).join('')}</div></div>`;
    if (S.phase === 'tb_ready') {
      if (d.mine) return idle(S, ui, ic, 'Ετοιμάσου!', 'Σε λίγο περιγράφεις. Κράτα το κινητό έτσι που να μην το βλέπουν.');
      if (d.cop) return idle(S, ui, ic, '🚨 Είσαι χωροφύλακας', `Θα βλέπεις την κάρτα. Αν ${(pm[d.desc] || {}).name || ''} πει απαγορευμένη λέξη, πάτα τη σειρήνα.`);
      return idle(S, ui, ic, `Περιγράφει: ${(pm[d.desc] || {}).name || ''}`, 'Φώναξε τις μαντεψιές σου!');
    }
    if (S.phase === 'tb_turn') {
      if (d.mine && d.card) {
        const pend = d.pend ? `<div style="flex: none; padding: 8px 10px; border-radius: 16px; background: rgba(247,243,234,.12)"><span style="display: block; font-weight: 800; font-size: 14px; margin-bottom: 6px">Ποιος βρήκε το «${E(d.pend.w)}»; (+100)</span><div style="display: flex; flex-wrap: wrap; gap: 6px">${(d.cands || []).map((id) => `<button data-act="tbwho" data-v="${id}" style="padding: 6px 10px; border-radius: 14px; border: 3px solid ${INK}; background: ${CREAM}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 15px; cursor: pointer">${nm(pm[id])}</button>`).join('')}</div></div>` : '';
        return shell(S, 'tbd', ic, `${card(d.card)}
          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 10px; flex: none">${btn('tbok', d.cid, '✅ Σωστό!', GOLD, 'min-height: 90px; font-size: 26px')}${btn('tbskip', d.cid, '⏭ Πάσο', CREAM, 'min-height: 90px')}</div>
          ${pend}${note(S, `Βρήκαν: ${d.found.length}. Μη δείχνεις την οθόνη!`)}`);
      }
      if (d.cop && d.card) return shell(S, 'tbc', ic, `${card(d.card)}
        <button data-act="tbbuzz" data-v="${d.cid}" style="flex: none; width: 100%; height: 170px; border-radius: 30px; border: 6px solid ${INK}; background: ${RED}; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 46px; box-shadow: 0 10px 0 ${INK}; cursor: pointer; touch-action: manipulation">🚨 ΤΑΜΠΟΥ!</button>${err(ui)}
        ${note(S, 'Πάτα ΜΟΝΟ αν ακούσεις τη λέξη ή απαγορευμένη. Ή αν δείχνει με τα χέρια.')}`);
      return idle(S, ui, ic, 'Φώναξε!', `${(pm[d.desc] || {}).name || ''} περιγράφει. Βρήκατε ${d.found.length}.`);
    }
    if (S.phase === 'tb_sum') {
      if (d.mine) return M.result(S, { good: d.pts > 0, icon: ic, title: `${d.found.length} ${d.found.length === 1 ? 'λέξη' : 'λέξεις'}!`, sub: d.buzzed.length ? `${d.buzzed.length} ταμπού σε έπιασαν.` : 'Καθαρά, χωρίς ταμπού.', delta: d.pts || 0 });
      return idle(S, ui, ic, `Βρήκατε ${d.found.length}`, 'Ετοιμαστείτε για τον επόμενο!');
    }
    return null;
  }

  // =====================================================================
  // ΤΟ ΔΩΡΟ ΤΟΥ ΑΙΩΝΑ
  // =====================================================================
  function doro(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'doro';
    if (d.spectator) return spect(S, ui, ic, 'Το Δώρο του Αιώνα');
    switch (S.phase) {
      case 'gf_how': return idle(S, ui, ic, 'Το Δώρο του Αιώνα', 'Η οθόνη εξηγεί πώς παίζεται. Ζέστανε το δάχτυλο!');
      case 'gf_draw': {
        if (d.done) return idle(S, ui, ic, 'Ωραίο δώρο!', 'Περιμένουμε τους υπόλοιπους καλλιτέχνες…');
        const col = ui.pcol || d.pal[0]; const wid = ui.pwid || d.wid[1];
        return root('gfdraw:' + S.seq, `${top(S)}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; padding: 12px 16px 20px">${chipRow(S, ic)}
    <div style="flex: none; padding: 8px 14px; border-radius: 16px; border: 4px solid ${INK}; background: ${CREAM}; color: ${INK}"><span style="display: block; font-weight: 800; font-size: 12px; letter-spacing: 2px; color: #2E7A5A">ΖΩΓΡΑΦΙΣΕ ΕΝΑ ΠΑΡΑΛΟΓΟ ΔΩΡΟ · ΙΔΕΑ (ΑΝ ΘΕΣ)</span><span style="font-weight: 900; font-size: 18px">${E(d.idea || '')}</span></div>
    <canvas id="kfc" data-static width="1000" height="750" style="width: 100%; aspect-ratio: 4 / 3; display: block; box-sizing: border-box; border-radius: 16px; border: 4px solid ${INK}; background: #FFFFFF; touch-action: none; flex: none"></canvas>
    <div style="display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 5px; flex: none">${d.pal.map((c) => `<button data-act="pcol" data-v="${c}" aria-label="χρώμα" aria-pressed="${c === col}" style="aspect-ratio: 1; padding: 0; border-radius: 50%; border: ${c === col ? `4px solid ${GOLD}` : `3px solid ${INK}`}; background: ${c}; cursor: pointer"></button>`).join('')}</div>
    <div style="display: flex; gap: 8px; align-items: center; flex: none">${d.wid.map((w) => `<button data-act="pwid" data-v="${w}" aria-label="πάχος" aria-pressed="${w === wid}" style="flex: 1; height: 46px; border-radius: 14px; border: 3px solid ${w === wid ? GOLD : INK}; background: ${w === wid ? 'rgba(245,192,74,.25)' : CREAM}; display: flex; align-items: center; justify-content: center; cursor: pointer"><span style="width: ${Math.min(30, Math.max(6, w / 2))}px; height: ${Math.min(30, Math.max(6, w / 2))}px; border-radius: 50%; background: ${INK}"></span></button>`).join('')}
      <button data-act="undo" style="flex: 1.3; height: 46px; border-radius: 14px; border: 3px solid ${INK}; background: ${CREAM}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 15px; cursor: pointer">↶ Πίσω</button>
      <button data-act="clearc" style="flex: 1.3; height: 46px; border-radius: 14px; border: 3px solid ${INK}; background: #C8553D; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 15px; cursor: pointer">Σβήσ’ τα</button></div>
    ${err(ui)}${btn('gfdone', null, 'Έτοιμο το δώρο ✓', GOLD)}
  </div>`, { hot: hot(S) });
      }
      case 'gf_card':
        if (d.done) return idle(S, ui, ic, 'Οι κάρτες σου μπήκαν!', 'Θα καταλήξουν σε ξένα δώρα. Χε χε.');
        return shell(S, 'gfc', ic, `${big('Γράψε 2 κάρτες για δώρα', 24)}${note(S, 'Θα κολληθούν σε ζωγραφιές που δεν έχεις δει. π.χ. «Σου αξίζουν τα πάντα. Δυστυχώς, έφτασαν μόνο για αυτό.»')}
          ${['gfa', 'gfb'].map((id, i) => `<textarea id="${id}" data-static maxlength="${d.max || 70}" rows="2" placeholder="Κάρτα ${i + 1}…" style="flex: none; display: block; width: 100%; height: 84px; box-sizing: border-box; resize: none; padding: 10px 14px; border-radius: 16px; ${field} outline: none; font-family: inherit; font-weight: 800; font-size: 18px; line-height: 1.3"></textarea>`).join('')}
          ${err(ui)}${btn('gfcards', null, 'Στείλ’ τες ✉️', GOLD)}`);
      case 'gf_build': {
        if (d.done) return idle(S, ui, ic, 'Τυλίχτηκε! 🎁', 'Σε λίγο οι μάχες των δώρων.');
        const sel = ui.gf && ui.gf.seq === S.seq ? ui.gf : (ui.gf = { seq: S.seq });
        const dTaken = (x) => x.taken; const ok = sel.d && sel.c && sel.to;
        const tw = Math.floor(((S._w || 360) - 60) / 3);
        return shell(S, 'gfb', ic, `<span style="font-weight: 900; font-size: 16px; flex: none">1. Διάλεξε ζωγραφιά</span>
          <div style="display: grid; grid-template-columns: repeat(${Math.min(3, d.dr.length)}, 1fr); gap: 8px; flex: none">${d.dr.map((x) => `<button data-act="gfsel" data-v="d:${x.id}" ${dTaken(x) ? 'disabled' : ''} style="padding: 3px; border-radius: 12px; border: 4px solid ${sel.d === x.id ? GOLD : INK}; background: ${sel.d === x.id ? GOLD : CREAM}; opacity: ${dTaken(x) ? 0.35 : 1}; cursor: pointer">${KF.drawSVG(x, 96)}</button>`).join('')}</div>
          <span style="font-weight: 900; font-size: 16px; flex: none">2. Διάλεξε κάρτα</span>
          <div style="display: flex; flex-direction: column; gap: 6px; flex: none">${d.cards.map((c) => `<button data-act="gfsel" data-v="c:${c.id}" ${c.taken ? 'disabled' : ''} style="text-align: left; padding: 8px 12px; border-radius: 12px; border: 3px solid ${sel.c === c.id ? GOLD : INK}; background: ${sel.c === c.id ? '#FFE7A3' : CREAM}; color: ${INK}; font-family: inherit; font-style: italic; font-weight: 800; font-size: 15px; line-height: 1.25; opacity: ${c.taken ? 0.35 : 1}; cursor: pointer">«${E(c.text)}»</button>`).join('')}</div>
          <span style="font-weight: 900; font-size: 16px; flex: none">3. Για ποιον είναι;</span>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; flex: none">${d.cands.map((id) => `<button data-act="gfsel" data-v="t:${id}" style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px 4px 4px; border-radius: 20px; border: 3px solid ${sel.to === id ? GOLD : INK}; background: ${sel.to === id ? '#FFE7A3' : CREAM}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 15px; cursor: pointer">${av(pm[id], 30)}${nm(pm[id])}</button>`).join('')}</div>
          ${err(ui)}${btn('gfbuild', null, ok ? 'Τύλιξέ το! 🎁' : 'Διάλεξε και τα τρία', ok ? GOLD : CREAM, '', !ok)}`);
      }
      case 'gf_battle': {
        if (!d.can) return idle(S, ui, ic, 'Το δικό σου δώρο παλεύει!', 'Δεν ψηφίζεις σε αυτή τη μάχη. Κάνε προσευχή.');
        if (d.vote !== null && d.vote !== undefined) return idle(S, ui, ic, `Ψήφισες το ${d.vote + 1}`, 'Περιμένουμε τους υπόλοιπους…');
        const opt = (gft, i) => `<button data-act="gfvote" data-v="${i}" style="flex: none; display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px; border-radius: 20px; border: 4px solid ${INK}; background: ${CREAM}; color: ${INK}; font-family: inherit; text-align: left; box-shadow: 0 5px 0 ${INK}; cursor: pointer; touch-action: manipulation">
          <span style="flex: none; width: 46px; height: 46px; border-radius: 50%; background: ${GOLD}; border: 3px solid ${INK}; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 26px">${i + 1}</span>
          <span style="flex: none">${KF.drawSVG(gft.d, 110)}</span><span style="font-weight: 800; font-size: 14px; line-height: 1.25"><b>Για ${nm(pm[gft.to])}:</b> «${E(gft.card)}»</span></button>`;
        return shell(S, 'gfv', ic, `${big('Ποιο δώρο κερδίζει;', 26)}${opt(d.a, 0)}${opt(d.b, 1)}${err(ui)}`);
      }
      case 'gf_hit': return d.mineWin ? M.result(S, { good: true, icon: ic, title: 'Νίκη!', sub: 'Ένα δώρο με δικό σου κομμάτι κέρδισε.', delta: 100 }) : idle(S, ui, ic, 'Η μάχη τελείωσε!', 'Δες την οθόνη.');
      case 'gf_win':
        if (d.rec && (d.want === null || d.want === undefined)) return shell(S, 'gfw', ic, `${big('Το Δώρο της Χρονιάς είναι για σένα!', 26)}${note(S, `«${E(d.g ? d.g.card : '')}»`)}
          ${btn('gfwant', 1, '😍 ΤΟ ΘΕΛΩ!', GREEN, `min-height: 110px; font-size: 30px; color: ${CREAM}`)}${btn('gfwant', 0, '🙅 ΠΑΡ’ ΤΟ ΠΙΣΩ', RED, `min-height: 110px; font-size: 30px; color: ${CREAM}`)}`, false);
        return idle(S, ui, ic, 'Το Δώρο της Χρονιάς', d.want === true ? 'Το θέλει! 😍' : d.want === false ? 'Το γύρισε πίσω! 🙅' : 'Ο παραλήπτης αποφασίζει…');
    }
    return null;
  }

  // =====================================================================
  // ΧΙΟΝΟΠΟΛΕΜΟΣ
  // =====================================================================
  const XS = { seen: -1, frost: 0, seq: -1 };
  function newPuzzle(ui, S) {
    const pair = KF.XPP[Math.floor(Math.random() * KF.XPP.length)]; const flip = Math.random() < 0.5;
    ui.xpz = { seq: S.seq, a: flip ? pair[1] : pair[0], b: flip ? pair[0] : pair[1], odd: Math.floor(Math.random() * 16), n: (ui.xpz ? ui.xpz.n : 0) + 1 };
  }
  KF.xpNew = newPuzzle;
  function xioni(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S); const ic = 'xioni';
    if (d.spectator) return spect(S, ui, ic, 'Χιονοπόλεμος');
    if (S.phase === 'xp_how') return idle(S, ui, ic, 'Χιονοπόλεμος', 'Η οθόνη εξηγεί πώς παίζεται. Ζέστανε τα δάχτυλα!');
    if (S.phase === 'xp_go') return idle(S, ui, ic, d.round === 2 ? 'Γύρος 2: διπλές ❄!' : 'Έτοιμος/η;', 'Βρες το παράταιρο, πέτα χιονόμπαλες, τρίψε το χιόνι!');
    if (S.phase === 'xp_end') return M.result(S, { good: d.rank === 1, icon: ic, title: d.rank === 1 ? 'Πρώτος/η!' : `${d.rank}ος/η`, sub: `Έλυσες ${d.mine} γρίφους.`, delta: (d.mine || 0) * 50 });
    if (S.phase !== 'xp_play') return null;
    if (!ui.xpz || ui.xpz.seq !== S.seq) newPuzzle(ui, S);
    const z = ui.xpz; const locked = ui.xplock && ui.xplock > Date.now();
    const others = (d.order || []).filter((id) => id !== d.me); const nb = d.myBalls || 0;
    return root('xpp:' + S.seq, `${top(S)}${body(`<div style="display: flex; align-items: center; justify-content: space-between; flex: none"><span style="font-weight: 900; font-size: 22px">✓ ${d.myProg || 0}</span><span style="font-size: 26px; letter-spacing: 2px">${'❄'.repeat(nb) || '<span style="font-size: 16px; font-weight: 800; opacity: .7">καμία χιονόμπαλα</span>'}</span>${beads ? '' : ''}</div>
      <span style="font-weight: 900; font-size: 18px; flex: none; text-align: center">Βρες το παράταιρο!</span>
      <div data-key="z${z.n}" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; flex: none; ${locked ? 'opacity: .4; filter: grayscale(1)' : ''}">${Array.from({ length: 16 }, (_, i) => `<button data-act="xpcell" data-v="${i}" style="aspect-ratio: 1; border-radius: 14px; border: 3px solid ${INK}; background: ${CREAM}; font-size: 34px; line-height: 1; padding: 0; cursor: pointer; touch-action: manipulation">${i === z.odd ? z.b : z.a}</button>`).join('')}</div>
      <span style="font-weight: 900; font-size: 16px; flex: none; text-align: center">${nb ? 'Πέτα χιονόμπαλα σε:' : 'Λύσε για να πάρεις χιονόμπαλες'}</span>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; flex: none">${others.map((id) => `<button data-act="xpthrow" data-v="${id}" ${nb ? '' : 'disabled'} style="display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px; border-radius: 16px; border: 3px solid ${INK}; background: ${nb ? '#DCEBF7' : 'rgba(247,243,234,.2)'}; color: ${INK}; font-family: inherit; font-weight: 900; font-size: 12px; width: 72px; cursor: pointer; touch-action: manipulation; opacity: ${nb ? 1 : 0.5}">${av(pm[id], 44)}<span style="max-width: 64px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(pm[id])}</span></button>`).join('')}</div>
      <div id="xpfrost" data-static style="position: absolute; inset: 0; z-index: 30; pointer-events: none; opacity: 0; transition: opacity .15s; background: radial-gradient(circle at 30% 30%, rgba(255,255,255,.98), rgba(220,235,247,.97)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; touch-action: none; color: #1E3A5A">
        <span style="font-size: 90px">☃️</span><span style="font-weight: 900; font-size: 34px">ΣΕ ΧΤΥΠΗΣΑΝ!</span><span style="font-weight: 800; font-size: 22px">Τρίψε την οθόνη για να ξεπαγώσεις</span></div>`, '12px 16px 20px', 'gap: 10px; position: relative')}`, { hot: hot(S) });
  }
  // μετά από κάθε σχεδίαση: χιόνι όταν σε χτυπάνε, και τρίψιμο για να φύγει
  KF.afterRender = (S) => {
    const el = document.getElementById('xpfrost');
    if (!el || !S || S.phase !== 'xp_play' || !S.p) { XS.frost = 0; return; }
    if (XS.seq !== S.seq) { XS.seq = S.seq; XS.seen = S.p.myHits || 0; XS.frost = 0; }
    const h = S.p.myHits || 0; if (h > XS.seen) { XS.frost = Math.min(100, XS.frost + 55 * (h - XS.seen)); XS.seen = h; if (navigator.vibrate) navigator.vibrate([60, 40, 120]); }
    const paint = () => { el.style.opacity = String(Math.min(1, XS.frost / 70)); el.style.pointerEvents = XS.frost > 0 ? 'auto' : 'none'; };
    if (!el._bound) {
      el._bound = true;
      const rub = (n) => (e) => { if (XS.frost <= 0) return; e.preventDefault(); XS.frost = Math.max(0, XS.frost - n); paint(); };
      el.addEventListener('pointermove', rub(2.2)); el.addEventListener('pointerdown', rub(6)); el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    }
    paint();
  };


  // =====================================================================
  // ΤΑ ΔΩΡΑ ΤΟΥ ΠΑΝΤΕΛΗ
  // =====================================================================
  const GPN = { gold: '🪙 Χρυσές λίρες', mid: '🍬 Λουκούμια', coal: '🪨 Κάρβουνο', steal: '👛 Πορτοφολάς', share: '🍻 Κερνάει' };
  function gifts(S, ui) {
    const d = S.p || {}; const ic = 'doro';
    if (!S.me || !S.me.kind) return null;
    if (S.phase === 'gp_pick') {
      if (d.mine !== null && d.mine !== undefined) return idle(S, ui, ic, `Διάλεξες το ${d.mine + 1}!`, 'Σταυροκοπήσου…');
      return shell(S, 'gpp', ic, `${big('Τα δώρα του Παντελή', 28)}${d.peek ? box('#2E7A5A', '🕵️ ΕΙΣΑΙ ΤΕΛΕΥΤΑΙΟΣ/Α: ΚΡΥΦΟΚΟΙΤΑΞΕΣ', `Το ${d.peek.i + 1} έχει: ${GPN[d.peek.k]}`, 20) : note(S, 'Ίδιο δώρο με κάποιον άλλον = ίδια τύχη.')}
        ${[0, 1, 2].map((i) => btn('gppick', i, `🎁 Δώρο ${i + 1}`, GOLD, 'min-height: 92px; font-size: 30px')).join('')}${err(ui)}`);
    }
    if (S.phase === 'gp_open') { const k = d.ks && d.ks[d.mine]; return M.result(S, { good: (d.delta || 0) >= 0, icon: ic, title: GPN[k] || 'Δώρο', sub: 'Αυτό είχε το δώρο σου.', delta: d.delta || 0 }); }
    return null;
  }

  M.tableView5 = (S, ui) => {
    if (/^kx_/.test(S.phase)) return kseris(S, ui);
    if (/^mo_/.test(S.phase)) return moirasia(S, ui);
    if (/^tb_/.test(S.phase)) return tampou(S, ui);
    if (/^gf_/.test(S.phase)) return doro(S, ui);
    if (/^xp_/.test(S.phase)) return xioni(S, ui);
    if (/^gp_/.test(S.phase)) return gifts(S, ui);
    return null;
  };
})(window);
