// GENERATED from the design canvas by tools/dc2js.py. Do not edit by hand.
(function(g){ const C = g.KF_C = g.KF_C || {};
const E = (x) => x === null || x === undefined || x === false ? '' : String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const S = (x) => x === null || x === undefined ? '' : String(x);
C["Avatar"] = (function(){
class __K {
  renderVals() {
    const k = this.props.kind ?? 'briki';
    const s = Number(this.props.size ?? 160);
    const dim = this.props.dim === true || this.props.dim === 'true';
    const kinds = ['briki', 'komboloi', 'ouzo', 'tavli', 'gata', 'giagia', 'psaras', 'koulouri', 'chtapodi', 'bouzouki', 'frappe', 'kaiki'];
    const is = {};
    kinds.forEach((x) => { is[x] = x === k; });
    return {
      is,
      s,
      ring: Math.max(3, Math.round(s * 0.045)),
      bg: this.props.color ?? '#2F6FD0',
      op: dim ? 0.35 : 1,
      filt: dim ? 'grayscale(0.7)' : 'none'
    };
  }
}
const __f = function Avatar(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: ${E(v.s)}px; height: ${E(v.s)}px; box-sizing: border-box; border-radius: 50%; background: ${E(v.bg)}; border: ${E(v.ring)}px solid #1E130C; box-shadow: inset 0 -${E(v.ring)}px 0 rgba(0,0,0,.18), inset 0 ${E(v.ring)}px 0 rgba(255,255,255,.22); overflow: hidden; opacity: ${E(v.op)}; filter: ${E(v.filt)}; font-family: 'Commissioner', sans-serif; color: #1E130C; flex: none">
${v.is.briki ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M40 32 C34 26 46 22 40 14 M54 32 C48 26 60 22 54 14" fill="none" stroke="#F7F3EA"/><path d="M62 56 L90 46 L92 53 L65 63 Z" fill="#3B2416"/><path d="M30 40 L66 40 L63 48 Q74 64 70 78 Q68 86 60 86 L36 86 Q28 86 26 78 Q22 64 33 48 Z" fill="#D07A3A"/><path d="M30 40 L22 35 L33 47" fill="#D07A3A"/><path d="M36 56 Q32 66 35 76" fill="none" stroke="#F4B880" stroke-width="4"/></g></svg>
` : ''}
${v.is.komboloi ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="50" cy="42" r="22" fill="none" stroke-width="2"/><g fill="#E8A33A"><circle cx="72" cy="42" r="6.5"/><circle cx="67.8" cy="54.9" r="6.5"/><circle cx="56.8" cy="62.9" r="6.5"/><circle cx="43.2" cy="62.9" r="6.5"/><circle cx="32.2" cy="54.9" r="6.5"/><circle cx="28" cy="42" r="6.5"/><circle cx="32.2" cy="29.1" r="6.5"/><circle cx="43.2" cy="21.1" r="6.5"/><circle cx="56.8" cy="21.1" r="6.5"/><circle cx="67.8" cy="29.1" r="6.5"/></g><path d="M50 66 L50 70"/><circle cx="50" cy="73" r="6" fill="#C8553D"/><path d="M45 79 L55 79 L61 93 L39 93 Z" fill="#C8553D"/><path d="M46 83 L44 90 M50 83 L50 90 M54 83 L56 90" stroke-width="2"/></g></svg>
` : ''}
${v.is.ouzo ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M32 18 L68 18 L64 86 Q64 91 59 91 L41 91 Q36 91 36 86 Z" fill="#CFE3E0"/><path d="M33.4 42 L66.6 42 L64 86 Q64 91 59 91 L41 91 Q36 91 36 86 Z" fill="#F6F3EA"/><rect x="39" y="29" width="15" height="15" rx="2" fill="#FFFFFF" transform="rotate(-14 46 36)"/><rect x="50" y="47" width="13" height="13" rx="2" fill="#FFFFFF" transform="rotate(18 56 53)"/><path d="M41 58 L42 82" fill="none" stroke="#FFFFFF" stroke-width="4"/></g></svg>
` : ''}
${v.is.tavli ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round"><rect x="13" y="25" width="74" height="54" rx="5" fill="#8A5A34"/><rect x="19" y="31" width="62" height="42" rx="2" fill="#F1DEB5"/><g stroke-width="1.5"><path d="M19 31 L29 31 L24 48 Z" fill="#C8553D"/><path d="M29 31 L39 31 L34 48 Z" fill="#1E130C"/><path d="M39 31 L49 31 L44 48 Z" fill="#C8553D"/><path d="M49 31 L59.7 31 L54.3 48 Z" fill="#1E130C"/><path d="M59.7 31 L70.3 31 L65 48 Z" fill="#C8553D"/><path d="M70.3 31 L81 31 L75.7 48 Z" fill="#1E130C"/><path d="M19 73 L29 73 L24 56 Z" fill="#1E130C"/><path d="M29 73 L39 73 L34 56 Z" fill="#C8553D"/><path d="M39 73 L49 73 L44 56 Z" fill="#1E130C"/><path d="M49 73 L59.7 73 L54.3 56 Z" fill="#C8553D"/><path d="M59.7 73 L70.3 73 L65 56 Z" fill="#1E130C"/><path d="M70.3 73 L81 73 L75.7 56 Z" fill="#C8553D"/></g><path d="M49 31 L49 73" stroke-width="3"/><circle cx="34" cy="66" r="6.5" fill="#F7F3EA"/><circle cx="66" cy="38" r="6.5" fill="#3B2416"/></g></svg>
` : ''}
${v.is.gata ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M23 42 L27 14 L43 30 Z" fill="#E3A257"/><path d="M77 42 L73 14 L57 30 Z" fill="#E3A257"/><ellipse cx="50" cy="55" rx="31" ry="27" fill="#E3A257"/><path d="M44 31 L46 39 M50 30 L50 39 M56 31 L54 39" stroke="#A8662A" stroke-width="3"/><ellipse cx="39" cy="52" rx="6" ry="7.5" fill="#9BD16A"/><ellipse cx="61" cy="52" rx="6" ry="7.5" fill="#9BD16A"/><path d="M39 47 L39 57 M61 47 L61 57" stroke-width="3"/><path d="M46 63 L54 63 L50 68 Z" fill="#E77A8A" stroke-width="2"/><path d="M50 68 Q46 73 42 71 M50 68 Q54 73 58 71" fill="none" stroke-width="2.5"/><path d="M12 59 L31 63 M12 69 L31 67 M88 59 L69 63 M88 69 L69 67" stroke-width="2"/></g></svg>
` : ''}
${v.is.giagia ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M21 60 Q19 21 50 19 Q81 21 79 60 Q77 79 62 85 L50 91 L38 85 Q23 79 21 60 Z" fill="#2A2322"/><ellipse cx="50" cy="59" rx="19" ry="21" fill="#EDBE97"/><path d="M31 47 Q50 33 69 47" fill="none" stroke="#2A2322" stroke-width="7"/><circle cx="42" cy="58" r="6.5" fill="#FFFFFF" fill-opacity=".4" stroke-width="2.5"/><circle cx="58" cy="58" r="6.5" fill="#FFFFFF" fill-opacity=".4" stroke-width="2.5"/><path d="M48.5 58 L51.5 58" stroke-width="2.5"/><circle cx="42" cy="58" r="1.8" fill="#1E130C" stroke="none"/><circle cx="58" cy="58" r="1.8" fill="#1E130C" stroke="none"/><path d="M44 71 Q50 75 56 71" fill="none" stroke-width="2.5"/><circle cx="36" cy="67" r="3.5" fill="#E8957A" stroke="none"/><circle cx="64" cy="67" r="3.5" fill="#E8957A" stroke="none"/></g></svg>
` : ''}
${v.is.psaras ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="50" cy="59" rx="22" ry="24" fill="#E2A77D"/><path d="M28 60 Q30 89 50 91 Q70 89 72 60 Q62 71 50 69 Q38 71 28 60 Z" fill="#F2EFEA"/><path d="M38 69 Q50 61 62 69 Q56 71 50 68 Q44 71 38 69 Z" fill="#F2EFEA" stroke-width="2.5"/><path d="M24 45 Q50 17 76 45 L76 49 L24 49 Z" fill="#1F2E5A"/><path d="M22 48 L79 48 Q75 56 58 56 L22 53 Z" fill="#111827"/><path d="M31 41 L69 41" stroke="#F7F3EA" stroke-width="2"/><circle cx="42" cy="60" r="2.6" fill="#1E130C" stroke="none"/><circle cx="58" cy="60" r="2.6" fill="#1E130C" stroke="none"/><path d="M50 60 Q54 65 49 66" fill="none" stroke-width="2.5"/></g></svg>
` : ''}
${v.is.koulouri ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><circle cx="50" cy="52" r="27" fill="none" stroke="#1E130C" stroke-width="24"/><circle cx="50" cy="52" r="27" fill="none" stroke="#C98A3C" stroke-width="16"/><path d="M31 40 Q35 34 41 32 M61 30 Q68 33 72 40 M76 58 Q73 66 66 72 M40 76 Q32 72 28 64" fill="none" stroke="#9C6024" stroke-width="3" stroke-linecap="round"/><g fill="#FAF0CC"><ellipse cx="36" cy="31" rx="2" ry="1.2"/><ellipse cx="48" cy="26" rx="2" ry="1.2"/><ellipse cx="62" cy="27" rx="2" ry="1.2"/><ellipse cx="73" cy="35" rx="2" ry="1.2"/><ellipse cx="78" cy="49" rx="1.2" ry="2"/><ellipse cx="76" cy="63" rx="2" ry="1.2"/><ellipse cx="65" cy="75" rx="2" ry="1.2"/><ellipse cx="51" cy="79" rx="2" ry="1.2"/><ellipse cx="36" cy="75" rx="2" ry="1.2"/><ellipse cx="26" cy="64" rx="2" ry="1.2"/><ellipse cx="23" cy="50" rx="1.2" ry="2"/><ellipse cx="27" cy="38" rx="2" ry="1.2"/><ellipse cx="55" cy="25" rx="1.4" ry="1"/><ellipse cx="44" cy="78" rx="1.4" ry="1"/></g></svg>
` : ''}
${v.is.chtapodi ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g fill="none" stroke-linecap="round"><g stroke="#1E130C" stroke-width="12"><path d="M34 54 Q20 70 29 82 Q36 89 41 80"/><path d="M44 58 Q39 76 46 89"/><path d="M56 58 Q61 76 54 89"/><path d="M66 54 Q80 70 71 82 Q64 89 59 80"/></g><g stroke="#C9608A" stroke-width="6"><path d="M34 54 Q20 70 29 82 Q36 89 41 80"/><path d="M44 58 Q39 76 46 89"/><path d="M56 58 Q61 76 54 89"/><path d="M66 54 Q80 70 71 82 Q64 89 59 80"/></g></g><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round"><path d="M25 50 Q25 16 50 16 Q75 16 75 50 Q75 61 50 61 Q25 61 25 50 Z" fill="#C9608A"/><circle cx="41" cy="41" r="6.5" fill="#FFFFFF"/><circle cx="59" cy="41" r="6.5" fill="#FFFFFF"/><circle cx="42.5" cy="42" r="3" fill="#1E130C" stroke="none"/><circle cx="60.5" cy="42" r="3" fill="#1E130C" stroke="none"/><path d="M45 52 Q50 56 55 52" fill="none" stroke-width="2.5"/></g><g fill="#E894B8"><circle cx="34" cy="28" r="2.5"/><circle cx="64" cy="26" r="2"/><circle cx="68" cy="34" r="1.6"/></g></svg>
` : ''}
${v.is.bouzouki ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round"><path d="M46 56 L82 20" stroke="#1E130C" stroke-width="13"/><path d="M46 56 L82 20" stroke="#5A3420" stroke-width="7"/><rect x="78" y="8" width="13" height="18" rx="2" fill="#3B2416" stroke="#1E130C" stroke-width="3" transform="rotate(45 84 17)"/><ellipse cx="38" cy="64" rx="22" ry="25" fill="#9A5A30" stroke="#1E130C" stroke-width="3.5" transform="rotate(-45 38 64)"/><path d="M23 55 Q35 66 45 81 M28 49 Q42 60 52 74" fill="none" stroke="#6E3C1E" stroke-width="2"/><circle cx="44" cy="58" r="5.5" fill="#1E130C"/><g fill="#F7F3EA"><circle cx="37" cy="54" r="1.4"/><circle cx="53" cy="62" r="1.4"/><circle cx="40" cy="49" r="1.2"/><circle cx="57" cy="58" r="1.2"/></g><path d="M33 72 L84 18 M35 74 L86 20" stroke="#F7F3EA" stroke-width="1"/><path d="M30 70 L38 78" stroke="#1E130C" stroke-width="3.5"/></g></svg>
` : ''}
${v.is.frappe ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M27 24 L73 24 L66 88 Q65 92 60 92 L40 92 Q35 92 34 88 Z" fill="#7A4A2B"/><path d="M27 24 L73 24 L71 43 L29 43 Z" fill="#EBD7B4"/><path d="M38 52 L41 84" fill="none" stroke="#A8724A" stroke-width="4"/><path d="M59 6 L51 62" stroke="#1E130C" stroke-width="8"/><path d="M59 6 L51 62" stroke="#E8553F" stroke-width="4"/><g fill="#FFF8EA" stroke="none"><circle cx="38" cy="32" r="3"/><circle cx="62" cy="35" r="3"/><circle cx="45" cy="37" r="2"/><circle cx="54" cy="30" r="2"/></g></g></svg>
` : ''}
${v.is.kaiki ? `
<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M50 64 L50 13"/><path d="M50 13 L61 17 L50 21" fill="#1B4F9C"/><path d="M53 17 L53 58 L82 58 Z" fill="#E3A92B"/><path d="M47 23 L47 58 L26 58 Z" fill="#F7F3EA"/><path d="M11 62 L89 62 L79 80 Q77 83 72 83 L28 83 Q23 83 21 80 Z" fill="#F7F3EA"/><path d="M15 67 L85 67 L82 72.5 L18 72.5 Z" fill="#1B4F9C" stroke-width="2"/><path d="M8 91 Q16 85 24 91 T40 91 T56 91 T72 91 T92 91" fill="none" stroke="#F7F3EA"/></g></svg>
` : ''}
</div>`; };
__f.K = __K; return __f;
})();
C["Icon"] = (function(){
class __K {
  renderVals() {
    const k = this.props.kind ?? 'xafies';
    const kinds = ['xafies', 'paroimies', 'diki', 'koutso', 'tomato', 'carnation', 'plate', 'laugh', 'chili', 'tv', 'broom', 'check', 'crown', 'cup', 'shh', 'splat', 'shards'];
    const is = {};
    kinds.forEach((x) => { is[x] = x === k; });
    return { is, s: Number(this.props.size ?? 160), rot: Number(this.props.rot ?? 0) };
  }
}
const __f = function Icon(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: ${E(v.s)}px; height: ${E(v.s)}px; flex: none; font-family: 'Fira Sans Extra Condensed', sans-serif; color: #1E130C; transform: rotate(${E(v.rot)}deg)">
${v.is.xafies ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Ο Χαφιές"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="44" width="18" height="24" rx="9" fill="#E9B48C"/><rect x="98" y="42" width="18" height="24" rx="9" fill="#E9B48C"/><path d="M14 18 L106 13 L109 102 L11 107 Z" fill="#F1EBDD"/><path d="M21 23 L99 19 L99 35 L21 38 Z" fill="#1E130C"/><text x="60" y="33.5" text-anchor="middle" font-family="Fira Sans Extra Condensed, sans-serif" font-weight="900" font-size="13" fill="#F1EBDD" stroke="none" letter-spacing="1">ΚΑΦΕΝΕΑ</text><path d="M22 46 L50 45 M22 53 L42 53 M70 44 L99 43 M78 51 L99 51 M22 87 L99 85 M22 95 L72 94" stroke-width="3" stroke="#9A8F7C"/><ellipse cx="44" cy="68" rx="15" ry="11" fill="#1E130C"/><ellipse cx="78" cy="67" rx="15" ry="11" fill="#1E130C"/><ellipse cx="44" cy="68" rx="10.5" ry="7.5" fill="#FFFFFF" stroke="none"/><ellipse cx="78" cy="67" rx="10.5" ry="7.5" fill="#FFFFFF" stroke="none"/><circle cx="49" cy="68" r="4.8" fill="#1E130C" stroke="none"/><circle cx="83" cy="67" r="4.8" fill="#1E130C" stroke="none"/></g></svg>
` : ''}
${v.is.paroimies ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Παροιμίες"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M60 12 L22 42 M60 12 L98 40" fill="none" stroke-width="3"/><circle cx="60" cy="11" r="5" fill="#C9C2B4"/><path d="M8 42 L112 39 L109 96 L11 98 Z" fill="#A0683A"/><path d="M16 56 Q40 52 70 57 T104 54 M16 82 Q46 78 74 84 T104 81" fill="none" stroke="#7A4A26" stroke-width="2.5"/><circle cx="38" cy="69" r="7" fill="#F7F3EA"/><circle cx="60" cy="69" r="7" fill="#F7F3EA"/><circle cx="82" cy="69" r="7" fill="#F7F3EA"/><path d="M96 40 L102 54 L97 61" fill="none" stroke-width="2.5"/></g></svg>
` : ''}
${v.is.diki ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Η Δίκη"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 98 L22 106 A40 9 0 0 0 102 106 L102 98" fill="#6E4122"/><ellipse cx="62" cy="98" rx="40" ry="9" fill="#9A6A40"/><g transform="rotate(-28 60 54)"><rect x="56" y="50" width="11" height="58" rx="4" fill="#8A5A34"/><rect x="24" y="24" width="72" height="32" rx="6" fill="#F1E6CF"/><rect x="48" y="24" width="24" height="32" fill="#C8553D"/><path d="M48 24 L48 56 M72 24 L72 56" stroke-width="3"/><ellipse cx="96" cy="40" rx="7" ry="16" fill="#F1E6CF"/><ellipse cx="96" cy="40" rx="3" ry="8" fill="none" stroke-width="2.5"/></g><path d="M12 82 L4 76 M14 72 L6 64 M110 78 L117 72" stroke-width="3.5"/></g></svg>
` : ''}
${v.is.koutso ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Κουτσομπολιό"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="14" y="8" width="92" height="80" rx="4" fill="#24385F"/><circle cx="64" cy="52" r="15" fill="#2A2322"/><ellipse cx="66" cy="55" rx="9" ry="10" fill="#EDBE97"/><circle cx="89" cy="48" r="14" fill="#2A2322"/><ellipse cx="87" cy="51" rx="8.5" ry="9.5" fill="#EDBE97"/><ellipse cx="77" cy="58" rx="5" ry="7" fill="#EDBE97" stroke-width="3"/><circle cx="70" cy="53" r="1.8" fill="#1E130C" stroke="none"/><circle cx="83" cy="49" r="1.8" fill="#1E130C" stroke="none"/><path d="M14 8 L57 8 Q50 30 56 52 Q46 68 52 88 L14 88 Z" fill="#F7F3EA"/><path d="M26 12 Q24 50 28 86 M39 12 Q37 50 41 86" fill="none" stroke="#C9BFA9" stroke-width="2.5"/><path d="M73 30 q4 -5 8 0 t8 0" fill="none" stroke="#F7F3EA" stroke-width="3"/><rect x="5" y="86" width="110" height="8" rx="2" fill="#F7F3EA"/><path d="M16 94 L16 108 M30 94 L30 108 M44 94 L44 108 M58 94 L58 108 M72 94 L72 108 M86 94 L86 108 M100 94 L100 108" stroke-width="3.5"/><rect x="5" y="107" width="110" height="7" rx="2" fill="#F7F3EA"/><circle cx="108" cy="14" r="6" fill="#B8336A" stroke-width="3"/><circle cx="114" cy="26" r="5" fill="#B8336A" stroke-width="3"/><circle cx="102" cy="24" r="4" fill="#B8336A" stroke-width="3"/></g></svg>
` : ''}
${v.is.tomato ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Ντομάτα"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M60 26 C30 22 14 44 18 70 C22 96 46 108 62 106 C84 104 104 90 104 64 C104 40 88 26 60 26 Z" fill="#E2442F"/><path d="M32 52 Q34 41 44 37" fill="none" stroke="#FFB3A1" stroke-width="5"/><path d="M60 31 L48 19 L58 24 L60 11 L64 24 L75 19 L66 31 Q60 35 60 31 Z" fill="#4E8A3A"/></g></svg>
` : ''}
${v.is.carnation ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Γαρύφαλλο"><g stroke-linecap="round" stroke-linejoin="round"><path d="M60 80 Q57 98 62 114" fill="none" stroke="#1E130C" stroke-width="10"/><path d="M60 80 Q57 98 62 114" fill="none" stroke="#3F7A34" stroke-width="5"/><g stroke="#1E130C" stroke-width="4"><path d="M61 100 Q76 91 86 95 Q75 105 61 105 Z" fill="#4E8A3A"/><path d="M60 12 L70 22 L84 22 L84 36 L94 46 L84 56 L84 70 L70 70 L60 80 L50 70 L36 70 L36 56 L26 46 L36 36 L36 22 L50 22 Z" fill="#D8243A"/><path d="M60 27 L65.5 33 L73 33 L73 40.5 L79 46 L73 51.5 L73 59 L65.5 59 L60 65 L54.5 59 L47 59 L47 51.5 L41 46 L47 40.5 L47 33 L54.5 33 Z" fill="#A8142A" stroke-width="2.5"/><path d="M51 79 L60 91 L69 79 Z" fill="#4E8A3A"/></g></g></svg>
` : ''}
${v.is.plate ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Πιάτο"><g stroke-linecap="round" stroke-linejoin="round"><ellipse cx="60" cy="62" rx="52" ry="38" fill="#FFFFFF" stroke="#1E130C" stroke-width="4"/><ellipse cx="60" cy="62" rx="45" ry="32" fill="none" stroke="#1B4F9C" stroke-width="2.5" stroke-dasharray="5 4"/><ellipse cx="60" cy="62" rx="36" ry="25" fill="none" stroke="#1B4F9C" stroke-width="4"/><path d="M38 32 L52 50 L44 62 L60 76 L55 96" fill="none" stroke="#1E130C" stroke-width="3"/></g></svg>
` : ''}
${v.is.laugh ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Γέλιο"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="60" cy="60" r="46" fill="#F2B632"/><path d="M33 50 Q42 39 51 50 M69 50 Q78 39 87 50" fill="none" stroke-width="5"/><path d="M31 62 Q60 104 89 62 Z" fill="#7A2A1E"/><path d="M46 86 Q60 76 74 86 Q60 94 46 86 Z" fill="#E77A6A" stroke-width="2.5"/><path d="M22 56 Q13 67 20 74 Q29 72 25 58 Z" fill="#5FB6F0" stroke-width="3"/><path d="M98 56 Q107 67 100 74 Q91 72 95 58 Z" fill="#5FB6F0" stroke-width="3"/></g></svg>
` : ''}
${v.is.chili ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Καυτό"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M36 36 C20 62 34 100 88 106 C99 106 99 97 90 95 C60 89 52 67 56 42 Z" fill="#E2302F"/><path d="M42 56 Q44 76 60 88" fill="none" stroke="#FF8A7A" stroke-width="4"/><path d="M30 30 Q44 22 58 37 L52 46 Q43 35 32 40 Z" fill="#4E8A3A"/><path d="M44 28 Q41 20 46 12" fill="none"/></g></svg>
` : ''}
${v.is.tv ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Τηλεόραση"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M40 14 L60 34 L82 10" fill="none"/><path d="M26 104 L20 116 M94 104 L100 116" stroke-width="6"/><rect x="10" y="32" width="100" height="74" rx="14" fill="#8A5A34"/><rect x="19" y="41" width="66" height="56" rx="12" fill="#2F6FD0"/><path d="M28 52 Q40 46 56 50" fill="none" stroke="#A9D2FF" stroke-width="4"/><circle cx="97" cy="56" r="6" fill="#E3A92B"/><circle cx="97" cy="76" r="6" fill="#E3A92B"/><path d="M91 92 L103 92" stroke-width="3"/></g></svg>
` : ''}
${v.is.broom ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Σκούπα"><g stroke-linecap="round" stroke-linejoin="round"><path d="M100 6 L58 64" stroke="#1E130C" stroke-width="11"/><path d="M100 6 L58 64" stroke="#B5814E" stroke-width="5"/><g stroke="#1E130C" stroke-width="4"><path d="M48 58 L70 72 L54 114 L10 98 Z" fill="#E1BE6E"/><path d="M48 58 L70 72 L65 81 L43 67 Z" fill="#C8553D"/><path d="M42 74 L26 102 M51 79 L37 107 M60 84 L48 110" stroke="#A9843E" stroke-width="2.5"/></g></g></svg>
` : ''}
${v.is.check ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Έτοιμο"><circle cx="60" cy="60" r="50" fill="#2E9A73" stroke="#1E130C" stroke-width="6"/><path d="M34 62 L52 80 L88 42" fill="none" stroke="#F7F3EA" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>
` : ''}
${v.is.crown ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Στέμμα"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round"><path d="M16 90 L8 34 L38 60 L60 18 L82 60 L112 34 L104 90 Z" fill="#F5C04A"/><path d="M26 70 L36 76 M84 76 L94 70" stroke="#FFF3C4" stroke-width="3"/><rect x="14" y="88" width="92" height="18" rx="4" fill="#E3A92B"/><circle cx="8" cy="32" r="6" fill="#C8553D"/><circle cx="60" cy="16" r="7" fill="#2F6FD0"/><circle cx="112" cy="32" r="6" fill="#C8553D"/><circle cx="40" cy="97" r="4.5" fill="#2F6FD0"/><circle cx="60" cy="97" r="4.5" fill="#C8553D"/><circle cx="80" cy="97" r="4.5" fill="#2F6FD0"/></g></svg>
` : ''}
${v.is.cup ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Ελληνικός καφές"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M50 28 C44 20 56 16 50 8 M68 28 C62 20 74 16 68 8" fill="none" stroke="#B9A68E"/><ellipse cx="60" cy="98" rx="50" ry="13" fill="#F7F3EA"/><path d="M89 52 Q108 50 104 66 Q100 76 85 72" fill="none" stroke-width="7"/><path d="M27 40 L93 40 Q91 82 60 88 Q29 82 27 40 Z" fill="#F7F3EA"/><path d="M31 56 Q60 63 89 56" fill="none" stroke="#1B4F9C" stroke-width="4"/><ellipse cx="60" cy="40" rx="33" ry="7.5" fill="#5A3420"/><ellipse cx="60" cy="40" rx="24" ry="4.5" fill="#B88A5A" stroke="none"/></g></svg>
` : ''}
${v.is.shh ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Σουτ"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="66" rx="36" ry="17" fill="#D8435A"/><path d="M26 66 Q60 72 94 66" fill="none" stroke-width="3"/><rect x="49" y="16" width="22" height="80" rx="11" fill="#E9B48C"/><path d="M54 29 Q60 25 66 29" fill="none" stroke-width="3"/></g></svg>
` : ''}
${v.is.splat ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Ντοματιά"><g stroke="#1E130C" stroke-width="4" stroke-linejoin="round"><path d="M60 22 Q70 40 86 28 Q82 48 104 52 Q86 62 98 82 Q76 76 70 98 Q60 80 44 96 Q44 76 18 80 Q34 64 14 48 Q36 46 32 26 Q48 38 60 22 Z" fill="#E2442F"/><circle cx="108" cy="30" r="5" fill="#E2442F"/><circle cx="12" cy="98" r="6" fill="#E2442F"/><circle cx="96" cy="104" r="4" fill="#E2442F"/></g><g fill="#F6D36B"><ellipse cx="52" cy="56" rx="3" ry="2"/><ellipse cx="66" cy="62" rx="3" ry="2"/><ellipse cx="58" cy="70" rx="3" ry="2"/><ellipse cx="72" cy="50" rx="3" ry="2"/></g></svg>
` : ''}
${v.is.shards ? `
<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="Σπασμένο πιάτο"><g stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round" fill="#FFFFFF"><path d="M18 70 L44 52 L50 80 Z"/><path d="M58 38 L86 32 L75 60 Z"/><path d="M64 76 L100 70 L88 98 Z"/><path d="M28 28 L46 20 L44 40 Z"/><path d="M86 50 L112 56 L96 66 Z"/></g><g stroke="#1B4F9C" stroke-width="3" fill="none" stroke-linecap="round"><path d="M22 70 L42 56 M61 41 L83 35 M68 78 L97 73"/></g></svg>
` : ''}
</div>`; };
__f.K = __K; return __f;
})();
C["Chair"] = (function(){
class __K {
  renderVals() {
    const st = this.props.state ?? 'seated';
    const hot = this.props.mode === 'hot';
    const on = hot
      ? ['radial-gradient(circle at 36% 34%, #FFFFFF 0 12%, #FF6FC0 42%, #C81E7E 100%)', '0 0 18px 6px rgba(255,79,176,.75), 0 0 60px 18px rgba(255,79,176,.35)']
      : ['radial-gradient(circle at 36% 34%, #FFFFFF 0 12%, #FFD24A 42%, #D99A12 100%)', '0 0 18px 6px rgba(255,210,74,.65), 0 0 60px 16px rgba(255,210,74,.3)'];
    const off = ['radial-gradient(circle at 36% 34%, #FFFFFF 0 10%, #C9CFCB 40%, #8E9692 100%)', 'none'];
    const dimOn = ['radial-gradient(circle at 36% 34%, #FFFFFF 0 10%, #E9D3A0 40%, #B89A5A 100%)', '0 0 10px 2px rgba(255,210,74,.25)'];
    const b = st === 'empty' ? off : st === 'out' ? off : st === 'typing' ? dimOn : on;
    const name = this.props.pname ?? 'Νίκος';
    const tag = {
      empty: [hot ? 'rgba(255,241,246,.14)' : 'rgba(247,243,234,.6)', hot ? '#E9C9DA' : '#5B4636', 'ελεύθερη'],
      seated: ['#F7F3EA', '#1E130C', name],
      typing: ['#F7F3EA', '#1E130C', name],
      done: [hot ? '#FF4FB0' : '#9ED3BE', '#1E130C', name],
      out: ['#B9B2A6', '#3B2416', name + '…']
    }[st] || ['#F7F3EA', '#1E130C', name];
    return {
      bulbBg: b[0],
      bulbGlow: b[1],
      bulbCls: st === 'out' ? 'kf-flicker' : (st === 'empty' ? '' : 'kf-bulb'),
      wood: hot ? '#5A2E1C' : '#9C6A40',
      seat: hot
        ? 'radial-gradient(ellipse at 50% 30%, #C02452, #6A0F2A)'
        : 'repeating-linear-gradient(45deg, rgba(150,110,50,.55) 0 3px, rgba(150,110,50,0) 3px 9px), repeating-linear-gradient(-45deg, rgba(150,110,50,.55) 0 3px, rgba(150,110,50,0) 3px 9px), #E1BE6E',
      dash: hot ? 'rgba(255,194,228,.55)' : 'rgba(30,19,12,.45)',
      empty: st === 'empty',
      hasAv: st !== 'empty',
      done: st === 'done',
      typing: st === 'typing',
      avDim: st === 'out',
      kind: this.props.kind ?? 'briki',
      color: this.props.color ?? '#2F6FD0',
      tagBg: tag[0],
      tagFg: tag[1],
      label: tag[2]
    };
  }
}
const __f = function Chair(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: 180px; height: 320px; position: relative; flex: none; font-family: 'Fira Sans Extra Condensed', sans-serif; color: #1E130C">
  <div style="position: absolute; left: 88px; top: 0; width: 4px; height: 24px; background: #1E130C"></div>
  <div style="position: absolute; left: 80px; top: 18px; width: 20px; height: 13px; background: #3B2416; border: 3px solid #1E130C; border-radius: 3px; box-sizing: border-box"></div>
  <div class="${E(v.bulbCls)}" style="position: absolute; left: 72px; top: 28px; width: 36px; height: 46px; box-sizing: border-box; border: 3px solid #1E130C; border-radius: 50% 50% 46% 46% / 58% 58% 42% 42%; background: ${E(v.bulbBg)}; box-shadow: ${E(v.bulbGlow)}"></div>
  <div style="position: absolute; left: 30px; top: 96px; width: 16px; height: 150px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 6px; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 134px; top: 96px; width: 16px; height: 150px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 6px; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 22px; top: 90px; width: 136px; height: 26px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 12px; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 44px; top: 146px; width: 92px; height: 13px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 4px; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 22px; top: 244px; width: 14px; height: 50px; box-sizing: border-box; border: 4px solid #1E130C; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 144px; top: 244px; width: 14px; height: 50px; box-sizing: border-box; border: 4px solid #1E130C; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 32px; top: 268px; width: 116px; height: 10px; box-sizing: border-box; border: 3px solid #1E130C; background: ${E(v.wood)}"></div>
  <div style="position: absolute; left: 12px; top: 206px; width: 156px; height: 34px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 8px; background: ${E(v.seat)}"></div>
  <div style="position: absolute; left: 12px; top: 236px; width: 156px; height: 12px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 0 0 6px 6px; background: ${E(v.wood)}"></div>
  ${v.empty ? `
    <div style="position: absolute; left: 45px; top: 106px; width: 90px; height: 90px; box-sizing: border-box; border: 5px dashed ${E(v.dash)}; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 56px; font-weight: 800; color: ${E(v.dash)}">+</div>
  ` : ''}
  ${v.hasAv ? `
    <div style="position: absolute; left: 35px; top: 96px">
      ${C["Avatar"]({"kind":v.kind,"color":v.color,"size":"110","dim":v.avDim})}
    </div>
  ` : ''}
  ${v.done ? `
    <div style="position: absolute; left: 118px; top: 82px">
      ${C["Icon"]({"kind":"check","size":"50"})}
    </div>
  ` : ''}
  ${v.typing ? `
    <div style="position: absolute; left: 112px; top: 80px; width: 60px; height: 34px; box-sizing: border-box; background: #FFFFFF; border: 4px solid #1E130C; border-radius: 17px; display: flex; align-items: center; justify-content: center; gap: 5px">
      <span style="width: 8px; height: 8px; border-radius: 50%; background: #1E130C"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #1E130C; opacity: .6"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #1E130C; opacity: .3"></span>
    </div>
  ` : ''}
  <div style="position: absolute; left: 0; top: 280px; width: 180px; height: 40px; box-sizing: border-box; border: 4px solid #1E130C; border-radius: 10px; background: ${E(v.tagBg)}; color: ${E(v.tagFg)}; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 800; line-height: 1; white-space: nowrap; overflow: hidden">${E(v.label)}</div>
</div>`; };
__f.K = __K; return __f;
})();
C["Timer"] = (function(){
class __K {
  renderVals() {
    const s = Number(this.props.size ?? 360);
    const sec = Number(this.props.sec ?? 45);
    const total = Number(this.props.total ?? 60);
    const hot = this.props.mode === 'hot';
    const inf = total >= 900; // «Χωρίς χρόνο»
    const urgent = !inf && sec <= 10;
    const N = 30;
    const lit = inf ? N : Math.round(N * Math.max(0, Math.min(1, sec / total)));
    const bs = Math.round(s * 0.085);
    const r = s / 2 - bs / 2 - 2;
    const litC = hot ? (urgent ? '#FF2E4D' : '#FF4FB0') : (urgent ? '#E0603D' : '#F2B23A');
    const deadC = hot ? '#3A1328' : 'rgba(91,70,54,.45)';
    const glow = hot ? '0 0 10px ' + litC : '0 0 8px rgba(255,200,80,.6)';
    const beads = [];
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + (i + 0.5) * (2 * Math.PI / (N + 1));
      const on = i < lit;
      beads.push({ cx: +(s / 2 + r * Math.cos(a)).toFixed(2), cy: +(s / 2 + r * Math.sin(a)).toFixed(2), c: on ? litC : deadC, f: on ? 'drop-shadow(' + glow.replace(/^0 0 /, '0 0 ') + ')' : 'none' });
    }
    const aP = -Math.PI / 2 + (N + 0.5) * (2 * Math.PI / (N + 1));
    const pap = Math.round(bs * 1.18);
    const discS = Math.round(s * 0.74);
    return {
      inf, s, sec, beads, bs, rr: +r.toFixed(2), cw: Math.max(1.5, s * 0.008), cord: hot ? 'rgba(255,79,176,.45)' : 'rgba(91,70,54,.55)',
      bb: Math.max(2, Math.round(s * 0.008)),
      pap,
      papCx: +(s / 2 + r * Math.cos(aP)).toFixed(2),
      papCy: +(s / 2 + r * Math.sin(aP)).toFixed(2),
      papR: (pap - Math.max(2, Math.round(s * 0.008))) / 2,
      br: (bs - Math.max(2, Math.round(s * 0.008))) / 2,
      tassel: hot ? '#F5C04A' : '#C8553D',
      discS,
      discX: Math.round((s - discS) / 2),
      bw: Math.max(3, Math.round(s * 0.018)),
      ring: hot ? '#FF4FB0' : '#1E130C',
      disc: hot ? 'radial-gradient(circle at 40% 30%, #3A0E26, #14060F)' : 'radial-gradient(circle at 40% 30%, #FFFFFF, #ECE6DC)',
      discShadow: hot ? '0 0 24px rgba(255,79,176,.45)' : '0 ' + Math.round(s * 0.025) + 'px 0 #1E130C',
      fs: Math.round(s * 0.34),
      ls: Math.max(12, Math.round(s * 0.06)),
      numC: hot ? '#FFF1F6' : (urgent ? '#A8412C' : '#1E130C'),
      numGlow: hot ? '0 0 12px ' + litC : 'none',
      lblC: hot ? '#E9C9DA' : '#5B4636',
      numCls: urgent ? 'kf-pulse' : ''
    };
  }
}
const __f = function Timer(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: ${E(v.s)}px; height: ${E(v.s)}px; position: relative; flex: none; font-family: 'Fira Sans Extra Condensed', sans-serif; color: #1E130C">
  <div style="position: absolute; left: ${E(v.discX)}px; top: ${E(v.discX)}px; width: ${E(v.discS)}px; height: ${E(v.discS)}px; box-sizing: border-box; border-radius: 50%; border: ${E(v.bw)}px solid ${E(v.ring)}; background: ${E(v.disc)}; box-shadow: ${E(v.discShadow)}; display: flex; flex-direction: column; align-items: center; justify-content: center">
    <span class="${E(v.numCls)}" style="display: block; font-weight: 900; font-size: ${E(v.sec >= 100 ? Math.round(v.fs * 0.7) : v.fs)}px; line-height: .9; color: ${E(v.numC)}; text-shadow: ${E(v.numGlow)}">${E(v.inf ? '∞' : v.sec >= 100 ? Math.floor(v.sec / 60) + ':' + String(v.sec % 60).padStart(2, '0') : v.sec)}</span>
    <span style="display: block; line-height: 1.1; font-weight: 800; font-size: ${E(v.ls)}px; letter-spacing: 2px; color: ${E(v.lblC)}">${v.inf ? 'ΧΡΟΝΟΣ' : v.sec >= 100 ? 'ΛΕΠΤΑ' : 'ΔΕΥΤ.'}</span>
  </div>
  <svg viewBox="0 0 ${E(v.s)} ${E(v.s)}" width="${E(v.s)}" height="${E(v.s)}" style="position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none"><circle cx="${E(v.s / 2)}" cy="${E(v.s / 2)}" r="${E(v.rr)}" fill="none" stroke="${E(v.cord)}" stroke-width="${E(v.cw)}"/>${(v.beads || []).map((b) => `<circle class="kf-bead" cx="${E(b.cx)}" cy="${E(b.cy)}" r="${E(v.br)}" fill="${E(b.c)}" stroke="#1E130C" stroke-width="${E(v.bb)}" style="filter: ${E(b.f)}"/>`).join('')}<circle cx="${E(v.papCx)}" cy="${E(v.papCy)}" r="${E(v.papR)}" fill="${E(v.tassel)}" stroke="#1E130C" stroke-width="${E(v.bb)}"/></svg>
</div>`; };
__f.K = __K; return __f;
})();
C["Panteli"] = (function(){
class __K {
  renderVals() {
    const hot = this.props.mode === 'hot';
    const w = Number(this.props.size ?? 400);
    return { w, h: Math.round(w * 1.6), hot: hot ? 1 : 0, apron: hot ? '#7A0F2C' : 'url(#pk-check)' };
  }
}
const __f = function Panteli(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: ${E(v.w)}px; height: ${E(v.h)}px; flex: none; font-family: 'Commissioner', sans-serif; color: #1E130C">
<svg viewBox="0 0 400 640" width="100%" height="100%" role="img" aria-label="Ο Κυρ-Παντελής, ο καφετζής">
<defs>
<pattern id="pk-check" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#F7F3EA"/><rect width="14" height="28" fill="#1B4F9C" opacity=".55"/><rect width="28" height="14" fill="#1B4F9C" opacity=".55"/></pattern>
</defs>
<g>
<animateTransform attributeName="transform" type="translate" values="0 0; 0 -5; 0 0" dur="2.6s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
<g fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity=".9">
<animateTransform attributeName="transform" type="translate" values="0 6; 0 -16" dur="2.4s" repeatCount="indefinite"/>
<animate attributeName="opacity" values="0;.95;0" dur="2.4s" repeatCount="indefinite"/>
<path d="M36 86 C24 70 48 62 36 44"/><path d="M58 82 C46 66 70 58 58 38"/><path d="M80 86 C68 70 92 62 80 46"/>
</g>
<g stroke="#1E130C" stroke-linecap="round" stroke-linejoin="round">
<path d="M104 346 L52 276" stroke-width="60"/><path d="M104 346 L52 276" stroke="#F7F3EA" stroke-width="47"/>
<path d="M52 276 L82 204" stroke-width="50"/><path d="M52 276 L82 204" stroke="#EDB78F" stroke-width="37"/>
<path d="M90 146 L84 206" stroke-width="16"/><path d="M90 146 L84 206" stroke="#3B2416" stroke-width="9"/>
<path d="M20 96 L84 96 L78 108 Q98 132 92 156 Q88 168 74 168 L30 168 Q16 168 12 156 Q6 132 26 108 Z" fill="#C8743A" stroke-width="6"/>
<path d="M20 96 L6 88 L27 106" fill="#C8743A" stroke-width="6"/>
<path d="M30 118 Q22 136 28 156" fill="none" stroke="#F2B27A" stroke-width="7"/>
<circle cx="82" cy="198" r="27" fill="#EDB78F" stroke-width="6"/>
<path d="M66 188 Q80 182 96 190 M64 202 Q80 196 98 204" fill="none" stroke-width="4"/>
<path d="M118 318 Q200 292 282 318 Q326 334 334 392 L346 640 L54 640 L66 392 Q74 334 118 318 Z" fill="#F7F3EA" stroke-width="6"/>
<path d="M174 300 L174 262 L226 262 L226 300" fill="#EDB78F" stroke-width="6"/>
<path d="M164 298 L182 332 L200 312 Z" fill="#FFFFFF" stroke-width="5"/><path d="M236 298 L218 332 L200 312 Z" fill="#FFFFFF" stroke-width="5"/>
<circle cx="200" cy="340" r="4" fill="#1E130C"/>
<path d="M142 352 L258 352 L262 440 Q300 446 304 470 L314 640 L86 640 L96 470 Q100 446 138 440 Z" fill="${E(v.apron)}" stroke-width="6"/>
<path d="M146 354 L178 300 M254 354 L222 300" stroke-width="9"/>
<path d="M96 470 Q200 488 304 470" fill="none" stroke-width="7"/>
<rect x="166" y="506" width="68" height="52" rx="8" fill="#F7F3EA" stroke-width="5"/>
<path d="M214 506 L222 478 L230 480 L224 508" fill="#E3A92B" stroke-width="4"/>
<path d="M296 346 L334 440" stroke-width="60"/><path d="M296 346 L334 440" stroke="#F7F3EA" stroke-width="47"/>
<path d="M334 444 L314 500" stroke-width="50"/><path d="M334 444 L314 500" stroke="#EDB78F" stroke-width="37"/>
<path d="M262 300 Q298 294 322 322 L312 404 Q302 412 292 402 L298 338 Q282 324 258 326 Z" fill="#FFFFFF" stroke-width="5"/>
<path d="M300 352 L296 392 M310 346 L306 388" stroke="#1B4F9C" stroke-width="5"/>
<g>
<animateTransform attributeName="transform" type="rotate" values="-9 314 508; 9 314 508; -9 314 508" dur="1.6s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>
<ellipse cx="316" cy="556" rx="24" ry="40" fill="none" stroke-width="3"/>
<g fill="#E8A33A" stroke-width="4"><circle cx="340" cy="556" r="8"/><circle cx="336.8" cy="576" r="8"/><circle cx="328" cy="590.6" r="8"/><circle cx="304" cy="590.6" r="8"/><circle cx="295.2" cy="576" r="8"/><circle cx="292" cy="556" r="8"/><circle cx="295.2" cy="536" r="8"/><circle cx="304" cy="521.4" r="8"/><circle cx="328" cy="521.4" r="8"/><circle cx="336.8" cy="536" r="8"/></g>
<circle cx="316" cy="604" r="9" fill="#C8553D" stroke-width="4"/>
<path d="M306 612 L326 612 L333 636 L299 636 Z" fill="#C8553D" stroke-width="4"/>
</g>
<circle cx="312" cy="506" r="27" fill="#EDB78F" stroke-width="6"/>
<path d="M298 498 Q312 492 328 500" fill="none" stroke-width="4"/>
<ellipse cx="104" cy="190" rx="18" ry="26" fill="#EDB78F" stroke-width="6"/><ellipse cx="296" cy="190" rx="18" ry="26" fill="#EDB78F" stroke-width="6"/>
<ellipse cx="200" cy="178" rx="96" ry="104" fill="#EDB78F" stroke-width="6"/>
<ellipse cx="168" cy="104" rx="28" ry="12" fill="#FFFFFF" opacity=".38" stroke="none" transform="rotate(-20 168 104)"/>
<path d="M108 150 Q94 178 112 214 Q118 190 128 176 Q118 166 122 148 Z" fill="#A39B95" stroke-width="5"/>
<path d="M292 150 Q306 178 288 214 Q282 190 272 176 Q282 166 278 148 Z" fill="#A39B95" stroke-width="5"/>
<path d="M138 142 Q164 120 192 138 Q166 134 140 150 Z" fill="#3A2C26" stroke-width="5"/>
<path d="M262 142 Q236 120 208 138 Q234 134 260 150 Z" fill="#3A2C26" stroke-width="5"/>
<ellipse cx="166" cy="166" rx="10" ry="12" fill="#1E130C" stroke="none"/><ellipse cx="234" cy="166" rx="10" ry="12" fill="#1E130C" stroke="none"/>
<circle cx="169.5" cy="161" r="3.5" fill="#FFFFFF" stroke="none"/><circle cx="237.5" cy="161" r="3.5" fill="#FFFFFF" stroke="none"/>
<circle cx="138" cy="208" r="18" fill="#E8957A" opacity=".55" stroke="none"/><circle cx="262" cy="208" r="18" fill="#E8957A" opacity=".55" stroke="none"/>
<path d="M174 234 Q200 266 226 234 Q200 244 174 234 Z" fill="#7A2A1E" stroke-width="5"/>
<path d="M188 248 Q200 256 212 248 Q200 244 188 248 Z" fill="#E77A6A" stroke="none"/>
<path d="M200 170 Q178 176 180 200 Q184 216 200 214 Q216 216 220 200 Q222 176 200 170 Z" fill="#E29A78" stroke-width="5"/>
<g>
<animateTransform attributeName="transform" type="translate" values="0 0; 0 -2; 0 0; 0 -1; 0 0" dur="3.2s" repeatCount="indefinite"/>
<path d="M200 214 C182 204 150 206 128 220 C112 230 96 222 100 204 C102 194 112 190 116 198 C114 206 120 212 130 206 C152 194 184 198 200 222 Z" fill="#3A2C26" stroke-width="5"/>
<path d="M200 214 C218 204 250 206 272 220 C288 230 304 222 300 204 C298 194 288 190 284 198 C286 206 280 212 270 206 C248 194 216 198 200 222 Z" fill="#3A2C26" stroke-width="5"/>
<path d="M140 212 Q160 204 184 210 M260 212 Q240 204 216 210" fill="none" stroke="#7A6E66" stroke-width="4"/>
</g>
<path d="M166 270 Q200 286 234 270" fill="none" stroke-width="5"/>
<g opacity="${E(v.hot)}">
<path d="M168 306 Q200 344 232 306" fill="none" stroke="#F5C04A" stroke-width="6" stroke-dasharray="3 6"/>
<circle cx="200" cy="336" r="10" fill="#F5C04A" stroke-width="4"/>
<rect x="136" y="148" width="58" height="34" rx="13" fill="#14060F" stroke-width="5"/><rect x="206" y="148" width="58" height="34" rx="13" fill="#14060F" stroke-width="5"/>
<path d="M194 160 L206 160" stroke-width="5"/>
<path d="M146 158 L160 152 M216 158 L230 152" stroke="#FF4FB0" stroke-width="4"/>
<path d="M306 104 L314 114 L328 114 L328 128 L338 136 L328 144 L328 158 L314 158 L306 168 L298 158 L284 158 L284 144 L274 136 L284 128 L284 114 L298 114 Z" fill="#D8243A" stroke-width="4"/>
<path d="M306 118 L311 124 L318 124 L318 131 L324 136 L318 141 L318 148 L311 148 L306 154 L301 148 L294 148 L294 141 L288 136 L294 131 L294 124 L301 124 Z" fill="#A8142A" stroke-width="2.5"/>
</g>
</g>
</g>
</svg>
</div>`; };
__f.K = __K; return __f;
})();
C["Backdrop"] = (function(){
class __K {
  renderVals() {
    const hot = this.props.mode === 'hot';
    const burst = !(this.props.burst === false || this.props.burst === 'false');
    const base = Number(this.props.delay ?? 0);
    const pts = [[80, 159], [278, 197], [475, 212], [670, 205], [864, 175], [1056, 175], [1250, 205], [1445, 212], [1642, 197], [1840, 159]];
    const normalC = [['#FFD24A', '#D99A12'], ['#FF6A45', '#C8341C'], ['#4FA8FF', '#1E62C8'], ['#62D684', '#2A9A50']];
    const hotC = [['#FF6FC0', '#C81E7E'], ['#FF4A62', '#B8102C'], ['#FFD06A', '#C8901E']];
    const pal = hot ? hotC : normalC;
    const hex2rgba = (h, a) => {
      const n = parseInt(h.slice(1), 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    };
    const bulbs = pts.map((p, i) => {
      const c = pal[i % pal.length];
      return { x: p[0] - 15, y: p[1] - 22, c: c[0], c2: c[1], g: hex2rgba(c[0], hot ? 0.75 : 0.6), g2: hex2rgba(c[0], hot ? 0.35 : 0.22), d: (base + i * 0.09).toFixed(2) };
    });
    return { normal: !hot, hot, burst, bulbs };
  }
}
const __f = function Backdrop(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: 1920px; height: 1080px; position: relative; overflow: hidden; font-family: 'Commissioner', sans-serif; color: #1E130C">
${v.normal ? `
  <div style="position: absolute; inset: 0; background: radial-gradient(ellipse 1100px 720px at 50% 42%, #BDE5D2, #98CFB7 60%, #6FAD95)"></div>
  ${v.burst ? `
    <div class="kf-burst" style="position: absolute; left: -340px; top: -820px; width: 2600px; height: 2600px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,240,190,.34) 0deg 7deg, rgba(255,240,190,0) 7deg 15deg); -webkit-mask-image: radial-gradient(circle, #000 12%, transparent 52%); mask-image: radial-gradient(circle, #000 12%, transparent 52%)"></div>
  ` : ''}
  <svg viewBox="0 0 1920 1080" width="1920" height="1080" style="position: absolute; inset: 0" aria-hidden="true">
    <g fill="#EEF1E7" stroke="#5E9C84" stroke-width="3">
      <path d="M70 300 Q120 268 180 286 Q240 276 252 322 Q262 370 210 384 Q170 402 128 380 Q72 376 64 340 Q58 316 70 300 Z"/>
      <path d="M1672 338 Q1720 312 1788 326 Q1852 334 1856 380 Q1858 424 1800 432 Q1740 448 1700 424 Q1656 404 1660 370 Q1662 350 1672 338 Z"/>
      <path d="M232 712 Q290 690 350 704 Q412 714 408 752 Q402 790 340 792 Q280 800 248 776 Q214 748 232 712 Z"/>
      <path d="M1508 770 Q1550 754 1600 764 Q1648 774 1640 806 Q1630 834 1580 832 Q1524 836 1508 812 Q1494 790 1508 770 Z"/>
    </g>
    <g stroke="#D9A08A" stroke-width="3" fill="none"><path d="M96 316 L230 316 M84 344 L240 344 M100 370 L214 370 M150 316 L150 344 M200 344 L200 370 M120 344 L120 370 M1690 362 L1840 362 M1700 392 L1830 392 M1760 362 L1760 392"/></g>
    <path d="M520 300 L540 330 L532 360 L556 392 M1380 260 L1366 292 L1384 318" fill="none" stroke="#5E9C84" stroke-width="3" stroke-linecap="round"/>
    <defs><pattern id="kf-meander" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#F7F3EA"/><path d="M0 40 H40 V8 H8 V32 H32 V16 H18" fill="none" stroke="#1B4F9C" stroke-width="5"/><path d="M40 40 H48" stroke="#1B4F9C" stroke-width="5"/></pattern></defs>
    <rect x="0" y="0" width="1920" height="56" fill="url(#kf-meander)"/>
    <path d="M0 58 H1920" stroke="#C8553D" stroke-width="6"/><path d="M0 63 H1920" stroke="#1E130C" stroke-width="4"/>
    <path d="M-20 110 Q480 260 960 130 Q1440 260 1940 110" fill="none" stroke="#1E130C" stroke-width="4"/>
  </svg>
  <div style="position: absolute; left: 0; right: 0; bottom: 0; height: 210px; background: repeating-linear-gradient(90deg, #1B4F9C 0 116px, #12387A 116px 122px); border-top: 14px solid #E3A92B; box-shadow: 0 -5px 0 #1E130C"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 196px; height: 5px; background: #1E130C"></div>
  ${(v.bulbs || []).map((b, __i1) => `
    <div class="kf-bulb" style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: 30px; height: 50px; animation-delay: ${E(b.d)}s">
      <div style="position: absolute; left: 8px; top: 0; width: 14px; height: 12px; background: #3B2416; border: 3px solid #1E130C; border-radius: 3px; box-sizing: border-box"></div>
      <div style="position: absolute; left: 0; top: 10px; width: 30px; height: 40px; box-sizing: border-box; border: 3px solid #1E130C; border-radius: 50% 50% 46% 46% / 58% 58% 42% 42%; background: radial-gradient(circle at 36% 34%, #FFFFFF 0 12%, ${E(b.c)} 42%, ${E(b.c2)} 100%); box-shadow: 0 0 18px 6px ${E(b.g)}, 0 0 54px 14px ${E(b.g2)}"></div>
    </div>
  `).join('')}
  <div style="position: absolute; inset: 0; box-shadow: inset 0 0 240px rgba(18,40,32,.5); pointer-events: none"></div>
` : ''}
${v.hot ? `
  <div style="position: absolute; inset: 0; background: radial-gradient(ellipse 1100px 720px at 50% 44%, #45102C, #1C0714 58%, #0B0308)"></div>
  ${v.burst ? `
    <div class="kf-burst" style="position: absolute; left: -340px; top: -820px; width: 2600px; height: 2600px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,79,176,.22) 0deg 6deg, rgba(255,79,176,0) 6deg 15deg); -webkit-mask-image: radial-gradient(circle, #000 10%, transparent 50%); mask-image: radial-gradient(circle, #000 10%, transparent 50%)"></div>
  ` : ''}
  <div class="kf-smoke" style="position: absolute; left: 100px; top: 380px; width: 1000px; height: 360px; background: radial-gradient(closest-side, rgba(225,205,255,.16), rgba(225,205,255,0))"></div>
  <div class="kf-smoke" style="position: absolute; left: 900px; top: 220px; width: 1100px; height: 380px; background: radial-gradient(closest-side, rgba(255,190,225,.12), rgba(255,190,225,0)); animation-delay: -5s"></div>
  <div class="kf-smoke" style="position: absolute; left: 500px; top: 700px; width: 1000px; height: 300px; background: radial-gradient(closest-side, rgba(225,205,255,.14), rgba(225,205,255,0)); animation-delay: -9s"></div>
  <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 230px; background: linear-gradient(90deg, rgba(0,0,0,0) 70%, rgba(0,0,0,.55)), repeating-linear-gradient(90deg, #3E0818 0 16px, #861536 30px, #3E0818 46px)"></div>
  <div style="position: absolute; right: 0; top: 0; bottom: 0; width: 230px; background: linear-gradient(270deg, rgba(0,0,0,0) 70%, rgba(0,0,0,.55)), repeating-linear-gradient(90deg, #3E0818 0 16px, #861536 30px, #3E0818 46px)"></div>
  <div style="position: absolute; left: 0; right: 0; top: 0; height: 70px; background: linear-gradient(#2A0410, #6A0F2A); border-bottom: 6px dotted #F5C04A"></div>
  <div style="position: absolute; left: 0; right: 0; top: 76px; height: 44px; background: radial-gradient(circle at 50% 0, #6A0F2A 0 58%, rgba(0,0,0,0) 60%) 0 0 / 96px 88px repeat-x"></div>
  <svg viewBox="0 0 1920 1080" width="1920" height="1080" style="position: absolute; inset: 0" aria-hidden="true">
    <path d="M-20 110 Q480 260 960 130 Q1440 260 1940 110" fill="none" stroke="#FF4FB0" stroke-width="5" style="filter: drop-shadow(0 0 6px #FF4FB0) drop-shadow(0 0 16px #FF2E7E)"/>
  </svg>
  <div style="position: absolute; left: 0; right: 0; bottom: 0; height: 180px; background: linear-gradient(#22091A, #080206); border-top: 3px solid rgba(255,79,176,.5); box-shadow: 0 -10px 40px rgba(255,79,176,.18)"></div>
  <svg viewBox="0 0 1920 180" width="1920" height="180" style="position: absolute; left: 0; bottom: 0" aria-hidden="true">
    <g fill="#F7F3EA" stroke="#1E130C" stroke-width="3" stroke-linejoin="round">
      <path d="M300 120 L340 96 L352 132 Z"/><path d="M380 150 L426 140 L410 168 Z"/><path d="M1460 110 L1510 104 L1490 140 Z"/><path d="M1540 150 L1580 132 L1590 164 Z"/><path d="M820 160 L860 150 L846 176 Z"/><path d="M1180 140 L1214 128 L1220 158 Z"/>
    </g>
    <g stroke="#1B4F9C" stroke-width="3" fill="none"><path d="M304 118 L338 99 M1464 110 L1506 105 M1544 148 L1578 135"/></g>
    <g fill="#D8243A" stroke="#1E130C" stroke-width="2.5"><path d="M520 130 q10 -14 22 -2 q-6 14 -22 2 Z"/><path d="M640 160 q12 -10 20 4 q-12 10 -20 -4 Z"/><path d="M1020 120 q10 -14 22 -2 q-6 14 -22 2 Z"/><path d="M1320 160 q12 -10 20 4 q-12 10 -20 -4 Z"/><path d="M1700 130 q10 -14 22 -2 q-6 14 -22 2 Z"/><path d="M200 160 q12 -10 20 4 q-12 10 -20 -4 Z"/></g>
  </svg>
  ${(v.bulbs || []).map((b, __i1) => `
    <div class="kf-bulb kf-neon" style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: 30px; height: 50px; animation-delay: ${E(b.d)}s">
      <div style="position: absolute; left: 8px; top: 0; width: 14px; height: 12px; background: #2A0410; border: 3px solid #1E130C; border-radius: 3px; box-sizing: border-box"></div>
      <div style="position: absolute; left: 0; top: 10px; width: 30px; height: 40px; box-sizing: border-box; border: 3px solid #1E130C; border-radius: 50% 50% 46% 46% / 58% 58% 42% 42%; background: radial-gradient(circle at 36% 34%, #FFFFFF 0 12%, ${E(b.c)} 42%, ${E(b.c2)} 100%); box-shadow: 0 0 18px 6px ${E(b.g)}, 0 0 60px 18px ${E(b.g2)}"></div>
    </div>
  `).join('')}
  <div style="position: absolute; inset: 0; box-shadow: inset 0 0 300px rgba(0,0,0,.75); pointer-events: none"></div>
` : ''}
</div>`; };
__f.K = __K; return __f;
})();
C["PhoneTop"] = (function(){
class __K {
  renderVals() {
    const hot = this.props.mode === 'hot';
    return {
      pname: this.props.pname ?? 'Νίκος',
      kind: this.props.kind ?? 'briki',
      color: this.props.color ?? '#2F6FD0',
      score: this.props.score ?? '1.600',
      fg: hot ? '#FFF1F6' : '#F7F3EA',
      fg2: hot ? '#E9C9DA' : '#C9D6EA',
      bg: hot ? 'rgba(20,6,15,.6)' : 'rgba(9,22,46,.55)',
      line: hot ? 'rgba(255,79,176,.35)' : 'rgba(247,243,234,.14)',
      chip: hot ? 'rgba(255,79,176,.14)' : 'rgba(227,169,43,.16)',
      chipLine: hot ? 'rgba(255,79,176,.6)' : 'rgba(227,169,43,.6)',
      scoreC: hot ? '#FF9BD2' : '#F5C04A'
    };
  }
}
const __f = function PhoneTop(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: 390px; height: 72px; box-sizing: border-box; padding: 0 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-family: 'Commissioner', sans-serif; color: ${E(v.fg)}; background: ${E(v.bg)}; border-bottom: 2px solid ${E(v.line)}">
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0">
    ${C["Avatar"]({"kind":v.kind,"color":v.color,"size":"44"})}
    <span style="font-weight: 800; font-size: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${E(v.pname)}</span>
  </div>
  <div style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 14px; border-radius: 20px; background: ${E(v.chip)}; border: 2px solid ${E(v.chipLine)}">
    <span style="font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 900; font-size: 22px; color: ${E(v.scoreC)}">${E(v.score)}</span>
    <span style="font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 800; font-size: 15px; letter-spacing: 1px; color: ${E(v.fg2)}">ΠΟΝΤΟΙ</span>
  </div>
</div>`; };
__f.K = __K; return __f;
})();
C["Lights"] = (function(){
class __K {
  renderVals() {
    const hot = this.props.mode === 'hot';
    const dim = this.props.dim === true || this.props.dim === 'true';
    const cols = hot ? ['#FF4FB0', '#F5C04A', '#FF2E4D', '#CDB8DC'] : ['#F5C04A', '#E0603D', '#9ED3BE', '#F7F3EA', '#49B9E6'];
    const xs = [20, 56, 97, 138, 176, 214, 252, 293, 334, 370];
    const bulbs = xs.map((x, i) => {
      const u = (x % 195) / 195;
      const y = 3 + 72 * u * (1 - u);
      const c = cols[i % cols.length];
      return { x: x - 5, y: Math.round(y + 3), cx: x - 3, cy: Math.round(y), c, g: c + '66', d: (-(i * 0.73) % 3.2).toFixed(2) };
    });
    return { bulbs, op: dim ? '.35' : '1', wire: hot ? 'rgba(255,79,176,.45)' : 'rgba(247,243,234,.38)' };
  }
}
const __f = function Lights(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div aria-hidden="true" style="width: 390px; height: 40px; position: relative; overflow: hidden; pointer-events: none">
  <svg width="390" height="40" viewBox="0 0 390 40" style="position: absolute; left: 0; top: 0">
    <path d="M-2 3 Q97.5 39 195 3 Q292.5 39 392 3" fill="none" stroke="${E(v.wire)}" stroke-width="1.6"></path>
  </svg>
  ${(v.bulbs || []).map((b, __i1) => `
    <span style="position: absolute; left: ${E(b.cx)}px; top: ${E(b.cy)}px; width: 6px; height: 4px; border-radius: 1px; background: #3B2416"></span>
    <span class="kf-bulb" style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: 10px; height: 13px; border-radius: 50% 50% 50% 50% / 42% 42% 58% 58%; background: ${E(b.c)}; box-shadow: 0 0 8px ${E(b.c)}, 0 0 18px ${E(b.g)}; opacity: ${E(v.op)}; animation-delay: ${E(b.d)}s"></span>
  `).join('')}
</div>`; };
__f.K = __K; return __f;
})();
C["RoundIntro"] = (function(){
class __K {
  renderVals() {
    const round = this.props.round ?? 'xafies';
    const D = {
      xafies: { num: 1, title: 'Ο Χαφιές', fs: 140, a: '#E3A92B', b: '#FFE7A3', on: '#1E130C', lbl: '#9A6B12', rule: 'Ένας από εσάς πήρε άλλη ερώτηση και δεν το ξέρει. Βρείτε τον!', ex1: 'Ιδανική ηλικία για γάμο;', ex2: '30 · 28 · 32 · …62;', bubble: 'Κάποιος εδώ μέσα μας καρφώνει…' },
      paroimies: { num: 2, title: 'Παροιμίες', fs: 136, a: '#5A7330', b: '#C9E39A', on: '#F7F3EA', lbl: '#5A7330', rule: 'Γράψτε το τέλος της παροιμίας. Ψηφίζει η παρέα, ανώνυμα.', ex1: 'Όποιος βιάζεται…', ex2: '…παραγγέλνει φραπέ και φεύγει πριν αφρίσει.', bubble: 'Τα λέγανε οι παλιοί. Όχι έτσι όμως!' },
      diki: { num: 3, title: 'Η Δίκη', fs: 150, a: '#A8412C', b: '#F4B3A3', on: '#F7F3EA', lbl: '#A8412C', rule: 'Ψηφίστε ποιος φταίει. Οι μάρτυρες γράφουν, εκείνος δικαιολογείται.', ex1: '«Τον είδα να τρώει την τελευταία πίτσα!»', ex2: 'Μαρτυρία ή δικαιολογία;', bubble: 'Σιωπή στο δικαστήριο!' },
      koutso: { num: 4, title: 'Κουτσομπολιό', fs: 104, a: '#B8336A', b: '#F6B4D1', on: '#F7F3EA', lbl: '#B8336A', rule: 'Ανώνυμες απαντήσεις. Μαντέψτε ποιος τις έγραψε.', ex1: 'Το χειρότερο ραντεβού σου σε 5 λέξεις', ex2: '«Ήρθε με τη μάνα του.»', bubble: 'Οι γιαγιάδες στο μπαλκόνι ακούνε τα πάντα.' },
      quiz: { num: 5, title: 'Τριβιαδόρικο', fs: 104, a: '#2F6FD0', b: '#A9C8F0', on: '#F7F3EA', lbl: '#2F6FD0', rule: 'Βρες τη σωστή, όσο πιο γρήγορα μπορείς. Μία φορά στον γύρο, κάρφωσε κάποιον να παγώσει!', ex1: 'Πού γεννήθηκε ο Ιπποκράτης;', ex2: 'Κως · Ρόδος · Σάμος · Κρήτη', bubble: 'Τα ’χω διαβάσει όλα στην εφημερίδα!' },
      posa: { num: 6, title: 'Πόσα;', fs: 150, a: '#E0603D', b: '#F6C2B0', on: '#F7F3EA', lbl: '#C24E2E', rule: 'Γράψε έναν αριθμό. Όποιος πέσει πιο κοντά, κερδίζει.', ex1: 'Πόσες στροφές έχει ο Εθνικός Ύμνος;', ex2: '24 · 100 · 158 · 300', bubble: 'Με το μάτι, όπως τα παλιά!' },
      crowd: { num: 7, title: 'Τι Λέει η Παρέα', fs: 90, a: '#2E9C78', b: '#BDE8D6', on: '#F7F3EA', lbl: '#2E7A5A', rule: 'Γράψε ό,τι πιστεύεις ότι θα γράψουν οι περισσότεροι. Όποιος μείνει μόνος, μαύρο πρόβατο!', ex1: 'Ένα φρούτο του καλοκαιριού', ex2: 'καρπούζι · καρπούζι · …σύκο;', bubble: 'Εδώ μέσα σκεφτόμαστε όλοι ίδια. Ελπίζω.' },
      liar: { num: 8, title: 'Ο Καλύτερος Ψεύτης', fs: 80, a: '#8C6FE0', b: '#D6C9F6', on: '#F7F3EA', lbl: '#6A4FC0', rule: 'Γράψε ένα πειστικό ψέμα για το κενό. Μετά βρες την αλήθεια ανάμεσα στα ψέματα.', ex1: 'Στην Κέρκυρα παίζουν ακόμα ___', ex2: 'κρίκετ · πόλο με γαϊδούρια · …;', bubble: 'Εγώ ψέματα δεν λέω. Σχεδόν ποτέ.' },
      pic: { num: 9, title: 'Θολή Εικόνα', fs: 112, a: '#1E8EC0', b: '#B3DDF2', on: '#F7F3EA', lbl: '#1E6E98', rule: 'Η εικόνα ξεσκεπάζεται λίγο λίγο. Απάντα νωρίς για πολλούς πόντους. Αν πέσεις έξω, κλειδώνεις.', ex1: 'Τι είναι αυτό;', ex2: 'ανεμόμυλος · φάρος · …;', bubble: 'Τα γυαλιά μου! Πού είναι τα γυαλιά μου;' },
      draw: { num: 10, title: 'Ζωγράφισε', fs: 124, a: '#D9577F', b: '#F6C3D3', on: '#F7F3EA', lbl: '#B8336A', rule: 'Ένας ζωγραφίζει στο κινητό, οι άλλοι μαντεύουν. Όσο πιο γρήγορα, τόσο καλύτερα.', ex1: 'Ζωγράφισε: «Τάβλι»', ex2: 'χαρταετός; σπίτι; …ΤΑΒΛΙ!', bubble: 'Εγώ ζωγραφίζω μόνο λογαριασμούς.' }
    };
    const ring = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ring.push({ x: Math.round(310 + 300 * Math.cos(a)), y: Math.round(310 + 300 * Math.sin(a)), dl: (-(i % 3) * 0.3).toFixed(1) });
    }
    return { round, d: D[round] || D.xafies, ring };
  }
}
const __f = function RoundIntro(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: 1920px; height: 1080px; position: relative; overflow: hidden; font-family: 'Commissioner', system-ui, sans-serif; color: #1E130C">
  <div style="position: absolute; inset: 0">${C["Backdrop"]({"mode":(__k.props.mode || "normal")})}</div>

  <div class="kf-pop" style="position: absolute; left: 110px; top: 230px; width: 620px; height: 620px">
    <div class="kf-burst" style="position: absolute; inset: 0; border-radius: 50%; border: 10px solid #1E130C; box-sizing: border-box; background: repeating-conic-gradient(from 0deg, ${E(v.d.a)} 0deg 10deg, ${E(v.d.b)} 10deg 20deg); box-shadow: 0 16px 0 #1E130C"></div>
    <div style="position: absolute; left: 110px; top: 110px; width: 400px; height: 400px; border-radius: 50%; border: 10px solid #1E130C; box-sizing: border-box; background: #F7F3EA; display: flex; align-items: center; justify-content: center">
      <div class="kf-wiggle">${C["Icon"]({"kind":v.round,"size":"300"})}</div>
    </div>
    ${(v.ring || []).map((b, __i1) => `
      <span class="kf-chase" style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: 28px; height: 28px; margin: -14px 0 0 -14px; border-radius: 50%; box-sizing: border-box; border: 3px solid #1E130C; background: radial-gradient(circle at 35% 35%, #FFFFFF 0 18%, #FFE27A 45%, #E8A51C 100%); box-shadow: 0 0 14px 4px rgba(255,214,90,.75); animation: kfTwinkle .9s ease-in-out infinite; animation-delay: ${E(b.dl)}s"></span>
    `).join('')}
  </div>

  <div style="position: absolute; left: 800px; top: 200px; width: 700px; display: flex; flex-direction: column; gap: 22px">
    <span class="kf-lbl kf-drop" style="align-self: flex-start; font-size: 34px; height: 60px; padding: 0 22px; display: inline-flex; align-items: center; border-radius: 30px; border: 5px solid #1E130C; background: ${E(v.d.a)}; color: ${E(v.d.on)}; box-shadow: 0 6px 0 #1E130C">ΓΥΡΟΣ ${E(__k.props.n || v.d.num)} ΑΠΟ ${E(__k.props.of || 4)}</span>
    <h1 class="kf-sign kf-stamp" style="margin: 0; font-size: ${E(v.d.fs)}px; animation-delay: .3s">${E(v.d.title)}</h1>
    <p class="kf-rise" style="margin: 0; font-weight: 800; font-size: 46px; line-height: 1.15; color: ${__k.props.mode === 'hot' ? '#FFF1F6' : '#1E130C'}; text-shadow: ${__k.props.mode === 'hot' ? '0 3px 0 #1E130C' : 'none'}; animation-delay: .6s">${E(v.d.rule)}</p>
    <div class="kf-card kf-marble kf-rise" style="padding: 20px 28px; display: flex; flex-direction: column; gap: 8px; animation-delay: .85s">
      <span class="kf-lbl" style="font-size: 26px; color: ${E(v.d.lbl)}">ΠΑΡΑΔΕΙΓΜΑ</span>
      <span style="font-weight: 700; font-size: 36px; line-height: 1.2">${E(v.d.ex1)}</span>
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: 40px; line-height: 1.15; color: #1B4F9C">${E(v.d.ex2)}</span>
    </div>
  </div>

  <div class="kf-pop" style="position: absolute; left: 1530px; top: 300px; width: 360px; box-sizing: border-box; background: #FFFFFF; border: 6px solid #1E130C; border-radius: 30px; padding: 18px 24px; box-shadow: 0 10px 0 #1E130C; animation-delay: 1.1s">
    <p style="margin: 0; font-weight: 800; font-size: 34px; line-height: 1.15">${E(v.d.bubble)}</p>
    <div style="position: absolute; left: 160px; bottom: -40px; width: 44px; height: 40px; background: #1E130C; clip-path: polygon(0 0, 100% 0, 60% 100%)"></div>
    <div style="position: absolute; left: 169px; bottom: -26px; width: 28px; height: 28px; background: #FFFFFF; clip-path: polygon(0 0, 100% 0, 60% 100%)"></div>
  </div>
  <div class="kf-jit" style="position: absolute; left: 1560px; top: 500px">${C["Panteli"]({"mode":(__k.props.mode || "normal"),"size":"330"})}</div>
</div>`; };
__f.K = __K; return __f;
})();
C["H01-Title"] = (function(){
class __K {
  ac() {
    if (!this._ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this._ac = new AC();
    }
    if (this._ac.state === 'suspended') this._ac.resume();
    return this._ac;
  }
  sfx(ctx) {
    const out = ctx.createGain();
    out.gain.value = 0.55;
    const comp = ctx.createDynamicsCompressor();
    out.connect(comp);
    comp.connect(ctx.destination);
    const env = (g, t, a, peak, d) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    };
    let nbuf = null;
    const noise = () => {
      if (nbuf) return nbuf;
      nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = nbuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return nbuf;
    };
    return {
      boing: (t, f, v) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        const lfo = ctx.createOscillator(); const lg = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * 0.55, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.07);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.32);
        lfo.frequency.value = 16;
        lg.gain.setValueAtTime(f * 0.12, t);
        lg.gain.exponentialRampToValueAtTime(1, t + 0.5);
        lfo.connect(lg); lg.connect(o.frequency);
        env(g, t, 0.008, v, 0.5);
        o.connect(g); g.connect(out);
        o.start(t); lfo.start(t); o.stop(t + 0.6); lfo.stop(t + 0.6);
      },
      tink: (t, f, v) => {
        [1, 2.01].forEach((m, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = i ? 'triangle' : 'sine';
          o.frequency.value = f * m;
          env(g, t, 0.004, v / (i + 1), 0.28);
          o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.35);
        });
      },
      thud: (t, v) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.frequency.setValueAtTime(140, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.25);
        env(g, t, 0.005, v, 0.38);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.45);
        const s = ctx.createBufferSource(); s.buffer = noise();
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
        const ng = ctx.createGain(); env(ng, t, 0.003, v * 0.6, 0.12);
        s.connect(lp); lp.connect(ng); ng.connect(out); s.start(t); s.stop(t + 0.2);
      },
      rattle: (t, dur, v) => {
        for (let k = 0; k < dur / 0.035; k++) {
          const tt = t + k * 0.035 + Math.random() * 0.01;
          const s = ctx.createBufferSource(); s.buffer = noise();
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400 + Math.random() * 900; bp.Q.value = 3;
          const g = ctx.createGain(); env(g, tt, 0.002, v * (0.6 + Math.random() * 0.4), 0.03);
          s.connect(bp); bp.connect(g); g.connect(out); s.start(tt, Math.random() * 0.5); s.stop(tt + 0.05);
        }
      },
      whoosh: (t, d, v) => {
        const s = ctx.createBufferSource(); s.buffer = noise();
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2600, t + d);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t + d + 0.05);
      },
      pop: (t, v) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(1300, t + 0.06);
        env(g, t, 0.003, v, 0.09);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15);
      },
      pluck: (t, f, v, d) => {
        const dd = d || 0.55;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6;
        lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.35);
        const g = ctx.createGain(); env(g, t, 0.004, v, dd);
        lp.connect(g); g.connect(out);
        [1, 1.005, 2.002].forEach((m, i) => {
          const o = ctx.createOscillator(); o.type = i === 2 ? 'square' : 'sawtooth'; o.frequency.value = f * m;
          const og = ctx.createGain(); og.gain.value = i === 2 ? 0.25 : 0.5;
          o.connect(og); og.connect(lp); o.start(t); o.stop(t + dd + 0.1);
        });
      }
    };
  }
  playIntro() {
    const ctx = this._ac;
    if (!ctx) return;
    const s = this.sfx(ctx);
    const t0 = ctx.currentTime + 0.05;
    s.rattle(t0 + 0.55, 1.1, 0.35);
    s.thud(t0 + 1.62, 0.5);
    for (let i = 0; i < 10; i++) s.tink(t0 + 1.62 + i * 0.09, 1500 + i * 110, 0.18);
    s.whoosh(t0 + 1.7, 0.5, 0.25);
    s.thud(t0 + 2.32, 0.9);
    s.boing(t0 + 2.68, 220, 0.4);
    for (let i = 0; i < 8; i++) s.boing(t0 + 2.89 + i * 0.11, 260 + i * 38, 0.32);
    s.whoosh(t0 + 3.55, 0.45, 0.3);
    s.boing(t0 + 4.4, 140, 0.45);
    s.pop(t0 + 4.55, 0.4);
    const D = 293.66;
    [1, 1.0595, 1.2599, 1.3348, 1.4983, 2].forEach((m, i) => s.pluck(t0 + 4.65 + i * 0.12, D * m, 0.28, 0.4));
    s.pop(t0 + 5.05, 0.35);
    s.boing(t0 + 5.1, 520, 0.22);
    for (let k = 0; k < 7; k++) s.pluck(t0 + 5.4 + k * 0.045, D * 2, 0.22 * (1 - k * 0.1), 0.25);
    s.pluck(t0 + 5.75, D, 0.3, 1.2);
    s.pluck(t0 + 5.75, D * 1.4983, 0.2, 1.2);
  }
  renderVals() {
    const run = !(this.state && this.state.run === false);
    const letters = 'ΚΑΦΕΝΕΙΟ'.split('').map((ch, i) => ({
      ch,
      cls: i % 2 ? 'kf-b' : 'kf-a',
      d1: (2.5 + i * 0.11).toFixed(2),
      d2: (3.6 + i * 0.14).toFixed(2)
    }));
    const marquee = [];
    for (let k = 0; k <= 20; k++) marquee.push({ x: 30 + k * 52, y: 0 });
    [75, 135, 195, 255, 315, 375].forEach((y) => marquee.push({ x: 1100, y }));
    for (let k = 20; k >= 0; k--) marquee.push({ x: 30 + k * 52, y: 450 });
    [375, 315, 255, 195, 135, 75].forEach((y) => marquee.push({ x: 0, y }));
    marquee.forEach((b, i) => { b.d = (-(i % 3) * 0.35).toFixed(2); });
    return {
      run,
      letters,
      marquee,
      replay: () => {
        this.ac();
        this.setState({ run: false });
        setTimeout(() => { this.setState({ run: true }); this.playIntro(); }, 60);
      },
      ctaClick: () => {
        const ctx = this.ac();
        if (!ctx) return;
        const s = this.sfx(ctx);
        const t = ctx.currentTime + 0.02;
        s.boing(t, 330, 0.4);
        s.pop(t + 0.05, 0.3);
      }
    };
  }
}
const __f = function H01_Title(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: 1920px; height: 1080px; position: relative; overflow: hidden; font-family: 'Commissioner', system-ui, sans-serif; color: #1E130C; background: #0B1A14">
<svg width="0" height="0" style="position: absolute" aria-hidden="true"><filter id="kf-boil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1"><animate attributeName="seed" values="1;4;7;2" dur="0.48s" calcMode="discrete" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></svg>
${v.run ? `
  <div style="position: absolute; inset: 0">
    ${C["Backdrop"]({"mode":"normal","delay":"1.6"})}
  </div>

  <div class="kf-star" style="position: absolute; left: 300px; top: 230px; width: 54px; height: 54px">
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#FFF3C4" stroke="#1E130C" stroke-width="2.5" stroke-linejoin="round"/></svg>
  </div>
  <div class="kf-star" style="position: absolute; left: 1560px; top: 170px; width: 44px; height: 44px; animation-delay: -.6s">
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#FFF3C4" stroke="#1E130C" stroke-width="2.5" stroke-linejoin="round"/></svg>
  </div>
  <div class="kf-star" style="position: absolute; left: 350px; top: 560px; width: 38px; height: 38px; animation-delay: -1.1s">
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#FFF3C4" stroke="#1E130C" stroke-width="2.5" stroke-linejoin="round"/></svg>
  </div>

  <div class="kf-sign" style="position: absolute; left: 410px; top: 156px; width: 1100px; height: 450px">
    <div style="position: absolute; left: 236px; top: -112px; width: 14px; height: 116px; background: repeating-linear-gradient(180deg, #4A4F52 0 10px, #9AA1A5 10px 14px, #4A4F52 14px 22px); border: 3px solid #1E130C; border-radius: 6px"></div>
    <div style="position: absolute; left: 850px; top: -112px; width: 14px; height: 116px; background: repeating-linear-gradient(180deg, #4A4F52 0 10px, #9AA1A5 10px 14px, #4A4F52 14px 22px); border: 3px solid #1E130C; border-radius: 6px"></div>
    <div style="position: absolute; inset: 0; box-sizing: border-box; border-radius: 36px; border: 13px solid #E3A92B; box-shadow: 0 0 0 7px #1E130C, inset 0 0 0 5px #1E130C, 0 26px 0 #1E130C, 0 46px 90px rgba(0,0,0,.4); background: repeating-linear-gradient(180deg, #1D55A6 0 72px, #164689 72px 77px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 70px 40px 34px">
      <h1 aria-label="Το Καφενείο" style="margin: 0; position: relative; display: flex; align-items: flex-end; justify-content: center">
        <span aria-hidden="true" style="position: absolute; left: -26px; top: -78px; transform: rotate(-9deg); z-index: 2">
          <span class="kf-letter kf-a" style="animation-delay: 2.3s, 3.4s; font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 900; font-size: 104px; line-height: 1; color: #F5C04A; -webkit-text-stroke: 5px #1E130C; paint-order: stroke fill; text-shadow: 5px 6px 0 #1E130C">ΤΟ</span>
        </span>
        <span aria-hidden="true" style="display: flex; filter: url(#kf-boil)">
          ${(v.letters || []).map((l, __i1) => `
            <span class="kf-letter ${E(l.cls)}" style="animation-delay: ${E(l.d1)}s, ${E(l.d2)}s; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 180px; line-height: 1; color: #F7F3EA; -webkit-text-stroke: 7px #1E130C; paint-order: stroke fill; text-shadow: 7px 8px 0 #C8553D, 13px 15px 0 #1E130C">${E(l.ch)}</span>
          `).join('')}
        </span>
      </h1>
      <div class="kf-sub" style="display: flex; align-items: center; gap: 22px; font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 800; font-size: 40px; letter-spacing: 8px; color: #F5C04A">
        <span style="width: 70px; height: 5px; background: #F5C04A; border-radius: 3px"></span>
        <span>ΚΑΦΕΣ · ΟΥΖΟ · ΜΕΖΕΔΕΣ · ΤΑΒΛΙ</span>
        <span style="width: 70px; height: 5px; background: #F5C04A; border-radius: 3px"></span>
      </div>
    </div>
    ${(v.marquee || []).map((b, __i1) => `
      <span class="kf-chase" style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; box-sizing: border-box; border: 3px solid #1E130C; background: radial-gradient(circle at 35% 35%, #FFFFFF 0 18%, #FFE27A 45%, #E8A51C 100%); box-shadow: 0 0 14px 4px rgba(255,214,90,.75); animation-delay: ${E(b.d)}s"></span>
    `).join('')}
  </div>

  <div class="kf-ribbon" style="position: absolute; left: 540px; top: 650px; width: 840px; height: 96px">
    <div style="position: absolute; left: -56px; top: 26px; width: 150px; height: 84px; background: #A8412C; border: 6px solid #1E130C; box-sizing: border-box; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 26% 50%)"></div>
    <div style="position: absolute; right: -56px; top: 26px; width: 150px; height: 84px; background: #A8412C; border: 6px solid #1E130C; box-sizing: border-box; clip-path: polygon(0 0, 100% 0, 74% 50%, 100% 100%, 0 100%)"></div>
    <div style="position: absolute; inset: 0; background: #C8553D; border: 6px solid #1E130C; border-radius: 10px; box-shadow: 0 10px 0 #1E130C; display: flex; align-items: center; justify-content: center">
      <span style="font-family: 'Noto Serif Display', serif; font-style: italic; font-weight: 800; font-size: 54px; line-height: 1; color: #F7F3EA; text-shadow: 3px 3px 0 #1E130C">το τηλεπαιχνίδι της παρέας</span>
    </div>
  </div>

  <div class="kf-table" style="position: absolute; left: 90px; top: 690px; width: 480px; height: 390px">
    <div class="kf-jit" style="position: absolute; left: 70px; top: 6px">
      ${C["Icon"]({"kind":"cup","size":"170"})}
    </div>
    <div class="kf-dice" style="position: absolute; left: 280px; top: 100px; width: 74px; height: 74px; box-sizing: border-box; border: 5px solid #1E130C; border-radius: 16px; box-shadow: 0 6px 0 #1E130C; background: radial-gradient(circle at 26% 26%, #1E130C 0 6px, transparent 7px), radial-gradient(circle at 74% 74%, #1E130C 0 6px, transparent 7px), radial-gradient(circle at 74% 26%, #1E130C 0 6px, transparent 7px), radial-gradient(circle at 26% 74%, #1E130C 0 6px, transparent 7px), radial-gradient(circle at 50% 50%, #C8553D 0 7px, transparent 8px), #F7F3EA"></div>
    <div class="kf-dice" style="position: absolute; left: 368px; top: 118px; width: 66px; height: 66px; box-sizing: border-box; border: 5px solid #1E130C; border-radius: 14px; box-shadow: 0 6px 0 #1E130C; background: radial-gradient(circle at 26% 26%, #1E130C 0 5px, transparent 6px), radial-gradient(circle at 50% 50%, #1E130C 0 5px, transparent 6px), radial-gradient(circle at 74% 74%, #1E130C 0 5px, transparent 6px), #F7F3EA; animation-delay: -.9s"></div>
    <div style="position: absolute; left: 0; top: 170px; width: 480px; height: 92px; box-sizing: border-box; border-radius: 50%; border: 6px solid #1E130C; background: linear-gradient(118deg, rgba(110,104,96,0) 38%, rgba(110,104,96,.22) 40%, rgba(110,104,96,0) 43%), linear-gradient(62deg, rgba(110,104,96,0) 62%, rgba(110,104,96,.16) 64%, rgba(110,104,96,0) 66%), radial-gradient(ellipse at 35% 30%, #FFFFFF, #E2DCD2 80%); box-shadow: 0 12px 0 #1E130C"></div>
    <div style="position: absolute; left: 216px; top: 266px; width: 48px; height: 130px; background: linear-gradient(90deg, #2A2A2A, #55585A 50%, #2A2A2A); border: 5px solid #1E130C; box-sizing: border-box"></div>
  </div>

  <div class="kf-pk" style="position: absolute; left: 1490px; top: 440px">
    <div style="filter: url(#kf-boil)">
      ${C["Panteli"]({"mode":"normal","size":"390"})}
    </div>
  </div>
  <div class="kf-bubble" style="position: absolute; left: 1560px; top: 236px; width: 330px; box-sizing: border-box; background: #FFFFFF; border: 6px solid #1E130C; border-radius: 30px; padding: 20px 26px; box-shadow: 0 10px 0 #1E130C">
    <p style="margin: 0; font-weight: 800; font-size: 36px; line-height: 1.15">Καλησπέρα σας! Καφεδάκι;</p>
    <div style="position: absolute; left: 70px; bottom: -40px; width: 44px; height: 40px; background: #1E130C; clip-path: polygon(0 0, 100% 0, 30% 100%)"></div>
    <div style="position: absolute; left: 79px; bottom: -26px; width: 28px; height: 28px; background: #FFFFFF; clip-path: polygon(0 0, 100% 0, 30% 100%)"></div>
  </div>

  <div style="position: absolute; left: 0; right: 0; top: 812px; display: flex; flex-direction: column; align-items: center; gap: 20px">
    <a class="kf-cta" href="H02-Setup.dc.html" style="display: inline-flex; align-items: center; gap: 22px; height: 124px; padding: 0 72px; box-sizing: border-box; border-radius: 30px; border: 6px solid #1E130C; background: linear-gradient(#F8CC52, #E3A92B); color: #1E130C; text-decoration: none; font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 60; font-size: 60px; box-shadow: 0 13px 0 #1E130C, 0 0 0 10px rgba(255,226,122,.45)">
      <svg viewBox="0 0 40 40" width="54" height="54" aria-hidden="true"><path d="M6 8 H34 V32 H6 Z M6 14 H34 M6 20 H34 M6 26 H34" fill="#F7F3EA" stroke="#1E130C" stroke-width="3.5" stroke-linejoin="round"/></svg>
      Ανοίγει το μαγαζί
    </a>
    <div class="kf-hint" style="display: flex; align-items: center; gap: 14px; font-weight: 700; font-size: 32px; color: #F7F3EA; text-shadow: 0 3px 0 #1E130C">
      Πάτα
      <span style="font-family: 'Fira Sans Extra Condensed', sans-serif; font-weight: 800; font-size: 28px; letter-spacing: 2px; color: #1E130C; background: #F7F3EA; border: 4px solid #1E130C; border-radius: 10px; padding: 2px 14px; box-shadow: 0 5px 0 #1E130C; text-shadow: none">ENTER</span>
      ή κλικ
    </div>
  </div>

  <div class="kf-dark" style="position: absolute; inset: 0; background: #06120D; pointer-events: none"></div>

  <div class="kf-shutter" style="position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(180deg, #A9B1B6 0 16px, #868E93 16px 20px, #C6CCCF 20px 34px, #868E93 34px 38px); box-shadow: inset 0 0 160px rgba(0,0,0,.45)">
    <div style="position: absolute; left: 0; right: 0; bottom: 0; height: 56px; background: linear-gradient(#5E666B, #3E4549); border-top: 5px solid #1E130C"></div>
    <div style="position: absolute; left: 50%; bottom: 14px; width: 60px; height: 70px; margin-left: -30px">
      <div style="position: absolute; left: 12px; top: 0; width: 36px; height: 36px; box-sizing: border-box; border: 7px solid #1E130C; border-bottom: none; border-radius: 18px 18px 0 0"></div>
      <div style="position: absolute; left: 0; top: 28px; width: 60px; height: 42px; background: #E3A92B; border: 5px solid #1E130C; border-radius: 8px; box-sizing: border-box"></div>
    </div>
    <div style="position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%) rotate(-4deg); font-weight: 900; font-variation-settings: 'FLAR' 100, 'VOLM' 100; font-size: 120px; color: rgba(30,19,12,.22)">Το Καφενείο</div>
  </div>
` : ''}

<button class="kf-replay" style="position: absolute; left: 32px; bottom: 28px; display: inline-flex; align-items: center; gap: 12px; height: 60px; padding: 0 24px 0 18px; border-radius: 30px; border: 3px solid #E3A92B; background: rgba(20,12,8,.78); color: #F7F3EA; font-family: 'Commissioner', sans-serif; font-weight: 800; font-size: 24px; cursor: pointer">
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M7 4 L20 12 L7 20 Z" fill="#E3A92B"/></svg>
  Ξανά, με ήχο
</button>
</div>`; };
__f.K = __K; return __f;
})();
C["H12a-Pause"] = (function(){
class __K { renderVals() { return {}; } }
const __f = function H12a_Pause(props){ const __k = new __K(); __k.props = props || {}; __k.state = (props && props.__state) || {}; __k.setState = function(){};
const v = __k.renderVals() || {};
return `<div style="width: 1920px; height: 1080px; position: relative; overflow: hidden; font-family: 'Commissioner', system-ui, sans-serif; color: #1E130C">
  <div style="position: absolute; inset: 0">${C["Backdrop"]({"mode":(__k.props.mode || "normal"),"burst":"false"})}</div>
  <div style="position: absolute; inset: 0; background: rgba(8,16,12,.55)"></div>
  <div class="kf-drop" style="position: absolute; left: 0; right: 0; top: 0; height: 760px; background: repeating-linear-gradient(180deg, #A9B1B6 0 16px, #868E93 16px 20px, #C6CCCF 20px 34px, #868E93 34px 38px); border-bottom: 10px solid #3E4549; box-shadow: 0 20px 40px rgba(0,0,0,.5)"></div>
  <div class="kf-sway" style="position: absolute; left: 560px; top: 70px; width: 800px; transform-origin: 50% -40px">
    <div style="position: absolute; left: 140px; top: -40px; width: 6px; height: 46px; background: #1E130C"></div>
    <div style="position: absolute; right: 140px; top: -40px; width: 6px; height: 46px; background: #1E130C"></div>
    <div class="kf-card kf-wood" style="height: 170px; display: flex; flex-direction: column; align-items: center; justify-content: center">
      <span class="kf-sign" style="font-size: 78px">ΕΠΙΣΤΡΕΦΩ</span>
      <span class="kf-lbl" style="font-size: 36px; color: #F5C04A; letter-spacing: 10px">ΑΜΕΣΩΣ</span>
    </div>
  </div>
  <div class="kf-card kf-pop" style="position: absolute; left: 660px; top: 320px; width: 600px; background: #F7F3EA; padding: 30px 36px; display: flex; flex-direction: column; gap: 18px; animation-delay: .3s">
    <span class="kf-sign" style="font-size: 64px; align-self: center">Διάλειμμα</span>
    <button class="kf-btn kf-menu" data-act="pause" style="height: 96px; font-size: 42px; outline: 8px dotted #E3A92B; outline-offset: 6px">Συνέχεια</button>
    <button class="kf-btn kf-menu" data-act="mute" style="height: 86px; font-size: 36px; background: #FFFFFF">Ήχος: ${__k.props.muted ? 'κλειστός' : 'ανοιχτός'}</button>
    <button class="kf-btn kf-menu" data-act="skip" style="height: 86px; font-size: 36px; background: #FFFFFF">Παράλειψη φάσης</button>
    <button class="kf-btn kf-menu" data-act="endgame" style="height: 86px; font-size: 36px; background: #A8412C; color: #F7F3EA">Τέλος παιχνιδιού</button>
    <div style="display: flex; justify-content: center; align-items: center; gap: 12px; font-weight: 700; font-size: 32px">
      <span class="kf-lbl" style="font-size: 28px; border: 4px solid #1E130C; border-radius: 10px; padding: 0 12px; box-shadow: 0 4px 0 #1E130C; background: #FFFFFF">ESC</span> ή <span class="kf-lbl" style="font-size: 28px; border: 4px solid #1E130C; border-radius: 10px; padding: 0 12px; box-shadow: 0 4px 0 #1E130C; background: #FFFFFF">SPACE</span> για συνέχεια
    </div>
  </div>
  <div class="kf-pop" style="position: absolute; left: 1380px; top: 560px; width: 340px; box-sizing: border-box; background: #FFFFFF; border: 6px solid #1E130C; border-radius: 26px; padding: 14px 20px; box-shadow: 0 8px 0 #1E130C; animation-delay: .8s">
    <p style="margin: 0; font-weight: 800; font-size: 34px; line-height: 1.15">Ένα λεπτό, βράζει ο καφές!</p>
  </div>
  <div class="kf-jit" style="position: absolute; left: 1560px; top: 690px">${C["Panteli"]({"mode":(__k.props.mode || "normal"),"size":"240"})}</div>
  <span class="kf-lbl" style="position: absolute; left: 110px; bottom: 40px; font-size: 30px; color: #F7F3EA">ΤΑ ΚΙΝΗΤΑ ΔΕΙΧΝΟΥΝ «ΔΙΑΛΕΙΜΜΑ» · ΤΑ ΧΡΟΝΟΜΕΤΡΑ ΣΤΑΜΑΤΗΣΑΝ</span>
</div>`; };
__f.K = __K; return __f;
})();
})(typeof window !== 'undefined' ? window : globalThis);
