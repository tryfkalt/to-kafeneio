// Νέα εμφάνιση στην τηλεόραση: εισαγωγή (Καφενείο ή Σκυλάδικο), μενού τραπεζιών, ο Παντελής που «περνάει».
(function (g) {
  'use strict';
  const KF = g.KF, C = g.KF_C, E = KF.E, H = KF.H, T = KF.TH;
  const SERIF = "'Noto Serif Display', serif", COND = "'Fira Sans Extra Condensed', sans-serif";
  const night = (S) => S.mode === 'hot';
  const glow = KF.glow;

  // ---------- ατάκες του Παντελή (πρόχειρες) ----------
  KF.PK = {
    day: {
      menu: ['Διάλεξε τραπέζι, μπρε. Δεν έχω όλη μέρα!', 'Κάθε τραπέζι, άλλο παιχνίδι. Άντε!', 'Κάτσε όπου θες, όλα δικά σου είναι.'],
      intro: ['Καλώς τον! Βαρύ γλυκό ή μέτριο;'],
      react: ['Μυαλό ξουράφι, σαν του παππού σου!', 'Άντε, γιατί θα κρυώσει ο καφές!', 'Ωρέ τι γλέντι είναι αυτό!', 'Μπρε, τι λέτε εκεί πέρα;', 'Έτσι μπράβο, λεβέντες!', 'Σιγά, θα ξυπνήσετε τη γειτονιά!'],
      scores: ['Ο πρώτος κερνάει καφέ, έτσι πάει εδώ.', 'Ο τελευταίος πλένει τα φλιτζάνια!', 'Άντε, ακόμα δεν τελειώσαμε.'],
      final: ['Μπράβο, λεβέντη μου! Σαν τον θείο μου τον Μήτσο.']
    },
    night: {
      menu: ["Γρήγορα, η μπύρα ζεσταίνεται.", "Διαλέξτε, νεολαία. Ο θείος περιμένει.", "Ό,τι γίνεται εδώ, μένει εδώ. Διάλεξε.", "Άντε, γιατί στις 3 κλείνει η κουζίνα κι ανοίγουν οι εξομολογήσεις."],
      intro: ["Έλα, μπες. Η πρώτη γύρα πάει πάνω μου."],
      react: ["Διάβασες ή απλώς είσαι νηφάλιος;", "Άλλο ένα σφηνάκι και θα το βρεις.", "Ωχ, αυτό δεν θα το πω στη μάνα σου.", "Ρε, εγώ στην ηλικία σου το έκανα σε βάρκα.", "Ψέματα λες. Το βλέπω, έχω 40 χρόνια πίσω από μπάρα.", "Χαλαρά, κανείς δεν κρίνει. Εγώ λίγο.", "Αυτό ήταν πιο άβολο κι από το πρώτο μου ραντεβού. Και τότε έσπασε το κρεβάτι.", "Μπράβο, βρε αλήτη!", "Σιγά μην είσαι κι αθώος τώρα.", "Το σημειώνω. Για εκβιασμό, όχι τίποτα άλλο.", "Είσαι για κλείσιμο ή για ποτάκι ακόμα;", "Τέτοια έκανα κι εγώ. Γι’ αυτό είμαι ακόμα ανύπαντρος."],
      scores: ["Τα ποτά τα πληρώνει ο τελευταίος.", "Ο πρώτος να κεράσει γύρα. Κανόνας του μαγαζιού.", "Ο τελευταίος γυρνάει σπίτι με τα παπούτσια στο χέρι.", "Κάποιοι εδώ παίζουν καλύτερα απ’ όσο φλερτάρουν."],
      final: ["Μπράβο ρε! Τα ποτά τα πληρώνει ο τελευταίος.", "Νίκησες. Τώρα πήγαινε γράψε «ξύπνιος;» σε κάποιον, το αξίζεις."]
    }
  };
  KF.PK.day.tables = {"vradia": ["Η Βραδιά, μπρε! Δέκα παιχνίδια κι ο τελευταίος πλένει τα φλιτζάνια.", "Απ’ όλα έχει η Βραδιά, σαν τον μεζέ της κυρα-Λένης."], "zavolia": ["Ζαβολιά! Κάποιος εδώ μέσα λέει ψέματα. Πάντα κάποιος λέει.", "Ωρέ, πρόσεχε ποιον κοιτάς. Ο ζαβολιάρης κοιτάει πίσω."], "tragiaskes": ["Τραγιάσκες, σαν του παππού σου. Τη δική σου δεν τη βλέπεις, μπρε!", "Εδώ θέλει μυαλό, όχι φωνές. Σιωπή και σκέψη."], "flitzani": ["Θα σας πω το φλιτζάνι σαν τη γιαγιά μου. Δρόμος, λεφτά και γαμπρός!", "Γύρνα το φλιτζάνι, μπρε, να δούμε τι γράφει."], "proxenio": ["Προξενιό! Τριάντα χρόνια παντρεύω το χωριό. Ένας μόνο χώρισε.", "Έλα να σε προξενέψω, μπρε, μη μείνεις στο ράφι."], "panigyri": ["Πανηγύρι! Τρέξιμο, σκοινί, μετάλλια. Και μετά σουβλάκια.", "Φέρτε τα κινητά, θα τρέξουμε σαν τον Δεκαπενταύγουστο!"]};
  KF.PK.night.tables = {"vradia": ["Η Βραδιά. Δέκα παιχνίδια κι εξομολογήσεις που θα τις μετανιώσετε αύριο.", "Ό,τι λέγεται στη Βραδιά, μένει στη Βραδιά. Και στα screenshots."], "zavolia": ["Ζαβολιά. Σαν τις σχέσεις σας: όλοι χαμογελάνε, κάποιος σε πουλάει.", "Ψέματα λέτε έτσι κι αλλιώς. Εδώ τουλάχιστον παίρνετε πόντους."], "tragiaskes": ["Τραγιάσκες. Δεν βλέπεις τη δική σου, όπως δεν βλέπεις τις κόκκινες σημαίες.", "Σιωπή και σκέψη. Ξέρω, δύσκολο μετά το τρίτο ποτό."], "flitzani": ["Το φλιτζάνι λέει ότι απόψε δεν γυρνάς μόνος σπίτι.", "Βλέπω πρώην στο φλιτζάνι σου. Πάλι."], "proxenio": ["Προξενιό. Καλύτερο από το Tinder: εδώ σε βλέπουμε κι από κοντά.", "Θα σε ταιριάξουμε. Αν δεν σε πάρει κανείς, σε παίρνω εγώ για λάντζα."], "panigyri": ["Πανηγύρι. Ιδρώνετε κι εδώ, όχι μόνο στο κρεβάτι.", "Για να δούμε ποιος έχει ακόμα αντανακλαστικά μετά τα σφηνάκια."]};
  KF.PK.day.tables.partaola = ["Πάρ’ τα όλα, μπρε! Σαν την Πρωτοχρονιά στης γιαγιάς σου.", "Η σβούρα δεν λέει ψέματα. Οι παίκτες λένε."];
  KF.PK.night.tables.partaola = ["Πάρ’ τα όλα. Σαν τον πρώην σου στο διαζύγιο.", "Μπλόφα και κουραμπιέδες. Η ιδανική Πρωτοχρονιά."];
  KF.PK.day.tables.psema = ["Το Ψέμα, μπρε! Εδώ ο παπάς μου έχανε πάντα.", "Ρίχνεις κλειστά και κοιτάς στα μάτια. Όπως στο χωριό."];
  KF.PK.day.tables.kseris = ["Τον ξέρεις; Εγώ ξέρω τον καθένα σας. Γι' αυτό σας κερνάω σπάνια.", "Λέτε ότι είστε κολλητοί. Τώρα θα φανεί."];
  KF.PK.night.tables.kseris = ["Τον ξέρεις; Στο σκυλάδικο κανείς δεν ξέρει κανέναν μετά τις 2.", "Θα μάθετε πράγματα που δεν θέλατε. Καλή επιτυχία."];
  KF.PK.day.tables.moirasia = ["Η Μοιρασιά! Εδώ φαίνεται ποιος είναι φίλος και ποιος γείτονας.", "Μοιράζω ή τα παίρνω; Ο παππούς μου τα έπαιρνε πάντα."];
  KF.PK.night.tables.moirasia = ["Μοιρασιά στο σκυλάδικο. Θα δούμε ποιος είναι Ιούδας.", "Μην εμπιστεύεστε κανέναν που σας κοιτάει στα μάτια."];
  KF.PK.day.tables.tampou = ["Ταμπού! Πες το χωρίς να το πεις. Όπως μιλάει η πεθερά.", "Ο χωροφύλακας ακούει τα πάντα. Προσοχή στο στόμα."];
  KF.PK.night.tables.tampou = ["Ταμπού στο σκυλάδικο. Θα ακουστούν λέξεις που ντρέπομαι.", "Περιγράψτε, μην κοκκινίσετε."];
  KF.PK.day.tables.doro = ["Το Δώρο του Αιώνα! Εγώ πέρσι πήρα κάλτσες. Ξανά.", "Ζωγραφίστε το πιο άχρηστο δώρο. Θα το χαρίσουμε σε κάποιον."];
  KF.PK.night.tables.doro = ["Δώρα στο σκυλάδικο. Ελπίζω όχι από sex shop. Ή μάλλον, ελπίζω ναι.", "Το χειρότερο δώρο κερδίζει. Όπως στη ζωή."];
  KF.PK.day.tables.xioni = ["Χιονοπόλεμος! Μέσα στο καφενείο, για να μην κρυώνετε.", "Πετάξτε, αλλά όχι στην τηλεόραση. Είναι καινούργια."];
  KF.PK.night.tables.xioni = ["Χιονοπόλεμος στο σκυλάδικο. Ψυχρολουσία για όλους.", "Κάνε το δικό σου, χάλα των άλλων. Όπως στις σχέσεις."];
  KF.PK.day.tables.fimi = ["Η Φήμη! Εδώ μέσα τα νέα πάνε πιο γρήγορα κι από το ίντερνετ.", "Ό,τι ακούσεις εδώ, μην το πεις. Εκτός από τον επόμενο."];
  KF.PK.night.tables.fimi = ["Φήμες στο σκυλάδικο. Αύριο θα τις ξέρει όλη η Θεσσαλονίκη.", "Ποιος με ποιον; Θα το μάθουμε σε πέντε λεπτά."];
  KF.PK.day.tables.dimo = ["Δημοπρασία! Προσοχή, κάποιος ξέρει τι έχει το κουτί.", "Πουλάω, πουλάω… Μην τα δώσετε όλα στο πρώτο κουτί."];
  KF.PK.night.tables.dimo = ["Δημοπρασία στο σκυλάδικο. Σαν τα γαρύφαλλα, μόνο που εδώ ίσως πάρεις και κάτι πίσω.", "Δραχμές στο τραπέζι! Ποιος θα είναι ο μεγαλέμπορος απόψε;"];
  KF.PK.day.tables.kompoloi = ["Το κομπολόι μου, ρε! Προσέχετε, είναι από τον παππού.", "Πετάτε το σαν να καίει. Γιατί καίει."];
  KF.PK.night.tables.kompoloi = ["Κομπολόι στο σκυλάδικο. Πιο ελληνικό δεν γίνεται.", "Όποιος το κρατάει όταν σκάσει, κερνάει. Πλάκα κάνω. Ή μήπως όχι;"];
  KF.PK.night.tables.psema = ["Το Ψέμα. Σαν το προφίλ σας στο Tinder.", "Ψέματα λέτε έτσι κι αλλιώς. Εδώ τουλάχιστον έχει και τράπουλα."];
  KF.PK.day.few = "Λίγοι είστε γι’ αυτό, μπρε. Φωνάξτε κι άλλους!"; KF.PK.night.few = "Για αυτό θέλει περισσότερο κόσμο. Πάρτε κανέναν τηλέφωνο.";
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  KF.pkLine = (S, kind) => pick(KF.PK[night(S) ? 'night' : 'day'][kind] || KF.PK.day.react);

  const bubble = (S, text, w, size) => night(S)
    ? `<div class="th-bub" style="max-width: ${w}px; background: ${T.ncard}; color: ${T.ntxt}; border: 3px solid ${T.npink}; border-radius: 30px 30px 6px 30px; padding: 16px 24px; font-weight: 700; font-size: ${size || 28}px; line-height: 1.25; box-shadow: ${glow(T.npink, 0.5)}">${E(text)}</div>`
    : `<div class="th-bub" style="max-width: ${w}px; background: ${T.cream}; color: ${T.navy}; border-radius: 30px 30px 6px 30px; padding: 18px 26px; font-weight: 700; font-size: ${size || 28}px; line-height: 1.25; box-shadow: 0 10px 20px rgba(0,0,0,.22)">${E(text)}</div>`;
  KF.thBubble = bubble;

  // ---------- εισαγωγή ----------
  function marquee(w, h) {
    let bulbs = '';
    const n = 30, L = 2 * (w - 68) + 2 * (h - 68);
    for (let i = 0; i < n; i++) {
      const t = i / n * L; let x, y;
      if (t < w - 68) { x = 34 + t; y = 22; } else if (t < w - 68 + h - 68) { x = w - 22; y = 34 + t - (w - 68); } else if (t < 2 * (w - 68) + h - 68) { x = w - 34 - (t - (w - 68) - (h - 68)); y = h - 22; } else { x = 22; y = h - 34 - (t - 2 * (w - 68) - (h - 68)); }
      bulbs += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="9" fill="#FFF4C8"${i % 2 ? ' class="th-tw"' : ''} style="animation-delay: ${((i % 4) * 0.3).toFixed(1)}s"/>`;
    }
    let lines = ''; for (let y = 80; y < h - 50; y += 40) lines += `<path d="M50 ${y} H${w - 50}"/>`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="position: absolute; left: 0; top: 0; filter: drop-shadow(0 18px 22px rgba(0,0,0,.3))"><rect x="0" y="0" width="${w}" height="${h}" rx="38" fill="${T.mus}"/><rect x="44" y="44" width="${w - 88}" height="${h - 88}" rx="18" fill="${T.navy}"/><g fill="none" stroke="#24375E" stroke-width="3">${lines}</g>${bulbs}</svg>`;
  }
  function tableScene() {
    const pips = (cx, cy, pts) => pts.map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="5" fill="${T.navy}"/>`).join('');
    return `<svg width="700" height="330" viewBox="0 0 700 330" aria-hidden="true"><rect x="330" y="150" width="40" height="190" fill="${T.navy}"/><ellipse cx="350" cy="320" rx="110" ry="16" fill="${T.navy}"/><ellipse cx="350" cy="150" rx="330" ry="56" fill="#E9E3D8"/><ellipse cx="350" cy="140" rx="330" ry="56" fill="#F7F3EC"/><path d="M110 130 Q200 150 260 120 M420 160 Q500 130 600 150" stroke="#D9D1C2" stroke-width="3" fill="none"/><ellipse cx="230" cy="120" rx="70" ry="14" fill="#FFFFFF" stroke="${T.navy}" stroke-width="5"/><path d="M182 60 H278 L268 112 Q230 126 192 112 Z" fill="#FFFFFF" stroke="${T.navy}" stroke-width="5" stroke-linejoin="round"/><path d="M190 76 H270" stroke="${T.aeg}" stroke-width="7"/><ellipse cx="230" cy="62" rx="46" ry="9" fill="#6B3E22" stroke="${T.navy}" stroke-width="4"/><path d="M278 72 Q304 72 300 90 Q296 104 272 102" fill="none" stroke="${T.navy}" stroke-width="5"/><g fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".9" class="th-steam"><path d="M214 46 Q206 30 216 16"/><path d="M238 46 Q230 28 240 12"/></g><g transform="rotate(-10 420 96)"><rect x="390" y="66" width="62" height="62" rx="12" fill="#FFFFFF" stroke="${T.navy}" stroke-width="5"/>${pips(390, 66, [[16, 16], [46, 16], [31, 31], [16, 46], [46, 46]])}</g><g transform="rotate(14 500 104)"><rect x="472" y="76" width="56" height="56" rx="11" fill="#FFFFFF" stroke="${T.navy}" stroke-width="5"/>${pips(472, 76, [[14, 14], [28, 28], [42, 42]])}</g></svg>`;
  }
  function barScene() {
    const b = (x, h, c) => `<path d="M${x} 150 V${150 - h + 40} Q${x} ${150 - h + 20} ${x + 12} ${150 - h + 10} V${150 - h - 30} H${x + 24} V${150 - h + 10} Q${x + 36} ${150 - h + 20} ${x + 36} ${150 - h + 40} V150 Z" fill="#1A1028" stroke="${c}" stroke-width="3.5"/>`;
    return `<svg width="760" height="330" viewBox="0 0 760 330" aria-hidden="true" style="filter: drop-shadow(0 0 6px ${T.npink})"><path d="M60 150 H700" stroke="${T.nvio}" stroke-width="3"/>${b(120, 110, T.ncyan)}${b(180, 140, T.nlime)}${b(240, 100, T.namb)}${b(520, 130, T.ncyan)}${b(580, 96, T.nvio)}<path d="M300 150 L340 108 H380 L420 150" fill="none" stroke="${T.namb}" stroke-width="3.5"/><rect x="20" y="190" width="720" height="140" rx="10" fill="#1E1430"/><path d="M20 192 H740" stroke="${T.npink}" stroke-width="5"/><path d="M330 150 L350 178 V188 M370 150 L350 178" fill="none" stroke="${T.ncyan}" stroke-width="3.5"/><path d="M332 188 H368" stroke="${T.ncyan}" stroke-width="3.5"/><path d="M440 120 H480 L474 188 H446 Z" fill="none" stroke="${T.namb}" stroke-width="3.5"/><path d="M444 140 H476" stroke="${T.namb}" stroke-width="3"/></svg>`;
  }
  const bouzouki = (c) => `<svg width="150" height="150" viewBox="0 0 100 100" aria-hidden="true" style="filter: drop-shadow(0 0 6px ${c}) drop-shadow(0 0 18px ${c})"><ellipse cx="38" cy="64" rx="24" ry="28" fill="none" stroke="${c}" stroke-width="4"/><circle cx="38" cy="60" r="7" fill="none" stroke="${c}" stroke-width="3"/><path d="M52 44 L88 10 M84 6 L94 14" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M30 84 L58 50" stroke="${c}" stroke-width="2"/></svg>`;

  const oldTitle = H.title;
  H.title = (S, ui) => {
    if (ui.titleStage === 'pick') return pickTitle(S, ui);
    let h = oldTitle(S, ui);
    if (S.xmas) h = `<div style="position: relative; width: 1920px; height: 1080px; overflow: hidden">${h}<div style="position: absolute; inset: 0; pointer-events: none; z-index: 5"><div style="position: absolute; left: 0; top: 0">${KF.garland(1920, 30)}</div>${KF.snow()}<div class="kf-drop" style="position: absolute; left: 404px; top: 150px">${snowcap(1112)}</div><span style="position: absolute; left: 70px; bottom: 140px; font-size: 220px; line-height: 1">🎄</span></div>${xmasBtn(S)}</div>`;
    else h = `<div style="position: relative; width: 1920px; height: 1080px; overflow: hidden">${h}${xmasBtn(S)}</div>`;
    return ui.leaving ? h.replace('<div class="h01"', '<div class="h01 th-leave"') : h;
  };
  // Η αρχική ταμπέλα «ΤΟ ΚΑΦΕΝΕΙΟ» της εισαγωγής, ακίνητη, για τη μισή της μέρας.
  let SIGN = null;
  const cutDiv = (h, i) => { let d = 0, j = i; const re = /<div\b|<\/div>/g; re.lastIndex = i; let m; while ((m = re.exec(h))) { d += m[0] === '</div>' ? -1 : 1; if (d === 0) return h.slice(i, m.index + 6); } return ''; };
  function origSign() {
    if (SIGN) return SIGN;
    const h = C['H01-Title']({ __state: { run: true } });
    const svg = h.slice(h.indexOf('<svg width="0"'), h.indexOf('</svg>') + 6);
    let sg = cutDiv(h, h.indexOf('<div class="kf-sign"'));
    sg = sg.replace(/left: 410px; top: 156px;/, 'left: 0; top: 0;');
    SIGN = `<!--noskin--><div class="h01 th-still" style="position: absolute; inset: 0; width: auto; height: auto; background: none; overflow: visible">${svg}${sg}</div><!--/noskin-->`;
    return SIGN;
  }
  // ο διακόπτης «🎄 Γιορτινό» της εισόδου (και πλήκτρο Χ): χιόνι, στολίδια και τα χριστουγεννιάτικα παιχνίδια
  const xmasBtn = (S, pos) => `<button type="button" data-act="xmas" class="th-xbtn${S.xmas ? ' on' : ''}" style="position: absolute; ${pos || 'left: 40px; top: 130px'}; z-index: 20; display: flex; align-items: center; gap: 14px; height: 74px; padding: 0 30px; border-radius: 40px; font: inherit; font-family: 'Commissioner', sans-serif; font-weight: 900; font-size: 30px; cursor: pointer; ${S.xmas ? 'border: 5px solid #1E130C; background: linear-gradient(90deg, #C8302A, #2E7A5A); color: #FFFFFF; box-shadow: 0 7px 0 #1E130C, 0 0 40px rgba(255,220,120,.6)' : 'border: 4px solid rgba(255,255,255,.55); background: rgba(14,10,24,.72); color: #FFFFFF'}">
    <span style="font-size: 40px">🎄</span><span>${S.xmas ? 'Γιορτινό: ΝΑΙ' : 'Γιορτινό: ΟΧΙ'}</span><kbd style="font-size: 20px">Χ</kbd></button>`;
  // χιόνι πάνω στην ταμπέλα
  const snowcap = (w) => { let d = `M0 30 Q0 0 30 4`; for (let x = 30; x < w - 30; x += 60) d += ` Q${x + 30} ${x % 120 ? 18 : -6} ${x + 60} 6`; d += ` Q${w} 0 ${w} 30 Q${w / 2} 20 0 30 Z`;
    return `<svg viewBox="0 -10 ${w} 50" width="${w}" height="50" style="display: block; overflow: visible; filter: drop-shadow(0 4px 0 rgba(0,0,0,.18))"><path d="${d}" fill="#FFFFFF" stroke="#1E130C" stroke-width="4" stroke-linejoin="round"/></svg>`; };
  KF.snowcap = snowcap;
  const tree = (s) => `<span style="font-size: ${s}px; line-height: 1; filter: drop-shadow(0 8px 0 rgba(0,0,0,.25))">🎄</span>`;
  const pickTitle = (S, ui) => {
    if (!ui.side) ui.side = night(S) ? 'night' : 'day';
    const d = ui.side === 'day';
    const pkD = C.Panteli({ mode: 'normal', size: 230 }), pkN = C.Panteli({ mode: 'hot', size: 230 });
    return `<div data-key="title" class="th-intro${ui.fromIntro ? ' th-enter' : ui.pickSeen ? ' th-done' : ''}" style="position: relative; width: 1920px; height: 1080px; overflow: hidden; display: flex; font-family: 'Commissioner', sans-serif; background: #0B0712">
  <button type="button" data-act="side" data-v="day" aria-pressed="${d}" class="th-half th-day ${d ? 'on' : 'off'}" style="color: ${T.navy}">
    <div style="position: absolute; left: 0; top: 0">${KF.awning(1920, 96, 110, 24)}</div>
    ${S.xmas ? `<div style="position: absolute; left: 0; top: 0">${KF.garland(1920, 106)}</div>${KF.snow()}<div class="th-late" style="position: absolute; left: 50%; top: 640px; margin-left: -700px">${tree(230)}</div>` : ''}
    <div class="th-osign" style="position: absolute; left: 50%; top: 156px; width: 1100px; height: 450px; margin-left: -550px">${origSign()}${S.xmas ? `<div style="position: absolute; left: -6px; top: -6px; z-index: 3">${snowcap(1112)}</div>` : ''}</div>
    <span class="th-tag" style="position: absolute; left: 50%; top: 560px; transform: translateX(-50%); background: ${T.cream}; border-radius: 30px; padding: 10px 26px; font-weight: 800; font-size: 26px; letter-spacing: 3px; white-space: nowrap">${S.xmas ? '🎄 ΜΕΡΑ · ΓΙΟΡΤΙΝΟ' : 'ΜΕΡΑ · ΚΑΝΟΝΙΚΟ'}</span>
    <div class="th-late" style="position: absolute; left: 50%; top: 760px; margin-left: -470px">${tableScene()}</div>
    <div class="th-who" style="position: absolute; left: 50%; top: 610px; margin-left: 290px">${pkD}</div>
    <div class="th-who" style="position: absolute; left: 50%; top: 650px; margin-left: -70px">${bubble({ mode: 'normal' }, KF.PK.day.intro[0], 300, 27)}</div>
  </button>
  <button type="button" data-act="side" data-v="night" aria-pressed="${!d}" class="th-half th-night ${d ? 'off' : 'on'}" style="color: ${T.ntxt}; border-left: 8px solid #0B0712">
    <div style="position: absolute; left: 0; top: 0">${KF.lights(1920, 26, 18, 40)}</div>
    ${S.xmas ? `<div style="position: absolute; left: 0; top: 0">${KF.garland(1920, 44, true)}</div>${KF.snow(true)}<div style="position: absolute; left: 50%; top: 640px; margin-left: 560px; filter: drop-shadow(0 0 18px #3FD8F0)">${tree(200)}</div>` : ''}
    <div class="th-sign" style="position: absolute; left: 50%; top: 200px; width: 740px; height: 300px">
      <div style="position: absolute; inset: 0; border-radius: 40px; border: 5px solid ${T.ncyan}; box-shadow: ${glow(T.ncyan, 0.8)}, inset 0 0 26px rgba(63,216,240,.35); background: rgba(21,13,32,.6)"></div>
      <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">
        <div style="display: flex; align-items: center; gap: 10px">${bouzouki(T.namb).replace('width="150" height="150"', 'width="120" height="120"')}<span class="th-flick" style="font-family: ${SERIF}; font-style: italic; font-weight: 800; font-size: 84px; line-height: 1.1; white-space: nowrap; color: #FFE3F1; text-shadow: ${glow(T.npink)}">${KF.CLUB}</span></div>
        <span style="font-weight: 800; font-size: 24px; letter-spacing: 8px; color: #DFFBFF; text-shadow: ${glow(T.ncyan, 0.5)}">ΑΝΟΙΧΤΑ ΩΣ ΤΟ ΠΡΩΙ</span></div></div>
    <span class="th-tag" style="position: absolute; left: 50%; top: 560px; transform: translateX(-50%); border: 3px solid ${T.npink}; border-radius: 30px; padding: 8px 24px; font-weight: 800; font-size: 26px; letter-spacing: 3px; color: #FFD3EA; box-shadow: ${glow(T.npink, 0.45)}; white-space: nowrap">${S.xmas ? '🎄 ΝΥΧΤΑ · ΡΕΒΕΓΙΟΝ 18+' : 'ΝΥΧΤΑ · ΚΑΥΤΟ 18+'}</span>
    <div style="position: absolute; left: 50%; top: 750px; margin-left: -520px">${barScene()}</div>
    <div class="th-who" style="position: absolute; left: 50%; top: 600px; margin-left: 280px">${pkN}</div>
    <div class="th-who" style="position: absolute; left: 50%; top: 640px; margin-left: -90px">${bubble({ mode: 'hot' }, KF.PK.night.intro[0], 300, 26)}</div>
  </button>
  <div class="th-keys th-autohide" style="position: absolute; left: 0; right: 0; margin: 0 auto; width: fit-content; bottom: 96px; display: flex; align-items: center; gap: 22px; padding: 16px 30px; border-radius: 26px; background: rgba(14,10,24,.86); color: #FFF3DC; font-weight: 800; font-size: 28px; white-space: nowrap; box-shadow: 0 14px 30px rgba(0,0,0,.4)">
    <span>Πού πάμε απόψε;</span><kbd>←</kbd><span>Καφενείο</span><span style="color: #8A7FA0">·</span><span>${KF.CLUB}</span><kbd>→</kbd><span style="color: #8A7FA0">·</span><kbd>Enter</kbd><span>μπαίνουμε</span><span style="color: #8A7FA0">·</span><kbd>Esc</kbd><span>μενού</span>
    <button type="button" data-act="enter" class="th-go" style="margin-left: 8px">Μπαίνουμε</button></div>
  ${xmasBtn(S, 'left: 40px; bottom: 36px')}
</div>`;
  };

  // ---------- μενού τραπεζιών ----------
  const TCOL = { partaola: ['#B8322A', '#FFFFFF'], psema: ['#1E6B45', '#FFFFFF'], kompoloi: ['#C26A1E', '#FFFFFF'], kseris: ['#3D63C9', '#FFFFFF'], moirasia: ['#C9962B', '#1B2A4A'], tampou: ['#B8322A', '#FFFFFF'], doro: ['#2E7A5A', '#FFFFFF'], xioni: ['#4A90C8', '#FFFFFF'], fimi: ['#7A4FB8', '#FFFFFF'], dimo: ['#9C7A1E', '#FFFFFF'], vradia: [T.mus, T.navy], zavolia: [T.tom, '#FFFFFF'], tragiaskes: [T.aeg, '#FFFFFF'], flitzani: [T.vio, '#FFFFFF'], proxenio: [T.pink, '#FFFFFF'], panigyri: [T.tur, '#FFFFFF'] };
  // Το μενού: κατηγορίες κατά στυλ. Η Βραδιά (όλα ανακατεμένα) είναι πρώτη σε κάθε κατηγορία.
  // Το 18+ και το 🎄 Γιορτινό είναι ρυθμίσεις της βραδιάς (μία φορά), όχι χωριστά πακέτα.
  KF.TCAT = { zavolia: 'blofa', psema: 'blofa', partaola: 'blofa', dimo: 'blofa', moirasia: 'blofa',
    flitzani: 'grapse', proxenio: 'grapse', fimi: 'grapse', kseris: 'grapse', doro: 'grapse', kompoloi: 'grapse',
    tragiaskes: 'grigora', panigyri: 'grigora', tampou: 'grigora', xioni: 'grigora' };
  KF.PACKS = () => [
    { k: 'blofa', name: '🃏 Μπλόφα & ψέματα' },
    { k: 'grapse', name: '✍️ Γράψε & γέλα' },
    { k: 'grigora', name: '⚡ Γρήγορα & μυαλό' }
  ];
  KF.tablesIn = (ui, S) => {
    const cat = KF.PACKS().some((p) => p.k === ui.pack) ? ui.pack : 'blofa';
    const xm = (t) => (t.pack === 'xmas' ? 1 : 0);
    const L = KF.TABLES.filter((t) => KF.TCAT[t.k] === cat).sort((a, b) => (S.xmas ? xm(b) - xm(a) : xm(a) - xm(b)));
    const v = KF.TABLES.find((t) => t.k === 'vradia');
    return v ? [v].concat(L) : L;
  };
  H.tables = (S, ui) => {
    const nt = night(S); const n = S.players.length; const TL = KF.tablesIn(ui, S); const packs = KF.PACKS(S); const sel = Math.max(0, Math.min(TL.length - 1, ui.tsel || 0)); ui.tsel = sel;
    { const t = TL[sel]; const P = KF.PK[nt ? 'night' : 'day']; const lk = S.mode + ':' + t.k + ':' + (n && n < t.min ? 'few' : '');
      if (ui.menuLineFor !== lk) { ui.menuLineFor = lk; ui.menuLine = n && n < t.min ? P.few : pick((P.tables && P.tables[t.k]) || P.menu); } }
    // πλέγμα που χωράει όσα τραπέζια υπάρχουν
    const N = TL.length + (TL[0] && TL[0].k === 'vradia' ? 1 : 0); const cols = N <= 9 ? 3 : N <= 12 ? 4 : 5; const rows = Math.ceil(N / cols); const gap = N <= 6 ? 30 : N <= 8 ? 22 : 16;
    const cw = (1500 - gap * (cols - 1)) / cols; const ch = Math.min(340, Math.floor((730 - gap * (rows - 1)) / rows));
    const z = { h: ch, pad: ch > 300 ? 30 : 20, name: Math.round(Math.min(54, cw / 8.6, ch / 5.6)), tag: Math.round(Math.min(25, ch / 12)), icon: Math.round(Math.min(190, ch * 0.56, cw * 0.31)), num: Math.round(Math.min(36, ch / 9)), chip: Math.round(Math.min(22, ch / 14)) };
    KF.menuCols = cols;
    const tagOf = (t) => (t.pack === 'xmas' ? '🎄 ' : '') + (S.xmas && t.k === 'zavolia' ? 'Οι καλικάντζαροι κατέβηκαν' : t.k === 'vradia' ? 'Όλα τα παιχνίδια ανακατεμένα: το τηλεπαιχνίδι της βραδιάς' : t.tag)
;
    const nohot = (t) => S.mode === 'hot' && S.hotTables && !S.hotTables.includes(t.k);
    const cards = TL.map((t, i) => {
      const few = n && n < t.min;
      if (nt) {
        const c = KF.NEON[i % KF.NEON.length];
        return `<button type="button" data-act="table" data-v="${t.k}" class="th-tn${i === sel ? ' sel' : ''}" style="--c: ${c}; ${t.k === 'vradia' ? 'grid-column: span 2;' : ''} position: relative; height: ${z.h - 10}px; border-radius: 30px; border: 3px solid ${c}; background: rgba(30,20,48,.9); color: ${T.ntxt}; padding: ${z.pad - 2}px ${z.pad + 2}px; text-align: left; font-family: inherit; overflow: hidden; box-shadow: 0 0 10px ${c}, 0 0 30px ${c}55, inset 0 0 18px ${c}33; display: flex; flex-direction: column; gap: 6px; cursor: pointer">
          <span class="ic" style="position: absolute; right: 22px; bottom: 16px; filter: drop-shadow(0 0 8px ${c}) drop-shadow(0 0 20px ${c})">${KF.ticon(t.k, Math.round(z.icon * 0.9), c, 'none', 'none')}</span>
          <span style="font-family: ${COND}; font-weight: 900; font-size: ${Math.round(z.num * 0.83)}px; letter-spacing: 4px; color: ${c}; text-shadow: 0 0 10px ${c}">${String(i + 1).padStart(2, "0")}</span>
          <span style="font-family: ${SERIF}; font-style: italic; font-weight: 800; font-size: ${Math.min(z.name, Math.floor((cw - 2 * z.pad - 12) / (t.name.length * 0.62)))}px; line-height: 1.02; color: #FFFFFF; white-space: nowrap">${E(t.name)}</span>
          <span style="font-weight: 600; font-size: ${z.tag - 1}px; color: #CFC5DE; max-width: ${Math.round(cw * (cw < 340 ? 0.86 : 0.62))}px">${E(tagOf(t))}</span>
          <span style="margin-top: auto; font-weight: 800; font-size: ${z.chip - 2}px; letter-spacing: 2px; color: ${few ? T.ncor : c}">${cw < 340 ? '👥 ' + t.who.replace(' ΠΑΙΚΤΕΣ', '') : t.who}${few ? ' · ΛΙΓΟΙ ΑΚΟΜΑ' : nohot(t) ? ' · ΧΩΡΙΣ 18+' : ''}</span>
          <span class="go" style="position: absolute; right: ${z.h < 260 ? 12 : 22}px; top: ${z.h < 260 ? 10 : 22}px; border: 2px solid ${c}; border-radius: 14px; padding: ${z.h < 260 ? "3px 10px" : "6px 14px"}; font-weight: 900; font-size: ${z.h < 260 ? 16 : 20}px; color: #FFFFFF; box-shadow: 0 0 12px ${c}">${z.h < 260 ? "Enter ▶" : "Enter: παίζουμε"}</span></button>`;
      }
      const [bg, fg] = TCOL[t.k] || [T.mus, T.navy];
      return `<button type="button" data-act="table" data-v="${t.k}" class="th-tc${i === sel ? ' sel' : ''}" style="${t.k === 'vradia' ? 'grid-column: span 2;' : ''} position: relative; height: ${z.h}px; border: none; border-radius: 32px; background: ${bg}; color: ${fg}; padding: ${z.pad}px ${z.pad + 4}px; text-align: left; font-family: inherit; overflow: hidden; box-shadow: 0 18px 30px rgba(5,40,38,.35); display: flex; flex-direction: column; gap: 6px; cursor: pointer">
        <span class="ic" style="position: absolute; right: 18px; bottom: 12px">${KF.ticon(t.k, z.icon, T.navy, T.cream, bg === T.mus ? T.tom : T.mus)}</span>
        <span style="font-family: ${SERIF}; font-style: italic; font-weight: 900; font-size: ${z.num}px; opacity: .7; line-height: 1">${i + 1}</span>
        <span style="font-family: ${SERIF}; font-weight: 900; font-size: ${Math.min(z.name, Math.floor((cw - 2 * z.pad - 12) / (t.name.length * 0.6)))}px; line-height: 1; white-space: nowrap">${E(t.name)}</span>
        <span style="font-weight: 600; font-size: ${z.tag}px; line-height: 1.2; max-width: ${Math.round(cw * (cw < 340 ? 0.86 : 0.62))}px">${E(tagOf(t))}</span>
        <span style="margin-top: auto; align-self: flex-start; background: ${few ? 'rgba(27,42,74,.85)' : 'rgba(255,255,255,.25)'}; color: ${few ? '#FFFFFF' : fg}; border-radius: 30px; padding: 5px 14px; font-weight: 800; font-size: ${z.chip}px; letter-spacing: 2px">${cw < 340 ? '👥 ' + t.who.replace(' ΠΑΙΚΤΕΣ', '') : t.who}${few ? ' · ΛΙΓΟΙ ΑΚΟΜΑ' : nohot(t) ? ' · ΧΩΡΙΣ 18+' : ''}</span>
        <span class="go" style="position: absolute; right: ${z.h < 260 ? 12 : 24}px; top: ${z.h < 260 ? 10 : 24}px; background: ${T.navy}; color: ${T.cream}; border-radius: 16px; padding: ${z.h < 260 ? "4px 10px" : "8px 16px"}; font-weight: 900; font-size: ${z.h < 260 ? 17 : 22}px">${z.h < 260 ? "Enter ▶" : "Enter: παίζουμε"}</span></button>`;
    }).join('');
    const title = nt
      ? `<h1 class="th-flick" style="position: absolute; left: 80px; top: 120px; margin: 0; font-family: ${SERIF}; font-style: italic; font-weight: 800; font-size: 86px; line-height: 1.05; color: #FFF1D6; text-shadow: ${glow(T.namb)}">Σε ποιο τραπέζι;</h1>`
      : `<h1 style="position: absolute; left: 80px; top: 120px; margin: 0; font-family: ${SERIF}; font-style: italic; font-weight: 900; font-size: 92px; line-height: 1; color: ${T.cream}; text-shadow: 0 6px 0 rgba(10,50,48,.45)">Σε ποιο τραπέζι;</h1>`;
    return `<div data-key="tables:${S.mode}" style="width: 1920px; height: 1080px; position: relative; overflow: hidden; font-family: 'Commissioner', sans-serif; color: ${nt ? T.ntxt : T.navy}">
  <div style="position: absolute; inset: 0">${C.Backdrop({ mode: S.mode })}</div>
  ${title}
  <div style="position: absolute; left: 80px; top: 222px; display: flex; gap: 12px; align-items: center">${packs.map((pk) => { const on = (KF.PACKS().some((q) => q.k === ui.pack) ? ui.pack : 'blofa') === pk.k;
      return `<button type="button" data-act="pack" data-v="${pk.k}" class="th-mb" style="height: 52px; padding: 0 22px; border-radius: 26px; font: inherit; font-weight: 900; font-size: 22px; cursor: pointer; ${nt ? `border: 3px solid ${on ? T.npink : 'rgba(255,255,255,.25)'}; background: ${on ? 'rgba(255,79,176,.2)' : 'transparent'}; color: ${on ? '#FFE3F1' : T.nmute}; ${on ? `box-shadow: ${glow(T.npink, 0.5)}` : ''}` : `border: none; background: ${on ? T.cream : 'rgba(255,255,255,.18)'}; color: ${on ? T.navy : T.cream}; ${on ? 'box-shadow: 0 5px 0 rgba(10,50,48,.35)' : ''}`}">${E(pk.name)}</button>`; }).join('')}
    <span style="font-weight: 700; font-size: 22px; color: ${nt ? T.nmute : T.cream}; margin-left: 18px">${n ? `Στο τραπέζι κάθονται ${n}.` : ''}</span></div>
  <div class="${nt ? 'th-grid-n' : 'th-grid-d'}" style="position: absolute; left: 80px; top: 300px; width: 1500px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: ${gap}px">${cards}</div>
  <div style="position: absolute; left: 1630px; top: 560px">${C.Panteli({ mode: S.mode, size: 230 })}</div>
  <div data-key="ml:${E(ui.menuLineFor || "")}" class="th-mline" style="position: absolute; left: 1600px; bottom: 512px; width: 290px; display: flex; justify-content: flex-end">${bubble(S, ui.menuLine, 290, 23)}</div>
  <div style="position: absolute; right: 80px; top: 218px; display: flex; gap: 12px; align-items: center">${[['mode18', '🔞 18+', S.mode === 'hot'], ['xmas', '🎄 Γιορτινό', !!S.xmas]].map(([a, l, on]) => `<button type="button" data-act="${a}" class="th-mb" style="height: 56px; padding: 0 20px; border-radius: 28px; font: inherit; font-weight: 900; font-size: 22px; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; ${nt ? `border: 3px solid ${on ? T.npink : 'rgba(255,255,255,.25)'}; background: ${on ? 'rgba(255,79,176,.22)' : 'transparent'}; color: ${on ? '#FFE3F1' : T.nmute}` : `border: none; background: ${on ? T.cream : 'rgba(255,255,255,.18)'}; color: ${on ? T.navy : T.cream}`}">${l}<span style="padding: 2px 10px; border-radius: 14px; font-size: 18px; background: ${on ? (nt ? T.npink : T.tom) : 'rgba(0,0,0,.25)'}; color: #FFFFFF">${on ? 'ΝΑΙ' : 'ΟΧΙ'}</span></button>`).join('')}</div>
  <div class="th-autohide" style="position: absolute; right: 80px; bottom: 30px; display: flex; gap: 12px; align-items: center; font-weight: 800; font-size: 20px; color: ${nt ? T.nmute : T.cream}"><kbd>Tab</kbd><span>κατηγορία</span><kbd>Χ</kbd><span>γιορτινό</span></div>
</div>`;
  };


  // ---------- μενού (Esc) ----------
  // ---------- 🏆 Πρωτάθλημα της παρέας ----------
  // Τίτλοι: ο πρώτος στη βαθμολογία, όποιος έχει τις περισσότερες νίκες, ο πιο συχνός θαμώνας, ο πιο βραβευμένος.
  KF.leagueTitles = (L, nt) => {
    const t = {}; const f = (e) => e.gender === 'f';
    const give = (e, m, w) => { if (e && !t[e.k]) t[e.k] = f(e) ? w : m; };
    const by = (k) => L.slice().sort((a, b) => (b[k] || 0) - (a[k] || 0)).find((e) => !t[e.k]);
    if (L[0]) give(L[0], nt ? 'Ο Βασιλιάς της Πίστας' : 'Ο Πρόεδρος του Καφενείου', nt ? 'Η Βασίλισσα της Πίστας' : 'Η Πρόεδρος του Καφενείου');
    const w = by('wins'); if (w && w.wins > 0) give(w, 'Ο Θρύλος', 'Η Θρύλος');
    const g = by('games'); if (g && g.games > 1) give(g, 'Ο Θαμώνας', 'Η Θαμώνισσα');
    const a = by('aw'); if (a && a.aw > 0) give(a, 'Ο Βραβευμένος', 'Η Βραβευμένη');
    const last = L[L.length - 1]; if (L.length >= 4 && last) give(last, 'Ο Φέρνει-Τύχη', 'Η Φέρνει-Τύχη');
    return t;
  };
  H.league = (S, ui) => {
    const nt = night(S); const L = S.league || []; const dl = S.leagueDelta || {}; const tt = KF.leagueTitles(L, nt);
    const ink = nt ? T.ntxt : T.navy, mute = nt ? T.nmute : '#55627E', acc = nt ? T.npink : T.tom;
    const card = nt ? `background: rgba(24,15,38,.97); border: 3px solid ${T.nvio}; box-shadow: ${glow(T.nvio, 0.5)}, 0 30px 80px rgba(0,0,0,.6)` : `background: ${T.paper}; box-shadow: 0 30px 80px rgba(5,40,38,.5)`;
    const n = L.length; const rh = n > 12 ? 44 : n > 8 ? 56 : 70; const as = Math.round(rh * 0.82);
    const medal = ['🥇', '🥈', '🥉'];
    const th = (t, w, al) => `<span style="width: ${w}px; flex: none; text-align: ${al || 'center'}; font-weight: 900; font-size: 17px; letter-spacing: 2px; color: ${mute}">${t}</span>`;
    const num = (v, w, c) => `<span class="kf-num" style="width: ${w}px; flex: none; text-align: center; font-size: ${Math.round(rh * 0.5)}px; color: ${c || ink}">${v}</span>`;
    const rows = L.map((e, i) => `<div class="kf-rise" style="display: flex; align-items: center; gap: 14px; height: ${rh}px; padding: 0 16px; border-radius: ${rh / 2}px; background: ${i === 0 ? (nt ? 'rgba(255,79,176,.18)' : '#FFE7A3') : (nt ? 'rgba(255,255,255,.04)' : '#FFFFFF')}; animation-delay: ${(i * 0.05).toFixed(2)}s">
        <span style="width: 54px; flex: none; text-align: center; font-weight: 900; font-size: ${Math.round(rh * 0.5)}px; color: ${ink}">${medal[i] || i + 1}</span>
        ${window.KF_C.Avatar({ kind: e.kind || 'briki', color: e.color || '#E3A92B', size: as })}
        <span style="flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px"><span style="font-weight: 900; font-size: ${Math.round(rh * 0.42)}px; color: ${ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(e.name)}</span>
          ${tt[e.k] ? `<span style="flex: none; padding: 3px 12px; border-radius: 14px; background: ${acc}; color: #FFFFFF; font-weight: 900; font-size: ${Math.max(14, Math.round(rh * 0.27))}px">${E(tt[e.k])}</span>` : ''}</span>
        ${num(e.games, 90)}${num(e.wins, 90)}${num(e.pod, 90)}${num(KF.fmt ? KF.fmt(e.best || 0) : e.best, 130, mute)}
        ${num(e.pts, 110, acc)}<span style="width: 70px; flex: none; text-align: left; font-weight: 900; font-size: ${Math.round(rh * 0.36)}px; color: #2E9C78">${dl[e.k] ? '+' + dl[e.k] : ''}</span></div>`).join('');
    return `<div class="th-menu" style="position: absolute; inset: 0; z-index: 60; background: ${nt ? 'rgba(8,4,14,.8)' : 'rgba(6,40,40,.62)'}; display: flex; align-items: center; justify-content: center; font-family: 'Commissioner', sans-serif">
  <div class="th-mcard" style="position: relative; width: 1500px; max-height: 1000px; box-sizing: border-box; border-radius: 40px; ${card}; padding: ${nt ? 34 : 54}px 50px 30px; display: flex; flex-direction: column; gap: 12px; color: ${ink}">
    ${nt ? '' : `<div style="position: absolute; left: 0; right: 0; top: -1px; border-radius: 40px 40px 0 0; overflow: hidden; height: 44px">${KF.awning(1500, 80, 30, 10)}</div>`}
    <div style="display: flex; align-items: flex-end; justify-content: space-between">
      <div style="display: flex; flex-direction: column; gap: 6px"><span style="font-family: ${SERIF}; font-style: italic; font-weight: ${nt ? 800 : 900}; font-size: 70px; line-height: 1; color: ${nt ? '#FFE3F1' : T.navy}; ${nt ? `text-shadow: ${glow(T.npink)}` : ''}">🏆 Πρωτάθλημα</span>
        <span style="font-weight: 700; font-size: 22px; color: ${mute}">Κάθε παιχνίδι μετράει: 1ος 10, 2ος 6, 3ος 4, όλοι οι άλλοι 2.</span></div>
      <span style="display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 22px; color: ${mute}"><kbd>L</kbd> ή <kbd>Esc</kbd> κλείνει</span>
    </div>
    ${n ? `<div style="display: flex; align-items: center; gap: 14px; padding: 0 16px">${th('', 54)}<span style="width: ${as}px; flex: none"></span><span style="flex: 1"></span>${th('ΠΑΙΧΝ.', 90)}${th('ΝΙΚΕΣ', 90)}${th('ΒΑΘΡΑ', 90)}${th('ΡΕΚΟΡ', 130)}${th('ΒΑΘΜΟΙ', 110)}<span style="width: 70px; flex: none"></span></div>
    <div style="display: flex; flex-direction: column; gap: ${n > 12 ? 5 : 8}px">${rows}</div>`
    : `<div style="padding: 60px 0; text-align: center; font-weight: 800; font-size: 34px; color: ${mute}">Δεν έχει τελειώσει κανένα παιχνίδι ακόμα. Το πρώτο που θα τελειώσει ανοίγει το πρωτάθλημα!</div>`}
    <div style="display: flex; gap: 14px; align-items: center; margin-top: 8px">
      <button type="button" data-act="league-close" class="th-mb" style="height: 66px; padding: 0 30px; border-radius: 22px; font: inherit; font-weight: 900; font-size: 26px; cursor: pointer; border: none; ${nt ? `background: ${T.npink}; color: #22001A` : `background: ${T.tom}; color: #FFFFFF; box-shadow: 0 6px 0 #A82E1B`}">Κλείσιμο</button>
      ${n ? `<button type="button" data-act="league-reset" class="th-mb" style="height: 56px; padding: 0 22px; border-radius: 18px; font: inherit; font-weight: 800; font-size: 20px; cursor: pointer; border: 2px solid ${mute}; background: transparent; color: ${mute}">${ui.lgConfirm ? 'Σίγουρα; Πάτα ξανά' : 'Νέα σεζόν (μηδενισμός)'}</button>` : ''}
    </div>
  </div></div>`;
  };
  H.menu = (S, ui) => {
    const nt = S.phase === 'title' ? ui.side === 'night' : night(S); const st = S.settings || {};
    const TM = Object.assign({ write: 'normal', vote: 'normal', reveal: 'normal' }, st.time || {});
    const inGame = !['title', 'tables', 'setup', 'lobby'].includes(S.phase);
    const ink = nt ? T.ntxt : T.navy, mute = nt ? T.nmute : '#55627E', acc = nt ? T.npink : T.tom;
    const chip = (on, extra) => nt
      ? `border: 2px solid ${on ? T.npink : 'rgba(185,140,255,.35)'}; background: ${on ? 'rgba(255,79,176,.22)' : 'rgba(255,255,255,.04)'}; color: ${on ? '#FFFFFF' : T.ntxt}; ${on ? `box-shadow: ${glow(T.npink, 0.4)};` : ''} ${extra || ''}`
      : `border: none; background: ${on ? T.mus : '#FFFFFF'}; color: ${T.navy}; box-shadow: ${on ? 'inset 0 -4px 0 rgba(0,0,0,.12)' : '0 4px 10px rgba(27,42,74,.12)'}; ${extra || ''}`;
    const rows = (KF.TIMES || []).map((r) => `<div style="display: grid; grid-template-columns: 300px 1fr; align-items: center; gap: 16px">
        <span style="font-weight: 800; font-size: 24px; color: ${ink}">${E(r.n)}</span>
        <div style="display: flex; gap: 10px">${r.o.map(([v, n, h]) => { const on = TM[r.c] === v; return `<button type="button" data-act="tset" data-v="${r.c}:${v}" aria-pressed="${on}" class="th-mb" style="flex: 1; height: 62px; border-radius: 18px; ${chip(on)} font: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0"><span style="font-weight: 800; font-size: 22px">${E(n)}</span><span style="font-weight: 700; font-size: 16px; opacity: .7">${E(h)}</span></button>`; }).join('')}</div></div>`).join('');
    const tog = (act, v, label, on, yes, no) => `<button type="button" data-act="${act}" ${v ? `data-v="${v}"` : ''} aria-pressed="${on}" class="th-mb" style="height: 64px; border-radius: 18px; ${chip(on, 'display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 20px;')} font: inherit; cursor: pointer"><span style="font-weight: 800; font-size: 22px; text-align: left; line-height: 1.05">${label}</span><span style="font-weight: 900; font-size: 17px; letter-spacing: 1.5px; white-space: nowrap">${on ? yes : no}</span></button>`;
    const big = (act, label, main) => `<button type="button" data-act="${act}" class="th-mb" style="height: 72px; padding: 0 30px; border-radius: 22px; font: inherit; font-weight: 900; font-size: 28px; cursor: pointer; ${main
      ? (nt ? `border: none; background: ${T.npink}; color: #22001A; box-shadow: ${glow(T.npink, 0.6)}` : `border: none; background: ${T.tom}; color: #FFFFFF; box-shadow: 0 6px 0 #A82E1B`)
      : chip(false)}">${label}</button>`;
    const card = nt
      ? `background: rgba(24,15,38,.97); border: 3px solid ${T.nvio}; box-shadow: ${glow(T.nvio, 0.5)}, 0 30px 80px rgba(0,0,0,.6)`
      : `background: ${T.paper}; box-shadow: 0 30px 80px rgba(5,40,38,.5)`;
    const head = `<span style="font-family: ${SERIF}; font-style: italic; font-weight: ${nt ? 800 : 900}; font-size: 70px; line-height: 1; color: ${nt ? '#FFE3F1' : T.navy}; ${nt ? `text-shadow: ${glow(T.npink)}` : ''}">Μενού</span>`;
    const where = inGame ? 'Το παιχνίδι περιμένει. Ο χρόνος σταμάτησε.' : (nt ? `${KF.CLUB} · 18+` : 'Το Καφενείο · για όλους');
    const lbl = (t) => `<span style="font-weight: 900; font-size: 20px; letter-spacing: 4px; color: ${acc}">${t}</span>`;
    const cap = st.maxPlayers || 16;
    const seats = [4, 6, 8, 10, 12, 16].map((n) => `<button type="button" data-act="seats" data-v="${n}" aria-pressed="${cap === n}" class="th-mb" style="width: 64px; height: 52px; border-radius: 16px; ${chip(cap === n)} font: inherit; font-weight: 900; font-size: 22px; cursor: pointer">${n}</button>`).join('');
    return `<div class="th-menu" style="position: absolute; inset: 0; z-index: 60; background: ${nt ? 'rgba(8,4,14,.78)' : 'rgba(6,40,40,.6)'}; display: flex; align-items: center; justify-content: center; font-family: 'Commissioner', sans-serif">
  <div class="th-mcard" style="position: relative; width: 1280px; border-radius: 40px; ${card}; padding: ${nt ? 34 : 54}px 50px 32px; display: flex; flex-direction: column; gap: 13px; color: ${ink}">
    ${nt ? '' : `<div style="position: absolute; left: 0; right: 0; top: -1px; border-radius: 40px 40px 0 0; overflow: hidden; height: 44px">${KF.awning(1280, 80, 30, 10)}</div>`}
    <div style="display: flex; align-items: flex-end; justify-content: space-between">
      <div style="display: flex; flex-direction: column; gap: 6px">${head}<span style="font-weight: 700; font-size: 22px; color: ${mute}">${E(where)}</span></div>
      <span style="display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 22px; color: ${mute}"><kbd>Esc</kbd> κλείνει</span>
    </div>
    ${lbl('ΧΡΟΝΟΙ')}
    ${rows}
    ${lbl('ΗΧΟΣ ΚΑΙ ΕΜΦΑΝΙΣΗ')}
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px">
      ${tog('music', '', 'Μουσική · M', ui.music, 'ΝΑΙ', 'ΟΧΙ')}${tog('mute', '', 'Ήχοι', !ui.muted, 'ΝΑΙ', 'ΟΧΙ')}${tog('stog', 'calm', 'Λιγότερη κίνηση', !!st.calm, 'ΝΑΙ', 'ΟΧΙ')}${tog('xmas', '', '🎄 Γιορτινό', !!S.xmas, 'ΝΑΙ', 'ΟΧΙ')}
    </div>
    ${lbl('ΤΡΑΠΕΖΙ')}
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px">
      ${tog('ordtog', '', '📝 Παραγγελίες', !!S.orders, 'ΝΑΙ', 'ΟΧΙ')}${tog('stog', 'skipHow', 'Οδηγίες', !st.skipHow, 'ΝΑΙ', 'ΟΧΙ')}${tog('stog', 'locked', 'Νέοι παίκτες', !st.locked, 'ΜΠΑΙΝΟΥΝ', 'ΚΛΕΙΣΤΟ')}${tog('stog', 'hideCode', 'Κωδικός στην οθόνη', !st.hideCode, 'ΦΑΙΝΕΤΑΙ', 'ΚΡΥΦΟΣ')}
    </div>
    <div style="display: flex; align-items: center; gap: 10px"><span style="font-weight: 800; font-size: 22px; margin-right: 8px">Θέσεις στο τραπέζι</span>${seats}<span style="font-weight: 600; font-size: 19px; color: ${mute}; margin-left: 8px">Για streaming: κρυφός κωδικός και κλειστό τραπέζι.</span></div>
    <div style="display: flex; align-items: center; gap: 14px"><span style="font-weight: 800; font-size: 22px">✍️ Ερωτήσεις της παρέας: ${S.custom || 0}</span><span style="font-weight: 600; font-size: 19px; color: ${mute}">Γράφονται από τα κινητά, στο λόμπι. Μπαίνουν στη Βραδιά.</span>${S.custom ? `<button type="button" data-act="cqclear" class="th-mb" style="margin-left: auto; height: 46px; padding: 0 18px; border-radius: 14px; ${chip(!!ui.cqConfirm)} font: inherit; font-weight: 800; font-size: 19px; cursor: pointer">${ui.cqConfirm ? 'Σίγουρα; Πάτα ξανά' : 'Σβήσε τες'}</button>` : ''}</div>
    <div style="display: flex; gap: 14px; align-items: center; margin-top: 8px">
      ${big('menu-close', inGame ? 'Συνέχεια' : 'Κλείσιμο', true)}
      ${S.phase !== 'tables' && S.phase !== 'title' ? big('menu-tables', 'Άλλο τραπέζι') : ''}
      ${S.phase !== 'title' ? big('menu-title', 'Πίσω στην είσοδο') : ''}
      ${!inGame || S.phase === 'final' ? big('league', '🏆 Πρωτάθλημα') : ''}
      ${inGame ? `<span style="font-weight: 600; font-size: 19px; color: ${mute}; max-width: 260px; line-height: 1.2">Άλλο τραπέζι ή είσοδος: το παιχνίδι τελειώνει, η παρέα μένει.</span>` : ''}
    </div>
  </div></div>`;
  };

  // ---------- ο Παντελής «περνάει» ----------
  // Μετά από αποκαλύψεις και πίνακες, πού και πού, μπαίνει από δεξιά, λέει μια ατάκα και φεύγει.
  const REACT = /(_reveal|_result|_unmask|_a$|_show|_explain|_swiped|_medals|_chem|_out|_dawn)$|^(scores|final)$/;
  let lastPk = 0, pkEl = null;
  KF.pkPass = (S) => {
    if (!S || !REACT.test(S.phase)) return;
    const scr = document.getElementById('screen');
    if (scr && scr.querySelector('[aria-label*="Παντελής"]')) return;
    // όχι πάνω από το κουμπί «Συνέχεια» και την οδηγία του (κάτω δεξιά)
    if (S.hold || (scr && scr.querySelector('[data-act="next"]'))) return;
    const now = Date.now(); const big = S.phase === 'scores' || S.phase === 'final';
    if (!big && (now - lastPk < 40000 || Math.random() > 0.45)) return;
    if (now - lastPk < 12000) return;
    lastPk = now;
    const stage = document.getElementById('stage'); if (!stage) return;
    if (!pkEl) { pkEl = document.createElement('div'); pkEl.id = 'pk'; pkEl.style.cssText = 'position: absolute; inset: 0; pointer-events: none; z-index: 30; overflow: hidden'; stage.appendChild(pkEl); }
    const kind = S.phase === 'final' ? 'final' : S.phase === 'scores' ? 'scores' : 'react';
    pkEl.innerHTML = `<div class="th-in" style="position: absolute; right: -14px; bottom: -60px">${C.Panteli({ mode: S.mode, size: 170 })}</div>
      <div class="th-say" style="position: absolute; right: 150px; bottom: 140px">${kind === 'final' && KF.scoreLine && KF.scoreLine(S) ? bubble(S, KF.scoreLine(S), 380, 24) : bubble(S, KF.pkLine(S, kind), 280, 23)}</div>`;
    clearTimeout(KF._pkT); KF._pkT = setTimeout(() => { if (pkEl) pkEl.innerHTML = ''; }, 7200);
  };
})(window);
