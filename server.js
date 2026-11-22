// «Το Καφενείο»: ο server του παιχνιδιού.
// Τρέχει στο laptop που είναι συνδεδεμένο στην τηλεόραση: `node server.js`.
// Κανένα εξωτερικό πακέτο: μόνο Node.js (18 ή νεότερο).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const CONTENT = require('./content.js');

const PORT = Number(process.env.PORT) || 3000;
let PORT_NOW = PORT;
const PUB = path.join(__dirname, 'public');
const HOST_KEY = process.env.HOST_KEY || crypto.randomBytes(5).toString('hex');
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
const SEAT_HOLD_MS = 10 * 60 * 1000;
const MAX_PLAYERS = 16;
// Γιορτινό θέμα: μόνο του από 1 Δεκεμβρίου ως τα Φώτα, εκτός αν ο οικοδεσπότης το αλλάξει από το μενού
const xmasNow = () => { if (typeof G.settings.xmas === 'boolean') return G.settings.xmas; if (process.env.KF_XMAS) return process.env.KF_XMAS === '1'; const d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); };
const LOG = { dir: process.env.KF_LOGS || require('path').join(__dirname, 'logs'), last: 0 };
const MIN_PLAYERS = 3;
const SPEED = Number(process.env.KF_SPEED) || 1;
// Πολλά δωμάτια (για online φιλοξενία): ενεργό όταν υπάρχει δημόσια διεύθυνση ή KF_MULTI=1.
// Στο σπίτι (LAN) υπάρχει ένα δωμάτιο, όπως πάντα.
const MULTI = !!PUBLIC_URL || process.env.KF_MULTI === '1';
const MAX_ROOMS = Number(process.env.KF_MAX_ROOMS) || 300;
const ROOM_IDLE_MS = 3 * 60 * 60 * 1000; // δωμάτιο χωρίς κανέναν συνδεδεμένο για 3 ώρες: σβήνεται
// Μνήμη ερωτήσεων ανάμεσα στις βραδιές (μόνο στο σπίτι): να μη βλέπει η παρέα τα ίδια.
const MEM_FILE = process.env.KF_MEMORY || path.join(__dirname, '.kafeneio-memory.json');
const HB_TIMEOUT = Number(process.env.KF_HB_TIMEOUT) || 30000; // χωρίς σήμα από το κινητό για 30″ = «εκτός» // για δοκιμές: 0.2 = 5 φορές πιο γρήγορα

// ---------- helpers ----------
const now = () => Date.now();
const rid = (n = 9) => crypto.randomBytes(n).toString('base64url');
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const CODE_LETTERS = 'ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ'; // ίδια όψη σε ελληνικό και λατινικό πληκτρολόγιο
const TO_LATIN = { 'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X' };
const LATIN = { A: 'Α', B: 'Β', E: 'Ε', Z: 'Ζ', H: 'Η', I: 'Ι', K: 'Κ', M: 'Μ', N: 'Ν', O: 'Ο', P: 'Ρ', T: 'Τ', Y: 'Υ', X: 'Χ' };
function normCode(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().split('').map((c) => LATIN[c] || c).join('').replace(/[^Α-Ω]/g, '').slice(0, 4);
}
// «{πρώτος|πρώτη}» → ανάλογα με το φύλο· χωρίς παίκτη: «πρώτος/η»
function gx(text, p) {
  return String(text || '').replace(/\{([^|{}]*)\|([^{}]*)\}/g, (m0, a, b) => {
    if (p) return p.gender === 'f' ? b : a;
    let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i >= 3 ? a + '/' + b.slice(i) : a + '/' + b;
  });
}
function cleanText(s, max) {
  // αόρατοι χαρακτήρες έξω (εκτός από το «κόλλημα» των emoji), κόψιμο ανά χαρακτήρα ώστε να μη σπάνε τα emoji
  const t = String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/(?!\u200d)\p{Cf}/gu, '').replace(/\s+/g, ' ').trim();
  const out = Array.from(t).slice(0, max).join('').trim();
  return /[\p{L}\p{N}\p{So}\p{Sk}\p{P}]/u.test(out) ? out : '';
}
function ipCandidates() {
  const nets = os.networkInterfaces();
  const all = [];
  for (const name of Object.keys(nets)) for (const n of nets[name] || []) {
    if (n.family !== 'IPv4' && n.family !== 4) continue;
    if (n.internal) continue;
    let score = 0;
    if (/^(en|eth|wlan|wl|wi-?fi|wireless|ethernet)/i.test(name)) score += 5;
    if (/^(vbox|vmnet|vmware|virtualbox|docker|br-|veth|vethernet|utun|tun|tap|zt|tailscale|wsl|hyper-v|loopback|awdl|llw|bridge)/i.test(name)) score -= 10;
    if (/^192\.168\.56\./.test(n.address)) score -= 8; // VirtualBox host-only
    if (/^169\.254\./.test(n.address)) score -= 20; // χωρίς δίκτυο
    if (/^192\.168\./.test(n.address)) score += 3; else if (/^10\./.test(n.address)) score += 2; else if (/^172\.(1[6-9]|2\d|3[01])\./.test(n.address)) score += 1;
    all.push({ name, address: n.address, score });
  }
  return all.sort((a, b) => b.score - a.score);
}
function lanIP() {
  if (process.env.HOST_IP) return process.env.HOST_IP;
  const c = ipCandidates();
  return c.length ? c[0].address : 'localhost';
}
const joinBase = () => PUBLIC_URL || ('http://' + lanIP() + ':' + PORT_NOW);

const KINDS = ['briki', 'komboloi', 'ouzo', 'tavli', 'gata', 'giagia', 'psaras', 'koulouri', 'chtapodi', 'bouzouki', 'frappe', 'kaiki'];
const COLORS = ['#2F6FD0', '#C93D7E', '#E8B02F', '#57C29A', '#E0603D', '#8C6FE0', '#93A63A', '#49B9E6', '#A0673F', '#F08AA8', '#D8353B', '#1E8E8C', '#B9D23A', '#C3A2F0', '#8C96A6', '#8E2C48'];
const TYPES = ['xafies', 'paroimies', 'diki', 'koutso', 'quiz', 'posa', 'crowd', 'liar', 'pic', 'draw', 'poios', 'mimos', 'metag'];
const HOT_ROUNDS = new Set(TYPES.filter((t) => CONTENT[t] && Array.isArray(CONTENT[t].hot) && CONTENT[t].hot.length));

// Διάρκειες φάσεων (δευτερόλεπτα)
const DUR = {
  intro: 9, answer_xafies: 50, answer_paroimies: 60, answer_koutso: 60,
  xf_reveal: 45, xf_vote: 30, xf_unmask: 11,
  pr_duel: 15, pr_result: 7,
  dk_charge: 25, dk_write: 55, dk_vote: 25, dk_result: 12,
  ks_guess: 20, ks_reveal: 7,
  scores: 11,
  fn_intro: 13, answer_final: 60, fn_throw: 40
};
// Χρόνοι από τις ρυθμίσεις: τρεις ομάδες φάσεων, η καθεμία με το δικό της «τέμπο».
const TCAT = {
  answer_xafies: 'write', answer_paroimies: 'write', answer_koutso: 'write', answer_final: 'write',
  dk_write: 'write', xf_vote: 'vote', pr_duel: 'vote', dk_charge: 'vote', dk_vote: 'vote', ks_guess: 'vote', fn_throw: 'vote', xf_reveal: 'vote',
  intro: 'reveal', fn_intro: 'reveal', xf_unmask: 'reveal', pr_result: 'reveal', dk_result: 'reveal', ks_reveal: 'reveal', scores: 'reveal'
};
const TEMPO = {
  write: { fast: 0.6, normal: 1, relaxed: 1.5, free: 0 },
  vote: { fast: 0.65, normal: 1, relaxed: 1.5, free: 0 },
  reveal: { fast: 0.7, normal: 1, relaxed: 1.4 },
  // παιχνίδια ταχύτητας (κουίζ, θολή εικόνα, ζωγραφιά): ακολουθούν τη «ψηφοφορία», αλλά χωρίς τα 5 λεπτά
  speed: { fast: 0.75, normal: 1, relaxed: 1.3, free: 1.6 }
};
const FREE_SECS = 1800; // «Χωρίς χρόνο»: πρακτικά απεριόριστο (τελειώνει όταν απαντήσουν όλοι ή με →)
function D(k) {
  const cat = TCAT[k]; const t = (G.settings.time || {})[cat === 'speed' ? 'vote' : cat] || 'normal'; const m = (TEMPO[cat] || {})[t];
  if (m === 0) return FREE_SECS;
  return Math.max(3, Math.round(DUR[k] * (m || 1)));
}
const PTS = { xfCatch: 200, xfEscape: 600, prVote: 100, prSkoupa: 500, dkAcquit: 500, dkVote: 100, dkWitness: 300, ksRight: 100, ksFool: 100, fnPlate: 300, fnZeib: 1000, fnTaste: 100 };

// ---------- state ----------
// Κάθε δωμάτιο έχει το δικό του παιχνίδι (G) και τις δικές του συνδέσεις.
// Ο κώδικας του παιχνιδιού δουλεύει πάνω στο «τρέχον» G: κάθε είσοδος (αίτημα, χρονόμετρο) διαλέγει πρώτα δωμάτιο με use().
let G; let CUR = null;
const ROOMS = new Map(); // κωδικός → δωμάτιο
function use(room) { CUR = room || null; G = room ? room.G : undefined; return room; }
function newCode() {
  for (let k = 0; k < 500; k++) { const c = Array.from({ length: 4 }, () => pick(CODE_LETTERS.split(''))).join(''); if (!ROOMS.has(c)) return c; }
  throw new Error('no free room code');
}

// Μνήμη ερωτήσεων: ποιες έχει δει ήδη η παρέα (ανά παιχνίδι και στυλ), με αποτύπωμα του κειμένου.
let MEM = { used: {} };
let memTimer = null;
if (!MULTI) { try { const m = JSON.parse(fs.readFileSync(MEM_FILE, 'utf8')); if (m && m.used && typeof m.used === 'object') MEM = m; } catch (e) {} }
function saveMemory() {
  if (MULTI || memTimer) return;
  memTimer = setTimeout(() => { memTimer = null; fs.writeFile(MEM_FILE, JSON.stringify(MEM), () => {}); }, 1000);
}

function freshGame(keepPlayers) {
  const old = G;
  G = {
    code: old ? old.code : newCode(), // ο κωδικός του δωματίου μένει ίδιος σε κάθε νέο παιχνίδι
    mode: old ? old.mode : 'normal',
    settings: old ? old.settings : { rounds: Object.fromEntries(TYPES.map((t) => [t, true])), perType: 1, final: true, time: { write: 'normal', vote: 'normal', reveal: 'normal' } },
    players: keepPlayers && old ? old.players.map((p) => Object.assign(p, { score: 0, stats: blankStats() })) : [],
    phase: keepPlayers ? 'lobby' : 'title',
    paused: false, pausedLeft: 0,
    deadline: 0, total: 0,
    plan: [], planIdx: -1,
    r: null,
    used: old ? old.used : (MULTI ? {} : MEM.used), // στο σπίτι: θυμάται και τις προηγούμενες βραδιές
    custom: old ? old.custom : (MULTI ? [] : (MEM.custom = Array.isArray(MEM.custom) ? MEM.custom : [])), // οι ερωτήσεις της παρέας
    customUsed: old ? old.customUsed : {},
    league: old ? old.league : (MULTI ? {} : (MEM.league = MEM.league && typeof MEM.league === 'object' ? MEM.league : {})), // το πρωτάθλημα της παρέας
    audience: old ? old.audience : [], // κοινό: βλέπουν και στέλνουν αντιδράσεις, δεν παίζουν
    crown: keepPlayers && old ? old.crown : null,
    roundStartScores: {},
    lastRanks: {},
    lastSnitch: null,
    toast: null,
    seq: 0
  };
  if (CUR) CUR.G = G;
}
function blankStats() { return { suspected: 0, accused: 0, ksRight: 0, ksTotal: 0, duelVotes: 0, skoupes: 0, quizRight: 0, fooled: 0, drawGot: 0, sheep: 0 }; }

