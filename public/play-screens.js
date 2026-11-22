// Οθόνες κινητού (390 πλάτος), από τα σχέδια P01–P13 του καμβά.
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C, E = KF.E;
  const M = (KF.M = {});

  const hot = (S) => S && S.mode === 'hot';
  const av = (p, size, dim) => (p ? C.Avatar({ kind: p.kind, color: p.color, size, dim: !!dim }) : '');
  const icon = (k, s, r) => C.Icon({ kind: k, size: s, rot: r || 0 });
  const top = (S) => `<div style="flex: none">${C.PhoneTop({ pname: S.me.name, kind: S.me.kind, color: S.me.color, score: KF.fmt(S.me.score), mode: S.mode })}</div>`;
  const lights = (mode, dim) => `<div style="flex: none">${C.Lights({ mode: mode || 'normal', dim: !!dim })}</div>`;
  const root = (key, inner, opts) => {
    const o = Object.assign({}, opts || {});
    if (o.hot === undefined) o.hot = !!KF._hot;
    const cls = o.cls !== undefined ? o.cls : (o.hot ? 'kf-velvet' : 'kf-night');
    return `<div data-key="${E(key)}" class="${cls}" style="width: 390px; min-height: var(--ph, 844px); box-sizing: border-box; position: relative; overflow: hidden; display: flex; flex-direction: column; font-family: 'Commissioner', system-ui, sans-serif; color: ${o.hot ? '#FFF1F6' : '#F7F3EA'}; ${o.style || ''}">${inner}</div>`;
  };
  const body = (inner, pad, extra) => `<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; padding: ${pad || '16px 16px 28px'}; ${extra || ''}">${inner}</div>`;
  const h1 = (text, size, shadow) => `<h1 style="margin: 0; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: ${size || 34}px; line-height: 1.05; color: #F7F3EA; -webkit-text-stroke: 2px #1E130C; paint-order: stroke fill; text-shadow: 3px 4px 0 ${shadow || '#C8553D'}">${E(text)}</h1>`;
  const lbl = (t, c) => `<span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: ${c || '#C9D6EA'}">${E(t)}</span>`;
  const btn = (S, text, act, v, opts) => {
    const o = opts || {};
    const cls = hot(S) ? 'kf-hbtn' : 'kf-btn';
    return `<button data-act="${act}" ${v !== undefined ? `data-v="${E(v)}"` : ''} ${o.disabled ? 'disabled' : ''} class="${cls}" style="width: 100%; height: 64px; font-size: 26px; ${hot(S) ? '' : 'box-shadow: 0 7px 0 #1E130C;'} ${o.disabled ? 'opacity: .45; filter: grayscale(.6); cursor: not-allowed;' : ''} flex: none">${E(text)}</button>`;
  };
  const ghost = (text, act, v) => `<button data-act="${act}" ${v !== undefined ? `data-v="${E(v)}"` : ''} style="width: 100%; height: 56px; flex: none; box-sizing: border-box; border-radius: 20px; border: 3px solid rgba(247,243,234,.5); background: transparent; color: #F7F3EA; font-family: 'Commissioner', sans-serif; font-weight: 800; font-size: 19px; cursor: pointer">${E(text)}</button>`;
  const roundChip = (S, type) => {
    const r = KF.ROUNDS[type || (S.round && S.round.type)] || KF.ROUNDS.xafies;
    if (hot(S)) return `<span style="align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 44px; box-sizing: border-box; padding: 0 16px 0 4px; border-radius: 22px; border: 2px solid #FF4FB0; background: rgba(255,79,176,.16); color: #FFF1F6; box-shadow: 0 0 16px rgba(255,79,176,.45); font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: ${r.name.length > 14 ? 15 : 18}px; white-space: nowrap">${icon(r.icon, 36)}${E(r.name)}</span>`;
    return `<span style="align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 44px; box-sizing: border-box; padding: 0 16px 0 4px; border-radius: 22px; border: 3px solid #1E130C; background: ${r.color}; color: ${r.on}; box-shadow: 0 4px 0 #1E130C; font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: ${r.name.length > 14 ? 15 : 18}px; white-space: nowrap">${icon(r.icon, 36)}${E(r.name)}</span>`;
  };
  const clock = (S) => {
    const s = KF.secLeft(S);
    if ((S.total || 0) >= 900) return `<span class="kf-lbl" style="font-size: 15px; letter-spacing: 1px; color: ${hot(S) ? '#E9C9DA' : '#C9D6EA'}">ΧΩΡΙΣ ΧΡΟΝΟ</span>`;
    const urgent = s <= 10;
    return `<span style="display: flex; align-items: baseline; gap: 6px"><span class="kf-num ${urgent && s > 0 ? 'kf-pulse' : ''}" style="font-size: 30px; color: ${urgent ? (hot(S) ? '#FF2E4D' : '#F2805F') : (hot(S) ? '#FF9BD2' : '#F5C04A')}">${KF.clock(s)}</span><span class="kf-lbl" style="font-size: 15px; letter-spacing: 1px; color: ${hot(S) ? '#E9C9DA' : '#C9D6EA'}">ΑΠΟΜΕΝΟΥΝ</span></span>`;
  };
  const beads = (S, n) => {
    n = n || 20; const s = KF.secLeft(S); const inf = (S.total || 0) >= 900; const lit = inf ? n : Math.round(n * Math.max(0, Math.min(1, s / (S.total || 1))));
    const urgent = !inf && s <= 10; const on = hot(S) ? (urgent ? '#FF2E4D' : '#FF4FB0') : (urgent ? '#E0603D' : '#F2B23A');
    return `<div aria-hidden="true" style="display: flex; gap: 5px; padding: 8px 10px; border-radius: 14px; background: ${hot(S) ? 'rgba(20,6,15,.7)' : 'rgba(9,22,46,.7)'}; border: 2px solid ${hot(S) ? 'rgba(255,79,176,.25)' : 'rgba(247,243,234,.12)'}; flex: none">${Array.from({ length: n }, (_, i) => `<span style="flex: 1; height: 14px; border-radius: 7px; background: ${i < lit ? on : (hot(S) ? '#3A1328' : 'rgba(247,243,234,.16)')}; border: 2px solid ${hot(S) ? '#14060F' : '#1E130C'}; box-shadow: ${i < lit ? '0 0 6px ' + on : 'none'}"></span>`).join('')}</div>`;
  };
  const chipRow = (S, type, right) => `<div style="display: flex; align-items: center; justify-content: space-between; flex: none">${roundChip(S, type)}${right === undefined ? clock(S) : right}</div>`;
  const tvHint = (t) => `<p style="margin: 0; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; color: #C9D6EA">${icon('tv', 28)}${E(t || 'Η συνέχεια στην οθόνη')}</p>`;
  const spacer = '<div style="flex: 1"></div>';

  KF.MX = { hot, av, icon, top, lights, root, body, h1, lbl, btn, ghost, roundChip, clock, beads, chipRow, tvHint, spacer };
  // ReactionBar (ζωντανό): 4 αντιδράσεις, cooldown 1.5″
  M.reactions = (S, ui) => {
    const isHot = hot(S);
    const R = [['tomato', 'Ντομάτα'], ['carnation', 'Γαρύφαλλο'], ['plate', 'Πιάτο'], ['laugh', 'Γέλιο'], ['fart', 'Κλανιά']];
    return `<div style="flex: none; width: 390px; box-sizing: border-box; padding: 14px 14px 22px; display: flex; flex-direction: column; gap: 10px; color: ${isHot ? '#FFF1F6' : '#F7F3EA'}; background: ${isHot ? 'rgba(20,6,15,.72)' : 'rgba(9,22,46,.72)'}; border-top: 2px solid ${isHot ? 'rgba(255,79,176,.35)' : 'rgba(247,243,234,.14)'}">
      <div style="display: flex; align-items: center; justify-content: space-between">
        <span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: ${isHot ? '#E9C9DA' : '#C9D6EA'}">ΠΕΤΑ ΚΑΤΙ ΣΤΗΝ ΤΗΛΕΟΡΑΣΗ</span>
        <span class="kf-lbl" style="font-size: 13px; letter-spacing: 1px; color: ${isHot ? '#FF9BD2' : '#F5C04A'}">ΟΣΟ ΘΕΣ!</span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px">
        ${R.map((r) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 6px">
          <div style="width: 100%; height: 66px; box-sizing: border-box; padding: 4px; border-radius: 21px; background: ${isHot ? 'rgba(255,79,176,.45)' : 'rgba(247,243,234,.28)'}">
            <button class="kf-react" data-act="react" data-v="${r[0]}" aria-label="${r[1]}" style="width: 100%; height: 100%; box-sizing: border-box; padding: 0; border: none; border-radius: 17px; background: ${isHot ? '#2A0A1C' : '#12305E'}; display: flex; align-items: center; justify-content: center; cursor: pointer; touch-action: manipulation">
              <span style="display: flex">${icon(r[0], 44)}</span>
            </button></div>
          <span style="font-weight: 800; font-size: 14px; line-height: 1">${r[1]}</span></div>`).join('')}
      </div></div>`;
  };

  // ---------- P01 Είσοδος ----------
  M.join = (ui) => {
    const code = (ui.code || '').padEnd(4, ' ').split('');
    return root('join', `${lights()}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 4px 20px 28px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 14px">
      <span class="kf-lbl" style="font-size: 18px; letter-spacing: 8px; color: #F5C04A">ΤΟ</span>
      <h1 class="kf-sign" style="margin: 0; font-size: 58px; -webkit-text-stroke: 3px #1E130C; text-shadow: 3px 4px 0 #C8553D, 6px 8px 0 #1E130C">ΚΑΦΕΝΕΙΟ</h1>
      <span style="margin-top: 10px; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 700; font-size: 19px; color: #C9D6EA">το τηλεπαιχνίδι της παρέας</span>
    </div>
    <div style="flex: 1; min-height: 24px; display: flex; align-items: center; justify-content: center; gap: 8px">
      <div class="kf-jit" style="flex: none" data-static>${C.Panteli({ mode: 'normal', size: 110 })}</div>
      <div class="kf-pop" style="position: relative; max-width: 170px; padding: 12px 16px; border-radius: 20px; border: 3px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 5px 0 #1E130C; font-weight: 800; font-size: 19px; line-height: 1.2; animation-delay: .4s">Καλησπέρα σας! Καφεδάκι;</div>
    </div>
    <form data-form="join" style="display: flex; flex-direction: column; gap: 18px" autocomplete="off">
      <fieldset style="margin: 0; padding: 0; border: none; min-width: 0">
        <legend class="kf-lbl" style="padding: 0; margin-bottom: 10px; font-size: 15px; letter-spacing: 2px; color: #C9D6EA">ΚΩΔΙΚΟΣ ΔΩΜΑΤΙΟΥ</legend>
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px">
          ${[0, 1, 2, 3].map((i) => `<input id="code${i}" aria-label="Γράμμα ${i + 1} από 4" maxlength="1" autocapitalize="characters" autocomplete="off" value="${E(code[i].trim())}" style="height: 76px; width: 100%; box-sizing: border-box; padding: 0; text-align: center; border: 4px solid #1E130C; border-radius: 16px; background: #F7F3EA; color: #1E130C; box-shadow: 0 5px 0 #1E130C; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; font-size: 46px; text-transform: uppercase">`).join('')}
        </div>
        ${ui.fromQr ? `<span style="margin-top: 12px; display: flex; align-items: center; gap: 6px; font-weight: 800; font-size: 15px; color: #9ED3BE">${icon('check', 22)}Ήρθες από QR, ο κωδικός μπήκε μόνος του</span>` : `<span style="margin-top: 12px; display: block; font-size: 15px; color: #C9D6EA">Ο κωδικός φαίνεται στην τηλεόραση.</span>`}
      </fieldset>
      <label style="display: flex; flex-direction: column; gap: 10px">
        <span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: #C9D6EA">ΤΟ ΟΝΟΜΑ ΣΟΥ</span>
        <input id="name" maxlength="12" autocomplete="nickname" enterkeyhint="go" placeholder="π.χ. Νίκος" value="${E(ui.name || '')}" style="display: block; width: 100%; height: 62px; box-sizing: border-box; padding: 0 18px; border: 4px solid #1E130C; border-radius: 18px; background: #F7F3EA; color: #1E130C; box-shadow: 0 0 0 4px #E3A92B; font-family: 'Commissioner', sans-serif; font-weight: 800; font-size: 24px; outline: none">
        <span style="font-size: 15px; color: #C9D6EA">Έτσι θα σε φωνάζει ο Παντελής στην τηλεόραση.</span>
      </label>
      ${ui.error ? `<p role="alert" style="margin: 0; padding: 10px 14px; border-radius: 14px; background: #A8412C; border: 3px solid #1E130C; font-weight: 800; font-size: 16px">${E(ui.error)}</p>` : ''}
      <button type="submit" class="kf-btn" ${ui.busy ? 'disabled' : ''} style="width: 100%; height: 64px; font-size: 26px; box-shadow: 0 7px 0 #1E130C">${ui.busy ? 'Μπαίνω…' : 'Μπαίνω'}</button>
      ${ui.full ? ghost('👀 Μπες στο κοινό', 'audjoin').replace('<button ', '<button type="button" ') : `<button type="button" data-act="audjoin" style="background: none; border: none; color: #C9D6EA; font-family: inherit; font-weight: 700; font-size: 15px; text-decoration: underline; cursor: pointer">Θέλω μόνο να βλέπω (κοινό)</button>`}
    </form>
  </div>`);
  };

  // ---------- Κοινό ----------
  M.audience = (ui) => {
    const i = ui.audInfo || {}; const hotM = i.mode === 'hot';
    const EM = ['👏', '😂', '🔥', '😱', '🍅', '❤️'];
    return root('aud', `${lights(hotM ? 'hot' : 'normal')}
  <div style="flex: 1; display: flex; flex-direction: column; gap: 16px; padding: 24px 20px 28px">
    ${h1('Είσαι στο κοινό', 36)}
    <p style="margin: 0; font-size: 17px; line-height: 1.35; color: #C9D6EA">Βλέπεις από την τηλεόραση. Ό,τι πατάς εδώ πετάγεται στην οθόνη, για να ξέρουν οι παίκτες τι λες.</p>
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 8px">${EM.map((e) => `<button data-act="aud" data-v="${e}" aria-label="Στείλε ${e}" style="height: 110px; border-radius: 26px; border: 3px solid rgba(247,243,234,.35); background: rgba(247,243,234,.08); font-size: 56px; cursor: pointer; touch-action: manipulation">${e}</button>`).join('')}</div>
    <div style="flex: 1"></div>
    <p style="margin: 0; text-align: center; font-weight: 800; font-size: 17px">${i.players || 0} στο τραπέζι · ${i.audience || 1} στο κοινό</p>
    ${ghost('Βγες από το κοινό', 'audleave')}
  </div>`);
  };

  // ---------- P02 Φάτσα ----------
  const KL = { briki: 'Μπρίκι', komboloi: 'Κομπολόι', ouzo: 'Ούζο', tavli: 'Τάβλι', gata: 'Γάτα', giagia: 'Γιαγιά', psaras: 'Ψαράς', koulouri: 'Κουλούρι', chtapodi: 'Χταπόδι', bouzouki: 'Μπουζούκι', frappe: 'Φραπέ', kaiki: 'Καΐκι' };
  const COLS = [['#2F6FD0', 'Μπλε'], ['#C93D7E', 'Φούξια'], ['#E8B02F', 'Κίτρινο'], ['#57C29A', 'Πράσινο'], ['#E0603D', 'Πορτοκαλί'], ['#8C6FE0', 'Μωβ'], ['#93A63A', 'Λαδί'], ['#49B9E6', 'Γαλάζιο'], ['#A0673F', 'Καφέ'], ['#F08AA8', 'Ροζ'], ['#D8353B', 'Κόκκινο'], ['#1E8E8C', 'Πετρόλ'], ['#B9D23A', 'Λάιμ'], ['#C3A2F0', 'Λιλά'], ['#8C96A6', 'Γκρι'], ['#8E2C48', 'Μπορντό']];
  M.COLS = COLS;
  M.avatar = (S, ui) => {
    const taken = S.me.takenColors || [];
    const kind = ui.kind || S.me.kind || 'briki';
    let color = ui.color || S.me.color;
    if (!color || taken.includes(color)) color = (COLS.find((c) => !taken.includes(c[0])) || COLS[0])[0];
    ui.kind = kind; ui.color = color;
    const gsel = ui.gender || S.me.gender;
    const cn = COLS.find((c) => c[0] === color);
    const pill = (v, t) => `<button data-act="gender" data-v="${v}" aria-pressed="${gsel === v}" style="flex: 1; height: 52px; border-radius: 26px; border: 3px solid ${gsel === v ? '#E3A92B' : 'rgba(247,243,234,.3)'}; background: ${gsel === v ? 'rgba(227,169,43,.24)' : 'rgba(247,243,234,.07)'}; color: #F7F3EA; font-family: 'Commissioner', sans-serif; font-weight: 800; font-size: 17px; cursor: pointer">${t}</button>`;
    return root('avatar', `${lights()}
  ${body(`
    ${h1('Διάλεξε φάτσα', 36)}
    <div style="display: flex; align-items: center; gap: 14px; flex: none">
      <div class="kf-bob" style="flex: none">${C.Avatar({ kind, color, size: 80 })}</div>
      <div style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
        <span style="font-weight: 900; font-size: 28px; line-height: 1.1">${E(S.me.name)}</span>
        <span style="font-size: 15px; color: #C9D6EA">${KL[kind]} · ${cn ? cn[1] : ''}. Έτσι θα σε βλέπουν όλοι.</span>
      </div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; flex: none">
      ${Object.keys(KL).map((k) => { const on = k === kind; return `<button data-act="kind" data-v="${k}" aria-label="${KL[k]}" aria-pressed="${on}" style="height: 76px; box-sizing: border-box; padding: 0; border-radius: 20px; border: 4px solid ${on ? '#E3A92B' : 'rgba(247,243,234,.2)'}; background: ${on ? 'rgba(227,169,43,.24)' : 'rgba(247,243,234,.07)'}; box-shadow: ${on ? '0 0 0 3px rgba(227,169,43,.35), 0 0 22px rgba(227,169,43,.35)' : 'none'}; transform: ${on ? 'scale(1.05)' : 'none'}; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform .15s">${C.Avatar({ kind: k, color, size: 58 })}</button>`; }).join('')}
    </div>
    <div style="display: flex; flex-direction: column; gap: 10px; flex: none">
      ${lbl('ΧΡΩΜΑ · ΤΑ ΔΙΑΓΡΑΜΜΕΝΑ ΤΑ ΕΧΟΥΝ ΑΛΛΟΙ')}
      <div style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px">
        ${COLS.map((c) => { const t = taken.includes(c[0]); const on = c[0] === color; return `<button data-act="color" data-v="${c[0]}" ${t ? 'disabled' : ''} aria-label="${c[1]}${t ? ' (πιασμένο)' : ''}" aria-pressed="${on}" style="height: 40px; box-sizing: border-box; padding: 0; border: none; border-radius: 24px; background: ${on ? 'rgba(247,243,234,.16)' : 'transparent'}; display: flex; align-items: center; justify-content: center; cursor: pointer">
          <span style="position: relative; width: 36px; height: 36px; box-sizing: border-box; border-radius: 50%; border: 3px solid #1E130C; background: ${c[0]}; box-shadow: ${on ? '0 0 0 3px #0B1D3A, 0 0 0 6px #F7F3EA' : 'none'}; opacity: ${t ? '.4' : '1'}">${t ? '<span style="position: absolute; left: -6px; right: -6px; top: 13px; height: 4px; border-radius: 2px; background: #F7F3EA; box-shadow: 0 0 0 2px #1E130C; transform: rotate(-45deg)"></span>' : ''}</span></button>`; }).join('')}
      </div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px; flex: none">
      ${lbl('ΓΙΑ ΤΑ ΒΡΑΒΕΙΑ: ΣΕ ΛΕΝΕ…')}
      <div style="display: flex; gap: 10px">${pill('m', '«Ο Πρώτος»')}${pill('f', '«Η Πρώτη»')}</div>
    </div>
    ${ui.error ? `<p role="alert" style="margin: 0; padding: 10px 14px; border-radius: 14px; background: #A8412C; border: 3px solid #1E130C; font-weight: 800; font-size: 16px">${E(ui.error)}</p>` : ''}
    ${spacer}
    ${btn(S, 'Κάθομαι', 'sit', undefined, { disabled: !gsel || ui.busy })}`, '4px 16px 24px')}`);
  };

  const crownLine = (S) => {
    const c = (S.players || []).find((p) => p.id === S.crown);
    return c ? `${KF.isF(c) ? 'Η' : 'Ο'} ${E(c.name)} 👑 πατάει «Ξεκινάμε»` : 'Ο οικοδεσπότης πατάει «Ξεκινάμε»';
  };
  // ---------- P03 Αναμονή ----------
  M.lobby = (S) => {
    const need = S.minPlayers || 3;
    const n = S.count; const seats = []; const cap = S.maxPlayers || 16; const SN = Math.min(cap, S.players.length >= 10 ? 16 : 10); for (let i = 0; i < SN; i++) seats.push(S.players[i] || null);
    const before = S.phase !== 'lobby';
    return root('lobby', `${top(S)}${lights(S.mode)}
  ${body(`
    <div style="display: flex; flex-direction: column; align-items: center; gap: 10px">
    <h1 class="kf-pop" style="margin: 0; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 42px; line-height: 1.05; color: #F7F3EA; -webkit-text-stroke: 2px #1E130C; paint-order: stroke fill; text-shadow: 3px 4px 0 #C8553D">Κάθισες!</h1>
    <div style="position: relative; flex: none; width: 220px; height: 232px; display: flex; justify-content: center">
      <span style="position: absolute; left: 20px; right: 20px; bottom: 0; height: 22px; border-radius: 50%; background: radial-gradient(ellipse, rgba(245,192,74,.35), rgba(245,192,74,0) 70%)"></span>
      <div style="transform: scale(.72); transform-origin: 50% 0; height: 232px"><div class="kf-sway" style="transform-origin: 50% 100%">${C.Chair({ pname: S.me.name, kind: S.me.kind, color: S.me.color, state: 'seated', mode: S.mode })}</div></div>
    </div>
    <div style="display: flex; align-items: baseline; gap: 10px"><span style="font-weight: 800; font-size: 20px">${n >= need ? 'Η παρέα μαζεύτηκε' : 'Περιμένουμε την παρέα…'}</span><span class="kf-num" style="font-size: 32px; color: #F5C04A">${n}/${SN}</span></div>
    <ul aria-label="Ποιοι κάθισαν" style="margin: 0; padding: 0; list-style: none; display: flex; gap: 4px">
      ${seats.map((p) => { const d = SN > 10 ? 20 : 32; return `<li style="width: ${d}px; height: ${d}px; display: flex; align-items: center; justify-content: center">${p ? av(p, d) : `<span style="width: ${d - 4}px; height: ${d - 4}px; box-sizing: border-box; border-radius: 50%; border: 2px dashed rgba(247,243,234,.45)"></span>`}</li>`; }).join('')}
    </ul>
    ${S.me.crown && !before
      ? `<p style="margin: 0; font-size: 17px; color: #F5C04A; font-weight: 800">👑 Εσύ κρατάς το στέμμα: ξεκινάς όποτε είστε έτοιμοι.</p>`
      : `<p style="margin: 0; display: flex; align-items: center; gap: 8px; font-size: 17px; color: #C9D6EA">${icon('tv', 30)}${before ? 'Ο οικοδεσπότης στήνει το τραπέζι' : (n >= need ? crownLine(S) : 'Χρειάζονται τουλάχιστον ' + need)}</p>`}
    </div>
    ${spacer}
    <div style="display: flex; flex-direction: column; gap: 10px">
    ${S.me.crown && !before ? btn(S, n >= need ? 'Ξεκινάμε!' : 'Χρειάζονται τουλάχιστον ' + need, 'h', 'start', { disabled: n < need }) : ''}
    ${ghost('✍️ Γράψε ερώτηση για την παρέα', 'cqopen')}
    <div style="display: flex; gap: 10px">${[ghost(KF._phSnd === false ? '🔕 Ήχοι: όχι' : '🔔 Ήχοι: ναι', 'phsnd'), ghost('Άλλαξε φάτσα', 'unseat')].map((h) => h.replace('width: 100%; height: 56px; flex: none;', 'width: auto; height: 56px; flex: 1 1 0; min-width: 0;')).join('')}</div>
    </div>`, '0 16px 28px')}`);
  };

  // ---------- Ερωτήσεις της παρέας ----------
  const CQ = {
    koutso: ['Ερώτηση για όλους', 'Όλοι απαντούν κρυφά, μετά μαντεύουν ποιος έγραψε τι.', 'π.χ. Η πιο άβολη στιγμή σου σε γάμο;'],
    diki: ['Κατηγορία για τη Δίκη', 'Κατηγορείται ότι… (η παρέα ψηφίζει ποιος το κάνει)', 'π.χ. τρώει από το πιάτο των άλλων.'],
    crowd: ['Θέμα για το «Τι λέει η παρέα»', 'Γράφουν όλοι αυτό που θα γράψουν οι περισσότεροι.', 'π.χ. Ένα φαγητό της Κυριακής']
  };
  M.customQ = (S, ui) => {
    const k = CQ[ui.cqKind] ? ui.cqKind : 'koutso'; const c = CQ[k]; const field = hot(S) ? 'border: 3px solid #FF4FB0; background: #1E0A17; color: #FFF1F6;' : 'border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C;';
    return root('cq', `${top(S)}
  ${body(`
    ${h1('Ερωτήσεις της παρέας', 32)}
    <p style="margin: 0; font-size: 17px; line-height: 1.35; color: ${hot(S) ? '#E9C9DA' : '#C9D6EA'}">Γράψε κάτι δικό σας, εσωτερικό αστείο, ό,τι θες. Μπαίνει στη Βραδιά ανάμεσα στις κανονικές ερωτήσεις, χωρίς να φαίνεται ποιος το έγραψε.</p>
    <div role="radiogroup" style="display: flex; flex-direction: column; gap: 8px">${Object.keys(CQ).map((x) => `<button data-act="cqkind" data-v="${x}" aria-pressed="${x === k}" style="text-align: left; padding: 10px 14px; border-radius: 16px; font-family: inherit; cursor: pointer; ${x === k ? (hot(S) ? 'border: 3px solid #FF4FB0; background: rgba(255,79,176,.2); color: #FFF1F6;' : 'border: 3px solid #F5C04A; background: rgba(245,192,74,.18); color: #F7F3EA;') : 'border: 3px solid rgba(247,243,234,.25); background: transparent; color: #F7F3EA;'}"><span style="display: block; font-weight: 900; font-size: 18px">${E(CQ[x][0])}</span><span style="display: block; font-weight: 600; font-size: 14px; opacity: .8">${E(CQ[x][1])}</span></button>`).join('')}</div>
    <div style="position: relative">${k === 'diki' ? `<span style="display: block; font-weight: 800; font-size: 16px; margin-bottom: 6px">Κατηγορείται ότι…</span>` : ''}<textarea id="cq" data-static maxlength="120" rows="3" placeholder="${E(c[2])}" style="display: block; width: 100%; height: 110px; box-sizing: border-box; resize: none; padding: 12px 16px; border-radius: 18px; ${field} font-family: inherit; font-weight: 700; font-size: 19px; line-height: 1.3"></textarea></div>
    ${ui.cqMsg ? `<p class="kf-pop" style="margin: 0; font-weight: 800; font-size: 17px; color: ${ui.cqOk ? '#9ED3BE' : '#F4B3A3'}">${E(ui.cqMsg)}</p>` : ''}
    ${spacer}
    <div style="display: flex; flex-direction: column; gap: 10px">
      ${btn(S, 'Στείλ’ το', 'cqsend')}
      ${ghost('Πίσω', 'cqclose')}
    </div>
    <p style="margin: 0; text-align: center; font-size: 14px; color: ${hot(S) ? '#E9C9DA' : '#C9D6EA'}">Στο πακέτο: ${S.custom || 0} ερωτήσεις</p>`, '0 16px 24px')}`);
  };

  // ---------- P04 Κοίτα την οθόνη ----------
  M.idle = (S, ui, o) => {
    o = o || {};
    return root('idle:' + (o.key || S.phase + S.seq), `${top(S)}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 0 28px; text-align: center">
    <div style="width: 210px; height: 210px; border-radius: 50%; background: radial-gradient(circle, ${hot(S) ? 'rgba(255,79,176,.28), rgba(255,79,176,0)' : 'rgba(245,192,74,.28), rgba(245,192,74,0)'} 68%); display: flex; align-items: center; justify-content: center"><div class="kf-bob">${icon(o.icon || 'tv', 150)}</div></div>
    ${h1(o.title || 'Κοίτα την οθόνη', 36, hot(S) ? '#FF4FB0' : undefined)}
    <p style="margin: 0; font-size: 18px; line-height: 1.4; color: ${hot(S) ? '#E9C9DA' : '#C9D6EA'}">${E(o.sub || 'Όταν έρθει η σειρά σου, το κινητό θα δονηθεί.')}</p>
  </div>
  ${M.reactions(S, ui)}`, { hot: hot(S) });
  };

  // ---------- P05a / P06 / Κουτσομπολιό: γράψε ----------
  M.answer = (S, ui) => {
    const t = S.round.type; const p = S.p; const isHot = hot(S);
    const dk = t === 'diki';
    const label = dk ? (p.role === 'accused' ? 'ΣΤΟ ΕΔΩΛΙΟ · ΔΙΚΑΙΟΛΟΓΗΣΟΥ' : 'ΕΙΣΑΙ ΜΑΡΤΥΡΑΣ ΚΑΤΗΓΟΡΙΑΣ') : t === 'xafies' ? 'Η ΕΡΩΤΗΣΗ ΣΟΥ' : t === 'paroimies' ? 'ΓΡΑΨΕ ΤΟ ΤΕΛΟΣ' : t === 'final' ? (p.ghostStep ? 'ΕΙΣΑΙ Ο ΚΡΥΦΟΣ ΠΑΝΤΕΛΗΣ' : 'ΤΟ ΓΛΕΝΤΙ · ΟΛΑ ΤΡΙΠΛΑ') : 'ΓΡΑΨΕ ΚΡΥΦΑ';
    const fieldLbl = dk ? (p.role === 'accused' ? 'Η ΔΙΚΑΙΟΛΟΓΙΑ ΣΟΥ' : 'Η ΜΑΡΤΥΡΙΑ ΣΟΥ') : p.ghostStep ? 'Η ΑΠΑΝΤΗΣΗ ΤΟΥ ΠΑΝΤΕΛΗ' : t === 'paroimies' ? 'Η ΣΥΝΕΧΕΙΑ ΣΟΥ' : 'Η ΑΠΑΝΤΗΣΗ ΣΟΥ';
    const promptStyle = t === 'paroimies' ? (isHot ? 'class="kf-neontxt kf-neon" style="font-size: 32px; line-height: 1.1"' : `style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: 32px; line-height: 1.05"`)
      : `style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${p.prompt.length > 40 ? 24 : 28}px; line-height: 1.12"`;
    const card = isHot
      ? `<div class="kf-hcard" style="background: rgba(30,10,23,.92); border-radius: 20px; padding: 14px 18px 18px; display: flex; flex-direction: column; gap: 8px; flex: none">${lbl(label, '#FF9BD2')}<span ${promptStyle}>${E(p.prompt)}</span></div>`
      : `<div class="kf-marble" style="border: 4px solid #1E130C; border-radius: 20px; box-shadow: 0 7px 0 #1E130C; padding: 14px 18px 16px; display: flex; flex-direction: column; gap: 4px; color: #1E130C; flex: none">${lbl(label, t === 'xafies' || t === 'final' ? '#9A6B12' : t === 'koutso' ? '#B8336A' : '#A8412C')}<span ${promptStyle}>${E(p.prompt)}</span></div>`;
    const field = isHot
      ? 'border: 2px solid #FF4FB0; background: #2A0A1C; color: #FFF1F6; box-shadow: 0 0 0 3px rgba(255,79,176,.35), 0 0 24px rgba(255,79,176,.4);'
      : 'border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 0 0 4px #E3A92B;';
    const tip = t === 'xafies'
      ? `<div style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 18px; background: rgba(247,243,234,.07); border: 2px dashed rgba(247,243,234,.3)">${icon('shh', 48)}<p style="margin: 0; font-size: 16px; line-height: 1.35; color: #E4EAF3"><strong style="font-weight: 800; color: #F7F3EA">Κράτα την οθόνη για σένα.</strong> Όλοι έχουν την ίδια ερώτηση… σχεδόν όλοι.</p></div>`
      : `<p style="margin: 0; text-align: center; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 600; font-size: 18px; line-height: 1.35; color: ${isHot ? '#E9C9DA' : '#C9D6EA'}">${dk ? (p.role === 'accused' ? '«Οι μάρτυρες σε θάβουν. Αν η δικαιολογία σου πάρει τις περισσότερες ψήφους, βγαίνεις αθώος.»' : '«Φτιάξε την πιο ξεκαρδιστική (ψεύτικη) μαρτυρία. Κάθε ψήφος +100.»') : p.ghostStep ? '«Γράψε σαν άνθρωπος της παρέας. Όποιος πετάξει πιάτο εδώ, σου το χαρίζει.»' : t === 'final' ? '«Τελευταίο τραπέζι. Ό,τι έχεις, τώρα!»' : t === 'koutso' ? '«Κανείς δεν θα μάθει. Εκτός από όλους.»' : isHot ? '«Ό,τι γράφεις εδώ, μένει εδώ. Μάλλον.»' : '«Δεν υπάρχει σωστό. Υπάρχει αστείο.»'}<br><span style="font-family: 'Commissioner', sans-serif; font-style: normal; font-weight: 800; font-size: 15px">ο Κυρ-Παντελής</span></p>`;
    const ghostBox = p.ghostStep ? `<div class="kf-pop" style="background: #1E0A17; border: 4px solid #FF4FB0; border-radius: 20px; padding: 12px 16px; box-shadow: 0 0 22px rgba(255,79,176,.45); color: #FFF1F6; display: flex; gap: 12px; align-items: center; flex: none">${icon('cup', 52)}<p style="margin: 0; font-size: 16px; line-height: 1.35"><strong style="font-weight: 900; color: #FF9BD2">Ψιτ! Απόψε είσαι ο κρυφός Παντελής.</strong> Γράψε μια δεύτερη απάντηση: θα μπει ανάμεσα στις άλλες σαν «του Παντελή». Κάθε πιάτο που θα της ρίξουν, +300 για σένα. Μην προδοθείς!</p></div>` : '';
    return root('answer:' + S.seq + (p.ghostStep ? ':g' : ''), `${top(S)}
  ${body(`
    ${chipRow(S, t)}
    ${beads(S)}
    ${ghostBox}
    ${card}
    <label style="display: flex; flex-direction: column; gap: 8px; margin-top: 4px; flex: none">
      ${lbl(fieldLbl, isHot ? '#E9C9DA' : '#C9D6EA')}
      <span style="position: relative; display: block">
        <textarea id="answer" data-static maxlength="${p.max}" rows="3" enterkeyhint="send" placeholder="Γράψε εδώ…" style="display: block; width: 100%; height: ${t === 'xafies' ? 84 : 116}px; box-sizing: border-box; resize: none; padding: 12px 16px 30px; border-radius: 18px; ${field} outline: none; font-family: 'Commissioner', sans-serif; font-weight: 700; font-size: 20px; line-height: 1.3"></textarea>
        <span id="count" class="kf-num" style="position: absolute; right: 16px; bottom: 10px; font-size: 17px; color: ${(ui.draft || '').length >= p.max * 0.9 ? '#C8553D' : (isHot ? '#E9C9DA' : '#5B4636')}">${(ui.draft || '').length}/${p.max}</span>
      </span>
    </label>
    ${ui.error ? `<p role="alert" style="margin: 0; font-weight: 800; font-size: 16px; color: #F4B3A3">${E(ui.error)}</p>` : ''}
    ${btn(S, ui.busy ? 'Στέλνω…' : "Στείλ' το", 'send', undefined, { disabled: ui.busy })}
    ${spacer}
    ${tip}`)}`, { hot: isHot });
  };

  // ---------- P05b Στάλθηκε ----------
  M.sent = (S, ui) => {
    const p = S.p; const pm = KF.byId(S); const w = (p.waiting || []).map((id) => pm[id]).filter(Boolean);
    return root('sent:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, S.round.type, '')}
    <div style="display: flex; justify-content: center; padding: 10px 0 4px"><div style="transform: rotate(-6deg)"><span class="kf-stampbox kf-stamp" style="color: ${hot(S) ? '#FF9BD2' : '#9ED3BE'}; font-size: 42px; padding: 6px 26px">ΣΤΑΛΘΗΚΕ</span></div></div>
    <div style="display: flex; flex-direction: column; gap: 8px">
      ${lbl('Η ΑΠΑΝΤΗΣΗ ΣΟΥ')}
      <div style="transform: rotate(-1deg)"><div class="kf-paper" style="border: 3px solid #1E130C; border-radius: 14px; box-shadow: 0 5px 0 #1E130C; padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 4px; color: #1E130C">
        ${S.round.type === 'paroimies' ? `<span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 700; font-size: 17px; color: #5B4636">${E(ui.prompt || '')}</span>` : ''}
        <span style="font-weight: 800; font-size: 21px; line-height: 1.25; overflow-wrap: anywhere">${E(p.mine)}</span>
      </div></div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 6px">
      <span style="font-weight: 800; font-size: 20px">${w.length ? `Περιμένουμε ${w.length === 1 ? 'άλλον 1' : `άλλους ${w.length}`}…` : 'Όλοι έστειλαν!'}</span>
      <ul style="margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">
        ${w.slice(0, 8).map((x) => `<li style="display: flex; flex-direction: column; align-items: center; gap: 6px">${av(x, 52)}<span style="font-weight: 700; font-size: 15px">${E(x.name)}</span></li>`).join('')}
      </ul>
    </div>`, '16px 16px 20px')}
  ${M.reactions(S, ui)}`, { hot: hot(S) });
  };

  // ---------- Πλέγμα παικτών (P07 / P10a / P10b / κατηγορητήριο) ----------
  M.grid = (S, picked, exclude, act) => {
    const list = S.players.filter((p) => !(exclude && p.id === S.me.id));
    return `<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; flex: none">
      ${list.map((p) => { const self = p.id === S.me.id; const on = !self && p.id === picked; return `<button data-act="${act}" data-v="${p.id}" ${self ? 'disabled' : ''} aria-pressed="${on}" aria-label="${E(p.name)}${self ? ' (εσύ)' : ''}" style="position: relative; height: ${list.length > 9 ? 96 : 104}px; box-sizing: border-box; padding: 8px 4px; border-radius: 20px; border: 4px solid ${on ? '#E3A92B' : 'rgba(247,243,234,.22)'}; background: ${on ? 'rgba(227,169,43,.24)' : 'rgba(247,243,234,.07)'}; box-shadow: ${on ? '0 0 0 3px rgba(227,169,43,.35), 0 0 22px rgba(227,169,43,.35)' : 'none'}; transform: ${on ? 'scale(1.04)' : 'none'}; opacity: ${self ? '.42' : '1'}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #F7F3EA; font-family: 'Commissioner', sans-serif; cursor: pointer; transition: transform .15s">
        ${av(p, list.length > 9 ? 52 : 58, self)}<span style="font-weight: 800; font-size: 16px; line-height: 1.1; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span>
        ${self ? '<span class="kf-lbl" style="position: absolute; top: 6px; right: 8px; font-size: 15px; letter-spacing: 1px">εσύ</span>' : ''}
        ${!p.connected ? '<span class="kf-lbl" style="position: absolute; top: 6px; left: 8px; font-size: 13px; letter-spacing: 1px; color: #F4B3A3">εκτός</span>' : ''}</button>`; }).join('')}
    </div>`;
  };
  const lockedNote = (S, name) => `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; flex: none"><div style="transform: rotate(-4deg)"><span class="kf-stampbox kf-stamp" style="color: #9ED3BE; font-size: 26px; padding: 4px 16px">ΨΗΦΙΣΕΣ</span></div><span style="font-weight: 800; font-size: 18px">${E(name)}</span></div>`;

  M.vote = (S, ui) => {
    const isCharge = S.phase === 'dk_charge';
    const mine = S.p.mine; const pm = KF.byId(S);
    const pick = ui.pick || mine;
    const title = isCharge ? 'Ποιος το κάνει αυτό;' : 'Ποιος είναι ο Χαφιές;';
    return root('vote:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, isCharge ? 'diki' : 'xafies')}
    <div style="display: flex; flex-direction: column; gap: 4px; margin-top: 2px">
      ${h1(title, 28)}
      <p style="margin: 0; font-size: 15px; line-height: 1.3; color: #C9D6EA">${isCharge ? '«Κατηγορείται ότι ' + E(S.p.charge) + '» Κρυφή ψήφος.' : 'Αλλάζεις γνώμη όσο θες, μέχρι να πατήσεις «Ψηφίζω».'}</p>
    </div>
    ${M.grid(S, pick, isCharge, 'pick')}
    ${spacer}
    ${mine && (!ui.pick || ui.pick === mine) ? lockedNote(S, pm[mine] ? pm[mine].name : '') : btn(S, 'Ψηφίζω', 'castvote', undefined, { disabled: !pick || ui.busy })}`, '16px 16px 24px', 'gap: 12px')}`);
  };

  // ---------- P08 Μονομαχία ----------
  M.duel = (S, ui) => {
    const d = S.p; const mine = d.mine;
    const side = (k, color, text) => `<button data-act="duel" data-v="${k}" ${d.isAuthor ? 'disabled' : ''} aria-pressed="${mine === k}" style="flex: 1; min-height: 140px; box-sizing: border-box; padding: 18px 20px; border-radius: 26px; border: 5px solid #1E130C; background: ${color}; color: #F7F3EA; box-shadow: ${mine === k ? '0 2px 0 #1E130C, 0 0 0 5px #F5C04A' : '0 8px 0 #1E130C'}; transform: ${mine === k ? 'translateY(6px)' : 'none'}; opacity: ${mine && mine !== k ? '.5' : '1'}; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 12px; text-align: left; cursor: pointer; font-family: 'Commissioner', sans-serif">
        <span class="kf-num" style="width: 52px; height: 52px; box-sizing: border-box; border-radius: 50%; border: 4px solid #1E130C; background: #F7F3EA; color: ${color}; font-size: 32px; display: flex; align-items: center; justify-content: center">${k.toUpperCase()}</span>
        <span style="font-weight: 800; font-size: ${text.length > 45 ? 19 : 23}px; line-height: 1.22; overflow-wrap: anywhere">${E(text)}</span></button>`;
    return root('duel:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, 'paroimies', `<span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: #C9D6EA">ΜΟΝΟΜΑΧΙΑ ${d.idx} / ${d.count}</span>`)}
    <div style="display: flex; flex-direction: column; gap: 2px">
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: 26px; line-height: 1.1; color: #F5C04A">${E(d.start)}</span>
      <h1 style="margin: 0; font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 22px; line-height: 1.15">${d.isAuthor ? 'Το δικό σου παλεύει!' : mine ? 'Ψήφισες! Δες την οθόνη.' : 'Ποιο τέλος είναι καλύτερο;'}</h1>
    </div>
    <div style="flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; gap: 16px; margin-top: 4px">
      ${side('a', '#1B4F9C', d.a)}${side('b', '#A8412C', d.b)}
      <span aria-hidden="true" style="position: absolute; right: 22px; top: 50%; margin-top: -26px; width: 52px; height: 52px; box-sizing: border-box; border-radius: 50%; border: 4px solid #1E130C; background: #F5C04A; color: #1E130C; box-shadow: 0 4px 0 #1E130C; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 24px">Ή</span>
    </div>
    <div style="display: flex; align-items: center; gap: 10px">${clock(S)}</div>
    <p style="margin: 0; font-size: 15px; color: #C9D6EA">${d.isAuthor ? 'Εσύ δεν ψηφίζεις σε αυτή. Κάνε τον αδιάφορο.' : 'Οι δύο που τα έγραψαν δεν ψηφίζουν. Ονόματα μετά.'}</p>`, '16px 16px 24px', 'gap: 12px')}`);
  };

  // ---------- Η Δίκη: ψήφος στην καλύτερη ατάκα (μαρτυρίες εναντίον δικαιολογίας) ----------
  M.lines = (S, ui) => {
    const d = S.p; const mine = d.mine;
    const card = (l) => { const ex = l.kind === 'excuse'; const c = ex ? '#1B4F9C' : '#A8412C'; const on = mine === l.key; return `<button data-act="linevote" data-v="${l.key}" ${l.own || mine ? 'disabled' : ''} aria-pressed="${on}" style="width: 100%; box-sizing: border-box; padding: 12px 16px 14px; border-radius: 22px; border: 4px solid #1E130C; background: ${c}; color: #F7F3EA; text-align: left; display: flex; flex-direction: column; gap: 6px; font-family: inherit; opacity: ${l.own || (mine && !on) ? 0.55 : 1}; box-shadow: ${on ? '0 2px 0 #1E130C, 0 0 0 5px #F5C04A' : '0 6px 0 #1E130C'}; transform: ${on ? 'translateY(4px)' : 'none'}">
        <span class="kf-lbl" style="font-size: 13px; letter-spacing: 2px; color: ${ex ? '#A9C8F0' : '#F4B3A3'}">${ex ? 'ΔΙΚΑΙΟΛΟΓΙΑ' : 'ΜΑΡΤΥΡΙΑ'}${l.own ? ' · Η ΔΙΚΗ ΣΟΥ' : ''}</span>
        <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 700; font-size: ${l.text.length > 60 ? 18 : 21}px; line-height: 1.22; overflow-wrap: anywhere">«${E(l.text)}»</span></button>`; };
    return root('lines:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, 'diki')}
    <h1 style="margin: 0; font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 24px; line-height: 1.15">${mine ? 'Ψήφισες! Δες την οθόνη.' : 'Ποια ατάκα κερδίζει;'}</h1>
    <p style="margin: 0; font-size: 15px; color: #C9D6EA">Αν κερδίσει η δικαιολογία: αθώος. Αν κερδίσει μαρτυρία: ένοχος.</p>
    <div style="display: flex; flex-direction: column; gap: 12px">${(d.lines || []).map(card).join('')}</div>
    <div style="display: flex; align-items: center; gap: 10px">${clock(S)}</div>`, '16px 16px 24px', 'gap: 12px')}`);
  };

  // ---------- Το Γλέντι: σπάσε 3 πιάτα ----------
  M.throw = (S, ui) => {
    const d = S.p; const left = d.left; const used = 3 - left;
    const slots = [0, 1, 2].map((i) => `<span style="display: flex; opacity: ${i < left ? 1 : 0.25}; filter: ${i < left ? 'none' : 'grayscale(1)'}">${icon(i < left ? 'plate' : 'shards', 38)}</span>`).join('');
    return root('throw:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, 'final')}
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px">
      ${h1(left ? 'Σπάσε ' + left + (left === 1 ? ' πιάτο!' : ' πιάτα!') : 'Έσπασαν όλα!', 28, '#C8553D')}
      <span aria-label="Σου μένουν ${left} πιάτα" style="display: flex; gap: 2px">${slots}</span>
    </div>
    <p style="margin: 0; font-size: 14px; line-height: 1.3; color: ${hot(S) ? '#E9C9DA' : '#C9D6EA'}">Πάτα όσες σε έκαναν να γελάσεις (και 2–3 στην ίδια). <strong style="color: #FF9BD2">Μία είναι του Παντελή.</strong></p>
    <span style="font-weight: 800; font-size: 17px; line-height: 1.25; color: #F5C04A">${E(d.prompt)}</span>
    <div style="display: flex; flex-direction: column; gap: ${d.entries.length > 5 ? 7 : 10}px">
      ${d.entries.map((e, i) => `<button data-act="plate" data-v="${e.key}" ${e.mine || !left ? 'disabled' : ''} style="position: relative; min-height: ${d.entries.length > 5 ? 48 : 60}px; box-sizing: border-box; padding: ${d.entries.length > 5 ? '6px 12px 6px 48px' : '10px 14px 10px 50px'}; border-radius: 16px; border: 3px solid ${e.n ? '#F5C04A' : '#1E130C'}; background: ${e.mine ? 'rgba(247,243,234,.12)' : '#F7F3EA'}; color: ${e.mine ? '#C9D6EA' : '#1E130C'}; box-shadow: ${e.n ? '0 0 0 3px rgba(245,192,74,.4), 0 4px 0 #1E130C' : '0 4px 0 #1E130C'}; text-align: left; cursor: pointer; font-family: 'Commissioner', sans-serif; opacity: ${!left && !e.n && !e.mine ? '.55' : '1'}">
          <span class="kf-num" style="position: absolute; left: 10px; top: 50%; margin-top: -15px; width: 30px; height: 30px; border-radius: 50%; border: 3px solid #1E130C; background: #F5C04A; color: #1E130C; display: flex; align-items: center; justify-content: center; font-size: 18px">${i + 1}</span>
          <span style="display: block; font-weight: 700; font-size: ${d.entries.length > 5 ? 15 : 17}px; line-height: 1.2; overflow-wrap: anywhere; ${e.n ? 'padding-right: ' + (e.n * 30) + 'px' : ''}">${E(e.text)}</span>
          ${e.mine ? '<span class="kf-lbl" style="display: block; margin-top: 4px; font-size: 13px; letter-spacing: 1px; color: #F5C04A">Η ΔΙΚΗ ΣΟΥ</span>' : ''}
          ${e.n ? `<span class="kf-stamp" style="position: absolute; right: 8px; top: 50%; margin-top: -16px; display: flex">${Array.from({ length: e.n }, () => icon('shards', 32)).join('')}</span>` : ''}
        </button>`).join('')}
    </div>
    ${spacer}
    ${used ? (left ? ghost('Μάζεψε τα πιάτα', 'platereset') : `<div style="display: flex; flex-direction: column; gap: 10px; align-items: center"><div style="transform: rotate(-4deg)"><span class="kf-stampbox kf-stamp" style="color: #9ED3BE; font-size: 26px; padding: 4px 16px">ΕΤΟΙΜΟΣ</span></div>${ghost('Άλλαξα γνώμη', 'platereset')}</div>`) : ''}`, '16px 16px 24px', 'gap: 12px')}`);
  };

  // ---------- P09a Κατηγορούμενος ----------
  M.accused = (S) => `<div data-key="accused:${S.seq}" style="width: 390px; min-height: var(--ph, 844px); box-sizing: border-box; position: relative; overflow: hidden; display: flex; flex-direction: column; font-family: 'Commissioner', system-ui, sans-serif; color: #FFF1E6; background: radial-gradient(ellipse 120% 70% at 50% 36%, #C64A31 0%, #8E2414 36%, #45100A 70%, #1E0603 100%)">
  <div class="kf-spot" aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(circle at 50% 44%, rgba(255,226,170,.32), rgba(255,226,170,0) 42%); pointer-events: none"></div>
  <div style="flex: none; position: relative">${C.PhoneTop({ pname: S.me.name, kind: S.me.kind, color: S.me.color, score: KF.fmt(S.me.score), mode: 'normal' })}</div>
  <div style="flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 16px 16px 28px; text-align: center">
    <span style="align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 44px; box-sizing: border-box; padding: 0 16px 0 4px; border-radius: 22px; border: 3px solid #1E130C; background: #F7F3EA; color: #A8412C; box-shadow: 0 4px 0 #1E130C; font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 18px">${icon('diki', 36)}Η Δίκη</span>
    <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; margin-top: 2px">
      <span style="font-weight: 800; font-size: 24px; line-height: 1.1">${KF.isF(S.me) ? 'Είσαι κατηγορούμενη!' : 'Είσαι κατηγορούμενος!'}</span>
      <h1 class="kf-sign" style="margin: 0; font-size: 56px; -webkit-text-stroke: 3px #1E130C; text-shadow: 3px 4px 0 #1E130C">Απολογήσου!</h1>
    </div>
    <div style="margin-top: 6px">${C.Timer({ sec: KF.secLeft(S), total: S.total || 30, size: 210, mode: 'normal' })}</div>
    <div class="kf-paper" style="width: 100%; box-sizing: border-box; border: 3px solid #1E130C; border-radius: 14px; box-shadow: 0 5px 0 #1E130C; padding: 12px 16px; display: flex; flex-direction: column; gap: 4px; color: #1E130C; text-align: left">
      <span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: #A8412C">Η ΚΑΤΗΓΟΡΙΑ</span>
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 700; font-size: 19px; line-height: 1.25">«…${E(S.p.charge)}»</span>
    </div>
    <div style="flex: 1"></div>
    <p style="margin: 0; font-weight: 800; font-size: 21px; line-height: 1.25">Μίλα δυνατά,<br>όλοι σε κοιτάνε.</p>
  </div></div>`;

  // ---------- P09b Ένορκοι ----------
  M.jury = (S, ui) => {
    const pm = KF.byId(S); const a = pm[S.p.accused] || { name: '?' };
    const locked = S.phase === 'dk_defense'; const mine = S.p.mine; const f = KF.isF(a);
    const stampBtn = (v, text, color) => `<button data-act="verdict" data-v="${v}" ${locked ? 'disabled' : ''} aria-pressed="${mine === v}" style="height: 150px; box-sizing: border-box; padding: 0; border-radius: 22px; border: 5px solid #1E130C; background: ${color}; color: #F7F3EA; box-shadow: ${mine === v ? '0 2px 0 #1E130C, 0 0 0 5px #F5C04A' : '0 8px 0 #1E130C'}; transform: ${mine === v ? 'translateY(6px) scale(.97)' : 'none'}; outline: 3px dashed rgba(247,243,234,.7); outline-offset: -14px; opacity: ${locked ? '.4' : mine && mine !== v ? '.5' : '1'}; display: flex; align-items: center; justify-content: center; cursor: ${locked ? 'not-allowed' : 'pointer'}; font-family: 'Commissioner', sans-serif"><span style="font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 28px; letter-spacing: 3px">${text}</span></button>`;
    return root('jury:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, 'diki')}
    <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; margin-top: 6px">
      ${lbl(f ? 'Η ΚΑΤΗΓΟΡΟΥΜΕΝΗ' : 'Ο ΚΑΤΗΓΟΡΟΥΜΕΝΟΣ')}
      <div style="padding: 10px; border-radius: 50%; background: radial-gradient(circle, rgba(255,226,170,.3), rgba(255,226,170,0) 70%)">${av(a, 112)}</div>
      <span style="font-weight: 900; font-size: 32px; line-height: 1">${E(a.name)}</span>
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 600; font-size: 17px; line-height: 1.3; color: #C9D6EA">«${E(S.p.charge)}»</span>
    </div>
    ${spacer}
    <h2 style="margin: 0; font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 24px">${locked ? 'Άκου την απολογία…' : mine ? 'Ψήφισες. Αλλάζεις όσο τρέχει ο χρόνος.' : 'Η ετυμηγορία σου;'}</h2>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px">${stampBtn('g', f ? 'ΕΝΟΧΗ' : 'ΕΝΟΧΟΣ', '#A8412C')}${stampBtn('i', f ? 'ΑΘΩΑ' : 'ΑΘΩΟΣ', '#1B4F9C')}</div>
    <p style="margin: 0; display: flex; align-items: center; gap: 8px; font-size: 15px; color: #C9D6EA">${icon('shh', 28)}${locked ? 'Οι σφραγίδες ξεκλειδώνουν μόλις τελειώσει η απολογία.' : 'Κρυφή ψήφος. Κανείς δεν βλέπει τι πάτησες.'}</p>`)}`);
  };

  // ---------- P10a / P10b Κουτσομπολιό ----------
  M.gossip = (S, ui) => {
    const d = S.p; const pm = KF.byId(S);
    const pick = d.isAuthor ? ui.decoy : (ui.pick || d.mine);
    const voted = !d.isAuthor && d.mine && (!ui.pick || ui.pick === d.mine);
    return root('gossip:' + S.seq, `${top(S)}
  ${body(`
    ${chipRow(S, 'koutso', `<span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: #C9D6EA">${d.idx} ΑΠΟ ${d.count}</span>`)}
    <span style="font-size: 16px; color: #C9D6EA">${E(d.prompt)}</span>
    <div style="position: relative; padding-top: 14px; flex: none">
      <span aria-hidden="true" class="kf-wood" style="position: absolute; left: 50%; top: 0; margin-left: -8px; width: 16px; height: 34px; box-sizing: border-box; border: 2px solid #1E130C; border-radius: 4px; z-index: 1"></span>
      <div style="transform: rotate(-1.5deg)"><div class="kf-paper" style="border: 3px solid #1E130C; border-radius: 12px; box-shadow: 0 6px 0 #1E130C; padding: 22px 18px 18px; text-align: center; color: #1E130C"><span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${d.text.length > 30 ? 21 : 26}px; line-height: 1.15; overflow-wrap: anywhere">«${E(d.text)}»</span></div></div>
    </div>
    ${h1('Ποιος το έγραψε;', 26, '#B8336A')}
    ${M.grid(S, pick, true, d.isAuthor ? 'decoy' : 'pick')}
    ${spacer}
    ${d.isAuthor ? `<div style="display: flex; align-items: center; gap: 10px; padding: 6px 12px 6px 6px; border-radius: 16px; background: rgba(184,51,106,.16); border: 2px solid rgba(240,138,168,.45)">${icon('shh', 34)}<p style="margin: 0; font-size: 15px; line-height: 1.3"><strong style="font-weight: 800">Αυτό το έγραψες εσύ.</strong> Κάνε τον ανήξερο και πάτα κάποιον.</p></div>` : ''}
    ${voted ? lockedNote(S, pm[d.mine] ? pm[d.mine].name : '') : btn(S, 'Αυτός/Αυτή!', d.isAuthor ? 'decoysend' : 'castvote', undefined, { disabled: !pick || ui.busy })}`, '16px 16px 24px', 'gap: 12px')}`);
  };

  // ---------- P11 Αποτέλεσμα (σωστό / λάθος / ουδέτερο) ----------
  M.result = (S, o) => {
    const good = o.good;
    return root('result:' + S.seq, `
  ${good ? [24, 98, 186, 268, 340].map((x, i) => `<div aria-hidden="true" class="kf-fall" style="position: absolute; left: ${x}px; top: -60px; animation-delay: ${(-i * 1.3).toFixed(1)}s; animation-duration: ${6 + (i % 3)}s; opacity: .85">${icon('carnation', 34 + (i % 2) * 10)}</div>`).join('') : ''}
  <div style="flex: none; position: relative">${C.PhoneTop({ pname: S.me.name, kind: S.me.kind, color: S.me.color, score: KF.fmt(S.me.score), mode: S.mode })}</div>
  <div style="flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 24px 20px 28px; text-align: center">
    <div class="${good ? 'kf-drop' : 'kf-shake'}">${icon(o.icon || (good ? 'plate' : 'shards'), 120)}</div>
    <h1 class="kf-sign" style="margin: 4px 0 0; font-size: ${o.title.length > 12 ? 44 : 56}px; -webkit-text-stroke: 3px #1E130C; text-shadow: 3px 4px 0 ${good ? '#2E7A5A' : '#A8412C'}, 6px 8px 0 #1E130C">${E(o.title)}</h1>
    ${o.sub ? `<span style="font-weight: 800; font-size: 22px; line-height: 1.25">${E(o.sub)}</span>` : ''}
    ${o.delta === null ? '' : `<span class="kf-num ${good ? 'kf-pop' : ''}" style="font-size: 96px; color: ${o.delta ? '#F5C04A' : '#C9D6EA'}; text-shadow: 0 6px 0 #1E130C; animation-delay: .3s">${(o.delta || 0) < 0 ? '−' : '+'}${KF.fmt(Math.abs(o.delta || 0))}</span>`}
    ${o.note ? `<p style="margin: 0; font-size: 17px; line-height: 1.4; color: #E4EAF3">${E(o.note)}</p>` : ''}
    ${o.who ? `<div style="width: 100%; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 18px; background: rgba(247,243,234,.08); border: 2px solid rgba(247,243,234,.2); text-align: left">${av(o.who, 48)}<span style="font-size: 17px; line-height: 1.3">${o.whoText}</span></div>` : ''}
    <div style="flex: 1"></div>
    ${tvHint()}
  </div>`, { hot: hot(S) });
  };

  // ---------- Βαθμολογία (στο κινητό) ----------
  M.standing = (S, ui) => {
    const p = S.p; const mv = p.prev ? p.prev - p.rank : 0;
    const ord = (n) => n + (KF.isF(S.me) ? 'η' : 'ος');
    return root('standing:' + S.seq, `${top(S)}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 0 24px; text-align: center">
    ${lbl('ΕΙΣΑΙ')}
    <span class="kf-sign kf-stamp" style="display: block; line-height: 1; font-size: 120px; -webkit-text-stroke: 4px #1E130C; text-shadow: 4px 6px 0 #C8553D, 8px 11px 0 #1E130C">${ord(p.rank)}</span>
    <span style="display: flex; align-items: baseline; gap: 8px"><span class="kf-num" style="font-size: 44px; color: #F5C04A">${KF.fmt(S.me.score)}</span>${lbl('ΠΟΝΤΟΙ')}</span>
    ${p.delta ? `<span class="kf-num kf-pop" style="font-size: 26px; padding: 2px 12px; border-radius: 12px; background: #57C29A; border: 3px solid #1E130C; color: #1E130C">+${KF.fmt(p.delta)} σε αυτόν τον γύρο</span>` : ''}
    ${mv ? `<span style="font-weight: 800; font-size: 19px; color: ${mv > 0 ? '#9ED3BE' : '#F4B3A3'}">${mv > 0 ? `Ανέβηκες ${mv} ${mv === 1 ? 'θέση' : 'θέσεις'} ▲` : `Έπεσες ${-mv} ${mv === -1 ? 'θέση' : 'θέσεις'} ▼`}</span>` : ''}
  </div>
  ${M.reactions(S, ui)}`, { hot: hot(S) });
  };

  // ---------- P12 Τελικό ----------
  M.final = (S) => {
    const p = S.p; const isHot = hot(S); const first = p.rank === 1;
    const ord = (n) => n + (KF.isF(S.me) ? 'η' : 'ος');
    const aw = p.award && KF.AW[p.award.key];
    const pm = KF.byId(S); const leader = pm[p.leader]; const second = pm[p.second];
    let sub = '';
    if (first && second) sub = `${KF.fmt(S.me.score - second.score)} μπροστά από ${KF.ton(second)}.`;
    else if (!first && leader) sub = `${KF.fmt(leader.score - S.me.score)} πίσω από ${KF.ton(leader)}.`;
    const awTitle = first ? (KF.isF(S.me) ? 'Η Πρώτη του Καφενείου' : 'Ο Πρώτος του Καφενείου') : aw ? (KF.isF(S.me) ? aw.f : aw.m) : null;
    const awWhy = first ? 'Την επόμενη φορά κερνάς εσύ.' : aw ? aw.why(p.award, S.me) : '';
    const awIcon = first ? 'crown' : aw ? aw.i : null;
    return root('final', `
  ${p.rank <= 3 ? [16, 84, 160, 232, 300, 352].map((x, i) => `<div aria-hidden="true" class="kf-fall" style="position: absolute; left: ${x}px; top: -60px; animation-delay: ${(-i * 1.1).toFixed(1)}s; animation-duration: ${6 + (i % 3)}s; opacity: .85">${icon('carnation', 32 + (i % 3) * 8)}</div>`).join('') : ''}
  <div style="flex: none; position: relative">${C.PhoneTop({ pname: S.me.name, kind: S.me.kind, color: S.me.color, score: KF.fmt(S.me.score), mode: S.mode })}</div>
  <div style="flex: none; position: relative">${C.Lights({ mode: S.mode })}</div>
  <div style="flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 4px 16px 28px; text-align: center">
    ${lbl('ΤΕΛΙΚΗ ΘΕΣΗ', isHot ? '#E9C9DA' : '#C9D6EA')}
    <div style="position: relative; display: flex; align-items: center; gap: 16px">
      ${isHot && first ? [[-40, 10, -24], [250, 0, 30], [-20, 110, 18]].map((s) => `<div aria-hidden="true" style="position: absolute; left: ${s[0]}px; top: ${s[1]}px; transform: rotate(${s[2]}deg)"><div class="kf-pop">${icon('shards', 54)}</div></div>`).join('') : ''}
      <div style="position: relative; display: flex; flex-direction: column; align-items: center">${first ? `<div class="kf-drop" style="margin-bottom: -16px; position: relative; z-index: 1; animation-delay: .6s">${icon('crown', 56)}</div>` : ''}${av(S.me, 96)}</div>
      ${isHot ? `<span class="kf-neontxt kf-stamp" style="position: relative; display: block; line-height: 1; font-size: 120px">${ord(p.rank)}</span>` : `<span class="kf-sign kf-stamp" style="display: block; line-height: 1; font-size: 120px; -webkit-text-stroke: 4px #1E130C; text-shadow: 4px 6px 0 #C8553D, 8px 11px 0 #1E130C">${ord(p.rank)}</span>`}
    </div>
    <span style="display: flex; align-items: baseline; gap: 8px"><span class="kf-num" style="font-size: 46px; color: ${isHot ? '#FFC94D' : '#F5C04A'}">${KF.fmt(S.me.score)}</span>${lbl('ΠΟΝΤΟΙ', isHot ? '#E9C9DA' : '#C9D6EA')}</span>
    ${sub ? `<span style="font-size: 16px; color: ${isHot ? '#E9C9DA' : '#C9D6EA'}">${E(sub)}</span>` : ''}
    ${awTitle ? `<div class="${isHot ? 'kf-hcard' : ''} kf-pop" style="width: 100%; box-sizing: border-box; margin-top: 14px; padding: 14px 16px; border-radius: 22px; ${isHot ? 'background: rgba(30,10,23,.92);' : 'border: 4px solid #1E130C; background: #F7F3EA; color: #1E130C; box-shadow: 0 7px 0 #1E130C;'} display: flex; align-items: center; gap: 14px; text-align: left; animation-delay: .5s">
      <span style="flex: none; width: 84px; height: 84px; box-sizing: border-box; border-radius: 50%; border: ${isHot ? '3px solid #FFC2E4' : '4px solid #1E130C'}; background: ${first ? '#F5C04A' : (KF.ROUNDS[aw.i] || {}).color || '#E3A92B'}; display: flex; align-items: center; justify-content: center">${icon(awIcon, 62)}</span>
      <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span class="kf-lbl" style="font-size: 15px; letter-spacing: 2px; color: ${isHot ? '#FF9BD2' : '#A8412C'}">ΤΟ ΒΡΑΒΕΙΟ ΣΟΥ</span><span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 24px; line-height: 1.05">${E(awTitle)}</span><span style="font-weight: 600; font-size: 17px; color: ${isHot ? '#E9C9DA' : '#5B4636'}">${E(awWhy)}</span></span>
    </div>` : ''}
    ${S.leagueMe ? `<div class="kf-pop" style="display: flex; align-items: center; gap: 10px; margin-top: 10px; padding: 8px 16px; border-radius: 18px; background: rgba(247,243,234,.12); font-weight: 900; font-size: 17px; animation-delay: .9s">🏆 Πρωτάθλημα: ${S.leagueMe.rank}η θέση · ${S.leagueMe.pts} βαθμοί <span style="color: #9EE0B0">+${S.leagueMe.delta}</span></div>` : ''}
    <div style="flex: 1"></div>
    <p style="margin: 0; display: flex; align-items: center; gap: 8px; font-size: 17px; color: ${isHot ? '#E9C9DA' : '#C9D6EA'}">${icon('tv', 30)}Περιμένουμε τον οικοδεσπότη…</p>
  </div>`, { hot: isHot });
  };

  // ---------- Διάλειμμα ----------
  M.paused = (S) => root('paused', `${top(S)}
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 0 28px; text-align: center">
    <div class="kf-sway">${icon('cup', 150)}</div>
    ${h1('Διάλειμμα', 44)}
    <p style="margin: 0; font-size: 18px; line-height: 1.4; color: #C9D6EA">Ένα λεπτό, βράζει ο καφές! Τα χρονόμετρα σταμάτησαν.</p>
    ${S.me.crown ? `<div style="width: 100%; margin-top: 10px">${btn(S, '▶ Συνέχεια', 'h', 'pause')}</div>` : ''}
  </div>`, { hot: hot(S) });

  // ---------- P13 Επανασύνδεση ----------
  M.reconnect = (me, code) => root('reconnect', `${lights('normal', true)}
  <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 40px 20px 28px; text-align: center">
    <div role="img" aria-label="Σύνδεση σε εξέλιξη" style="position: relative; width: 180px; height: 180px; flex: none">
      <svg width="180" height="180" viewBox="0 0 180 180" aria-hidden="true" style="position: absolute; left: 0; top: 0"><circle cx="90" cy="90" r="72" fill="none" stroke="rgba(247,243,234,.22)" stroke-width="2"></circle>
        <g><animateTransform attributeName="transform" type="rotate" from="360 90 90" to="0 90 90" dur="2.4s" repeatCount="indefinite"></animateTransform>
        ${[[90, 18, 1], [126, 27.6, 0.93], [152.4, 54, 0.86], [162, 90, 0.8], [152.4, 126, 0.73], [126, 152.4, 0.66], [90, 162, 0.59], [54, 152.4, 0.52], [27.6, 126, 0.46], [18, 90, 0.39], [27.6, 54, 0.32], [54, 27.6, 0.25]].map((b) => `<circle cx="${b[0]}" cy="${b[1]}" r="10" fill="#F2B23A" stroke="#1E130C" stroke-width="2.5" opacity="${b[2]}"></circle>`).join('')}
        <circle cx="90" cy="2" r="6" fill="#C8553D" stroke="#1E130C" stroke-width="2"></circle></g></svg>
      ${me && me.kind ? `<div style="position: absolute; left: 48px; top: 48px">${C.Avatar({ kind: me.kind, color: me.color, size: 84 })}</div>` : ''}
    </div>
    <h1 style="margin: 10px 0 0; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 40px; line-height: 1.05; color: #F7F3EA; -webkit-text-stroke: 2px #1E130C; paint-order: stroke fill; text-shadow: 3px 4px 0 #C8553D">Ξαναμπαίνεις…</h1>
    <p style="margin: 0; font-size: 19px; line-height: 1.4; color: #E4EAF3">Σου κρατήσαμε τη θέση<br>και τους πόντους.</p>
    ${me ? `<div style="width: 100%; box-sizing: border-box; margin-top: 8px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-radius: 18px; background: rgba(247,243,234,.08); border: 2px solid rgba(247,243,234,.2); overflow: hidden">
      <div style="padding: 14px 12px; display: flex; flex-direction: column; gap: 4px; border-right: 2px solid rgba(247,243,234,.2)">${lbl('ΕΣΥ')}<span style="font-weight: 900; font-size: 24px; line-height: 1">${E(me.name)}</span><span class="kf-num" style="font-size: 20px; color: #F5C04A">${KF.fmt(me.score)} πόντοι</span></div>
      <div style="padding: 14px 12px; display: flex; flex-direction: column; gap: 4px">${lbl('ΔΩΜΑΤΙΟ')}<span class="kf-num" style="font-size: 44px; letter-spacing: 6px; color: #F7F3EA">${E(code || '')}</span></div></div>` : ''}
    <div style="flex: 1"></div>
    <p style="margin: 0; font-size: 15px; line-height: 1.4; color: #C9D6EA">Αν κολλήσει, βεβαιώσου ότι είσαι στο ίδιο Wi-Fi με την τηλεόραση. Ό,τι είχες σε περιμένει για 10 λεπτά.</p>
    ${ghost('Δοκίμασε ξανά', 'retry')}
  </div>`);
})(window);
