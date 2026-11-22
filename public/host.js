// Τηλεόραση: συνδέεται στον server, ζωγραφίζει την τρέχουσα οθόνη, παίζει ήχους.
(function () {
  'use strict';
  const KF = window.KF, H = KF.H, SND = window.KF_SND, MUS = window.KF_MUSIC;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), screen = $('screen'), overlay = $('overlay'), toastEl = $('toast'), fxEl = $('fx'), bar = $('bar');
  let S = null;
  const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const ui = { introRun: true, titleStage: 'anim', side: LS.get('kf_mode') === 'hot' ? 'night' : 'day', muted: LS.get('kf_sfx') === '0', music: LS.get('kf_music') !== '0' };
  SND.muted = ui.muted; MUS.on = ui.music;
  let lastSeq = -1, lastSec = 99, lastPhase = '';

  // ---- κλίμακα 1920×1080 στο παράθυρο ----
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.left = '50%'; stage.style.top = '50%';
    stage.style.transformOrigin = '50% 50%';
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener('resize', fit); fit();

  const screens = {
    title: H.title, setup: H.setup, lobby: H.lobby, intro: H.intro, answer: H.answer,
    xf_reveal: H.xf_reveal, xf_vote: H.xf_vote, xf_unmask: H.xf_unmask,
    pr_duel: H.pr_duel, pr_result: H.pr_result,
    dk_charge: H.dk_charge, dk_write: H.dk_write, dk_vote: H.dk_vote, dk_result: H.dk_result,
    ks_guess: H.ks_guess, ks_reveal: H.ks_reveal, fn_throw: H.fn_throw, fn_reveal: H.fn_reveal, scores: H.scores, final: H.final,
    qz_q: H.qz_q, qz_a: H.qz_a, ps_poll: H.ps_poll, ps_q: H.ps_q, ps_a: H.ps_a, cr_q: H.cr_q, cr_a: H.cr_a,
    lr_write: H.lr_write, lr_pick: H.lr_pick, lr_a: H.lr_a, pc_q: H.pc_q, pc_a: H.pc_a, dr_draw: H.dr_draw, dr_a: H.dr_a
  };

  // Μετάβαση ανάμεσα σε οθόνες: η παλιά σβήνει με ελαφρύ ζουμ, η καινούρια μπαίνει από κάτω.
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let shownKey = null;
  function render() {
    if (!S) return;
    // οι ρυθμίσεις της βραδιάς (🎄) μένουν αποθηκευμένες στην τηλεόραση: μία φορά και τέλος
    if (!ui.synced) { ui.synced = true; const xv = LS.get('kf_xmas'); if (xv !== null && (xv === '1') !== !!S.xmas) KF.post('/api/host', { action: 'settings', xmas: xv === '1' }); }
    KF.theme(S);
    const f = screens[S.phase] || H[S.phase] || H.lobby;
    const key = S.phase + ':' + S.seq; const cur = screen.firstElementChild;
    const swap = !REDUCED && shownKey && key !== shownKey && cur && cur.animate;
    let ghost = null;
    if (swap) { ghost = cur.cloneNode(true); ghost.classList.add('kf-leaving'); ghost.removeAttribute('data-key'); $('leave').replaceChildren(ghost); }
    try { KF.morph(screen, f(S, ui)); } catch (e) { console.error(e); }
    if (swap) {
      const nu = screen.firstElementChild;
      const g = ghost.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.035)' }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      g.onfinish = () => ghost.remove();
      if (nu) nu.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    if (key !== shownKey) { shownKey = key; afterSwap(); if (KF.pkPass) KF.pkPass(S); phaseSfx(S); }
    KF.morph(overlay, (S.paused || ui.menu) ? `<div data-key="menu">${H.menu(S, ui)}</div>` : ui.league ? `<div data-key="league">${H.league(S, ui)}</div>` : '');
    KF.morph(toastEl, H.toast(S));
    const inGame = !['title', 'tables', 'setup', 'lobby'].includes(S.phase);
    bar.classList.toggle('pre', !inGame);
    KF.morph(bar, `
      <button data-act="menu-open">Μενού · Esc</button>
      ${['tables', 'final', 'lobby'].includes(S.phase) && (S.league || []).length ? '<button data-act="league">🏆 Πρωτάθλημα · L</button>' : ''}
      ${inGame && S.phase !== 'final' ? '<button data-act="skip">Επόμενο · →</button>' : ''}
      <button data-act="music">${ui.music ? 'Μουσική: ανοιχτή' : 'Μουσική: κλειστή'} · M</button>
      <button data-act="mute">${ui.muted ? 'Ήχοι: κλειστοί' : 'Ήχοι: ανοιχτοί'}</button>
      ${S.phase === 'setup' && S.memory ? `<button data-act="forget" title="Η παρέα έχει δει ήδη αυτές τις ερωτήσεις· δεν θα ξαναβγούν μέχρι να τελειώσουν">Έχετε δει ${S.memory} ερωτήσεις · Ξέχνα τες</button>` : ''}`);
    const ac = SND._ac; const silent = (ui.music || !ui.muted) && (!ac || ac.state !== 'running');
    const sk = S.skip; const pm = KF.byId(S);
    KF.morph($('skipchip'), sk && (sk.n || sk.done) ? `<div data-key="sk" class="kf-pop" style="${sk.done ? 'background: #F5C04A' : ''}">⏩ ${sk.done ? 'ΣΥΜΦΩΝΗΣΑΤΕ, ΠΑΜΕ!' : `ΘΕΛΟΥΝ ΝΑ ΠΡΟΧΩΡΗΣΟΥΜΕ <b>${sk.n}/${sk.need}</b>`}${sk.ids.slice(0, 8).map((id) => pm[id] ? window.KF_C.Avatar({ kind: pm[id].kind, color: pm[id].color, size: 34 }) : '').join('')}</div>` : '');
    KF.morph($('audchip'), S.audience ? `<div data-key="aud" class="th-audchip">👀 ${S.audience} στο κοινό</div>` : '');
    KF.morph($('tap'), silent ? '<div data-key="tap" class="kf-pop">🔊 Πάτα ένα κλικ στην οθόνη για να ακουστούν μουσική και ήχοι</div>' : '');
    music();
  }

  // Μετά από αλλαγή οθόνης: οι πόντοι «μετράνε» προς τα πάνω (στοιχεία με data-static και data-to)
  // ήχοι που ανήκουν σε συγκεκριμένες φάσεις των νέων τραπεζιών
  function phaseSfx(S) {
    const ph = S.phase;
    if (ph === 'pt_reveal') { play('drum'); setTimeout(() => play(S.p && S.p.res && S.p.res.caught ? 'wrong' : 'stamp'), 2500); }
    else if (ph === 'pt_doubt' || ph === 'ys_doubt') play('sting');
    else if (ph === 'mm_a') { play('drum'); setTimeout(() => play(S.p && (S.p.found || []).length ? 'applause' : 'wrong'), 900); }
    else if (ph === 'fm_peek') play('sting');
    else if (ph === 'mt_show') play('chime');
    else if (ph === 'kx_a') { play('drum'); setTimeout(() => play('stamp'), 700); }
    else if (ph === 'mo_talk') play('sting');
    else if (ph === 'mo_pick') play('rattle');
    else if (ph === 'mo_reveal') { play('drum'); setTimeout(() => play('stamp'), 800); setTimeout(() => play('stamp'), 1900); setTimeout(() => play(S.p && S.p.res && S.p.res.out === 'deal' ? 'cheer' : 'wrong'), 3000); }
    else if (ph === 'tb_ready') play('sting');
    else if (ph === 'gf_battle') play('sting');
    else if (ph === 'gf_hit') play('stamp');
    else if (ph === 'gf_win') { play('drum'); setTimeout(() => play('applause'), 1600); }
    else if (ph === 'xp_go') play('sting');
    else if (ph === 'gp_pick') play('chime');
    else if (ph === 'gp_open') { play('drum'); setTimeout(() => play('cheer'), 900); }
    else if (ph === 'xp_end') play('applause');
    else if (ph === 'mt_res') { play('drum'); setTimeout(() => play('applause'), 900); }
    else if (ph === 'fm_show') play('chime');
    else if (ph === 'dm_bid') play('rattle');
    else if (ph === 'dm_open') { play('drum'); setTimeout(() => play(S.p && S.p.res && ['bill', 'empty'].includes(S.p.res.k) ? 'wrong' : 'cheer'), 1100); }
    else if (ph === 'pw_a') { play('drum'); setTimeout(() => play('cheer'), 900); }
    else if (ph === 'ko_boom') { play('wrong'); play('thud', 0.1); }
    else if (ph === 'ko_cat') play('sting');
    else if (ph === 'ys_reveal') { play('drum'); setTimeout(() => play(S.p && S.p.res && S.p.res.doubter && S.p.res.lie ? 'wrong' : 'stamp'), 1300); }
  }
  function afterSwap() {
    if (REDUCED) return;
    screen.querySelectorAll('.kf-count').forEach((el) => {
      const from = Number(el.dataset.from) || 0, to = Number(el.dataset.to) || 0, delay = Number(el.dataset.delay) || 0;
      if (from === to) { el.textContent = KF.fmt(to); return; }
      const t0 = performance.now() + delay * 1000, dur = 1100;
      const step = (now) => {
        const k = Math.max(0, Math.min(1, (now - t0) / dur)); const e = 1 - Math.pow(1 - k, 3);
        el.textContent = KF.fmt(Math.round((from + (to - from) * e) / 10) * 10);
        if (k < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = KF.fmt(to);
      };
      requestAnimationFrame(step);
    });
  }

  // ---- μουσική ανά φάση ----
  const LISTEN = ['xf_unmask', 'pr_result', 'dk_result', 'ks_reveal', 'qz_a', 'ps_a', 'cr_a', 'lr_a', 'pc_a', 'dr_a'];
  function music() {
    if (!S) return;
    const quiet = S.phase !== 'title';
    SND.setVolumeScale(quiet ? 0.8 : 1);
    const hot = S.phase === 'title' && ui.titleStage === 'pick' ? ui.side === 'night' : S.mode === 'hot';
    const ph = S.phase; const fin = S.round && S.round.type === 'final';
    let tr = 'lobby', lv = 0.8;
    if (S.paused) { tr = 'lobby'; lv = 0.45; }
    else if (ph === 'title' || ph === 'tables' || ph === 'setup' || ph === 'lobby') { tr = 'lobby'; lv = 0.9; }
    else if (ph === 'intro') { tr = null; lv = 0; }
    else if (fin && (ph === 'answer' || ph === 'fn_throw')) { tr = ph === 'answer' ? 'think' : 'glenti'; lv = ph === 'answer' ? 0.7 : 0.9; }
    else if (ph === 'fn_reveal') { tr = 'glenti'; lv = 0.3; }
    else if (ph === 'final') { tr = 'glenti'; lv = 1; }
    else if (ph === 'scores') { tr = 'lobby'; lv = 0.75; }
    else if (ph === 'xf_reveal') { tr = 'think'; lv = 0.45; } // συζήτηση
    else if (LISTEN.includes(ph)) { tr = 'lobby'; lv = 0.5; }
    else if (ph === 'zv_night' || ph === 'tr_sil' || ph === 'zv_talk') { tr = 'think'; lv = ph === 'zv_talk' ? 0.3 : 0.4; }
    else if (ph === 'zv_end') { tr = 'glenti'; lv = 0.8; }
    else if (ph === 'pn_rope' || ph === 'pn_plate_go' || ph === 'pn_medals' || ph === 'px_match' || ph === 'px_chem') { tr = 'glenti'; lv = 0.8; }
    else { tr = 'think'; lv = 0.7; }
    if (S.xmas && tr === 'lobby') tr = 'christmas-lobby';
    MUS.set(tr, lv * (quiet ? 0.5 : 1), hot);
  }
  function audioOn() { const ac = SND.ac(); if (ac) MUS.init(ac); music(); setTimeout(render, 150); }

  // ---- ήχοι ανά φάση ----
  const play = (n, d) => SND.play(n, d);
  function phaseSounds() {
    const p = S.p || {};
    switch (S.phase) {
      case 'lobby': play('whoosh'); break;
      case 'intro': if (S.round && S.round.type === 'final') { play('drum'); play('smash', 1.6); play('sting', 1.9); play('smash', 3.4); } else { play('rattle'); play('thud', 1.0); play('sting', 1.3); } break;
      case 'fn_throw': play('whoosh'); play('thud', 0.2); break;
      case 'fn_reveal': { const res = p.results || []; const st = p.step || 2.4; res.forEach((e, i) => { const t = 1.5 + i * st; play('whoosh', t); if (e.plates) play('smash', t + 0.5); if (!e.id) play('neon', t + 1.2); else play('pop', t + 1.2); }); const end = 1.5 + st * res.length + 0.6; play('drum', end - 1.6); play('sting', end); play('cheer', end + 0.4); break; }
      case 'answer': play('pop'); break;
      case 'xf_reveal': play('whoosh'); for (let i = 0; i < Math.min(10, (p.answers || []).length); i++) play('tink', 0.1 + i * 0.12); break;
      case 'xf_vote': play('thud'); break;
      case 'xf_unmask': play('pop', 0.3); if (p.caught) { play('stamp', 1.0); play('right', 1.3); play('applause', 1.5); } else { play('smash', 1.0); play('neon', 1.2); } break;
      case 'pr_duel': play('thud'); play('whoosh', 0.2); break;
      case 'pr_result': play('pop', 0.6); if (p.skoupa) { play('whoosh', 0.2); play('sting', 0.6); play('cheer', 1.0); } else { play('stamp', 0.4); play('applause', 0.7); } break;
      case 'dk_charge': play('thud'); play('stamp', 0.8); play('stamp', 1.0); break;
      case 'dk_write': play('whoosh'); play('stamp', 0.4); break;
      case 'dk_vote': play('thud'); break;
      case 'dk_result': play('drum'); play('stamp', 1.6); if (p.guilty) play('wrong', 1.9); else play('applause', 1.9); break;
      case 'ks_guess': play('whoosh'); break;
      case 'ks_reveal': play('pop', 0.3); play('stamp', 0.6); break;
      case 'scores': for (let i = 0; i < 8; i++) play('tink', 0.2 + i * 0.07); break;
      // ---- νέα παιχνίδια ----
      case 'qz_q': case 'pc_q': play('whoosh'); play('tink', 0.25); break;
      case 'qz_a': case 'pc_a': play('stamp', 0.4); if (Object.keys(p.gain || {}).length) { play('right', 0.7); play('applause', 1.0); } else play('wrong', 0.7); break;
      case 'ps_poll': play('thud'); play('whoosh', 0.2); break;
      case 'ps_q': case 'cr_q': case 'lr_write': play('pop'); break;
      case 'ps_a': for (let i = 0; i < Math.min(12, (p.res || []).length); i++) play('pop', 0.3 + i * 0.05); play('drum', 0); play('stamp', 1.5); if ((p.res || []).some((x) => x.d === 0)) play('cheer', 1.8); else play('applause', 1.8); break;
      case 'cr_a': { const n = ((p.res && p.res.groups) || []).length; for (let i = 0; i < Math.min(10, n); i++) play('tink', 0.3 + i * 0.18); play('cheer', 1.2); if (p.res && p.res.sheep) { play('boing', 2.0); play('fart', 2.2); } break; }
      case 'lr_pick': play('thud'); break;
      case 'lr_a': { const rv = p.reveal || []; const st = p.step || 3.4; rv.forEach((o, i) => { const t = 1.5 + i * st; play('whoosh', t); if ((o.pickers || []).length) play('pop', t + 0.5); if (i === rv.length - 1) { play('stamp', t + 1.4); play('right', t + 1.6); play('applause', t + 1.8); } else { play('stamp', t + 1.4); if (o.kind === 'pan') play('neon', t + 1.6); else play('boing', t + 1.7); } }); break; }
      case 'dr_draw': play('whoosh'); play('chime', 0.3); break;
      case 'dr_a': play('stamp', 0.4); if ((p.got || []).length) play('applause', 0.8); else play('wrong', 0.7); break;
      case 'final': play('drum'); play('sting', 1.6); if (S.mode === 'hot') play('smash', 1.7); play('cheer', 1.9); break;
    }
  }
  function tickSounds() {
    if (!S || S.paused || !S.total) { lastSec = 99; return; }
    const sec = KF.secLeft(S);
    const timed = ['answer', 'xf_vote', 'pr_duel', 'dk_charge', 'dk_write', 'dk_vote', 'ks_guess', 'xf_reveal', 'fn_throw', 'qz_q', 'ps_poll', 'ps_q', 'cr_q', 'lr_write', 'lr_pick', 'pc_q', 'dr_draw'].includes(S.phase);
    if (timed && !S.allDone) {
      if (lastSec > 5 && sec <= 5 && sec > 0) play('tick');
      if (lastSec > 2 && sec <= 2 && sec > 0) play('tick');
      if (lastSec > 0 && sec === 0 && S.phase !== 'xf_reveal') play('buzzer');
    }
    lastSec = sec;
  }

  // ---- αντιδράσεις και άλλα εφέ ----
  const REACT = { tomato: 'splat', carnation: 'flower', plate: 'smash', laugh: 'boing', fart: null };
  let flying = 0;
  // Αντιδράσεις του κοινού: ανεβαίνουν από κάτω, σαν φυσαλίδες
  function audFloat(em) {
    const box = $('audfx'); if (!box || box.childElementCount > 40) return;
    const el = document.createElement('span'); el.className = 'th-audf'; el.textContent = em;
    el.style.left = (120 + Math.random() * 1680) + 'px';
    el.style.setProperty('--dx', ((Math.random() - 0.5) * 160).toFixed(0) + 'px');
    el.style.fontSize = (64 + Math.random() * 36).toFixed(0) + 'px';
    box.appendChild(el); setTimeout(() => el.remove(), 3200);
    if (Math.random() < 0.35) play('pop');
  }
  // 📝 Οι Παραγγελιές του Παντελή: χαρτάκι που πέφτει στην οθόνη
  function orderToast(e) {
    const box = $('audfx'); if (!box) return; const pm = KF.byId(S); const p = pm[e.id]; const by = pm[e.by]; const E = KF.E;
    box.querySelectorAll('.th-ord').forEach((x) => x.remove());
    const el = document.createElement('div'); el.className = 'th-ord';
    const who = (x) => (x ? `${window.KF_C.Avatar({ kind: x.kind, color: x.color, size: 64 })}<b>${E(x.name)}</b>` : '');
    el.innerHTML = e.kind === 'done'
      ? `<div class="h">📝 ΠΑΡΑΓΓΕΛΙΑ ΕΚΤΕΛΕΣΤΗΚΕ</div><div class="w">${who(p)}<span class="pts">+${e.pts}</span></div><div class="t">«${E(e.text)}»</div><div class="s">Κανείς δεν το κατάλαβε!</div>`
      : `<div class="h" style="background: #B8322A">🫵 ΤΟΝ/ΤΗΝ ΕΠΙΑΣΑΝ</div><div class="w">${who(by)}<span style="font-weight: 800">έπιασε</span>${who(p)}<span class="pts">+${e.pts}</span></div><div class="t">«${E(e.text)}»</div>`;
    box.appendChild(el); setTimeout(() => el.remove(), 7000);
    play(e.kind === 'done' ? 'stamp' : 'buzzer'); play('chime', 0.4);
  }
  function onFx(e) {
    if (!S) return;
    if (e.type === 'join') { play('tink'); play('boing', 0.15); }
    else if (e.type === 'done') play('tink');
    else if (e.type === 'vote' || e.type === 'duelvote') play('pop');
    else if (e.type === 'plate') play('smash');
    else if (e.type === 'draw') KF.drawFx(e);
    else if (e.type === 'skipvote') play('tink');
    else if (e.type === 'ptspin') { play('whoosh'); play('rattle', 0.1); }
    else if (e.type === 'ptdoubt' || e.type === 'ysdoubt') play('buzzer');
    else if (e.type === 'kothrow') play('whoosh');
    else if (e.type === 'xpthrow') { play('whoosh'); if (KF.xpThrow) KF.xpThrow(e); setTimeout(() => play('thud', 0.2), 600); }
    else if (e.type === 'tbok') play('right');
    else if (e.type === 'tbbuzz') play('buzzer');
    else if (e.type === 'gfwant') { play('cheer'); play('applause', 0.3); }
    else if (e.type === 'gfback') play('wrong');
    else if (e.type === 'mmgot') { play('right'); play('clap', 0.2); }
    else if (e.type === 'mmguess') play('tink');
    else if (e.type === 'ysplay') { play('whoosh'); play('thud', 0.15); }
    else if (e.type === 'aud') audFloat(e.e);
    else if (e.type === 'order') orderToast(e);
    else if (e.type === 'audjoin') play('tink');
    else if (e.type === 'skipgo') { play('whoosh'); play('boing', 0.1); }
    else if (e.type === 'guessed') { play('right'); }
    else if (e.type === 'dg') play('pop');
    else if (e.type === 'kar') {
      const pm = KF.byId(S); const a = pm[e.id], b = pm[e.target]; if (!a || !b) return;
      play('freeze'); play('stamp', 0.05);
      const el = document.createElement('div'); el.className = 'kar';
      el.innerHTML = `<div>${window.KF_C.Avatar({ kind: a.kind, color: a.color, size: 76 })}<span>${KF.art(a)} ${KF.E(a.name)} κάρφωσε ${KF.E(KF.ton(b))}!</span><span style="font-size: 54px">🔨❄️</span>${window.KF_C.Avatar({ kind: b.kind, color: b.color, size: 76 })}</div>`;
      fxEl.appendChild(el); setTimeout(() => el.remove(), 2900);
    }
    else if (e.type === 'react') {
      if (flying >= 80) { if (e.kind === 'fart') play('fart'); return; }
      const p = KF.byId(S)[e.id]; if (!p) return;
      flying++;
      if (e.kind === 'fart') play('fart');
      const idx = Math.max(0, S.players.findIndex((x) => x.id === e.id));
      const x0 = 120 + (idx % 10) * 170 + Math.random() * 40;
      const x1 = 260 + Math.random() * 1400, y1 = 180 + Math.random() * 520;
      const el = document.createElement('div');
      el.className = 'fly';
      el.innerHTML = `${window.KF_C.Icon({ kind: e.kind, size: 130 })}<span class="tag" style="background: ${p.color}">${KF.E(KF.up(p.name))}</span>`;
      el.style.left = '0px'; el.style.top = '0px';
      fxEl.appendChild(el);
      const rot = (Math.random() * 60 - 30);
      const a = el.animate([
        { transform: `translate(${x0}px, 1120px) rotate(0deg) scale(.6)` },
        { transform: `translate(${(x0 + x1) / 2}px, ${y1 - 160}px) rotate(${rot / 2}deg) scale(1)`, offset: 0.55 },
        { transform: `translate(${x1}px, ${y1}px) rotate(${rot}deg) scale(1)` }
      ], { duration: 900, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
      a.onfinish = () => {
        if (REACT[e.kind] !== null) play(REACT[e.kind] || 'pop');
        if (e.kind === 'tomato') el.firstElementChild.outerHTML = window.KF_C.Icon({ kind: 'splat', size: 170 });
        if (e.kind === 'plate') el.firstElementChild.outerHTML = window.KF_C.Icon({ kind: 'shards', size: 150 });
        if (e.kind === 'fart') el.firstElementChild.outerHTML = window.KF_C.Icon({ kind: 'stink', size: 150 });
        const end = e.kind === 'carnation' ? [{ transform: `translate(${x1}px, ${y1}px) rotate(${rot}deg)`, opacity: 1 }, { transform: `translate(${x1 + 40}px, ${y1 + 380}px) rotate(${rot + 220}deg)`, opacity: 0 }]
          : e.kind === 'fart' ? [{ transform: `translate(${x1}px, ${y1}px) scale(1) rotate(0deg)`, opacity: 1 }, { transform: `translate(${x1 - 20}px, ${y1 - 70}px) scale(1.6) rotate(-6deg)`, opacity: 0.85, offset: 0.45 }, { transform: `translate(${x1 + 20}px, ${y1 - 160}px) scale(2.3) rotate(6deg)`, opacity: 0 }]
          : e.kind === 'laugh' ? [{ transform: `translate(${x1}px, ${y1}px) scale(1)`, opacity: 1 }, { transform: `translate(${x1}px, ${y1 - 30}px) scale(1.25)`, opacity: 1, offset: 0.4 }, { transform: `translate(${x1}px, ${y1 - 60}px) scale(.2)`, opacity: 0 }]
          : [{ transform: `translate(${x1}px, ${y1}px) rotate(${rot}deg)`, opacity: 1 }, { transform: `translate(${x1}px, ${y1}px) rotate(${rot}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${x1}px, ${y1 + 20}px) rotate(${rot}deg)`, opacity: 0 }];
        const b = el.animate(end, { duration: e.kind === 'tomato' ? 2000 : e.kind === 'fart' ? 1800 : 1400, easing: 'ease-in', fill: 'forwards' });
        b.onfinish = () => { el.remove(); flying--; };
      };
    }
  }

  // ---- ενέργειες οικοδεσπότη ----
  async function act(a, extra) {
    audioOn();
    if (a === 'mute') { ui.muted = !ui.muted; SND.muted = ui.muted; LS.set('kf_sfx', ui.muted ? '0' : '1'); if (!ui.muted) play('pop'); return render(); }
    if (a === 'music') { ui.music = !ui.music; MUS.on = ui.music; LS.set('kf_music', ui.music ? '1' : '0'); return render(); }
    if (a === 'times') { ui.timeOpen = !ui.timeOpen; play(ui.timeOpen ? 'whoosh' : 'pop'); return render(); }
    if (a === 'tset') { const [c, v] = String(extra).split(':'); play('pop'); return KF.post('/api/host', { action: 'settings', time: { [c]: v } }); }
    if (a === 'endgame') { if (!window.confirm('Τέλος παιχνιδιού; Οι πόντοι αυτής της βραδιάς χάνονται.')) return; a = 'newgame'; }
    if (a === 'back') { return KF.post('/api/host', { action: S.table && S.table !== 'vradia' ? 'tables' : 'setup' }); }
    if (a === 'next') { play('pop'); return KF.post('/api/host', { action: 'skip' }); }
    if (a === 'menu-open') { openMenu(); return; }
    if (a === 'cqclear') { if (!ui.cqConfirm) { ui.cqConfirm = true; play('pop'); setTimeout(() => { ui.cqConfirm = false; render(); }, 4000); return render(); } ui.cqConfirm = false; play('smash'); return KF.post('/api/host', { action: 'customClear' }); }
    if (a === 'stog') { play('pop'); return KF.post('/api/host', { action: 'settings', [extra]: !(S.settings || {})[extra] }); }
    if (a === 'pack') { ui.pack = extra; ui.tsel = 0; play('whoosh'); return render(); }
    if (a === 'league') { ui.menu = false; if (S.paused) KF.post('/api/host', { action: 'pause' }); ui.league = true; play('whoosh'); return render(); }
    if (a === 'league-close') { ui.league = false; play('pop'); return render(); }
    if (a === 'league-reset') { if (!ui.lgConfirm) { ui.lgConfirm = true; play('pop'); setTimeout(() => { ui.lgConfirm = false; render(); }, 4000); return render(); } ui.lgConfirm = false; play('smash'); return KF.post('/api/host', { action: 'leagueReset' }); }
    if (a === 'mode18') { const hot = S.mode !== 'hot'; LS.set('kf_mode', hot ? 'hot' : 'normal'); ui.side = hot ? 'night' : 'day'; play(hot ? 'neon' : 'pop'); return KF.post('/api/host', { action: 'settings', mode: hot ? 'hot' : 'normal' }); }
    if (a === 'bots') { play('pop'); return KF.post('/api/host', { action: 'bots', n: Number(extra) || 1 }); }
    if (a === 'ordtog') { play('pop'); return KF.post('/api/host', { action: 'settings', orders: !S.orders }); }
    if (a === 'xmas') { play('chime'); LS.set('kf_xmas', S.xmas ? '0' : '1'); return KF.post('/api/host', { action: 'settings', xmas: !S.xmas }); }
    if (a === 'seats') { play('pop'); return KF.post('/api/host', { action: 'settings', maxPlayers: Number(extra) }); }
    if (a === 'menu-close') { closeMenu(); return; }
    if (a === 'menu-tables') { ui.menu = false; play('whoosh'); await KF.post('/api/host', { action: 'tables' }); return render(); }
    if (a === 'menu-title') { ui.menu = false; ui.titleStage = 'pick'; ui.pickSeen = false; setTimeout(() => { ui.pickSeen = true; render(); }, 1300); play('whoosh'); await KF.post('/api/host', { action: 'title' }); return render(); }
    if (a === 'side') { if (ui.side !== extra) { ui.side = extra; play(extra === 'night' ? 'neon' : 'pop'); render(); } return; }
    if (a === 'enter') { LS.set('kf_mode', ui.side === 'night' ? 'hot' : 'normal'); play(ui.side === 'night' ? 'neon' : 'boing'); await KF.post('/api/host', { action: 'settings', mode: ui.side === 'night' ? 'hot' : 'normal' }); return KF.post('/api/host', { action: 'tables' }); }
    if (a === 'table-menu') { return KF.post('/api/host', { action: 'tables' }); }
    if (a === 'table') { play('boing'); return KF.post('/api/host', { action: 'table', table: extra }); }
    if (a === 'kick') { play('whoosh'); return KF.post('/api/host', { action: 'kick', id: extra }); }
    if (a === 'mode') { play(extra === 'hot' ? 'neon' : 'boing'); return KF.post('/api/host', { action: 'settings', mode: extra }); }
    if (a === 'round') { const r = Object.assign({}, S.settings.rounds); r[extra] = !r[extra]; if (!Object.values(r).some(Boolean)) return; play('pop'); return KF.post('/api/host', { action: 'settings', rounds: r }); }
    if (a === 'len') { play('pop'); return KF.post('/api/host', { action: 'settings', perType: Number(extra) }); }
    if (a === 'final') { play(S.settings.final !== false ? 'pop' : 'smash'); return KF.post('/api/host', { action: 'settings', final: S.settings.final === false }); }
    if (a === 'start') play('boing');
    const res = await KF.post('/api/host', { action: a });
    if (res && res.error) console.warn(res.error);
  }
  document.addEventListener('click', (ev) => {
    audioOn();
    const cta = ev.target.closest('.kf-cta');
    if (cta) { ev.preventDefault(); play('boing'); play('pop', 0.05); return goPick(); }
    const rp = ev.target.closest('.kf-replay');
    if (rp) { ev.preventDefault(); return replayIntro(); }
    const b = ev.target.closest('[data-act]');
    if (b) { ev.preventDefault(); if (b.disabled) return; act(b.getAttribute('data-act'), b.getAttribute('data-v')); }
    const a = ev.target.closest('a[href]'); if (a) ev.preventDefault();
  });
  // στο μενού τραπεζιών, το ποντίκι διαλέγει κι αυτό (για να μιλάει ο Παντελής για το σωστό τραπέζι)
  document.addEventListener('mouseover', (ev) => {
    if (!S || S.phase !== 'tables') return;
    const c = ev.target.closest && ev.target.closest('[data-act="table"]'); if (!c) return;
    const i = KF.tablesIn(ui, S).findIndex((t) => t.k === c.getAttribute('data-v'));
    if (i >= 0 && i !== (ui.tsel || 0)) { ui.tsel = i; render(); }
  });
  document.addEventListener('keydown', (ev) => {
    audioOn();
    if (!S) return;
    if (ev.key === 'm' || ev.key === 'M' || ev.key === 'μ' || ev.key === 'Μ') { act('music'); return; }
    if (ev.key === 'Escape' && ui.timeOpen) { ev.preventDefault(); ui.timeOpen = false; return render(); }
    if (ui.league) { if (['Escape', 'l', 'L', 'λ', 'Λ', 'Enter'].includes(ev.key)) { ev.preventDefault(); ui.league = false; play('pop'); render(); } return; }
    if (!ui.menu && !S.paused && ['l', 'L', 'λ', 'Λ'].includes(ev.key) && ['title', 'tables', 'lobby', 'final', 'setup'].includes(S.phase)) { ev.preventDefault(); ui.league = true; play('whoosh'); return render(); }
    if (ui.menu || S.paused) {
      if (ev.key === 'Escape' || (ev.key === ' ' && S.paused)) { ev.preventDefault(); closeMenu(); }
      return;
    }
    if (S.botsOn && S.phase === 'lobby' && ['b', 'B', 'β', 'Β'].includes(ev.key)) { ev.preventDefault(); return act('bots', ev.shiftKey ? 3 : 1); }
    if (['x', 'X', 'χ', 'Χ'].includes(ev.key) && ['title', 'tables', 'lobby', 'setup'].includes(S.phase)) { ev.preventDefault(); return act('xmas'); }
    if (S.phase === 'title' && ui.titleStage !== 'pick') {
      if (['Enter', ' ', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) { ev.preventDefault(); play('boing'); goPick(); }
      return;
    }
    if (ev.key === 'Escape') { ev.preventDefault(); return openMenu(); }
    if (S.phase === 'tables' && ev.key === 'Tab') {
      ev.preventDefault(); const packs = KF.PACKS(S); const current = Math.max(0, packs.findIndex((p) => p.k === ui.pack));
      ui.pack = packs[(current + 1) % packs.length].k; ui.tsel = 0; play('whoosh'); return render();
    }
    if (S.phase === 'tables' && /^[1-9]$/.test(ev.key) && KF.tablesIn(ui, S)[Number(ev.key) - 1]) { ev.preventDefault(); return act('table', KF.tablesIn(ui, S)[Number(ev.key) - 1].k); }
    if (S.phase === 'title') {
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); return act('side', ev.key === 'ArrowLeft' ? 'day' : 'night'); }
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); return act('enter'); }
    }
    if (S.phase === 'tables') {
      const TL = KF.tablesIn(ui, S); const nT = TL.length; const cur = ui.tsel || 0;
      const mc = KF.menuCols || 3; const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -mc, ArrowDown: mc }[ev.key];
      if (mv !== undefined) { ev.preventDefault(); const nx = cur + mv; if (nx >= 0 && nx < nT) { ui.tsel = nx; play('pop'); render(); } return; }
      if (ev.key === 'Enter') { ev.preventDefault(); return act('table', TL[Math.min(cur, nT - 1)].k); }
    }
    if (ev.key === ' ' && !['title', 'tables', 'setup', 'lobby', 'final'].includes(S.phase)) { ev.preventDefault(); openMenu(); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); act('skip'); }
    else if (ev.key === 'Enter' && S.hold) { ev.preventDefault(); act('next'); }
    else if (ev.key === 'Enter') {
      if (S.phase === 'setup') { if (ui.timeOpen) { ui.timeOpen = false; render(); } else act('lobby'); }
      else if (S.phase === 'lobby') act('start');
    }
  });

  // Από την εισαγωγή στον χώρο με τα δύο μαγαζιά: η ταμπέλα μένει, όλα τα άλλα φεύγουν,
  // η κάμερα «ανοίγει» και από δεξιά ανάβει το Σκυλάδικο.
  function goPick() {
    if (ui.titleStage === 'pick' || ui.leaving) return;
    const done = () => { ui.leaving = false; ui.titleStage = 'pick'; ui.fromIntro = !REDUCED; render(); if (!REDUCED) { setTimeout(() => play('neon'), 1050); setTimeout(() => { ui.fromIntro = false; ui.pickSeen = true; render(); }, 3600); } else ui.pickSeen = true; };
    if (REDUCED || !screen.querySelector('.h01')) return done();
    ui.leaving = true; render(); play('whoosh');
    setTimeout(done, 450);
  }
  function openMenu() {
    if (ui.menu) return;
    ui.menu = true; ui.timeOpen = false; play('whoosh');
    if (!S.paused && !['title', 'tables', 'setup', 'lobby', 'final'].includes(S.phase)) KF.post('/api/host', { action: 'pause' });
    render();
  }
  function closeMenu() {
    ui.menu = false; play('pop');
    if (S.paused) KF.post('/api/host', { action: 'pause' });
    render();
  }
  function replayIntro() {
    const K = window.KF_C['H01-Title'].K; const k = new K();
    ui.titleStage = 'anim'; ui.leaving = false; ui.fromIntro = false; ui.pickSeen = false;
    ui.introRun = false; render();
    setTimeout(() => { ui.introRun = true; render(); if (!ui.muted) { k.ac(); k.playIntro(); } }, 60);
  }

  // Τα κουμπιά ελέγχου φαίνονται μόνο όταν κουνιέται το ποντίκι
  let barTimer = null;
  const wake = () => { document.body.classList.remove('kf-idle'); clearTimeout(wake.t); wake.t = setTimeout(() => document.body.classList.add('kf-idle'), 4000); };
  ['mousemove', 'keydown', 'pointerdown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true })); wake();
  document.addEventListener('mousemove', () => { bar.classList.add('show'); clearTimeout(barTimer); barTimer = setTimeout(() => { if (!bar.matches(':hover')) bar.classList.remove('show'); }, 2500); });

  // ---- σύνδεση ----
  KF.connect('/events?role=host', {
    onState: (s) => {
      const first = !S;
      S = s;
      if (S.seq !== lastSeq) { if (!first) phaseSounds(); lastSeq = S.seq; lastSec = 99; }
      lastPhase = S.phase;
      render();
      if (S.phase === 'dr_draw') KF.drawSync(S); // ο καμβάς ξαναχτίζεται από την κατάσταση (π.χ. μετά από αποσύνδεση)
    },
    onFx,
    onConn: (on) => { $('conn').style.display = on ? 'none' : 'block'; }
  });
  setInterval(() => { if (S && ((S.total && !S.paused) || S.toast)) { render(); tickSounds(); } }, 500);
})();