function createRoom() {
  if (ROOMS.size >= MAX_ROOMS) {
    // γεμάτο: φεύγει το δωμάτιο που έμεινε άδειο τον περισσότερο καιρό
    const idle = [...ROOMS.values()].filter((r) => !r.clients.size).sort((a, b) => a.lastActive - b.lastActive)[0];
    if (!idle) return null;
    dropRoom(idle);
  }
  const room = { G: null, clients: new Set(), bTimer: null, key: rid(9), created: now(), lastActive: now() };
  use(room); G = undefined;
  freshGame(false);
  ROOMS.set(G.code, room);
  return room;
}
function dropRoom(room) {
  for (const c of room.clients) { try { c.res.end(); } catch (e) {} }
  ROOMS.delete(room.G.code);
}
const roomByCode = (code) => ROOMS.get(normCode(code)) || null;
function roomByToken(token) {
  if (!token) return null;
  for (const room of ROOMS.values()) if (room.G.players.some((p) => p.token === token)) return room;
  return null;
}
// Στο σπίτι: ένα δωμάτιο που ζει όσο τρέχει ο server.
const HOME = MULTI ? null : createRoom();
if (HOME) HOME.key = HOST_KEY;

const live = (p) => p.connected;
const byId = (id) => G.players.find((p) => p.id === id);
const pub = (p) => p && ({ id: p.id, name: p.name, kind: p.kind, color: p.color, gender: p.gender, score: p.score, connected: p.connected, ready: !!p.kind });
const ready = () => G.players.filter((p) => p.kind);
// Το στέμμα 👑: ποιος κάθεται «οικοδεσπότης» στο κινητό (ξεκινάει, παύει, προχωράει).
// Αν όποιος το έχει λείπει, περνάει προσωρινά στον επόμενο συνδεδεμένο, με τη σειρά που κάθισαν.
function crownId() {
  const seated = G.players.filter((p) => p.kind && live(p));
  if (G.crown && seated.some((p) => p.id === G.crown)) return G.crown;
  const first = seated.slice().sort((a, b) => a.joinedAt - b.joinedAt)[0];
  return first ? first.id : null;
}

const hashItem = (x) => crypto.createHash('sha1').update(JSON.stringify(x)).digest('base64url').slice(0, 10);
function takeContent(type, list) {
  const key = type + ':' + G.mode;
  const ids = list.map(hashItem);
  const known = new Set(ids);
  // ό,τι έχει σβηστεί από το content.js ξεχνιέται· ό,τι έχει δει η παρέα δεν ξαναβγαίνει μέχρι να τελειώσει η λίστα
  const used = (Array.isArray(G.used[key]) ? G.used[key] : []).filter((h) => known.has(h));
  const seen = new Set(used);
  let idx = ids.map((_, i) => i).filter((i) => !seen.has(ids[i]));
  if (!idx.length) { used.length = 0; idx = ids.map((_, i) => i); }
  const i = pick(idx); used.push(ids[i]);
  G.used[key] = used;
  saveMemory();
  return list[i];
}
// Ερωτήσεις της παρέας: όσες δεν έχουν βγει απόψε προηγούνται (περίπου μία στις δύο φορές).
const CUSTOM_KINDS = ['koutso', 'diki', 'crowd'];
function takeCustom(type) {
  const fresh = (G.custom || []).filter((q) => q.kind === type && !G.customUsed[q.id]);
  if (!fresh.length || Math.random() < 0.45) return null;
  const q = pick(fresh); G.customUsed[q.id] = 1;
  return q.text;
}
const bank0 = (t) => CONTENT[t][G.mode] && CONTENT[t][G.mode].length ? CONTENT[t][G.mode] : CONTENT[t].normal;
// στις γιορτές, το Κουτσομπολιό παίρνει και ερωτήσεις «οικογενειακού group»
const bank = (t) => (t === 'koutso' && xmasNow() ? bank0(t).concat(bank0('xmasKoutso')) : bank0(t));

// Φωτογραφίες της παρέας για τη «Θολή Εικόνα»: φάκελος photos/ δίπλα στο server.js, το όνομα του αρχείου είναι η απάντηση.
const PHOTOS = process.env.KF_PHOTOS || path.join(__dirname, 'photos');
const PHOTO_RE = /\.(jpe?g|png|webp|gif)$/i;
function photoList() {
  try {
    return fs.readdirSync(PHOTOS).filter((f) => PHOTO_RE.test(f) && !f.startsWith('.'))
      .map((f) => ({ file: f, name: cleanText(f.replace(PHOTO_RE, '').replace(/[_]+/g, ' ').replace(/\s*[-(]?\d+\)?$/, ''), 24) }))
      .filter((x) => x.name).slice(0, 300);
  } catch (e) { return []; }
}

// Τα νέα μίνι-παιχνίδια (minigames.js)
const MGX = require('./minigames.js')({
  get G() { return G; }, setPhase, D, pick, shuffle, live, byId, takeContent, takeCustom: (t) => takeCustom(t), bank, addPts: (id, n) => addPts(id, n),
  scoresPhase: () => scoresPhase(), fx: (d) => fx(d), broadcast: () => broadcast(), cleanText, now, SPEED, CONTENT, photos: () => (MULTI ? [] : photoList()),
  later: (fn, ms) => inRoomLater(fn, ms)
});
const { MG, MGP } = MGX;
Object.assign(DUR, MGX.DUR); Object.assign(TCAT, MGX.TCAT);
// Τα «τραπέζια»: ολοκληρωμένα παιχνίδια (Η Ζαβολιά, Οι Τραγιάσκες). Η Βραδιά είναι το κλασικό μείγμα γύρων.
const TBX = require('./tables.js')({
  get G() { return G; }, setPhase, D, pick, shuffle, live, byId, addPts: (id, n) => addPts(id, n), fx: (d) => fx(d), now,
  finalPhase: () => finalPhase()
});
Object.assign(MG, TBX.MG); Object.assign(MGP, TBX.MGP); Object.assign(DUR, TBX.DUR); Object.assign(TCAT, TBX.TCAT);
// Τα υπόλοιπα τραπέζια: Το Φλιτζάνι, Το Προξενιό, Το Πανηγύρι
const TB2 = require('./tables2.js')({
  get G() { return G; }, setPhase, D, shuffle, live, byId, addPts: (id, n) => addPts(id, n), fx: (d) => fx(d), now, cleanText,
  finalPhase: () => finalPhase(), broadcast: () => broadcast()
});
Object.assign(MG, TB2.MG); Object.assign(MGP, TB2.MGP); Object.assign(DUR, TB2.DUR); Object.assign(TCAT, TB2.TCAT);
Object.assign(TBX.INFO, TB2.INFO); TBX.HOLD.push(...TB2.HOLD);
// Γιορτινά και νέα τραπέζια: Πάρ' τα Όλα …
const TB3 = require('./tables3.js')({
  get G() { return G; }, setPhase, D, shuffle, live, byId, addPts: (id, n) => addPts(id, n), fx: (d) => fx(d), now, cleanText, SPEED, pick, takeContent: (t, l) => takeContent(t, l), bank: (t) => bank(t), scoresPhase: () => scoresPhase(),
  finalPhase: () => finalPhase(), broadcast: () => broadcast()
});
Object.assign(MG, TB3.MG); Object.assign(MGP, TB3.MGP); Object.assign(DUR, TB3.DUR); Object.assign(TCAT, TB3.TCAT);
Object.assign(TBX.INFO, TB3.INFO); TBX.HOLD.push(...TB3.HOLD);
const TB4 = require('./tables4.js')({
  get G() { return G; }, setPhase, D, shuffle, live, byId, addPts: (id, n) => addPts(id, n), fx: (d) => fx(d), now, cleanText, SPEED, pick, takeContent: (t, l) => takeContent(t, l), bank: (t) => bank(t), scoresPhase: () => scoresPhase(),
  matchWord: MGX.matchWord, finalPhase: () => finalPhase(), broadcast: () => broadcast()
});
Object.assign(MG, TB4.MG); Object.assign(MGP, TB4.MGP); Object.assign(DUR, TB4.DUR); Object.assign(TCAT, TB4.TCAT);
Object.assign(TBX.INFO, TB4.INFO); TBX.HOLD.push(...TB4.HOLD);
const TB5 = require('./tables5.js')({
  get G() { return G; }, setPhase, D, shuffle, live, byId, addPts: (id, n) => addPts(id, n), fx: (d) => fx(d), now, cleanText, takeContent: (t, l) => takeContent(t, l), bank: (t) => bank(t),
  gx, content: CONTENT, finalPhase: () => finalPhase(), xmasNow: () => xmasNow()
});
Object.assign(MG, TB5.MG); Object.assign(MGP, TB5.MGP); Object.assign(DUR, TB5.DUR); Object.assign(TCAT, TB5.TCAT);
Object.assign(TBX.INFO, TB5.INFO); TBX.HOLD.push(...TB5.HOLD);
const TABLES = Object.keys(TBX.INFO);
const tableNow = () => {
  const table = TABLES.includes(G.settings.table) ? G.settings.table : 'vradia';
  return table; // στο 18+ όλα παίζονται· όσα δεν έχουν 18+ υλικό παίζουν με το κανονικό
};
const minNow = () => TBX.INFO[tableNow()].min;

// ---------- phase machine ----------
function setPhase(phase, secs, exact) {
  G.phase = phase;
  // «Χωρίς οδηγίες»: οι οθόνες «πώς παίζεται» περνάνε μόνες τους αμέσως
  if (secs && G.settings.skipHow && /_how$/.test(phase)) { secs = 0.6; exact = true; }
  secs = secs ? (exact ? secs : Math.max(2, Math.round(secs * SPEED))) : 0;
  G.total = secs;
  G.deadline = secs ? now() + secs * 1000 : 0;
  if (G.paused) { G.pausedLeft = secs * 1000; G.deadline = 0; }
  G.seq++;
  broadcast();
}

function startGame() {
  const table = tableNow();
  if (table !== 'vradia') {
    // Τραπέζι: ένα ολοκληρωμένο παιχνίδι, με δικούς του γύρους και δικό του φινάλε
    G.plan = [table]; G.planIdx = 0; G.finalDone = true;
    G.players.forEach((p) => { p.score = 0; p.stats = blankStats(); });
    G.lastRanks = {}; G.prevRanks = {};
    G.roundStartScores = Object.fromEntries(G.players.map((p) => [p.id, 0]));
    G.r = { type: table, n: 1, of: 1, table: true };
    return MG[table].start(G.r);
  }
  const plan = [];
  // Πρόγραμμα: συνολικά 5 / 8 / 12 γύροι, ανακατεμένοι από όσα παιχνίδια είναι ανοιχτά, χωρίς το ίδιο δύο φορές στη σειρά
  const eligibleTypes = G.mode === 'hot' ? TYPES.filter((t) => HOT_ROUNDS.has(t)) : TYPES;
  const types = eligibleTypes.filter((t) => G.settings.rounds[t]);
  // για δοκιμές: KF_FIXED_PLAN=quiz,draw,... ορίζει ακριβώς τη σειρά των γύρων
  const fixed = (process.env.KF_FIXED_PLAN || '').split(',').map((x) => x.trim()).filter((x) => eligibleTypes.includes(x));
  const target = { 1: 5, 2: 8, 3: 12 }[G.settings.perType] || 5;
  const pool = types.length ? types : eligibleTypes;
  while (plan.length < target) {
    const bag = shuffle(pool.slice());
    if (plan.length && bag[0] === plan[plan.length - 1] && bag.length > 1) bag.push(bag.shift());
    plan.push(...bag);
  }
  plan.length = target;
  G.plan = fixed.length ? fixed : plan;
  G.planIdx = -1; G.finalDone = false;
  G.players.forEach((p) => { p.score = 0; p.stats = blankStats(); });
  G.lastRanks = {}; G.prevRanks = {};
  nextRound();
}

