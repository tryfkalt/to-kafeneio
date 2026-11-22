// Οθόνες τηλεόρασης (1920×1080), από τα σχέδια H01–H12 του καμβά, με ζωντανά δεδομένα.
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C, E = KF.E;
  const H = (KF.H = {});

  // ---------- κομμάτια ----------
  const av = (p, size, dim) => (p ? C.Avatar({ kind: p.kind, color: p.color, size, dim: !!dim }) : '');
  const icon = (kind, size, rot) => C.Icon({ kind, size, rot: rot || 0 });
  const hot = (S) => S.mode === 'hot';
  const bg = (S, burst) => `<div style="position: absolute; inset: 0">${C.Backdrop({ mode: S.mode, burst: burst !== false })}</div>`;
  const timer = (S, size) => C.Timer({ sec: KF.secLeft(S), total: S.total || 1, size, mode: S.mode });
  const sign = (S, text, size, extra) => hot(S)
    ? `<span class="kf-neontxt" style="font-size: ${Math.round(size * 1.04)}px; ${extra || ''}">${E(text)}</span>`
    : `<span class="kf-sign" style="font-size: ${size}px; ${extra || ''}">${E(text)}</span>`;
  const lbl = (text, size, color, extra) => `<span class="kf-lbl" style="font-size: ${size}px; color: ${color || '#F7F3EA'}; text-shadow: 0 3px 0 #1E130C; ${extra || ''}">${E(text)}</span>`;
  const bubble = (S, text, x, y, w, delay) => `<div class="kf-pop" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; box-sizing: border-box; background: ${hot(S) ? '#1E0A17' : '#FFFFFF'}; border: 6px solid ${hot(S) ? '#FF4FB0' : '#1E130C'}; border-radius: 28px; padding: 16px 24px; box-shadow: ${hot(S) ? '0 0 30px rgba(255,79,176,.45)' : '0 8px 0 #1E130C'}; animation-delay: ${delay || 0}s">
      <p style="margin: 0; font-weight: 800; font-size: 34px; line-height: 1.15; color: ${hot(S) ? '#FFF1F6' : '#1E130C'}">${E(text)}</p></div>`;
  const panteli = (S, x, y, size) => `<div class="kf-jit" style="position: absolute; left: ${x}px; top: ${y}px">${C.Panteli({ mode: S.mode, size })}</div>`;
  const chip = (S, text, color, on) => `<span class="kf-lbl" style="font-size: 32px; height: 62px; padding: 0 22px; display: inline-flex; align-items: center; border-radius: 31px; border: 5px solid #1E130C; background: ${color}; color: ${on}; box-shadow: 0 6px 0 #1E130C">${E(text)}</span>`;
  const roundChip = (S) => { const r = KF.ROUNDS[S.round.type]; return chip(S, S.round.type === 'final' ? 'ΤΕΛΙΚΟΣ ΓΥΡΟΣ · ×3' : KF.up(r.name) + ' · ΓΥΡΟΣ ' + S.round.n + ' ΑΠΟ ' + S.round.of, r.color, r.on); };
  const root = (S, inner, extraStyle) => `<div data-key="${E(S.phase + ':' + S.seq)}" style="width: 1920px; height: 1080px; position: relative; overflow: hidden; font-family: 'Commissioner', system-ui, sans-serif; color: ${hot(S) && !extraStyle ? '#FFF1F6' : '#1E130C'}; ${extraStyle || ''}">${inner}</div>`;
  const P = (S) => KF.byId(S);
  const petals = (n, size, hotKinds) => [140, 420, 760, 1080, 1320, 1560, 1760, 980, 260, 1460].slice(0, n).map((x, i) => `<div class="kf-fall" style="position: absolute; left: ${x}px; top: 0; animation-delay: ${(-i * 0.8).toFixed(1)}s">${icon(hotKinds && i % 3 === 1 ? 'shards' : 'carnation', size)}</div>`).join('');
  const plateStack = (n, w, color, delay0) => `<div style="display: flex; flex-direction: column-reverse; align-items: center">${Array.from({ length: n }, (_, i) => `<span class="kf-drop" style="width: ${w}px; height: 34px; margin-top: -16px; box-sizing: border-box; border-radius: 50%; border: 4px solid #1E130C; background: radial-gradient(ellipse at 50% 40%, #FFFFFF 0 46%, ${color} 48% 54%, #FFFFFF 56%); animation-delay: ${((delay0 || 0) + i * 0.06).toFixed(2)}s"></span>`).join('')}</div>`;
  // Σειρά με καρέκλες: μικραίνουν όσο πληθαίνει η παρέα (ως 16), ώστε να χωράνε πάντα σε μία γραμμή.
  const chairsRow = (S, top) => {
    const n = S.players.length; const gap = n > 10 ? 10 : 22;
    const sc = Math.min(0.82, (1800 - (n - 1) * gap) / (Math.max(1, n) * 180)); const w = Math.floor(180 * sc), h = Math.floor(320 * sc);
    return `<div style="position: absolute; left: 0; right: 0; top: ${top + Math.round((263 - h) * 0.6)}px; display: flex; justify-content: center; gap: ${gap}px">${S.players.map((p) => `<div style="width: ${w}px; height: ${h}px"><div style="transform: scale(${sc.toFixed(3)}); transform-origin: 0 0">${C.Chair({ pname: p.name, kind: p.kind, color: p.color, state: p.state, mode: S.mode })}</div></div>`).join('')}</div>`;
  };
  // Μέγεθος γραμμάτων ώστε ένα όνομα να χωράει σε w pixel (k ≈ πλάτος γράμματος / μέγεθος γραμματοσειράς).
  const fitName = (t, w, big, k) => Math.max(16, Math.min(big, Math.floor(w / (Math.max(String(t || '').length, 3) * (k || 0.6)))));
  const nameSign = (S, t, w, big) => sign(S, t, fitName(t, w, big, hot(S) ? 0.56 : 0.68), 'white-space: nowrap');
  const fitSize = (t, big, mid, small, tiny) => { const n = String(t || '').length; return n <= 8 ? big : n <= 18 ? mid : n <= 34 ? small : tiny; };

  // Λέξεις που αλλάζουν ανάμεσα σε δύο ερωτήσεις (για το ξεσκέπασμα)
  function diff(a, b) {
    const A = a.split(' '), B = b.split(' ');
    let i = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++;
    let j = 0; while (j < A.length - i && j < B.length - i && A[A.length - 1 - j] === B[B.length - 1 - j]) j++;
    const pre = B.slice(0, i).join(' '), mid = B.slice(i, B.length - j).join(' '), suf = B.slice(B.length - j).join(' ');
    return { pre: pre ? pre + ' ' : '', mid, suf: suf ? ' ' + suf : '' };
  }

  // ---------- H01 Τίτλος ----------
  H.title = (S, ui) => `<div class="h01" data-key="title:${ui.introRun ? 1 : 0}">${C['H01-Title']({ __state: { run: ui.introRun !== false } })}</div>`;

  // ---------- H02 Ρυθμίσεις ----------
  const TIMES = [
    { c: 'write', n: 'Γράψιμο απαντήσεων', o: [['fast', 'Γρήγορα', '~35″'], ['normal', 'Κανονικά', '~60″'], ['relaxed', 'Άνετα', '~90″'], ['free', 'Χωρίς χρόνο', '∞']] },
    { c: 'vote', n: 'Ψηφοφορία και συζήτηση', o: [['fast', 'Γρήγορα', '~20″'], ['normal', 'Κανονικά', '~30″'], ['relaxed', 'Άνετα', '~45″'], ['free', 'Χωρίς χρόνο', '∞']] },
    { c: 'reveal', n: 'Αποκαλύψεις και πίνακας', o: [['fast', 'Γρήγορες', 'ΛΙΓΟ'], ['normal', 'Κανονικές', 'ΜΕΤΡΙΑ'], ['relaxed', 'Αργές', 'ΠΟΛΥ']] }
  ];
  KF.TIMES = TIMES;
  const timeSummary = (t) => {
    const T = Object.assign({ write: 'normal', vote: 'normal', reveal: 'normal' }, t || {});
    if (T.write === 'normal' && T.vote === 'normal' && T.reveal === 'normal') return 'Κανονικοί';
    return TIMES.map((r) => (r.o.find((x) => x[0] === T[r.c]) || r.o[1])[1]).join(' · ');
  };
  const timePanel = (S) => {
    const T = Object.assign({ write: 'normal', vote: 'normal', reveal: 'normal' }, S.settings.time || {});
    return `<div data-key="tp" style="position: absolute; inset: 0; background: rgba(14,10,8,.62); z-index: 40; display: flex; align-items: center; justify-content: center">
    <div class="kf-card kf-pop" style="width: 1240px; background: #F7F3EA; padding: 40px 50px 34px; color: #1E130C; display: flex; flex-direction: column; gap: 26px; border-top: 22px solid #E3A92B">
      <div style="display: flex; align-items: center; gap: 18px">${icon('cup', 70)}<span class="kf-sign" style="font-size: 64px">Χρόνοι</span></div>
      ${TIMES.map((r) => `<div style="display: flex; flex-direction: column; gap: 10px">
        <span class="kf-lbl" style="font-size: 26px; letter-spacing: 2px; color: #5B4636">${E(KF.up(r.n))}</span>
        <div style="display: flex; gap: 14px">${r.o.map(([v, n, h]) => { const on = T[r.c] === v; return `<button data-act="tset" data-v="${r.c}:${v}" aria-pressed="${on}" style="flex: 1; height: 92px; border-radius: 46px; border: 5px solid #1E130C; background: ${on ? '#E3A92B' : '#FFFFFF'}; box-shadow: 0 ${on ? 3 : 7}px 0 #1E130C; transform: translateY(${on ? 4 : 0}px); display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; font-family: inherit; color: #1E130C; transition: transform .12s, box-shadow .12s, background .2s"><span style="font-weight: 900; font-size: 32px; line-height: 1">${n}</span><span class="kf-lbl" style="font-size: 20px; letter-spacing: 1px">${h}</span></button>`; }).join('')}</div>
      </div>`).join('')}
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 20px">
        <span style="font-weight: 600; font-size: 26px; color: #5B4636">Κάθε φάση τελειώνει νωρίτερα μόλις απαντήσουν όλοι. Με → πας παρακάτω.</span>
        <button data-act="times" class="kf-btn" style="height: 90px; padding: 0 44px; font-size: 40px">Έτοιμο</button>
      </div>
    </div></div>`;
  };

  H.setup = (S, ui) => {
    const st = S.settings; const isHot = hot(S);
    const rounds = [
      { k: 'xafies', n: 'Ο Χαφιές', t: 'Ένας έχει άλλη ερώτηση. Βρείτε τον.', a: '#E3A92B' },
      { k: 'paroimies', n: 'Παροιμίες', t: 'Γράψτε το τέλος. Ψηφίζει η παρέα.', a: '#5A7330' },
      { k: 'diki', n: 'Η Δίκη', t: 'Ποιος φταίει; Ψηφίζουν οι ένορκοι.', a: '#A8412C' },
      { k: 'koutso', n: 'Κουτσομπολιό', t: 'Ανώνυμες απαντήσεις. Ποιος τα ’γραψε;', a: '#B8336A' },
      { k: 'quiz', n: 'Τριβιαδόρικο', t: 'Γνώσεις και ταχύτητα. Και κάρφωμα!', a: '#2F6FD0' },
      { k: 'posa', n: 'Πόσα;', t: 'Πες έναν αριθμό. Ο πιο κοντινός κερδίζει.', a: '#E0603D' },
      { k: 'crowd', n: 'Τι Λέει η Παρέα', t: 'Γράψε ό,τι γράφουν όλοι. Μη μείνεις μόνος!', a: '#2E9C78' },
      { k: 'liar', n: 'Ο Καλύτερος Ψεύτης', t: 'Γράψε ψέμα, βρες την αλήθεια.', a: '#8C6FE0' },
      { k: 'pic', n: 'Θολή Εικόνα', t: 'Η εικόνα ξεσκεπάζεται. Βρες τη πρώτος!', a: '#1E8EC0' },
      { k: 'draw', n: 'Ζωγράφισε', t: 'Ένας ζωγραφίζει, οι άλλοι μαντεύουν.', a: '#D9577F' },
      { k: 'poios', n: 'Ποιος θα…;', t: 'Ψηφίστε ποιος από την παρέα ταιριάζει στην ερώτηση.', a: '#3D63C9' },
      { k: 'mimos', n: 'Παντομίμα', t: 'Δείξε τη λέξη χωρίς να μιλήσεις. Οι άλλοι μαντεύουν.', a: '#D2563A' },
      { k: 'metag', n: 'Μεταγλώττιση', t: 'Γράψε την ατάκα που λείπει από το σκετσάκι.', a: '#2C5E8C' }
    ];
    const roundChoices = rounds.filter((r) => !isHot || (S.hotRounds || []).includes(r.k));
    const lengths = [{ v: 1, n: 'Σύντομο', s: '5 ΓΥΡΟΙ' }, { v: 2, n: 'Κανονικό', s: '8 ΓΥΡΟΙ' }, { v: 3, n: 'Μέχρι το πρωί', s: '12 ΓΥΡΟΙ' }];
    const nOn = roundChoices.filter((r) => st.rounds[r.k]).length;
    return root(S, `${bg(S)}
  <div style="position: absolute; left: 80px; top: 120px; display: flex; flex-direction: column; gap: 10px">
    <h1 class="${isHot ? 'kf-neontxt' : 'kf-sign'}" style="margin: 0; font-size: 100px">Στήσε το τραπέζι</h1>
    <p style="margin: 0; font-weight: 700; font-size: 32px; color: ${isHot ? '#FFF1F6' : '#1E130C'}">Ο οικοδεσπότης διαλέγει από το λάπτοπ. Οι άλλοι, καφεδάκι.</p>
  </div>
  <div style="position: absolute; left: 80px; top: 320px; display: flex; gap: 32px">
    ${isHot
      ? `<div class="kf-hcard" style="width: 1032px; height: 200px; background: radial-gradient(ellipse at 20% 0, #4A0F3A, #14060F 75%); display: flex; align-items: center; gap: 26px; padding: 0 34px; position: relative; border-width: 3px; box-sizing: border-box">
      ${icon('chili', 110)}
      <div style="display: flex; flex-direction: column; gap: 6px">
        <span class="kf-neontxt kf-neon" style="font-size: 64px">${KF.CLUB || 'Το Σκυλάδικο'}</span>
        <span style="font-weight: 600; font-size: 30px; color: #FFF1F6">Απόψε μόνο για μεγάλους. Ερωτήσεις 18+.</span>
      </div>
      <span class="kf-lbl kf-wiggle" style="position: absolute; right: 26px; top: 24px; font-size: 30px; color: #14060F; background: #FF4FB0; border-radius: 12px; padding: 2px 14px">18+</span>
    </div>`
      : `<div class="kf-card" style="width: 1032px; height: 200px; background: #F7F3EA; display: flex; align-items: center; gap: 26px; padding: 0 34px; position: relative; box-sizing: border-box; color: #1E130C">
      ${icon('cup', 110)}
      <div style="display: flex; flex-direction: column; gap: 6px">
        <span class="kf-sign" style="font-size: 64px; color: #1B2A4A; text-shadow: none">Το Καφενείο</span>
        <span style="font-weight: 600; font-size: 30px">Για όλη την οικογένεια.</span>
      </div>
    </div>`}
  </div>
  <button data-act="final" aria-pressed="${st.final !== false}" class="kf-card" style="position: absolute; left: 1144px; top: 320px; width: 330px; height: 200px; padding: 14px 18px; background: ${st.final !== false ? 'linear-gradient(180deg, #FFF1C9, #F7F3EA)' : '#F7F3EA'}; border-top: 18px solid #F5C04A; display: flex; flex-direction: column; gap: 6px; text-align: left; cursor: pointer; font-family: inherit; color: #1E130C; ${st.final !== false ? '' : 'filter: grayscale(.85); opacity: .7;'}">
    <div style="display: flex; align-items: center; justify-content: space-between; width: 100%">
      <span class="${st.final !== false ? 'kf-wiggle' : ''}" style="display: flex">${icon('plate', 70)}</span>
      <span style="width: 104px; height: 54px; border-radius: 27px; border: 5px solid #1E130C; background: ${st.final !== false ? '#57C29A' : '#C9C2B4'}; position: relative; box-sizing: border-box"><span style="position: absolute; ${st.final !== false ? 'right' : 'left'}: 3px; top: 3px; width: 38px; height: 38px; border-radius: 50%; background: #F7F3EA; border: 4px solid #1E130C; box-sizing: border-box"></span></span>
    </div>
    <span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 36px; line-height: 1">Το Γλέντι</span>
    <span style="font-weight: 600; font-size: 24px; line-height: 1.1">Τελικός με twist. Όλα ×3!</span>
  </button>
  <div style="position: absolute; left: 80px; top: 522px; font-weight: 900; font-size: 24px; letter-spacing: 2px; color: ${isHot ? '#FFF1F6' : '#F7F3EA'}; text-shadow: 0 2px 0 #1E130C">${isHot ? 'ΣΚΥΛΑΔΙΚΟ · 18+' : 'ΚΑΦΕΝΕΙΟ · ΓΙΑ ΟΛΟΥΣ'}</div>
  <button data-act="xmas" aria-pressed="${!!S.xmas}" class="kf-card" style="position: absolute; left: 1144px; top: 522px; width: 680px; height: 36px; padding: 0 14px; border: 3px solid ${S.xmas ? '#C8302A' : '#1E130C'}; background: ${S.xmas ? 'linear-gradient(90deg, #C8302A, #2E7A5A)' : '#F7F3EA'}; color: ${S.xmas ? '#FFFFFF' : '#1E130C'}; display: flex; align-items: center; justify-content: space-between; gap: 12px; cursor: pointer; font-family: inherit; box-sizing: border-box">
    <span style="font-weight: 900; font-size: 19px">🎄 Χριστουγεννιάτικο υλικό</span>
    <span style="font-weight: 600; font-size: 17px">${isHot ? 'Μόνο 18+ ερωτήσεις' : 'Ερωτήσεις και παραγγελιές'}</span>
    <span style="font-weight: 900; font-size: 17px">${S.xmas ? 'ΕΝΕΡΓΟ' : 'ΑΝΕΝΕΡΓΟ'}</span>
  </button>
  <div style="position: absolute; left: 80px; top: 560px; display: grid; grid-template-columns: repeat(5, 334px); grid-auto-rows: 106px; gap: 12px 19px">
    ${roundChoices.map((r, i) => { const on = !!st.rounds[r.k]; const last = on && nOn === 1; return `
      <button data-act="round" data-v="${r.k}" aria-pressed="${on}" class="kf-card kf-rise" style="height: 106px; box-sizing: border-box; background: #F7F3EA; padding: 7px 10px; display: grid; grid-template-columns: 52px 1fr; grid-template-rows: auto 1fr; column-gap: 10px; row-gap: 2px; align-items: center; text-align: left; animation-delay: ${0.05 * (i + 1)}s; border-top: 10px solid ${r.a}; cursor: ${last ? 'not-allowed' : 'pointer'}; font-family: inherit; color: #1E130C; position: relative; ${on ? '' : 'filter: grayscale(.85); opacity: .7;'}">
        ${icon(r.k, 52)}
        <span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: ${r.n.length > 14 ? 22 : 27}px; line-height: 1">${r.n}</span>
        <span style="grid-column: 1 / 3; align-self: start; font-weight: 600; font-size: 17px; line-height: 1.08; padding-right: 58px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden">${r.t}</span>
        <span style="position: absolute; right: 10px; bottom: 8px; width: 54px; height: 30px; border-radius: 16px; border: 3px solid #1E130C; background: ${on ? '#57C29A' : '#C9C2B4'}; box-sizing: border-box"><span style="position: absolute; ${on ? 'right' : 'left'}: 2px; top: 2px; width: 18px; height: 18px; border-radius: 50%; background: #F7F3EA; border: 2px solid #1E130C; box-sizing: border-box"></span></span>
      </button>`; }).join('')}
  </div>
  <div style="position: absolute; left: 80px; top: 930px; display: flex; align-items: center; gap: 18px">
    <span class="kf-sign" style="font-size: 46px; -webkit-text-stroke: 3.5px #1E130C; text-shadow: 4px 5px 0 #C8553D, 7px 9px 0 #1E130C">Διάρκεια</span>
    ${lengths.map((l) => `<button data-act="len" data-v="${l.v}" style="height: 92px; padding: 0 26px; border-radius: 46px; border: 5px solid #1E130C; background: ${st.perType === l.v ? '#E3A92B' : '#F7F3EA'}; box-shadow: 0 7px 0 #1E130C; display: flex; flex-direction: column; justify-content: center; align-items: center; box-sizing: border-box; cursor: pointer; font-family: inherit; color: #1E130C">
        <span style="font-weight: 900; font-size: 34px; line-height: 1">${l.n}</span>
        <span class="kf-lbl" style="font-size: 20px; letter-spacing: 1px">${l.s}</span>
      </button>`).join('')}
  </div>
  <button data-act="table-menu" style="position: absolute; left: 80px; top: 1036px; background: none; border: none; color: #F7F3EA; text-shadow: 0 2px 0 #1E130C; font-family: inherit; font-weight: 700; font-size: 24px; cursor: pointer; text-decoration: underline; z-index: 3">← Τραπέζια</button>
  <button data-act="lobby" class="${isHot ? 'kf-hbtn' : 'kf-btn'} kf-jelly" style="position: absolute; left: 1110px; top: 918px; height: 112px; padding: 0 44px; font-size: 46px">Άνοιξε το λόμπι</button>
  <button data-act="times" class="kf-card" style="position: absolute; right: 70px; top: 120px; height: 96px; min-width: 300px; padding: 0 26px; background: #F7F3EA; display: flex; align-items: center; gap: 14px; cursor: pointer; font-family: inherit; color: #1E130C">
    ${icon('cup', 56)}<span style="display: flex; flex-direction: column; align-items: flex-start"><span style="font-weight: 900; font-size: 34px; line-height: 1">⏱ Χρόνοι</span><span class="kf-lbl" style="font-size: 19px; letter-spacing: 1px; color: #5B4636">${E(KF.up(timeSummary(st.time)))}</span></span>
  </button>
  ${ui && ui.timeOpen ? timePanel(S) : ''}
  ${bubble(S, isHot ? 'Σβήσαμε τα φώτα. Μόνο για μεγάλους!' : 'Τι θα πάρετε σήμερα;', 1080, 150, 330, 0.4)}
  ${panteli(S, 1590, 250, 170)}`);
  };

  // Ποιος έχει το στέμμα 👑 (ξεκινάει από το κινητό του)
  const crownLine = (S, isHot) => {
    const c = (S.players || []).find((p) => p.id === S.crown);
    if (!c) return isHot ? 'Γαρύφαλλα για όλους! Ξεκινάμε όποτε θέλετε.' : 'Όλοι μέσα; Πατήστε «Ξεκινάμε».';
    return `${KF.isF(c) ? 'Η' : 'Ο'} ${c.name} έχει το στέμμα: ξεκινάει από το κινητό!`;
  };
  // ---------- H03 Λόμπι ----------
  H.lobby = (S) => {
    const isHot = hot(S); const n = S.players.length;
    // 10 καρέκλες· όταν έρθει ο 10ος, το τραπέζι «μεγαλώνει» σε 16 (2 σειρές × 8, πιο μικρές)
    const capN = Math.min(16, (S.settings && S.settings.maxPlayers) || 16); const big = capN > 10 && n >= 10;
    const SN = big ? capN : Math.min(capN, 10); const cols = big ? 8 : 5; const sc = big ? 0.64 : 0.9;
    const cw = Math.round(180 * sc), chh = Math.round(320 * sc);
    const seats = []; for (let i = 0; i < SN; i++) seats.push(S.players[i] || null);
    const line = n === 0 ? (isHot ? 'Μπείτε, μπείτε! Το μαγαζί είναι ανοιχτό.' : 'Καλησπέρα σας! Σκανάρετε και καθίστε.')
      : n < S.minPlayers ? `Ακόμα ${S.minPlayers - n} και ξεκινάμε!`
      : n >= 16 ? 'Γεμίσαμε! Πάμε;' : n >= 10 ? 'Φέρνω κι άλλες καρέκλες! Χωράμε μέχρι 16.' : crownLine(S, isHot);
    const canStart = n >= S.minPlayers;
    const urlShort = S.joinBase.replace(/^https?:\/\//, '');
    return root(S, `${bg(S)}
  ${isHot ? petals(9, 64) : ''}
  <div style="position: absolute; left: 80px; top: 96px; display: flex; align-items: center; gap: 26px">
    <h1 class="${isHot ? 'kf-neontxt kf-neon' : 'kf-sign'}" style="margin: 0; font-size: ${isHot ? 104 : 96}px">${isHot ? 'Πιάστε τραπέζι!' : 'Πιάστε καρέκλα!'}</h1>
  </div>
  <span class="kf-lbl" style="position: absolute; left: 790px; top: 252px; font-size: 32px; height: 58px; padding: 0 22px; display: inline-flex; align-items: center; border-radius: 29px; border: 4px solid ${isHot ? '#FF4FB0' : '#1E130C'}; background: ${isHot ? 'rgba(255,79,176,.16)' : '#F7F3EA'}; color: ${isHot ? '#FFF1F6' : '#1E130C'}">${n} / ${capN} ΣΤΟ ΤΡΑΠΕΖΙ</span>
  <div style="position: absolute; left: 80px; top: 250px; width: 640px; height: 760px; box-sizing: border-box; border-radius: 34px; border: 6px solid ${isHot ? '#FF4FB0' : '#1E130C'}; box-shadow: ${isHot ? '0 0 0 8px #14060F, 0 0 0 11px rgba(255,79,176,.6), 0 0 60px rgba(255,79,176,.45)' : '0 12px 0 #1E130C, 0 26px 60px rgba(0,0,0,.3)'}; background: ${isHot ? '#F7F3EA' : 'linear-gradient(118deg, rgba(110,104,96,0) 38%, rgba(110,104,96,.18) 40%, rgba(110,104,96,0) 43%), radial-gradient(ellipse at 30% 20%, #FFFFFF, #E6E0D6 78%)'}; padding: 26px 30px; display: flex; flex-direction: column; align-items: center; gap: 18px; color: #1E130C">
    <span style="font-weight: 800; font-size: 36px">Σκάναρε με το κινητό</span>
    <div data-static style="width: 390px; height: 390px; box-sizing: border-box; padding: 14px; background: #FFFFFF; border: 6px solid #1E130C; border-radius: 18px; display: flex; align-items: center; justify-content: center">${KF.qrSvg(S.joinUrl, 350)}</div>
    <span style="font-weight: 700; font-size: 30px; text-align: center; line-height: 1.2">ή γράψε στον browser<br><b style="font-size: 34px">${E(urlShort)}</b></span>
    <div style="display: flex; align-items: center; gap: 14px">
      <span class="kf-lbl" style="font-size: 32px; margin-right: 6px">ΚΩΔΙΚΟΣ</span>
      ${S.code.split('').map((c) => `<span class="kf-num" style="width: 96px; height: 116px; border-radius: 18px; border: 5px solid #1E130C; background: ${isHot ? '#FF4FB0' : '#1B4F9C'}; color: ${isHot ? '#14060F' : '#F7F3EA'}; display: flex; align-items: center; justify-content: center; font-size: 96px; box-shadow: 0 8px 0 #1E130C">${E(c)}</span>`).join('')}
    </div>
  </div>
  ${S.settings && S.settings.hideCode ? `<div style="position: absolute; left: 80px; top: 250px; width: 640px; height: 760px; border-radius: 34px; backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px); background: ${isHot ? 'rgba(20,6,15,.55)' : 'rgba(10,40,40,.45)'}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; color: #FFF3DC; text-align: center; padding: 40px; box-sizing: border-box"><span style="font-size: 90px">🙈</span><span style="font-weight: 900; font-size: 44px">Κρυφός κωδικός</span><span style="font-weight: 700; font-size: 28px; line-height: 1.25">Ο οικοδεσπότης τον λέει στην παρέα.<br>Esc → Μενού για να φανεί.</span></div>` : ''}
  ${S.settings && S.settings.locked ? `<span class="kf-lbl" style="position: absolute; left: 790px; top: 196px; font-size: 26px; padding: 4px 18px; border-radius: 20px; background: #1B2A4A; color: #FFF3DC">🔒 ΚΛΕΙΣΤΟ ΤΡΑΠΕΖΙ</span>` : ''}
  <div style="position: absolute; left: 1240px; bottom: 846px; width: 420px">${bubble(S, line, 0, 0, 420).replace('position: absolute; left: 0px; top: 0px;', 'position: relative;')}</div>
  ${panteli(S, 1680, 40, 230)}
  <div style="position: absolute; left: 790px; top: 330px; display: grid; grid-template-columns: repeat(${cols}, ${cw}px); gap: ${big ? '26px 12px' : '16px 22px'}">
    ${seats.map((p, i) => `<div data-key="${p ? p.id : 'e' + i}" class="${p ? 'kf-drop' : ''}" style="position: relative; width: ${cw}px; height: ${chh}px"><div style="transform: scale(${sc}); transform-origin: 0 0">${p ? C.Chair({ pname: p.name, kind: p.kind, color: p.color, state: p.connected ? 'seated' : 'out', mode: S.mode }) : C.Chair({ pname: '', kind: 'briki', color: '#2F6FD0', state: 'empty', mode: S.mode })}</div>${p && !p.connected ? `<button data-act="kick" data-v="${p.id}" style="position: absolute; left: 4px; right: 4px; top: ${Math.round(96 * sc / 0.9)}px; height: ${big ? 34 : 44}px; border-radius: 22px; border: 3px solid #1E130C; background: #F7F3EA; color: #A8412C; font-family: inherit; font-weight: 900; font-size: ${big ? 15 : 20}px; cursor: pointer; box-shadow: 0 4px 0 #1E130C">Ελευθέρωσε</button>` : ''}${p && p.id === S.crown ? `<span class="kf-pop" title="Οικοδεσπότης" style="position: absolute; right: -${Math.round(14 * sc)}px; top: ${Math.round(70 * sc)}px; transform: rotate(18deg); z-index: 2">${icon('crown', big ? 40 : 56)}</span>` : ''}</div>`).join('')}
  </div>
  <div style="position: absolute; right: 70px; top: 950px; display: flex; align-items: center; gap: 20px">
    <span style="font-weight: 700; font-size: 32px; color: ${isHot ? '#FFF1F6' : '#F7F3EA'}; text-shadow: 0 3px 0 #1E130C">${canStart ? 'Ο οικοδεσπότης πατάει' : 'Χρειάζονται τουλάχιστον ' + S.minPlayers}</span>
    <button data-act="start" ${canStart ? '' : 'disabled'} class="${isHot ? 'kf-hbtn' : 'kf-btn'} ${canStart ? 'kf-jelly' : ''}" style="height: 96px; padding: 0 44px; font-size: 46px; ${canStart ? '' : 'background: #C9C2B4; opacity: .55; cursor: not-allowed'}">Ξεκινάμε</button>
  </div>
  ${S.botsOn ? `<div style="position: absolute; left: 790px; top: 958px; display: flex; align-items: center; gap: 12px"><span class="kf-lbl" style="font-size: 24px; color: #F7F3EA; text-shadow: 0 2px 0 #1E130C">ΔΟΚΙΜΗ</span>${[1, 3].map((k) => `<button data-act="bots" data-v="${k}" class="${isHot ? 'kf-hbtn' : 'kf-btn'}" style="height: 64px; padding: 0 22px; font-size: 28px; background: #F7F3EA">🤖 +${k} ρομπότ</button>`).join('')}</div>` : ''}
  <button data-act="back" style="position: absolute; left: 80px; top: 1028px; background: none; border: none; color: #F7F3EA; text-shadow: 0 2px 0 #1E130C; font-family: inherit; font-weight: 700; font-size: 24px; cursor: pointer; text-decoration: underline">${S.table && S.table !== 'vradia' ? '← Τραπέζια' : '← Ρυθμίσεις'}</button>
  <div style="position: absolute; left: 1130px; top: 248px; display: flex; align-items: center; gap: 10px; height: 62px; padding: 0 22px 0 8px; border-radius: 31px; border: 4px solid #1E130C; background: ${KF.tableOf(S).color}; color: ${KF.tableOf(S).on}; box-shadow: 0 5px 0 #1E130C">${icon(KF.tableOf(S).icon, 50)}<span class="kf-lbl" style="font-size: 28px">${E(KF.up(KF.tableOf(S).name))}</span></div>`);
  };

  // ---------- H04 Εισαγωγή γύρου ----------
  H.intro = (S) => S.round.type === 'final' ? H.fn_intro(S) : `<div data-key="${E(S.phase + ':' + S.seq)}">${C.RoundIntro({ round: S.round.type, n: S.round.n, of: S.round.of, mode: S.mode })}</div>`;

  // ---------- H05 Απαντάτε ----------
  H.answer = (S) => {
    const t = S.round.type; const p = S.p; const done = (p.done || []).length;
    let label, big, sub;
    if (t === 'xafies') { label = 'Η ΕΡΩΤΗΣΗ ΕΙΝΑΙ ΣΤΟ ΚΙΝΗΤΟ'; big = 'Κοιτάξτε το κινητό σας'; sub = 'Ένας από εσάς έχει άλλη ερώτηση. Σσσ…'; }
    else if (t === 'paroimies') { label = 'ΓΡΑΨΤΕ ΤΟ ΤΕΛΟΣ'; big = p.prompt; sub = 'Το πιο αστείο τέλος κερδίζει πιάτα'; }
    else if (t === 'final') { label = 'ΤΟ ΓΛΕΝΤΙ · ΟΛΑ ΜΕΤΡΑΝΕ ΤΡΙΠΛΑ'; big = p.prompt; sub = 'Γράψτε κρυφά. Κάποιος από εσάς γράφει κι αυτήν του Παντελή…'; }
    else { label = 'ΓΡΑΨΤΕ ΚΡΥΦΑ'; big = p.prompt; sub = 'Ανώνυμα. Μετά μαντεύουμε ποιος τα έγραψε.'; }
    const fs = t === 'paroimies' ? fitSize(big, 110, 96, 80, 64) : fitSize(big, 100, 90, 72, 58);
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 140px; top: 110px">${roundChip(S)}</div>
  <div class="kf-card kf-marble" style="position: absolute; left: 140px; top: 210px; width: 1200px; height: 330px; padding: 30px 44px; display: flex; flex-direction: column; justify-content: center; gap: 16px; color: #1E130C">
    <span class="kf-lbl" style="font-size: 30px; color: ${['#E3A92B', '#F5C04A'].includes(KF.ROUNDS[t].color) ? '#9A6B12' : KF.ROUNDS[t].color}">${E(label)}</span>
    <span style="${t === 'paroimies' ? "font-family: 'Noto Serif Display', serif; font-style: italic;" : "font-variation-settings: 'FLAR' 30;"} font-weight: 800; font-size: ${fs}px; line-height: 1.02">${E(big)}</span>
    <span style="font-weight: 700; font-size: 38px; color: #3B2416">${E(sub)}</span>
  </div>
  <div style="position: absolute; left: 1430px; top: 170px">${timer(S, 380)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 580px; display: flex; justify-content: center">
    <span class="kf-lbl" style="font-size: 36px; height: 66px; padding: 0 28px; display: inline-flex; align-items: center; gap: 12px; border-radius: 33px; border: 5px solid #1E130C; background: ${S.allDone ? '#9ED3BE' : '#F7F3EA'}; box-shadow: 0 7px 0 #1E130C; color: #1E130C">${S.allDone ? 'ΟΛΟΙ ΕΤΟΙΜΟΙ!' : `<span class="kf-num" style="font-size: 46px; color: #2E7A5A">${done}</span>/ ${S.players.filter((x) => x.connected).length} ΕΣΤΕΙΛΑΝ`}</span>
  </div>
  ${chairsRow(S, 680)}`);
  };

  // ---------- H06a Χαφιές: απαντήσεις + συζήτηση ----------
  H.xf_reveal = (S) => {
    const pm = P(S); const ans = S.p.answers || [];
    const rot = [-3, 2, -1.5, 3, -2, 2.5, -2.5, 1.5, -1, 2];
    const many = ans.length > 10; const cols = many ? 6 : 5;
    const rows = Math.max(1, Math.ceil(ans.length / cols));
    return root(S, `${bg(S, false)}
  <div class="kf-card kf-marble" style="position: absolute; left: 110px; top: 96px; width: 1340px; height: 140px; padding: 0 30px; display: flex; align-items: center; gap: 24px; color: #1E130C">
    ${icon('xafies', 92)}
    <span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${fitSize(S.p.question, 76, 76, 64, 50)}px; line-height: 1">${E(S.p.question)}</span>
  </div>
  <div class="kf-card kf-wood" style="position: absolute; left: 110px; top: 280px; width: 1340px; height: 740px; padding: 30px 26px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr)); gap: ${many ? '22px 14px' : '30px 20px'}; align-content: center">
    ${ans.map((a, i) => { const p = pm[a.id] || { name: '?', kind: 'briki', color: '#999' }; const L = a.text.length; const fs0 = L <= 4 ? 90 : L <= 8 ? 64 : L <= 12 ? 44 : L <= 22 ? 36 : 30; const fs = many ? Math.round(fs0 * 0.66) : fs0; return `
      <div style="display: flex; transform: rotate(${rot[i % 10]}deg)">
      <div class="kf-paper kf-drop" style="flex: 1; position: relative; border: 5px solid #1E130C; border-radius: 10px; box-shadow: 0 8px 0 rgba(30,19,12,.7); padding: ${many ? '16px 8px 6px' : '22px 14px 12px'}; display: flex; flex-direction: column; align-items: center; gap: ${many ? 2 : 6}px; overflow: hidden; animation-delay: ${(i * 0.12).toFixed(2)}s; color: #1E130C; min-width: 0">
        <span style="position: absolute; top: -12px; left: 50%; margin-left: -13px; width: 26px; height: 26px; border-radius: 50%; background: #C8553D; border: 4px solid #1E130C; box-sizing: border-box"></span>
        <div style="display: flex; align-items: center; gap: 8px; max-width: 100%; min-width: 0">${av(p, many ? 38 : p.name.length > 8 ? 52 : 64)}<span style="font-weight: 800; font-size: ${fitName(p.name, many ? 130 : 150, many ? 24 : 30, 0.7)}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0">${E(p.name)}</span></div>
        <span style="flex: 1; display: flex; align-items: center; text-align: center; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${fs}px; line-height: 1.05; color: #1B4F9C; overflow-wrap: anywhere">${E(a.text)}</span>
      </div></div>`; }).join('')}
    ${ans.length ? '' : `<div style="grid-column: 1 / -1; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 48px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">Κανείς δεν απάντησε… ύποπτο!</div>`}
  </div>
  <div style="position: absolute; left: 1490px; top: 96px; width: 360px; display: flex; flex-direction: column; align-items: center; gap: 16px">
    ${nameSign(S, 'Συζητήστε!', 380, 76)}
    ${timer(S, 300)}
    <span style="font-weight: 800; font-size: 36px; text-align: center; line-height: 1.1; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">Ποιος είναι ο Χαφιές;</span>
  </div>
  ${bubble(S, 'Κάτι μου μυρίζει εδώ…', 1490, 610, 320, 1.6)}
  ${panteli(S, 1580, 720, 220)}`);
  };

  // ---------- H06b Χαφιές: ψήφοι ----------
  H.xf_vote = (S) => {
    const pm = P(S); const votes = S.p.votes || {}; const voted = S.p.voted || [];
    const waiting = S.players.filter((p) => p.connected && !voted.includes(p.id));
    const max = Math.max(1, ...Object.values(votes).map((v) => v.length));
    const many = S.players.length > 10; const cols = many ? 8 : 5;
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 110px; top: 96px; display: flex; align-items: center; gap: 22px">${icon('xafies', 110)}<h1 style="margin: 0">${sign(S, 'Ποιος είναι ο Χαφιές;', 84)}</h1></div>
  <div style="position: absolute; left: 1600px; top: 76px">${timer(S, 220)}</div>
  <div style="position: absolute; left: 110px; top: 300px; width: 1700px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: ${many ? '22px 14px' : '26px 24px'}">
    ${S.players.map((p) => { const vs = votes[p.id] || []; const lead = vs.length && vs.length === max; return `
      <div data-key="${p.id}" class="kf-card" style="height: ${many ? 300 : 310}px; background: ${lead ? '#FFF1C9' : '#F7F3EA'}; padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 8px; color: #1E130C">
        <div style="display: flex; align-items: center; gap: 12px; align-self: stretch">
          ${av(p, many ? 60 : 96)}
          <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 800; font-size: ${fitName(p.name, many ? 100 : 184, many ? 26 : 34, 0.68)}px; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span><span class="kf-num" style="font-size: ${many ? 48 : 64}px; color: ${lead ? '#A8412C' : vs.length ? '#1E130C' : '#9A8F7C'}">${vs.length}</span></div>
        </div>
        <div class="kf-wood" style="flex: 1; align-self: stretch; border: 4px solid #1E130C; border-radius: 14px; padding: 8px; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 6px">
          ${vs.map((v) => `<div data-key="${v}" class="kf-drop">${av(pm[v], many ? 34 : 46)}</div>`).join('')}
        </div>
      </div>`; }).join('')}
  </div>
  <div style="position: absolute; left: 110px; top: 990px; display: flex; align-items: center; gap: 16px">
    ${lbl(`${voted.length} / ${S.players.filter((p) => p.connected).length} ΨΗΦΙΣΑΝ${waiting.length ? ' · ΠΕΡΙΜΕΝΟΥΜΕ:' : ''}`, 32)}
    ${waiting.slice(0, 6).map((p) => `${av(p, 56, true)}<span style="font-weight: 800; font-size: 32px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">${E(p.name)}</span>`).join('')}
  </div>`);
  };

  // ---------- H06c Ξεσκέπασμα ----------
  H.xf_unmask = (S) => {
    const pm = P(S); const d = S.p; const sn = pm[d.snitch] || { name: '?', kind: 'briki', color: '#999' };
    const isHot = hot(S); const caught = d.caught;
    const df = diff(d.question || '', d.fake || '');
    const voters = Object.values(d.tally || {}).reduce((a, b) => a + b, 0);
    let resLbl, people;
    const chipP = (p, pts, win, i) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px">${av(p, 92)}<span style="font-weight: 800; font-size: 30px">${E(p.name)}</span><span class="kf-num kf-pop" style="font-size: 34px; padding: 2px 12px; border-radius: 12px; background: ${win ? (isHot ? '#FF4FB0' : '#57C29A') : (isHot ? '#3A1328' : '#C9C2B4')}; color: ${win ? '#1E130C' : (isHot ? '#E9C9DA' : '#3B2416')}; border: 3px solid #1E130C; animation-delay: ${(2.2 + i * 0.15).toFixed(2)}s">${E(pts)}</span></div>`;
    if (caught) { resLbl = `${KF.TON(sn)} ΒΡΗΚΑΝ ${d.catchers.length} ΣΤΟΥΣ ${voters}`; people = d.catchers.map((id, i) => chipP(pm[id] || sn, '+' + KF.fmt(200), true, i)).join(''); }
    else {
      resLbl = d.catchers.length ? `${KF.TON(sn)} ΒΡΗΚΑΝ ΜΟΝΟ ${d.catchers.length} · ΓΛΙΤΩΣΕ` : `ΚΑΝΕΙΣ ΔΕΝ ${KF.TON(sn)} ΕΠΙΑΣΕ · ΟΙ ΨΗΦΟΙ ΠΗΓΑΝ ΑΛΛΟΥ`;
      const top = Object.entries(d.tally || {}).filter(([id]) => id !== d.snitch).sort((a, b) => b[1] - a[1]).slice(0, 2);
      people = [chipP(sn, '+' + KF.fmt(d.pts), true, 0)].concat(d.catchers.slice(0, 3).map((id, i) => chipP(pm[id], '+200', true, i + 1))).concat(top.map(([id, n], i) => chipP(pm[id], n + (n === 1 ? ' ψήφος' : ' ψήφοι'), false, i + 4))).join('');
    }
    return root(S, `${bg(S)}
  ${!caught ? petals(8, 64, isHot) : ''}
  <span class="kf-lbl" style="position: absolute; left: 120px; top: 104px; font-size: 48px; color: ${isHot ? '#FFE3F1' : '#F7F3EA'}; text-shadow: ${isHot ? '0 0 12px #FF4FB0, 0 0 30px #FF2E7E' : '0 4px 0 #1E130C'}">Ο ΧΑΦΙΕΣ ΗΤΑΝ…</span>
  <div style="position: absolute; left: 110px; top: 330px; width: 260px; height: 430px; transform: rotate(-16deg)"><div class="kf-paper" style="width: 100%; height: 100%; border: 5px solid #1E130C; box-sizing: border-box; clip-path: polygon(0 0, 100% 0, 92% 10%, 100% 22%, 90% 35%, 98% 50%, 88% 63%, 97% 77%, 89% 90%, 96% 100%, 0 100%); padding: 18px; display: flex; flex-direction: column; gap: 12px"><span class="kf-num" style="font-size: 56px; color: #F1EBDD; background: #1E130C; padding: 4px 10px">ΚΑΦΕ</span><span style="height: 12px; background: #9A8F7C; width: 80%"></span><span style="height: 12px; background: #9A8F7C; width: 64%"></span><span style="height: 12px; background: #9A8F7C; width: 74%"></span><span style="height: 12px; background: #9A8F7C; width: 56%"></span></div></div>
  <div style="position: absolute; left: 640px; top: 330px; width: 260px; height: 430px; transform: rotate(14deg)"><div class="kf-paper" style="width: 100%; height: 100%; border: 5px solid #1E130C; box-sizing: border-box; clip-path: polygon(8% 0, 100% 0, 100% 100%, 4% 100%, 12% 88%, 3% 75%, 11% 62%, 2% 48%, 10% 34%, 2% 20%, 10% 9%); padding: 18px 18px 18px 40px; display: flex; flex-direction: column; gap: 12px"><span class="kf-num" style="font-size: 56px; color: #F1EBDD; background: #1E130C; padding: 4px 10px">ΝΕΑ</span><span style="height: 12px; background: #9A8F7C; width: 80%"></span><span style="height: 12px; background: #9A8F7C; width: 60%"></span><span style="height: 12px; background: #9A8F7C; width: 72%"></span></div></div>
  <div class="kf-pop" style="position: absolute; left: 345px; top: 380px; animation-delay: .3s">${av(sn, 320)}</div>
  <div class="kf-stamp" style="position: absolute; left: 0; width: 1000px; top: 730px; display: flex; justify-content: center; animation-delay: .6s">${nameSign(S, sn.name + '!', 960, 130)}</div>
  <div style="position: absolute; left: 560px; top: 400px; transform: rotate(-12deg)">
    ${caught
      ? `<span class="kf-stampbox kf-stamp" style="font-size: 70px; color: #A8412C; background: rgba(247,243,234,.88); animation-delay: 1s">${KF.isF(sn) ? 'ΤΣΑΚΩΘΗΚΕ!' : 'ΤΣΑΚΩΘΗΚΕ!'}</span>`
      : `<span class="kf-neontxt kf-flicker" style="font-family: 'Commissioner', sans-serif; font-style: normal; font-weight: 900; font-size: 92px; color: #FFF6C8; text-shadow: 0 0 8px #FFC94D, 0 0 24px #FFC94D, 0 0 60px #FF2E4D">ΓΛΙΤΩΣΕ!</span>`}
  </div>
  ${!caught ? `<div class="kf-shake" style="position: absolute; left: 300px; top: 900px; display: flex; gap: 40px; animation-delay: 1s">${icon('shards', 140)}${icon('shards', 120, 40)}${icon('plate', 110, -20)}</div>` : ''}
  <div style="position: absolute; left: 1010px; top: 150px; width: 810px; display: flex; flex-direction: column; gap: 22px">
    <div class="${isHot ? 'kf-hcard' : 'kf-card'}" style="background: ${isHot ? 'rgba(30,10,23,.92)' : '#F7F3EA'}; padding: 18px 26px; display: flex; flex-direction: column; gap: 6px">
      <span class="kf-lbl" style="font-size: 26px; color: ${isHot ? '#FF9BD2' : '#9A6B12'}">ΟΛΟΙ ΕΙΧΑΝ</span>
      <span style="font-weight: 800; font-size: 48px; line-height: 1.1; color: ${isHot ? '#FFF1F6' : '#1E130C'}">${E(d.question)}</span>
    </div>
    <div class="${isHot ? 'kf-hcard' : 'kf-card'} kf-rise" style="background: ${isHot ? 'rgba(74,12,38,.95)' : '#FFF1C9'}; padding: 18px 26px; display: flex; align-items: center; gap: 22px; animation-delay: 1.4s">
      <div style="flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0">
        <span class="kf-lbl" style="font-size: 26px; color: ${isHot ? '#FF9BD2' : '#9A6B12'}">${KF.art(sn)} ${E(KF.up(sn.name))} ΕΙΧΕ</span>
        <span style="font-weight: 800; font-size: 52px; line-height: 1.1; color: ${isHot ? '#FFF1F6' : '#1E130C'}">${E(df.pre)}<span style="background: ${isHot ? '#FF4FB0' : '#E3A92B'}; color: #1E130C; padding: 0 10px; border-radius: 8px">${E(df.mid)}</span>${E(df.suf)}</span>
      </div>
      <div style="display: flex; flex-direction: column; align-items: center; max-width: 300px"><span class="kf-lbl" style="font-size: 22px; color: ${isHot ? '#FF9BD2' : '#9A6B12'}">ΕΓΡΑΨΕ</span><span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 900; font-size: ${Math.min(fitSize(d.snitchAnswer, 110, 64, 44, 34), Math.max(34, Math.floor(300 / (Math.max(...String(d.snitchAnswer || '—').split(/\s+/).map((w) => w.length), 1) * 0.58))))}px; line-height: 1; text-align: center; color: ${isHot ? '#FFC94D' : '#1B4F9C'}; overflow-wrap: anywhere">${E(d.snitchAnswer || '—')}</span></div>
    </div>
    <div class="${isHot ? 'kf-hcard' : 'kf-card'} kf-rise" style="background: ${isHot ? 'rgba(30,10,23,.92)' : '#F7F3EA'}; padding: 18px 26px; display: flex; flex-direction: column; gap: 12px; animation-delay: 1.9s; color: ${isHot ? '#FFF1F6' : '#1E130C'}">
      <span class="kf-lbl" style="font-size: 28px; color: ${isHot ? '#FF9BD2' : '#9A6B12'}">${E(resLbl)}</span>
      <div style="display: flex; flex-wrap: wrap; gap: 14px 18px">${people || '<span style="font-weight: 700; font-size: 30px">Κανείς δεν ψήφισε.</span>'}</div>
    </div>
  </div>`);
  };

  // ---------- H07a Παροιμίες: μονομαχία ----------
  const duelSide = (S, side, x, d, result) => {
    const isA = side === 'a'; const pm = P(S);
    const text = isA ? d.a.text : d.b.text; const v = isA ? d.va : d.vb;
    const color = isA ? '#1B4F9C' : '#C8553D';
    let foot = '';
    if (result) {
      const aid = isA ? d.authorA : d.authorB; const pts = isA ? d.ptsA : d.ptsB; const au = aid ? pm[aid] : null;
      foot = `<div style="display: flex; align-items: center; gap: 14px">
        <div class="kf-pop" style="animation-delay: .6s">${au ? av(au, 84) : `<span style="display: flex; width: 84px; height: 84px; border-radius: 50%; border: 4px solid #1E130C; background: #FFF1C9; align-items: center; justify-content: center">${icon('cup', 64)}</span>`}</div>
        <div style="display: flex; flex-direction: column"><span class="kf-lbl" style="font-size: 22px; color: #5B4636">${au ? 'ΤΟ ΕΓΡΑΨΕ' : 'Η ΑΛΗΘΙΝΗ ΠΑΡΟΙΜΙΑ'}</span><span style="font-weight: 900; font-size: 40px; line-height: 1">${au ? E(au.name) : 'Κυρ-Παντελής'}</span></div>
        ${pts ? `<span class="kf-num kf-pop" style="margin-left: auto; font-size: 40px; padding: 6px 16px; border-radius: 16px; border: 5px solid #1E130C; background: #57C29A; animation-delay: 1.2s">+${KF.fmt(pts)}</span>` : ''}
      </div>`;
    }
    return `<div class="kf-card ${result ? '' : 'kf-rise'}" style="position: absolute; left: ${x}px; top: 320px; width: 780px; height: 600px; background: #F7F3EA; padding: 28px 34px; display: flex; flex-direction: column; gap: 18px; color: #1E130C; animation-delay: ${isA ? 0 : 0.2}s; ${result && result.lost ? 'opacity: .55; filter: grayscale(.7); transform: translateY(30px) scale(.97);' : ''} ${result && result.won ? 'transform: scale(1.03); outline: 8px solid #F5C04A; outline-offset: 6px;' : ''}">
      <div style="display: flex; align-items: center; justify-content: space-between"><span class="kf-num" style="width: 104px; height: 104px; border-radius: 50%; border: 6px solid #1E130C; background: ${color}; color: #F7F3EA; display: flex; align-items: center; justify-content: center; font-size: 72px; box-shadow: 0 6px 0 #1E130C">${isA ? 'A' : 'B'}</span>${result ? `<span class="kf-num" style="font-size: 72px; color: ${result.won ? '#2E7A5A' : '#5B4636'}">${v} ${v === 1 ? 'ΨΗΦΟΣ' : 'ΨΗΦΟΙ'}</span>` : ''}</div>
      <span style="flex: 1; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${fitSize(text, 72, 72, 64, 52)}px; line-height: 1.12; overflow-wrap: anywhere">${E(text)}</span>
      ${result ? foot : `<div style="display: flex; align-items: flex-end; gap: 18px">${plateStack(Math.min(v, 10), 190, '#1B4F9C', 0)}<span class="kf-num" style="font-size: 80px">${v}</span><span class="kf-lbl" style="font-size: 28px; margin-bottom: 12px">${v === 1 ? 'ΠΙΑΤΟ' : 'ΠΙΑΤΑ'}</span></div>`}
    </div>`;
  };
  const startBoard = (S, text, top, w, h, fs) => `<div class="kf-sway" style="position: absolute; left: ${(1920 - w) / 2}px; top: ${top}px; width: ${w}px; transform-origin: 50% -60px">
    <div style="position: absolute; left: 150px; top: -40px; width: 6px; height: 46px; background: #1E130C"></div><div style="position: absolute; right: 150px; top: -40px; width: 6px; height: 46px; background: #1E130C"></div>
    <div class="kf-card kf-wood" style="height: ${h}px; display: flex; align-items: center; justify-content: center; padding: 0 30px"><span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 900; font-size: ${fs}px; line-height: 1; text-align: center; color: #F7F3EA; -webkit-text-stroke: 4px #1E130C; paint-order: stroke fill; text-shadow: 5px 6px 0 #1E130C">${E(text)}</span></div></div>`;
  H.pr_duel = (S) => {
    const d = S.p; const tot = d.va + d.vb;
    return root(S, `${bg(S)}
  <div style="position: absolute; left: 110px; top: 110px">${chip(S, `ΜΟΝΟΜΑΧΙΑ ${d.idx} ΑΠΟ ${d.count}`, '#5A7330', '#F7F3EA')}</div>
  ${startBoard(S, d.start, 80, 1000, 170, fitSize(d.start, 100, 100, 72, 56))}
  ${duelSide(S, 'a', 60, d)}${duelSide(S, 'b', 1080, d)}
  <div class="kf-pulse" style="position: absolute; left: 860px; top: 520px; width: 200px; height: 200px; border-radius: 50%; border: 8px solid #1E130C; background: #E3A92B; box-sizing: border-box; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 0 #1E130C"><span class="kf-sign" style="font-size: 110px">Ή</span></div>
  <div style="position: absolute; left: 870px; top: 820px">${timer(S, 180)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 1018px; text-align: center">${lbl(`${tot} / ${d.eligible} ΨΗΦΙΣΑΝ · ΟΙ ΔΥΟ ΣΥΓΓΡΑΦΕΙΣ ΔΕΝ ΨΗΦΙΖΟΥΝ`, 30)}</div>`);
  };

  // ---------- H07b Αποτέλεσμα / ΣΚΟΥΠΑ ----------
  H.pr_result = (S) => {
    const d = S.p; const tie = d.va === d.vb;
    const winA = d.va > d.vb, winB = d.vb > d.va;
    const head = d.skoupa
      ? `<div class="kf-stamp" style="position: absolute; left: 0; right: 0; top: 196px; display: flex; justify-content: center; z-index: 3; animation-delay: .5s"><span style="font-family: 'Commissioner', sans-serif; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 140px; line-height: 1; background: linear-gradient(180deg, #FFF6C8 0%, #F5C04A 46%, #A8661B 54%, #FFE08A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 5px #1E130C; filter: drop-shadow(8px 10px 0 #C8553D) drop-shadow(6px 6px 0 #1E130C)">ΣΚΟΥΠΑ! +500</span></div>`
      : `<div class="kf-stamp" style="position: absolute; left: 0; right: 0; top: 214px; display: flex; justify-content: center; z-index: 3">${sign(S, tie ? 'Ισοπαλία!' : `Κέρδισε το ${winA ? 'A' : 'B'}!`, 90)}</div>`;
    return root(S, `${bg(S)}
  ${d.skoupa ? petals(8, 60) : ''}
  ${startBoard(S, d.start, 70, 1000, 130, fitSize(d.start, 72, 64, 52, 44))}
  ${head}
  ${duelSide(S, 'a', 60, d, { won: winA, lost: winB })}${duelSide(S, 'b', 1080, d, { won: winB, lost: winA })}
  ${d.skoupa ? `<div class="kf-wiggle" style="position: absolute; left: ${d.skoupa === 'a' ? 1500 : 60}px; top: 700px">${icon('broom', 300)}</div>` : ''}`);
  };

  // ---------- H08a Κατηγορητήριο ----------
  H.dk_charge = (S) => {
    const voted = S.p.voted || [];
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 150px; top: 130px; width: 1100px; height: 800px; transform: rotate(-1.5deg)">
    <div class="kf-paper kf-drop" style="width: 100%; height: 100%; box-sizing: border-box; border: 6px solid #1E130C; box-shadow: 0 14px 0 #1E130C, 0 30px 70px rgba(0,0,0,.35); padding: 46px 60px; display: flex; flex-direction: column; gap: 18px; background-image: repeating-linear-gradient(180deg, rgba(27,79,156,0) 0 63px, rgba(27,79,156,.18) 63px 65px), linear-gradient(180deg, #FBF7EC, #F0E6D0); position: relative; color: #1E130C">
      <span style="position: absolute; top: -18px; left: 50%; margin-left: -18px; width: 36px; height: 36px; border-radius: 50%; background: #C8553D; border: 5px solid #1E130C; box-sizing: border-box"></span>
      <div style="display: flex; align-items: center; justify-content: space-between">
        <div style="display: flex; flex-direction: column; gap: 4px"><span class="kf-num" style="font-size: 76px; letter-spacing: 10px">ΚΑΤΗΓΟΡΗΤΗΡΙΟ</span><span class="kf-lbl" style="font-size: 32px; color: #5B4636">ΥΠΟΘΕΣΗ ΑΡ. ${S.round.n} · ΕΔΡΑ: ΤΟ ΚΑΦΕΝΕΙΟ</span></div>
        ${icon('diki', 150)}
      </div>
      <span style="height: 5px; background: #1E130C"></span>
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${fitSize('Κατηγορείται ότι ' + S.p.charge, 82, 82, 82, 70)}px; line-height: 1.12; flex: 1">Κατηγορείται ότι ${E(S.p.charge)}</span>
      <div style="display: flex; align-items: flex-end; gap: 20px"><span style="font-weight: 700; font-size: 36px">Ο κατηγορούμενος:</span><span style="flex: 1; border-bottom: 5px dashed #1E130C; height: 40px; position: relative"><span class="kf-num" style="position: absolute; left: 20px; bottom: 2px; font-size: 52px; color: #A8412C">;</span></span></div>
    </div>
    <div style="position: absolute; right: 40px; bottom: 150px; transform: rotate(-10deg)"><span class="kf-stampbox kf-stamp" style="font-size: 44px; color: #A8412C; animation-delay: .8s">ΚΑΤΕΠΕΙΓΟΝ</span></div>
    <div style="position: absolute; left: -40px; bottom: 40px; transform: rotate(-18deg)"><div class="kf-stamp" style="width: 170px; height: 170px; box-sizing: border-box; border-radius: 50%; border: 8px double #1B4F9C; color: #1B4F9C; display: flex; align-items: center; justify-content: center; text-align: center; opacity: .85; animation-delay: 1s"><span class="kf-lbl" style="font-size: 26px; line-height: 1.1">ΚΑΦΕ<br>ΝΕΙΟ<br>★</span></div></div>
  </div>
  <div style="position: absolute; left: 1330px; top: 110px; width: 500px; display: flex; flex-direction: column; align-items: center; gap: 22px">
    ${timer(S, 280)}
    ${sign(S, 'Ψηφίστε κρυφά!', 64, 'text-align: center; line-height: 1.05')}
    <span style="font-weight: 800; font-size: 38px; text-align: center; line-height: 1.15; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">Ποιος από την παρέα το κάνει αυτό;</span>
    <div class="kf-card" style="background: #F7F3EA; padding: 16px 18px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; align-self: stretch">
      ${S.players.map((p) => { const ok = voted.includes(p.id); return `<div data-key="${p.id}" style="position: relative; display: flex; justify-content: center">${av(p, S.players.length > 10 ? 54 : 76, !ok)}${ok ? `<div class="kf-pop" style="position: absolute; right: -6px; bottom: -6px">${icon('check', S.players.length > 10 ? 26 : 36)}</div>` : ''}</div>`; }).join('')}
    </div>
    ${lbl(`${voted.length} / ${S.players.filter((p) => p.connected).length} ΨΗΦΙΣΑΝ · ΚΑΝΕΙΣ ΔΕΝ ΒΛΕΠΕΙ ΤΙ`, 30)}
  </div>`);
  };

  // ---------- Η Δίκη: προβολέας στον κατηγορούμενο, οι μάρτυρες γράφουν ----------
  const spotBg = (S) => `<div style="position: absolute; inset: 0; opacity: .35">${C.Backdrop({ mode: S.mode, burst: false })}</div>
  <div style="position: absolute; inset: 0; background: radial-gradient(ellipse 700px 900px at 50% 40%, rgba(6,16,12,0), rgba(6,16,12,.85) 70%)"></div>
  <div class="kf-spot" style="position: absolute; left: 560px; top: -40px; width: 800px; height: 1000px; clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); background: linear-gradient(180deg, rgba(255,244,200,.55), rgba(255,236,170,.18))"></div>
  <div class="kf-spot" style="position: absolute; left: 610px; top: 820px; width: 700px; height: 150px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,240,190,.7), rgba(255,240,190,0))"></div>`;
  const chargePaper = (S, w, fs) => `<div class="kf-paper" style="width: ${w}px; box-sizing: border-box; border: 5px solid #1E130C; border-radius: 12px; padding: 16px 20px; color: #1E130C; transform: rotate(-2deg); box-shadow: 0 8px 0 #1E130C">
      <span class="kf-lbl" style="font-size: 22px; color: #A8412C">ΚΑΤΗΓΟΡΕΙΤΑΙ ΟΤΙ</span>
      <p style="margin: 4px 0 0; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${fs || 36}px; line-height: 1.15">${E(S.p.charge)}</p></div>`;
  H.dk_write = (S) => {
    const pm = P(S); const a = pm[S.p.accused] || { name: '?', kind: 'briki', color: '#999' };
    const wit = (S.p.witnesses || []).map((id) => pm[id]).filter(Boolean); const done = S.p.written || [];
    const writers = [a].concat(wit);
    return root(S, `${spotBg(S)}
  <div style="position: absolute; left: 0; right: 0; top: 100px; display: flex; justify-content: center; align-items: center; gap: 20px">
    <span class="kf-stampbox" style="font-size: 48px; color: #F4B3A3">${KF.isF(a) ? 'ΚΑΤΗΓΟΡΟΥΜΕΝΗ' : 'ΚΑΤΗΓΟΡΟΥΜΕΝΟΣ'}</span>
    <span class="kf-num" style="font-size: 40px; padding: 6px 16px; border-radius: 14px; background: #A8412C; border: 4px solid #1E130C">${S.p.chargeCount || 0} ${S.p.chargeCount === 1 ? 'ΨΗΦΟΣ' : 'ΨΗΦΟΙ'}</span>
  </div>
  <div class="kf-pop" style="position: absolute; left: 790px; top: 380px">${av(a, 340)}</div>
  <div style="position: absolute; left: 0; right: 0; top: 750px; display: flex; justify-content: center; z-index: 2">${nameSign(S, a.name, 580, 120)}</div>
  <div style="position: absolute; left: 110px; top: 300px; width: 580px; display: flex; flex-direction: column; gap: 20px">
    <span class="kf-wiggle" style="display: inline-block">${sign(S, 'Μάρτυρες!', 104)}</span>
    <span style="font-weight: 800; font-size: 38px; line-height: 1.18">Οι μάρτυρες γράφουν τι είδαν. ${E(KF.art(a))} ${E(a.name)} γράφει τη δικαιολογία ${KF.isF(a) ? 'της' : 'του'}.</span>
    ${chargePaper(S, 560, 34)}
  </div>
  <div style="position: absolute; left: 1400px; top: 330px; display: flex; flex-direction: column; align-items: center; gap: 14px">
    ${timer(S, 380)}
    <span class="kf-lbl" style="font-size: 32px; color: #F5C04A">${done.length} / ${writers.length} ΕΓΡΑΨΑΝ</span>
  </div>
  <div style="position: absolute; left: 0; right: 0; bottom: 30px; display: flex; justify-content: center; align-items: center; gap: 18px">
    <span class="kf-lbl" style="font-size: 30px; color: #C9C2B4; margin-right: 6px">ΜΑΡΤΥΡΕΣ ΚΑΤΗΓΟΡΙΑΣ</span>
    ${wit.map((p) => `<div data-key="${p.id}" style="position: relative; display: flex; align-items: center; gap: 10px">${av(p, 64, !done.includes(p.id))}<span style="font-weight: 800; font-size: 28px">${E(p.name)}</span>${done.includes(p.id) ? `<div class="kf-pop" style="position: absolute; left: 40px; bottom: -6px">${icon('check', 30)}</div>` : ''}</div>`).join('')}
  </div>`, 'color: #F7F3EA; background: #06100C;');
  };

  // ---------- Η Δίκη: ψήφος στην καλύτερη ατάκα ----------
  const lineCard = (S, l, i, opts) => {
    const o = opts || {}; const ex = l.kind === 'excuse'; const c = ex ? '#1B4F9C' : '#A8412C';
    return `<div data-key="${l.key}" class="kf-card kf-rise" style="position: relative; background: #F7F3EA; color: #1E130C; border-top: 18px solid ${c}; padding: ${o.pad || '20px 26px 22px'}; display: flex; flex-direction: column; gap: 8px; ${o.center ? 'justify-content: center;' : ''} animation-delay: ${(0.15 + i * 0.12).toFixed(2)}s; ${o.win ? 'outline: 8px solid #F5C04A; outline-offset: 4px;' : ''} ${o.dim ? 'opacity: .62;' : ''}">
      <span class="kf-lbl" style="font-size: ${o.lbl || 24}px; letter-spacing: 2px; color: ${c}">${ex ? 'ΔΙΚΑΙΟΛΟΓΙΑ' : 'ΜΑΡΤΥΡΙΑ'}</span>
      <p style="margin: 0; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${o.fs || (l.text.length > 70 ? 34 : l.text.length > 40 ? 40 : 46)}px; line-height: 1.12; overflow-wrap: anywhere">«${E(l.text)}»</p>
      ${o.foot || ''}</div>`;
  };
  H.dk_vote = (S) => {
    const pm = P(S); const a = pm[S.p.accused] || { name: '?', kind: 'briki', color: '#999' };
    const lines = S.p.lines || []; const voted = S.p.voted || [];
    const jury = S.players.filter((p) => p.id !== a.id);
    const cols = lines.length > 2 ? 2 : lines.length;
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 110px; top: 80px; display: flex; align-items: center; gap: 22px">${av(a, 120)}<div style="display: flex; flex-direction: column; gap: 6px"><h1 style="margin: 0">${sign(S, 'Ποια ατάκα κερδίζει;', 84)}</h1><span style="align-self: flex-start; font-weight: 800; font-size: 30px; padding: 4px 14px; border-radius: 12px; color: ${hot(S) ? '#FFF1F6' : '#1E130C'}; background: ${hot(S) ? 'rgba(20,6,15,.75)' : 'rgba(247,243,234,.9)'}">Αν κερδίσει η δικαιολογία: ${E(KF.art(a))} ${E(a.name)} αθώ${KF.isF(a) ? 'α' : 'ος'}. Αν κερδίσει μαρτυρία: ένοχ${KF.isF(a) ? 'η' : 'ος'}.</span></div></div>
  <div style="position: absolute; right: 90px; top: 50px">${timer(S, 230)}</div>
  <div style="position: absolute; left: 110px; right: 110px; top: 290px; bottom: 150px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 34px 40px">
    ${lines.map((l, i) => lineCard(S, l, i, { center: true, fs: lines.length > 2 ? (l.text.length > 70 ? 36 : l.text.length > 40 ? 42 : 50) : (l.text.length > 70 ? 44 : 54) })).join('')}
  </div>
  <div style="position: absolute; left: 0; right: 0; bottom: 34px; display: flex; justify-content: center; align-items: center; gap: 14px">
    <span class="kf-lbl" style="font-size: 30px; color: ${hot(S) ? '#E9C9DA' : '#1E130C'}; margin-right: 10px">${voted.length} / ${jury.filter((p) => p.connected).length} ΨΗΦΙΣΑΝ</span>
    ${jury.map((p) => `<div data-key="${p.id}" style="position: relative">${av(p, 56, !voted.includes(p.id))}${voted.includes(p.id) ? `<div class="kf-pop" style="position: absolute; right: -6px; bottom: -6px">${icon('check', 26)}</div>` : ''}</div>`).join('')}
  </div>`);
  };

  // ---------- Η Δίκη: ετυμηγορία ----------
  H.dk_result = (S) => {
    const pm = P(S); const d = S.p; const a = pm[d.accused] || { name: '?', kind: 'briki', color: '#999' };
    const f = KF.isF(a); const G = f ? 'ΕΝΟΧΗ' : 'ΕΝΟΧΟΣ', I = f ? 'ΑΘΩΑ' : 'ΑΘΩΟΣ';
    const lines = (d.lines || []).slice().sort((x, y) => (y.votes || []).length - (x.votes || []).length);
    const win = d.win || [];
    const n = lines.length; const fs = n > 3 ? 26 : 30;
    return root(S, `${bg(S)}
  <div class="kf-shake" style="position: absolute; inset: 0; animation-delay: .9s">
    <div style="position: absolute; left: 380px; top: 110px">${av(a, 280)}</div>
    <div style="position: absolute; left: 110px; width: 880px; top: 455px; z-index: 2; display: flex; justify-content: center">${nameSign(S, a.name, 860, 100)}</div>
    <div style="position: absolute; left: 90px; top: 300px; transform: rotate(-12deg); z-index: 1"><span class="kf-stampbox kf-stamp" style="font-size: 110px; color: ${d.guilty ? '#A8412C' : '#1B4F9C'}; background: rgba(247,243,234,.86); animation-delay: .8s">${d.guilty ? G : I}</span></div>
  </div>
  <div class="kf-card kf-pop" style="position: absolute; left: 110px; top: 610px; width: 880px; height: 380px; box-sizing: border-box; padding: 34px 40px; display: flex; flex-direction: column; gap: 14px; animation-delay: 1.5s; color: #1E130C; background: ${d.guilty ? '#F7F3EA' : '#DDF2E8'}; outline: 8px solid ${d.guilty ? '#C8553D' : '#2E7A5A'}; outline-offset: -22px">
    ${d.guilty
      ? `<div style="display: flex; align-items: center; justify-content: space-between"><span class="kf-sign" style="font-size: 78px">ΠΟΙΝΗ</span>${icon('cup', 96)}</div>
         <p style="margin: 0; font-weight: 800; font-size: ${fitSize(d.penalty, 44, 44, 40, 34)}px; line-height: 1.15">${E(d.penalty)}</p>`
      : `<div style="display: flex; align-items: center; justify-content: space-between"><span class="kf-sign" style="font-size: 70px; text-shadow: 6px 7px 0 #2E7A5A, 11px 13px 0 #1E130C">ΕΛΕΥΘΕΡ${f ? 'Η' : 'ΟΣ'}!</span>${icon('carnation', 96)}</div>
         <p style="margin: 0; font-weight: 800; font-size: 42px; line-height: 1.15">Η δικαιολογία ${f ? 'της' : 'του'} τους έπεισε. Καθαρ${f ? 'ή' : 'ός'} σαν το κρύσταλλο.</p>
         <span class="kf-num" style="font-size: 54px; color: #2E7A5A">+${KF.fmt(d.acquitPts)}</span>`}
  </div>
  <div style="position: absolute; left: 1060px; right: 90px; top: 110px; bottom: 60px; display: flex; flex-direction: column; justify-content: center; gap: ${n > 3 ? 18 : 26}px">
    ${lines.map((l, i) => { const w = pm[l.id]; const vs = (l.votes || []).map((v) => pm[v]).filter(Boolean); const isWin = win.includes(l.key);
      return lineCard(S, l, i, { win: isWin, dim: !isWin && win.length > 0, pad: '14px 22px 16px', lbl: 20, fs: l.text.length > 70 ? fs - 4 : fs, foot: `<div style="display: flex; align-items: center; gap: 10px; margin-top: 2px">${w ? av(w, 44) : ''}<span style="font-weight: 800; font-size: 26px; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${w ? E(w.name) : ''}</span><div style="display: flex; gap: 4px">${vs.map((v) => `<div class="kf-drop">${av(v, 32)}</div>`).join('')}</div><span class="kf-num" style="font-size: 34px; color: ${l.kind === 'excuse' ? '#1B4F9C' : '#A8412C'}">${vs.length} ${vs.length === 1 ? 'ΨΗΦΟΣ' : 'ΨΗΦΟΙ'}</span>${isWin && l.kind === 'witness' ? `<span class="kf-num" style="font-size: 26px; padding: 0 10px; border-radius: 10px; background: #F5C04A; border: 3px solid #1E130C">+${d.witnessPts}</span>` : ''}</div>` }); }).join('')}
  </div>`);
  };

  // ---------- H09a Κουτσομπολιό: ποιος το έγραψε; ----------
  const gossipCard = (S, text, top, h, fs, clip) => `
  <svg viewBox="0 0 1920 120" width="1920" height="120" style="position: absolute; left: 0; top: ${top - 50}px" aria-hidden="true"><path d="M-10 30 Q960 110 1930 20" fill="none" stroke="#1E130C" stroke-width="5"/></svg>
  <div class="kf-sway" style="position: absolute; left: 230px; top: ${top}px; width: 1160px; transform-origin: 50% -20px">
    <div class="kf-paper" style="border: 6px solid #1E130C; border-radius: 8px; box-shadow: 0 14px 0 #1E130C; height: ${h}px; display: flex; align-items: center; justify-content: center; padding: 0 50px">
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 900; font-size: ${fs}px; line-height: 1.05; text-align: center; color: #1B4F9C; overflow-wrap: anywhere">«${E(text)}»</span>
    </div>
    <span style="position: absolute; left: 180px; top: -34px; width: 26px; height: 74px; border-radius: 6px; background: #E3A92B; border: 5px solid #1E130C; box-sizing: border-box"></span>
    <span style="position: absolute; right: 180px; top: -38px; width: 26px; height: 74px; border-radius: 6px; background: #57C29A; border: 5px solid #1E130C; box-sizing: border-box"></span>
  </div>`;
  H.ks_guess = (S) => {
    const d = S.p; const g = d.guessed || [];
    const elig = S.players.filter((p) => p.connected);
    return root(S, `${bg(S, false)}
  <div class="kf-sway" style="position: absolute; left: 1440px; top: 70px; transform-origin: 50% 100%">${icon('koutso', 410)}</div>
  <div class="kf-card kf-marble" style="position: absolute; left: 110px; top: 100px; width: 1280px; padding: 18px 30px; display: flex; flex-direction: column; gap: 6px; color: #1E130C">
    <span class="kf-lbl" style="font-size: 28px; color: #B8336A">ΚΟΥΤΣΟΜΠΟΛΙΟ · ${d.idx} ΑΠΟ ${d.count}</span>
    <span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${fitSize(d.prompt, 64, 64, 64, 54)}px; line-height: 1.05">${E(d.prompt)}</span>
  </div>
  ${gossipCard(S, d.text, 380, 330, fitSize(d.text, 112, 104, 84, 64))}
  <div style="position: absolute; left: 110px; top: 790px"><span class="kf-wiggle" style="display: inline-block">${sign(S, 'Ποιος το έγραψε;', 120)}</span></div>
  <div style="position: absolute; left: 1520px; top: 600px">${timer(S, 280)}</div>
  <div style="position: absolute; left: 110px; top: 975px; display: flex; align-items: center; gap: 12px">
    ${lbl(`${g.length} / ${Math.max(0, elig.length - 1)} ΜΑΝΤΕΨΑΝ`, 32, '#F7F3EA', 'margin-right: 8px')}
    ${S.players.map((p) => { const ok = g.includes(p.id); return `<div data-key="${p.id}" style="position: relative">${av(p, 62, !ok)}${ok ? `<div class="kf-pop" style="position: absolute; right: -6px; bottom: -6px">${icon('check', 30)}</div>` : ''}</div>`; }).join('')}
  </div>`);
  };

  // ---------- H09b Αποκάλυψη ----------
  H.ks_reveal = (S) => {
    const pm = P(S); const d = S.p; const a = pm[d.author] || { name: '?', kind: 'briki', color: '#999' };
    const right = (d.right || []).map((id) => pm[id]).filter(Boolean);
    const wrong = (d.wrong || []).map((id) => pm[id]).filter(Boolean);
    // με πολλή παρέα οι γραμμές μικραίνουν ώστε να χωράνε όλοι στην κάρτα
    const ra = Math.max(28, Math.min(72, Math.floor(520 / Math.max(1, right.length)) - 10)), rf = Math.round(Math.min(34, 14 + ra * 0.3)), rg = right.length > 6 ? 6 : 14;
    const wa = Math.max(28, Math.min(58, Math.floor(530 / Math.max(1, wrong.length)) - 8)), wf = Math.round(Math.min(32, 14 + wa * 0.32)), wg = wrong.length > 8 ? 4 : 10;
    return root(S, `${bg(S)}
  <div class="kf-wiggle" style="position: absolute; left: 90px; top: 60px">${icon('koutso', 230)}</div>
  <div class="kf-paper" style="position: absolute; left: 400px; top: 110px; width: 1120px; height: 180px; box-sizing: border-box; border: 6px solid #1E130C; border-radius: 8px; box-shadow: 0 12px 0 #1E130C; display: flex; align-items: center; justify-content: center; padding: 0 30px">
    <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 900; font-size: ${fitSize(d.text, 84, 76, 60, 46)}px; color: #1B4F9C; text-align: center; line-height: 1.05; overflow-wrap: anywhere; min-width: 0">«${E(d.text)}»</span>
  </div>
  <div style="position: absolute; left: 110px; top: 340px; width: 600px; display: flex; flex-direction: column; align-items: center; gap: 10px">
    <div class="kf-pop" style="animation-delay: .3s">${av(a, 270)}</div>
    ${lbl(`ΤΟ ΕΓΡΑΨΕ ${KF.art(a)}`, 32)}
    <span class="kf-stamp" style="display: inline-block; animation-delay: .6s">${nameSign(S, a.name + '!', 600, 130)}</span>
    ${d.fooledPts ? `<span class="kf-num kf-pop" style="font-size: 46px; padding: 8px 20px; border-radius: 18px; border: 5px solid #1E130C; background: #F5C04A; box-shadow: 0 7px 0 #1E130C; animation-delay: 1.8s">+${KF.fmt(d.fooledPts)} · ΞΕΓΕΛΑΣΕ ${wrong.length}</span>` : ''}
  </div>
  <div class="kf-card kf-rise" style="position: absolute; left: 770px; top: 340px; width: 420px; height: 650px; background: #DDF2E8; padding: 22px 26px; display: flex; flex-direction: column; gap: ${rg}px; animation-delay: .9s; color: #1E130C; overflow: hidden">
    <span class="kf-sign" style="font-size: 56px; -webkit-text-stroke: 4px #1E130C; text-shadow: 4px 5px 0 #2E9A73, 7px 9px 0 #1E130C">Το 'πιασαν</span>
    ${right.map((p) => `<div style="display: flex; align-items: center; gap: 14px">${av(p, ra)}<span style="font-weight: 800; font-size: ${rf}px; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span><span class="kf-num" style="font-size: ${Math.round(rf * 1.15)}px; color: #2E7A5A">+100</span></div>`).join('') || '<span style="font-weight: 700; font-size: 32px">Κανείς!</span>'}
  </div>
  <div class="kf-card kf-rise" style="position: absolute; left: 1220px; top: 340px; width: 600px; height: 650px; background: #FBE3DC; padding: 22px 26px; display: flex; flex-direction: column; gap: ${wg}px; animation-delay: 1.2s; color: #1E130C; overflow: hidden">
    <span class="kf-sign" style="font-size: 56px; -webkit-text-stroke: 4px #1E130C; text-shadow: 4px 5px 0 #C8553D, 7px 9px 0 #1E130C">Την πάτησαν</span>
    ${wrong.map((p) => { const gp = pm[(d.guesses || {})[p.id]]; return `<div style="display: flex; align-items: center; gap: 12px">${av(p, wa)}<span style="font-weight: 800; font-size: ${wf}px; width: 170px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(p.name)}</span><span class="kf-lbl" style="font-size: 22px; color: #5B4636">ΕΙΠΕ</span><span style="font-weight: 700; font-size: ${wf}px; color: #A8412C; white-space: nowrap">${E(gp ? KF.accName(gp) : '?')}</span></div>`; }).join('') || '<span style="font-weight: 700; font-size: 32px">Κανείς!</span>'}
  </div>`);
  };

  // ---------- H10 Βαθμολογία ----------
  // Ο Παντελής σχολιάζει: μια ατάκα για τον πρώτο και μια για τον τελευταίο, άλλη κάθε γύρο.
  const SL = {
    win: [
      '{W} κερνάει τον επόμενο γύρο.', '{W} πάει για δήμαρχος της γειτονιάς.', 'Μπράβο {σ} {w}, σαν τον πατέρα σου!',
      '{W} τα σαρώνει όλα, σαν σκούπα.', '{W} πίνει σήμερα δωρεάν… μόνο νερό.', 'Κρατήστε {τον} {w}, πετάει!',
      '{W} έχει τύχη βουνό σήμερα.', 'Βάλτε φωτογραφία {του} {w} στον τοίχο.', '{W}; Χρυσό χέρι, χρυσό μυαλό.',
      'Εκεί ψηλά {ο} {w}, σαν φτερό στον άνεμο.'
    ],
    lose: [
      '{L} πλένει τα πιάτα απόψε.', '{L} σφουγγαρίζει μετά το κλείσιμο.', '{L} πάει για ψωμί για όλους.',
      '{L} κουβαλάει τις καρέκλες μέσα.', '{L} καθαρίζει τα τασάκια.', '{L} ξεσκονίζει το τάβλι.',
      'Στο σκαμνάκι της ντροπής {ο} {l}.', '{L} βγάζει τα σκουπίδια απόψε.', '{L} σερβίρει τους φραπέδες.',
      '{L} ποτίζει τον βασιλικό, κάθε μέρα.', '{L} γυαλίζει τα μπρίκια.', 'Υπομονή {σ} {l}, έρχεται και η σειρά σου.'
    ],
    hotWin: ['{W} κερνάει γύρο σε όλο το μαγαζί!', '{W} ανεβαίνει στο πάλκο.', '{W} παίρνει όλα τα γαρίφαλα!', 'Για {τον} {w} σπάμε πιάτα!'],
    hotLose: ['{L} μαζεύει τα σπασμένα πιάτα.', '{L} πληρώνει τα γαρίφαλα.', '{L} ξενυχτάει στον λογαριασμό.', '{L} χορεύει μόνος στη μέση… για τιμωρία.']
  };
  const slFill = (t, p, up, lo) => {
    const f = KF.isF(p);
    return t.replace(up, KF.art(p) + ' ' + p.name).replace(lo, p.name)
      .replace('{ο}', f ? 'η' : 'ο').replace('{τον}', f ? 'την' : 'τον').replace('{του}', f ? 'της' : 'του').replace('{σ}', f ? 'κυρα-' : 'μάστορα')
      .replace('σαν τον πατέρα σου', f ? 'σαν τη μάνα σου' : 'σαν τον πατέρα σου').replace('μόνος', f ? 'μόνη' : 'μόνος');
  };
  KF.scoreLine = (S) => { const pm = {}; (S.players || []).forEach((p) => { pm[p.id] = p; }); return scoreLine({ ...S, round: { n: 11 } }, (S.p && S.p.standings) || [], pm); };
  const scoreLine = (S, st, pm) => {
    if (!st || st.length < 2) return '';
    const first = st[0], last = st[st.length - 1];
    const wP = first && first.score > 0 && pm[first.id], lP = last && last.rank > 1 && pm[last.id];
    const seed = (S.round && S.round.n || 0) * 7 + String(S.code || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const hot = S.mode === 'hot';
    const pick = (arr, k) => arr[(seed + k) % arr.length];
    const out = [];
    if (wP && st.filter((x) => x.rank === 1).length === 1) out.push(slFill(pick(hot ? SL.hotWin.concat(SL.win) : SL.win, 0), wP, '{W}', '{w}'));
    if (lP && st.length > 2 && lP !== wP) out.push(slFill(pick(hot ? SL.hotLose.concat(SL.lose) : SL.lose, 3), lP, '{L}', '{l}'));
    return out.join(' ');
  };
  H.scores = (S) => {
    const pm = P(S); const st = S.p.standings || [];
    const max = Math.max(100, ...st.map((s) => s.score));
    const unit = Math.max(100, Math.ceil(max / 16 / 100) * 100);
    const medal = ['#F5C04A', '#D9DDE0', '#D08A4E'];
    const last = st[st.length - 1]; const lastP = last && pm[last.id];
    const w = Math.min(150, Math.floor((1740 - 14 * (st.length - 1)) / Math.max(1, st.length)) - 10);
    return root(S, `${bg(S)}
  <div style="position: absolute; left: 110px; top: 80px; display: flex; flex-direction: column; align-items: flex-start; gap: 18px">
    <h1 style="margin: 0; line-height: 1">${sign(S, 'Ο Πίνακας', 110)}</h1>
    ${lbl(`ΜΕΤΑ ΤΟΝ ${S.round.n}Ο ΓΥΡΟ ΑΠΟ ${S.round.of} · 1 ΠΙΑΤΟ = ${KF.fmt(unit)}`, 34)}
  </div>
  ${scoreLine(S, st, pm) ? bubble(S, scoreLine(S, st, pm), 1150, 96, 520, 2.6).replace('font-size: 34px', 'font-size: 30px') : ''}
  ${panteli(S, 1690, 190, 210)}
  <div style="position: absolute; left: 90px; right: 90px; bottom: 40px; height: 760px; display: flex; justify-content: center; gap: 14px; align-items: flex-end">
    ${st.map((s, i) => { const p = pm[s.id]; if (!p) return ''; const mv = s.prev ? s.prev - s.rank : 0; const mvT = mv > 0 ? '▲' + mv : mv < 0 ? '▼' + (-mv) : '—'; return `
      <div data-key="${s.id}" class="${mv ? 'kf-slide' : ''}" style="--dx: ${(mv * (w + 34))}px; width: ${w + 20}px; display: flex; flex-direction: column; align-items: center; gap: 6px">
        ${s.rank === 1 && s.score > 0 ? `<div class="kf-bob">${icon('crown', 80)}</div>` : ''}
        <div style="display: flex; align-items: center; gap: 6px"><span class="kf-num" style="width: 52px; height: 52px; border-radius: 50%; border: 4px solid #1E130C; background: ${medal[s.rank - 1] || '#F7F3EA'}; color: #1E130C; display: flex; align-items: center; justify-content: center; font-size: 34px">${s.rank}</span><span class="kf-num" style="font-size: 26px; color: ${mv > 0 ? '#9ED3BE' : mv < 0 ? '#F4B3A3' : '#F7F3EA'}; text-shadow: 0 2px 0 #1E130C">${mvT}</span></div>
        <span class="kf-num" style="font-size: 44px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C"><span data-static class="kf-count" data-from="${s.score - (s.delta || 0)}" data-to="${s.score}" data-delay="${(0.9 + i * 0.05).toFixed(2)}">${KF.fmt(s.score - (s.delta || 0))}</span></span>
        ${s.delta ? `<span class="kf-num kf-pop" style="font-size: 26px; padding: 0 10px; border-radius: 10px; background: #57C29A; border: 3px solid #1E130C; color: #1E130C; animation-delay: ${(1 + i * 0.1).toFixed(1)}s">+${KF.fmt(s.delta)}</span>` : ''}
        <div style="padding-top: 16px">${plateStack(Math.round(s.score / unit), w, '#1B4F9C', i * 0.05)}</div>
        ${av(p, 96)}
        <span style="font-weight: 800; font-size: ${fitName(p.name, w + 16, 30, 0.6)}px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: ${w + 20}px">${E(p.name)}</span>
      </div>`; }).join('')}
  </div>`);
  };

  // ---------- H11 Τελικό ----------
  const AW = KF.AW;
  H.final = (S) => {
    const pm = P(S); const isHot = hot(S); const st = S.p.standings || [];
    const w = st[0] && pm[st[0].id]; const s2 = st[1] && pm[st[1].id]; const s3 = st[2] && pm[st[2].id];
    const awards = (S.p.awards || []).map((a, i) => { const p = pm[a.id]; const def = AW[a.key]; return p && def ? { p, t: KF.isF(p) ? def.f : def.m, why: def.why(a, p), i: def.i, d: (1.8 + i * 0.4).toFixed(1) } : null; }).filter(Boolean);
    const title = w ? (KF.isF(w) ? 'Η Πρώτη του Καφενείου' : 'Ο Πρώτος του Καφενείου') : '';
    const kinds = isHot ? ['carnation', 'shards', 'carnation', 'plate', 'carnation'] : ['carnation', 'crown', 'carnation', 'cup', 'carnation'];
    const fg = isHot ? '#FFF1F6' : '#F7F3EA';
    // κομφετί: ίδιο σε κάθε ανανέωση (ψευδοτυχαίο ανά θέση), ξεκινάει με το τύμπανο
    const CC = isHot ? ['#FF4FB0', '#F5C04A', '#FFF1F6', '#B8336A', '#9ED3BE'] : ['#F5C04A', '#E0603D', '#57C29A', '#2F6FD0', '#F08AA8', '#F7F3EA'];
    const rnd = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const confetti = Array.from({ length: 70 }, (_, k) => `<span class="kf-conf" style="left: ${Math.round(rnd(k + 1) * 1900)}px; background: ${CC[k % CC.length]}; --cx: ${Math.round((rnd(k + 7) - 0.5) * 300)}px; --cr: ${Math.round(360 + rnd(k + 3) * 900)}deg; --cd: ${(3.2 + rnd(k + 5) * 2.6).toFixed(2)}s; --cdl: ${(1.7 + rnd(k + 9) * 3.5).toFixed(2)}s; transform: translate3d(0,-80px,0); width: ${12 + Math.round(rnd(k + 11) * 10)}px; height: ${18 + Math.round(rnd(k + 13) * 14)}px"></span>`).join('');
    return root(S, `${bg(S)}
  <div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; overflow: hidden">${confetti}</div>
  <div class="kf-spot" style="position: absolute; left: 260px; top: -40px; width: 700px; height: 900px; clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); background: ${isHot ? 'linear-gradient(180deg, rgba(255,79,176,.45), rgba(255,79,176,.08))' : 'linear-gradient(180deg, rgba(255,244,200,.6), rgba(255,236,170,.1))'}"></div>
  ${[80, 260, 470, 690, 860, 1040, 1180, 1420, 1650, 1820].map((x, i) => `<div class="kf-fall" style="position: absolute; left: ${x}px; top: 0; animation-delay: ${(-i * 0.7).toFixed(1)}s; animation-duration: ${5 + (i % 4)}s">${icon(kinds[i % 5], 48 + (i % 3) * 14)}</div>`).join('')}
  <div style="position: absolute; left: 60px; width: 1100px; top: 96px; display: flex; justify-content: center">
    <h1 class="${isHot ? 'kf-neontxt kf-neon' : 'kf-sign kf-stamp'}" style="margin: 0; font-size: ${isHot ? 100 : 92}px">${E(title)}</h1>
  </div>
  ${s2 ? `<div style="position: absolute; left: 120px; top: 530px; display: flex; flex-direction: column; align-items: center; gap: 4px">${av(s2, 150)}<span class="kf-num" style="font-size: 40px; padding: 2px 14px; border-radius: 12px; border: 4px solid #1E130C; background: #D9DDE0; color: #1E130C">2 · ${E(s2.name)}</span><span class="kf-num" style="font-size: 34px; color: ${fg}; text-shadow: 0 3px 0 #1E130C">${KF.fmt(st[1].score)}</span></div>` : ''}
  ${s3 ? `<div style="position: absolute; left: 920px; top: 560px; display: flex; flex-direction: column; align-items: center; gap: 4px">${av(s3, 140)}<span class="kf-num" style="font-size: 40px; padding: 2px 14px; border-radius: 12px; border: 4px solid #1E130C; background: #D08A4E; color: #1E130C">3 · ${E(s3.name)}</span><span class="kf-num" style="font-size: 34px; color: ${fg}; text-shadow: 0 3px 0 #1E130C">${KF.fmt(st[2].score)}</span></div>` : ''}
  ${w ? `<div class="kf-rise" style="position: absolute; left: 330px; top: 300px; width: 560px; height: 520px">
    <div class="kf-drop" style="position: absolute; left: 200px; top: 0; z-index: 2; animation-delay: 1.2s">${icon('crown', 160)}</div>
    <div style="position: absolute; left: 130px; top: 110px">${av(w, 300)}</div>
    <div style="position: absolute; left: 0; top: 400px; width: 560px; height: 90px; box-sizing: border-box; border-radius: 50%; border: 6px solid #1E130C; background: linear-gradient(118deg, rgba(110,104,96,0) 38%, rgba(110,104,96,.2) 40%, rgba(110,104,96,0) 43%), radial-gradient(ellipse at 35% 30%, #FFFFFF, #E2DCD2 80%); box-shadow: 0 12px 0 #1E130C"></div>
    <div style="position: absolute; left: 252px; top: 486px; width: 56px; height: 40px; box-sizing: border-box; background: linear-gradient(90deg, #2A2A2A, #55585A 50%, #2A2A2A); border: 5px solid #1E130C"></div>
  </div>
  <div style="position: absolute; left: 60px; width: 1100px; top: 830px; display: flex; justify-content: center; align-items: baseline; gap: 24px">
    ${nameSign(S, w.name, 700, 100)}
    <span class="kf-num" style="font-size: 56px; color: ${isHot ? '#FFC94D' : '#F5C04A'}; text-shadow: 0 3px 0 #1E130C">${KF.fmt(st[0].score)}</span>
  </div>` : ''}
  <div class="kf-rise" style="position: absolute; left: 60px; width: 1100px; top: 962px; display: flex; justify-content: center; gap: 24px; animation-delay: 3s">
    <button data-act="again" class="${isHot ? 'kf-hbtn' : 'kf-btn'} kf-jelly" style="height: 92px; padding: 0 48px; font-size: 44px">Ξανά, ίδια παρέα</button>
    <button data-act="newgame" class="${isHot ? 'kf-hbtn' : 'kf-btn'}" style="height: 92px; padding: 0 40px; font-size: 40px; ${isHot ? 'background: #2A0A1C; color: #FFF1F6' : 'background: #F7F3EA'}">Νέο παιχνίδι</button>
  </div>
  <div style="position: absolute; left: 1200px; top: 110px; width: 640px; display: flex; flex-direction: column; gap: 22px">
    ${awards.length ? `<span class="kf-lbl" style="font-size: 34px; color: ${isHot ? '#FF9BD2' : '#F7F3EA'}; text-shadow: ${isHot ? '0 0 12px #FF4FB0' : '0 3px 0 #1E130C'}">ΤΑ ΒΡΑΒΕΙΑ ΤΗΣ ΒΡΑΔΙΑΣ</span>` : ''}
    ${awards.map((a) => `<div class="${isHot ? 'kf-hcard' : 'kf-card'} kf-pop" style="background: ${isHot ? 'rgba(30,10,23,.92)' : '#F7F3EA'}; padding: 18px 22px; display: flex; align-items: center; gap: 18px; animation-delay: ${a.d}s">
        <div style="position: relative; flex: none">${av(a.p, 130)}<div style="position: absolute; right: -16px; bottom: -12px">${icon(a.i, 70)}</div></div>
        <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0">
          <span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 40px; line-height: 1.02; color: ${isHot ? '#FF9BD2' : '#A8412C'}">${E(a.t)}</span>
          <span style="font-weight: 800; font-size: 34px; color: ${isHot ? '#FFF1F6' : '#1E130C'}">${E(a.p.name)}</span>
          <span style="font-weight: 600; font-size: 28px; color: ${isHot ? '#E9C9DA' : '#5B4636'}">${E(a.why)}</span>
        </div></div>`).join('')}
  </div>`);
  };

  // ---------- Το Γλέντι: εισαγωγή ----------
  H.fn_intro = (S) => {
    const isHot = hot(S);
    const card = (n, title, text, extra, d) => `<div class="kf-card kf-rise" style="background: #F7F3EA; padding: 20px 24px; display: flex; gap: 18px; align-items: center; color: #1E130C; animation-delay: ${d}s; ${extra || ''}">
      <span class="kf-num" style="flex: none; width: 76px; height: 76px; border-radius: 50%; border: 5px solid #1E130C; background: #F5C04A; display: flex; align-items: center; justify-content: center; font-size: 48px">${n}</span>
      <div style="display: flex; flex-direction: column; gap: 4px"><span style="font-weight: 900; font-variation-settings: 'FLAR' 100; font-size: 40px; line-height: 1">${title}</span><span style="font-weight: 600; font-size: 30px; line-height: 1.15">${text}</span></div></div>`;
    return root(S, `${bg(S)}
  ${[120, 380, 640, 1500, 1720, 980, 260, 1840].map((x, i) => `<div class="kf-fall" style="position: absolute; left: ${x}px; top: 0; animation-delay: ${(-i * 0.9).toFixed(1)}s; animation-duration: ${5 + (i % 3)}s">${icon(i % 2 ? 'plate' : 'shards', 60 + (i % 3) * 16)}</div>`).join('')}
  <div style="position: absolute; left: 0; right: 0; top: 70px; display: flex; flex-direction: column; align-items: center; gap: 8px">
    <span class="kf-lbl kf-pop" style="font-size: 34px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">ΤΕΛΙΚΟΣ ΓΥΡΟΣ</span>
    <div class="kf-stamp" style="animation-delay: .3s; margin-top: 18px">${isHot ? '<span class="kf-neontxt kf-neon" style="font-size: 190px">Το Γλέντι!</span>' : '<span class="kf-sign" style="font-size: 180px">Το Γλέντι!</span>'}</div>
    <span class="kf-pop" style="animation-delay: .9s; font-family: 'Commissioner', sans-serif; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 64px; line-height: 1; background: linear-gradient(180deg, #FFF6C8 0%, #F5C04A 46%, #A8661B 54%, #FFE08A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 3px #1E130C">ΟΛΑ ΜΕΤΡΑΝΕ ΤΡΙΠΛΑ</span>
  </div>
  <div style="position: absolute; left: 120px; top: 520px; width: 1040px; display: flex; flex-direction: column; gap: 20px">
    ${card(1, 'Γράψε κρυφά', 'Μία ερώτηση για όλους. Η πιο αστεία απάντηση κερδίζει.', '', 1.4)}
    ${card(2, 'Σπάσε 3 πιάτα', 'Ρίξ’ τα στις απαντήσεις που σε έκαναν να γελάσεις. Κάθε πιάτο: +300.', '', 1.8)}
    ${card(3, 'ΖΕΪΜΠΕΚΙΚΟ!', 'Η καλύτερη απάντηση: +1000. Όσοι τη διάλεξαν: +100 το πιάτο.', 'outline: 6px solid #F5C04A; outline-offset: 4px;', 2.2)}
  </div>
  <div class="kf-pop" style="position: absolute; left: 1220px; top: 520px; width: 560px; box-sizing: border-box; background: #1E0A17; border: 6px solid #FF4FB0; border-radius: 30px; padding: 22px 28px; box-shadow: 0 0 40px rgba(255,79,176,.5); animation-delay: 3.4s; color: #FFF1F6">
    <span class="kf-lbl kf-flicker" style="font-size: 30px; color: #FF9BD2">TWIST</span>
    <p style="margin: 6px 0 0; font-weight: 800; font-size: 38px; line-height: 1.15">Ένας από εσάς είναι <span style="color: #FFC94D">κρυφά ο Παντελής</span> κι έκρυψε μια απάντηση ανάμεσα στις άλλες. Όποιο πιάτο της ρίξετε, το κερδίζει εκείνος!</p>
  </div>
  <div class="kf-jit" style="position: absolute; left: 1600px; top: 760px">${C.Panteli({ mode: 'hot', size: 190 })}</div>`);
  };

  // ---------- Το Γλέντι: σπάστε πιάτα ----------
  H.fn_throw = (S) => {
    const d = S.p; const done = d.done || []; const ents = d.entries || [];
    const many = ents.length > 12;
    const cols = many ? 4 : ents.length > 8 ? 3 : 2;
    const fs = many ? 27 : ents.length > 8 ? 34 : 40;
    return root(S, `${bg(S, false)}
  <div style="position: absolute; left: 110px; top: 70px; display: flex; align-items: center; gap: 22px">${icon('plate', 110)}<h1 style="margin: 0">${sign(S, 'Σπάστε πιάτα!', 96)}</h1></div>
  <div style="position: absolute; left: 1600px; top: 50px">${timer(S, 230)}</div>
  <div class="kf-card kf-marble" style="position: absolute; left: 110px; top: 230px; width: 1420px; padding: 14px 26px; color: #1E130C; display: flex; flex-direction: column; gap: 2px">
    <span class="kf-lbl" style="font-size: 24px; color: #9A6B12">ΤΟ ΓΛΕΝΤΙ · 3 ΠΙΑΤΑ Ο ΚΑΘΕΝΑΣ · ΜΙΑ ΑΠΑΝΤΗΣΗ ΕΙΝΑΙ ΤΟΥ ΠΑΝΤΕΛΗ</span>
    <span style="font-weight: 800; font-variation-settings: 'FLAR' 30; font-size: ${fitSize(d.prompt, 52, 52, 48, 40)}px; line-height: 1.1">${E(d.prompt)}</span>
  </div>
  <div style="position: absolute; left: 110px; top: ${many ? 385 : 400}px; width: 1700px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: ${many ? '12px 14px' : '16px 24px'}">
    ${ents.map((e, i) => `<div class="kf-paper kf-drop" style="position: relative; border: 5px solid #1E130C; border-radius: 14px; box-shadow: 0 7px 0 #1E130C; padding: ${many ? '8px 12px 8px 60px' : '10px 20px 10px 76px'}; min-height: ${many ? 62 : 76}px; display: flex; align-items: center; color: #1E130C; animation-delay: ${(i * 0.08).toFixed(2)}s">
        <span class="kf-num" style="position: absolute; left: ${many ? 10 : 14}px; top: 50%; margin-top: ${many ? -20 : -24}px; width: ${many ? 40 : 48}px; height: ${many ? 40 : 48}px; border-radius: 50%; border: 4px solid #1E130C; background: #F5C04A; display: flex; align-items: center; justify-content: center; font-size: ${many ? 24 : 30}px">${i + 1}</span>
        <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${e.text.length > 40 ? fs - (many ? 4 : 8) : fs}px; line-height: 1.1; overflow-wrap: anywhere; ${many ? 'display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;' : ''}">${E(e.text)}</span></div>`).join('')}
  </div>
  <div style="position: absolute; left: 110px; top: 1000px; display: flex; align-items: center; gap: 12px">
    ${lbl(`${done.length} / ${S.players.filter((p) => p.connected).length} ΕΣΠΑΣΑΝ ΤΑ ΠΙΑΤΑ ΤΟΥΣ`, 30, '#F7F3EA', 'margin-right: 8px')}
    ${S.players.map((p) => { const ok = done.includes(p.id); return `<div data-key="${p.id}" style="position: relative">${av(p, 56, !ok)}${ok ? `<div class="kf-pop" style="position: absolute; right: -6px; bottom: -6px">${icon('check', 28)}</div>` : ''}</div>`; }).join('')}
  </div>`);
  };

  // ---------- Το Γλέντι: αποκάλυψη ----------
  H.fn_reveal = (S) => {
    const pm = P(S); const d = S.p; const res = d.results || []; const step = d.step || 2.4;
    const n = res.length; const rowH = Math.min(84, Math.floor(760 / Math.max(1, n)) - 8);
    const tEnd = 1.5 + step * n + 0.6;
    const zeibP = (d.zeib || []).map((id) => pm[id]).filter(Boolean);
    const gh = d.ghost ? pm[d.ghost] : null;
    const isHot = hot(S);
    return root(S, `${bg(S)}
  <div style="position: absolute; left: 90px; top: 50px; width: 1180px; display: flex; flex-direction: column; gap: 4px">
    ${lbl('ΤΟ ΓΛΕΝΤΙ · ΑΠΟ ΤΑ ΛΙΓΟΤΕΡΑ ΣΤΑ ΠΕΡΙΣΣΟΤΕΡΑ ΠΙΑΤΑ', 26)}
    <span style="font-weight: 800; font-size: ${fitSize(d.prompt, 44, 44, 40, 34)}px; line-height: 1.1; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">${E(d.prompt)}</span>
  </div>
  <div style="position: absolute; left: 90px; top: ${190 + Math.max(0, (8 - n)) * 18}px; width: 1180px; display: flex; flex-direction: column; gap: 8px">
    ${res.map((e, i) => { const t = 1.5 + i * step; const au = e.id ? pm[e.id] : null; const pan = !e.id; return `
      <div class="kf-rise" style="animation-delay: ${t.toFixed(2)}s; height: ${rowH}px; box-sizing: border-box; display: flex; align-items: center; gap: 16px; padding: 0 16px; border-radius: 16px; border: 5px solid #1E130C; background: ${e.zeib ? '#FFF1C9' : pan ? '#2A0A1C' : '#F7F3EA'}; box-shadow: 0 6px 0 #1E130C; color: ${pan ? '#FFF1F6' : '#1E130C'}; ${e.zeib ? 'outline: 6px solid #F5C04A; outline-offset: 3px;' : ''}">
        <span style="flex: 1; min-width: 0; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: ${e.text.length > 34 ? (rowH < 70 ? 22 : 26) : (rowH < 70 ? 26 : 32)}px; line-height: 1.05; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere">${E(e.text)}</span>
        <span style="flex: none; display: flex; align-items: center; gap: 4px">${Array.from({ length: Math.min(e.plates, 8) }, (_, k) => `<span class="kf-stamp" style="display: flex; animation-delay: ${(t + 0.5 + k * 0.08).toFixed(2)}s">${icon(k % 2 ? 'shards' : 'plate', Math.min(44, rowH - 30))}</span>`).join('')}<span class="kf-num" style="margin-left: 6px; font-size: 34px; color: ${pan ? '#FF9BD2' : e.plates ? '#1E130C' : '#9A8F7C'}">${e.plates}</span></span>
        <span class="kf-pop" style="flex: none; width: 250px; display: flex; align-items: center; gap: 10px; animation-delay: ${(t + 1.2).toFixed(2)}s">
          ${pan ? (gh ? `${av(gh, rowH - 24)}<span style="display: flex; flex-direction: column; line-height: 1"><span style="font-weight: 900; font-size: 20px; color: #FF9BD2">Ο ΠΑΝΤΕΛΗΣ ΗΤΑΝ</span><span style="font-weight: 900; font-size: 26px; color: #FFF1F6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px">${E(gh.name)}!</span></span>` : `<span style="display: flex; width: ${rowH - 24}px; height: ${rowH - 24}px; border-radius: 50%; border: 4px solid #FF4FB0; background: #FFF1C9; align-items: center; justify-content: center">${icon('cup', rowH - 40)}</span><span style="font-weight: 900; font-size: 26px; color: #FF9BD2; line-height: 1">Ο Παντελής!</span>`) : `${av(au, rowH - 24)}<span style="font-weight: 900; font-size: 28px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(au ? au.name : '?')}</span>`}
        </span>
        <span class="kf-num kf-pop" style="flex: none; width: 120px; text-align: right; font-size: 32px; color: ${e.pts ? '#2E7A5A' : pan ? '#FF9BD2' : '#9A8F7C'}; animation-delay: ${(t + 1.4).toFixed(2)}s">${pan ? (gh && d.ghostPts ? '+' + KF.fmt(d.ghostPts) : 'ΧΑΜΕΝΑ') : '+' + KF.fmt(e.pts)}</span>
      </div>`; }).join('')}
  </div>
  ${panteli(S, 1620, 90, 220)}
  ${d.panteliPlates ? `<div class="kf-pop" style="position: absolute; left: 1300px; top: 110px; width: 300px; box-sizing: border-box; background: #1E0A17; border: 6px solid #FF4FB0; border-radius: 26px; padding: 14px 20px; color: #FFF1F6; animation-delay: ${(1.5 + step * res.findIndex((e) => !e.id) + 1.4).toFixed(2)}s"><p style="margin: 0; font-weight: 800; font-size: 30px; line-height: 1.15">${gh ? `${E(KF.art(gh))} ${E(gh.name)} ήταν ο Παντελής! ${d.panteliWon ? 'Σας νίκησε όλους!' : 'Ευχαριστεί για ' + (d.panteliPlates === 1 ? 'το πιάτο' : 'τα ' + d.panteliPlates + ' πιάτα') + '!'}` : d.panteliWon ? 'Χα! Σας νίκησα όλους!' : `Ευχαριστώ για ${d.panteliPlates === 1 ? 'το πιάτο' : 'τα ' + d.panteliPlates + ' πιάτα'}!`}</p></div>` : ''}
  <div class="kf-stamp" style="position: absolute; left: 1310px; top: 480px; width: 560px; display: flex; flex-direction: column; align-items: center; gap: 12px; animation-delay: ${tEnd.toFixed(2)}s">
    ${zeibP.length ? `
    <span style="font-family: 'Commissioner', sans-serif; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 88px; line-height: 1; background: linear-gradient(180deg, #FFF6C8 0%, #F5C04A 46%, #A8661B 54%, #FFE08A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 4px #1E130C; filter: drop-shadow(6px 8px 0 #C8553D) drop-shadow(4px 4px 0 #1E130C); transform: rotate(-4deg)">ΖΕΪΜΠΕΚΙΚΟ!</span>
    <div style="display: flex; gap: 14px">${zeibP.map((p) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px">${av(p, 150)}<span class="kf-num" style="font-size: 40px; padding: 2px 14px; border-radius: 14px; border: 4px solid #1E130C; background: #F5C04A; color: #1E130C">${E(p.name)} +${KF.fmt(d.zeibPts)}</span></div>`).join('')}</div>
    ${Object.keys(d.taste || {}).length ? `<span class="kf-lbl" style="margin-top: 14px; font-size: 24px; line-height: 1.3; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C; text-align: center">ΚΑΛΟ ΓΟΥΣΤΟ (+100/ΠΙΑΤΟ):<br> ${Object.keys(d.taste).map((id) => pm[id] ? KF.up(pm[id].name) : '').filter(Boolean).join(' · ')}</span>` : ''}`
    : `${sign(S, 'Κανένα πιάτο;', 80)}`}
  </div>`);
  };

  // ---------- H12a Παύση (επικάλυψη) ----------
  KF.HX = { av, icon, hot, bg, timer, sign, lbl, bubble, panteli, chip, roundChip, root, P, chairsRow, fitName, nameSign, fitSize };
  H.pause = (S, ui) => C['H12a-Pause']({ muted: ui.muted, mode: S.mode });

  // ---------- H12b Αποσύνδεση (ειδοποίηση) ----------
  H.toast = (S) => {
    const t = S.toast; if (!t) return '';
    if (t.ms !== undefined && Date.now() - S._recv > t.ms) return '';
    const p = KF.byId(S)[t.id]; if (!p) return '';
    const back = t.kind === 'back';
    return `<div data-key="toast:${t.kind}:${t.id}" class="kf-card kf-rise" style="position: absolute; left: 1270px; top: 40px; width: 600px; background: #F7F3EA; padding: 22px 26px; display: flex; flex-direction: column; gap: 14px; border-left: 18px solid ${back ? '#57C29A' : '#E3A92B'}; z-index: 50; color: #1E130C; font-family: 'Commissioner', sans-serif">
    <div style="display: flex; align-items: center; gap: 16px">
      <div style="position: relative; width: 104px; height: 104px; flex: none">
        ${back ? '' : '<div style="position: absolute; inset: 0; border-radius: 50%; border: 10px dotted #E8A33A; box-sizing: border-box; animation: kfSpin 1.4s linear infinite"></div>'}
        <div style="position: absolute; left: 16px; top: 16px">${av(p, 72, !back)}</div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 2px">
        <span style="font-weight: 900; font-size: 40px; line-height: 1.05">${back ? `${KF.art(p)} ${E(p.name)} γύρισε!` : `${KF.art(p)} ${E(p.name)} χάθηκε`}</span>
        <span style="font-weight: 600; font-size: 30px">${back ? 'Με τους πόντους ακέραιους' : `${KF.isF(p) ? 'Της' : 'Του'} κρατάμε τη θέση`}</span>
      </div>
    </div>
    ${back ? '' : `<span style="font-weight: 600; font-size: 28px; line-height: 1.2; color: #3B2416">Μπαίνει πίσω μόνος του μόλις ανοίξει το κινητό. Το παιχνίδι συνεχίζει.</span>`}
  </div>`;
  };
})(window);
