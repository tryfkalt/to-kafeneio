// Ζωγραφιές για τη «Θολή Εικόνα» (400×250, ίδιο ύφος με τα εικονίδια του παιχνιδιού: παχιά περιγράμματα, επίπεδα χρώματα).
// Χωρίς γράμματα μέσα στις εικόνες, για να μη «μαρτυράνε» την απάντηση.
(function (g) {
  'use strict';
  const K = '#1E130C';
  const W = (bg, inner) => `<svg viewBox="0 0 400 250" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="250" fill="${bg}"/><g stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const sky = '#9ED3EE', sea = '#2F6FD0', sand = '#F2D49A', cream = '#F7F3EA';
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F5C04A"/>`;
  const waves = (y, c) => `<path d="M-10 ${y} q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V260 H-10z" fill="${c || sea}"/>`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  const P = {};
  P.parthenon = W(sky, `${sun(330, 50, 24)}<path d="M-10 250 Q120 170 200 185 Q300 170 410 230 V260 H-10z" fill="#C9B48A"/>
    <rect x="80" y="170" width="240" height="14" fill="#E8DCC4"/><rect x="70" y="184" width="260" height="14" fill="#DDD0B4"/>
    ${range(8, (i) => `<rect x="${92 + i * 29}" y="96" width="16" height="74" fill="#F2EAD8"/>`)}
    <rect x="84" y="82" width="232" height="16" fill="#E8DCC4"/><path d="M84 82 L200 44 L316 82z" fill="#F2EAD8"/>
    <path d="M140 78 L200 58 L260 78" fill="none" stroke-width="3"/>`);
  P.windmill = W(sky, `${sun(60, 50, 22)}<path d="M-10 250 Q200 196 410 250z" fill="#C9B48A"/>
    <path d="M150 230 L166 112 L234 112 L250 230z" fill="#FFFFFF"/><path d="M160 116 Q200 66 240 116z" fill="#A0673F"/>
    <path d="M188 230 v-36 q12 -12 24 0 v36z" fill="#2F6FD0"/><rect x="190" y="146" width="20" height="18" fill="#2F6FD0"/>
    <g transform="translate(200 100)">${range(8, (i) => `<g transform="rotate(${i * 45})"><line x1="0" y1="0" x2="0" y2="-92" stroke-width="4"/><path d="M0 -30 L26 -36 L22 -88 L0 -90z" fill="#F7F3EA" stroke-width="3"/></g>`)}<circle r="9" fill="#A0673F"/></g>`);
  P.chapel = W(sky, `${sun(340, 46, 22)}<path d="M-10 250 Q200 206 410 250z" fill="#E8DCC4"/>
    <rect x="120" y="120" width="170" height="110" fill="#FFFFFF"/><path d="M150 120 a55 55 0 0 1 110 0z" fill="#2F6FD0"/>
    <line x1="205" y1="65" x2="205" y2="40"/><line x1="195" y1="50" x2="215" y2="50"/>
    <path d="M186 230 v-48 q19 -20 38 0 v48z" fill="#2F6FD0"/><rect x="138" y="146" width="22" height="26" fill="#2F6FD0"/><rect x="250" y="146" width="22" height="26" fill="#2F6FD0"/>
    <path d="M290 150 h40 v80 h-40" fill="#FFFFFF"/><path d="M300 150 v-26 q10 -14 20 0 v26z" fill="#FFFFFF"/><circle cx="310" cy="140" r="6" fill="#F5C04A" stroke-width="3"/>`);
  P.souvlaki = W('#F5C04A', `<line x1="40" y1="215" x2="370" y2="40" stroke-width="7" stroke="#A0673F"/><line x1="40" y1="215" x2="370" y2="40" stroke-width="2" stroke="#F2D49A"/>
    ${range(5, (i) => { const x = 110 + i * 46, y = 178 - i * 24.5; return `<rect x="${x - 22}" y="${y - 22}" width="44" height="44" rx="12" transform="rotate(${-28 + i * 9} ${x} ${y})" fill="${i % 2 ? '#8A4A26' : '#A85A2E'}"/><path d="M${x - 10} ${y - 6} l8 -4 M${x} ${y + 8} l9 -5" stroke-width="3" stroke="#5A2E14"/>`; })}
    <path d="M300 190 a40 40 0 0 1 70 -20 z" fill="#F7E36A"/><path d="M308 186 L360 168" stroke-width="3"/>`);
  P.feta = W('#57C29A', `<ellipse cx="200" cy="170" rx="170" ry="60" fill="#2F6FD0"/><ellipse cx="200" cy="160" rx="140" ry="44" fill="#F7F3EA"/>
    <path d="M120 150 L130 96 L270 96 L282 150 L276 160 L126 160z" fill="#FFFFFF"/><path d="M130 96 L150 80 L288 80 L270 96z" fill="#F7F3EA"/><path d="M270 96 L288 80 L298 134 L282 150z" fill="#EDE6D6"/>
    ${[[160, 120], [200, 132], [240, 116], [185, 108], [252, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#E8DCC4" stroke-width="2"/>`).join('')}
    <path d="M140 92 Q200 110 260 86" fill="none" stroke="#E3B22F" stroke-width="7"/>${range(10, (i) => `<circle cx="${140 + i * 13}" cy="${84 + (i % 3) * 4}" r="2.5" fill="#2E7A5A" stroke="none"/>`)}`);
  P.olives = W(cream, `<path d="M20 200 Q180 130 390 60" fill="none" stroke="#A0673F" stroke-width="9"/>
    ${range(9, (i) => { const x = 50 + i * 38, y = 188 - i * 15; return `<path d="M${x} ${y} q30 -${i % 2 ? 40 : -40} 70 -${i % 2 ? 10 : 30} q-40 ${i % 2 ? 0 : 10} -70 ${i % 2 ? 10 : 30}z" fill="#93A63A" stroke-width="4"/>`; })}
    ${[[110, 190, '#57713A'], [180, 160, '#2A1A14'], [250, 132, '#57713A'], [300, 110, '#2A1A14'], [150, 200, '#2A1A14']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="23" fill="${c}"/><ellipse cx="${x - 5}" cy="${y - 8}" rx="4" ry="6" fill="#F7F3EA" stroke="none" opacity=".6"/>`).join('')}`);
  P.oil = W('#E8DCC4', `<rect x="150" y="16" width="44" height="26" rx="4" fill="#2E7A5A"/><path d="M160 42 h24 v26 q40 18 40 60 v96 q0 12 -12 12 h-80 q-12 0 -12 -12 v-96 q0 -42 40 -60z" fill="#C9C35A"/>
    <path d="M136 140 h88 v70 h-88z" fill="#F7F3EA" stroke-width="4"/><path d="M160 190 q20 -40 40 -36" fill="none" stroke="#5A7330" stroke-width="4"/><ellipse cx="172" cy="168" rx="10" ry="6" fill="#93A63A" stroke-width="3" transform="rotate(-30 172 168)"/><ellipse cx="190" cy="160" rx="10" ry="6" fill="#93A63A" stroke-width="3" transform="rotate(-10 190 160)"/>
    <path d="M150 110 q10 -20 30 -30" fill="none" stroke="#F7F3EA" stroke-width="5" opacity=".7"/>
    <path d="M250 230 q60 -10 120 0 q-60 14 -120 0z" fill="#C9C35A"/>${range(3, (i) => `<ellipse cx="${280 + i * 30}" cy="${120 + i * 22}" rx="14" ry="20" fill="#5A7330"/>`)}`);
  P.watermelon = W('#9ED3BE', `<path d="M30 110 A170 170 0 0 0 370 110 Z" fill="#2E7A5A"/><path d="M48 110 A152 152 0 0 0 352 110 Z" fill="#F7F3EA" stroke-width="3"/><path d="M60 110 A140 140 0 0 0 340 110 Z" fill="#E8424B"/>
    ${[[120, 140], [170, 170], [230, 170], [280, 140], [200, 135], [150, 125], [250, 125], [200, 205]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="9" fill="#1E130C" stroke="none" transform="rotate(${(x - 200) / 3} ${x} ${y})"/>`).join('')}`);
  P.loukoumades = W('#2F6FD0', `<ellipse cx="200" cy="175" rx="175" ry="62" fill="#F7F3EA"/><ellipse cx="200" cy="168" rx="140" ry="44" fill="#FFFFFF" stroke-width="3"/>
    ${[[130, 160], [180, 170], [230, 168], [275, 158], [155, 130], [205, 135], [252, 128], [205, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="27" fill="#D9932F"/><path d="M${x - 14} ${y - 12} q8 -8 18 -6" fill="none" stroke="#F5D08A" stroke-width="5"/>`).join('')}
    <path d="M110 140 q40 -30 80 0 t90 -10 M140 110 q30 -20 70 6 t60 0" fill="none" stroke="#F5C04A" stroke-width="6" opacity=".9"/>${range(16, (i) => `<circle cx="${130 + (i * 37) % 160}" cy="${100 + (i * 23) % 80}" r="2.5" fill="#6B3A1E" stroke="none"/>`)}`);
  P.lighthouse = W(sky, `<path d="M180 70 L20 20 L20 120z" fill="#F7E36A" stroke="none" opacity=".7"/><path d="M220 70 L390 30 L390 120z" fill="#F7E36A" stroke="none" opacity=".7"/>
    ${waves(205)}<path d="M120 250 Q130 190 200 186 Q280 186 300 250z" fill="#8C96A6"/>
    <path d="M170 192 L180 84 L220 84 L230 192z" fill="#FFFFFF"/><path d="M174 150 L226 150 L228 172 L172 172z M177 112 L223 112 L225 132 L175 132z" fill="#D8353B" stroke-width="3"/>
    <rect x="172" y="74" width="56" height="12" fill="#1E130C"/><rect x="180" y="48" width="40" height="26" fill="#F7E36A"/><path d="M174 48 L200 26 L226 48z" fill="#D8353B"/>`);
  P.amphora = W('#E8DCC4', `<path d="M170 30 h60 v16 q-6 4 -6 14 q60 20 64 80 q2 60 -50 92 h-70 q-52 -32 -50 -92 q4 -60 64 -80 q0 -10 -6 -14z" fill="#D2733A"/>
    <path d="M176 64 q-50 -10 -46 40 M224 64 q50 -10 46 40" fill="none" stroke-width="7"/>
    <path d="M140 120 h120 v40 h-120z" fill="#1E130C"/><path d="M160 160 q10 -26 20 -30 l6 -10 q8 12 4 20 q14 2 12 20z M230 160 l-8 -30 l10 -10 l8 12 q10 6 4 28z" fill="#D2733A" stroke="#D2733A" stroke-width="2"/>
    ${range(8, (i) => `<path d="M${140 + i * 15} 110 l7 -8 l8 8" fill="none" stroke-width="3"/>`)}${range(10, (i) => `<circle cx="${146 + i * 12}" cy="${172}" r="3" fill="#1E130C" stroke="none"/>`)}`);
  P.column = W('#2F6FD0', `${sun(330, 50, 22)}<rect x="150" y="215" width="100" height="22" fill="#F2EAD8"/><rect x="164" y="70" width="72" height="146" fill="#F7F3EA"/>
    ${range(5, (i) => `<line x1="${174 + i * 13}" y1="76" x2="${174 + i * 13}" y2="210" stroke-width="3"/>`)}
    <path d="M130 58 h140 v14 h-140z" fill="#F7F3EA"/><circle cx="138" cy="78" r="18" fill="#F7F3EA"/><circle cx="262" cy="78" r="18" fill="#F7F3EA"/><path d="M138 78 m-7 0 a7 7 0 1 0 7 -7" fill="none" stroke-width="3"/><path d="M262 78 m7 0 a7 7 0 1 1 -7 -7" fill="none" stroke-width="3"/>
    <rect x="120" y="40" width="160" height="18" fill="#F2EAD8"/>`);
  P.umbrella = W(sky, `${sun(60, 46, 22)}${waves(140)}<path d="M-10 190 Q200 160 410 200 V260 H-10z" fill="${sand}"/>
    <line x1="210" y1="80" x2="190" y2="226" stroke-width="7"/>
    <path d="M60 110 Q200 0 350 90 Q320 80 300 100 Q270 74 240 96 Q210 68 180 92 Q150 70 120 98 Q90 84 60 110z" fill="#F7F3EA"/>
    <path d="M120 98 Q150 30 205 30 Q172 40 180 92 Q150 70 120 98z M240 96 Q240 40 205 30 Q270 36 300 100 Q270 74 240 96z" fill="#D8353B" stroke-width="4"/>
    <rect x="240" y="196" width="100" height="22" rx="6" fill="#F5C04A" transform="rotate(-6 290 207)"/>`);
  P.flipflop = W(sand, `<g transform="rotate(-12 130 125)"><path d="M130 30 q46 0 46 60 q0 70 -14 110 q-14 30 -40 20 q-30 -10 -34 -60 q-6 -130 42 -130z" fill="#2F6FD0"/><path d="M134 60 Q110 96 100 120 M134 60 Q160 96 170 116" fill="none" stroke="#F5C04A" stroke-width="9"/><circle cx="134" cy="60" r="7" fill="#F5C04A"/></g>
    <g transform="rotate(14 270 125)"><path d="M270 30 q-46 0 -46 60 q0 70 14 110 q14 30 40 20 q30 -10 34 -60 q6 -130 -42 -130z" fill="#2F6FD0"/><path d="M266 60 Q290 96 300 120 M266 60 Q240 96 230 116" fill="none" stroke="#F5C04A" stroke-width="9"/><circle cx="266" cy="60" r="7" fill="#F5C04A"/></g>`);
  P.tyropita = W('#A8412C', `<ellipse cx="200" cy="200" rx="180" ry="40" fill="#F7F3EA"/>
    <path d="M70 196 L200 60 L330 196z" fill="#E9B04E"/><path d="M90 186 L200 74 M120 190 L200 104 L280 190 M150 192 L200 140 L250 192" fill="none" stroke="#B9782A" stroke-width="4"/>
    <path d="M110 180 q20 -10 40 4 M240 170 q20 -6 34 8" fill="none" stroke="#F5D08A" stroke-width="5"/>${range(10, (i) => `<circle cx="${130 + i * 15}" cy="${150 + (i % 3) * 12}" r="2.5" fill="#6B3A1E" stroke="none"/>`)}`);
  P.egg = W('#F7F3EA', `<path d="M40 190 q160 70 320 0 q-20 50 -160 54 q-140 -4 -160 -54z" fill="#A0673F"/><path d="M40 190 q160 40 320 0" fill="none" stroke-width="4"/>
    ${[[130, 160, -14], [205, 140, 6], [280, 160, 16]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="44" ry="58" fill="#D8353B" transform="rotate(${r} ${x} ${y})"/><ellipse cx="${x - 14}" cy="${y - 24}" rx="9" ry="16" fill="#F08AA8" stroke="none" transform="rotate(${r} ${x} ${y})"/>`).join('')}`);
  P.candle = W('#1B4F9C', `<rect x="180" y="40" width="40" height="200" fill="#F7F3EA"/><path d="M200 40 v-12" stroke-width="4"/><path d="M200 34 q-16 -14 0 -30 q16 16 0 30z" fill="#F5C04A"/><path d="M200 30 q-6 -6 0 -14 q6 8 0 14z" fill="#E0603D" stroke-width="2"/>
    <path d="M180 120 h40 v22 h-40z" fill="#C93D7E"/><path d="M200 131 L150 104 L156 150z M200 131 L250 104 L244 150z" fill="#F08AA8"/><path d="M196 142 L176 200 L190 198 M204 142 L224 200 L210 198" fill="#F08AA8"/><circle cx="200" cy="131" r="10" fill="#C93D7E"/>
    ${range(10, (i) => `<circle cx="${40 + (i * 71) % 330}" cy="${30 + (i * 53) % 190}" r="3" fill="#F5C04A" stroke="none"/>`)}`);
  P.eye = W('#F7F3EA', `<circle cx="200" cy="125" r="105" fill="#1B4F9C"/><circle cx="200" cy="125" r="70" fill="#FFFFFF"/><circle cx="200" cy="125" r="46" fill="#7FC4EE"/><circle cx="200" cy="125" r="22" fill="#1E130C"/><circle cx="190" cy="114" r="7" fill="#FFFFFF" stroke="none"/>
    <path d="M200 20 v-20" stroke-width="6"/><circle cx="200" cy="18" r="8" fill="#F5C04A"/>`);
  P.donkey = W(sky, `<path d="M-10 230 Q200 200 410 230 V260 H-10z" fill="#93A63A"/>
    <path d="M120 120 q0 -30 50 -30 h80 q40 0 40 40 v30 q0 14 -14 14 h-130 q-26 0 -26 -26z" fill="#8C96A6"/>
    ${[[140, 170], [170, 170], [240, 170], [268, 170]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="56" rx="5" fill="#8C96A6"/><rect x="${x}" y="${y + 44}" width="16" height="12" fill="#3A2A20"/>`).join('')}
    <path d="M290 110 q24 10 20 60" fill="none" stroke-width="5"/><path d="M308 168 q6 10 -2 18" fill="none" stroke-width="6" stroke="#3A2A20"/>
    <path d="M136 102 q-20 -30 -40 -20 q-26 10 -26 36 q0 26 30 30 q22 2 36 -14z" fill="#8C96A6"/><ellipse cx="80" cy="128" rx="16" ry="12" fill="#C9C2B4"/><circle cx="96" cy="100" r="4" fill="#1E130C" stroke="none"/>
    <path d="M110 84 q-6 -60 10 -66 q12 6 6 64z" fill="#8C96A6"/><path d="M126 86 q8 -56 26 -56 q8 10 -14 62z" fill="#8C96A6"/><path d="M118 80 q-2 -40 4 -50" fill="none" stroke="#F08AA8" stroke-width="4"/>`);
  P.owl = W('#1B4F9C', `<circle cx="330" cy="50" r="26" fill="#F7E36A"/><path d="M40 216 H360" stroke="#A0673F" stroke-width="12"/>
    <path d="M140 210 q-30 -40 -20 -100 q10 -60 80 -60 q70 0 80 60 q10 60 -20 100z" fill="#A0673F"/><path d="M150 60 l-14 -30 l34 18 M250 60 l14 -30 l-34 18" fill="#A0673F"/>
    <path d="M160 150 q40 70 80 0 q-40 -20 -80 0z" fill="#E8DCC4" stroke-width="4"/>${range(6, (i) => `<path d="M${168 + i * 11} ${160 + (i % 2) * 10} q5 6 10 0" fill="none" stroke-width="3"/>`)}
    <circle cx="170" cy="105" r="28" fill="#F7F3EA"/><circle cx="230" cy="105" r="28" fill="#F7F3EA"/><circle cx="172" cy="107" r="13" fill="#F5C04A"/><circle cx="228" cy="107" r="13" fill="#F5C04A"/><circle cx="172" cy="107" r="6" fill="#1E130C" stroke="none"/><circle cx="228" cy="107" r="6" fill="#1E130C" stroke="none"/>
    <path d="M192 128 l8 14 l8 -14z" fill="#F5C04A"/><path d="M170 214 l-6 10 M180 214 v12 M220 214 v12 M230 214 l6 10" stroke-width="4"/>`);
  P.dolphin = W(sky, `${sun(340, 50, 24)}${waves(190)}<path d="M70 170 Q110 60 230 60 Q300 62 330 120 Q300 100 280 110 Q260 96 220 100 Q160 100 120 170z" fill="#49B9E6"/>
    <path d="M210 62 l20 -36 l20 40" fill="#49B9E6"/><path d="M330 120 l26 6 l-22 10" fill="#49B9E6"/><path d="M90 156 l-40 -6 l26 30 l2 -20z" fill="#49B9E6"/>
    <path d="M150 140 Q200 106 260 108" fill="none" stroke="#C9EAF8" stroke-width="7"/><circle cx="296" cy="96" r="5" fill="#1E130C" stroke="none"/>${range(5, (i) => `<circle cx="${60 + i * 16}" cy="${200 - (i % 2) * 14}" r="${5 + (i % 3)}" fill="#C9EAF8" stroke-width="3"/>`)}`);
  P.kiosk = W(sky, `<rect x="-10" y="226" width="420" height="40" fill="#8C96A6"/>
    <rect x="110" y="80" width="180" height="146" fill="#2E9C78"/><path d="M90 84 L310 84 L300 56 L100 56z" fill="#F7F3EA"/>${range(6, (i) => `<path d="M${100 + i * 36} 56 L${118 + i * 36} 56 L${114 + i * 36} 84 L${92 + i * 36} 84z" fill="#D8353B" stroke-width="3"/>`)}
    <rect x="128" y="96" width="144" height="70" fill="#9ED3EE"/>${range(5, (i) => `<rect x="${134 + i * 28}" y="${172 + (i % 2) * 6}" width="22" height="30" fill="${['#F5C04A', '#F08AA8', '#F7F3EA', '#E0603D', '#C3A2F0'][i]}" stroke-width="3"/>`)}
    <rect x="300" y="120" width="70" height="106" rx="6" fill="#F7F3EA"/><rect x="308" y="130" width="54" height="40" fill="#C9EAF8" stroke-width="3"/><circle cx="335" cy="200" r="12" fill="#D8353B"/>
    <rect x="40" y="130" width="60" height="96" fill="#F7F3EA"/>${range(4, (i) => `<line x1="46" y1="${146 + i * 20}" x2="94" y2="${146 + i * 20}" stroke-width="3"/>`)}`);
  P.freddo = W('#F08AA8', `<path d="M130 70 L270 70 L250 236 L150 236z" fill="#F7F3EA" opacity=".55"/><path d="M134 100 L266 100 L250 236 L150 236z" fill="#8A4A26"/><path d="M134 100 L266 100 L262 128 L138 128z" fill="#E8C9A0"/>
    ${[[160, 150], [205, 168], [235, 140], [180, 196], [225, 205]].map(([x, y]) => `<rect x="${x}" y="${y}" width="28" height="26" rx="5" fill="#C9EAF8" opacity=".85" stroke-width="3" transform="rotate(${x % 30 - 15} ${x + 14} ${y + 13})"/>`).join('')}
    <path d="M124 70 Q200 30 276 70z" fill="#F7F3EA" opacity=".8"/><path d="M220 60 L250 6 L262 10 L234 62" fill="#D8353B"/><path d="M130 70 L270 70 L250 236 L150 236z" fill="none"/>`);
  P.boat = W(sky, `${sun(60, 44, 22)}<line x1="210" y1="40" x2="210" y2="150" stroke-width="6"/><path d="M214 50 L300 140 L214 140z" fill="#F7F3EA"/>
    <path d="M60 150 L350 150 Q340 200 300 206 L110 206 Q70 196 60 150z" fill="#F7F3EA"/><path d="M66 170 L344 170 Q334 196 300 206 L110 206 Q74 196 66 170z" fill="#2F6FD0" stroke-width="4"/><path d="M62 158 H348" stroke="#D8353B" stroke-width="5"/>
    <path d="M60 150 q-8 -20 0 -40" fill="none" stroke-width="6"/>${waves(204)}`);
  // ---- καυτές ----
  P.banana = W('#C93D7E', `<path d="M80 80 Q90 200 220 210 Q330 214 350 140 Q300 180 220 172 Q130 160 108 76z" fill="#F7E36A"/><path d="M100 90 Q130 170 230 180 Q300 182 340 150" fill="none" stroke="#E3B22F" stroke-width="4"/>
    <path d="M80 80 l16 -22 l16 18z" fill="#5A7330"/><path d="M350 140 l12 4 l-6 8z" fill="#3A2A20"/>`);
  P.peach = W('#57C29A', `<path d="M200 220 Q80 210 86 130 Q92 60 170 66 Q190 68 200 84 Q210 68 230 66 Q308 60 314 130 Q320 210 200 220z" fill="#F7A07E"/>
    <path d="M200 84 Q186 150 200 220" fill="none" stroke="#E0603D" stroke-width="4"/><path d="M120 120 q10 -30 40 -36" fill="none" stroke="#FFD2BC" stroke-width="7"/>
    <path d="M200 82 q-2 -26 10 -40" fill="none" stroke="#5A3A20" stroke-width="6"/><path d="M210 50 q40 -30 80 0 q-40 26 -80 0z" fill="#5A7330"/><path d="M216 50 q30 -6 64 0" fill="none" stroke-width="3"/>`);
  P.eggplant = W('#F5C04A', `<path d="M110 70 Q60 140 120 200 Q200 260 300 190 Q350 150 300 120 Q250 110 220 80 Q170 40 110 70z" fill="#5B2A6E"/>
    <path d="M140 120 q20 -24 50 -24" fill="none" stroke="#9E68B5" stroke-width="8"/>
    <path d="M110 70 q-30 -10 -40 -30 q30 0 50 -6 q10 14 30 16 q-20 30 -40 20z" fill="#5A7330"/><path d="M76 40 l-20 -16" stroke="#5A7330" stroke-width="9"/>`);
  P.cherries = W('#F7F3EA', `<path d="M140 170 Q170 80 230 40 M270 170 Q250 90 230 40" fill="none" stroke="#5A7330" stroke-width="6"/><path d="M230 40 q40 -30 90 -6 q-50 26 -90 6z" fill="#93A63A"/>
    <circle cx="140" cy="182" r="46" fill="#C21E36"/><circle cx="272" cy="182" r="46" fill="#C21E36"/><path d="M118 166 q10 -16 26 -16 M250 166 q10 -16 26 -16" fill="none" stroke="#F08AA8" stroke-width="7"/>`);
  P.lipstick = W('#F08AA8', `<rect x="150" y="150" width="100" height="90" rx="6" fill="#F5C04A"/><rect x="150" y="150" width="100" height="18" fill="#E3A92B" stroke-width="4"/>
    <rect x="164" y="100" width="72" height="52" fill="#D8C69A"/><path d="M168 100 L168 50 Q200 10 232 60 L232 100z" fill="#C21E36"/><path d="M180 96 v-40" stroke="#F08AA8" stroke-width="6" opacity=".8"/>
    <path d="M300 160 q30 -24 54 0 q-24 10 -54 0z M300 160 q30 24 54 0" fill="#C21E36" stroke-width="4"/>`);
  P.handcuffs = W('#C3A2F0', `<circle cx="130" cy="150" r="62" fill="none" stroke-width="22" stroke="${K}"/><circle cx="130" cy="150" r="62" fill="none" stroke-width="14" stroke="#C9CDD4"/>
    <circle cx="280" cy="140" r="62" fill="none" stroke-width="22" stroke="${K}"/><circle cx="280" cy="140" r="62" fill="none" stroke-width="14" stroke="#C9CDD4"/>
    <rect x="166" y="60" width="38" height="34" rx="6" fill="#C9CDD4" transform="rotate(-14 185 77)"/><rect x="214" y="56" width="38" height="34" rx="6" fill="#C9CDD4" transform="rotate(14 233 73)"/>
    ${range(3, (i) => `<ellipse cx="${200 + i * 8 - 8}" cy="${66 - (i % 2) * 6}" rx="9" ry="6" fill="none" stroke-width="5"/>`)}${[[92, 112], [244, 104]].map(([x, y]) => `<path d="M${x} ${y} q10 -8 22 -6" fill="none" stroke="#FFFFFF" stroke-width="5"/>`).join('')}`);
  P.bikini = W(sky, `<path d="M-10 30 Q200 70 410 30" fill="none" stroke-width="4"/>
    <path d="M90 50 Q120 120 170 70 Q150 50 130 52z M190 70 Q240 120 270 50 L230 52 Q210 50 190 70z" fill="#E0603D"/><path d="M170 70 Q180 64 190 70" fill="none" stroke-width="5"/>
    <path d="M100 150 H300 Q280 230 200 236 Q120 230 100 150z" fill="#E0603D"/><path d="M100 150 l-20 -14 M300 150 l20 -14" stroke-width="5"/>
    ${range(8, (i) => `<circle cx="${120 + i * 22}" cy="${170 + (i % 2) * 18}" r="5" fill="#F7F3EA" stroke="none"/>`)}<rect x="96" y="40" width="10" height="20" fill="#F5C04A" stroke-width="3"/><rect x="262" y="40" width="10" height="20" fill="#F5C04A" stroke-width="3"/>`);
  P.champagne = W('#1E0A17', `<path d="M90 230 h60 v-110 q0 -30 -14 -50 v-40 h-32 v40 q-14 20 -14 50z" fill="#2E7A5A"/><path d="M104 30 h32 v34 h-32z" fill="#F5C04A"/><rect x="90" y="140" width="60" height="44" fill="#F7F3EA" stroke-width="4"/>
    <path d="M230 60 h70 q0 70 -35 76 q-35 -6 -35 -76z M265 136 v70 M240 210 h50" fill="#F5E6A8"/><path d="M300 90 h70 q0 70 -35 76 q-35 -6 -35 -76z M335 166 v44 M310 214 h50" fill="#F5E6A8"/>
    ${range(9, (i) => `<circle cx="${250 + (i * 13) % 40}" cy="${76 + (i * 17) % 50}" r="3" fill="#FFFFFF" stroke="none"/>`)}${range(9, (i) => `<circle cx="${320 + (i * 11) % 34}" cy="${104 + (i * 19) % 50}" r="3" fill="#FFFFFF" stroke="none"/>`)}
    <path d="M130 20 l20 -14 M140 30 l26 -2 M96 18 l-14 -14" stroke="#F5C04A" stroke-width="4"/>`);
  P.heels = W('#F5C04A', `<path d="M300 112 L310 236 L298 236 L284 140z" fill="#1E130C"/>
    <path d="M44 214 Q40 188 80 180 Q140 172 190 140 Q240 104 292 98 Q336 96 336 124 Q336 146 300 146 Q258 150 210 194 Q170 228 90 230 Q48 232 44 214z" fill="#C21E36"/>
    <path d="M70 186 Q140 180 196 146 Q240 116 290 110" fill="none" stroke="#F08AA8" stroke-width="6"/><path d="M200 150 Q236 128 290 128" fill="none" stroke="#7A1022" stroke-width="10" stroke-linecap="round"/>`);

  g.KF = g.KF || {};
  g.KF.PICS = P;
})(window);