function nextRound() {
  G.planIdx++;
  const hasFinal = G.settings.final !== false;
  const total = G.plan.length + (hasFinal ? 1 : 0);
  G.roundStartScores = Object.fromEntries(G.players.map((p) => [p.id, p.score]));
  if (G.planIdx >= G.plan.length) {
    if (hasFinal && !G.finalDone) {
      G.finalDone = true;
      G.r = { type: 'final', n: total, of: total };
      return setPhase('intro', D('fn_intro'));
    }
    return finalPhase();
  }
  const type = G.plan[G.planIdx];
  G.r = { type, n: G.planIdx + 1, of: total };
  setPhase('intro', D('intro'));
}

function beginRound() {
  const r = G.r;
  if (MG[r.type]) return MG[r.type].start(r);
  if (r.type === 'xafies') {
    const pair = takeContent('xafies', bank('xafies'));
    const cand = G.players.filter((p) => p.kind && live(p));
    let pool = cand.filter((p) => p.id !== G.lastSnitch);
    if (!pool.length) pool = cand;
    const snitch = pick(pool) || cand[0];
    r.real = pair[0]; r.fake = pair[1]; r.snitch = snitch ? snitch.id : null; G.lastSnitch = r.snitch;
    r.answers = {}; r.votes = {};
    setPhase('answer', D('answer_xafies'));
  } else if (r.type === 'paroimies') {
    const pr = takeContent('paroimies', bank('paroimies'));
    r.start = pr[0]; r.real = pr[1]; r.answers = {};
    setPhase('answer', D('answer_paroimies'));
  } else if (r.type === 'koutso') {
    r.prompt = takeCustom('koutso') || takeContent('koutso', bank('koutso')); r.answers = {};
    setPhase('answer', D('answer_koutso'));
  } else if (r.type === 'final') {
    const f = takeContent('final', bank('final'));
    r.prompt = f[0]; r.panteli = f[1]; r.answers = {};
    // Ο κρυφός Παντελής: ένας τυχαίος παίκτης γράφει (επιπλέον) την απάντηση «του Παντελή»
    const cand = G.players.filter((p) => p.kind && live(p));
    r.ghost = cand.length >= 3 ? pick(cand).id : null; r.ghostText = null;
    setPhase('answer', D('answer_final'));
  } else if (r.type === 'diki') {
    r.charge = takeCustom('diki') || takeContent('diki', bank('diki'));
    const pens = CONTENT.diki.penalties[G.mode] && CONTENT.diki.penalties[G.mode].length ? CONTENT.diki.penalties[G.mode] : CONTENT.diki.penalties.normal;
    r.penalty = takeContent('pen', pens);
    r.chargeVotes = {}; r.texts = {}; r.lineVotes = {}; r.witnesses = [];
    setPhase('dk_charge', D('dk_charge'));
  }
}

function addPts(id, n) { const p = byId(id); if (p && n) p.score += n; }

function advance() {
  const r = G.r;
  if (MGP[G.phase]) return MGP[G.phase].next(r);
  switch (G.phase) {
    case 'intro': return beginRound();
    case 'answer':
      if (r.type === 'xafies') return setPhase('xf_reveal', D('xf_reveal'));
      if (r.type === 'paroimies') return buildDuels();
      if (r.type === 'koutso') return buildGossip();
      if (r.type === 'final') return buildThrow();
      return;
    case 'xf_reveal': return setPhase('xf_vote', D('xf_vote'));
    case 'xf_vote': return unmask();
    case 'xf_unmask': return scoresPhase();
    case 'pr_duel': return duelResult();
    case 'pr_result':
      r.duelIdx++;
      if (r.duelIdx < r.duels.length) return setPhase('pr_duel', D('pr_duel'));
      return scoresPhase();
    case 'dk_charge': return pickAccused();
    case 'dk_write': return dkLines();
    case 'dk_vote': return dkVerdict();
    case 'dk_result': return scoresPhase();
    case 'ks_guess': return gossipReveal();
    case 'ks_reveal':
      r.gIdx++;
      if (r.gIdx < r.gossip.length) { r.guesses = {}; return setPhase('ks_guess', D('ks_guess')); }
      return scoresPhase();
    case 'fn_throw': return feastReveal();
    case 'fn_reveal': return scoresPhase();
    case 'scores': return TB5.giftTime() ? TB5.startGifts(nextRound) : nextRound();
    default: return;
  }
}

// Χαφιές
function unmask() {
  const r = G.r;
  const tally = {};
  Object.values(r.votes).forEach((t) => { tally[t] = (tally[t] || 0) + 1; });
  Object.entries(tally).forEach(([id, n]) => { const p = byId(id); if (p) p.stats.suspected += n; });
  const sn = r.snitch;
  const top = Math.max(0, ...Object.values(tally));
  const snVotes = tally[sn] || 0;
  const leaders = Object.keys(tally).filter((k) => tally[k] === top);
  r.caught = snVotes > 0 && snVotes === top && leaders.length === 1;
  r.catchers = Object.keys(r.votes).filter((v) => r.votes[v] === sn);
  r.tally = tally;
  r.catchers.forEach((id) => addPts(id, PTS.xfCatch));
  if (!r.caught) addPts(sn, PTS.xfEscape);
  setPhase('xf_unmask', D('xf_unmask'));
}

// Παροιμίες
function buildDuels() {
  const r = G.r;
  let list = shuffle(Object.entries(r.answers).map(([id, text]) => ({ id, text })));
  if (list.length % 2 === 1) list.push({ id: null, text: r.real });
  r.duels = [];
  for (let i = 0; i + 1 < list.length; i += 2) r.duels.push({ a: list[i], b: list[i + 1], votes: {} });
  r.duelIdx = 0;
  if (!r.duels.length) return scoresPhase();
  setPhase('pr_duel', D('pr_duel'));
}
function duelEligible(d) { return G.players.filter((p) => p.kind && live(p) && p.id !== d.a.id && p.id !== d.b.id); }
function duelResult() {
  const r = G.r; const d = r.duels[r.duelIdx];
  const va = Object.values(d.votes).filter((x) => x === 'a').length;
  const vb = Object.values(d.votes).filter((x) => x === 'b').length;
  d.va = va; d.vb = vb;
  const tot = va + vb;
  d.skoupa = tot >= 2 && (va === 0 || vb === 0) ? (va ? 'a' : 'b') : null;
  d.ptsA = va * PTS.prVote + (d.skoupa === 'a' ? PTS.prSkoupa : 0);
  d.ptsB = vb * PTS.prVote + (d.skoupa === 'b' ? PTS.prSkoupa : 0);
  if (d.a.id) { addPts(d.a.id, d.ptsA); byId(d.a.id) && (byId(d.a.id).stats.duelVotes += va); }
  if (d.b.id) { addPts(d.b.id, d.ptsB); byId(d.b.id) && (byId(d.b.id).stats.duelVotes += vb); }
  if (d.skoupa) { const w = d.skoupa === 'a' ? d.a.id : d.b.id; if (w && byId(w)) byId(w).stats.skoupes++; }
  setPhase('pr_result', D('pr_result'));
}

// Η Δίκη
function pickAccused() {
  const r = G.r;
  const tally = {};
  Object.values(r.chargeVotes).forEach((t) => { tally[t] = (tally[t] || 0) + 1; });
  const top = Math.max(0, ...Object.values(tally));
  let cands = Object.keys(tally).filter((k) => tally[k] === top && byId(k));
  if (!cands.length) cands = G.players.filter((p) => p.kind && live(p)).map((p) => p.id);
  r.accused = pick(cands);
  r.chargeTally = tally;
  r.chargeCount = tally[r.accused] || 0;
  const a = byId(r.accused); if (a) a.stats.accused++;
  // Μάρτυρες κατηγορίας: έως 3 τυχαίοι (όχι ο κατηγορούμενος). Γράφουν μια μαρτυρία· ο κατηγορούμενος γράφει δικαιολογία.
  const others = shuffle(G.players.filter((p) => p.kind && live(p) && p.id !== r.accused).map((p) => p.id));
  r.witnesses = others.slice(0, Math.min(3, others.length));
  setPhase('dk_write', D('dk_write'));
}
// Μετά το γράψιμο: κάρτες για ψήφο (μαρτυρίες + δικαιολογία), ανακατεμένες
function dkLines() {
  const r = G.r;
  const lines = [];
  r.witnesses.forEach((id) => { if (r.texts[id]) lines.push({ key: 'w' + lines.length, id, kind: 'witness', text: r.texts[id] }); });
  if (r.texts[r.accused]) lines.push({ key: 'x', id: r.accused, kind: 'excuse', text: r.texts[r.accused] });
  r.lines = shuffle(lines);
  r.lineVotes = {};
  if (r.lines.length >= 2) return setPhase('dk_vote', D('dk_vote'));
  dkVerdict();
}
function dkVerdict() {
  const r = G.r; const lines = r.lines || [];
  const cnt = {}; lines.forEach((l) => { cnt[l.key] = 0; });
  Object.values(r.lineVotes).forEach((k) => { if (cnt[k] !== undefined) cnt[k]++; });
  lines.forEach((l) => { l.votes = Object.keys(r.lineVotes).filter((v) => r.lineVotes[v] === l.key); addPts(l.id, cnt[l.key] * PTS.dkVote); });
  const ex = lines.find((l) => l.kind === 'excuse');
  const wit = lines.filter((l) => l.kind === 'witness');
  const best = Math.max(0, ...wit.map((l) => cnt[l.key]));
  // Αθώος αν η δικαιολογία πήρε τουλάχιστον όσες ψήφους η καλύτερη μαρτυρία (το ευεργέτημα της αμφιβολίας)
  r.guilty = !ex ? true : wit.length === 0 ? false : cnt[ex.key] < best;
  if (!r.guilty) addPts(r.accused, PTS.dkAcquit);
  else wit.filter((l) => cnt[l.key] === best && best > 0).forEach((l) => addPts(l.id, PTS.dkWitness));
  r.winKey = r.guilty ? (wit.filter((l) => cnt[l.key] === best && best > 0).map((l) => l.key)) : (ex ? [ex.key] : []);
  setPhase('dk_result', D('dk_result'));
}

// Κουτσομπολιό
function buildGossip() {
  const r = G.r;
  r.gossip = shuffle(Object.entries(r.answers).map(([id, text]) => ({ id, text }))).slice(0, 6); // ως 6, για να μην κουράζει
  r.gIdx = 0; r.guesses = {}; r.results = [];
  if (r.gossip.length < 2) return scoresPhase();
  setPhase('ks_guess', D('ks_guess'));
}
function gossipReveal() {
  const r = G.r; const g = r.gossip[r.gIdx];
  const right = [], wrong = [];
  Object.entries(r.guesses).forEach(([pid, t]) => {
    const p = byId(pid); if (!p) return;
    p.stats.ksTotal++;
    if (t === g.id) { right.push(pid); p.stats.ksRight++; addPts(pid, PTS.ksRight); } else wrong.push(pid);
  });
  addPts(g.id, wrong.length * PTS.ksFool);
  g.right = right; g.wrong = wrong; g.guesses = Object.assign({}, r.guesses);
  setPhase('ks_reveal', D('ks_reveal'));
}

