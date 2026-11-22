// Οθόνες τηλεόρασης: Πάρ' τα Όλα.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, H = KF.H;
  const { av, bg, timer, root, P } = KF.HX;
  const C = g.KF_C;
  const { head, nextBtn, howCard } = KF.TX;
  const INK = '#1E130C', CREAM = '#F7F3EA';

  const st = document.createElement('style');
  st.textContent = `@keyframes ptSpin{to{transform:rotate(360deg)}}
@keyframes ptStop{from{transform:rotate(calc(var(--to) - 1440deg))}to{transform:rotate(var(--to))}}
@keyframes ptWob{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes ptIn{0%{opacity:0;transform:scale(.4) rotate(-8deg)}70%{opacity:1;transform:scale(1.08) rotate(2deg)}100%{opacity:1;transform:none}}
@keyframes ptShake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-14px)}40%,80%{transform:translateX(14px)}}
.pt-spin{animation:ptSpin .55s linear infinite}
.pt-slow{animation:ptSpin 6s linear infinite}
.pt-stop{animation:ptStop 2.4s cubic-bezier(.12,.75,.25,1) both}
.pt-in{animation:ptIn .55s cubic-bezier(.3,1.4,.5,1) both}
.pt-shake{animation:ptShake .5s ease-in-out 2.4s both}
.kf-calm .pt-spin,.kf-calm .pt-slow{animation:none}`;
  document.head.appendChild(st);

  const nm = (p) => E(p ? p.name : '—');
  const F = (k) => KF.PTF[k] || KF.PTF.none;
  const card = (x, y, w, h, inner, style) => `<div class="kf-card" style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; ${h ? `height: ${h}px;` : ''} box-sizing: border-box; background: ${CREAM}; color: ${INK}; ${style || ''}">${inner}</div>`;
  const cap = (t, c) => `<span class="kf-lbl" style="font-size: 24px; letter-spacing: 2px; color: ${c || '#5B4636'}">${t}</span>`;

  // Το ταψί: πόσοι κουραμπιέδες είναι μέσα
  const tray = (n, w) => {
    const show = Math.min(n, 18); const piles = [];
    for (let i = 0; i < show; i++) { const a = i * 2.4; const rr = 8 + i * 5.2; piles.push(`<span style="position: absolute; left: ${(w / 2 - 22 + Math.cos(a) * Math.min(rr, w * 0.28)).toFixed(0)}px; top: ${(w * 0.32 - 22 + Math.sin(a) * Math.min(rr, w * 0.16)).toFixed(0)}px">${KF.kour(44)}</span>`); }
    return `<div style="position: relative; width: ${w}px; height: ${Math.round(w * 0.64)}px">
      <div style="position: absolute; left: 0; top: ${Math.round(w * 0.1)}px; width: ${w}px; height: ${Math.round(w * 0.46)}px; border-radius: 50%; background: radial-gradient(ellipse at 50% 40%, #E6C08A, #B98A50 70%); border: 5px solid ${INK}; box-shadow: inset 0 -10px 0 rgba(0,0,0,.15)"></div>
      ${piles.join('')}
      <span class="kf-num" style="position: absolute; right: -6px; top: -6px; min-width: 70px; height: 70px; border-radius: 35px; border: 5px solid ${INK}; background: #F5C04A; color: ${INK}; display: flex; align-items: center; justify-content: center; font-size: 40px; padding: 0 10px">${n}</span>
    </div>`;
  };
  // Κάτω: όλοι οι παίκτες με τη στοίβα τους
  const strip = (S, d, mark) => {
    const pm = P(S); const ids = d.order && d.order.length ? d.order : Object.keys(d.stack || {});
    const sz = ids.length > 10 ? 56 : ids.length > 7 ? 68 : 80;
    return `<div style="position: absolute; left: 80px; right: 80px; bottom: 26px; display: flex; justify-content: center; gap: ${ids.length > 10 ? 10 : 18}px; flex-wrap: wrap">${ids.map((id) => {
      const p = pm[id]; if (!p) return '';
      const on = id === d.spinner; const m = mark ? mark(id) : '';
      return `<div style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 10px 6px; border-radius: 22px; background: ${on ? '#F5C04A' : 'rgba(255,255,255,.88)'}; color: ${INK}; box-shadow: 0 8px 16px rgba(0,0,0,.18); ${on ? 'transform: translateY(-10px)' : ''}">
        ${av(p, sz)}<span style="font-weight: 900; font-size: ${sz > 80 ? 22 : 18}px; max-width: ${sz + 30}px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(p)}</span>
        <span style="display: flex; align-items: center; gap: 4px; font-weight: 900; font-size: ${sz > 80 ? 26 : 21}px">${KF.kour(sz > 80 ? 28 : 22)}${(d.stack || {})[id] || 0}</span>${m}</div>`;
    }).join('')}</div>`;
  };
  // Η σβούρα στη μέση, με τον δείκτη πάνω
  const wheel = (cls, extra, inner) => `<div style="position: absolute; left: 150px; top: 130px; width: 700px; height: 700px">
    <div class="${cls}" style="position: absolute; inset: 0; ${extra || ''}">${KF.svoura(700)}</div>
    <svg width="70" height="70" viewBox="0 0 70 70" style="position: absolute; left: 315px; top: -14px"><path d="M35 62 L10 12 H60 Z" fill="#F5C04A" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>
    ${inner || ''}</div>`;
  const side = (S, d, body, noTimer) => `<div style="position: absolute; left: 960px; top: 140px; width: 880px; display: flex; flex-direction: column; gap: 22px">
      <div style="display: flex; align-items: center; gap: 30px">${noTimer || S.hold ? '' : timer(S, 150)}<div style="display: flex; flex-direction: column; gap: 4px">${cap('ΤΟ ΤΑΨΙ', '#F7F3EA')}${tray(d.pot || 0, 250)}</div></div>
      ${body}</div>`;
  const roundTag = (d) => `ΓΥΡΟΣ ${d.round} ΑΠΟ ${d.rounds} · ΣΕΙΡΑ ${d.idx} ΑΠΟ ${(d.order || []).length}`;

  H.pt_how = (S) => howCard(S, 'Πάρ’ τα Όλα', [
    `Ο καθένας ξεκινά με <b>${S.p.start || 10} κουραμπιέδες</b>. Σε κάθε γύρο όλοι βάζουν έναν στο <b>ταψί</b>.`,
    'Με τη σειρά, γυρίζεις τη <b>σβούρα</b> από το κινητό. Το αποτέλεσμα το βλέπεις <b>μόνο εσύ</b>.',
    'Λες ό,τι θέλεις: την αλήθεια ή μια <b>μπλόφα</b>, π.χ. «Πάρ’ τα όλα!». Οι άλλοι έχουν λίγα δευτερόλεπτα να πατήσουν <b>«Ψέματα!»</b>.',
    'Κανείς δεν σε αμφισβήτησε; Ισχύει ό,τι είπες. Σε <b>έπιασαν</b>; Δίνεις 2 σε κάθε κατήγορο. Έλεγες <b>αλήθεια</b>; Σου δίνουν αυτοί 2.',
    'Στο τέλος κάθε κουραμπιές μετράει <b>100 πόντους</b>.'
  ]);

  H.pt_spin = (S) => { const d = S.p; const p = P(S)[d.spinner];
    return root(S, `${bg(S, false)}${head(S, 'ΠΑΡ’ ΤΑ ΟΛΑ', roundTag(d))}
  ${wheel('pt-slow')}
  ${side(S, d, card(0, 0, 880, null, `<div style="display: flex; align-items: center; gap: 22px">${av(p, 120)}<div style="display: flex; flex-direction: column; gap: 4px">${cap('ΣΕΙΡΑ ΣΟΥ')}<span style="font-weight: 900; font-size: 54px; line-height: 1">${nm(p)}</span></div></div>
    <span style="font-weight: 800; font-size: 32px; line-height: 1.25">Πάτα <b>«Γύρνα τη σβούρα»</b> στο κινητό σου. Μόνο εσύ θα δεις τι έπεσε.</span>`, 'position: relative; padding: 26px 30px; display: flex; flex-direction: column; gap: 18px'))}
  ${strip(S, d)}`); };

  // κρυφό αποτέλεσμα: η σβούρα θολή κάτω από ένα πανί
  const hidden = `<div style="position: absolute; inset: 70px; border-radius: 50%; background: rgba(30,19,12,.55); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; color: ${CREAM}">
      <span style="font-size: 150px; line-height: 1">🤫</span><span class="kf-lbl" style="font-size: 36px; letter-spacing: 3px">ΚΡΥΦΟ</span></div>`;

  H.pt_claim = (S) => { const d = S.p; const p = P(S)[d.spinner];
    return root(S, `${bg(S, false)}${head(S, 'ΠΑΡ’ ΤΑ ΟΛΑ', roundTag(d))}
  ${wheel('', 'transform: rotate(23deg)', hidden)}
  ${side(S, d, card(0, 0, 880, null, `<div style="display: flex; align-items: center; gap: 22px">${av(p, 120)}<div style="display: flex; flex-direction: column; gap: 4px">${cap('ΚΟΙΤΑΕΙ ΚΡΥΦΑ')}<span style="font-weight: 900; font-size: 54px; line-height: 1">${nm(p)}</span></div></div>
    <span style="font-weight: 800; font-size: 32px; line-height: 1.25">Η σβούρα σταμάτησε. Τώρα διαλέγει <b>τι θα πει</b>. Αλήθεια ή μπλόφα;</span>
    <span style="font-weight: 700; font-size: 26px; color: #6B5A4A">Όλοι οι άλλοι: δάχτυλο έτοιμο στο <b>«Ψέματα!»</b>.</span>`, 'position: relative; padding: 26px 30px; display: flex; flex-direction: column; gap: 16px'))}
  ${strip(S, d)}`); };

  H.pt_doubt = (S) => { const d = S.p; const f = F(d.claim); const pm = P(S); const p = pm[d.spinner];
    return root(S, `${bg(S, false)}${head(S, 'ΠΑΡ’ ΤΑ ΟΛΑ', roundTag(d))}
  ${wheel('', 'transform: rotate(23deg)', hidden)}
  ${side(S, d, `<div class="kf-card pt-in" style="position: relative; background: ${f[2]}; color: ${CREAM}; padding: 26px 32px; display: flex; flex-direction: column; gap: 8px">
      <span style="display: flex; align-items: center; gap: 14px">${av(p, 80)}<span class="kf-lbl" style="font-size: 28px; letter-spacing: 2px">${nm(p).toLocaleUpperCase('el')} ΛΕΕΙ:</span></span>
      <span class="kf-sign" style="font-size: ${f[1].length > 14 ? 60 : f[1].length > 9 ? 74 : 92}px; line-height: 1.02; color: ${CREAM}">«${E(f[1])}»</span>
      <span style="font-weight: 700; font-size: 26px; opacity: .9">${E(KF.PTDO[d.claim] || '')}</span></div>
    <div class="kf-card" style="position: relative; background: #FFFFFF; color: ${INK}; padding: 20px 28px; display: flex; flex-direction: column; gap: 12px">
      ${cap('ΤΟΝ/ΤΗΝ ΠΙΣΤΕΥΕΤΕ;', '#B8322A')}
      <span style="font-weight: 900; font-size: 40px; line-height: 1.1">${d.doubt && d.doubt.length ? `«Ψέματα!» ${d.doubt.length === 1 ? 'φωνάζει' : 'φωνάζουν'}:` : 'Πατήστε «Ψέματα!» στο κινητό, αν δεν τον/την πιστεύετε!'}</span>
      ${d.doubt && d.doubt.length ? `<div style="display: flex; flex-wrap: wrap; gap: 10px">${d.doubt.map((id) => `<span class="pt-in" style="display: inline-flex; align-items: center; gap: 8px; padding: 4px 14px 4px 4px; border-radius: 30px; background: #F4B3A3; font-weight: 900; font-size: 26px">${av(pm[id], 52)}${nm(pm[id])}</span>`).join('')}</div>` : ''}
    </div>`)}
  ${strip(S, d, (id) => (d.doubt || []).includes(id) ? '<span style="position: absolute; top: -16px; right: -10px; font-size: 40px">🫵</span>' : '')}`); };

  H.pt_reveal = (S) => { const d = S.p; const pm = P(S); const p = pm[d.spinner]; const r = d.res || {}; const real = F(d.face); const said = F(d.claim);
    const verdict = !r.doubt || !r.doubt.length
      ? (r.lie ? ['ΜΠΛΟΦΑ ΠΟΥ ΠΕΡΑΣΕ!', '#8C6FE0', `Κανείς δεν τον/την αμφισβήτησε, οπότε ισχύει το «${E(said[1])}».`] : ['ΑΛΗΘΕΙΑ', '#2E9C78', `Ισχύει το «${E(said[1])}».`])
      : (r.lie ? ['ΨΕΜΑΤΑ!', '#B8322A', `Τον/την έπιασαν! Δίνει 2 σε κάθε κατήγορο και ισχύει η αλήθεια: «${E(real[1])}».`] : ['ΑΛΗΘΕΙΑ!', '#2E9C78', `Έλεγε αλήθεια! Κάθε κατήγορος του/της δίνει 2.`]);
    const moves = Object.entries(r.moves || {}).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
    return root(S, `${bg(S, false)}${head(S, 'ΠΑΡ’ ΤΑ ΟΛΑ', roundTag(d))}
  ${wheel('pt-stop', `--to: ${KF.svouraAngle(d.face)}deg`)}
  ${side(S, d, `<div class="kf-card pt-in" style="position: relative; background: #FFFFFF; color: ${INK}; padding: 22px 30px; display: flex; flex-direction: column; gap: 10px; animation-delay: 2.3s">
      <div style="display: flex; gap: 18px; align-items: stretch">
        <div style="flex: 1; display: flex; flex-direction: column; gap: 4px">${cap('ΕΙΠΕ')}<span style="font-weight: 900; font-size: 36px; line-height: 1.05; color: ${said[2]}">«${E(said[1])}»</span></div>
        <div style="flex: 1; display: flex; flex-direction: column; gap: 4px">${cap('ΕΠΕΣΕ')}<span style="font-weight: 900; font-size: 36px; line-height: 1.05; color: ${real[2]}">${E(real[1])}</span></div>
      </div>
      <span class="kf-stamp pt-shake" style="align-self: flex-start; font-weight: 900; font-size: 54px; padding: 2px 20px; border-radius: 16px; border: 6px solid ${verdict[1]}; color: ${verdict[1]}; transform: rotate(-4deg); animation-delay: 2.6s">${verdict[0]}</span>
      <span style="font-weight: 700; font-size: 26px; line-height: 1.25">${verdict[2]}</span>
      ${moves.length ? `<div style="display: flex; flex-wrap: wrap; gap: 10px">${moves.map(([id, n]) => `<span style="display: inline-flex; align-items: center; gap: 8px; padding: 4px 14px 4px 4px; border-radius: 30px; background: ${n > 0 ? '#CFE8D8' : '#F4B3A3'}; font-weight: 900; font-size: 26px">${av(pm[id], 46)}${nm(pm[id])} ${n > 0 ? '+' : ''}${n}${KF.kour(24)}</span>`).join('')}</div>` : ''}
    </div>`, true)}
  ${strip(S, d)}`); };

  H.pt_table = (S) => { const d = S.p; const pm = P(S);
    const ids = Object.keys(d.stack || {}).filter((id) => pm[id]).sort((a, b) => (d.stack[b] || 0) - (d.stack[a] || 0));
    const top = Math.max(1, ...ids.map((id) => d.stack[id] || 0));
    return root(S, `${bg(S)}${head(S, 'ΠΑΡ’ ΤΑ ΟΛΑ', d.last ? 'ΤΕΛΟΣ' : `ΤΕΛΟΣ ΓΥΡΟΥ ${d.round}`)}
  ${card(80, 140, 1160, 860, `<span class="kf-sign" style="font-size: 72px; line-height: 1; color: #1B2A4A; text-shadow: none">${d.last ? 'Οι κουραμπιέδες μετρήθηκαν' : 'Πώς πάνε οι στοίβες'}</span>
    <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; gap: 6px">${ids.slice(0, 10).map((id, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 16px; animation-delay: ${(i * 0.08).toFixed(2)}s">
      <span class="kf-num" style="width: 44px; font-size: 34px; text-align: right">${i + 1}</span>${av(pm[id], 58)}
      <span style="width: 260px; font-weight: 900; font-size: 32px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm(pm[id])}</span>
      <div style="flex: 1; height: 34px; border-radius: 17px; background: rgba(30,19,12,.1); overflow: hidden"><div style="width: ${Math.round(100 * (d.stack[id] || 0) / top)}%; height: 100%; border-radius: 17px; background: linear-gradient(90deg, #F5C04A, #E0603D)"></div></div>
      <span style="display: flex; align-items: center; gap: 6px; width: 110px; font-weight: 900; font-size: 34px">${KF.kour(36)}${d.stack[id] || 0}</span></div>`).join('')}</div>
    ${nextBtn(S, d.last ? 'Στο τέλος' : 'Επόμενος γύρος')}`, 'padding: 36px 44px; display: flex; flex-direction: column; gap: 18px')}
  <div style="position: absolute; left: 1300px; top: 200px; display: flex; flex-direction: column; align-items: center; gap: 14px">${cap('ΣΤΟ ΤΑΨΙ ΕΜΕΙΝΑΝ', '#F7F3EA')}${tray(d.pot || 0, 460)}</div>`); };

  // =====================================================================
  // ΤΟ ΨΕΜΑ
  // =====================================================================
  const RK = (r, form) => (KF.YR[r] || KF.YR[1])[form];
  const felt = (inner) => `<div style="position: absolute; left: 80px; top: 130px; width: 1160px; height: 720px; border-radius: 340px / 260px; background: radial-gradient(ellipse at 50% 40%, #2E8B57, #1E5C3A 75%); border: 14px solid #6B4A2E; box-shadow: inset 0 0 60px rgba(0,0,0,.35), 0 20px 40px rgba(0,0,0,.3)">${inner}</div>`;
  const pileView = (n, lifted) => { const show = Math.min(n, 14); let h = ''; for (let i = 0; i < show; i++) h += `<div style="position: absolute; left: ${(i * 13) % 50 - 25}px; top: ${-i * 2}px; transform: rotate(${((i * 37) % 30) - 15}deg)">${KF.ycard(null, 120)}</div>`;
    return `<div style="position: absolute; left: 520px; top: 380px; width: 120px; height: 168px">${h}${lifted || ''}<span class="kf-num" style="position: absolute; left: 150px; top: 50px; font-size: 54px; color: ${CREAM}; text-shadow: 0 4px 0 rgba(0,0,0,.4)">${n}</span></div>`; };
  const ask = (r) => `<div style="position: absolute; left: 50%; top: 34px; transform: translateX(-50%); display: flex; align-items: center; gap: 18px; padding: 10px 26px 10px 12px; border-radius: 60px; background: rgba(0,0,0,.35); color: ${CREAM}">
      ${KF.ycard({ r, s: 0 }, 64)}<span style="display: flex; flex-direction: column"><span class="kf-lbl" style="font-size: 22px; letter-spacing: 3px; opacity: .85">ΖΗΤΑΜΕ</span><span class="kf-sign" style="font-size: 56px; line-height: 1; color: ${CREAM}">${E(RK(r, 2))}</span></span></div>`;
  const seats = (S, d, mark) => { const pm = P(S); const ids = d.order || []; const sz = ids.length > 10 ? 54 : ids.length > 7 ? 64 : 76;
    return `<div style="position: absolute; left: 80px; width: 1160px; top: 880px; display: flex; justify-content: center; flex-wrap: wrap; gap: 10px">${ids.map((id) => { const p = pm[id]; if (!p) return ''; const on = id === d.cur; const n = (d.counts || {})[id] || 0;
      return `<div style="position: relative; display: flex; align-items: center; gap: 8px; padding: 6px 14px 6px 6px; border-radius: 40px; background: ${on ? '#F5C04A' : 'rgba(255,255,255,.9)'}; color: ${INK}; ${on ? 'transform: translateY(-8px); box-shadow: 0 10px 20px rgba(0,0,0,.25)' : ''}">${av(p, sz)}<span style="display: flex; flex-direction: column; line-height: 1"><span style="font-weight: 900; font-size: ${sz > 60 ? 22 : 18}px; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(p)}</span><span style="display: flex; align-items: center; gap: 4px; font-weight: 900; font-size: ${sz > 60 ? 22 : 18}px">🂠 ${n}</span></span>${mark ? mark(id) : ''}</div>`; }).join('')}</div>`; };
  const yside = (S, title, body) => `<div style="position: absolute; left: 1290px; top: 140px; width: 560px; display: flex; flex-direction: column; gap: 20px">
      <div style="display: flex; align-items: center; gap: 20px">${S.hold ? '' : timer(S, 150)}<span style="font-weight: 900; font-size: 42px; line-height: 1.05; color: ${CREAM}; text-shadow: 0 4px 0 ${INK}">${title}</span></div>${body}</div>`;
  const ytag = (d) => `ΣΕΙΡΑ ${d.turn} · ΤΟ ΠΟΛΥ ${d.maxTurns}`;

  H.ys_how = (S) => howCard(S, 'Το Ψέμα', [
    `Ο καθένας παίρνει <b>${S.p.hand || 7} χαρτιά</b> στο κινητό. Κερδίζει όποιος τα <b>ξεφορτωθεί πρώτος</b>.`,
    'Κάθε σειρά <b>ζητάμε ένα νούμερο</b>: πρώτα Άσσους, μετά Δυάρια, Τριάρια, και πάει λέγοντας.',
    'Στη σειρά σου ρίχνεις <b>1 έως 4 χαρτιά κλειστά</b> και λες ότι είναι όλα το νούμερο που ζητάμε. Δεν τα έχεις; <b>Μπλόφαρε!</b>',
    'Αν δεν σε πιστεύουν, πατάνε <b>«Ψέμα!»</b>. Ψέμα; Παίρνεις <b>όλη τη στοίβα</b>. Αλήθεια; Την παίρνει αυτός που φώναξε.'
  ]);
  H.ys_turn = (S) => { const d = S.p; const p = P(S)[d.cur];
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΨΕΜΑ', ytag(d))}
  ${felt(`${ask(d.rank)}${pileView(d.pile)}`)}
  ${yside(S, 'Παίζει…', `<div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 22px 26px; display: flex; flex-direction: column; gap: 14px">
      <div style="display: flex; align-items: center; gap: 18px">${av(p, 100)}<span style="font-weight: 900; font-size: 44px; line-height: 1">${nm(p)}</span></div>
      <span style="font-weight: 800; font-size: 28px; line-height: 1.25">Διαλέγει 1 έως 4 χαρτιά στο κινητό και τα ρίχνει κλειστά. Θα πει ότι είναι <b>${E(RK(d.rank, 2))}</b>.</span></div>`)}
  ${seats(S, d)}`); };
  H.ys_doubt = (S) => { const d = S.p; const pm = P(S); const pl = d.played || {}; const p = pm[pl.id];
    const lifted = Array.from({ length: pl.n || 0 }, (_, i) => `<div class="pt-in" style="position: absolute; left: ${i * 70 - ((pl.n || 1) - 1) * 35}px; top: -200px; transform: rotate(${(i - (pl.n - 1) / 2) * 8}deg); animation-delay: ${(i * 0.08).toFixed(2)}s">${KF.ycard(null, 120)}</div>`).join('');
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΨΕΜΑ', ytag(d))}
  ${felt(`${ask(pl.rank)}${pileView(d.pile, lifted)}`)}
  ${yside(S, '', `<div class="kf-card pt-in" style="position: relative; background: #1E5C3A; color: ${CREAM}; padding: 22px 28px; display: flex; flex-direction: column; gap: 8px">
      <span style="display: flex; align-items: center; gap: 14px">${av(p, 70)}<span class="kf-lbl" style="font-size: 26px; letter-spacing: 2px">${nm(p).toLocaleUpperCase('el')} ΛΕΕΙ:</span></span>
      <span class="kf-sign" style="font-size: 76px; line-height: 1; color: ${CREAM}">«${E(KF.yclaim(pl.n, pl.rank))}»</span></div>
    <div class="kf-card" style="position: relative; background: #FFFFFF; color: ${INK}; padding: 20px 26px; display: flex; flex-direction: column; gap: 10px">
      ${d.doubter ? `<span style="display: flex; align-items: center; gap: 14px; font-weight: 900; font-size: 40px">${av(pm[d.doubter], 70)}«Ψέμα!»</span>` : `<span style="font-weight: 900; font-size: 36px; line-height: 1.15">Δεν τον/την πιστεύετε; Πατήστε <span style="color: #B8322A">«Ψέμα!»</span> στο κινητό. Μετράει ο πρώτος!</span>`}</div>`)}
  ${seats(S, d)}`); };
  H.ys_reveal = (S) => { const d = S.p; const pm = P(S); const r = d.res || {}; const by = pm[r.by]; const tk = pm[r.taker];
    const cards = (r.cards || []).map((c, i) => `<div class="pt-in" style="position: absolute; left: ${i * 112 - ((r.cards || []).length - 1) * 56 - 5}px; top: -220px; transform: rotate(${(i - ((r.cards || []).length - 1) / 2) * 6}deg); animation-delay: ${(0.3 + i * 0.25).toFixed(2)}s">${KF.ycard(c, 130, c.r !== r.rank ? 'box-shadow: 0 0 0 6px #B8322A' : 'box-shadow: 0 0 0 6px #2E9C78')}</div>`).join('');
    const v = !r.doubter ? (r.lie ? ['ΠΕΡΑΣΕ!', '#8C6FE0', 'Ήταν ψέμα, αλλά κανείς δεν φώναξε.'] : ['ΑΛΗΘΕΙΑ', '#2E9C78', 'Κανείς δεν φώναξε. Τα χαρτιά μένουν στη στοίβα.'])
      : (r.lie ? ['ΨΕΜΑ!', '#B8322A', `Τον/την έπιασε ${nm(pm[r.doubter])}! Η στοίβα πάει στον/στην ${nm(tk)}.`] : ['ΑΛΗΘΕΙΑ!', '#2E9C78', `Έλεγε αλήθεια! Η στοίβα πάει σε αυτόν/ή που φώναξε: ${nm(tk)}.`]);
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΨΕΜΑ', ytag(d))}
  ${felt(`${ask(r.rank)}${pileView(r.taker ? 0 : d.pile, cards)}`)}
  ${yside(S, '', `<div class="kf-card pt-in" style="position: relative; background: #FFFFFF; color: ${INK}; padding: 22px 28px; display: flex; flex-direction: column; gap: 12px; animation-delay: .9s">
      <span style="display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 28px">${av(by, 60)}${nm(by)} είπε «${E(KF.yclaim(r.n, r.rank))}»</span>
      <span class="kf-stamp pt-shake" style="align-self: flex-start; font-weight: 900; font-size: 58px; padding: 2px 20px; border-radius: 16px; border: 6px solid ${v[1]}; color: ${v[1]}; transform: rotate(-4deg); animation-delay: 1.2s">${v[0]}</span>
      <span style="font-weight: 700; font-size: 27px; line-height: 1.25">${v[2]}</span>
      ${r.winner ? `<span class="kf-pop" style="font-weight: 900; font-size: 36px; color: #B8322A">🎉 ${nm(pm[r.winner])} ξεφορτώθηκε όλα τα χαρτιά!</span>` : ''}</div>`)}
  ${seats(S, d, (id) => (id === r.taker ? '<span style="position: absolute; top: -18px; right: -6px; font-size: 34px">📥</span>' : ''))}`); };

  // =====================================================================
  // ΤΟ ΚΟΜΠΟΛΟΪ
  // =====================================================================
  const ring = (S, d, opt) => { const pm = P(S); const ids = d.order || []; const n = ids.length || 1; const sz = n > 10 ? 74 : n > 6 ? 90 : 104;
    const cx = 640, cy = 600, rx = 500, ry = 300;
    return ids.map((id, i) => { const p = pm[id]; if (!p) return ''; const a = (i / n) * Math.PI * 2 - Math.PI / 2; const x = cx + Math.cos(a) * rx; const y = cy + Math.sin(a) * ry;
      const hold = opt.holder === id; const boom = opt.boom === id; const prev = opt.prev === id;
      return `<div style="position: absolute; left: ${Math.round(x)}px; top: ${Math.round(y)}px; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 6px; ${boom ? 'filter: grayscale(.2)' : ''}">
        <div style="position: relative">${av(p, hold || boom ? sz + 26 : sz)}${hold ? `<div class="ko-wob" style="position: absolute; right: -70px; top: -50px">${KF.kompoloi(116, true)}</div>` : ''}${boom ? '<span style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%)"><span class="pt-in" style="display: block; font-size: 120px; line-height: 1">💥</span></span>' : ''}</div>
        <span style="position: relative; z-index: 2; padding: 2px 14px; border-radius: 20px; background: ${hold ? '#F5C04A' : boom ? '#B8322A' : 'rgba(255,255,255,.92)'}; color: ${boom ? CREAM : INK}; font-weight: 900; font-size: ${sz > 90 ? 24 : 20}px; white-space: nowrap; max-width: 170px; overflow: hidden; text-overflow: ellipsis">${prev ? '↩ ' : ''}${nm(p)}</span></div>`; }).join(''); };
  const kcat = (d) => `<div style="position: absolute; left: 640px; top: 600px; transform: translate(-50%, -50%); width: 520px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px">
      <span class="kf-lbl" style="font-size: 24px; letter-spacing: 4px; color: ${CREAM}; opacity: .85">ΚΑΤΗΓΟΡΙΑ</span>
      <span class="kf-sign" style="font-size: ${d.cat && d.cat.length > 28 ? 50 : 64}px; line-height: 1.05; color: ${CREAM}; text-shadow: 0 5px 0 ${INK}">${E(d.cat || '')}</span></div>`;
  const words = (S, d, all) => { const pm = P(S); const list = all || d.words || [];
    return `<div class="kf-card" style="position: relative; background: ${CREAM}; color: ${INK}; padding: 18px 22px; display: flex; flex-direction: column; gap: 10px">
      <span class="kf-lbl" style="font-size: 22px; letter-spacing: 3px">${all ? 'ΕΙΠΑΤΕ' : 'ΤΕΛΕΥΤΑΙΑ'} · ${d.n || list.length}</span>
      ${list.length ? `<div style="display: flex; flex-wrap: wrap; gap: 8px">${list.slice(all ? -14 : -8).reverse().map((w, i) => `<span class="${i === 0 && !all ? 'pt-in' : ''}" style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 14px 3px 3px; border-radius: 26px; background: ${i === 0 && !all ? '#F5C04A' : '#EFE6D3'}; font-weight: 900; font-size: 24px">${av(pm[w.id], 38)}${E(w.w)}</span>`).join('')}</div>` : '<span style="font-weight: 700; font-size: 26px">Κανείς δεν έγραψε ακόμα…</span>'}</div>`; };
  const kside = (S, body) => `<div style="position: absolute; left: 1290px; top: 140px; width: 560px; display: flex; flex-direction: column; gap: 18px">${body}</div>`;
  const ktag = (d) => `ΓΥΡΟΣ ${d.round} ΑΠΟ ${d.rounds}`;
  if (!document.getElementById('ko-css')) { const k = document.createElement('style'); k.id = 'ko-css';
    k.textContent = '@keyframes koWob{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}.ko-wob{animation:koWob .35s ease-in-out infinite;transform-origin:50% 0}.kf-calm .ko-wob{animation:none}'; document.head.appendChild(k); }

  H.ko_how = (S) => howCard(S, 'Το Κομπολόι', [
    'Βγαίνει μια <b>κατηγορία</b>, π.χ. «Ελληνικό νησί». Κάποιος ξεκινά με το κομπολόι.',
    'Όποιος το έχει <b>γράφει μια λέξη</b> που ταιριάζει και <b>το πετάει</b> σε άλλον. Λέξη που ειπώθηκε δεν ξαναμετράει.',
    'Δεν το πετάς <b>πίσω</b> σε αυτόν/ή που σου το έδωσε. Κάθε πέταμα <b>+100</b>.',
    'Ένα <b>κρυφό φυτίλι</b> καίγεται. Όταν σκάσει, όποιος το κρατάει <b>κάηκε</b>. Όλοι οι άλλοι <b>+150</b>.'
  ]);
  H.ko_cat = (S) => { const d = S.p; const pm = P(S);
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΚΟΜΠΟΛΟΪ', ktag(d))}${ring(S, d, { holder: d.holder })}${kcat(d)}
  ${kside(S, `<div class="kf-card pt-in" style="position: relative; background: #C26A1E; color: ${CREAM}; padding: 22px 26px; display: flex; flex-direction: column; gap: 10px">
      <span style="font-weight: 900; font-size: 40px; line-height: 1.1">Έτοιμοι;</span>
      <span style="display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 28px">${av(pm[d.holder], 60)}Ξεκινά ${nm(pm[d.holder])}</span></div>`)}`); };
  H.ko_play = (S) => { const d = S.p; const pm = P(S);
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΚΟΜΠΟΛΟΪ', ktag(d))}${ring(S, d, { holder: d.holder, prev: d.prev })}${kcat(d)}
  ${kside(S, `<div class="kf-card" style="position: relative; background: #FFFFFF; color: ${INK}; padding: 20px 24px; display: flex; align-items: center; gap: 16px">
      ${av(pm[d.holder], 80)}<span style="display: flex; flex-direction: column; gap: 4px"><span class="kf-lbl" style="font-size: 20px; letter-spacing: 2px; color: #B8322A">ΤΟ ΚΡΑΤΑΕΙ</span><span style="font-weight: 900; font-size: 40px; line-height: 1">${nm(pm[d.holder])}</span></span></div>
    ${words(S, d)}
    <span style="font-weight: 800; font-size: 26px; color: ${CREAM}; text-shadow: 0 3px 0 ${INK}">🧨 Το φυτίλι καίγεται. Πόσο ακόμα; Κανείς δεν ξέρει.</span>`)}`); };
  H.ko_boom = (S) => { const d = S.p; const pm = P(S); const b = d.boom || {};
    return root(S, `${bg(S, false)}${head(S, 'ΤΟ ΚΟΜΠΟΛΟΪ', ktag(d))}${ring(S, d, { boom: b.id })}
  <div style="position: absolute; left: 640px; top: 600px; transform: translate(-50%, -50%); text-align: center; width: 560px"><span class="kf-sign pt-in" style="display: inline-block; font-size: 110px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}">ΜΠΑΜ!</span></div>
  ${kside(S, `<div class="kf-card pt-in" style="position: relative; background: #B8322A; color: ${CREAM}; padding: 22px 26px; display: flex; align-items: center; gap: 16px">${av(pm[b.id], 90)}<span style="display: flex; flex-direction: column; gap: 4px"><span style="font-weight: 900; font-size: 42px; line-height: 1">Κάηκε ${nm(pm[b.id])}!</span><span style="font-weight: 700; font-size: 24px">Όλοι οι άλλοι +150</span></span></div>
    ${words(S, d, b.words || [])}`)}`); };

  // =====================================================================
  // ΠΟΙΟΣ ΘΑ…; (Βραδιά)
  // =====================================================================
  const HX = KF.HX; const BLUE = '#3D63C9';
  const baseIntro = H.intro;
  H.intro = (S, ui) => {
    if (!S.round || S.round.type !== 'poios') return baseIntro(S, ui);
    const ex = S.mode === 'hot' ? '«Ποιος θα στείλει μήνυμα στον/στην πρώην απόψε;»' : '«Ποιος θα ξεχάσει τα κλειδιά του στον δικό του γάμο;»';
    return root(S, `${bg(S, true)}
  <div class="kf-pop" style="position: absolute; left: 150px; top: 250px; width: 560px; height: 560px; border-radius: 50%; border: 10px solid ${INK}; box-sizing: border-box; background: repeating-conic-gradient(${BLUE} 0deg 10deg, #B9CBF4 10deg 20deg); box-shadow: 0 16px 0 ${INK}; display: flex; align-items: center; justify-content: center">
    <div style="width: 380px; height: 380px; border-radius: 50%; border: 10px solid ${INK}; box-sizing: border-box; background: ${CREAM}; display: flex; align-items: center; justify-content: center"><div class="kf-wiggle">${C.Icon({ kind: 'poios', size: 290 })}</div></div></div>
  <div style="position: absolute; left: 800px; top: 220px; width: 960px; display: flex; flex-direction: column; gap: 24px">
    <span class="kf-lbl kf-drop" style="align-self: flex-start; font-size: 34px; height: 60px; padding: 0 22px; display: inline-flex; align-items: center; border-radius: 30px; border: 5px solid ${INK}; background: ${BLUE}; color: ${CREAM}; box-shadow: 0 6px 0 ${INK}">ΓΥΡΟΣ ${S.round.n} ΑΠΟ ${S.round.of}</span>
    <h1 class="kf-sign kf-stamp" style="margin: 0; font-size: 150px; animation-delay: .3s">Ποιος θα…;</h1>
    <p class="kf-rise" style="margin: 0; font-weight: 800; font-size: 46px; line-height: 1.15; color: ${S.mode === 'hot' ? '#FFF1F6' : INK}; ${S.mode === 'hot' ? `text-shadow: 0 3px 0 ${INK}` : ''}; animation-delay: .6s">Ψηφίστε ποιος από την παρέα ταιριάζει. Αν ψηφίσεις όπως οι περισσότεροι, +200.</p>
    <div class="kf-card kf-marble kf-rise" style="padding: 20px 28px; display: flex; flex-direction: column; gap: 8px; color: ${INK}; animation-delay: .85s"><span class="kf-lbl" style="font-size: 26px; color: ${BLUE}">ΠΑΡΑΔΕΙΓΜΑ</span><span style="font-weight: 800; font-size: 40px; line-height: 1.2">${ex}</span></div>
  </div>`);
  };
  const pwHead = (S, d) => `<div style="position: absolute; left: 110px; top: 54px; display: flex; gap: 16px; align-items: center">${HX.roundChip(S)}${d.count > 1 ? HX.chip(S, `ΕΡΩΤΗΣΗ ${d.idx} / ${d.count}`, HX.hot(S) ? '#2A0A1C' : CREAM, HX.hot(S) ? '#FFF1F6' : INK) : ''}</div>`;
  H.pw_q = (S) => { const d = S.p; const pm = P(S); const done = d.done || []; const ids = d.cands || []; const n = ids.length; const sz = n > 12 ? 96 : n > 8 ? 120 : 160;
    return root(S, `${bg(S, false)}${pwHead(S, d)}
  <div class="kf-card kf-marble" style="position: absolute; left: 110px; top: 160px; width: 1240px; min-height: 330px; box-sizing: border-box; padding: 34px 44px; display: flex; flex-direction: column; justify-content: center; gap: 14px; color: ${INK}">
    <span class="kf-lbl" style="font-size: 30px; color: ${BLUE}">ΨΗΦΙΣΤΕ ΣΤΟ ΚΙΝΗΤΟ</span>
    <span style="font-weight: 900; font-variation-settings: 'FLAR' 30; font-size: ${HX.fitSize(d.q, 92, 84, 72, 60)}px; line-height: 1.06">${E(d.q)}</span></div>
  <div style="position: absolute; left: 1430px; top: 160px">${timer(S, 360)}</div>
  <div style="position: absolute; left: 110px; right: 110px; top: 600px; display: flex; flex-wrap: wrap; justify-content: center; gap: 22px 34px">
    ${ids.map((id) => { const p = pm[id]; if (!p) return ''; const ok = done.includes(id);
      return `<div style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; opacity: ${ok ? 1 : 0.55}">${av(p, sz)}${ok ? `<span class="kf-pop" style="position: absolute; right: -6px; top: -6px; width: 46px; height: 46px; border-radius: 50%; background: #2E9C78; border: 4px solid ${INK}; color: ${CREAM}; font-weight: 900; font-size: 26px; display: flex; align-items: center; justify-content: center">✓</span>` : ''}
        <span style="padding: 2px 14px; border-radius: 18px; background: ${CREAM}; color: ${INK}; font-weight: 900; font-size: ${sz > 100 ? 26 : 21}px; max-width: ${sz + 60}px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">${nm(p)}</span></div>`; }).join('')}
  </div>`); };
  H.pw_a = (S) => { const d = S.p; const pm = P(S); const r = d.res || {}; const rows = (r.rows || []).slice(0, 6); const max = rows.length ? rows[0].n : 1; const top = r.top || [];
    const tp = top.map((id) => pm[id]).filter(Boolean);
    const title = !tp.length ? 'Κανείς δεν ψήφισε!' : tp.length === 1 ? `${nm(tp[0])}!` : tp.length === 2 ? `${nm(tp[0])} και ${nm(tp[1])}!` : 'Ισοπαλία!';
    return root(S, `${bg(S, false)}${pwHead(S, d)}
  <div style="position: absolute; left: 110px; right: 110px; top: 140px"><span style="font-weight: 900; font-variation-settings: 'FLAR' 60; font-size: ${HX.fitSize(d.q, 60, 56, 50, 44)}px; line-height: 1.08; color: ${HX.hot(S) ? '#FFF1F6' : CREAM}; text-shadow: 0 4px 0 ${INK}">${E(d.q)}</span></div>
  <div style="position: absolute; left: 110px; top: 300px; width: 640px; display: flex; flex-direction: column; align-items: center; gap: 16px">
    <div class="kf-pop" style="position: relative; display: flex; gap: -20px">${tp.slice(0, 3).map((p, i) => `<div style="margin-left: ${i ? -40 : 0}px">${av(p, tp.length > 1 ? 210 : 290)}</div>`).join('')}<span style="position: absolute; left: 50%; top: -60px; transform: translateX(-50%); font-size: 90px">👑</span></div>
    <span class="kf-sign kf-stamp" style="font-size: ${title.length > 18 ? 70 : 96}px; line-height: 1; color: #F5C04A; text-shadow: 0 6px 0 ${INK}; text-align: center; animation-delay: .5s">${title}</span>
    ${tp.length ? `<span style="font-weight: 800; font-size: 28px; color: ${CREAM}; text-shadow: 0 3px 0 ${INK}">Όσοι το μάντεψαν: +${d.herd || 200}</span>` : ''}
  </div>
  <div style="position: absolute; left: 820px; right: 110px; top: 300px; display: flex; flex-direction: column; gap: 14px">
    ${rows.map((x, i) => { const p = pm[x.id]; if (!p) return ''; const w = Math.round(100 * x.n / Math.max(1, max)); const win = top.includes(x.id);
      return `<div class="kf-rise" style="display: flex; align-items: center; gap: 14px; animation-delay: ${(0.3 + i * 0.15).toFixed(2)}s">${av(p, 70)}
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px"><span style="font-weight: 900; font-size: 26px; color: ${CREAM}; text-shadow: 0 2px 0 ${INK}">${nm(p)}</span>
          <div style="height: 34px; border-radius: 17px; background: rgba(0,0,0,.25); overflow: hidden"><div style="width: ${w}%; height: 100%; border-radius: 17px; background: ${win ? '#F5C04A' : CREAM}"></div></div>
          <div style="display: flex; gap: 4px; flex-wrap: wrap">${x.by.slice(0, 12).map((v) => av(pm[v], 30)).join('')}</div></div>
        <span class="kf-num" style="font-size: 50px; color: ${CREAM}; text-shadow: 0 3px 0 ${INK}; width: 60px; text-align: right">${x.n}</span></div>`; }).join('')}
  </div>`); };
})(window);
