// Οθόνες τηλεόρασης για τα «τραπέζια»: το μενού, Η Ζαβολιά, Οι Τραγιάσκες.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, H = KF.H;
  const { av, icon, hot, bg, timer, sign, lbl, bubble, panteli, chip, root, P } = KF.HX;
  const INK = '#1E130C', CREAM = '#F7F3EA';
  const pts = (n, bgc) => `<span class="kf-num" style="font-size: 26px; padding: 2px 10px; border-radius: 10px; border: 3px solid ${INK}; background: ${bgc || (n < 0 ? '#F4B3A3' : '#F5C04A')}; color: ${INK}; white-space: nowrap">${n > 0 ? '+' : ''}${KF.fmt(n)}</span>`;
  const head = (S, text, extra) => { const t = KF.tableOf(S); return `<div style="position: absolute; left: 80px; top: 44px; display: flex; gap: 16px; align-items: center">${chip(S, text, t.color, t.on)}${extra ? chip(S, extra, CREAM, INK) : ''}</div>`; };
  const dark = (a) => `<div style="position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, rgba(16,26,60,${a * 0.82}), rgba(4,8,22,${a}))"></div>`;
  const nameTag = (p, w, dim) => `<span style="max-width: ${w}px; box-sizing: border-box; padding: 2px 10px; border-radius: 10px; border: 3px solid ${INK}; background: ${dim ? '#B9B2A6' : CREAM}; color: ${INK}; font-weight: 800; font-size: ${w < 160 ? 20 : 24}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span>`;

  // Στρογγυλό τραπέζι: οι παίκτες γύρω-γύρω, με τη σειρά που κάθονται
  const ring = (ids, seat, o) => {
    // «στάδιο»: δύο ευθείες (πάνω, κάτω) και δύο ημικύκλια στις άκρες· οι θέσεις μοιράζονται ίσα πάνω στην περίμετρο
    const n = ids.length; const cx = o.cx, cy = o.cy, R = o.ry, L = Math.max(0, 2 * (o.rx - o.ry));
    const per = 2 * L + 2 * Math.PI * R;
    const at = (t) => {
      let d = ((t % per) + per) % per;
      if (d < L / 2) return [cx + d, cy - R];
      d -= L / 2;
      if (d < Math.PI * R) { const a = -Math.PI / 2 + d / R; return [cx + L / 2 + R * Math.cos(a), cy + R * Math.sin(a)]; }
      d -= Math.PI * R;
      if (d < L) return [cx + L / 2 - d, cy + R];
      d -= L;
      if (d < Math.PI * R) { const a = Math.PI / 2 + d / R; return [cx - L / 2 + R * Math.cos(a), cy + R * Math.sin(a)]; }
      d -= Math.PI * R;
      return [cx - L / 2 + d, cy - R];
    };
    return ids.map((id, i) => {
      const [x, y] = at((i * per) / n);
      return `<div data-key="s${E(id)}" style="position: absolute; left: ${Math.round(x)}px; top: ${Math.round(y)}px; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 4px">${seat(id, i)}</div>`;
    }).join('');
  };
  const marble = (o, inner) => `<div class="kf-marble" style="position: absolute; left: ${o.cx - o.tw / 2}px; top: ${o.cy - o.th / 2}px; width: ${o.tw}px; height: ${o.th}px; box-sizing: border-box; border-radius: ${Math.round(o.th / 2)}px; border: 7px solid ${INK}; box-shadow: 0 16px 0 ${INK}, 0 34px 60px rgba(0,0,0,.35); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 22px 70px; text-align: center; color: ${INK}">${inner || ''}</div>`;
  const avSize = (n) => (n <= 6 ? 124 : n <= 9 ? 108 : n <= 12 ? 92 : 78);
  const badge = (html, bgc, d) => `<span class="kf-pop" style="display: inline-flex; align-items: center; justify-content: center; min-width: 40px; height: 40px; padding: 0 8px; box-sizing: border-box; border-radius: 20px; border: 3px solid ${INK}; background: ${bgc}; font-size: 22px; font-weight: 900; color: ${INK}; animation-delay: ${d || 0}s; white-space: nowrap">${html}</span>`;

  // «Συνέχεια»: οι οθόνες που θέλουν διάβασμα δεν φεύγουν με το ρολόι. Πατάει όποιος έχει το στέμμα (κινητό) ή ο υπολογιστής.
  const nextBtn = (S, label) => {
    const c = S.players.find((p) => p.id === S.crown);
    return `<div style="display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px 20px; flex: none">
      <button data-act="next" class="kf-btn kf-jelly" style="height: 86px; padding: 0 40px; font-size: 38px; white-space: nowrap">${E(label || 'Συνέχεια')} ▶</button>
      <span style="font-weight: 700; font-size: 24px; line-height: 1.2; padding: 6px 16px; border-radius: 16px; background: rgba(30,19,12,.72); color: ${CREAM}; white-space: nowrap">${c ? `👑 ${E(c.name)}: πάτα «Συνέχεια» στο κινητό` : 'Πάτα εδώ'}<br><span style="opacity: .75">ή Enter στον υπολογιστή</span></span></div>`;
  };
  // Κάρτα «Πώς παίζεται»
  const howCard = (S, title, steps, side, note) => {
    const t = KF.tableOf(S); const COL = ['#E0603D', '#2E9C78', '#8C6FE0', '#D99A1E', '#2F6FD0'];
    return root(S, `${bg(S)}
  <div class="kf-card kf-rise" style="position: absolute; left: 80px; top: 60px; width: ${side ? 1180 : 1500}px; height: 960px; background: ${CREAM}; overflow: hidden; display: flex; flex-direction: column; color: ${INK}">
    <div style="flex: none; background: ${t.color}; color: ${t.on}; padding: 26px 44px 22px; border-bottom: 6px solid ${INK}; display: flex; align-items: center; gap: 26px">
      <div class="kf-wiggle">${icon(t.icon, 130)}</div>
      <div style="display: flex; flex-direction: column; gap: 2px"><span class="kf-lbl" style="font-size: 30px; letter-spacing: 3px; opacity: .9">ΠΩΣ ΠΑΙΖΕΤΑΙ</span><span class="kf-sign" style="font-size: 92px; line-height: 1">${E(title)}</span></div>
    </div>
    <div style="flex: 1; min-height: 0; padding: 30px 44px; display: flex; flex-direction: column; justify-content: space-evenly; gap: 14px">
      ${steps.map((s, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 26px; animation-delay: ${(0.2 + i * 0.18).toFixed(2)}s">
        <span class="kf-num" style="flex: none; width: 76px; height: 76px; border-radius: 50%; border: 5px solid ${INK}; background: ${COL[i % 5]}; color: ${CREAM}; display: flex; align-items: center; justify-content: center; font-size: 48px">${i + 1}</span>
        <span style="font-weight: 800; font-size: ${steps.length > 4 ? 36 : 40}px; line-height: 1.14">${s}</span></div>`).join('')}
    </div>
    <div style="flex: none; padding: 16px 44px 22px; border-top: 4px dashed rgba(30,19,12,.25); display: flex; align-items: center; gap: 22px">
      ${nextBtn(S, note || 'Το καταλάβαμε, πάμε!')}
    </div>
  </div>
  ${side || ''}`);
  };

  // =====================================================================
  // Το μενού: σε ποιο τραπέζι;
  // =====================================================================
  H.tables = (S) => {
    const isHot = hot(S); const n = S.players.length;
    return root(S, `${bg(S)}
  <div style="position: absolute; left: 80px; top: 70px"><h1 class="${isHot ? 'kf-neontxt kf-neon' : 'kf-sign'}" style="margin: 0; font-size: 92px">Σε ποιο τραπέζι;</h1></div>
  ${bubble(S, n ? `Είστε ${n}. Διαλέξτε τραπέζι!` : 'Κάθε τραπέζι, άλλο παιχνίδι. Διαλέξτε!', 1230, 96, 430)}
  ${panteli(S, 1680, 30, 220)}
  <div style="position: absolute; left: 80px; top: 280px; display: flex; gap: 40px">
    ${KF.TABLES.map((t, i) => `<button data-act="table" data-v="${t.k}" class="kf-card kf-rise" style="position: relative; width: 560px; height: 600px; padding: 0; overflow: hidden; background: ${CREAM}; color: ${INK}; font-family: inherit; text-align: left; cursor: pointer; display: flex; flex-direction: column; animation-delay: ${(0.1 + i * 0.12).toFixed(2)}s">
      <div style="flex: none; height: 250px; background: ${t.color}; border-bottom: 6px solid ${INK}; position: relative; overflow: hidden">
        <div aria-hidden="true" style="position: absolute; inset: 0; background: repeating-conic-gradient(from 0deg at 50% 120%, rgba(255,255,255,.12) 0 8deg, rgba(255,255,255,0) 8deg 16deg)"></div>
        <div class="kf-bob" style="position: absolute; left: 50%; top: 22px; margin-left: -100px; animation-delay: ${(-i * 0.7).toFixed(1)}s">${icon(t.icon, 200)}</div>
        <span class="kf-num" style="position: absolute; left: 18px; top: 16px; width: 62px; height: 62px; border-radius: 50%; border: 5px solid ${INK}; background: ${CREAM}; color: ${INK}; display: flex; align-items: center; justify-content: center; font-size: 40px">${i + 1}</span>
        ${t.fresh ? `<span class="kf-lbl kf-stamp" style="position: absolute; right: 16px; top: 18px; font-size: 28px; padding: 2px 14px; border-radius: 12px; border: 5px solid ${INK}; background: #F5C04A; color: ${INK}; transform: rotate(6deg)">ΝΕΟ</span>` : ''}
      </div>
      <div style="flex: 1; min-height: 0; padding: 20px 28px 22px; display: flex; flex-direction: column; gap: 8px">
        <span style="font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 62px; line-height: 1">${E(t.name)}</span>
        <span class="kf-lbl" style="font-size: 24px; letter-spacing: 2px; color: ${t.color === '#E3A92B' ? '#9A6B12' : t.color}">${E(KF.up(t.tag))}</span>
        <span style="font-weight: 600; font-size: 27px; line-height: 1.2; color: #3B2A1E">${E(t.text)}</span>
        <div style="margin-top: auto; display: flex; gap: 10px">
          <span class="kf-lbl" style="font-size: 22px; padding: 4px 12px; border-radius: 10px; border: 3px solid ${INK}; background: ${n && n < t.min ? '#F4B3A3' : '#FFFFFF'}">${t.who}</span>
          <span class="kf-lbl" style="font-size: 22px; padding: 4px 12px; border-radius: 10px; border: 3px solid ${INK}; background: #FFFFFF">${t.time}</span>
        </div>
      </div></button>`).join('')}
  </div>
  <div style="position: absolute; left: 80px; top: 950px; display: flex; align-items: center; gap: 14px">
    ${lbl('ΣΤΡΩΝΟΝΤΑΙ ΣΥΝΤΟΜΑ:', 28, CREAM)}
    ${KF.SOON.map((s) => `<span style="font-weight: 800; font-size: 26px; padding: 4px 16px; border-radius: 20px; border: 3px dashed rgba(247,243,234,.7); color: ${CREAM}; opacity: .85">${E(s)}</span>`).join('')}
  </div>
  <span style="position: absolute; right: 80px; top: 962px; font-weight: 700; font-size: 26px; color: ${CREAM}; text-shadow: 0 2px 0 ${INK}">Κλικ στο τραπέζι, ή πάτα 1 · 2 · 3</span>`);
  };

  // =====================================================================
  // Η ΖΑΒΟΛΙΑ
  // =====================================================================
  const ZO = { cx: 740, cy: 610, rx: 610, ry: 300, tw: 800, th: 300 };
  const zLeft = (d) => (d.cfg ? d.cfg.z - (d.ps || []).filter((x) => !x.alive && (x.role === 'zav' || x.role === 'zavk')).length : null);
  const zSeat = (S, d, x, o) => {
    const pm = P(S); const p = pm[x.id]; if (!p) return '';
    const sz = avSize(d.ps.length); const ro = x.role ? KF.zrole(x.role) : null; const done = (o.done || []).includes(x.id);
    const top = !x.alive ? badge(ro ? ro.e : '👻', '#D9DDE0') : o.reveal && ro ? badge(ro.e, ro.team === 'z' ? '#F4B3A3' : '#CFE8D8') : done ? badge('✓', '#9ED3BE') : '<span style="height: 40px"></span>';
    return `${top}<div style="position: relative; ${x.alive ? '' : 'filter: grayscale(1) brightness(.75);'}">${av(p, sz, !x.alive)}${!p.connected && x.alive ? `<span class="kf-lbl" style="position: absolute; left: 50%; bottom: -4px; transform: translateX(-50%); font-size: 16px; padding: 0 6px; border-radius: 6px; background: #F4B3A3; color: ${INK}; border: 2px solid ${INK}">ΕΚΤΟΣ</span>` : ''}</div>
      ${nameTag(p, sz + 40, !x.alive)}${o.under ? o.under(x, p, ro) : ''}`;
  };
  const zSide = (S, inner) => `<div style="position: absolute; left: 1420px; top: 150px; width: 440px; display: flex; flex-direction: column; gap: 18px; align-items: stretch">${inner}</div>`;
  const zCount = (d) => { const left = zLeft(d); const alive = d.ps.filter((x) => x.alive).length; return `<div class="kf-card" style="background: ${CREAM}; padding: 16px 22px; display: flex; flex-direction: column; gap: 6px; color: ${INK}">
      <div style="display: flex; justify-content: space-between; align-items: baseline"><span class="kf-lbl" style="font-size: 24px; color: #5B4636">ΣΤΟ ΤΡΑΠΕΖΙ</span><span class="kf-num" style="font-size: 44px">${alive}</span></div>
      ${left !== null ? `<div style="display: flex; justify-content: space-between; align-items: baseline"><span class="kf-lbl" style="font-size: 24px; color: #A8412C">🃏 ΖΑΒΟΛΙΑΡΗΔΕΣ ΑΚΟΜΑ</span><span class="kf-num" style="font-size: 44px; color: #A8412C">${left}</span></div>` : ''}</div>`; };

  H.zv_how = (S) => {
    const d = S.p; const c = d.cfg || { z: 1, sp: [], plain: 0 };
    const rows = [['zav', c.z]].concat(c.sp.map((k) => [k === 'drunk' ? null : k, 1]).filter((x) => x[0])).concat(c.plain + (c.sp.includes('drunk') ? 1 : 0) > 0 ? [['plain', c.plain + (c.sp.includes('drunk') ? 1 : 0)]] : []);
    const side = `<div class="kf-card kf-rise" style="position: absolute; left: 1300px; top: 60px; width: 560px; height: 960px; background: #12301F; color: ${CREAM}; padding: 28px 30px; display: flex; flex-direction: column; gap: 14px; animation-delay: .4s">
      <span class="kf-lbl" style="font-size: 30px; letter-spacing: 2px; color: #9ED3BE">ΑΠΟΨΕ ΣΤΟ ΤΡΑΠΕΖΙ · ${d.n} ΠΑΙΚΤΕΣ</span>
      ${rows.map(([k, n]) => { const ro = KF.zrole(k); return `<div style="display: flex; align-items: center; gap: 16px; padding: 10px 14px; border-radius: 18px; background: rgba(247,243,234,.08); border: 3px solid ${ro.team === 'z' ? '#F2805F' : 'rgba(247,243,234,.25)'}">
        <span style="font-size: 54px; line-height: 1; flex: none">${ro.e}</span>
        <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 900; font-size: 32px; line-height: 1.05">${n > 1 ? n + ' × ' : ''}${E(k === 'zav' && n > 1 ? 'Ζαβολιάρηδες' : k === 'plain' && n > 1 ? 'Θαμώνες' : ro.name)}</span>
        <span style="font-weight: 600; font-size: 21px; line-height: 1.15; color: #C9D6EA">${E(k === 'zav' ? (n > 1 ? 'Ξέρουν ο ένας τον άλλον. Ένας είναι «μουλωχτός».' : 'Κλέβει μόνος του.') : k === 'cop' ? 'Ελέγχει έναν κάθε νύχτα.' : k === 'yaya' ? 'Σώζει όποιον προσέχει.' : k === 'tsiraki' ? 'Ξέρει τον ζαβολιάρη και τον καλύπτει.' : k === 'koumbaros' ? 'Γλιτώνει μία ψηφοφορία.' : c.sp.includes('drunk') ? 'Ένας τους είναι μεθυσμένος και νομίζει πως είναι Χωροφύλακας!' : 'Ψάχνουν ποιος κλέβει.')}</span></div></div>`; }).join('')}
      <div style="margin-top: auto; font-weight: 700; font-size: 24px; line-height: 1.25; color: #F5C04A">${d.calm ? 'Μικρή παρέα: η πρώτη νύχτα περνάει χωρίς θύμα.' : 'Όποιος βγει γίνεται φάντασμα 👻 και στοιχηματίζει.'}</div>
    </div>`;
    return howCard(S, 'Η Ζαβολιά', [
      'Είναι σαν το Παλέρμο. Το κινητό σου δείχνει <b>κρυφά</b> τον ρόλο σου: είσαι αθώος ή Ζαβολιάρης;',
      '<b>Νύχτα:</b> οι Ζαβολιάρηδες διαλέγουν κρυφά ποιον παίκτη θα βγάλουν εκτός. Όλοι πατάνε κάτι στο κινητό, για να μη φαίνεται ποιος είναι ποιος.',
      '<b>Μέρα:</b> συζητάτε ποιος είναι Ζαβολιάρης και ψηφίζετε ποιον θα διώξετε. Όποιος φύγει, δείχνει τον ρόλο του.',
      'Οι αθώοι κερδίζουν αν διώξουν όλους τους Ζαβολιάρηδες. Οι Ζαβολιάρηδες κερδίζουν αν μείνουν όσοι και οι αθώοι.'
    ], side);
  };
  H.zv_roles = (S) => {
    const d = S.p;
    return root(S, `${bg(S, false)}${dark(0.55)}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', 'ΟΙ ΡΟΛΟΙ')}
  ${marble(ZO, `<span style="font-size: 70px; line-height: 1">🤫</span><span style="font-weight: 900; font-size: 46px; line-height: 1.05">Κοίτα ΚΡΥΦΑ το κινητό σου</span><span style="font-weight: 700; font-size: 28px; color: #5B4636">Πάτα «Δείξε τον ρόλο μου», διάβασε, κρύψε.</span>`)}
  ${ring(d.ps.map((x) => x.id), (id) => zSeat(S, d, d.ps.find((x) => x.id === id), { done: d.seen }), ZO)}
  ${zSide(S, `<div style="align-self: center">${timer(S, 230)}</div><div class="kf-card" style="background: ${CREAM}; padding: 16px 22px; color: ${INK}; font-weight: 800; font-size: 30px; line-height: 1.2">Το είδαν ${d.seen.length} από ${d.ps.length}</div>`)}`);
  };
  H.zv_night = (S) => {
    const d = S.p; const alive = d.ps.filter((x) => x.alive).length;
    return root(S, `${bg(S, false)}${dark(0.86)}
  <div aria-hidden="true" style="position: absolute; left: 1560px; top: 60px; width: 190px; height: 190px; border-radius: 50%; background: radial-gradient(circle at 38% 38%, #FFF6D0, #F5C04A 70%); box-shadow: 0 0 90px rgba(245,192,74,.55), 0 0 0 7px ${INK}"></div>
  ${[[180, 150], [420, 70], [980, 110], [1300, 200], [1820, 420], [90, 520], [1460, 330]].map(([x, y], i) => `<span aria-hidden="true" class="kf-pulse" style="position: absolute; left: ${x}px; top: ${y}px; font-size: ${22 + (i % 3) * 8}px; color: #FFF6D0; animation-delay: ${(-i * 0.3).toFixed(1)}s">✦</span>`).join('')}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', 'ΝΥΧΤΑ ' + d.night)}
  ${marble(ZO, `<span style="font-size: 64px; line-height: 1">🌙</span><span style="font-weight: 900; font-size: 46px; line-height: 1.05">Το καφενείο κοιμάται…</span><span style="font-weight: 700; font-size: 27px; color: #5B4636; line-height: 1.2">${d.calm ? 'Απόψε κανείς δεν παθαίνει τίποτα. Αλλά κάποιοι δουλεύουν.' : 'Όλοι πατάνε κάτι στο κινητό. Κάποιοι όμως το εννοούν.'}</span>`)}
  ${ring(d.ps.map((x) => x.id), (id) => zSeat(S, d, d.ps.find((x) => x.id === id), { done: d.done }), ZO)}
  ${zSide(S, `<div style="align-self: center; margin-top: 130px">${timer(S, 230)}</div><div class="kf-card" style="background: ${CREAM}; padding: 16px 22px; color: ${INK}; font-weight: 800; font-size: 30px; line-height: 1.2">Έτοιμοι ${d.done.length} από ${alive}</div>`)}`);
  };
  H.zv_dawn = (S) => {
    const d = S.p; const pm = P(S); const dw = d.dawn || {}; const v = dw.victim ? pm[dw.victim] : null; const ro = dw.role ? KF.zrole(dw.role) : null;
    const inner = v ? `<span class="kf-lbl" style="font-size: 34px; color: #A8412C">ΤΗ ΝΥΧΤΑ ${d.night}…</span>
        <div class="kf-drop" style="filter: grayscale(.6)">${av(v, 260)}</div>
        <span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 76px; line-height: 1.02; text-align: center">Έβγαλαν εκτός ${E(KF.ton(v))}!</span>
        ${ro ? `<div class="kf-stamp" style="animation-delay: 1.2s; display: flex; align-items: center; gap: 14px; padding: 8px 26px; border-radius: 22px; border: 6px solid ${INK}; background: ${ro.team === 'z' ? '#F4B3A3' : '#CFE8D8'}"><span style="font-size: 60px; line-height: 1">${ro.e}</span><span style="font-weight: 900; font-size: 44px">Ήταν ${E(ro.name)}</span></div>` : ''}
        <span style="font-weight: 700; font-size: 30px; color: #5B4636">Από εδώ και πέρα είναι φάντασμα 👻: βλέπει και στοιχηματίζει, αλλά δεν μιλάει.</span>`
      : dw.saved ? `<span style="font-size: 150px; line-height: 1" class="kf-wiggle">👵</span><span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 72px; line-height: 1.05; text-align: center">Η Γιαγιά ήταν ξύπνια!</span><span style="font-weight: 700; font-size: 34px; color: #5B4636; text-align: center">Οι Ζαβολιάρηδες διάλεξαν κάποιον, αλλά η Γιαγιά τον προστάτευε. Δεν βγαίνει κανείς!</span>`
      : `<span style="font-size: 150px; line-height: 1" class="kf-bob">☀️</span><span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 72px; line-height: 1.05; text-align: center">Ήσυχη νύχτα</span><span style="font-weight: 700; font-size: 34px; color: #5B4636; text-align: center">${dw.calm ? 'Κανείς δεν έπαθε τίποτα… ακόμα. Κάποιοι όμως κάτι έμαθαν.' : 'Οι ζαβολιάρηδες δεν τα βρήκαν μεταξύ τους.'}</span>`;
    return root(S, `${bg(S)}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', 'ΞΗΜΕΡΩΣΕ')}
  <div class="kf-card kf-marble kf-pop" style="position: absolute; left: 360px; top: 140px; width: 1200px; height: 800px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 30px 60px; color: ${INK}">${inner}</div>
  <div style="position: absolute; left: 0; right: 0; top: 968px; display: flex; justify-content: center">${nextBtn(S, 'Συνέχεια: κουβέντα')}</div>`);
  };
  H.zv_talk = (S) => {
    const d = S.p;
    return root(S, `${bg(S)}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', 'ΜΕΡΑ ' + d.night + ' · ΚΟΥΒΕΝΤΑ')}
  ${marble(ZO, `<span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 66px; line-height: 1">Ποιος κλέβει;</span><span style="font-weight: 700; font-size: 28px; color: #5B4636; line-height: 1.2">Μιλήστε, κατηγορήστε, δικαιολογηθείτε. Μετά ψηφίζουμε.</span>`)}
  ${ring(d.ps.map((x) => x.id), (id) => zSeat(S, d, d.ps.find((x) => x.id === id), {}), ZO)}
  ${zSide(S, `<div style="align-self: center">${timer(S, 230)}</div>${zCount(d)}<div style="font-weight: 700; font-size: 25px; line-height: 1.25; padding: 10px 18px; border-radius: 18px; background: rgba(30,19,12,.72); color: ${CREAM}">Τα είπατε; Πατήστε «Πάμε παρακάτω» στα κινητά.</div>`)}`);
  };
  H.zv_vote = (S) => {
    const d = S.p; const alive = d.ps.filter((x) => x.alive).length;
    return root(S, `${bg(S, false)}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', 'ΜΕΡΑ ' + d.night + ' · ΨΗΦΟΦΟΡΙΑ')}
  ${marble(ZO, `<span style="font-size: 60px; line-height: 1">🗳️</span><span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 58px; line-height: 1">Ποιον διώχνουμε;</span><span style="font-weight: 700; font-size: 27px; color: #5B4636">Κρυφή ψήφος στο κινητό. Σε ισοψηφία δεν φεύγει κανείς.</span>`)}
  ${ring(d.ps.map((x) => x.id), (id) => zSeat(S, d, d.ps.find((x) => x.id === id), { done: d.done }), ZO)}
  ${zSide(S, `<div style="align-self: center">${timer(S, 230)}</div><div class="kf-card" style="background: ${CREAM}; padding: 16px 22px; color: ${INK}; font-weight: 800; font-size: 30px; line-height: 1.2">Ψήφισαν ${d.done.length} από ${alive}${d.bets ? `<br><span style="font-size: 24px; color: #5B4636">👻 ${d.bets} ${d.bets === 1 ? 'φάντασμα στοιχημάτισε' : 'φαντάσματα στοιχημάτισαν'}</span>` : ''}</div>`)}`);
  };
  H.zv_out = (S) => {
    const d = S.p; const pm = P(S); const rs = d.res || {}; const out = rs.out ? pm[rs.out] : null; const ks = rs.kSaved ? pm[rs.kSaved] : null; const ro = rs.role ? KF.zrole(rs.role) : null;
    const by = {}; (rs.votes || []).forEach(([v, t]) => { (by[t] = by[t] || []).push(v); });
    const rows = Object.keys(by).sort((a, b) => by[b].length - by[a].length).slice(0, 7);
    return root(S, `${bg(S)}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', 'ΜΕΡΑ ' + d.night + ' · Η ΚΑΛΠΗ')}
  <div class="kf-card" style="position: absolute; left: 80px; top: 150px; width: 900px; height: 800px; background: ${CREAM}; padding: 24px 30px; display: flex; flex-direction: column; gap: 12px; color: ${INK}; overflow: hidden">
    <span class="kf-lbl" style="font-size: 28px; color: #5B4636">ΠΟΙΟΣ ΨΗΦΙΣΕ ΠΟΙΟΝ</span>
    ${rows.length ? rows.map((t, i) => { const tp = pm[t]; const top = (t === rs.out || t === rs.kSaved); return `<div class="kf-rise" style="display: flex; align-items: center; gap: 14px; padding: 8px 12px; border-radius: 18px; border: 4px solid ${top ? '#A8412C' : 'rgba(30,19,12,.18)'}; background: ${top ? '#FBE3DA' : '#FFFFFF'}; animation-delay: ${(0.3 + i * 0.35).toFixed(2)}s">
      ${t === 'none' ? `<span style="width: 72px; height: 72px; flex: none; display: flex; align-items: center; justify-content: center; font-size: 48px">🤷</span><span style="font-weight: 900; font-size: 30px; width: 210px; flex: none">Κανέναν</span>` : `${av(tp, 72)}<span style="font-weight: 900; font-size: 30px; width: 210px; flex: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(tp ? tp.name : '?')}</span>`}
      <span class="kf-num" style="font-size: 44px; width: 50px; flex: none; text-align: center">${by[t].length}</span>
      <div style="display: flex; flex-wrap: wrap; gap: 4px">${by[t].map((v) => av(pm[v], 46)).join('')}</div></div>`; }).join('') : `<span style="font-weight: 800; font-size: 34px">Δεν ψήφισε κανείς!</span>`}
  </div>
  <div class="kf-card kf-marble kf-pop" style="position: absolute; left: 1020px; top: 150px; width: 820px; height: 800px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 30px 40px; color: ${INK}; text-align: center; animation-delay: ${(0.5 + rows.length * 0.35).toFixed(2)}s">
    ${out ? `<div style="filter: grayscale(.5)">${av(out, 240)}</div>
      <div style="transform: rotate(-6deg)"><span class="kf-stampbox kf-stamp" style="color: #A8412C; font-size: 92px; animation-delay: ${(1.1 + rows.length * 0.35).toFixed(2)}s">ΕΞΩ!</span></div>
      <span style="font-weight: 900; font-size: 48px; line-height: 1.05">Το καφενείο έδιωξε ${E(KF.ton(out))}</span>
      ${ro ? `<div class="kf-stamp" style="animation-delay: ${(1.9 + rows.length * 0.35).toFixed(2)}s; display: flex; align-items: center; gap: 14px; padding: 8px 24px; border-radius: 22px; border: 6px solid ${INK}; background: ${ro.team === 'z' ? '#CFE8D8' : '#F4B3A3'}"><span style="font-size: 56px; line-height: 1">${ro.e}</span><span style="font-weight: 900; font-size: 40px">${ro.team === 'z' ? 'Ήταν' : 'Κρίμα! Ήταν'} ${E(ro.name)}</span></div>` : ''}`
    : ks ? `${av(ks, 240)}<span style="font-size: 90px; line-height: 1">🤝</span><span style="font-weight: 900; font-size: 54px; line-height: 1.05">${E(KF.art(ks))} ${E(ks.name)} είχε μέσον!</span><span style="font-weight: 700; font-size: 32px; color: #5B4636">Είναι ο Κουμπάρος και τη γλίτωσε. Μία φορά μόνο, όμως.</span>`
    : `<span style="font-size: 150px; line-height: 1">⚖️</span><span style="font-weight: 900; font-size: 60px; line-height: 1.05">Δεν φεύγει κανείς</span><span style="font-weight: 700; font-size: 32px; color: #5B4636">Το καφενείο δεν συμφώνησε. Οι ζαβολιάρηδες τρίβουν τα χέρια τους.</span>`}
  </div>
  <div style="position: absolute; left: 1020px; width: 820px; top: 986px; display: flex; justify-content: center">${nextBtn(S, 'Συνέχεια')}</div>`);
  };
  H.zv_end = (S) => {
    const d = S.p; const pm = P(S); const z = d.win === 'z'; const n = d.ps.length; const cols = n <= 8 ? 4 : n <= 12 ? 6 : 8; const sz = n <= 8 ? 120 : n <= 12 ? 96 : 84;
    return root(S, `${bg(S)}${z ? dark(0.5) : ''}
  ${head(S, 'Η ΖΑΒΟΛΙΑ', d.nights + (d.nights === 1 ? ' ΝΥΧΤΑ' : ' ΝΥΧΤΕΣ'))}
  <div style="position: absolute; left: 0; right: 0; top: 118px; display: flex; flex-direction: column; align-items: center; gap: 14px">
    <h1 class="kf-sign kf-stamp" style="margin: 0; font-size: 100px; line-height: 1.25; text-align: center">${z ? '🃏 Κέρδισαν οι Ζαβολιάρηδες!' : '☕ Κέρδισε το Καφενείο!'}</h1>
    <span style="font-weight: 800; font-size: 34px; padding: 4px 26px; border-radius: 30px; background: rgba(30,19,12,.72); color: ${CREAM}">${z ? 'Έμειναν όσοι και οι αθώοι, και κανείς δεν τους έπιασε.' : 'Οι αθώοι έδιωξαν όλους τους Ζαβολιάρηδες.'}</span>
  </div>
  <div style="position: absolute; left: 80px; right: 80px; top: 400px; display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 46px 12px; justify-items: center">
    ${d.ps.map((x, i) => { const p = pm[x.id]; const ro = KF.zrole(x.role); const won = (ro.team === 'z') === z; if (!p) return ''; return `<div class="kf-drop" style="display: flex; flex-direction: column; align-items: center; gap: 4px; animation-delay: ${(0.8 + i * 0.12).toFixed(2)}s; ${won ? '' : 'opacity: .78;'}">
      <div style="position: relative; ${x.alive ? '' : 'filter: grayscale(.9);'}">${av(p, sz)}<span style="position: absolute; right: -14px; top: -14px; font-size: ${Math.round(sz * 0.5)}px; line-height: 1">${ro.e}</span></div>
      ${nameTag(p, sz + 60)}
      <span class="kf-lbl" style="font-size: 20px; padding: 0 8px; border-radius: 8px; background: ${ro.team === 'z' ? '#A8412C' : '#2E7A5A'}; color: ${CREAM}; border: 2px solid ${INK}; white-space: nowrap">${E(KF.up(ro.name))}</span>
      ${(d.gain || {})[x.id] ? pts(d.gain[x.id]) : ''}</div>`; }).join('')}
  </div>
  <div style="position: absolute; left: 0; right: 0; top: 986px; display: flex; justify-content: center">${nextBtn(S, 'Συνέχεια: κατάταξη')}</div>`);
  };

  // =====================================================================
  // ΟΙ ΤΡΑΓΙΑΣΚΕΣ
  // =====================================================================
  const TO = { cx: 600, cy: 620, rx: 520, ry: 300, tw: 640, th: 270 };
  const TAGS = { pure: ['ΣΩΣΤΟ!', '#9ED3BE'], late: ['ΣΩΣΤΟ, ΜΑ ΑΡΓΑ', '#F5C04A'], luck: ['ΒΙΑΣΤΗΚΕ', '#C3A2F0'], wrong: ['ΛΑΘΟΣ', '#F4B3A3'], silent: ['ΔΕΝ ΤΟ ΒΡΗΚΕ', '#D9DDE0'] };
  const tNames = (S) => { const o = {}; S.players.forEach((p) => { o[p.id] = p.name; }); return o; };
  const tSeat = (S, d, x, o) => {
    const pm = P(S); const p = pm[x.id]; if (!p) return '';
    const n = d.ps.length; const sz = avSize(n); const res = o.res ? o.res[x.id] : null; const fresh = (o.fresh || []).includes(x.id);
    const marks = [];
    if (!res && x.guess) marks.push(badge('ΒΙΑΣΤΗΚΕ', '#C3A2F0', 0.4));
    if (!x.up && !res && (o.acted || []).includes(x.id)) marks.push(badge('✓', '#9ED3BE'));
    if (res && res.pts) marks.push(`<span class="kf-pop" style="animation-delay: ${(1 + o.i * 0.1).toFixed(2)}s">${pts(res.pts)}</span>`);
    const capC = res ? res.hat : null; const up = !!x.up;
    const cap = `<div class="${fresh ? 'kf-stamp' : ''}" style="position: relative; height: ${Math.round(sz * 0.5)}px; display: flex; align-items: flex-end; justify-content: center; margin-bottom: -${Math.round(sz * 0.16)}px; z-index: 2; transform: ${up && !res ? `translateY(-${Math.round(sz * 0.22)}px) rotate(-16deg)` : 'none'}; transition: transform .5s cubic-bezier(.3,1.5,.5,1)">${KF.cap(capC, Math.round(sz * 0.92))}${up && !res ? `<span style="position: absolute; right: -30px; top: -10px; font-size: 34px; line-height: 1; transform: rotate(16deg)">✋</span>` : ''}</div>`;
    const tag = res ? TAGS[res.tag] : null;
    return `<div style="position: relative; z-index: 3; display: flex; gap: 4px; height: 40px; margin-bottom: ${up && !res ? Math.round(sz * 0.3) : 0}px">${marks.join('')}</div>${cap}<div style="position: relative">${av(p, sz)}</div>${nameTag(p, sz + 40)}
      ${res ? `<span class="kf-lbl kf-pop" style="animation-delay: ${(1 + o.i * 0.1).toFixed(2)}s; font-size: 17px; padding: 0 6px; border-radius: 7px; border: 2px solid ${INK}; background: ${tag[1]}; color: ${INK}; white-space: nowrap">${tag[0]}${res.tag === 'wrong' && res.c !== null ? ' (ΕΙΠΕ ' + KF.CAPS[res.c].up + ')' : ''}</span>` : ''}`;
  };
  const tHead = (S, d) => head(S, `ΟΙ ΤΡΑΓΙΑΣΚΕΣ · ΒΡΑΔΥ ${d.night} ΑΠΟ ${d.nights}`, KF.up(d.name) + (d.mult > 1 ? ' · ΔΙΠΛΟΙ ΠΟΝΤΟΙ' : ''));
  const tTable = (d, sub) => marble(TO, `<span class="kf-lbl" style="font-size: 22px; letter-spacing: 2px; color: #A8412C">Ο ΠΑΝΤΕΛΗΣ ΛΕΕΙ ΠΑΝΤΑ ΑΛΗΘΕΙΑ:</span><span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: 44px; line-height: 1.08">«${E(d.text)}»</span>${sub ? `<span style="font-weight: 700; font-size: 24px; color: #5B4636; line-height: 1.15">${sub}</span>` : ''}`);
  const tSide = (S, inner) => `<div style="position: absolute; left: 1180px; top: 136px; width: 680px; display: flex; flex-direction: column; gap: 14px; align-items: stretch">${inner}</div>`;
  const tRing = (S, d, o) => ring(d.ps.map((x) => x.id), (id, i) => tSeat(S, d, d.ps.find((x) => x.id === id), Object.assign({ i }, o || {})), TO);
  const block = (label, text, bgc, col, delay) => (text ? `<div class="kf-card kf-rise" style="background: ${bgc}; color: ${col || INK}; padding: 14px 22px 16px; display: flex; flex-direction: column; gap: 4px; animation-delay: ${delay || 0}s"><span class="kf-lbl" style="font-size: 24px; letter-spacing: 2px; opacity: .8">${label}</span><span style="font-weight: 800; font-size: 31px; line-height: 1.2">${E(text)}</span></div>` : '');

  // Το μάθημα: 5 καρτέλες με παράδειγμα. Η Μαρία, ο Νίκος και η Ελένη παίζουν έναν γύρο μπροστά σας.
  const demo = (rows, note) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 18px">
      <div style="display: flex; gap: 46px; align-items: flex-end">${rows.map((r) => `<div class="kf-pop" style="display: flex; flex-direction: column; align-items: center; gap: 2px; ${r.dim ? 'opacity: .45;' : ''}">
        <div style="height: 110px; display: flex; align-items: flex-end; transform: ${r.up ? 'translateY(-26px) rotate(-14deg)' : 'none'}">${KF.cap(r.c, 150)}</div>
        <span style="font-size: 130px; line-height: 1">${r.face}</span>
        <span style="font-weight: 900; font-size: 34px; padding: 2px 16px; border-radius: 12px; border: 4px solid ${INK}; background: ${r.me ? '#F5C04A' : CREAM}">${r.name}</span>
        <span style="font-weight: 800; font-size: 26px; height: 34px; color: #A8412C">${r.say || ''}</span></div>`).join('')}</div>
      ${note ? `<span style="font-weight: 800; font-size: 30px; color: #5B4636; text-align: center">${note}</span>` : ''}</div>`;
  const LESSON = [
    { t: 'Όλοι φοράτε τραγιάσκα: <b style="color:#D8353B">κόκκινη</b> ή <b>μαύρη</b>.', s: 'Στο κινητό σου βλέπεις τις τραγιάσκες των ΑΛΛΩΝ. Τη δική σου δεν τη βλέπεις. Στόχος: βρες το χρώμα της.',
      pic: () => demo([{ face: '👩', name: 'Μαρία', c: 1 }, { face: '🧑', name: 'ΕΣΥ', c: null, me: true }, { face: '👧', name: 'Ελένη', c: 0 }], 'Εσύ βλέπεις: Μαρία μαύρη, Ελένη κόκκινη. Εσύ; Άγνωστο!') },
    { t: 'Ο Παντελής δίνει ένα στοιχείο, και λέει πάντα αλήθεια.', s: 'Απόψε το στοιχείο είναι: «Τουλάχιστον μία τραγιάσκα είναι κόκκινη». Δηλαδή μπορεί μία, μπορεί δύο, μπορεί και περισσότερες. Καμία, αποκλείεται.',
      pic: () => `<div style="display: flex; align-items: center; gap: 30px"><span style="font-size: 170px; line-height: 1">👨‍🍳</span><div style="padding: 26px 36px; border-radius: 34px; border: 6px solid ${INK}; background: #FFFFFF; font-weight: 900; font-size: 50px; line-height: 1.1; max-width: 760px">«Τουλάχιστον μία τραγιάσκα είναι κόκκινη.»</div></div>` },
    { t: 'Η Μαρία κοιτάει το κινητό της: βλέπει μόνο μαύρες.', s: '«Αφού υπάρχει σίγουρα μία κόκκινη και δεν τη βλέπω πουθενά… τη φοράω εγώ!» Το δηλώνει στο κινητό, και στην οθόνη φαίνεται ότι σήκωσε τραγιάσκα ✋.',
      pic: () => demo([{ face: '👩', name: 'Μαρία', c: 0, up: true, say: '«Είμαι κόκκινη!» ✋' }, { face: '👨', name: 'Νίκος', c: 1 }, { face: '👧', name: 'Ελένη', c: 1 }]) },
    { t: 'Ο Νίκος βλέπει τη Μαρία κόκκινη. Η δική του; Δεν ξέρει ακόμα.', s: 'Πατάει «Δεν ξέρω ακόμα». Μόλις όμως η Μαρία σηκώσει τραγιάσκα, σκέφτεται: «Για να το βρει αμέσως, δεν έβλεπε καμία κόκκινη. Άρα εγώ είμαι μαύρη!» Το δηλώνει στην επόμενη σιωπή.',
      pic: () => demo([{ face: '👩', name: 'Μαρία', c: 0, up: true, dim: true }, { face: '👨', name: 'Νίκος', c: 1, up: true, say: '«Άρα είμαι μαύρη!» ✋' }, { face: '👧', name: 'Ελένη', c: 1 }]) },
    { t: 'Κι αν δεν σηκώσει κανείς τραγιάσκα; Κι αυτό κάτι λέει!', s: 'Μετά από κάθε σιωπή ο Παντελής εξηγεί τι σημαίνει αυτό που έγινε. Διαβάστε το με την ησυχία σας και πατήστε «Συνέχεια».',
      pic: () => `<div style="display: flex; gap: 22px">${[['+1000', 'Σωστό, τη στιγμή που γίνεται να το ξέρεις', '#9ED3BE'], ['+500', 'Σωστό, αλλά πιο αργά', '#F5C04A'], ['+100', 'Σωστό στην τύχη (βιάστηκες)', '#C3A2F0'], ['−500', 'Λάθος χρώμα', '#F4B3A3']].map(([a, b, c]) => `<div class="kf-pop" style="width: 250px; padding: 16px 14px; border-radius: 22px; border: 5px solid ${INK}; background: ${c}; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center"><span class="kf-num" style="font-size: 62px">${a}</span><span style="font-weight: 800; font-size: 25px; line-height: 1.15">${b}</span></div>`).join('')}</div>` }
  ];
  H.tr_how = (S) => {
    const d = S.p; const t = KF.tableOf(S); const st = Math.min(LESSON.length, Math.max(1, d.step || 1)); const L = LESSON[st - 1];
    return root(S, `${bg(S)}
  <div class="kf-card" style="position: absolute; left: 80px; top: 56px; width: 1760px; height: 968px; background: ${CREAM}; overflow: hidden; display: flex; flex-direction: column; color: ${INK}">
    <div style="flex: none; background: ${t.color}; color: ${t.on}; padding: 16px 40px; border-bottom: 6px solid ${INK}; display: flex; align-items: center; gap: 22px">
      ${icon(t.icon, 92)}<div style="display: flex; flex-direction: column"><span class="kf-lbl" style="font-size: 26px; letter-spacing: 3px; opacity: .9">ΠΩΣ ΠΑΙΖΕΤΑΙ · ΟΙ ΤΡΑΓΙΑΣΚΕΣ</span><span class="kf-sign" style="font-size: 60px; line-height: 1">Μάθημα ${st} από ${LESSON.length}</span></div>
      <div style="margin-left: auto; display: flex; gap: 10px">${LESSON.map((_, i) => `<span style="width: 34px; height: 34px; border-radius: 50%; border: 4px solid ${INK}; background: ${i < st ? '#F5C04A' : 'rgba(247,243,234,.35)'}"></span>`).join('')}</div>
    </div>
    <div data-key="lesson${st}" class="kf-rise" style="flex: 1; min-height: 0; padding: 26px 60px 10px; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 14px; text-align: center">
      <span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: 58px; line-height: 1.1">${L.t}</span>
      ${L.pic()}
      <span style="font-weight: 700; font-size: 36px; line-height: 1.22; color: #3B2A1E; max-width: 1500px">${L.s}</span>
    </div>
    <div style="flex: none; padding: 14px 40px 20px; border-top: 4px dashed rgba(30,19,12,.25); display: flex; justify-content: center">${nextBtn(S, st < LESSON.length ? 'Συνέχεια' : 'Το καταλάβαμε, πάμε!')}</div>
  </div>`);
  };
  H.tr_rule = (S) => {
    const d = S.p;
    return root(S, `${bg(S)}
  ${tHead(S, d)}
  ${tRing(S, d)}
  ${tTable(d)}
  ${tSide(S, `${block('ΒΡΑΔΥ ' + d.night + ' · ΝΕΕΣ ΤΡΑΓΙΑΣΚΕΣ', d.night === 1 ? 'Ο Παντελής μοίρασε τραγιάσκες. Κοίτα το κινητό σου: βλέπεις τις τραγιάσκες όλων των άλλων.' : d.mult > 1 ? 'Τελευταίο βράδυ, διπλοί πόντοι! Νέες τραγιάσκες, ίδιος κανόνας. Κοίτα το κινητό σου.' : 'Νέες τραγιάσκες, ίδιος κανόνας. Αυτή τη φορά ίσως οι κόκκινες είναι περισσότερες. Κοίτα το κινητό σου.', '#1B2C55', CREAM)}
    ${block('ΣΕ ΛΙΓΟ: Η 1Η ΣΙΩΠΗ', KF.trSay({ say: { type: 'start' } }, {}).now, '#FFF1B8', INK, 0.3)}
    ${nextBtn(S, 'Έτοιμοι; Ξεκινάει η σιωπή')}`)}`);
  };
  H.tr_sil = (S) => {
    const d = S.p; const left = d.ps.filter((x) => !x.up).length; const say = KF.trSay(d, tNames(S));
    const done = (d.acted || []).filter((id) => { const x = d.ps.find((y) => y.id === id); return x && !x.up; }).length;
    return root(S, `${bg(S, false)}${dark(0.3)}
  ${tHead(S, d)}
  ${tRing(S, d, { acted: d.acted })}
  ${tTable(d)}
  ${tSide(S, `<div style="display: flex; align-items: center; gap: 22px">${timer(S, 170)}<div style="display: flex; flex-direction: column; gap: 4px"><span class="kf-num" style="font-size: 76px; line-height: 1; color: ${CREAM}; -webkit-text-stroke: 2px ${INK}; text-shadow: 0 6px 0 ${INK}">🤫 ΣΙΩΠΗ ${d.sil}</span><span style="font-weight: 800; font-size: 30px; padding: 2px 16px; border-radius: 20px; background: rgba(30,19,12,.72); color: ${CREAM}; align-self: flex-start">Απάντησαν ${done} από ${left}</span></div></div>
    ${block('ΟΛΟΙ ΣΤΟ ΚΙΝΗΤΟ', 'Το ξέρεις; Δήλωσε το χρώμα σου. Δεν το ξέρεις; Πάτα «Δεν ξέρω ακόμα». Μη μαντεύεις: το λάθος κοστίζει 500.', '#1B2C55', CREAM)}
    ${block('ΣΚΕΨΟΥ', say.now, '#FFF1B8', INK, 0.2)}`)}`);
  };
  H.tr_show = (S) => {
    const d = S.p; const say = KF.trSay(d, tNames(S)); const fresh = d.fresh || [];
    const ups = fresh.length;
    const what = (ups ? (ups === 1 ? 'Σηκώθηκε μία τραγιάσκα ✋. ' : `Σηκώθηκαν ${ups} τραγιάσκες ✋. `) : 'Δεν σηκώθηκε καμία τραγιάσκα. ') + say.what;
    return root(S, `${bg(S)}
  ${tHead(S, d)}
  ${tRing(S, d, { fresh })}
  ${tTable(d)}
  ${tSide(S, `${block('1 · ΤΙ ΕΓΙΝΕ ΣΤΗ ΣΙΩΠΗ ' + d.sil, what, '#FFFFFF', INK, 0.2)}
    ${block('2 · ΤΙ ΣΗΜΑΙΝΕΙ', say.means, '#CFE8D8', INK, 0.7)}
    ${block('3 · ΤΙ ΚΑΝΕΙΣ ΤΩΡΑ', say.now, '#FFF1B8', INK, 1.2)}
    ${nextBtn(S, 'Συνέχεια: σιωπή ' + (d.sil + 1))}`)}`);
  };
  H.tr_explain = (S) => {
    const d = S.p; const res = d.res || {}; const vals = Object.values(res);
    const ok = vals.filter((r) => r.tag === 'pure' || r.tag === 'late').length; const bad = vals.filter((r) => r.tag === 'wrong').length;
    return root(S, `${bg(S)}
  ${tHead(S, d)}
  ${tRing(S, d, { res })}
  ${tTable(d, 'Οι τραγιάσκες αποκαλύπτονται!')}
  ${tSide(S, `${block('Η ΑΛΗΘΕΙΑ', d.reds === 1 ? 'Η κόκκινη τραγιάσκα ήταν μία.' : `Οι κόκκινες τραγιάσκες ήταν ${d.reds}.`, '#FFFFFF', INK, 0.2)}
    ${block('ΠΩΣ ΤΑ ΠΗΓΑΤΕ', `Το βρήκαν ${ok} από ${vals.length}.${bad ? (bad === 1 ? ' Ένας είπε λάθος χρώμα.' : ` ${bad} είπαν λάθος χρώμα.`) : ''}`, '#CFE8D8', INK, 0.9)}
    ${block('ΠΟΝΤΟΙ', `Σωστό στην ώρα του +${KF.fmt(1000 * d.mult)} · πιο αργά +${KF.fmt(500 * d.mult)} · βιαστικό +${KF.fmt(100 * d.mult)} · λάθος −${KF.fmt(500 * d.mult)}`, '#FFF1B8', INK, 1.5)}
    ${nextBtn(S, d.last ? 'Συνέχεια: η τελική κατάταξη' : 'Συνέχεια: επόμενο βράδυ')}`)}`);
  };
})(window);