// Το Γλέντι (τελικός): 3 πιάτα ο καθένας, μια κρυφή απάντηση του Παντελή, ΖΕΪΜΠΕΚΙΚΟ στην καλύτερη.
function buildThrow() {
  const r = G.r;
  const list = Object.entries(r.answers).map(([id, text]) => ({ id, text }));
  if (!list.length) return scoresPhase();
  list.push({ id: null, ghost: r.ghostText ? r.ghost : null, text: r.ghostText || r.panteli });
  r.entries = shuffle(list).map((e, i) => Object.assign(e, { key: 'e' + i }));
  r.plates = {};
  setPhase('fn_throw', D('fn_throw'));
}
const thrown = (r, pid) => Object.values(r.plates[pid] || {}).reduce((a, b) => a + b, 0);
function feastReveal() {
  const r = G.r;
  const tally = {};
  Object.values(r.plates).forEach((m) => Object.entries(m).forEach(([k, n]) => { tally[k] = (tally[k] || 0) + n; }));
  const res = r.entries.map((e) => ({ key: e.key, id: e.id, ghost: e.ghost || null, text: e.text, plates: tally[e.key] || 0 }));
  const top = Math.max(0, ...res.filter((e) => e.id).map((e) => e.plates));
  const zeibKeys = top > 0 ? res.filter((e) => e.id && e.plates === top).map((e) => e.key) : [];
  res.forEach((e) => { e.pts = e.id ? e.plates * PTS.fnPlate + (zeibKeys.includes(e.key) ? PTS.fnZeib : 0) : 0; if (e.id) addPts(e.id, e.pts); e.zeib = zeibKeys.includes(e.key); });
  const taste = {};
  Object.entries(r.plates).forEach(([pid, m]) => { const n = zeibKeys.reduce((a, k) => a + (m[k] || 0), 0); if (n) { taste[pid] = n * PTS.fnTaste; addPts(pid, taste[pid]); } });
  const pan = res.find((e) => !e.id);
  r.panteliWon = !!pan && pan.plates > top;
  r.panteliPlates = pan ? pan.plates : 0;
  r.ghostId = pan && pan.ghost ? pan.ghost : null;
  r.ghostPts = r.ghostId ? pan.plates * PTS.fnPlate : 0;
  if (r.ghostId && r.ghostPts) addPts(r.ghostId, r.ghostPts);
  // σειρά αποκάλυψης: από τα λιγότερα πιάτα στα περισσότερα, ο Παντελής πριν από τους ισόβαθμους
  r.results = shuffle(res).sort((a, b) => a.plates - b.plates || (a.id ? 1 : 0) - (b.id ? 1 : 0) || (a.zeib ? 1 : 0) - (b.zeib ? 1 : 0));
  r.zeib = r.results.filter((e) => e.zeib).map((e) => e.id);
  r.taste = taste;
  r.fooled = Object.entries(r.plates).filter(([, m]) => pan && m[pan.key]).map(([pid]) => pid);
  setPhase('fn_reveal', Math.round(5 + 2.4 * r.results.length + 9), true); // ο χρόνος ακολουθεί τα animations της TV
}

// Βαθμολογία / τέλος
function ranks() {
  const list = G.players.filter((p) => p.kind).slice().sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);
  const out = {}; let last = null, rank = 0;
  list.forEach((p, i) => { if (p.score !== last) { rank = i + 1; last = p.score; } out[p.id] = rank; });
  return out;
}
function scoresPhase() {
  G.prevRanks = G.lastRanks;
  G.lastRanks = ranks();
  setPhase('scores', D('scores'));
}
// ---------- Πρωτάθλημα της παρέας ----------
// Κάθε τελειωμένο παιχνίδι μετράει: 1ος 10, 2ος 6, 3ος 4, οι υπόλοιποι 2 για τη συμμετοχή.
// Οι παίκτες αναγνωρίζονται από το όνομα (χωρίς τόνους/κεφαλαία). Στο σπίτι μένει στη μνήμη για πάντα.
const LEAGUE_PTS = [10, 6, 4];
const leagueKey = (n) => String(n || '').toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
function recordLeague() {
  const L = G.league; if (!L) return; const ps = G.players.filter((p) => p.kind && p.name);
  if (ps.length < 2) return;
  G.leagueDelta = {};
  ps.forEach((p) => {
    const k = leagueKey(p.name); if (!k) return; const rk = G.lastRanks[p.id] || ps.length;
    const e = (L[k] = L[k] || { name: p.name, games: 0, wins: 0, pod: 0, pts: 0, best: 0, aw: 0 });
    const lp = LEAGUE_PTS[rk - 1] || 2;
    e.name = p.name; e.kind = p.kind; e.color = p.color; e.gender = p.gender; e.games++; e.pts += lp;
    if (rk === 1) e.wins++; if (rk <= 3) e.pod++; e.best = Math.max(e.best || 0, p.score); e.last = now();
    e.aw += (G.awards || []).filter((a) => a.id === p.id).length;
    G.leagueDelta[k] = lp;
  });
  saveMemory();
}
function leagueTable() {
  return Object.entries(G.league || {}).map(([k, e]) => Object.assign({ k }, e)).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.games - b.games).slice(0, 20);
}

function finalPhase() {
  G.lastRanks = ranks();
  const ps = G.players.filter((p) => p.kind);
  const best = (f) => { let b = null; ps.forEach((p) => { if (f(p) > 0 && (!b || f(p) > f(b))) b = p; }); return b; };
  const aw = (G.r && Array.isArray(G.r.awards) ? G.r.awards : []).filter((a) => byId(a.id));
  { const os = G.ordStats || {}; const top = (k) => ps.filter((p) => os[p.id] && os[p.id][k] > 0).sort((a, b) => os[b.id][k] - os[a.id][k])[0];
    const sv = top('done'); const sp = top('caught'); const ins = [];
    if (sv) ins.push({ key: 'servitoros', id: sv.id, n: os[sv.id].done }); if (sp && sp !== sv) ins.push({ key: 'ordspy', id: sp.id, n: os[sp.id].caught });
    aw.splice(Math.min(1, aw.length), 0, ...ins.slice(0, 1)); if (ins[1] && aw.length < 3) aw.push(ins[1]); }
  const sus = best((p) => p.stats.suspected); if (sus) aw.push({ key: 'suspect', id: sus.id, n: sus.stats.suspected });
  const ks = best((p) => p.stats.ksRight); if (ks) aw.push({ key: 'gossip', id: ks.id, n: ks.stats.ksRight, of: ks.stats.ksTotal });
  const acc = best((p) => p.stats.accused); if (acc) aw.push({ key: 'accused', id: acc.id, n: acc.stats.accused });
  const extra = [['poet', 'duelVotes'], ['brain', 'quizRight'], ['liar', 'fooled'], ['artist', 'drawGot'], ['sheep', 'sheep']];
  for (const [key, st] of extra) { if (aw.length >= 3) break; const b = best((p) => p.stats[st] || 0); if (b) aw.push({ key, id: b.id, n: b.stats[st] }); }
  G.awards = aw.slice(0, 3);
  recordLeague();
  setPhase('final', 0);
}

// ---------- tick ----------
function eachRoom(fn) {
  for (const room of [...ROOMS.values()]) { use(room); try { fn(room); } catch (e) { console.error('Σφάλμα στο δωμάτιο', room.G && room.G.code, e); } }
}
// setTimeout που ξέρει σε ποιο δωμάτιο ανήκει
function inRoomLater(fn, ms) {
  const room = CUR;
  return setTimeout(() => { if (room && ROOMS.get(room.G.code) === room) { use(room); fn(); } }, ms);
}
setInterval(() => eachRoom(() => {
  if (G.paused || !G.deadline) return;
  if (now() >= G.deadline) {
    G.deadline = 0;
    try { advance(); } catch (e) { console.error('Σφάλμα στη φάση', G.phase, e); try { scoresPhase(); } catch (e2) {} }
  }
}), 200);
process.on('uncaughtException', (e) => { console.error('Απρόσμενο σφάλμα (το παιχνίδι συνεχίζει):', e); });
process.on('unhandledRejection', (e) => { console.error('Απρόσμενο σφάλμα (το παιχνίδι συνεχίζει):', e); });

// Στο Γλέντι ο κρυφός Παντελής μετράει «έτοιμος» μόνο όταν γράψει και τις δύο απαντήσεις.
const ghostPending = (r, id) => r.type === 'final' && r.ghost === id && !r.ghostText;
const answeredIds = (r) => Object.keys(r.answers).filter((id) => !ghostPending(r, id));
// «Πάμε παρακάτω»: σε συζήτηση και ψηφοφορίες, αν τα 2/3 της παρέας το πατήσουν, ο χρόνος κόβεται.
const SKIPPABLE = ['xf_reveal', 'xf_vote', 'pr_duel', 'dk_charge', 'dk_vote', 'ks_guess', 'fn_throw', 'lr_pick', 'dr_draw'].concat(TBX.SKIPPABLE);
const skipNeed = () => { const n = G.players.filter((p) => p.kind && live(p)).length; return Math.max(2, Math.ceil(n * 2 / 3)); };
function skipInfo() {
  if (!SKIPPABLE.includes(G.phase) || !G.deadline || G.paused) return null;
  const sv = G.skipVotes && G.skipVotes.seq === G.seq ? G.skipVotes.ids : [];
  const ids = sv.filter((id) => byId(id) && live(byId(id)));
  return { n: ids.length, need: skipNeed(), ids, done: G.skipped === G.seq };
}
// Όταν όλοι οι συνδεδεμένοι έχουν απαντήσει, συνεχίζουμε νωρίτερα.
function maybeAllDone() {
  const r = G.r; if (!r) return;
  const act = G.players.filter((p) => p.kind && live(p));
  let need = [], have = [];
  if (G.phase === 'answer') { need = act; have = answeredIds(r); }
  else if (G.phase === 'xf_vote') { need = act; have = Object.keys(r.votes); }
  else if (G.phase === 'pr_duel') { const d = r.duels[r.duelIdx]; need = duelEligible(d); have = Object.keys(d.votes); }
  else if (G.phase === 'dk_charge') { need = act; have = Object.keys(r.chargeVotes); }
  else if (G.phase === 'dk_write') { need = act.filter((p) => p.id === r.accused || r.witnesses.includes(p.id)); have = Object.keys(r.texts); }
  else if (G.phase === 'dk_vote') { need = act.filter((p) => p.id !== r.accused); have = Object.keys(r.lineVotes); }
  else if (G.phase === 'ks_guess') { const g = r.gossip[r.gIdx]; need = act.filter((p) => p.id !== g.id); have = Object.keys(r.guesses); }
  else if (G.phase === 'fn_throw') { need = act; have = act.filter((p) => thrown(r, p.id) >= 3).map((p) => p.id); }
  else if (MGP[G.phase] && MGP[G.phase].need) { const x = MGP[G.phase].need(r, act); need = x.need; have = x.have; }
  else return;
  const structural = ['pr_duel', 'ks_guess', 'dk_vote', 'dk_write'].includes(G.phase) || !!(MGP[G.phase] && MGP[G.phase].structural);
  if ((need.length || structural) && need.every((p) => have.includes(p.id)) && !G.paused) {
    const left = G.deadline - now();
    if (left > 1600) { G.deadline = now() + 1500; G.allDone = G.seq; broadcast(); }
  }
}

// ---------- views ----------
function chairState(p) {
  if (!p.connected) return 'out';
  const r = G.r;
  const ph = G.phase;
  const s = (done) => (done ? 'done' : 'typing');
  if (!r) return 'seated';
  if (MGP[ph] && MGP[ph].chair) return MGP[ph].chair(r, p, s);
  if (ph === 'answer') return s(r.answers[p.id] !== undefined && !ghostPending(r, p.id));
  if (ph === 'xf_vote') return s(r.votes[p.id] !== undefined);
  if (ph === 'dk_charge') return s(r.chargeVotes[p.id] !== undefined);
  if (ph === 'dk_write') return p.id === r.accused || r.witnesses.includes(p.id) ? s(r.texts[p.id] !== undefined) : 'seated';
  if (ph === 'dk_vote') return p.id === r.accused ? 'seated' : s(r.lineVotes[p.id] !== undefined);
  if (ph === 'pr_duel') { const d = r.duels[r.duelIdx]; return p.id === d.a.id || p.id === d.b.id ? 'seated' : s(d.votes[p.id] !== undefined); }
  if (ph === 'ks_guess') { const g = r.gossip[r.gIdx]; return p.id === g.id ? 'seated' : s(r.guesses[p.id] !== undefined); }
  if (ph === 'fn_throw') return s(thrown(r, p.id) >= 3);
  return 'seated';
}

