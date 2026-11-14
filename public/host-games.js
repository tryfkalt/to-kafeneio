// Οθόνες τηλεόρασης για τα νέα παιχνίδια: Τριβιαδόρικο, Πόσα;, Τι Λέει η Παρέα, Ο Καλύτερος Ψεύτης, Θολή Εικόνα, Ζωγράφισε.
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C, E = KF.E, H = KF.H;
  const { av, icon, hot, bg, timer, sign, lbl, chip, roundChip, root, P, chairsRow, nameSign, fitSize } = KF.HX;

  const CH = [{ c: '#2F6FD0', l: 'Α' }, { c: '#C93D7E', l: 'Β' }, { c: '#D99A1E', l: 'Γ' }, { c: '#2E9C78', l: 'Δ' }];
  KF.CHOICE = CH;
  const ink = (S) => (hot(S) ? '#FFF1F6' : '#1E130C');
  const head = (S, extra) => `<div style="position: absolute; left: 110px; top: 54px; display: flex; gap: 16px; align-items: center">${roundChip(S)}${extra ? chip(S, extra, hot(S) ? '#2A0A1C' : '#F7F3EA', hot(S) ? '#FFF1F6' : '#1E130C') : ''}</div>`;
  const step = (d, word) => (d && d.count > 1 ? `${word} ${d.idx} / ${d.count}` : '');
  // Λωρίδα με τις φατσούλες: ποιος απάντησε (✓), ποιος είναι παγωμένος (κάρφωμα)
  const doneStrip = (S, done, opts) => {
    const o = opts || {}; const ex = o.exclude || []; const fr = o.frozen || {};
    const ps = S.players.filter((p) => !ex.includes(p.id));
    const n = ps.filter((p) => p.connected).length; const sz = ps.length > 12 ? 50 : 62;
    return `<div style="position: absolute; left: 110px; right: 110px; top: ${o.top || 978}px; display: flex; align-items: center; gap: ${ps.length > 12 ? 8 : 12}px">
    ${lbl(`${done.length} / ${n} ${o.word || 'ΑΠΑΝΤΗΣΑΝ'}`, 30, hot(S) ? '#FFF1F6' : '#F7F3EA', 'margin-right: 8px; white-space: nowrap')}
    ${ps.map((p) => { const ok = done.includes(p.id); const f = fr[p.id]; return `<div data-key="${p.id}" style="position: relative">${av(p, sz, !ok && !f)}${ok ? `<div class="kf-pop" style="position: absolute; right: -6px; bottom: -6px">${icon('check', 28)}</div>` : ''}${f ? `<div class="kf-ice" style="position: absolute; inset: -6px; border-radius: 50%; background: rgba(170,225,255,.6); border: 4px solid #FFFFFF; box-shadow: 0 0 18px #9ED3EE; display: flex; align-items: center; justify-content: center; font-size: ${Math.round(sz * 0.55)}px">❄️</div>` : ''}</div>`; }).join('')}
  </div>`;
  };
  const qCard = (S, label, text, x, y, w, h, fs, color) => `<div class="kf-card kf-marble" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; padding: 24px 40px; display: flex; flex-direction: column; justify-content: center; gap: 10px; color: #1E130C">
    ${label ? `<span class="kf-lbl" style="font-size: 28px; color: ${color || '#5B4636'}">${E(label)}</span>` : ''}
    <span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${fs}px; line-height: 1.06">${text}</span></div>`;
  const pts = (n, bgc) => `<span class="kf-num" style="font-size: 26px; padding: 2px 10px; border-radius: 10px; border: 3px solid #1E130C; background: ${bgc || '#F5C04A'}; color: #1E130C; white-space: nowrap">${n > 0 ? '+' : ''}${KF.fmt(n)}</span>`;

  // ---------- κάρτες επιλογών (κουίζ / θολή εικόνα) ----------
  const choiceCard = (S, i, text, o) => {
    const c = CH[i]; const res = o.ok !== undefined; const right = res && i === o.ok;
    const pm = P(S); const pk = ((o.picks || [])[i] || []).map((id) => pm[id]).filter(Boolean);
    const fs = o.fs || (text.length > 24 ? 40 : text.length > 14 ? 48 : 56);
    return `<div class="kf-card ${res ? (right ? 'kf-pop' : '') : 'kf-rise'}" style="position: relative; height: 100%; box-sizing: border-box; background: ${c.c}; color: #F7F3EA; display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 12px 26px; animation-delay: ${res ? 0.4 : 0.15 + i * 0.08}s; ${res && !right ? 'filter: saturate(.2) brightness(.62);' : ''} ${right ? 'outline: 10px solid #F5C04A; outline-offset: 4px;' : ''}">
      <div style="display: flex; align-items: center; gap: 20px; min-width: 0">
        <span class="kf-num" style="flex: none; width: ${o.small ? 62 : 78}px; height: ${o.small ? 62 : 78}px; border-radius: 50%; background: #F7F3EA; color: ${c.c}; border: 5px solid #1E130C; display: flex; align-items: center; justify-content: center; font-size: ${o.small ? 40 : 50}px">${c.l}</span>
        <span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: ${o.small ? Math.min(fs, 40) : fs}px; line-height: 1.02; text-shadow: 0 3px 0 rgba(30,19,12,.55); min-width: 0; overflow-wrap: anywhere">${E(text)}</span>
        ${right ? `<span class="kf-stamp" style="margin-left: auto; flex: none; animation-delay: .7s">${icon('check', o.small ? 60 : 76)}</span>` : ''}
      </div>
      ${res && pk.length ? `<div style="display: flex; flex-wrap: wrap; gap: 8px 10px; align-items: center">${pk.map((p, k) => `<div class="kf-drop" style="display: flex; flex-direction: column; align-items: center; gap: 2px; animation-delay: ${(0.9 + k * 0.06).toFixed(2)}s">${av(p, pk.length > 8 ? 40 : 50)}${right && o.gain && o.gain[p.id] ? pts(o.gain[p.id]) : ''}</div>`).join('')}</div>` : ''}
    </div>`;
  };

  // =====================================================================
  // Τριβιαδόρικο
  // =====================================================================
  H.qz_q = (S) => {
    const d = S.p; const fz = {}; (d.frozen || []).forEach((f) => { if (f.ms - (Date.now() - S._recv) > 0) fz[f.id] = f; });
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  ${qCard(S, '', E(d.q), 110, 160, 1300, 320, fitSize(d.q, 84, 78, 66, 56))}
  <div style="position: absolute; left: 1480px; top: 120px">${timer(S, 330)}</div>
  <div style="position: absolute; left: 110px; right: 110px; top: 530px; height: 400px; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 28px 34px">
    ${d.ch.map((t, i) => choiceCard(S, i, t, {})).join('')}
  </div>
  ${doneStrip(S, d.done || [], { frozen: fz })}`);
  };
  H.qz_a = (S) => {
    const d = S.p; const pm = P(S);
    const streaks = Object.entries(d.streak || {}).filter(([id, n]) => n >= 2 && pm[id]).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const fast = pm[d.fast];
    return root(S, `${bg(S)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  ${qCard(S, '', E(d.q), 110, 150, 1700, 210, fitSize(d.q, 70, 64, 56, 48))}
  <div style="position: absolute; left: 110px; right: 110px; top: 400px; height: 520px; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 26px 34px">
    ${d.ch.map((t, i) => choiceCard(S, i, t, { ok: d.ok, picks: d.picks, gain: d.gain })).join('')}
  </div>
  <div style="position: absolute; left: 110px; right: 110px; top: 962px; display: flex; gap: 18px; align-items: center">
    ${fast ? `<div class="kf-pop" style="display: flex; align-items: center; gap: 10px; padding: 6px 18px 6px 8px; border-radius: 40px; border: 5px solid #1E130C; background: #F5C04A; color: #1E130C; box-shadow: 0 6px 0 #1E130C; animation-delay: 1.4s">${av(fast, 56)}<span class="kf-lbl" style="font-size: 26px">${KF.isF(fast) ? 'Η ΠΙΟ ΓΡΗΓΟΡΗ' : 'Ο ΠΙΟ ΓΡΗΓΟΡΟΣ'}</span><span style="font-weight: 900; font-size: 30px">${E(fast.name)}</span></div>` : `<span style="font-weight: 800; font-size: 34px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">Κανείς δεν το βρήκε!</span>`}
    ${streaks.map(([id, n], k) => `<div class="kf-pop" style="display: flex; align-items: center; gap: 8px; padding: 4px 14px 4px 6px; border-radius: 36px; border: 4px solid #1E130C; background: #E0603D; color: #F7F3EA; animation-delay: ${(1.6 + k * 0.1).toFixed(1)}s">${av(pm[id], 46)}<span class="kf-num" style="font-size: 30px">🔥 ΣΕΡΙ ×${n}</span></div>`).join('')}
  </div>`);
  };

  // =====================================================================
  // Πόσα;
  // =====================================================================
  H.ps_poll = (S) => {
    const d = S.p;
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  <div style="position: absolute; left: 110px; top: 170px">${sign(S, 'Στα κρυφά…', 110)}</div>
  ${qCard(S, 'ΝΑΙ Ή ΟΧΙ, ΣΤΟ ΚΙΝΗΤΟ', E(d.pq), 110, 340, 1300, 330, fitSize(d.pq, 80, 74, 64, 54), '#C24E2E')}
  <div style="position: absolute; left: 110px; top: 720px; width: 1300px; font-weight: 800; font-size: 36px; color: ${hot(S) ? '#FFF1F6' : '#F7F3EA'}; text-shadow: 0 3px 0 #1E130C">Κανείς δεν θα μάθει τι είπες. Θα μάθουμε μόνο <u>πόσοι</u>…</div>
  <div style="position: absolute; left: 1480px; top: 160px">${timer(S, 330)}</div>
  <div class="kf-bob" style="position: absolute; left: 1520px; top: 560px">${icon('shh', 260)}</div>
  ${doneStrip(S, d.done || [])}`);
  };
  H.ps_q = (S) => {
    const d = S.p;
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  ${qCard(S, d.isG ? `ΑΠΟ ΤΟΥΣ ${d.n} ΠΟΥ ΑΠΑΝΤΗΣΑΝ ΣΤΑ ΚΡΥΦΑ` : 'ΓΡΑΨΤΕ ΕΝΑΝ ΑΡΙΘΜΟ', E(d.q), 110, 160, 1300, 380, fitSize(d.q, 84, 76, 66, 56), '#C24E2E')}
  <div style="position: absolute; left: 1480px; top: 140px">${timer(S, 330)}</div>
  <div class="kf-card" style="position: absolute; left: 560px; top: 600px; width: 800px; height: 280px; background: #1E130C; display: flex; align-items: center; justify-content: center; gap: 30px; color: #F5C04A">
    ${['?', '?', '?'].map((q, i) => `<span class="kf-num kf-pulse" style="width: 150px; height: 210px; border-radius: 16px; background: #2B1C12; border: 4px solid #5B4636; display: flex; align-items: center; justify-content: center; font-size: 170px; animation-delay: ${i * 0.2}s">${q}</span>`).join('')}
    ${d.unit ? `<span class="kf-num" style="font-size: 60px; color: #F7F3EA">${E(d.unit)}</span>` : ''}
  </div>
  <div class="kf-wiggle" style="position: absolute; left: 170px; top: 600px">${icon('posa', 260)}</div>
  ${doneStrip(S, d.done || [])}`);
  };
  H.ps_a = (S) => {
    const d = S.p; const pm = P(S); const res = (d.res || []).filter((x) => pm[x.id]);
    const ans = d.ans; const plain = !d.unit && !d.isG && ans >= 1000 && ans <= 2100; // χρονιές χωρίς τελεία
    const fmt = (v) => (plain ? String(v) : KF.fmt(v));
    // κλίμακα: γύρω από τη σωστή απάντηση, ώστε ένας «τρελός» αριθμός να μη συμπιέζει όλους τους άλλους
    const ds = res.map((x) => x.d).sort((a, b) => a - b);
    let span = ds.length ? Math.max(ds[Math.min(ds.length - 1, Math.floor(ds.length * 0.75))] * 1.6, ds[0] * 1.2) : 1;
    span = Math.max(span, d.isG ? 2 : Math.max(1, Math.abs(ans) * 0.02));
    const lo = ans - span, hi = ans + span;
    const X0 = 170, X1 = 1750, LY = 640;
    const xOf = (v) => X0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (X1 - X0);
    const lastX = [-999, -999, -999, -999]; const LV = [-118, 26, -196, -274];
    const pins = res.slice().sort((a, b) => a.v - b.v).map((x, k) => {
      const px = xOf(x.v); let lv = 0; while (lv < 4 && px - lastX[lv] < 74) lv++;
      if (lv === 4) { lv = 0; for (let q = 1; q < 4; q++) if (lastX[q] < lastX[lv]) lv = q; } // όλα γεμάτα: όπου υπάρχει πιο πολύς χώρος
      lastX[lv] = px;
      const out = x.v < lo ? '◀ ' : x.v > hi ? ' ▶' : '';
      return `<div class="kf-drop" style="position: absolute; left: ${Math.round(px - 34)}px; top: ${LY + LV[lv]}px; width: 68px; display: flex; flex-direction: column; align-items: center; gap: 2px; animation-delay: ${(0.3 + k * 0.05).toFixed(2)}s; z-index: ${x.rank === 1 ? 3 : 2}">
        ${av(pm[x.id], 64)}<span class="kf-num" style="font-size: 24px; padding: 0 6px; border-radius: 8px; background: ${x.rank === 1 ? '#F5C04A' : '#F7F3EA'}; border: 3px solid #1E130C; color: #1E130C; white-space: nowrap">${x.v < lo ? out : ''}${fmt(x.v)}${x.v > hi ? out : ''}</span></div>`;
    }).join('');
    const ax = xOf(ans);
    const n = res.length; const cols = n > 12 ? 4 : n > 8 ? 4 : n > 4 ? 3 : Math.max(1, n);
    return root(S, `${bg(S)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  ${qCard(S, '', E(d.q), 110, 140, 1240, 170, fitSize(d.q, 54, 50, 44, 38))}
  <div class="kf-stamp" style="position: absolute; left: 1390px; top: 130px; width: 420px; height: 200px; box-sizing: border-box; border-radius: 26px; border: 6px solid #1E130C; background: #1E130C; box-shadow: 0 12px 0 #000; display: flex; flex-direction: column; align-items: center; justify-content: center; animation-delay: 1.5s">
    <span class="kf-lbl" style="font-size: 26px; color: #F7F3EA">${d.isG ? 'ΕΙΠΑΝ ΝΑΙ' : 'Η ΣΩΣΤΗ ΑΠΑΝΤΗΣΗ'}</span>
    <span class="kf-num" style="font-size: ${String(fmt(ans)).length > 6 ? 96 : 120}px; color: #F5C04A">${fmt(ans)}<span style="font-size: 40px; color: #F7F3EA"> ${E(d.unit || (d.isG ? 'από ' + d.n : ''))}</span></span>
  </div>
  <div style="position: absolute; left: ${X0 - 30}px; width: ${X1 - X0 + 60}px; top: ${LY + 90 - 8}px; height: 16px; border-radius: 8px; background: #F7F3EA; border: 4px solid #1E130C; box-sizing: border-box"></div>
  <div class="kf-stamp" style="position: absolute; left: ${Math.round(ax - 6)}px; top: ${LY - 220}px; width: 12px; height: 336px; background: #F5C04A; border: 4px solid #1E130C; border-radius: 6px; animation-delay: 1.5s; z-index: 1"></div>
  ${pins}
  <div style="position: absolute; left: 110px; right: 110px; top: 830px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: 8px 18px">
    ${res.slice(0, 16).map((x, k) => { const p = pm[x.id]; const small = n > 8; return `<div class="kf-rise" style="display: flex; align-items: center; gap: 10px; padding: ${small ? '2px 10px 2px 4px' : '6px 14px 6px 6px'}; border-radius: 40px; border: 4px solid #1E130C; background: ${x.pts ? (x.d === 0 ? '#F5C04A' : '#DDF2E8') : '#F7F3EA'}; color: #1E130C; animation-delay: ${(2 + k * 0.06).toFixed(2)}s; min-width: 0">
      <span class="kf-num" style="font-size: ${small ? 24 : 30}px; width: 30px; text-align: center">${x.rank}</span>${av(p, small ? 38 : 50)}
      <span style="font-weight: 800; font-size: ${small ? 22 : 28}px; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span>
      <span class="kf-num" style="font-size: ${small ? 22 : 28}px; color: #5B4636">${fmt(x.v)}</span>${x.pts ? pts(x.pts, x.d === 0 ? '#F7F3EA' : '#F5C04A') : ''}</div>`; }).join('')}
  </div>`);
  };

  // =====================================================================
  // Γράψιμο (Τι Λέει η Παρέα / Ψεύτης)
  // =====================================================================
  const blankify = (t, fill) => E(t).replace('___', fill || '<span style="display: inline-block; min-width: 180px; border-bottom: 8px solid #8C6FE0; color: #8C6FE0">&nbsp;?&nbsp;</span>');
  const writeScreen = (S, label, bigHtml, bigLen, sub, color) => {
    const d = S.p; const done = (d.done || []).length;
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  <div class="kf-card kf-marble" style="position: absolute; left: 140px; top: 170px; width: 1200px; height: 380px; padding: 30px 44px; display: flex; flex-direction: column; justify-content: center; gap: 16px; color: #1E130C">
    <span class="kf-lbl" style="font-size: 30px; color: ${color}">${E(label)}</span>
    <span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${fitSize('x'.repeat(bigLen), 100, 88, 70, 56)}px; line-height: 1.05">${bigHtml}</span>
    <span style="font-weight: 700; font-size: 36px; color: #3B2416">${E(sub)}</span>
  </div>
  <div style="position: absolute; left: 1430px; top: 170px">${timer(S, 380)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 590px; display: flex; justify-content: center">
    <span class="kf-lbl" style="font-size: 36px; height: 66px; padding: 0 28px; display: inline-flex; align-items: center; gap: 12px; border-radius: 33px; border: 5px solid #1E130C; background: ${S.allDone ? '#9ED3BE' : '#F7F3EA'}; box-shadow: 0 7px 0 #1E130C; color: #1E130C">${S.allDone ? 'ΟΛΟΙ ΕΤΟΙΜΟΙ!' : `<span class="kf-num" style="font-size: 46px; color: #2E7A5A">${done}</span>/ ${S.players.filter((x) => x.connected).length} ΕΣΤΕΙΛΑΝ`}</span>
  </div>
  ${chairsRow(S, 690)}`);
  };
  H.cr_q = (S) => writeScreen(S, 'ΓΡΑΨΤΕ ΑΥΤΟ ΠΟΥ ΘΑ ΓΡΑΨΟΥΝ ΟΙ ΠΕΡΙΣΣΟΤΕΡΟΙ', E(S.p.prompt), S.p.prompt.length, 'Ταιριάξτε με την παρέα. Όποιος μείνει μόνος, μαύρο πρόβατο!', '#2E7A5A');
  H.lr_write = (S) => writeScreen(S, 'ΓΡΑΨΤΕ ΕΝΑ ΠΕΙΣΤΙΚΟ ΨΕΜΑ ΓΙΑ ΤΟ ΚΕΝΟ', blankify(S.p.fact), S.p.fact.length + 6, 'Όποιος πέσει στο ψέμα σου, σου δίνει πόντους.', '#6A4FC0');

  H.cr_a = (S) => {
    const d = S.p; const pm = P(S); const gs = (d.res && d.res.groups) || [];
    const n = gs.length; const cols = n <= 2 ? Math.max(1, n) : n <= 4 ? 2 : n <= 9 ? 3 : 4;
    const rows = Math.max(1, Math.ceil(n / cols)); const big = rows <= 2;
    return root(S, `${bg(S)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  <div style="position: absolute; left: 110px; right: 110px; top: 150px; display: flex; align-items: center; gap: 24px">
    <span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: ${fitSize(d.prompt, 64, 60, 52, 44)}px; color: ${hot(S) ? '#FFF1F6' : '#F7F3EA'}; text-shadow: 0 4px 0 #1E130C; line-height: 1.05">${E(d.prompt)}</span>
  </div>
  <div style="position: absolute; left: 110px; right: 110px; top: 270px; bottom: 50px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: ${big ? 30 : 18}px 26px">
    ${gs.map((gr, i) => { const ps = gr.ids.map((id) => pm[id]).filter(Boolean); const sheep = gr.sheep; const win = gr.win;
      const fs = big ? (gr.text.length > 18 ? 52 : 66) : (gr.text.length > 18 ? 34 : 42);
      return `<div class="kf-card kf-pop" style="position: relative; min-height: 0; background: ${win ? '#DDF2E8' : sheep ? '#2A2420' : '#F7F3EA'}; color: ${sheep ? '#F7F3EA' : '#1E130C'}; padding: ${big ? '20px 26px' : '12px 18px'}; display: flex; flex-direction: column; gap: ${big ? 14 : 8}px; animation-delay: ${(0.3 + i * 0.18).toFixed(2)}s; ${win ? 'outline: 9px solid #2E9C78; outline-offset: 3px;' : ''} overflow: hidden">
        <div style="display: flex; align-items: center; gap: 14px">
          <span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: ${fs}px; line-height: 1; flex: 1; min-width: 0; overflow-wrap: anywhere">«${E(gr.text)}»</span>
          <span class="kf-num" style="flex: none; font-size: ${big ? 54 : 36}px; padding: 2px 14px; border-radius: 14px; border: 4px solid #1E130C; background: ${win ? '#2E9C78' : sheep ? '#F7F3EA' : '#E8DCC4'}; color: ${win ? '#F7F3EA' : '#1E130C'}">×${ps.length}</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${ps.map((p) => av(p, big ? 64 : 44)).join('')}
          ${win ? `<span class="kf-stamp" style="margin-left: auto; animation-delay: ${(1 + i * 0.18).toFixed(2)}s">${pts(d.herdPts)}</span>` : ''}</div>
        ${sheep ? `<div class="kf-stamp" style="position: absolute; right: 14px; bottom: 10px; display: flex; align-items: center; gap: 8px; animation-delay: 2s">${icon('crowd', big ? 90 : 60)}<span class="kf-lbl" style="font-size: ${big ? 28 : 20}px; color: #F5C04A">ΜΑΥΡΟ ΠΡΟΒΑΤΟ${d.res.pts[gr.ids[0]] ? ' ' + KF.fmt(d.res.pts[gr.ids[0]]) : ''}</span></div>` : ''}
      </div>`; }).join('') || `<div style="font-weight: 800; font-size: 50px; color: #F7F3EA; text-shadow: 0 4px 0 #1E130C">Κανείς δεν έγραψε τίποτα!</div>`}
  </div>`);
  };

  // =====================================================================
  // Ο Καλύτερος Ψεύτης
  // =====================================================================
  H.lr_pick = (S) => {
    const d = S.p; const opts = d.opts || []; const n = opts.length;
    const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4; const rows = Math.ceil(n / cols);
    const fs = rows <= 2 ? 52 : rows <= 3 ? 42 : 32;
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  ${qCard(S, 'ΠΟΙΑ ΕΙΝΑΙ Η ΑΛΗΘΕΙΑ;', blankify(d.fact), 110, 140, 1340, 250, fitSize(d.fact, 60, 56, 48, 42), '#6A4FC0')}
  <div style="position: absolute; left: 1520px; top: 110px">${timer(S, 290)}</div>
  <div style="position: absolute; left: 110px; right: 110px; top: 430px; bottom: 120px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: 20px 24px">
    ${opts.map((o, i) => `<div class="kf-card kf-rise" style="min-height: 0; background: ${['#8C6FE0', '#6A4FC0', '#A48BEA', '#7A5CD6'][i % 4]}; color: #F7F3EA; display: flex; align-items: center; justify-content: center; text-align: center; padding: 8px 18px; animation-delay: ${(0.1 + i * 0.05).toFixed(2)}s"><span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: ${o.text.length > 20 ? fs - 8 : fs}px; line-height: 1.05; text-shadow: 0 3px 0 rgba(30,19,12,.5); overflow-wrap: anywhere">${E(o.text)}</span></div>`).join('')}
  </div>
  ${doneStrip(S, d.done || [], { top: 985, word: 'ΔΙΑΛΕΞΑΝ' })}`);
  };
  H.lr_a = (S) => {
    const d = S.p; const pm = P(S); const rv = d.reveal || []; const st = d.step || 3.4;
    const tTruth = 1.5 + st * (rv.length - 1);
    const card = (o, i) => {
      const t0 = 1.5 + i * st; const last = i === rv.length - 1;
      const pk = (o.pickers || []).map((id) => pm[id]).filter(Boolean); const au = (o.ids || []).map((id) => pm[id]).filter(Boolean);
      const truth = o.kind === 'truth'; const pan = o.kind === 'pan';
      const stamp = truth ? `<span class="kf-stampbox kf-stamp" style="font-size: 76px; color: #2E7A5A; background: rgba(247,243,234,.92); animation-delay: ${(t0 + 1.4).toFixed(2)}s">Η ΑΛΗΘΕΙΑ!</span>`
        : `<span class="kf-stampbox kf-stamp" style="font-size: 76px; color: #A8412C; background: rgba(247,243,234,.92); animation-delay: ${(t0 + 1.4).toFixed(2)}s">ΨΕΜΑ!</span>`;
      const who = truth ? (pk.length ? `<span style="font-weight: 800; font-size: 34px">Το βρήκαν: </span>${pk.map((p) => `<span style="display: inline-flex; align-items: center; gap: 6px">${av(p, 54)}${pts(d.truthPts)}</span>`).join('')}` : '<span style="font-weight: 800; font-size: 38px">Κανείς δεν τη βρήκε! Μάστορες του ψέματος.</span>')
        : pan ? `<span style="display: inline-flex; align-items: center; gap: 12px"><span style="width: 90px; height: 90px; overflow: hidden; display: inline-block">${C.Panteli({ mode: S.mode, size: 90 })}</span><span style="font-weight: 900; font-size: 40px">Το ψέμα ήταν του Παντελή!</span></span>`
        : `<span style="font-weight: 800; font-size: 34px">${au.length > 1 ? 'Το έγραψαν' : 'Το έγραψε'}</span>${au.map((p) => `<span style="display: inline-flex; align-items: center; gap: 8px">${av(p, 64)}<span style="font-weight: 900; font-size: 38px">${E(p.name)}</span>${pts(d.foolPts * pk.length)}</span>`).join('')}`;
      return `<div style="position: absolute; left: 160px; right: 160px; top: 390px; height: 600px; animation: ${last ? `kfWinIn .5s ease-out ${t0}s both` : `kfWin ${st}s linear ${t0}s both`}">
        <div class="kf-card" style="position: absolute; inset: 0 0 90px 0; background: ${truth ? '#DDF2E8' : '#F7F3EA'}; color: #1E130C; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 20px 40px">
          <span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: ${o.text.length > 22 ? 84 : 110}px; line-height: 1; text-align: center; color: ${truth ? '#2E7A5A' : '#6A4FC0'}">«${E(o.text)}»</span>
          ${!truth ? `<div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center"><span class="kf-lbl" style="font-size: 28px; color: #5B4636">ΤΟ ΔΙΑΛΕΞΑΝ</span>${pk.map((p, k) => `<span class="kf-drop" style="animation-delay: ${(t0 + 0.5 + k * 0.08).toFixed(2)}s">${av(p, 62)}</span>`).join('')}</div>` : ''}
          <div class="kf-rise" style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap; justify-content: center; animation-delay: ${(t0 + 1.8).toFixed(2)}s">${who}</div>
        </div>
        <div style="position: absolute; left: 0; right: 0; top: -40px; display: flex; justify-content: center; transform: rotate(-5deg)">${stamp}</div>
      </div>`;
    };
    const fill = `<span style="display: inline-grid; vertical-align: bottom"><span style="grid-area: 1 / 1; display: inline-block; min-width: 180px; border-bottom: 8px solid #8C6FE0; color: #8C6FE0; animation: kfOut .3s ease-out ${tTruth + 1.2}s both">&nbsp;?&nbsp;</span><span class="kf-pop" style="grid-area: 1 / 1; color: #2E7A5A; border-bottom: 8px solid #2E9C78; animation-delay: ${tTruth + 1.3}s">${E(d.truth)}</span></span>`;
    return root(S, `${bg(S)}
  ${head(S, step(d, 'ΕΡΩΤΗΣΗ'))}
  ${qCard(S, '', E(d.fact).replace('___', fill), 110, 140, 1700, 210, fitSize(d.fact, 60, 56, 50, 44))}
  ${rv.map(card).join('')}`);
  };

  // =====================================================================
  // Θολή Εικόνα
  // =====================================================================
  const picShown = (f) => Math.min(1, 0.08 + f / 0.88); // ίδιος τύπος με τον server
  const picArt = (d) => d.photo ? `<img src="${E(d.photo)}" alt="" style="width: 100%; height: 100%; object-fit: contain; background: #1E130C; display: block">` : ((KF.PICS || {})[d.key] || '');
  const PW = 1120, PH = 700;
  H.pc_q = (S) => {
    const d = S.p; const N = d.tiles || 40; const cols = 8, rows = N / cols; const tw = PW / cols, th = PH / rows;
    const msLeft = S.paused ? S.left : S.left - (Date.now() - S._recv);
    const f = S.total ? Math.max(0, Math.min(1, 1 - msLeft / (S.total * 1000))) : 1;
    const shown = Math.round(picShown(f) * N); const rank = {}; (d.order || []).forEach((t, i) => { rank[t] = i; });
    const TC = ['#1E8EC0', '#1B79A8', '#2A9BD0', '#176C96'];
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΕΙΚΟΝΑ'))}
  <div class="kf-card" style="position: absolute; left: 110px; top: 150px; width: ${PW + 12}px; height: ${PH + 12}px; padding: 0; overflow: hidden; background: #FFFFFF">
    <div data-static style="position: absolute; inset: 0">${picArt(d)}</div>
    ${Array.from({ length: N }, (_, t) => { const open = (rank[t] !== undefined ? rank[t] : t) < shown; const x = (t % cols) * tw, y = Math.floor(t / cols) * th; return `<div class="kf-tile" style="position: absolute; left: ${x}px; top: ${y}px; width: ${tw + 1}px; height: ${th + 1}px; box-sizing: border-box; background: ${TC[(t + Math.floor(t / cols)) % 4]}; border: 2px solid rgba(30,19,12,.35); opacity: ${open ? 0 : 1}; transform: scale(${open ? 0.6 : 1}); display: flex; align-items: center; justify-content: center; color: rgba(247,243,234,.25); font-weight: 900; font-size: 54px">?</div>`; }).join('')}
  </div>
  <div style="position: absolute; left: 1290px; top: 130px">${timer(S, 240)}</div>
  <div style="position: absolute; left: 1290px; right: 90px; top: 410px; height: 470px; display: grid; grid-template-rows: repeat(${d.ch.length}, 1fr); gap: 16px">
    ${d.ch.map((t, i) => choiceCard(S, i, t, { small: true, fs: t.length > 14 ? 34 : 40 })).join('')}
  </div>
  ${doneStrip(S, d.done || [], { top: 985 })}`);
  };
  H.pc_a = (S) => {
    const d = S.p;
    return root(S, `${bg(S)}
  ${head(S, step(d, 'ΕΙΚΟΝΑ'))}
  <div class="kf-card kf-pop" style="position: absolute; left: 110px; top: 150px; width: ${PW + 12}px; height: ${PH + 12}px; padding: 0; overflow: hidden; background: #FFFFFF">${picArt(d)}</div>
  <div style="position: absolute; left: 110px; width: ${PW + 12}px; top: 800px; display: flex; justify-content: center; transform: rotate(-3deg)"><span class="kf-stampbox kf-stamp" style="font-size: ${d.name.length > 14 ? 74 : 96}px; color: #1E8EC0; background: rgba(247,243,234,.95); animation-delay: .5s">${E(KF.up(d.name))}</span></div>
  <div style="position: absolute; left: 1290px; right: 90px; top: 150px; height: 880px; display: grid; grid-template-rows: repeat(${d.ch.length}, 1fr); gap: 16px">
    ${d.ch.map((t, i) => choiceCard(S, i, t, { small: true, ok: d.ok, picks: d.picks, gain: d.gain, fs: t.length > 14 ? 32 : 38 })).join('')}
  </div>`);
  };

  // =====================================================================
  // Ζωγράφισε
  // =====================================================================
  const strokeSvg = (s) => {
    const p = s.p || []; if (p.length < 2) return '';
    const pts = p.length === 2 ? `${p[0]},${p[1]} ${p[0] + 0.5},${p[1]}` : p.reduce((a, v, i) => a + (i % 2 ? ',' + v : (i ? ' ' : '') + v), '');
    return `<polyline data-id="${E(s.id)}" points="${pts}" fill="none" stroke="${E(s.c)}" stroke-width="${Number(s.w) || 14}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  KF.strokeSvg = strokeSvg;
  const canvasBox = (S, d, x, y, w, live) => `<div class="kf-card" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w + 12}px; height: ${Math.round(w * 0.75) + 12}px; padding: 0; overflow: hidden; background: #FFFFFF">
    <svg ${live ? 'id="kf-draw" data-static' : ''} viewBox="0 0 1000 750" width="${w}" height="${Math.round(w * 0.75)}" style="display: block">${(d.strokes || []).map(strokeSvg).join('')}</svg></div>`;
  const maskHtml = (m, size) => `<div style="display: flex; flex-wrap: wrap; gap: ${Math.round(size * 0.18)}px ${Math.round(size * 0.5)}px; justify-content: center">${m.split(' ').map((w) => `<span style="display: flex; gap: ${Math.round(size * 0.14)}px">${Array.from(w).map((c) => `<span class="kf-num" style="width: ${Math.round(size * 0.62)}px; text-align: center; font-size: ${size}px; color: #F7F3EA; border-bottom: ${Math.max(4, Math.round(size / 9))}px solid #F7F3EA; line-height: 1">${c === '_' ? '&nbsp;' : E(c)}</span>`).join('')}</span>`).join('')}</div>`;
  H.dr_draw = (S) => {
    const d = S.p; const pm = P(S); const a = pm[d.artist] || { name: '?', kind: 'briki', color: '#999' };
    const L = d.mask.replace(/ /g, '').length; const ms = L > 12 ? 44 : L > 8 ? 56 : 70;
    const feed = (d.feed || []).slice(-6);
    return root(S, `${bg(S, false)}
  ${head(S, step(d, 'ΖΩΓΡΑΦΙΑ'))}
  ${canvasBox(S, d, 90, 140, 1090, true)}
  <div style="position: absolute; left: 1300px; right: 70px; top: 130px; display: flex; align-items: center; gap: 16px">
    ${av(a, 96)}<div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 900; font-size: 38px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(a.name)}</span><span class="kf-lbl" style="font-size: 24px; color: #F5C04A; text-shadow: 0 2px 0 #1E130C">ΖΩΓΡΑΦΙΖΕΙ…</span></div>
    <div style="margin-left: auto">${timer(S, 150)}</div>
  </div>
  <div style="position: absolute; left: 1300px; right: 70px; top: 300px; padding: 18px 10px; border-radius: 22px; background: rgba(30,19,12,.82); display: flex; flex-direction: column; align-items: center; gap: 6px">
    ${maskHtml(d.mask, ms)}<span class="kf-lbl" style="font-size: 22px; color: #F7F3EA">${L} ΓΡΑΜΜΑΤΑ</span>
  </div>
  <div style="position: absolute; left: 1300px; right: 70px; top: ${ms > 56 ? 470 : 440}px; bottom: 150px; display: flex; flex-direction: column; justify-content: flex-end; gap: 8px; overflow: hidden">
    ${feed.map((f, k) => { const p = pm[f.id]; if (!p) return ''; return `<div data-key="f${(d.feed || []).length - feed.length + k}" class="kf-feed" style="display: flex; align-items: center; gap: 10px; padding: 6px 14px 6px 6px; border-radius: 30px; border: 4px solid #1E130C; background: ${f.ok ? '#9ED3BE' : f.near ? '#F5C04A' : '#F7F3EA'}; color: #1E130C">${av(p, 42)}<span style="font-weight: 800; font-size: 28px; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${f.ok ? `${E(p.name)} το βρήκε!` : E(f.text)}</span>${f.ok ? icon('check', 34) : f.near ? '<span class="kf-lbl" style="font-size: 20px">ΖΕΣΤΑΙΝΕΤΑΙ!</span>' : ''}</div>`; }).join('')}
  </div>
  ${doneStrip(S, d.got || [], { exclude: [d.artist], word: 'ΤΟ ΒΡΗΚΑΝ', top: 985 })}`);
  };
  H.dr_a = (S) => {
    const d = S.p; const pm = P(S); const a = pm[d.artist] || { name: '?', kind: 'briki', color: '#999' };
    const got = (d.got || []).filter((x) => pm[x.id]);
    return root(S, `${bg(S)}
  ${head(S, step(d, 'ΖΩΓΡΑΦΙΑ'))}
  ${canvasBox(S, d, 90, 140, 1000, false)}
  <div style="position: absolute; left: 90px; width: 1012px; top: 830px; display: flex; justify-content: center; transform: rotate(-3deg)"><span class="kf-stampbox kf-stamp" style="font-size: ${d.word.length > 12 ? 70 : 92}px; color: #D9577F; background: rgba(247,243,234,.95); animation-delay: .4s">${E(KF.up(d.word))}</span></div>
  <div style="position: absolute; left: 1150px; right: 80px; top: 140px; display: flex; flex-direction: column; gap: 14px">
    <div class="kf-card kf-pop" style="background: #F7F3EA; padding: 16px 20px; display: flex; align-items: center; gap: 16px; color: #1E130C; animation-delay: .8s">${av(a, 96)}<div style="display: flex; flex-direction: column; flex: 1; min-width: 0"><span class="kf-lbl" style="font-size: 22px; color: #B8336A">${KF.isF(a) ? 'Η ΚΑΛΛΙΤΕΧΝΙΣ' : 'Ο ΚΑΛΛΙΤΕΧΝΗΣ'}</span><span style="font-weight: 900; font-size: 40px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(a.name)}</span></div>${d.artistPts ? pts(d.artistPts) : ''}</div>
    <span class="kf-lbl" style="font-size: 30px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">${got.length ? 'ΤΟ ΒΡΗΚΑΝ' : 'ΚΑΝΕΙΣ ΔΕΝ ΤΟ ΒΡΗΚΕ!'}</span>
    ${got.map((x, k) => { const p = pm[x.id]; return `<div class="kf-rise" style="display: flex; align-items: center; gap: 12px; padding: ${got.length > 8 ? 2 : 6}px 14px ${got.length > 8 ? 2 : 6}px 6px; border-radius: 36px; border: 4px solid #1E130C; background: ${k === 0 ? '#F5C04A' : '#DDF2E8'}; color: #1E130C; animation-delay: ${(1.1 + k * 0.1).toFixed(1)}s"><span class="kf-num" style="font-size: 28px; width: 30px; text-align: center">${k + 1}</span>${av(p, got.length > 8 ? 38 : 52)}<span style="font-weight: 800; font-size: ${got.length > 8 ? 24 : 30}px; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span>${pts(x.pts, '#F7F3EA')}</div>`; }).join('')}
  </div>`);
  };

  // Ζωντανή ενημέρωση του καμβά στην TV (από τα fx, χωρίς να ξαναζωγραφίζεται όλη η οθόνη)
  KF.drawFx = (e) => {
    const svg = document.querySelector('#screen #kf-draw'); if (!svg) return;
    if (e.op === 'clear') { svg.innerHTML = ''; return; }
    if (e.op === 'undo') { const l = svg.lastElementChild; if (l) l.remove(); return; }
    const s = e.s; if (!s || !s.p) return;
    let el = null; for (const c of svg.children) if (c.getAttribute('data-id') === s.id) el = c;
    if (!el) { svg.insertAdjacentHTML('beforeend', strokeSvg(s)); return; }
    let pts = el.getAttribute('points') || '';
    for (let i = 0; i + 1 < s.p.length; i += 2) pts += ' ' + s.p[i] + ',' + s.p[i + 1];
    el.setAttribute('points', pts);
  };
  KF.drawSync = (S) => {
    const svg = document.querySelector('#screen #kf-draw'); if (!svg || !S.p || !S.p.strokes) return;
    svg.innerHTML = S.p.strokes.map(strokeSvg).join('');
  };
})(window);
