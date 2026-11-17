// Οθόνες κινητού για τα «τραπέζια»: Η Ζαβολιά, Οι Τραγιάσκες.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, M = KF.M;
  const { hot, av, icon, top, root, body, lbl, btn, chipRow, beads, tvHint, spacer } = KF.MX;
  const INK = '#1E130C', CREAM = '#F7F3EA';
  const sub = (S) => (hot(S) ? '#E9C9DA' : '#C9D6EA');
  const err = (ui) => (ui.error ? `<p role="alert" style="margin: 0; font-weight: 800; font-size: 16px; color: #F4B3A3">${E(ui.error)}</p>` : '');
  const sel = (S, ui) => (ui.zp && ui.zp.seq === S.seq ? ui.zp.v : null);
  const note = (S, t) => `<p style="margin: 0; font-size: 15px; line-height: 1.3; color: ${sub(S)}">${t}</p>`;
  const big = (t, size) => `<span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: ${size || 26}px; line-height: 1.1">${t}</span>`;
  const panel = (inner, bgc, border) => `<div style="flex: none; border-radius: 20px; border: 3px solid ${border || 'rgba(247,243,234,.25)'}; background: ${bgc || 'rgba(247,243,234,.08)'}; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px">${inner}</div>`;
  // πλέγμα παικτών για επιλογή
  const grid = (S, ids, picked, act, opts) => {
    const pm = KF.byId(S); const o = opts || {};
    const cell = (id) => {
      const on = id === picked; const p = pm[id]; const none = id === 'none';
      return `<button data-act="${act}" data-v="${E(id)}" ${o.locked ? 'disabled' : ''} aria-pressed="${on}" style="position: relative; height: 98px; box-sizing: border-box; padding: 6px 4px; border-radius: 18px; border: 4px solid ${on ? '#E3A92B' : 'rgba(247,243,234,.22)'}; background: ${on ? 'rgba(227,169,43,.24)' : 'rgba(247,243,234,.07)'}; color: inherit; font-family: inherit; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; opacity: ${o.locked && !on ? 0.4 : 1}">
        ${none ? '<span style="font-size: 40px; line-height: 1">🤷</span>' : av(p, 52)}<span style="font-weight: 800; font-size: 15px; line-height: 1.1; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis">${none ? 'Κανέναν' : E(p ? p.name : '?')}</span>
        ${o.tag && o.tag[id] ? `<span style="position: absolute; top: 3px; right: 5px; font-size: 18px">${o.tag[id]}</span>` : ''}</button>`;
    };
    return `<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; flex: none">${ids.map(cell).join('')}</div>`;
  };

  // =====================================================================
  // Η ΖΑΒΟΛΙΑ
  // =====================================================================
  const roleCard = (S, d) => {
    const ro = KF.zrole(d.role); const pm = KF.byId(S);
    const names = (ids) => ids.map((id) => pm[id]).filter(Boolean).map((p) => `<span style="display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px 2px 2px; border-radius: 20px; background: rgba(30,19,12,.1); font-weight: 800; font-size: 16px">${av(p, 30)}${E(p.name)}</span>`).join(' ');
    return `<div class="kf-marble kf-pop" style="flex: none; border: 4px solid ${INK}; border-radius: 22px; box-shadow: 0 7px 0 ${INK}; padding: 16px 18px; display: flex; flex-direction: column; align-items: center; gap: 8px; color: ${INK}; text-align: center">
      <span style="font-size: 72px; line-height: 1.25">${ro.e}</span>
      <span class="kf-lbl" style="font-size: 14px; letter-spacing: 2px; color: ${ro.team === 'z' ? '#A8412C' : '#2E7A5A'}">${ro.team === 'z' ? 'ΟΜΑΔΑ ΖΑΒΟΛΙΑΡΗΔΩΝ' : 'ΟΜΑΔΑ ΚΑΦΕΝΕΙΟΥ'}</span>
      <span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 32px; line-height: 1.05">${E(ro.name)}</span>
      <span style="font-weight: 600; font-size: 17px; line-height: 1.3">${E(ro.text)}</span>
      ${d.mates && d.mates.length ? `<div style="display: flex; flex-direction: column; gap: 6px; align-items: center"><span class="kf-lbl" style="font-size: 13px; color: #A8412C">ΟΙ ΣΥΝΕΝΟΧΟΙ ΣΟΥ</span><div style="display: flex; flex-wrap: wrap; gap: 6px; justify-content: center">${names(d.mates)}</div></div>` : ''}
      ${d.bosses && d.bosses.length ? `<div style="display: flex; flex-direction: column; gap: 6px; align-items: center"><span class="kf-lbl" style="font-size: 13px; color: #A8412C">Ο ΖΑΒΟΛΙΑΡΗΣ ΕΙΝΑΙ</span><div style="display: flex; flex-wrap: wrap; gap: 6px; justify-content: center">${names(d.bosses)}</div></div>` : ''}
      ${d.checks && d.checks.length ? `<div style="display: flex; flex-direction: column; gap: 4px; align-self: stretch"><span class="kf-lbl" style="font-size: 13px; color: #2F6FD0">ΤΙ ΕΧΕΙΣ ΔΕΙ</span>${d.checks.map((c) => { const p = pm[c.id]; return p ? `<div style="display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 16px">${av(p, 30)}<span style="flex: 1; text-align: left">${E(p.name)}</span><span style="color: ${c.bad ? '#A8412C' : '#2E7A5A'}">${c.bad ? '🃏 ΖΑΒΟΛΙΑΡΗΣ' : '✓ καθαρός'}</span></div>` : ''; }).join('')}</div>` : ''}
    </div>`;
  };
  // «Ο ρόλος μου»: κρυφός μέχρι να τον ζητήσεις
  const roleBar = (S, ui) => {
    const d = S.p; if (!d.role) return '';
    return ui.zshow ? `${roleCard(S, d)}<button data-act="zshow" style="flex: none; height: 44px; border-radius: 14px; border: 2px solid rgba(247,243,234,.4); background: transparent; color: ${CREAM}; font-family: inherit; font-weight: 800; font-size: 16px">Κρύψε τον ρόλο</button>`
      : `<button data-act="zshow" style="flex: none; height: 44px; border-radius: 14px; border: 2px dashed rgba(247,243,234,.4); background: transparent; color: ${CREAM}; font-family: inherit; font-weight: 800; font-size: 16px">👁 Ο ρόλος μου (κρυφά!)</button>`;
  };
  const zShell = (S, ui, key, inner, opts) => root(key + ':' + S.seq, `${top(S)}${body(`${chipRow(S, 'zavolia', (opts || {}).noClock ? '' : undefined)}${inner}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S) });
  const ghostNote = (S) => panel(`<div style="display: flex; align-items: center; gap: 10px"><span style="font-size: 40px; line-height: 1">👻</span>${big('Είσαι φάντασμα', 22)}</div>${note(S, 'Βλέπεις τα πάντα, αλλά δεν μιλάς και δεν κάνεις νοήματα. Στην ψηφοφορία στοιχηματίζεις για πόντους.')}`);

  const JOB = {
    hit: { t: 'Ποιον βγάζετε εκτός απόψε;', s: 'Βλέπεις τι διαλέγουν οι άλλοι Ζαβολιάρηδες. Συμφωνήστε χωρίς να μιλήσετε.', go: 'Αυτόν!' },
    check: { t: 'Ποιον ελέγχεις απόψε;', s: 'Θα μάθεις αμέσως αν είναι ζαβολιάρης.', go: 'Έλεγξέ τον' },
    guard: { t: 'Ποιον προσέχεις απόψε;', s: 'Αν οι Ζαβολιάρηδες διαλέξουν αυτόν, τον σώζεις. Μπορείς και τον εαυτό σου.', go: 'Τον προσέχω' },
    decoy: { t: 'Ποιον υποψιάζεσαι;', s: 'Δεν αλλάζει κάτι: όλοι πατάνε κάτι τη νύχτα, για να μη φαίνεται ποιος έχει ρόλο.', go: 'Αυτόν υποψιάζομαι' }
  };
  function zvNight(S, ui) {
    const d = S.p; const pm = KF.byId(S);
    if (!d.alive) return zShell(S, ui, 'zn', `${ghostNote(S)}${note(S, '🌙 Νύχτα. Οι ζωντανοί κάνουν τα δικά τους.')}${spacer}${roleBar(S, ui)}`);
    const J = JOB[d.job] || JOB.decoy; const picked = d.mine || sel(S, ui); const locked = !!d.mine;
    const tag = {}; (d.matePicks || []).forEach((m) => { tag[m.target] = '🃏'; });
    const tp = pm[d.mine];
    const after = !locked ? '' : d.job === 'check' && d.found !== null && d.found !== undefined
      ? `<div class="kf-pop" style="flex: none; border-radius: 20px; border: 4px solid ${INK}; background: ${d.found ? '#F4B3A3' : '#CFE8D8'}; color: ${INK}; padding: 14px 16px; display: flex; align-items: center; gap: 12px">${av(tp, 56)}<span style="font-weight: 900; font-size: 21px; line-height: 1.15">${E(tp ? tp.name : '')}: ${d.found ? '🃏 ΖΑΒΟΛΙΑΡΗΣ!' : 'φαίνεται καθαρός.'}</span></div>`
      : `<p style="margin: 0; text-align: center; font-weight: 800; font-size: 18px; color: #9ED3BE">Έγινε. Κάνε τον κοιμισμένο… 😴</p>`;
    return zShell(S, ui, 'zn', `${beads(S)}
      <div style="display: flex; align-items: center; gap: 10px; flex: none"><span style="font-size: 38px; line-height: 1">🌙</span>${big(J.t, 25)}</div>
      ${note(S, J.s)}
      ${grid(S, d.targets || [], picked, 'zsel', { locked, tag })}
      ${d.job === 'hit' && (d.matePicks || []).length ? note(S, '🃏 = εκεί έχει δείξει συνένοχός σου') : ''}
      ${err(ui)}
      ${locked ? after : btn(S, picked ? J.go : 'Διάλεξε κάποιον', 'zgo', undefined, { disabled: !picked || ui.busy })}
      ${spacer}${roleBar(S, ui)}`);
  }
  function zvVote(S, ui) {
    const d = S.p; const picked = d.mine || sel(S, ui); const locked = !!d.mine;
    if (d.ghost) {
      return zShell(S, ui, 'zv', `${beads(S)}${ghostNote(S)}
        ${d.teamBet ? note(S, `Στοίχημα νίκης: <b>${d.teamBet === 'z' ? 'οι Ζαβολιάρηδες' : 'το Καφενείο'}</b> (+200 αν βγει)`) : `<div style="display: flex; flex-direction: column; gap: 8px; flex: none">${lbl('ΠΟΙΟΣ ΘΑ ΚΕΡΔΙΣΕΙ ΣΤΟ ΤΕΛΟΣ; (ΜΙΑ ΦΟΡΑ)', '#F5C04A')}<div style="display: flex; gap: 8px"><button data-act="zteam" data-v="k" style="flex: 1; height: 54px; border-radius: 16px; border: 3px solid ${INK}; background: #2E7A5A; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 17px">☕ Το Καφενείο</button><button data-act="zteam" data-v="z" style="flex: 1; height: 54px; border-radius: 16px; border: 3px solid ${INK}; background: #A8412C; color: ${CREAM}; font-family: inherit; font-weight: 900; font-size: 17px">🃏 Οι Ζαβολιάρηδες</button></div></div>`}
        ${big('Ποιον θα διώξουν;', 23)}
        ${grid(S, (d.targets || []).concat(['none']), picked, 'zsel', { locked })}
        ${err(ui)}
        ${locked ? `<p style="margin: 0; text-align: center; font-weight: 800; font-size: 18px; color: #9ED3BE">Στοίχημα κατατέθηκε! +200 αν βγει.</p>` : btn(S, picked ? 'Στοιχηματίζω' : 'Διάλεξε', 'zgo', undefined, { disabled: !picked || ui.busy })}${spacer}`);
    }
    if (!d.alive) return M.idle(S, ui, { icon: 'zavolia', title: 'Ψηφοφορία', sub: 'Κοίτα την οθόνη.' });
    return zShell(S, ui, 'zv', `${beads(S)}
      <div style="display: flex; align-items: center; gap: 10px; flex: none"><span style="font-size: 38px; line-height: 1">🗳️</span>${big('Ποιον διώχνουμε;', 26)}</div>
      ${note(S, 'Κρυφή ψήφος. Φεύγει όποιος πάρει τις περισσότερες· σε ισοψηφία, κανείς.')}
      ${grid(S, (d.targets || []).concat(['none']), picked, 'zsel', { locked })}
      ${err(ui)}
      ${locked ? `<p style="margin: 0; text-align: center; font-weight: 800; font-size: 18px; color: #9ED3BE">Ψήφισες. Πόκερ φέις!</p>` : btn(S, picked ? 'Ψηφίζω' : 'Διάλεξε', 'zgo', undefined, { disabled: !picked || ui.busy })}
      ${spacer}${roleBar(S, ui)}`);
  }
  function zavolia(S, ui) {
    const d = S.p || {}; const pm = KF.byId(S);
    if (d.spectator && S.phase !== 'zv_how') return M.idle(S, ui, { icon: 'zavolia', title: 'Η Ζαβολιά τρέχει', sub: 'Μπήκες στη μέση. Κάτσε να δεις, παίζεις στο επόμενο!' });
    switch (S.phase) {
      case 'zv_how': return M.idle(S, ui, { icon: 'zavolia', title: 'Η Ζαβολιά', sub: 'Ο Παντελής εξηγεί τους κανόνες στην τηλεόραση. Σε λίγο παίρνεις κρυφά τον ρόλο σου.' });
      case 'zv_roles':
        if (d.seen) return zShell(S, ui, 'zr', `${beads(S)}<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center"><span style="font-size: 80px; line-height: 1">🤐</span>${big('Το ’χεις. Τσιμουδιά!', 28)}${note(S, 'Περιμένουμε να δουν όλοι τον ρόλο τους.')}</div>${roleBar(S, ui)}`);
        return zShell(S, ui, 'zr', `${beads(S)}
          ${ui.zshow ? `${roleCard(S, d)}${btn(S, 'Το είδα, το κρύβω', 'zseen')}` : `<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center"><span style="font-size: 90px; line-height: 1">🤫</span>${big('Ο ρόλος σου είναι μυστικός', 28)}${note(S, 'Βεβαιώσου ότι δεν κοιτάει κανείς την οθόνη σου.')}</div>${btn(S, 'Δείξε τον ρόλο μου', 'zshow')}`}`);
      case 'zv_night': return zvNight(S, ui);
      case 'zv_dawn':
        if (d.isVictim) return M.result(S, { good: false, icon: 'zavolia', title: 'Σε έβγαλαν εκτός!', sub: 'Έγινες φάντασμα 👻', delta: 0, note: 'Μη μιλάς, μην κάνεις νοήματα. Στην ψηφοφορία στοιχηματίζεις για πόντους.' });
        return M.idle(S, ui, { icon: 'zavolia', title: 'Ξημέρωσε!', sub: 'Κοίτα την οθόνη: τι έγινε τη νύχτα;' });
      case 'zv_talk':
        return zShell(S, ui, 'zt', `${beads(S)}
          ${d.alive ? `<div style="flex: none; display: flex; align-items: center; gap: 12px"><span style="font-size: 44px; line-height: 1">🗣️</span>${big('Κουβέντα! Ποιος κλέβει;', 25)}</div>${note(S, 'Κατηγόρησε, δικαιολογήσου, μπλόφαρε. Όταν τα πείτε, πατήστε «Πάμε παρακάτω».')}` : ghostNote(S)}
          ${spacer}${roleBar(S, ui)}`);
      case 'zv_vote': return zvVote(S, ui);
      case 'zv_out': {
        if (d.isOut) return M.result(S, { good: false, icon: 'zavolia', title: 'Σε έδιωξαν!', sub: 'Έγινες φάντασμα 👻', delta: 0, note: 'Μη μιλάς άλλο. Στις επόμενες ψηφοφορίες στοιχηματίζεις.' });
        if (d.bet) return M.result(S, { good: d.betOk, icon: 'zavolia', title: d.betOk ? 'Έπιασε το στοίχημα!' : 'Χάθηκε το στοίχημα', sub: d.betOk ? '+200 στο τέλος' : 'Την επόμενη φορά', delta: 0 });
        return M.idle(S, ui, { icon: 'zavolia', title: 'Η κάλπη άνοιξε', sub: 'Κοίτα την οθόνη: ποιον έδιωξε το καφενείο;' });
      }
      case 'zv_end': {
        if (d.spectator) return M.idle(S, ui, { icon: 'zavolia', title: 'Τέλος!', sub: 'Κοίτα την οθόνη.' });
        const ro = KF.zrole(d.role);
        return M.result(S, { good: !!d.won, icon: 'zavolia', title: d.won ? 'Κερδίσατε!' : 'Χάσατε…', sub: `${ro.e} Ήσουν ${ro.name}`, delta: d.gain, note: d.win === 'z' ? 'Νίκησαν οι Ζαβολιάρηδες.' : 'Νίκησε το Καφενείο.' });
      }
    }
    return null;
  }

  // =====================================================================
  // ΟΙ ΤΡΑΓΙΑΣΚΕΣ
  // =====================================================================
  const TAG = { pure: ['Σωστό!', true], late: ['Σωστό, αλλά αργά', true], luck: ['Σωστό, αλλά βιάστηκες', false], wrong: ['Λάθος χρώμα', false], silent: ['Δεν το βρήκες', false] };
  const hatTiles = (S, d) => {
    const pm = KF.byId(S); const pub = {}; (d.ps || []).forEach((x) => { pub[x.id] = x; });
    const n = d.hats.length; const cols = n <= 6 ? 3 : 4; const cs = n <= 6 ? 58 : n <= 12 ? 48 : 40;
    return `<div style="display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: 6px; flex: none">${d.hats.map((h) => {
      const p = pm[h.id]; const x = pub[h.id] || {}; const cap = h.c !== null ? KF.CAPS[h.c] : null;
      return `<div style="position: relative; box-sizing: border-box; padding: 5px 2px 4px; border-radius: 14px; border: 3px solid ${h.me ? '#F5C04A' : cap && cap.c !== '#2B2622' ? cap.c : '#8C96A6'}; background: ${h.me ? 'rgba(245,192,74,.18)' : 'rgba(247,243,234,.09)'}; display: flex; flex-direction: column; align-items: center; gap: 1px; min-width: 0">
        ${KF.cap(h.me ? null : h.c, cs)}
        <span style="font-weight: 900; font-size: ${n > 12 ? 12 : 13}px; line-height: 1.1; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${h.me ? 'ΕΣΥ' : E(p ? p.name : '?')}</span>
        <span class="kf-lbl" style="font-size: 10px; letter-spacing: .5px; color: ${h.me ? '#F5C04A' : '#F7F3EA'}; white-space: nowrap">${h.me ? 'ΤΙ ΦΟΡΑΣ;' : cap ? cap.up : ''}</span>
        ${x.up ? `<span style="position: absolute; top: -7px; right: -3px; font-size: 13px; line-height: 1; padding: 2px 4px; border-radius: 9px; background: #F7F3EA; border: 2px solid ${INK}">✋</span>` : ''}
      </div>`; }).join('')}</div>`;
  };
  const sayCard = (S, d) => `<div class="kf-marble" style="flex: none; border: 4px solid ${INK}; border-radius: 18px; box-shadow: 0 6px 0 ${INK}; padding: 8px 14px 10px; display: flex; flex-direction: column; gap: 2px; color: ${INK}">
      <span class="kf-lbl" style="font-size: 12px; letter-spacing: 1.5px; color: #A8412C">ΒΡΑΔΥ ${d.night} ΑΠΟ ${d.nights}${d.mult > 1 ? ' · ΔΙΠΛΟΙ ΠΟΝΤΟΙ' : ''} · Ο ΠΑΝΤΕΛΗΣ ΛΕΕΙ</span>
      <span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: 19px; line-height: 1.15">«${E(d.text)}»</span></div>`;
  const hint = (label, text, strong) => (text ? `<div style="flex: none; padding: 9px 13px 11px; border-radius: 16px; border: 3px solid ${strong ? '#F5C04A' : 'rgba(247,243,234,.35)'}; background: ${strong ? 'rgba(245,192,74,.14)' : 'rgba(27,44,85,.7)'}; display: flex; flex-direction: column; gap: 2px"><span class="kf-lbl" style="font-size: 12px; letter-spacing: 1.5px; color: #F5C04A">${label}</span><span style="font-weight: 700; font-size: 16px; line-height: 1.25">${E(text)}</span></div>` : '');
  function trMain(S, ui) {
    const d = S.p; const ph = S.phase; const tp = ui.tp && ui.tp.seq === S.seq ? ui.tp.v : null;
    const names = {}; S.players.forEach((p) => { names[p.id] = p.name; });
    const say = KF.trSay(d, names);
    const seen = d.hats.filter((h) => !h.me && h.c === 0).length;
    const count = `<div style="flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px"><span style="font-weight: 900; font-size: 20px; line-height: 1.1">Βλέπεις <span style="color: #FF7A6B">${seen === 0 ? 'ΚΑΜΙΑ κόκκινη' : seen === 1 ? '1 κόκκινη' : seen + ' κόκκινες'}</span></span>${ph === 'tr_rule' ? '' : `<span class="kf-num" style="font-size: 18px; color: #F5C04A; white-space: nowrap">🤫 ΣΙΩΠΗ ${d.sil}</span>`}</div>`;
    let bottom = '';
    if (d.mine) {
      const c = KF.CAPS[d.mine.c];
      bottom = `<div style="flex: none; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 18px; border: 3px solid #F5C04A; background: rgba(245,192,74,.14)">${KF.cap(d.mine.c, 64)}<div style="display: flex; flex-direction: column"><span style="font-weight: 900; font-size: 19px; line-height: 1.1">Δήλωσες: ${c.up}</span><span style="font-size: 14px; color: ${sub(S)}">Τελείωσες για απόψε. Αν είχες δίκιο, θα φανεί στο τέλος του βραδιού.</span></div></div>`;
    } else if (ph === 'tr_sil' && !d.acted) {
      bottom = `${tp === null ? hint('ΣΚΕΨΟΥ', say.now, true) : ''}<div style="flex: none; display: flex; flex-direction: column; gap: 8px">
        ${lbl('Η ΤΡΑΓΙΑΣΚΑ ΜΟΥ ΕΙΝΑΙ…', '#F5C04A')}
        <div style="display: flex; gap: 8px">${KF.CAPS.slice(0, d.k).map((c, i) => { const on = tp === i; return `<button data-act="tsel" data-v="${i}" aria-pressed="${on}" style="flex: 1; height: 60px; border-radius: 18px; border: 4px solid ${on ? '#F5C04A' : INK}; background: ${c.c}; color: ${c.on}; font-family: inherit; font-weight: 900; font-size: 20px; box-shadow: ${on ? '0 0 0 4px rgba(245,192,74,.5)' : '0 5px 0 ' + INK}; transform: ${on ? 'translateY(3px)' : 'none'}; cursor: pointer">${c.up}</button>`; }).join('')}</div>
        ${tp !== null ? btn(S, `Σίγουρα: ${KF.CAPS[tp].up}!`, 'tgo', undefined, { disabled: ui.busy }) : ''}
        <button data-act="tpass" ${ui.busy ? 'disabled' : ''} style="height: 54px; flex: none; border-radius: 18px; border: 3px solid rgba(247,243,234,.5); background: transparent; color: ${CREAM}; font-family: inherit; font-weight: 800; font-size: 19px; cursor: pointer">Δεν ξέρω ακόμα</button>
        ${note(S, 'Μη μαντεύεις: το λάθος κοστίζει ' + (500 * d.mult) + ' πόντους.')}
      </div>`;
    } else if (ph === 'tr_sil') bottom = `<p style="margin: 0; text-align: center; font-weight: 800; font-size: 18px; color: #9ED3BE">Εντάξει! Περίμενε τους άλλους και κοίτα την οθόνη.</p>`;
    else if (ph === 'tr_rule') bottom = hint('ΣΕ ΛΙΓΟ: Η 1Η ΣΙΩΠΗ', say.now, true) + tvHint('Κοίτα ποιες τραγιάσκες βλέπεις. Τη δική σου δεν τη βλέπεις!');
    else bottom = hint('ΤΙ ΣΗΜΑΙΝΕΙ ΑΥΤΟ ΠΟΥ ΕΓΙΝΕ', say.means) + hint('ΤΙ ΚΑΝΕΙΣ ΣΤΗΝ ΕΠΟΜΕΝΗ ΣΙΩΠΗ', say.now, true);
    return root('tr:' + S.phase + S.seq, `${top(S)}${body(`${chipRow(S, 'tragiaskes', ph === 'tr_sil' ? undefined : '')}${ph === 'tr_sil' ? beads(S) : ''}
      ${sayCard(S, d)}${count}
      ${hatTiles(S, d)}
      ${err(ui)}${spacer}${bottom}`, '14px 14px 22px', 'gap: 9px')}`, { hot: hot(S) });
  }
  function tragiaskes(S, ui) {
    const d = S.p || {};
    if (S.phase === 'tr_how') return M.idle(S, ui, { icon: 'tragiaska', title: `Μάθημα ${d.step || 1} από ${d.steps || 5}`, sub: 'Ο Παντελής εξηγεί το παιχνίδι στην οθόνη. Διαβάστε το με την ησυχία σας.' });
    if (d.spectator) return M.idle(S, ui, { icon: 'tragiaska', title: 'Οι Τραγιάσκες παίζονται', sub: 'Μπήκες στη μέση. Δες τους άλλους, παίζεις στο επόμενο!' });
    if (S.phase === 'tr_explain') {
      const r = d.res; if (!r) return null; const T = TAG[r.tag]; const c = KF.CAPS[r.hat];
      return M.result(S, { good: T[1], icon: 'tragiaska', title: T[0], sub: `Φορούσες ${c.name.toLowerCase()} τραγιάσκα`, delta: r.pts,
        note: r.tag === 'luck' ? `Το είπες στη σιωπή ${r.s}, αλλά τότε δεν γινόταν ακόμα να το ξέρεις. Η σωστή στιγμή ήταν η σιωπή ${r.par}.` : r.tag === 'wrong' ? `Είπες «${KF.CAPS[r.c].name.toLowerCase()}». Την επόμενη φορά, αν δεν είσαι σίγουρος, πάτα «Δεν ξέρω ακόμα».` : r.tag === 'silent' ? `Γινόταν να το ξέρεις στη σιωπή ${r.par}. Διάβασε τι λέει ο Παντελής μετά από κάθε σιωπή!` : r.tag === 'late' ? `Γινόταν να το ξέρεις από τη σιωπή ${r.par}. Το είπες στη σιωπή ${r.s}.` : `Το βρήκες ακριβώς τη σωστή στιγμή, στη σιωπή ${r.par}!` });
    }
    if (['tr_rule', 'tr_sil', 'tr_show'].includes(S.phase) && d.hats) return trMain(S, ui);
    return null;
  }

  M.tableView = (S, ui) => {
    if (/^zv_/.test(S.phase)) return zavolia(S, ui);
    if (/^tr_/.test(S.phase)) return tragiaskes(S, ui);
    if (M.tableView2) return M.tableView2(S, ui);
    return null;
  };
  KF.PX = { sub, err, note, big, panel, grid };
})(window);