function common() {
  const left = G.paused ? G.pausedLeft : (G.deadline ? Math.max(0, G.deadline - now()) : 0);
  return {
    seq: G.seq, code: G.code, mode: G.mode, phase: G.phase, paused: G.paused, table: tableNow(), minPlayers: minNow(), hold: TBX.HOLD.includes(G.phase),
    left, total: G.total, serverNow: now(), allDone: G.allDone === G.seq, calm: !!G.settings.calm, xmas: xmasNow(), orders: ordersOn(), custom: (G.custom || []).length, audience: (G.audience || []).length, maxPlayers: Math.min(MAX_PLAYERS, G.settings.maxPlayers || MAX_PLAYERS),
    round: G.r ? { type: G.r.type, n: G.r.n, of: G.r.of } : null, skip: skipInfo(), crown: crownId(),
    players: G.players.filter((p) => p.kind).map((p) => Object.assign(pub(p), { state: chairState(p), rank: G.lastRanks[p.id] || 0 }))
  };
}

// Ερωτήσεις με {αρσενικό|θηλυκό}: ο καθένας στο κινητό του βλέπει τη δική του μορφή, η κατηγορία ακολουθεί τον κατηγορούμενο.
function genderize(p, me) {
  const acc = G.r && G.r.accused ? byId(G.r.accused) : null;
  for (const k of ['prompt', 'question', 'charge']) if (typeof p[k] === 'string') p[k] = gx(p[k], k === 'charge' ? acc : me);
}
function hostView() {
  const v = common();
  v.hotRounds = Array.from(HOT_ROUNDS);
  v.hotTables = Object.keys(TBX.INFO).filter((t) => TBX.INFO[t].hot);
  v.joinUrl = joinBase() + '/?r=' + G.code.split('').map((c) => TO_LATIN[c] || c).join('');
  v.joinBase = joinBase();
  v.settings = G.settings;
  v.multi = MULTI;
  v.botsOn = BOTS.on;
  v.league = leagueTable(); v.leagueDelta = G.phase === 'final' ? G.leagueDelta || {} : {};
  v.memory = MULTI ? null : Object.values(G.used).reduce((a, x) => a + (Array.isArray(x) ? x.length : 0), 0);
  v.toast = G.toast && G.toast.until > now() ? Object.assign({ ms: G.toast.until - now() }, G.toast) : null;
  const r = G.r; const ph = G.phase; const p = {};
  if (r) {
    if (MGP[ph] && MGP[ph].host) MGP[ph].host(r, p);
    if (r.type === 'xafies') {
      p.question = r.real;
      if (['xf_reveal', 'xf_vote', 'xf_unmask'].includes(ph)) {
        if (!r.order) r.order = shuffle(Object.keys(r.answers));
        p.answers = r.order.map((id) => ({ id, text: r.answers[id] }));
      }
      if (ph === 'xf_vote') { p.votes = {}; Object.entries(r.votes).forEach(([v, t]) => { (p.votes[t] = p.votes[t] || []).push(v); }); p.voted = Object.keys(r.votes); }
      if (ph === 'xf_unmask') Object.assign(p, { snitch: r.snitch, fake: r.fake, caught: r.caught, catchers: r.catchers, tally: r.tally, snitchAnswer: r.answers[r.snitch] || '', pts: r.caught ? PTS.xfCatch : PTS.xfEscape });
    }
    if (r.type === 'paroimies') {
      p.start = r.start;
      if (ph === 'pr_duel' || ph === 'pr_result') {
        const d = r.duels[r.duelIdx];
        p.idx = r.duelIdx + 1; p.count = r.duels.length;
        p.a = { text: d.a.text }; p.b = { text: d.b.text };
        p.va = Object.values(d.votes).filter((x) => x === 'a').length;
        p.vb = Object.values(d.votes).filter((x) => x === 'b').length;
        p.eligible = duelEligible(d).length;
        if (ph === 'pr_result') Object.assign(p, { authorA: d.a.id, authorB: d.b.id, ptsA: d.ptsA, ptsB: d.ptsB, skoupa: d.skoupa });
      }
    }
    if (r.type === 'diki') {
      p.charge = r.charge;
      if (ph === 'dk_charge') p.voted = Object.keys(r.chargeVotes);
      if (['dk_write', 'dk_vote', 'dk_result'].includes(ph)) { p.accused = r.accused; p.chargeCount = r.chargeCount; p.witnesses = r.witnesses; }
      if (ph === 'dk_write') p.written = Object.keys(r.texts);
      if (ph === 'dk_vote') { p.lines = r.lines.map((l) => ({ key: l.key, kind: l.kind, text: l.text })); p.voted = Object.keys(r.lineVotes); }
      if (ph === 'dk_result') Object.assign(p, { lines: r.lines.map((l) => ({ key: l.key, kind: l.kind, text: l.text, id: l.id, votes: l.votes || [] })), guilty: r.guilty, penalty: r.penalty, win: r.winKey || [], acquitPts: PTS.dkAcquit, votePts: PTS.dkVote, witnessPts: PTS.dkWitness });
    }
    if (r.type === 'koutso') {
      p.prompt = r.prompt;
      if (ph === 'ks_guess' || ph === 'ks_reveal') {
        const g = r.gossip[r.gIdx];
        p.idx = r.gIdx + 1; p.count = r.gossip.length; p.text = g.text;
        p.guessed = Object.keys(r.guesses);
        if (ph === 'ks_reveal') Object.assign(p, { author: g.id, right: g.right, wrong: g.wrong, guesses: g.guesses, fooledPts: g.wrong.length * PTS.ksFool });
      }
    }
    if (r.type === 'final') {
      p.prompt = r.prompt;
      if (ph === 'fn_throw') { p.entries = r.entries.map((e) => ({ key: e.key, text: e.text })); p.done = G.players.filter((x) => thrown(r, x.id) >= 3).map((x) => x.id); }
      if (ph === 'fn_reveal') Object.assign(p, { results: r.results.map((e) => ({ text: e.text, id: e.id, plates: e.plates, pts: e.pts, zeib: e.zeib })), zeib: r.zeib, taste: r.taste, panteliWon: r.panteliWon, panteliPlates: r.panteliPlates, ghost: r.ghostId, ghostPts: r.ghostPts, fooled: r.fooled, step: 2.4, zeibPts: PTS.fnZeib, plateVal: PTS.fnPlate });
    }
    if (ph === 'answer') { p.done = answeredIds(r); if (r.type === 'paroimies') p.prompt = r.start; }
  }
  if (ph === 'scores' || ph === 'final') {
    p.standings = G.players.filter((x) => x.kind).map((x) => ({ id: x.id, score: x.score, delta: x.score - (G.roundStartScores[x.id] || 0), rank: G.lastRanks[x.id] || 0, prev: (G.prevRanks || {})[x.id] || 0 })).sort((a, b) => a.rank - b.rank || b.score - a.score);
  }
  if (ph === 'final') p.awards = G.awards;
  genderize(p, null);
  v.p = p;
  return v;
}

// ---------- Οι Παραγγελιές του Παντελή ----------
// Κάθε παίκτης έχει μια κρυφή «παραγγελία» στον πραγματικό κόσμο (π.χ. «Κάνε κάποιον να πει "Παναγία μου"»).
// «Έγινε!» → +300 και φαίνεται στην TV. Αν κάποιος σε καταλάβει πρώτα («Σε έπιασα!») παίρνει αυτός +200.
// Λάθος κατηγορία: −100 και 45″ αναμονή. Μετά από κάθε παραγγελία, η επόμενη έρχεται σε 60″.
const ORD = { done: 300, catch: 200, wrong: 100, cool: 60000, wcool: 45000 };
const NOT_GAME = ['title', 'tables', 'setup', 'lobby', 'final'];
const ordersOn = () => G.settings.orders !== false;
function ordFor(me) {
  if (!ordersOn() || !me.kind || NOT_GAME.includes(G.phase)) return null;
  G.orders = G.orders || {}; let o = G.orders[me.id];
  if (!o || (!o.text && o.until <= now())) {
    const bank = CONTENT.orders[G.mode === 'hot' ? 'hot' : 'normal'].concat(xmasNow() ? CONTENT.xmasOrders[G.mode === 'hot' ? 'hot' : 'normal'] : []);
    const seen = (G.ordSeen = G.ordSeen || {}); const used = new Set(Object.values(G.orders).map((x) => x.text).filter(Boolean));
    let opts = bank.filter((t) => !used.has(t) && !(seen[me.id] || []).includes(t)); if (!opts.length) opts = bank.filter((t) => !used.has(t)); if (!opts.length) opts = bank;
    o = G.orders[me.id] = { text: pick(opts), at: now() }; (seen[me.id] = seen[me.id] || []).push(o.text);
  }
  return o;
}
function ordAct(me, t, b) {
  const o = ordFor(me); G.ordStats = G.ordStats || {}; const st = (id, k) => { const x = (G.ordStats[id] = G.ordStats[id] || { done: 0, caught: 0 }); x[k]++; };
  if (t === 'odone') {
    if (!o || !o.text) return [409, { error: 'Δεν έχεις παραγγελία τώρα.' }];
    addPts(me.id, ORD.done); st(me.id, 'done'); fx({ type: 'order', kind: 'done', id: me.id, text: o.text, pts: ORD.done });
    G.orders[me.id] = { until: now() + ORD.cool }; broadcast(); return [200, { ok: true }];
  }
  if (t === 'ocatch') {
    const tg = byId(b.target); if (!tg || !tg.kind || tg.id === me.id) return [400, {}];
    G.ocool = G.ocool || {}; if ((G.ocool[me.id] || 0) > now()) return [429, { error: `Περίμενε ${Math.ceil((G.ocool[me.id] - now()) / 1000)}″ πριν ξανακατηγορήσεις.` }];
    const to = G.orders && G.orders[tg.id];
    if (to && to.text) {
      addPts(me.id, ORD.catch); st(me.id, 'caught'); fx({ type: 'order', kind: 'caught', id: tg.id, by: me.id, text: to.text, pts: ORD.catch });
      G.orders[tg.id] = { until: now() + ORD.cool }; broadcast(); return [200, { ok: true, hit: true, text: to.text }];
    }
    addPts(me.id, -ORD.wrong); G.ocool[me.id] = now() + ORD.wcool; broadcast(); return [200, { ok: true, hit: false }];
  }
  return null;
}

