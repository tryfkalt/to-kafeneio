// Οθόνες τηλεόρασης: Πάρ' τα Όλα.
(function (g) {
  'use strict';
  const KF = g.KF, E = KF.E, H = KF.H;
  const { av, bg, timer, root, P } = KF.HX;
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
})(window);
