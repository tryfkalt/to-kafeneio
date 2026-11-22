// Οθόνες κινητού για τα νέα παιχνίδια.
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C, E = KF.E, M = KF.M;
  const { hot, av, icon, top, root, body, lbl, btn, chipRow, beads, clock, tvHint, spacer } = KF.MX;
  const CH = [{ c: '#2F6FD0', l: 'Α' }, { c: '#C93D7E', l: 'Β' }, { c: '#D99A1E', l: 'Γ' }, { c: '#2E9C78', l: 'Δ' }];
  const sub = (S) => (hot(S) ? '#E9C9DA' : '#C9D6EA');
  const card = (S, label, text, color, fs) => hot(S)
    ? `<div class="kf-hcard" style="background: rgba(30,10,23,.92); border-radius: 20px; padding: 14px 18px 16px; display: flex; flex-direction: column; gap: 6px; flex: none">${label ? lbl(label, '#FF9BD2') : ''}<span style="font-weight: 800; font-size: ${fs || (text.length > 60 ? 21 : 25)}px; line-height: 1.15">${text}</span></div>`
    : `<div class="kf-marble" style="border: 4px solid #1E130C; border-radius: 20px; box-shadow: 0 7px 0 #1E130C; padding: 14px 18px 16px; display: flex; flex-direction: column; gap: 4px; color: #1E130C; flex: none">${label ? lbl(label, color || '#A8412C') : ''}<span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${fs || (text.length > 60 ? 21 : 25)}px; line-height: 1.15">${text}</span></div>`;
  const counter = (d, w) => (d && d.count > 1 ? `<span class="kf-lbl" style="font-size: 14px; letter-spacing: 1px; color: #F5C04A">${w} ${d.idx}/${d.count}</span>` : '');
  const err = (ui) => (ui.error ? `<p role="alert" style="margin: 0; font-weight: 800; font-size: 16px; color: #F4B3A3">${E(ui.error)}</p>` : '');
  const frozenLeft = (S) => { const p = S.p || {}; return p.frozenMs ? Math.max(0, p.frozenMs - (Date.now() - S._recv)) : 0; };

  // ---------- επιλογές (κουίζ, θολή εικόνα) ----------
  M.choices = (S, ui) => {
    const d = S.p; const quiz = S.phase === 'qz_q'; const mine = d.mine; const fz = quiz ? frozenLeft(S) : 0; const pm = KF.byId(S);
    const by = pm[d.frozenBy];
    const opt = (t, i) => { const on = mine === i; const c = CH[i]; return `<button data-act="choose" data-v="${i}" ${mine !== null || fz ? 'disabled' : ''} aria-pressed="${on}" style="width: 100%; min-height: 70px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 8px 14px; border-radius: 20px; border: 4px solid #1E130C; background: ${c.c}; color: #F7F3EA; text-align: left; font-family: inherit; box-shadow: ${on ? '0 2px 0 #1E130C, 0 0 0 5px #F5C04A' : '0 6px 0 #1E130C'}; transform: ${on ? 'translateY(4px)' : 'none'}; opacity: ${mine !== null && !on ? 0.4 : 1}; cursor: pointer">
      <span class="kf-num" style="flex: none; width: 44px; height: 44px; border-radius: 50%; background: #F7F3EA; color: ${c.c}; border: 3px solid #1E130C; display: flex; align-items: center; justify-content: center; font-size: 28px">${c.l}</span>
      <span style="font-weight: 900; font-size: ${t.length > 22 ? 19 : 23}px; line-height: 1.1; text-shadow: 0 2px 0 rgba(30,19,12,.5); overflow-wrap: anywhere">${E(t)}</span></button>`; };
    let after = '';
    if (mine !== null && quiz) {
      const used = d.karfUsed ? pm[d.karfUsed] : null;
      const ts = (d.targets || []).map((id) => pm[id]).filter(Boolean);
      after = used ? `<div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 18px; background: rgba(158,211,238,.18); border: 2px solid #9ED3EE">${av(used, 44)}<span style="font-weight: 800; font-size: 17px">Κάρφωσες ${E(KF.ton(used))}! 🔨❄️</span></div>`
        : ts.length ? `<div style="display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 18px; background: rgba(158,211,238,.14); border: 2px dashed #9ED3EE">
            <span style="font-weight: 900; font-size: 18px">🔨 Κάρφωσε κάποιον! <span style="font-weight: 600; font-size: 15px; color: ${sub(S)}">Παγώνει για 4″ (μία φορά στον γύρο)</span></span>
            <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">${ts.map((p) => `<button data-act="karf" data-v="${p.id}" style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 2px; border-radius: 16px; border: 3px solid #1E130C; background: #F7F3EA; color: #1E130C; font-family: inherit; cursor: pointer">${av(p, 44)}<span style="font-weight: 800; font-size: 13px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span></button>`).join('')}</div></div>`
        : `<p style="margin: 0; font-size: 15px; color: ${sub(S)}">Απάντησαν όλοι. Κανείς για κάρφωμα!</p>`;
    }
    const overlay = fz ? `<div class="kf-ice" style="position: absolute; inset: 0; z-index: 5; background: linear-gradient(180deg, #B4E2FA, #79B8E4); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; color: #0B1D3A; text-align: center; padding: 20px">
        <span style="font-size: 90px; line-height: 1">❄️</span>
        <span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 40px; line-height: 1.05">ΣΕ ΚΑΡΦΩΣΑΝ!</span>
        ${by ? `<div style="display: flex; align-items: center; gap: 10px">${av(by, 52)}<span style="font-weight: 800; font-size: 20px">${E(KF.art(by))} ${E(by.name)} σε πάγωσε</span></div>` : ''}
        <span class="kf-num" style="font-size: 96px">${Math.ceil(fz / 1000)}</span></div>` : '';
    return root(S.phase + ':' + S.seq, `${overlay}${top(S)}
  ${body(`
    ${chipRow(S)}
    ${beads(S)}
    ${quiz ? card(S, `ΕΡΩΤΗΣΗ ${d.idx}/${d.count}`, E(d.q), '#2F6FD0') : `<div style="display: flex; align-items: center; gap: 12px; flex: none">${icon('tv', 54)}<span style="font-weight: 900; font-size: 24px; line-height: 1.1">Κοίτα την εικόνα στην TV. Τι είναι;</span></div>${counter(d, 'ΕΙΚΟΝΑ')}`}
    <div style="display: flex; flex-direction: column; gap: 12px; flex: none">${d.ch.map((t, i) => (mine !== null && quiz && mine !== i ? '' : opt(t, i))).join('')}</div>
    ${mine !== null ? `<p style="margin: 0; font-weight: 800; font-size: 17px; color: #9ED3BE">Κλείδωσε! ${quiz ? 'Όσο πιο γρήγορα, τόσο περισσότεροι πόντοι.' : 'Μία απάντηση μόνο, καλή τύχη!'}</p>` : !quiz ? `<p style="margin: 0; font-size: 15px; color: ${sub(S)}">Όσο νωρίτερα απαντήσεις, τόσο περισσότεροι πόντοι. Μία ευκαιρία!</p>` : ''}
    ${err(ui)}
    ${after}
    ${spacer}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S), style: fz ? 'overflow: hidden' : '' });
  };

  // ---------- κρυφό ναι/όχι ----------
  M.poll = (S, ui) => {
    const d = S.p; const mine = d.mine;
    const b = (v, t, c) => { const on = mine === v; return `<button data-act="poll" data-v="${v ? 1 : 0}" ${mine !== null ? 'disabled' : ''} style="flex: 1; height: 130px; border-radius: 26px; border: 5px solid #1E130C; background: ${c}; color: #F7F3EA; font-family: inherit; font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 40px; box-shadow: ${on ? '0 2px 0 #1E130C, 0 0 0 5px #F5C04A' : '0 8px 0 #1E130C'}; transform: ${on ? 'translateY(5px)' : 'none'}; opacity: ${mine !== null && !on ? 0.35 : 1}; cursor: pointer; text-shadow: 0 3px 0 rgba(30,19,12,.5)">${t}</button>`; };
    return root('poll:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S)}
    ${beads(S)}
    <div style="display: flex; align-items: center; gap: 12px">${icon('shh', 60)}<span style="font-weight: 900; font-size: 22px; line-height: 1.15">Στα κρυφά. Κανείς δεν θα μάθει τι είπες.</span></div>
    ${card(S, 'ΑΠΑΝΤΑ ΜΕ ΕΙΛΙΚΡΙΝΕΙΑ', E(d.pq), '#C24E2E', 25)}
    <div style="display: flex; gap: 14px; flex: none">${b(true, 'ΝΑΙ', '#2E9C78')}${b(false, 'ΟΧΙ', '#C8553D')}</div>
    ${mine !== null ? `<p style="margin: 0; text-align: center; font-weight: 800; font-size: 18px; color: #9ED3BE">Κρατήθηκε μυστικό 🤫 Σε λίγο μαντεύουμε πόσοι είπαν ναι.</p>` : ''}
    ${err(ui)}
    ${spacer}`)}`, { hot: hot(S) });
  };

  // ---------- αριθμός ----------
  M.number = (S, ui) => {
    const d = S.p; const sent = d.mine !== null && d.mine !== undefined;
    const field = hot(S) ? 'border: 2px solid #FF4FB0; background: #2A0A1C; color: #FFF1F6;' : 'border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 0 0 4px #E3A92B;';
    return root('num:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S)}
    ${beads(S)}
    ${card(S, d.isG ? `ΑΠΟ 0 ΕΩΣ ${d.n}` : 'ΓΡΑΨΕ ΕΝΑΝ ΑΡΙΘΜΟ', E(d.q), '#C24E2E')}
    ${sent ? `<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 18px; border-radius: 22px; background: rgba(247,243,234,.08); border: 2px solid rgba(247,243,234,.2)">${lbl('ΕΙΠΕΣ', sub(S))}<span class="kf-num" style="font-size: 72px; color: #F5C04A">${KF.fmt(d.mine)}</span><span style="font-weight: 700; font-size: 17px">${E(d.unit || '')}</span></div><p style="margin: 0; text-align: center; font-size: 16px; color: ${sub(S)}">Περιμένουμε τους υπόλοιπους…</p>`
      : `<div style="display: flex; align-items: center; gap: 10px; flex: none">
          <input id="num" data-static type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="send" maxlength="12" placeholder="?" style="flex: 1; min-width: 0; height: 84px; box-sizing: border-box; padding: 0 18px; border-radius: 20px; ${field} outline: none; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; font-size: 52px; text-align: center">
          ${d.unit ? `<span style="flex: none; font-weight: 900; font-size: 22px">${E(d.unit)}</span>` : ''}
        </div>
        ${err(ui)}
        ${btn(S, ui.busy ? 'Στέλνω…' : "Στείλ' το", 'sendnum', undefined, { disabled: ui.busy })}
        <p style="margin: 0; text-align: center; font-size: 15px; color: ${sub(S)}">Ακριβώς = +1.000 · ο πιο κοντινός +500</p>`}
    ${spacer}`)}`, { hot: hot(S) });
  };

  // ---------- γράψιμο (Τι Λέει η Παρέα, Ψεύτης) ----------
  M.write = (S, ui, o) => {
    const d = S.p; const isHot = hot(S);
    const field = isHot ? 'border: 2px solid #FF4FB0; background: #2A0A1C; color: #FFF1F6; box-shadow: 0 0 0 3px rgba(255,79,176,.35);' : 'border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 0 0 4px #E3A92B;';
    return root('write:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S)}
    ${beads(S)}
    ${card(S, o.label, o.prompt, o.color)}
    <label style="display: flex; flex-direction: column; gap: 8px; flex: none">
      ${lbl(o.field, sub(S))}
      <span style="position: relative; display: block">
        <textarea id="answer" data-static maxlength="${d.max}" rows="2" enterkeyhint="send" placeholder="${E(o.ph || 'Γράψε εδώ…')}" style="display: block; width: 100%; height: 92px; box-sizing: border-box; resize: none; padding: 12px 16px 26px; border-radius: 18px; ${field} outline: none; font-family: 'Commissioner', sans-serif; font-weight: 800; font-size: 22px; line-height: 1.3"></textarea>
        <span id="count" class="kf-num" style="position: absolute; right: 16px; bottom: 8px; font-size: 17px; color: ${isHot ? '#E9C9DA' : '#5B4636'}">${(ui.draft || '').length}/${d.max}</span>
      </span>
    </label>
    ${err(ui)}
    ${btn(S, ui.busy ? 'Στέλνω…' : "Στείλ' το", 'send', undefined, { disabled: ui.busy })}
    ${spacer}
    <p style="margin: 0; text-align: center; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 600; font-size: 18px; line-height: 1.35; color: ${sub(S)}">«${E(o.tip)}»<br><span style="font-family: 'Commissioner', sans-serif; font-style: normal; font-weight: 800; font-size: 15px">ο Κυρ-Παντελής</span></p>`)}`, { hot: isHot });
  };
  M.sentMsg = (S, ui, title, text) => M.idle(S, ui, { icon: 'check', title, sub: text });

  // ---------- Ψεύτης: διάλεξε την αλήθεια ----------
  M.options = (S, ui) => {
    const d = S.p; const mine = d.mine;
    const many = (d.opts || []).length > 5;
    const b = (o, i) => { const on = mine === o.key; return `<button data-act="pickopt" data-v="${o.key}" ${o.own || mine ? 'disabled' : ''} aria-pressed="${on}" style="width: 100%; min-height: ${many ? 46 : 58}px; box-sizing: border-box; padding: ${many ? '6px 14px' : '10px 16px'}; border-radius: 18px; border: 4px solid #1E130C; background: ${o.own ? '#4A3B6E' : ['#8C6FE0', '#6A4FC0', '#A48BEA', '#7A5CD6'][i % 4]}; color: #F7F3EA; text-align: left; font-family: inherit; display: flex; flex-direction: column; gap: 2px; box-shadow: ${on ? '0 2px 0 #1E130C, 0 0 0 5px #F5C04A' : '0 5px 0 #1E130C'}; transform: ${on ? 'translateY(3px)' : 'none'}; opacity: ${o.own || (mine && !on) ? 0.5 : 1}; cursor: pointer">
      ${o.own ? '<span class="kf-lbl" style="font-size: 12px; letter-spacing: 2px; color: #D6C9F6">ΤΟ ΔΙΚΟ ΣΟΥ ΨΕΜΑ</span>' : ''}<span style="font-weight: 900; font-size: ${o.text.length > 22 || many ? 18 : 22}px; line-height: 1.12; overflow-wrap: anywhere">${E(o.text)}</span></button>`; };
    return root('opts:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S)}
    ${card(S, mine ? 'ΔΙΑΛΕΞΕΣ! ΔΕΣ ΤΗΝ ΟΘΟΝΗ' : 'ΠΟΙΑ ΕΙΝΑΙ Η ΑΛΗΘΕΙΑ;', E(d.fact).replace('___', '<u>&nbsp;?&nbsp;</u>'), '#6A4FC0', d.fact.length > 70 ? 19 : 22)}
    <div style="display: flex; flex-direction: column; gap: ${many ? 7 : 10}px">${(d.opts || []).map(b).join('')}</div>
    ${err(ui)}
    <p style="margin: 0; font-size: 14px; color: ${sub(S)}">Αλήθεια = +500. Όποιος πέφτει στο ψέμα σου = +250 σε σένα.</p>
    ${spacer}`, '16px 16px 24px', 'gap: 12px')}`, { hot: hot(S) });
  };

  // ---------- Ζωγράφισε: ο καλλιτέχνης ----------
  M.canvas = (S, ui) => {
    const d = S.p; const col = ui.pcol || d.pal[0]; const wid = ui.pwid || d.wid[1];
    return root('canvas:' + S.seq, `${top(S)}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; padding: 12px 16px 20px">
    ${chipRow(S)}
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 14px; border-radius: 18px; border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 5px 0 #1E130C; flex: none">
      <div style="display: flex; flex-direction: column; min-width: 0">${lbl('ΖΩΓΡΑΦΙΣΕ ΚΡΥΦΑ', '#B8336A')}<span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: ${d.word.length > 12 ? 24 : 30}px; line-height: 1.05">${E(KF.up(d.word))}</span></div>
      <span class="kf-num" style="flex: none; font-size: 22px; color: #2E7A5A">✓ ${d.nGot}</span>
    </div>
    <canvas id="kfc" data-static width="1000" height="750" style="width: 100%; aspect-ratio: 4 / 3; display: block; box-sizing: border-box; border-radius: 16px; border: 4px solid #1E130C; background: #FFFFFF; touch-action: none; flex: none"></canvas>
    <div style="display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 5px; flex: none">${d.pal.map((c) => `<button data-act="pcol" data-v="${c}" aria-label="χρώμα" aria-pressed="${c === col}" style="aspect-ratio: 1; padding: 0; border-radius: 50%; border: ${c === col ? '4px solid #F5C04A' : '3px solid #1E130C'}; background: ${c}; box-shadow: ${c === col ? '0 0 0 2px #1E130C' : 'none'}; transform: ${c === col ? 'scale(1.12)' : 'none'}; cursor: pointer"></button>`).join('')}</div>
    <div style="display: flex; gap: 8px; align-items: center; flex: none">
      ${d.wid.map((w) => `<button data-act="pwid" data-v="${w}" aria-label="πάχος" aria-pressed="${w === wid}" style="flex: 1; height: 48px; border-radius: 14px; border: 3px solid ${w === wid ? '#F5C04A' : '#1E130C'}; background: ${w === wid ? 'rgba(245,192,74,.25)' : 'rgba(247,243,234,.1)'}; display: flex; align-items: center; justify-content: center; cursor: pointer"><span style="width: ${Math.max(5, Math.round(w / 2.2))}px; height: ${Math.max(5, Math.round(w / 2.2))}px; border-radius: 50%; background: ${col === '#FFFFFF' ? '#F7F3EA' : col}; border: 2px solid #1E130C"></span></button>`).join('')}
      <button data-act="undo" style="flex: 1.3; height: 48px; border-radius: 14px; border: 3px solid #1E130C; background: #F7F3EA; color: #1E130C; font-family: inherit; font-weight: 900; font-size: 15px; cursor: pointer">↶ Πίσω</button>
      <button data-act="clearc" style="flex: 1.3; height: 48px; border-radius: 14px; border: 3px solid #1E130C; background: #C8553D; color: #F7F3EA; font-family: inherit; font-weight: 900; font-size: 15px; cursor: pointer">Σβήσ' τα</button>
    </div>
    <p style="margin: 0; text-align: center; font-size: 14px; color: ${sub(S)}">Χωρίς γράμματα και αριθμούς! Η ζωγραφιά βγαίνει ζωντανά στην TV.${col === '#FFFFFF' ? ' <b>Γόμα επιλεγμένη.</b>' : ''}</p>
  </div>`, { hot: hot(S) });
  };

  // ---------- Ζωγράφισε: όσοι μαντεύουν ----------
  M.guess = (S, ui) => {
    const d = S.p; const pm = KF.byId(S); const a = pm[d.artist]; const isHot = hot(S);
    if (d.got) return root('guessed:' + S.seq, `${top(S)}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 0 24px; text-align: center">
    <div class="kf-drop">${icon('check', 120)}</div>
    <h1 class="kf-sign" style="margin: 0; font-size: 50px; -webkit-text-stroke: 3px #1E130C; text-shadow: 3px 4px 0 #2E7A5A, 6px 8px 0 #1E130C">Το βρήκες!</h1>
    <span class="kf-num kf-pop" style="font-size: 80px; color: #F5C04A; text-shadow: 0 6px 0 #1E130C">+${KF.fmt(d.got)}</span>
    <p style="margin: 0; font-size: 17px; color: ${sub(S)}">Σσσ, μην το πεις στους άλλους! Πέτα τους καμιά ντομάτα.</p>
  </div>
  ${M.reactions(S, ui)}`, { hot: isHot });
    const field = isHot ? 'border: 2px solid #FF4FB0; background: #2A0A1C; color: #FFF1F6;' : 'border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 0 0 4px #E3A92B;';
    const fb = ui.gfb;
    return root('guess:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S)}
    ${beads(S)}
    <div style="display: flex; align-items: center; gap: 12px; flex: none">${a ? av(a, 56) : ''}<span style="font-weight: 900; font-size: 22px; line-height: 1.15">${a ? `${E(KF.art(a))} ${E(a.name)} ζωγραφίζει.` : ''} Κοίτα την TV και μάντεψε!</span></div>
    <div style="display: flex; flex-wrap: wrap; gap: 6px 14px; justify-content: center; padding: 10px; border-radius: 16px; background: rgba(247,243,234,.08); flex: none">${d.mask.split(' ').map((w) => `<span style="display: flex; gap: 4px">${Array.from(w).map((c) => `<span class="kf-num" style="width: 16px; text-align: center; font-size: 24px; border-bottom: 3px solid #F7F3EA">${c === '_' ? '&nbsp;' : E(c)}</span>`).join('')}</span>`).join('')}</div>
    <div style="display: flex; gap: 10px; flex: none">
      <textarea id="answer" data-static maxlength="30" rows="1" enterkeyhint="send" autocomplete="off" autocapitalize="off" placeholder="Τι είναι;" style="flex: 1; min-width: 0; height: 64px; box-sizing: border-box; resize: none; padding: 16px 16px; border-radius: 18px; ${field} outline: none; font-family: 'Commissioner', sans-serif; font-weight: 800; font-size: 22px; line-height: 1.2; overflow: hidden"></textarea>
      <button data-act="send" class="${isHot ? 'kf-hbtn' : 'kf-btn'}" style="flex: none; width: 92px; height: 64px; font-size: 22px; ${isHot ? '' : 'box-shadow: 0 6px 0 #1E130C;'}">Πάμε</button>
    </div>
    ${fb ? `<p class="kf-pop" data-key="fb${fb.n}" style="margin: 0; text-align: center; font-weight: 900; font-size: 20px; color: ${fb.near ? '#F5C04A' : '#F4B3A3'}">${fb.near ? `«${E(fb.text)}»: ζεσταίνεσαι! 🔥` : `«${E(fb.text)}»: όχι…`}</p>` : ''}
    ${err(ui)}
    <div style="display: flex; flex-wrap: wrap; gap: 6px">${(d.tries || []).slice().reverse().map((t) => `<span style="padding: 4px 10px; border-radius: 12px; background: ${t.near ? 'rgba(245,192,74,.25)' : 'rgba(247,243,234,.1)'}; font-weight: 700; font-size: 15px; text-decoration: ${t.near ? 'none' : 'line-through'}">${E(t.text)}</span>`).join('')}</div>
    <p style="margin: 0; font-size: 15px; color: ${sub(S)}">Γράψε όσες φορές θες. Ο πρώτος που το βρίσκει παίρνει +500.</p>
    ${spacer}`)}`, { hot: isHot });
  };

  // ---------- ποια οθόνη για τα νέα παιχνίδια ----------
  M.gameView = (S, ui) => {
    const d = S.p || {};
    switch (S.phase) {
      case 'qz_q': case 'pc_q': return M.choices(S, ui);
      case 'qz_a': {
        if (d.mine === null) return M.result(S, { good: false, icon: 'quiz', title: 'Δεν απάντησες!', sub: `Η σωστή: ${d.okText}`, delta: 0 });
        return d.right ? M.result(S, { good: true, icon: 'quiz', title: d.fast ? 'Πιο γρήγορος!' : 'Σωστό!', sub: d.streak >= 2 ? `🔥 Σερί ×${d.streak}!` : `${d.okText}`, delta: d.gain })
          : M.result(S, { good: false, icon: 'quiz', title: 'Λάθος!', sub: `Η σωστή: ${d.okText}`, delta: 0 });
      }
      case 'pc_a':
        if (d.mine === null) return M.result(S, { good: false, icon: 'pic', title: 'Δεν απάντησες!', sub: `Ήταν: ${d.name}`, delta: 0 });
        return d.right ? M.result(S, { good: true, icon: 'pic', title: d.fast ? 'Αετομάτης!' : 'Σωστό!', sub: d.name, delta: d.gain }) : M.result(S, { good: false, icon: 'pic', title: 'Λάθος!', sub: `Ήταν: ${d.name}`, delta: 0 });
      case 'ps_poll': return M.poll(S, ui);
      case 'ps_q': return M.number(S, ui);
      case 'ps_a': {
        const yr = !d.unit && !d.isG && d.ans >= 1000 && d.ans <= 2100; const f = (v) => (yr ? String(v) : KF.fmt(v));
        const ans = `${f(d.ans)}${d.unit ? ' ' + d.unit : ''}`;
        if (d.mine === null) return M.result(S, { good: false, icon: 'posa', title: 'Δεν απάντησες!', sub: `Η απάντηση: ${ans}`, delta: 0 });
        return M.result(S, { good: d.pts > 0, icon: 'posa', title: d.d === 0 ? 'ΑΚΡΙΒΩΣ!' : d.rank === 1 ? 'Ο πιο κοντινός!' : d.pts ? 'Κοντά!' : 'Μακριά…', sub: `Σωστό: ${ans} · Εσύ: ${f(d.mine)}`, delta: d.pts, note: d.isG ? 'Σσσ… κανείς δεν ξέρει ποιοι είπαν ναι.' : '' });
      }
      case 'cr_q':
        if (d.done) return M.sentMsg(S, ui, 'Στάλθηκε!', `Έγραψες «${d.mine}». Ελπίζουμε να συμφωνεί και η παρέα…`);
        return M.write(S, ui, { label: 'ΓΡΑΨΕ ΟΤΙ ΘΑ ΓΡΑΨΟΥΝ ΟΙ ΠΟΛΛΟΙ', prompt: E(d.prompt), color: '#2E7A5A', field: 'Η ΑΠΑΝΤΗΣΗ ΣΟΥ', tip: 'Μη σκέφτεσαι έξυπνα. Σκέψου σαν όλους.', ph: 'Μία-δύο λέξεις…' });
      case 'cr_a':
        if (!d.mine) return M.result(S, { good: false, icon: 'crowd', title: 'Δεν έγραψες!', sub: d.top ? `Η παρέα είπε «${d.top}»` : '', delta: 0 });
        if (d.sheep) return M.result(S, { good: false, icon: 'crowd', title: 'Μαύρο πρόβατο!', sub: `Μόνο εσύ έγραψες «${d.mine}»`, delta: 0, note: d.pts < 0 ? `${KF.fmt(d.pts)} πόντοι. Μπεεε!` : 'Μπεεε!' });
        return d.win ? M.result(S, { good: true, icon: 'crowd', title: 'Με την παρέα!', sub: `${d.size} είπατε «${d.mine}»`, delta: d.pts }) : M.result(S, { good: false, icon: 'crowd', title: 'Εκτός κοπαδιού', sub: d.top ? `Η παρέα είπε «${d.top}»` : '', delta: 0 });
      case 'lr_write':
        if (d.done) return M.sentMsg(S, ui, 'Το ψέμα κατατέθηκε!', `«${d.mine}». Τώρα κάνε τον αθώο.`);
        return M.write(S, ui, { label: 'ΓΡΑΨΕ ΕΝΑ ΠΕΙΣΤΙΚΟ ΨΕΜΑ', prompt: E(d.fact).replace('___', '<u>&nbsp;?&nbsp;</u>'), color: '#6A4FC0', field: 'ΤΟ ΨΕΜΑ ΣΟΥ (ΓΙΑ ΤΟ ΚΕΝΟ)', tip: 'Το καλό ψέμα μοιάζει πιο αληθινό από την αλήθεια.', ph: 'Κάτι πιστευτό…' });
      case 'lr_pick': return M.options(S, ui);
      case 'lr_a': {
        if (KF.secLeft(S) > 4) return M.idle(S, ui, { icon: 'liar', title: 'Κοίτα την οθόνη!', sub: 'Ένα-ένα τα ψέματα ξεσκεπάζονται. Ποιο ήταν το αληθινό;', key: 'lra' + S.seq });
        const good = d.gain > 0;
        const title = d.picked === 'truth' ? 'Βρήκες την αλήθεια!' : d.fooled ? 'Τους ξεγέλασες!' : d.picked === 'pan' ? 'Σε τύλιξε ο Παντελής!' : d.picked === 'lie' ? 'Την πάτησες!' : 'Δεν διάλεξες!';
        return M.result(S, { good, icon: 'liar', title, sub: d.fooled ? `Έπεσαν ${d.fooled} στο ψέμα σου` : '', delta: d.gain, note: `Η αλήθεια: «${d.truth}»` });
      }
      case 'dr_draw': return d.isArtist ? M.canvas(S, ui) : M.guess(S, ui);
      case 'dr_a':
        if (d.isArtist) return M.result(S, { good: d.nGot > 0, icon: 'draw', title: d.nGot ? 'Πικάσο!' : 'Αφηρημένη τέχνη…', sub: d.nGot ? `Το βρήκαν ${d.nGot}` : 'Κανείς δεν το βρήκε', delta: d.gain });
        return d.right ? M.result(S, { good: true, icon: 'draw', title: 'Το βρήκες!', sub: `«${d.word}»`, delta: d.gain }) : M.result(S, { good: false, icon: 'draw', title: 'Δεν το βρήκες', sub: `Ήταν: «${d.word}»`, delta: 0 });
    }
    return null;
  };
})(window);