function playerView(me) {
  const v = common();
  v.me = Object.assign(pub(me), { rank: G.lastRanks[me.id] || 0, state: chairState(me), takenColors: G.players.filter((x) => x.kind && x.id !== me.id).map((x) => x.color), crown: !!me.kind && crownId() === me.id });
  v.count = G.players.filter((p) => p.kind).length;
  if (G.phase === 'final' && G.leagueDelta) { const k = leagueKey(me.name); const t = leagueTable(); const i = t.findIndex((e) => e.k === k); if (i >= 0 && G.leagueDelta[k]) v.leagueMe = { rank: i + 1, pts: t[i].pts, delta: G.leagueDelta[k] }; }
  { const o = ordFor(me); if (o) v.order = o.text ? { text: o.text } : { wait: Math.ceil((o.until - now()) / 1000) }; if (v.order && G.ocool && G.ocool[me.id] > now()) v.order.cool = Math.ceil((G.ocool[me.id] - now()) / 1000); }
  const r = G.r; const ph = G.phase; const p = {};
  const delta = me.score - (G.roundStartScores[me.id] || 0);
  if (r) {
    if (MGP[ph] && MGP[ph].player) MGP[ph].player(r, p, me, delta);
    if (ph === 'answer') {
      p.done = r.answers[me.id] !== undefined; p.mine = r.answers[me.id] || '';
      p.waiting = G.players.filter((x) => x.kind && live(x) && (r.answers[x.id] === undefined || ghostPending(r, x.id)) && x.id !== me.id).map((x) => x.id);
      if (r.type === 'xafies') { p.prompt = me.id === r.snitch ? r.fake : r.real; p.max = 40; }
      if (r.type === 'paroimies') { p.prompt = r.start; p.max = 60; }
      if (r.type === 'koutso') { p.prompt = r.prompt; p.max = 60; }
      if (r.type === 'final') { p.prompt = r.prompt; p.max = 60; if (ghostPending(r, me.id) && r.answers[me.id] !== undefined) { p.ghostStep = true; p.done = false; } }
    }
    if (ph === 'fn_throw') {
      const mine = r.plates[me.id] || {};
      Object.assign(p, { prompt: r.prompt, entries: r.entries.map((e) => ({ key: e.key, text: e.text, mine: e.id === me.id || (!!e.ghost && e.ghost === me.id), n: mine[e.key] || 0 })), left: 3 - thrown(r, me.id) });
    }
    if (ph === 'fn_reveal') {
      const mineE = r.results.find((e) => e.id === me.id);
      Object.assign(p, { wasGhost: r.ghostId === me.id, ghostPts: r.ghostId === me.id ? r.ghostPts : 0, myPlates: mineE ? mineE.plates : 0, myPts: (mineE ? mineE.pts : 0) + (r.taste[me.id] || 0) + (r.ghostId === me.id ? r.ghostPts : 0), zeib: r.zeib.includes(me.id), taste: r.taste[me.id] || 0, fooled: r.fooled.includes(me.id), duration: G.total });
    }
    if (ph === 'xf_vote') p.mine = r.votes[me.id] || null;
    if (ph === 'xf_unmask') Object.assign(p, { snitch: r.snitch, isSnitch: me.id === r.snitch, caught: r.caught, right: r.votes[me.id] === r.snitch, voted: r.votes[me.id] || null, delta: me.id === r.snitch ? (r.caught ? 0 : PTS.xfEscape) : (r.votes[me.id] === r.snitch ? PTS.xfCatch : 0), catchers: r.catchers.length, voters: Object.keys(r.votes).length });
    if (ph === 'pr_duel' || ph === 'pr_result') {
      const d = r.duels[r.duelIdx];
      Object.assign(p, { start: r.start, a: d.a.text, b: d.b.text, idx: r.duelIdx + 1, count: r.duels.length, mine: d.votes[me.id] || null, isAuthor: d.a.id === me.id ? 'a' : d.b.id === me.id ? 'b' : null });
      if (ph === 'pr_result') Object.assign(p, { va: d.va, vb: d.vb, skoupa: d.skoupa, myPts: d.a.id === me.id ? d.ptsA : d.b.id === me.id ? d.ptsB : 0 });
    }
    if (r.type === 'diki') {
      p.charge = r.charge;
      if (ph === 'dk_charge') p.mine = r.chargeVotes[me.id] || null;
      if (['dk_write', 'dk_vote', 'dk_result'].includes(ph)) { p.accused = r.accused; p.isAccused = r.accused === me.id; p.role = r.accused === me.id ? 'accused' : r.witnesses.includes(me.id) ? 'witness' : 'jury'; }
      if (ph === 'dk_write') {
        p.done = r.texts[me.id] !== undefined; p.mine = r.texts[me.id] || null; p.max = 100;
        const ac = byId(r.accused) || { name: '?', gender: 'm' }; const f = ac.gender === 'f';
        if (p.role === 'accused') p.prompt = 'Κατηγορείσαι ότι ' + r.charge + ' Γράψε τη δικαιολογία σου!';
        else if (p.role === 'witness') { const keepN = /^[αεηιουωάέήίόύώκπτξψ]/i.test(ac.name.normalize('NFC')) || /^(γκ|μπ|ντ|τσ|τζ)/i.test(ac.name); p.prompt = 'Τι είδες ' + (f ? (keepN ? 'την ' : 'τη ') : 'τον ') + ac.name + ' να κάνει; «' + gx(r.charge, ac).replace(/\.$/, '') + '»'; }
      }
      if (ph === 'dk_vote') { p.lines = r.lines.map((l) => ({ key: l.key, kind: l.kind, text: l.text, own: l.id === me.id })); p.mine = r.lineVotes[me.id] || null; }
      if (ph === 'dk_result') {
        const own = (r.lines || []).find((l) => l.id === me.id);
        const delta = (own ? (own.votes || []).length * PTS.dkVote : 0) + (r.accused === me.id && !r.guilty ? PTS.dkAcquit : 0) + (own && own.kind === 'witness' && r.guilty && (r.winKey || []).includes(own.key) ? PTS.dkWitness : 0);
        Object.assign(p, { guilty: r.guilty, penalty: r.penalty, delta });
      }
    }
    if (r.type === 'koutso' && (ph === 'ks_guess' || ph === 'ks_reveal')) {
      const g = r.gossip[r.gIdx];
      Object.assign(p, { prompt: r.prompt, text: g.text, idx: r.gIdx + 1, count: r.gossip.length, isAuthor: g.id === me.id, mine: r.guesses[me.id] || null });
      if (ph === 'ks_reveal') Object.assign(p, { author: g.id, right: g.guesses[me.id] === g.id, fooled: g.wrong.length, delta: g.id === me.id ? g.wrong.length * PTS.ksFool : (g.guesses[me.id] === g.id ? PTS.ksRight : 0), guessed: !!g.guesses[me.id] });
    }
  }
  if (ph === 'scores' || ph === 'final') { p.delta = delta; p.rank = G.lastRanks[me.id] || 0; p.prev = (G.prevRanks || {})[me.id] || 0; }
  if (ph === 'final') {
    const aw = (G.awards || []).find((a) => a.id === me.id); p.award = aw || null;
    const order = G.players.filter((x) => x.kind).sort((a, b) => b.score - a.score);
    p.leader = order[0] ? order[0].id : null; p.second = order[1] ? order[1].id : null;
  }
  genderize(p, me);
  v.p = p;
  return v;
}

// ---------- SSE ----------
// Οι συνδέσεις κάθε δωματίου: room.clients = {res, role, pid}
function send(c, event, data) { try { c.res.write('event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n'); } catch (e) {} }
function broadcast() {
  const room = CUR;
  if (!room || room.bTimer) return;
  room.bTimer = setImmediate(() => {
    room.bTimer = null;
    if (ROOMS.get(room.G.code) !== room) return;
    use(room);
    const hv = hostView();
    for (const c of room.clients) {
      if (c.role === 'host') send(c, 'state', hv);
      else { const me = byId(c.pid); if (me) send(c, 'state', playerView(me)); else send(c, 'gone', {}); }
    }
  });
}
function fx(data) { if (!CUR) return; for (const c of CUR.clients) if (c.role === 'host') send(c, 'fx', data); }
setInterval(() => { for (const room of ROOMS.values()) for (const c of room.clients) { try { c.res.write('event: ping\ndata: {}\n\n'); } catch (e) {} } }, 8000);

// Κινητά που σώπασαν (κλειστή οθόνη, χαμένο Wi-Fi): η θέση μένει, η καρέκλα δείχνει «εκτός».
setInterval(() => eachRoom((room) => {
  const t = now();
  for (const p of G.players) {
    if (p.connected && t - (p.lastHb || p.lastSeen) > HB_TIMEOUT) {
      for (const c of [...room.clients]) if (c.pid === p.id) { room.clients.delete(c); try { c.res.end(); } catch (e) {} }
      setConnected(p, false);
    }
  }
}), 2000);

// Αποσυνδέσεις: η θέση κρατιέται 10′. Στο λόμπι, μετά από 10′ η θέση ελευθερώνεται.
setInterval(() => eachRoom((room) => {
  const t = now(); let changed = false;
  G.players = G.players.filter((p) => {
    if (!p.connected && t - p.lastSeen > SEAT_HOLD_MS && (['lobby', 'title', 'tables', 'setup'].includes(G.phase) || !p.kind)) { changed = true; return false; }
    if (!p.kind && !p.connected && t - p.lastSeen > 3 * 60 * 1000) { changed = true; return false; } // μπήκε αλλά δεν κάθισε ποτέ
    return true;
  });
  if (changed) broadcast();
  // Online: δωμάτιο χωρίς κανέναν για 3 ώρες σβήνεται (μαζί με ονόματα και απαντήσεις)
  if (room.clients.size) room.lastActive = t;
  else if (MULTI && t - room.lastActive > ROOM_IDLE_MS) dropRoom(room);
}), 30000);

function setConnected(p, on) {
  const was = p.connected;
  p.connected = on; p.lastSeen = now();
  if (was && !on && p.kind && !['title', 'tables', 'setup', 'lobby'].includes(G.phase)) { G.toast = { kind: 'out', id: p.id, until: now() + 6000 }; }
  if (!was && on && p.kind && G.toast && G.toast.id === p.id) { G.toast = { kind: 'back', id: p.id, until: now() + 3000 }; }
  if (was !== on) { broadcast(); maybeAllDone(); }
}

// ---------- HTTP ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4' };
function serveFile(res, file) {
  const fp = path.join(PUB, file);
  if (!fp.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(fp, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': /\.woff2$/.test(fp) ? 'max-age=604800' : 'no-cache' });
    res.end(buf);
  });
}
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function body(req) {
  return new Promise((ok) => { let b = ''; req.setEncoding('utf8'); req.on('data', (c) => { b += c; if (b.length > 20000) req.destroy(); }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { ok({}); } }); });
}
function isLocal(req) {
  const a = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  if (a === '127.0.0.1' || a === '::1') return true;
  const own = new Set(); const nets = os.networkInterfaces();
  for (const k of Object.keys(nets)) for (const n of nets[k] || []) own.add(n.address);
  return own.has(a); // ο ίδιος ο υπολογιστής, μέσω της IP του
}
function cookies(req) { const o = {}; (req.headers.cookie || '').split(';').forEach((kv) => { const i = kv.indexOf('='); if (i > 0) try { o[kv.slice(0, i).trim()] = decodeURIComponent(kv.slice(i + 1).trim()); } catch (e) {} }); return o; }
// Ποιος ελέγχει την τηλεόραση ενός δωματίου: στο σπίτι ο ίδιος ο υπολογιστής (ή όποιος έχει το κλειδί),
// online όποιος άνοιξε το δωμάτιο (το κλειδί ταξιδεύει στη διεύθυνση της TV).
function isHostOf(req, url, room) {
  if (!room) return false;
  const key = url.searchParams.get('key');
  if (MULTI) return key === room.key;
  return isLocal(req) || key === room.key || cookies(req).kf_host === room.key;
}
const hostRoomOf = (url) => (MULTI ? roomByCode(url.searchParams.get('room')) : HOME);
const latin = (code) => code.split('').map((c) => TO_LATIN[c] || c).join('');

// Ενέργειες οικοδεσπότη: από την TV, ή από το κινητό με το στέμμα (μόνο όσες έχουν νόημα εκεί).
const BOTS = { on: process.env.KF_BOTS === '1' && !MULTI, kids: [], next: 0 };
function spawnBots(n) {
  const base = 'http://localhost:' + (process.env.PORT || 3000);
  const kid = require('child_process').spawn(process.execPath, [path.join(__dirname, 'tools', 'tablebots.mjs'), String(n), base, G.code, String(BOTS.next)], { cwd: __dirname, stdio: 'ignore' });
  BOTS.next += n; BOTS.kids.push(kid);
}
const killBots = () => { BOTS.kids.forEach((k) => { try { k.kill(); } catch (e) {} }); BOTS.kids = []; BOTS.next = 0; };
process.on('exit', killBots);
['SIGINT', 'SIGTERM'].forEach((sg) => process.on(sg, () => { killBots(); process.exit(0); }));
function hostAction(b) {
  const a = b.action;
  if (a === 'setup') setPhase('setup', 0);
  else if (a === 'tables' || a === 'title') {
    if (G.r || !['title', 'tables', 'setup', 'lobby'].includes(G.phase)) freshGame(true);
    setPhase(a, 0);
  }
  else if (a === 'table') {
    if (!TABLES.includes(b.table)) return [400, { error: 'Άγνωστο τραπέζι.' }];
    if (!['title', 'tables', 'setup', 'lobby'].includes(G.phase)) return [409, { error: 'not now' }];
    G.settings.table = b.table;
    setPhase(b.table === 'vradia' ? 'setup' : 'lobby', 0);
  }
  else if (a === 'bots') {
    // ρομπότ κατά παραγγελία (μόνο σε δοκιμή: KF_BOTS=1, το βάζει το tools/dokimi.mjs)
    if (!BOTS.on) return [403, { error: 'Τα ρομπότ ανοίγουν μόνο σε δοκιμή.' }];
    const n = Math.max(1, Math.min(6, Number(b.n) || 1));
    const room = Math.max(0, ((G.settings && G.settings.maxPlayers) || 16) - Object.keys(G.players).length);
    if (!room) return [409, { error: 'Γεμίσαμε.' }];
    spawnBots(Math.min(n, room));
  }
  else if (a === 'settings') {
    if (b.mode === 'hot' || b.mode === 'normal') {
      G.mode = b.mode;
    }
    if (b.rounds) {
      const nr = Object.assign({}, G.settings.rounds, b.rounds);
      const eligibleTypes = G.mode === 'hot' ? TYPES.filter((t) => HOT_ROUNDS.has(t)) : TYPES;
      if (eligibleTypes.some((t) => nr[t])) G.settings.rounds = nr;
    }
    if (G.mode === 'hot' && !TYPES.some((t) => HOT_ROUNDS.has(t) && G.settings.rounds[t])) {
      HOT_ROUNDS.forEach((t) => { G.settings.rounds[t] = true; });
    }
    if ([1, 2, 3].includes(b.perType)) G.settings.perType = b.perType;
    if (typeof b.final === 'boolean') G.settings.final = b.final;
    for (const k of ['calm', 'skipHow', 'locked', 'hideCode', 'xmas', 'orders']) if (typeof b[k] === 'boolean') G.settings[k] = b[k];
    if (Number.isInteger(b.maxPlayers) && b.maxPlayers >= 3 && b.maxPlayers <= MAX_PLAYERS) G.settings.maxPlayers = b.maxPlayers;
    if (b.time && typeof b.time === 'object') {
      const t = Object.assign({ write: 'normal', vote: 'normal', reveal: 'normal' }, G.settings.time);
      for (const c of ['write', 'vote', 'reveal']) if (b.time[c] && TEMPO[c][b.time[c]] !== undefined) t[c] = b.time[c];
      G.settings.time = t;
    }
    broadcast();
  } else if (a === 'lobby') setPhase('lobby', 0);
  else if (a === 'start') { if ((tableNow() === 'vradia' ? ready() : ready().filter(live)).length >= minNow()) startGame(); else return [400, { error: 'Χρειάζονται τουλάχιστον ' + minNow() + ' παίκτες.' }]; }
  else if (a === 'skip') {
    if (G.paused) { G.paused = false; G.pausedLeft = 0; G.deadline = 0; advance(); }
    else if (G.deadline || G.phase === 'scores') { G.deadline = 0; advance(); }
  }
  else if (a === 'pause') {
    if (!G.r || ['title', 'tables', 'setup', 'lobby', 'final'].includes(G.phase)) return [200, { ok: true }];
    if (!G.paused) { G.paused = true; G.pausedLeft = Math.max(0, G.deadline - now()); G.deadline = 0; }
    else { G.paused = false; G.deadline = G.total ? now() + Math.max(1500, G.pausedLeft) : 0; }
    broadcast();
  } else if (a === 'again') { freshGame(true); setPhase('lobby', 0); }
  else if (a === 'newgame') { freshGame(false); G.phase = 'tables'; broadcast(); }
  else if (a === 'kick') { if (!['title', 'tables', 'setup', 'lobby'].includes(G.phase)) return [409, { error: 'only in lobby' }]; G.players = G.players.filter((p) => p.id !== b.id); broadcast(); }
  else if (a === 'leagueReset') { Object.keys(G.league || {}).forEach((k) => delete G.league[k]); saveMemory(); broadcast(); }
  else if (a === 'customClear') { G.custom.length = 0; G.customUsed = {}; saveMemory(); broadcast(); }
  else if (a === 'forget') { for (const k of Object.keys(G.used)) delete G.used[k]; saveMemory(); broadcast(); }
  return [200, { ok: true }];
}
const CROWN_ACTIONS = ['start', 'pause', 'skip', 'again', 'kick', 'crown'];

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const pth = url.pathname;
  try {
    if (req.method === 'GET' && (pth === '/sounds' || pth === '/sounds/')) return serveFile(res, 'sounds.html');
    if (req.method === 'GET' && (pth === '/tv' || pth === '/tv/')) {
      if (MULTI) {
        // Online: κάθε νέα TV ανοίγει δικό της δωμάτιο· η διεύθυνση κρατάει δωμάτιο και κλειδί (για ανανέωση της σελίδας).
        const room = hostRoomOf(url);
        if (room && isHostOf(req, url, room)) return serveFile(res, 'host.html');
        const nr = createRoom();
        if (!nr) { res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Το καφενείο είναι γεμάτο αυτή τη στιγμή. Δοκίμασε σε λίγο.'); }
        res.writeHead(302, { Location: '/tv?room=' + latin(nr.G.code) + '&key=' + nr.key, 'Cache-Control': 'no-store' });
        return res.end();
      }
      if (!isHostOf(req, url, HOME)) { res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Η οθόνη της τηλεόρασης ανοίγει μόνο από τον υπολογιστή που τρέχει το παιχνίδι.'); }
      res.setHeader('Set-Cookie', 'kf_host=' + HOME.key + '; Path=/; SameSite=Lax; Max-Age=86400');
      return serveFile(res, 'host.html');
    }
    if (req.method === 'GET' && (pth === '/' || pth === '/index.html')) return serveFile(res, 'play.html');
    if (req.method === 'GET' && (pth === '/favicon.ico' || pth === '/apple-touch-icon.png' || pth === '/apple-touch-icon-precomposed.png')) return serveFile(res, 'favicon.svg');
    if (req.method === 'GET' && pth === '/healthz') return json(res, 200, { ok: true, rooms: ROOMS.size });
    if (req.method === 'GET' && pth === '/events') {
      const role = url.searchParams.get('role');
      let room = null, pid = null;
      if (role === 'host') {
        room = hostRoomOf(url);
        if (!isHostOf(req, url, room)) { res.writeHead(403); return res.end(); }
        use(room);
      } else {
        room = roomByToken(url.searchParams.get('token'));
        if (!room) { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }); res.write('event: gone\ndata: {}\n\n'); return res.end(); }
        use(room);
        pid = G.players.find((x) => x.token === url.searchParams.get('token')).id;
      }
      room.lastActive = now();
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 1000\n\n');
      const c = { res, role: role === 'host' ? 'host' : 'player', pid };
      room.clients.add(c);
      if (pid) { const p = byId(pid); clearTimeout(p.dropTimer); p.lastHb = now(); setConnected(p, true); send(c, 'state', playerView(p)); }
      else send(c, 'state', hostView());
      req.on('close', () => {
        room.clients.delete(c);
        if (pid && ROOMS.get(room.G.code) === room) {
          use(room);
          const p = byId(pid);
          if (p) { clearTimeout(p.dropTimer); p.dropTimer = inRoomLater(() => { if (byId(pid) && ![...room.clients].some((x) => x.pid === pid)) setConnected(p, false); }, 4000); }
        }
      });
      return;
    }
    if (req.method === 'POST' && pth === '/api/hb') {
      const b = await body(req);
      const room = use(roomByToken(b.token));
      const p = room && G.players.find((x) => x.token === b.token);
      if (!p) return json(res, 401, { error: 'gone' });
      p.lastHb = now(); room.lastActive = now();
      const live = [...room.clients].some((x) => x.pid === p.id);
      return json(res, 200, { ok: true, live });
    }
    // Ποια αρχεία ήχου υπάρχουν (public/audio/…): το παιχνίδι τα προτιμά από τους συνθετικούς ήχους
    if (req.method === 'GET' && pth === '/api/audio') {
      const out = {};
      for (const k of ['sfx', 'music']) { try { out[k] = fs.readdirSync(path.join(__dirname, 'public', 'audio', k)).filter((f) => /\.(mp3|ogg|wav|m4a)$/i.test(f)); } catch (e) { out[k] = []; } }
      return json(res, 200, out);
    }
    // Σφάλματα από τηλεόραση και κινητά: γράφονται στο logs/errors.log (μέχρι 1 MB) για να τα βρίσκουμε
    if (req.method === 'POST' && pth === '/api/log') {
      const b = await body(req);
      const t = now(); if (t - (LOG.last || 0) < 300) return json(res, 200, { ok: true }); LOG.last = t;
      const line = JSON.stringify({ at: new Date(t).toISOString(), role: String(b.role || '').slice(0, 10), msg: String(b.msg || '').slice(0, 400), src: String(b.src || '').slice(0, 160), line: b.line, phase: String(b.phase || '').slice(0, 30), ua: String(req.headers['user-agent'] || '').slice(0, 120) }) + '\n';
      console.error('[σφάλμα ' + (b.role || '?') + ']', String(b.msg || '').slice(0, 200));
      try { fs.mkdirSync(LOG.dir, { recursive: true }); const f = path.join(LOG.dir, 'errors.log'); let size = 0; try { size = fs.statSync(f).size; } catch (e) {} if (size < 1e6) fs.appendFileSync(f, line); } catch (e) {}
      return json(res, 200, { ok: true });
    }
    if (req.method === 'GET' && pth === '/api/me') {
      const room = use(roomByToken(url.searchParams.get('token')));
      if (room) return json(res, 200, { ok: true, code: G.code });
      return json(res, 200, { ok: false, code: HOME ? HOME.G.code : '' });
    }
    if (req.method === 'GET' && pth.startsWith('/photos/')) {
      let f = ''; try { f = decodeURIComponent(pth.slice(8)); } catch (e) {}
      if (MULTI || !f || f.includes('/') || f.includes('\\') || f.includes('..') || !PHOTO_RE.test(f)) { res.writeHead(404); return res.end(); }
      return fs.readFile(path.join(PHOTOS, f), (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' }); res.end(buf);
      });
    }
    if (req.method === 'GET' && pth.startsWith('/') && !pth.includes('..')) return serveFile(res, pth.slice(1));

    if (req.method === 'POST' && pth === '/api/join') {
      const b = await body(req);
      const room = use(MULTI ? roomByCode(b.code) : HOME);
      if (!room || normCode(b.code) !== G.code) return json(res, 400, { error: 'Λάθος κωδικός δωματίου. Κοίτα την τηλεόραση.' });
      room.lastActive = now();
      const name = cleanText(b.name, 12);
      if (!name) return json(res, 400, { error: 'Γράψε ένα όνομα.' });
      const same = G.players.find((p) => p.name.toLocaleLowerCase('el') === name.toLocaleLowerCase('el'));
      if (same) {
        if (!same.connected) { same.token = rid(); return json(res, 200, { token: same.token, resumed: true }); }
        return json(res, 400, { error: 'Υπάρχει ήδη «' + name + '» στο τραπέζι. Διάλεξε άλλο όνομα.' });
      }
      if (b.audience) {
        if ((G.audience || []).length >= 200) return json(res, 400, { error: 'Το κοινό γέμισε.' });
        const a = { id: rid(6), token: rid(), name, at: now(), last: 0 };
        G.audience.push(a); fx({ type: 'audjoin', name }); broadcast();
        return json(res, 200, { token: a.token, audience: true });
      }
      if (G.settings.locked) return json(res, 400, { error: 'Ο οικοδεσπότης έκλεισε το τραπέζι. Μπορείς να μπεις στο κοινό.', full: true });
      const cap = Math.min(MAX_PLAYERS, G.settings.maxPlayers || MAX_PLAYERS);
      if (G.players.length >= cap) return json(res, 400, { error: 'Το τραπέζι είναι γεμάτο (' + cap + ' θέσεις). Μπορείς να μπεις στο κοινό.', full: true });
      const p = { id: rid(6), token: rid(), name, kind: null, color: null, gender: null, score: 0, stats: blankStats(), connected: false, lastSeen: now(), joinedAt: now() };
      G.players.push(p);
      broadcast();
      return json(res, 200, { token: p.token });
    }

    // Κοινό: αντιδράσεις που πετάγονται στην τηλεόραση
    if (req.method === 'POST' && pth === '/api/aud') {
      const b = await body(req);
      let a = null;
      for (const room of ROOMS.values()) { const x = (room.G.audience || []).find((y) => y.token === b.token); if (x) { use(room); a = x; break; } }
      if (!a) return json(res, 401, { error: 'gone' });
      const EM = ['👏', '😂', '🔥', '😱', '🍅', '❤️'];
      if (b.emoji && EM.includes(b.emoji) && now() - a.last > 600) { a.last = now(); fx({ type: 'aud', e: b.emoji, name: a.name }); }
      return json(res, 200, { ok: true, code: G.code, phase: G.phase, mode: G.mode, audience: G.audience.length, players: G.players.filter((p) => p.kind).length });
    }

    if (req.method === 'POST' && pth === '/api/act') {
      const b = await body(req);
      const room = use(roomByToken(b.token));
      const me = room && G.players.find((x) => x.token === b.token);
      if (!me) return json(res, 401, { error: 'gone' });
      me.lastSeen = now(); room.lastActive = now();
      const r = G.r; const ph = G.phase; const t = b.type;
      if (t === 'host') {
        // Το στέμμα: ο «οικοδεσπότης» της παρέας ελέγχει το παιχνίδι από το κινητό του
        if (!me.kind || me.id !== crownId()) return json(res, 403, { error: 'Το στέμμα το έχει άλλος.' });
        if (!CROWN_ACTIONS.includes(b.action)) return json(res, 400, {});
        if (b.action === 'crown') {
          const tg = byId(b.id); if (!tg || !tg.kind || tg.id === me.id) return json(res, 400, {});
          G.crown = tg.id; broadcast(); fx({ type: 'crown', id: tg.id }); return json(res, 200, { ok: true });
        }
        if (b.action === 'start' && G.phase !== 'lobby') return json(res, 409, { error: 'Ο οικοδεσπότης στήνει ακόμα το τραπέζι στην TV.' });
        if (b.action === 'again' && G.phase !== 'final') return json(res, 409, {});
        if (b.action === 'kick' && b.id === me.id) return json(res, 400, {});
        const [code, obj] = hostAction(b);
        return json(res, code, obj);
      }
      if (t === 'odone' || t === 'ocatch') { const out = ordAct(me, t, b); if (out) return json(res, out[0], out[1]); }
      if (t === 'custom') {
        const kind = CUSTOM_KINDS.includes(b.kind) ? b.kind : 'koutso';
        let text = cleanText(b.text, 120);
        if (!text || text.length < 4) return json(res, 400, { error: 'Γράψε λίγο παραπάνω.' });
        if (kind === 'diki') { text = text.replace(/^κατηγορείται\s+(ότι|πως)\s+/i, ''); if (!/[.!;…]$/.test(text)) text += '.'; }
        if ((G.custom || []).length >= 300) return json(res, 400, { error: 'Το πακέτο της παρέας γέμισε (300).' });
        if (G.custom.some((q) => q.text.toLocaleLowerCase('el') === text.toLocaleLowerCase('el'))) return json(res, 400, { error: 'Αυτή υπάρχει ήδη.' });
        G.custom.push({ id: rid(6), kind, text, by: me.name, at: now() });
        saveMemory(); broadcast();
        return json(res, 200, { ok: true, mine: G.custom.filter((q) => q.by === me.name).length });
      }
      if (t === 'profile') {
        if (!KINDS.includes(b.kind) || !COLORS.includes(b.color)) return json(res, 400, { error: 'Διάλεξε φάτσα και χρώμα.' });
        if (G.players.some((x) => x.id !== me.id && x.kind && x.color === b.color)) return json(res, 400, { error: 'Αυτό το χρώμα το πήρε κάποιος άλλος.' });
        const first = !me.kind;
        me.kind = b.kind; me.color = b.color; me.gender = b.gender === 'f' ? 'f' : 'm';
        broadcast();
        if (first) fx({ type: 'join', id: me.id });
        return json(res, 200, { ok: true });
      }
      if (t === 'unseat') { me.kind = null; broadcast(); return json(res, 200, { ok: true }); }
      if (t === 'react') {
        // Σπαμ επιτρέπεται· μόνο ένα πολύ χαλαρό όριο (15 το δευτερόλεπτο) για να μη γονατίσει το Wi-Fi.
        if (!['tomato', 'carnation', 'plate', 'laugh', 'fart'].includes(b.kind)) return json(res, 400, {});
        const t0 = now(); if (!me.reactWin || t0 - me.reactWin > 1000) { me.reactWin = t0; me.reactN = 0; }
        if (++me.reactN > 15) return json(res, 429, { error: 'slow' });
        fx({ type: 'react', id: me.id, kind: b.kind });
        return json(res, 200, { ok: true });
      }
      if (!r || !me.kind || G.paused) return json(res, 409, { error: 'not now' });
      if (t === 'skipvote') {
        if (!SKIPPABLE.includes(ph) || !G.deadline) return json(res, 409, { error: 'not now' });
        if (!G.skipVotes || G.skipVotes.seq !== G.seq) G.skipVotes = { seq: G.seq, ids: [] };
        const ids = G.skipVotes.ids; const k = ids.indexOf(me.id);
        if (k >= 0) ids.splice(k, 1); else ids.push(me.id);
        const info = skipInfo();
        if (info && info.n >= info.need && G.skipped !== G.seq && G.deadline - now() > 1600) { G.skipped = G.seq; G.deadline = now() + 1500; fx({ type: 'skipgo' }); }
        else if (k < 0) fx({ type: 'skipvote' });
        broadcast();
        return json(res, 200, { ok: true, on: k < 0 });
      }
      const valid = (id) => !!byId(id) && byId(id).kind;
      if (MGP[ph] && MGP[ph].act) {
        const out = MGP[ph].act(r, me, t, b);
        if (out) {
          if (out.err !== undefined) return json(res, out.code || 400, { error: out.err });
          if (!out.quiet) { broadcast(); maybeAllDone(); }
          return json(res, 200, Object.assign({ ok: true }, out.data || {}));
        }
      }
      if (t === 'answer' && ph === 'answer') {
        if (r.answers[me.id] !== undefined) return json(res, 409, { error: 'already' });
        const max = r.type === 'xafies' ? 40 : 60;
        const txt = cleanText(b.text, max);
        if (!txt) return json(res, 400, { error: 'Γράψε κάτι πρώτα.' });
        r.answers[me.id] = txt;
        fx({ type: 'done', id: me.id });
      } else if (t === 'vote' && ph === 'xf_vote') {
        if (!valid(b.target) || b.target === me.id) return json(res, 400, {});
        r.votes[me.id] = b.target;
        fx({ type: 'vote', id: me.id, target: b.target });
      } else if (t === 'duel' && ph === 'pr_duel') {
        const d = r.duels[r.duelIdx];
        if (d.a.id === me.id || d.b.id === me.id || !['a', 'b'].includes(b.side)) return json(res, 400, {});
        d.votes[me.id] = b.side;
        fx({ type: 'duelvote', side: b.side });
      } else if (t === 'charge' && ph === 'dk_charge') {
        if (!valid(b.target) || b.target === me.id) return json(res, 400, {});
        r.chargeVotes[me.id] = b.target;
        fx({ type: 'done', id: me.id });
      } else if (t === 'testimony' && ph === 'dk_write') {
        if (me.id !== r.accused && !r.witnesses.includes(me.id)) return json(res, 403, {});
        if (r.texts[me.id] !== undefined) return json(res, 409, { error: 'already' });
        const text = cleanText(b.text, 100); if (!text) return json(res, 400, { error: 'empty' });
        r.texts[me.id] = text; fx({ type: 'done', id: me.id });
      } else if (t === 'linevote' && ph === 'dk_vote') {
        if (me.id === r.accused || r.lineVotes[me.id]) return json(res, 409, {});
        const l = (r.lines || []).find((x) => x.key === b.key);
        if (!l || l.id === me.id) return json(res, 400, {});
        r.lineVotes[me.id] = l.key; fx({ type: 'done', id: me.id });
      } else if (t === 'guess' && ph === 'ks_guess') {
        const g = r.gossip[r.gIdx];
        if (g.id === me.id || !valid(b.target) || b.target === me.id) return json(res, 400, {});
        r.guesses[me.id] = b.target;
        fx({ type: 'done', id: me.id });
      } else if (t === 'ghost' && ph === 'answer') {
        if (r.type !== 'final' || r.ghost !== me.id || r.answers[me.id] === undefined || r.ghostText) return json(res, 409, {});
        const text = cleanText(b.text, 60); if (!text) return json(res, 400, { error: 'empty' });
        r.ghostText = text; fx({ type: 'done', id: me.id });
      } else if (t === 'plate' && ph === 'fn_throw') {
        const m = r.plates[me.id] = r.plates[me.id] || {};
        if (b.op === 'reset') { r.plates[me.id] = {}; }
        else {
          const e = r.entries.find((x) => x.key === b.entry);
          if (!e || e.id === me.id || (e.ghost && e.ghost === me.id) || thrown(r, me.id) >= 3) return json(res, 400, {});
          m[e.key] = (m[e.key] || 0) + 1;
          fx({ type: 'plate' });
        }
      } else if (t === 'decoy' && ph === 'ks_guess') {
        return json(res, 200, { ok: true });
      } else return json(res, 409, { error: 'not now' });
      broadcast(); maybeAllDone();
      return json(res, 200, { ok: true });
    }

    if (req.method === 'POST' && pth === '/api/host') {
      const b = await body(req);
      const room = use(hostRoomOf(url));
      if (!isHostOf(req, url, room)) return json(res, 403, {});
      room.lastActive = now();
      const [code, obj] = hostAction(b);
      return json(res, code, obj);
    }
    res.writeHead(404); res.end('404');
  } catch (e) {
    console.error(e);
    try { json(res, 500, { error: 'server' }); } catch (e2) {}
  }
});

let tries = 0;
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && tries < 10) { tries++; PORT_NOW++; console.log('  Η θύρα ' + (PORT_NOW - 1) + ' είναι πιασμένη, δοκιμάζω την ' + PORT_NOW + '…'); setTimeout(() => server.listen(PORT_NOW, '0.0.0.0'), 200); }
  else { console.error('\n  Δεν μπόρεσε να ξεκινήσει ο server:', e.message, '\n'); process.exit(1); }
});
server.on('listening', () => {
  const tv = 'http://localhost:' + PORT_NOW + '/tv';
  console.log('\n  ☕  Το Καφενείο είναι ανοιχτό!\n');
  console.log('  Τηλεόραση (άνοιξέ το σε αυτόν τον υπολογιστή):  ' + tv);
  console.log('  Κινητά (ίδιο Wi-Fi, ή σκανάρετε το QR):          ' + joinBase());
  console.log('  Κλειδί οικοδεσπότη (αν ανοίξεις την TV από άλλη συσκευή):  ' + joinBase() + '/tv?key=' + HOST_KEY + '\n');
  const others = ipCandidates().slice(1).map((c) => 'http://' + c.address + ':' + PORT_NOW + '  (' + c.name + ')');
  if (others.length) console.log('  Αν τα κινητά δεν μπαίνουν, δοκίμασε μία από αυτές (και ξεκίνα με HOST_IP=...):\n    ' + others.join('\n    ') + '\n');
  console.log('  Άφησε αυτό το παράθυρο ανοιχτό όσο παίζετε. Κλείσ\' το για να τελειώσει το παιχνίδι.\n');
  if (process.env.KF_OPEN !== '0' && !PUBLIC_URL) {
    const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start ""' : 'xdg-open';
    try { require('child_process').exec(cmd + ' ' + tv); } catch (e) {}
  }
});
server.listen(PORT, '0.0.0.0');
