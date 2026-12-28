'use strict';
(() => {
/* =====================================================================
   كيوي إنجلش — تطبيق تعلّم الإنجليزية النيوزيلندية
   - تكرار متباعد (SRS) مبني على SM-2 مبسّط
   - كل شيء يُحفظ في localStorage على جهازك
   ===================================================================== */

const LS_KEY = 'kiwi-english.v1';
const DAY = 864e5, MIN = 6e4;
const U = DATA.units;
const ITEMS = [];
U.forEach((u, ui) => u.items.forEach((it, i) => { it.id = `${ui + 1}-${i + 1}`; it.unit = ui; ITEMS.push(it); }));
const BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const P_DATA = (typeof PERSONAL !== 'undefined' && PERSONAL) ? PERSONAL : { tracks: [], items: [], notes: [] };
const P_TRACK_BY_ID = Object.fromEntries(P_DATA.tracks.map(t => [t.id, t]));
let P_BY_ID = {};
const COACH_INT = [1, 3, 7, 16, 30, 60];
const TTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const en = t => `<span class="en" dir="ltr">${esc(t)}</span>`;
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ---------- state ---------- */
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const coachDefaults = () => ({
  srs: {},
  starred: {},
  starredSeeded: false,
  flagged: {},
  custom: [],
  notes: [],
  savedSess: null,
  burstCount: 0,
  lastWeekly: 0,
  streetHistory: [],
  streetFavs: [],
  interviewProfile: { field: '', years: '', roleTask: '' },
  patternErrors: {}
});
const DEFAULTS = () => ({ items: {}, done: {}, xp: 0, streak: 0, best: 0, lastDay: null, log: {}, goal: 30, sound: true, speak: true, voice: 'f', dlg: {}, coach: coachDefaults() });
function ensureCoach(stObj) {
  if (!isObj(stObj.coach)) stObj.coach = coachDefaults();
  const c = stObj.coach;
  if (!isObj(c.srs)) c.srs = {};
  if (!isObj(c.starred)) c.starred = {};
  if (!isObj(c.flagged)) c.flagged = {};
  if (!Array.isArray(c.custom)) c.custom = [];
  if (!Array.isArray(c.notes)) c.notes = [];
  if (!Array.isArray(c.streetHistory)) c.streetHistory = [];
  if (!Array.isArray(c.streetFavs)) c.streetFavs = [];
  if (!isObj(c.interviewProfile)) c.interviewProfile = { field: '', years: '', roleTask: '' };
  if (!isObj(c.patternErrors)) c.patternErrors = {};
  if (typeof c.burstCount !== 'number') c.burstCount = 0;
  if (typeof c.lastWeekly !== 'number') c.lastWeekly = 0;
  if (!c.starredSeeded) {
    P_DATA.items.forEach(it => { if (it.starred) c.starred[it.id] = true; });
    c.starredSeeded = true;
  }
  return stObj;
}
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY)) || {};
    return ensureCoach(Object.assign(DEFAULTS(), raw));
  } catch { return ensureCoach(DEFAULTS()); }
}
let S = load();
const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch { } };
const allPersonalItems = () => [...P_DATA.items, ...(S.coach.custom || [])];
function refreshPIndex() { P_BY_ID = Object.fromEntries(allPersonalItems().map(i => [i.id, i])); }
refreshPIndex();
const isStarred = id => !!(S.coach.starred && S.coach.starred[id]);
const isFlagged = id => !!(S.coach.flagged && S.coach.flagged[id]);
const pSt = id => S.coach.srs[id] || { stage: 0, due: 0, ok: 0, bad: 0, seen: 0, guessOk: 0 };
const pMasteredCount = tid => allPersonalItems().filter(i => i.track === tid && !isFlagged(i.id) && pSt(i.id).stage >= 2).length;
const pDueItems = () => allPersonalItems().filter(i => !isFlagged(i.id) && pSt(i.id).seen > 0 && pSt(i.id).due <= Date.now())
  .sort((a, b) => pSt(a.id).due - pSt(b.id).due);
const needsPronounFloor = () => pMasteredCount('pronouns') < 10;

let view = 'coach';         // coach | street | library | accent | stats
let libTab = 'units';       // units | words | review
let sess = null;            // الجلسة الحالية (درس مكتبة أو مراجعة مكتبة)
let coachSess = null;       // جلسة مدرّب خليل الشخصية
let wordQuery = '';
let openWord = null;
let openPItem = null;
let dlg = null;             // حوار جارٍ
let quiz = null;            // اختبار «أي كلمة سمعت؟»
let shadow = null;          // جملة الترديد (مكتبة أو عنصر شخصي)
let coachRec = null;        // تسجيل داخل تمرين الحكي الشخصي
let vowelSel = 'kit';       // العلة المختارة في خريطة لهجة الكيوي
let shadowRate = 1;         // سرعة تشغيل جملة الترديد
let trackFilter = 'all';    // مسار المكتبة: all | newcomer | life | kiwi
let wordTag = 'all';        // فلتر تبويب الكلمات
let street = null;          // نافذة «من الشارع النيوزيلندي»
let streetSearchVal = '';   // بحث حر في تبويب الشارع
let modal = null;           // { kind: 'track'|'custom'|'flag', ... }
let trackFamily = 'all';    // فلتر عائلات الكلمات المركّبة
let ygWidget = null;
let ygReadyP = null;
let dailyBlindSeed = dayKey();
let ivSess = null;          // جلسة محاكي مقابلة الشغل الكيوي
let contrastSess = null;    // جلسة المقارنات السريعة
let activeDict = null;      // Web Speech API (en-NZ) active recognition
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

const TRACKS = [
  ['all', 'الكل', '📚'],
  ['newcomer', 'واصل جديد', '🛬'],
  ['life', 'الحياة والعمل', '💼'],
  ['kiwi', 'تكلّم زي الكيوي', '😎']
];
const TAG_META = {
  maori: { label: '🌿 ماوري', cls: 't-maori' },
  usnz: { label: '⇄ فرق لهجة', cls: 't-usnz' },
  slang: { label: '😎 عامية', cls: 't-slang' },
  short: { label: '⚡ اختصار', cls: 't-short' },
  culture: { label: '🥝 ثقافة كيوي', cls: 't-culture' }
};
const tagBadge = it => (it && it.tag && TAG_META[it.tag]) ? `<span class="tag-pill ${TAG_META[it.tag].cls}">${TAG_META[it.tag].label}</span>` : '';
const pronLine = it => (it && it.pron) ? `<div class="pron-line">🗣️ ${esc(it.pron)}</div>` : '';
const xSlug = w => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');

/* ---------- SRS ---------- */
const st = id => S.items[id] || (S.items[id] = { reps: 0, ease: 2.3, int: 0, due: 0, lapses: 0, seen: 0, ok: 0, bad: 0 });
const isSeen = id => !!(S.items[id] && S.items[id].seen);

// 0 جديدة | 1 تعلّم | 2 مألوفة | 3 قوية | 4 متقنة
function strength(id) {
  const s = S.items[id];
  if (!s || !s.seen) return 0;
  if (s.reps === 0) return 1;
  if (s.int < 4) return 1;
  if (s.int < 10) return 2;
  if (s.int < 25) return 3;
  return 4;
}
const STR_LABEL = ['جديدة', 'تعلّم', 'مألوفة', 'قوية', 'متقنة'];
const STR_COLOR = ['#bbb', '#ff9600', '#e5b400', '#7ac70c', '#1cb0f6'];

// hard: كُتبت الكلمة بغلطة إملائية، فتتقدّم ببطء
function gradeItem(id, good, hard = false) {
  const s = st(id);
  const wasNew = !s.seen;
  const wasDue = s.due <= Date.now();
  if (good && !wasNew && !wasDue) { s.seen++; s.ok++; return; }   // تدريب مبكر: لا يرفع الفاصل الزمني
  s.seen++;
  if (good) {
    s.ok++;
    if (hard) {
      s.reps = Math.max(1, s.reps); s.ease = Math.max(1.3, s.ease - 0.1);
      s.int = Math.max(1, Math.round(s.int * 1.2)); s.due = Date.now() + s.int * DAY; return;
    }
    s.reps++;
    s.ease = Math.min(3, s.ease + 0.05);
    s.int = s.reps === 1 ? 1 : s.reps === 2 ? 3 : Math.max(s.int + 1, Math.round(s.int * s.ease));
    s.due = Date.now() + s.int * DAY;
  } else {
    s.bad++; s.lapses++; s.reps = 0;
    s.ease = Math.max(1.3, s.ease - 0.2);
    s.int = 0;
    s.due = Date.now() + 10 * MIN;       // تظهر للمراجعة بعد 10 دقائق
  }
}
const dueItems = () => ITEMS.filter(i => isSeen(i.id) && S.items[i.id].due <= Date.now())
  .sort((a, b) => S.items[a.id].due - S.items[b.id].due);

/* ---------- XP / streak ---------- */
function addXP(x, answered = 0) {
  S.xp += x;
  const k = dayKey();
  const l = S.log[k] || (S.log[k] = { xp: 0, n: 0 });
  l.xp += x; l.n += answered;
  if (S.lastDay !== k) {
    S.streak = S.lastDay === dayKey(Date.now() - DAY) ? S.streak + 1 : 1;
    S.lastDay = k;
    S.best = Math.max(S.best, S.streak);
  }
  save();
}
const curStreak = () => (S.lastDay && (S.lastDay === dayKey() || S.lastDay === dayKey(Date.now() - DAY))) ? S.streak : 0;
const todayXP = () => (S.log[dayKey()] || { xp: 0 }).xp;

/* ---------- audio ---------- */
let nzVoice = null;
if (TTS) {
  const find = () => { nzVoice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === 'en-NZ') || null; };
  find(); speechSynthesis.onvoiceschanged = find;
}
// عنصر صوت واحد لكل التطبيق: iOS يسمح بالتشغيل التلقائي بعد أول لمسة لنفس العنصر
const player = new Audio();
player.preservesPitch = true; player.webkitPreservesPitch = true;
function stopAudio() { player.onended = player.onerror = null; player.pause(); if (TTS) speechSynthesis.cancel(); }
// لا نرجع أبداً للهجة أخرى: إما الملف النيوزيلندي، أو صوت en-NZ في الجهاز، أو رسالة خطأ
function play(url, { slow = false, rate = null, text = '', done = null } = {}) {
  stopAudio();
  const r = rate != null ? rate : (slow ? 0.7 : 1);
  player.onended = done;
  player.onerror = () => {
    if (nzVoice && text) { const u = new SpeechSynthesisUtterance(text); u.voice = nzVoice; u.lang = 'en-NZ'; u.rate = r; u.onend = done; speechSynthesis.speak(u); }
    else toast(url.startsWith('blob:') ? '🔇 تعذّر تشغيل التسجيل' : '🔇 تعذّر تحميل الصوت. تحقّق من الإنترنت');
  };
  player.src = url;
  player.defaultPlaybackRate = player.playbackRate = r;
  const p = player.play(); if (p && p.catch) p.catch(() => { });
}
const vdir = () => (S.voice === 'm' ? 'm' : 'f');
// kind: 'w' كلمة | 's' جملة
const say = (it, kind = 'w', slow = false, done = null, rate = null) =>
  play(`audio/${vdir()}/${it.id}.${kind}.mp3`, { slow, rate, done, text: kind === 'w' ? (it.say || it.en) : (it.sayEx || it.ex) });
const playPersonal = (it, { rate = 1, done = null } = {}) => {
  if (!it) return;
  if (it.custom) {
    stopAudio();
    if (nzVoice) { const u = new SpeechSynthesisUtterance(it.en); u.voice = nzVoice; u.lang = 'en-NZ'; u.rate = rate; u.onend = done; speechSynthesis.speak(u); }
    else toast('ℹ️ هذا عنصر أضفته بنفسك — اضغط «🎬 من الشارع» لسماعه من كيوي حقيقي');
    return;
  }
  play(`audio/p/${it.id}.mp3`, { rate, done, text: it.en });
};
const sayLine = (ui, i, done = null) => play(`audio/${DIALOGS[ui].lines[i].v}/d${ui + 1}-${i + 1}.mp3`, { done, text: DIALOGS[ui].lines[i].en });
const sayX = (w, v = vdir(), done = null) => play(`audio/${v}/x-${xSlug(w)}.mp3`, { done, text: w });
let actx;
function tone(freqs, dur = 0.12) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    freqs.forEach(f => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur); t += dur * 0.9;
    });
  } catch { }
}
const sndOk = () => tone([660, 880]);
const sndBad = () => tone([300, 220], 0.16);
const sndWin = () => tone([523, 659, 784, 1047], 0.14);

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
function confetti() {
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#ce82ff'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;background:${pick(cols)};animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s`;
    c.appendChild(p);
  }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
}

/* ---------- answer checking ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const flat = s => norm(s).replace(/ /g, '');
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
// يرجع: 'exact' | 'almost' | 'no'
function checkTyped(input, answer) {
  const a = flat(input), b = flat(answer);
  if (!a) return 'no';
  if (a === b) return 'exact';
  const tol = b.length >= 12 ? 2 : b.length >= 5 ? 1 : 0;
  return tol && lev(a, b) <= tol ? 'almost' : 'no';
}
const clozeCore = s => s.replace(/[?.!]+$/, '');
const canCloze = it => new RegExp(reEsc(clozeCore(it.en)), 'i').test(it.ex);
const arNum = (n, s1, s2, sp, s11) => n === 1 ? s1 : n === 2 ? s2 : n <= 10 ? `${n} ${sp}` : `${n} ${s11}`;

/* ---------- exercise builders ---------- */
function distract(it, n, key) {
  const phrase = x => x.en.split(/\s+/).length > 2;
  const same = shuf(ITEMS.filter(x => x !== it && x.unit === it.unit));
  const other = shuf(ITEMS.filter(x => x.unit !== it.unit));
  const pool = [...same, ...other].sort((a, b) => (phrase(a) === phrase(it) ? 0 : 1) - (phrase(b) === phrase(it) ? 0 : 1));
  const seen = new Set([it[key].toLowerCase()]); const out = [];
  for (const x of pool) { const k = x[key].toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(x); } if (out.length === n) break; }
  return out;
}
function distractAr(it, n) {
  const pool = shuf(ITEMS.filter(x => x !== it && x.unit === it.unit)).concat(shuf(ITEMS.filter(x => x.unit !== it.unit)));
  const seen = new Set([it.exAr]); const out = [];
  for (const x of pool) { if (!seen.has(x.exAr)) { seen.add(x.exAr); out.push(x); } if (out.length === n) break; }
  return out;
}
function mkEx(it, type, retry = false) {
  
  if (type === 'cloze' && !canCloze(it)) type = 'listen';
  const ex = { type, it, retry };
  if (type === 'mcqEnAr') ex.opts = shuf([it, ...distract(it, 3, 'ar')]).map(x => ({ id: x.id, text: x.ar, ok: x === it }));
  else if (type === 'listenSent') ex.opts = shuf([it, ...distractAr(it, 3)]).map(x => ({ id: x.id, text: x.exAr, ok: x === it }));
  else if (type === 'mcqArEn' || type === 'listen' || type === 'cloze') ex.opts = shuf([it, ...distract(it, 3, 'en')]).map(x => ({ id: x.id, text: x.en, ok: x === it }));
  return ex;
}
function mkMatch(items) {
  return { type: 'match', items, left: shuf(items), right: shuf(items), done: [], errors: 0, sel: null, flash: null };
}

/* ---------- sessions ---------- */
function startLesson(ui, li) {
  stopRec();
  const items = U[ui].items.slice(li * 5, li * 5 + 5);
  const q = [mkMatch(items)];
  shuf(items).forEach(it => q.push(mkEx(it, 'mcqEnAr')));
  shuf(items).forEach((it, i) => q.push(mkEx(it, i % 2 ? 'cloze' : 'listen')));
  shuf(items).forEach((it, i) => q.push(mkEx(it, i % 2 ? 'mcqArEn' : 'listenSent')));
  shuf(items).forEach(it => q.push(mkEx(it, 'type')));
  sess = { kind: 'lesson', ui, li, key: ui * 2 + li, items, phase: 'intro', intro: 0, queue: q, qi: 0, baseLen: q.length, okCount: 0, first: {}, hard: {}, cur: {}, right: 0, wrong: 0 };
  items.forEach(i => sess.first[i.id] = true);
  render();
  if (S.speak) say(items[0]);
}
function startReview(mode) {
  stopRec();
  let items = dueItems().slice(0, 12);
  if (mode === 'weak' || !items.length) {
    items = ITEMS.filter(i => isSeen(i.id)).sort((a, b) => strength(a.id) - strength(b.id) || S.items[a.id].due - S.items[b.id].due).slice(0, 10);
  }
  if (!items.length) { toast('أكمل أول درس أولاً 🙂'); return; }
  // بعد نجاحين لا تتقدّم الكلمة إلا بكتابتها من الذاكرة، والتخمين لا يكفي
  const q = [], extra = [];
  shuf(items).forEach(it => {
    const reps = S.items[it.id].reps;
    q.push(mkEx(it, reps === 0 ? 'mcqEnAr' : reps === 1 ? pick(['listen', 'mcqArEn', 'cloze']) : 'type'));
    if (reps >= 3) extra.push(mkEx(it, 'listenSent'));
  });
  q.push(...extra);
  sess = { kind: 'review', items, phase: 'play', queue: q, qi: 0, baseLen: q.length, okCount: 0, first: {}, hard: {}, cur: {}, right: 0, wrong: 0 };
  items.forEach(i => sess.first[i.id] = true);
  render(); autoplay();
}
function autoplay() {
  const ex = sess && sess.queue[sess.qi];
  if (ex && S.speak && (ex.type === 'listen' || ex.type === 'listenSent')) setTimeout(() => say(ex.it, ex.type === 'listen' ? 'w' : 's'), 250);
}

function check() {
  const ex = sess.queue[sess.qi], c = sess.cur;
  let ok = false, almost = false;
  if (ex.type === 'type') {
    const r = checkTyped(c.val || '', ex.it.en);
    ok = r !== 'no'; almost = r === 'almost';
    if (almost) sess.hard[ex.it.id] = true;
  } else {
    if (c.sel == null) return;
    ok = ex.opts[c.sel].ok;
  }
  c.checked = true; c.ok = ok; c.almost = almost;
  if (ok) { sess.right++; sess.okCount++; sndOk(); }
  else {
    sess.wrong++; sess.first[ex.it.id] = false; sndBad();
    sess.queue.push(mkEx(ex.it, ex.type === 'type' ? 'mcqEnAr' : ex.type, true));
  }
  if (S.speak && ex.type !== 'listen' && ex.type !== 'listenSent') say(ex.it);
  render();
}
function skip() {
  const ex = sess.queue[sess.qi], c = sess.cur;
  c.checked = true; c.ok = false; c.skipped = true;
  sess.wrong++; sess.first[ex.it.id] = false; sndBad();
  sess.queue.push(mkEx(ex.it, ex.type === 'type' ? 'mcqEnAr' : ex.type, true));
  if (S.speak) say(ex.it);
  render();
}
function next() {
  sess.cur = {};
  sess.qi++;
  if (sess.qi >= sess.queue.length) return finish();
  render(); autoplay();
}
function finish() {
  const s = sess;
  let good = 0;
  s.items.forEach(it => { const g = s.first[it.id] !== false; if (g) good++; gradeItem(it.id, g, !!s.hard[it.id]); });
  let xp;
  if (s.kind === 'lesson') { S.done[s.key] = true; xp = good * 3 + 10; }
  else xp = good * 3 + 2;
  const before = todayXP();
  addXP(xp, s.right + s.wrong);
  s.xp = xp; s.good = good; s.phase = 'done';
  s.goalHit = before < S.goal && todayXP() >= S.goal;
  sndWin(); confetti();
  render();
}
function quit() {
  if (!sess) return;
  if (sess.phase === 'play' || sess.phase === 'intro') {
    if (!confirm('هل تريد الخروج؟ سيضيع تقدّم هذه الجلسة.')) return;
  }
  sess = null; render();
}

/* ---------- views ---------- */
function topbar() {
  const due = dueItems().length + pDueItems().length;
  return `<div class="topbar">
    <div class="chip">🔥 ${curStreak()} <small>يوم</small></div>
    <div class="chip">⭐ ${S.xp} <small>نقطة</small></div>
    <div class="chip">🔁 ${due} <small>مراجعة</small></div>
  </div>`;
}
function navbar() {
  const due = dueItems().length + pDueItems().length;
  const tabs = [['coach', '🎯', 'تدريبي'], ['street', '🎬', 'الشارع'], ['library', '📚', 'المكتبة'], ['accent', '🎧', 'اللهجة'], ['stats', '📊', 'تقدّمي']];
  return `<nav class="nav">${tabs.map(([k, ic, l]) =>
    `<button class="${view === k ? 'on' : ''}" data-action="tab" data-tab="${k}"><span class="ic">${ic}</span>${l}${k === 'coach' && due ? `<span class="badge">${due}</span>` : ''}</button>`).join('')}</nav>`;
}
function libraryView() {
  const seg = `<div class="seg-bar">
    <button class="${libTab === 'units' ? 'on' : ''}" data-action="libTab" data-lt="units">🗺️ الوحدات (${U.length})</button>
    <button class="${libTab === 'words' ? 'on' : ''}" data-action="libTab" data-lt="words">📖 القاموس (${ITEMS.length})</button>
    <button class="${libTab === 'review' ? 'on' : ''}" data-action="libTab" data-lt="review">🔁 المراجعة (${dueItems().length})</button>
  </div>`;
  const inner = libTab === 'words' ? wordsView(true) : libTab === 'review' ? reviewView(true) : homeView(true);
  return `${topbar()}<main class="page">${seg}${inner}</main>${navbar()}`;
}

function reviewCard() {
  const due = dueItems().length, seen = ITEMS.filter(i => isSeen(i.id)).length;
  if (due) return `<div class="review-card"><div><h3>🔁 عندك ${arNum(due, 'كلمة واحدة', 'كلمتان', 'كلمات', 'كلمة')} للمراجعة</h3><p>راجعها الآن قبل أن تنساها</p></div><button class="btn" data-action="review">ابدأ</button></div>`;
  if (seen) return `<div class="review-card empty"><div><h3>✅ لا توجد مراجعات مستحقة</h3><p>تدرّب على أضعف كلماتك إن أردت</p></div><button class="btn outline small" data-action="weak">تدريب</button></div>`;
  return `<div class="review-card empty"><div><h3>👋 أهلاً بك!</h3><p>ابدأ أول درس من الأسفل</p></div></div>`;
}
// أول وحدة لم تكتمل: يقفز إليها الصفحة الرئيسية عند الفتح
const curUnit = () => { const i = U.findIndex((_, ui) => !(S.done[ui * 2] && S.done[ui * 2 + 1])); return i < 0 ? U.length - 1 : i; };
let homeScrolled = false;
const voicePick = () => `<div class="voice-pick"><span>🔊 الصوت</span>${[['f', '👩 بنت'], ['m', '👨 شب']].map(([v, t]) => `<button class="btn small ${vdir() === v ? 'blue' : 'outline'}" data-action="voice" data-v="${v}" aria-pressed="${vdir() === v}">${t}</button>`).join('')}</div>`;
function homeView(embedded = false) {
  const g = Math.min(100, todayXP() / S.goal * 100);
  const trackCounts = { all: U.length, newcomer: 0, life: 0, kiwi: 0 };
  U.forEach(u => { if (u.track && trackCounts[u.track] != null) trackCounts[u.track]++; });
  const trackBar = `<div class="filter-bar">${TRACKS.map(([k, lbl, ic]) =>
    `<button class="f-chip ${trackFilter === k ? 'on' : ''}" data-action="track" data-t="${k}">${ic} ${lbl} <small>(${trackCounts[k]})</small></button>`).join('')}</div>`;
  let h = embedded ? '' : `${topbar()}<main class="page">`;
  h += `${voicePick()}${reviewCard()}
    <div class="goal-label"><span>🎯 هدف اليوم</span><span>${todayXP()} / ${S.goal}</span></div><div class="goal"><i style="width:${g}%"></i></div>${trackBar}`;
  U.forEach((u, ui) => {
    if (trackFilter !== 'all' && u.track !== trackFilter) return;
    const doneN = [0, 1].filter(l => S.done[ui * 2 + l]).length;
    const seenN = u.items.filter(i => isSeen(i.id)).length;
    const mastN = u.items.filter(i => strength(i.id) >= 3).length;
    const mastLbl = mastN ? ` · ⭐ ${mastN}/10 متقنة` : seenN ? ` · ${seenN}/10 متعلّمة` : '';
    h += `<section class="unit" ${ui === curUnit() ? 'id="cur-unit"' : ''} style="--c:${u.color}"><div class="unit-head"><div><div class="u-n">الوحدة ${ui + 1} · ${doneN}/2${mastLbl}</div><h2>${u.ar}</h2><div class="sub">${en(u.en)}</div></div><div class="u-ic">${u.icon}</div></div><div class="path">`;
    for (let l = 0; l < 2; l++) {
      const k = ui * 2 + l, items = u.items.slice(l * 5, l * 5 + 5), done = !!S.done[k];
      const cls = done ? 'done' : '';
      const dots = items.map(i => `<i class="s${strength(i.id)}"></i>`).join('');
      h += `<div class="node-wrap l${l}"><button class="node ${cls}" data-action="lesson" data-u="${ui}" data-l="${l}" aria-label="درس">${done ? '✓' : (l ? '⭐' : u.icon)}</button>
        <div class="node-label">${items.slice(0, 3).map(i => en(i.en)).join(' · ')}…</div><div class="mini-dots">${dots}</div></div>`;
    }
    h += `<button class="dlg-card" data-action="dialog" data-u="${ui}"><span class="ic">💬</span><span><b>حوار: ${esc(DIALOGS[ui].title)}</b><small>اسمع وردّ بنفسك</small></span><span>${S.dlg[ui] ? '✅' : ''}</span></button>`;
    h += `</div></section>`;
  });
  return embedded ? h : h + `</main>${navbar()}`;
}
function reviewView(embedded = false) {
  const due = dueItems(), seen = ITEMS.filter(i => isSeen(i.id));
  let h = embedded ? '' : `${topbar()}<main class="page">`;
  if (!seen.length) h += `<div class="empty-state"><div class="em">🌱</div><p>لم تتعلّم أي كلمة بعد.<br>أكمل أول درس ثم ارجع هنا للمراجعة.</p></div>`;
  else {
    h += `<div class="card"><h3>🔁 المراجعة الذكية (المكتبة)</h3>
      <p style="margin-top:0">الكلمة التي تنساها ترجع بسرعة، والتي تحفظها تتباعد مواعيدها. ولا تصل لمستوى «مألوفة» إلا إذا كتبتها من الذاكرة.</p>
      <div class="grid2"><div class="stat"><b>${due.length}</b><span>مستحقة الآن</span></div><div class="stat"><b>${seen.length}</b><span>كلمات تعلّمتها</span></div></div></div>`;
    h += due.length
      ? `<button class="btn primary block" data-action="review">ابدأ مراجعة ${arNum(Math.min(12, due.length), 'كلمة واحدة', 'كلمتين', 'كلمات', 'كلمة')}</button>`
      : `<div class="empty-state"><div class="em">🎉</div><p>أنهيت كل المراجعات المستحقة!</p></div><button class="btn blue block" data-action="weak">تدريب على أضعف الكلمات</button>`;
    const soon = seen.filter(i => S.items[i.id].due > Date.now()).sort((a, b) => S.items[a.id].due - S.items[b.id].due).slice(0, 5);
    if (soon.length) h += `<div class="card" style="margin-top:16px"><h3>⏰ القادمة</h3>${soon.map(i => `<div class="row"><span>${en(i.en)}</span><span style="color:var(--mute);font-size:14px">${whenText(S.items[i.id].due)}</span></div>`).join('')}</div>`;
  }
  return embedded ? h : h + `</main>${navbar()}`;
}
function whenText(t) {
  const d = t - Date.now();
  if (d <= 0) return 'الآن';
  if (d < 60 * MIN) return `بعد ${arNum(Math.ceil(d / MIN), 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة')}`;
  if (d < DAY) return `بعد ${arNum(Math.round(d / (60 * MIN)), 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}`;
  return `بعد ${arNum(Math.round(d / DAY), 'يوم', 'يومين', 'أيام', 'يوماً')}`;
}
function wordsView(embedded = false) {
  const q = wordQuery.trim().toLowerCase(), nq = norm(wordQuery);
  const tagBar = `<div class="filter-bar"><button class="f-chip ${wordTag === 'all' ? 'on' : ''}" data-action="wordTag" data-tag="all">الكل (${ITEMS.length})</button>${Object.entries(TAG_META).map(([k, m]) =>
    `<button class="f-chip ${wordTag === k ? 'on' : ''}" data-action="wordTag" data-tag="${k}">${m.label}</button>`).join('')}</div>`;
  let h = embedded ? '' : `${topbar()}<main class="page">`;
  h += `<input class="search" id="q" dir="auto" placeholder="🔎 ابحث بالإنجليزية أو العربية أو النطق" value="${esc(wordQuery)}">${tagBar}`;
  let any = false;
  U.forEach((u, ui) => {
    const list = u.items.filter(i => {
      if (wordTag !== 'all' && i.tag !== wordTag) return false;
      if (!q) return true;
      return i.en.toLowerCase().includes(q)
        || (nq && (norm(i.en).includes(nq) || norm(i.ex).includes(nq)))
        || i.ar.includes(q)
        || i.exAr.includes(q)
        || (i.pron && i.pron.includes(q))
        || (i.tip && i.tip.includes(q));
    });
    if (!list.length) return; any = true;
    h += `<div class="group-title">${u.icon} ${u.ar}</div>`;
    list.forEach(i => {
      const lv = strength(i.id), open = openWord === i.id;
      h += `<div class="word ${lv === 0 ? 'unseen' : ''} ${open ? 'open' : ''}"><div class="word-row" data-action="toggle" data-id="${i.id}">
        <button class="spk" data-action="say" data-id="${i.id}" aria-label="استمع">🔊</button>
        <div class="t"><b>${en(i.en)} ${tagBadge(i)}</b><span>${esc(i.ar)}</span></div><span class="str str${lv}">${STR_LABEL[lv]}</span></div>
        <div class="more">${pronLine(i)}<div>${en(i.ex)} <button class="spk" style="width:32px;height:32px;font-size:14px" data-action="sayEx" data-id="${i.id}" aria-label="استمع للجملة">🔊</button></div><div style="color:var(--mute)">${esc(i.exAr)}</div>${i.tip ? `<div class="tip">💡 ${esc(i.tip)}</div>` : ''}<button class="btn small outline street-btn" data-action="street" data-q="${esc(i.en)}" data-ar="${esc(i.ar)}">🎬 اسمعها من كيوي حقيقي</button></div></div>`;
    });
  });
  if (!any) h += `<div class="empty-state"><div class="em">🤷</div><p>لا نتائج</p></div>`;
  return embedded ? h : h + `</main>${navbar()}`;
}
function statsView() {
  const counts = [0, 0, 0, 0, 0]; ITEMS.forEach(i => counts[strength(i.id)]++);
  const total = ITEMS.length;
  const pAll = allPersonalItems();
  const pSeen = pAll.filter(i => pSt(i.id).seen > 0).length;
  const pMast = pAll.filter(i => pSt(i.id).stage >= 2).length;
  const pOk = Object.values(S.coach.srs).reduce((a, s) => a + (s.ok || 0), 0);
  const pBad = Object.values(S.coach.srs).reduce((a, s) => a + (s.bad || 0), 0);
  const days = []; for (let i = 13; i >= 0; i--) { const t = Date.now() - i * DAY; days.push({ k: dayKey(t), d: new Date(t).getDate() }); }
  const mx = Math.max(10, ...days.map(d => (S.log[d.k] || { xp: 0 }).xp));
  const answered = Object.values(S.items).reduce((a, s) => a + s.ok + s.bad, 0) + pOk + pBad;
  const correct = Object.values(S.items).reduce((a, s) => a + s.ok, 0) + pOk;
  const acc = answered ? Math.round(correct / answered * 100) : 0;
  const flaggedEntries = Object.entries(S.coach.flagged || {});
  const radarHtml = P_DATA.tracks.map(t => {
    const tList = pAll.filter(i => i.track === t.id && !isFlagged(i.id));
    const mast = tList.filter(i => pSt(i.id).stage >= 2).length;
    const seen = tList.filter(i => pSt(i.id).seen > 0).length;
    const pct = tList.length ? Math.round(mast / tList.length * 100) : 0;
    return `<div class="radar-row"><div class="rr-top"><span>${t.icon} ${esc(t.ar)}</span><span>${mast}/${tList.length} متقنة · ${seen} شفتها</span></div><div class="rr-bar"><i style="width:${Math.max(seen ? 6 : 0, pct)}%;background:${t.color}"></i></div></div>`;
  }).join('');
  const flaggedHtml = flaggedEntries.length
    ? flaggedEntries.map(([id, info]) => {
      const it = P_BY_ID[id];
      return `<div class="row"><div><b>${esc(it ? it.title : id)}</b><small style="display:block;color:var(--mute)">${esc(info.reason || 'موقوف للمراجعة')}</small></div><button class="btn small outline" data-action="unflag" data-id="${esc(id)}">إعادة للتدريب</button></div>`;
    }).join('')
    : `<p style="margin:0;color:var(--mute);font-size:14px">ما في عناصر موقوفة حالياً. بتقدر تضغط «🚩» أثناء أي تمرين لإيقاف أي عنصر مشكوك فيه.</p>`;
  const notesHtml = P_DATA.notes.map(n => `<div class="note-card"><div class="nc-head"><span>ملاحظة #${n.num} · ${esc(n.date)}</span><span>${esc(n.status)}</span></div><div class="nc-q">«${esc(n.quote)}»</div><div class="nc-a">✅ ${esc(n.action)}</div></div>`).join('');
  return `${topbar()}<main class="page">
    <div class="card"><h3>📈 ملخّص خليل</h3><div class="grid2">
      <div class="stat"><b>${S.xp}</b><span>مجموع النقاط</span></div>
      <div class="stat"><b>${curStreak()}</b><span>أيام متتالية (الأفضل ${S.best})</span></div>
      <div class="stat"><b>${pMast}/${pAll.length}</b><span>مدرّبك الشخصي (شفت ${pSeen})</span></div>
      <div class="stat"><b>${acc}%</b><span>دقة الإجابات الكلية</span></div></div></div>
    <div class="card"><h3>🎯 رادار المسارات السبعة (نقاط الضعف)</h3>${radarHtml}</div>
    <div class="card"><h3>📚 قوة حفظ المكتبة (${total} كلمة)</h3>
      <div class="strbar">${counts.map((c, i) => `<i style="width:${c / total * 100}%;background:${STR_COLOR[i]}"></i>`).join('')}</div>
      <div class="legend">${counts.map((c, i) => `<span><i style="background:${STR_COLOR[i]}"></i>${STR_LABEL[i]} ${c}</span>`).join('')}</div></div>
    <div class="card"><h3>🗓️ آخر 14 يوماً (نقاط)</h3>
      <div class="chart">${days.map(d => { const v = (S.log[d.k] || { xp: 0 }).xp; return `<div class="${v ? '' : 'zero'}" style="height:${Math.max(3, v / mx * 100)}%" title="${v}"></div>`; }).join('')}</div>
      <div class="chart-x">${days.map(d => `<span>${d.d}</span>`).join('')}</div></div>
    <div class="card"><h3>🚩 العناصر الموقوفة (${flaggedEntries.length})</h3>${flaggedHtml}</div>
    <div class="card"><h3>📝 ملاحظاتك الـ11 (من الملف)</h3>${notesHtml}</div>
    <div class="card"><h3>⚙️ الإعدادات</h3>
      <div class="row"><span>هدف اليوم (نقاط)</span><select data-set="goal">${[10, 20, 30, 50, 80].map(n => `<option ${S.goal === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="row"><span>المؤثرات الصوتية</span><button class="switch ${S.sound ? 'on' : ''}" data-action="flip" data-key="sound" aria-label="صوت"></button></div>
      <div class="row"><span>نطق الكلمات تلقائياً</span><button class="switch ${S.speak ? 'on' : ''}" data-action="flip" data-key="speak" aria-label="نطق"></button></div>
      <div class="row"><span>الصوت النيوزيلندي</span><select data-set="voice"><option value="f" ${S.voice !== 'm' ? 'selected' : ''}>بنت</option><option value="m" ${S.voice === 'm' ? 'selected' : ''}>شب</option></select></div>
      <div class="row"><span>تذكير يومي لطيف (14:00–03:00 NZ)</span><button class="btn small outline" data-action="exportIcs">📅 تنزيل .ics</button></div></div>
    <div class="card"><h3>💾 نسخة احتياطية</h3>
      <p style="margin-top:0;color:var(--mute);font-size:15px">تقدّمك الشخصي وكلماتك وملاحظاتك ومكتبتك محفوظة محلياً. صدّرها دايماً عشان ما يضيع شي.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small blue" data-action="export">تصدير JSON</button>
      <button class="btn small outline" data-action="import">استيراد</button>
      <button class="btn small ghost" data-action="reset" style="color:var(--red)">مسح كل شيء</button></div>
      <input type="file" id="file" accept="application/json" hidden></div>
  </main>${navbar()}`;
}

/* ----- من الشارع النيوزيلندي (YouGlish NZ + قاموس Te Aka الماوري) ----- */
const MAORI_WORDS = ['kia ora', 'aotearoa', 'whanau', 'kai', 'mahi', 'marae', 'haka', 'pakeha', 'aroha', 'tena koe', 'ka kite', 'kumara', 'matariki', 'hangi', 'nga mihi', 'waitangi', 'wharenui', 'te reo'];
function isMaoriWord(text) {
  if (!text) return false;
  if (/[āēīōūĀĒĪŌŪ]/.test(text)) return true;
  const n = norm(text);
  return MAORI_WORDS.some(w => n.includes(w));
}
function maoriSearchTerm(text) {
  const n = norm(text);
  const hit = MAORI_WORDS.find(w => n.includes(w));
  return hit || text.replace(/[?.!,]+/g, '').trim();
}
function pickFallbackQuery(q) {
  const stop = new Set(['the', 'a', 'an', 'to', 'is', 'in', 'on', 'of', 'for', 'i', 'my', 'you', 'me', 'it', 'are', 'do', 'can', 'please', 'how', 'what', 'where', 'im', 'ive', 'we', 'your', 'this', 'that', 'with', 'be', 'by', 'at', 'got', 'need', 'have', 'get', 'go']);
  const words = q.replace(/[?.!,]+/g, '').split(/\s+/).filter(Boolean);
  if (words.length <= 1) return '';
  const content = words.filter(w => !stop.has(w.toLowerCase().replace(/['’]/g, '')));
  if (!content.length) return '';
  return content.sort((a, b) => b.length - a.length)[0];
}
function loadYG() {
  if (window.YG && window.YG.Widget) return Promise.resolve();
  if (ygReadyP) return ygReadyP;
  ygReadyP = new Promise((resolve, reject) => {
    const prev = window.onYouglishAPIReady;
    window.onYouglishAPIReady = () => { if (prev) prev(); resolve(); };
    const s = document.createElement('script');
    s.src = 'https://youglish.com/public/emb/widget.js';
    s.async = true;
    s.onerror = () => { ygReadyP = null; reject(new Error('load-failed')); };
    document.head.appendChild(s);
    setTimeout(() => { if (!(window.YG && window.YG.Widget)) { ygReadyP = null; reject(new Error('timeout')); } }, 12000);
  });
  return ygReadyP;
}
function streetRoot() {
  let r = $('#street-root');
  if (!r) { r = document.createElement('div'); r.id = 'street-root'; document.body.appendChild(r); }
  return r;
}
function updateStreetControls() {
  const prev = $('[data-action="ygPrev"]');
  const next = $('[data-action="ygNext"]');
  const back = $('[data-action="ygBack"]');
  const rep = $('[data-action="ygReplay"]');
  const hasAny = !!(street && street.total > 0);
  if (prev) prev.disabled = !hasAny || street.cur <= 1;
  if (next) next.disabled = !hasAny || street.total <= 1 || street.cur >= street.total;
  if (back) back.disabled = !hasAny;
  if (rep) rep.disabled = !hasAny;
}
const STREET_ACCENTS = [
  ['nz', 'نيوزيلندا', 'نيوزيلنديون حقيقيون'],
  ['aus', 'أستراليا', 'أستراليون (لهجة قريبة)'],
  ['uk', 'بريطانيا', 'بريطانيون'],
  ['', 'الكل', 'ناطقون أصليون']
];
const streetAccentBadge = acc => (STREET_ACCENTS.find(a => a[0] === acc) || STREET_ACCENTS[0])[2];
function recordStreetHistory(q) {
  const clean = String(q || '').trim();
  if (!clean) return;
  const h = (S.coach.streetHistory || []).filter(x => x.toLowerCase() !== clean.toLowerCase());
  h.unshift(clean);
  S.coach.streetHistory = h.slice(0, 10);
  save();
}
function formatYgCaption(raw) {
  if (!raw) return '';
  let s = String(raw);
  if (s.includes('%')) { try { s = decodeURIComponent(s); } catch { } }
  return esc(s).replace(/\[\[\[([\s\S]*?)\]\]\]/g, '<mark>$1</mark>');
}
function syncStreetHeader() {
  if (!street) return;
  const qEl = $('#street-q-en');
  if (qEl) {
    if (street.blind) {
      qEl.textContent = '🙈 اسمع أولاً — النص مخفي';
      qEl.classList.add('blind-q');
      qEl.removeAttribute('dir');
    } else {
      qEl.textContent = street.query;
      qEl.classList.remove('blind-q');
      qEl.setAttribute('dir', 'ltr');
    }
  }
  const acc = street.accent;
  const qcWrap = $('.street-qchips');
  if (qcWrap) qcWrap.style.display = street.blind ? 'none' : '';
  document.querySelectorAll('.street-qchips button').forEach(b => {
    const isMatch = (b.dataset.q || '').toLowerCase() === street.query.toLowerCase();
    b.classList.toggle('on', isMatch);
    b.style.visibility = '';
  });
  document.querySelectorAll('.street-accents button').forEach(b => b.classList.toggle('on', (b.dataset.acc || '') === acc));
  const badge = $('.street-badge');
  if (badge) badge.textContent = streetAccentBadge(acc);
  const link = $('.street-fallback');
  if (link) link.href = `https://youglish.com/pronounce/${encodeURIComponent(street.activeQuery)}/english${acc ? '/' + acc : ''}`;
  const teAka = $('#street-teaka');
  if (teAka) {
    if (street.isMaori) {
      teAka.href = `https://maoridictionary.co.nz/search?keywords=${encodeURIComponent(maoriSearchTerm(street.query))}`;
      teAka.style.display = 'flex';
    } else {
      teAka.style.display = 'none';
    }
  }
}
function extractClozeInfo(rawCaption, activeQuery) {
  let s = String(rawCaption || '');
  if (s.includes('%')) { try { s = decodeURIComponent(s); } catch { } }
  const m = s.match(/\[\[\[([\s\S]*?)\]\]\]/);
  if (m) {
    const target = m[1].trim();
    const masked = esc(s).replace(/\[\[\[[\s\S]*?\]\]\]/, '<u>&nbsp;&nbsp;&nbsp;&nbsp;</u>');
    return { plain: s.replace(/\[\[\[|\]\]\]/g, ''), target, masked, found: true };
  }
  const cleanQ = String(activeQuery || '').trim();
  if (cleanQ) {
    const re = new RegExp(reEsc(cleanQ), 'i');
    const hit = s.match(re);
    if (hit) {
      const target = hit[0];
      const masked = esc(s).replace(new RegExp(reEsc(esc(target)), 'i'), '<u>&nbsp;&nbsp;&nbsp;&nbsp;</u>');
      return { plain: s, target, masked, found: true };
    }
  }
  return { plain: s, target: cleanQ, masked: esc(s), found: false };
}
function updateStreetCaption() {
  const box = $('#yg-cap-box');
  const wrap = $('#yg-cap-wrap');
  const clBox = $('#yg-cloze-box');
  const ygWrap = $('.yg-wrap');
  const hideBar = !!(street && (street.blind || (street.clozeMode && !street.clozeSolved)));
  if (ygWrap) ygWrap.classList.toggle('yg-blind', hideBar);
  if (street) syncStreetHeader();
  const bBtn = $('[data-action="ygBlind"]');
  if (bBtn && street) {
    bBtn.classList.toggle('on', !!street.blind);
    bBtn.textContent = street.blind ? '👁️ اكشف النص' : '🙈 سماع أعمى';
  }
  const cBtn = $('[data-action="ygCloze"]');
  if (cBtn && street) {
    cBtn.classList.toggle('cloze-on', !!street.clozeMode);
    cBtn.textContent = street.clozeMode ? '🎯 إيقاف الفراغ' : '🎯 تحدي الفراغ';
  }
  if (!box || !street) return;
  if (street.caption) {
    if (street.clozeMode && !street.clozeSolved) {
      const info = extractClozeInfo(street.caption, street.activeQuery);
      street.clozeTarget = info.target || street.activeQuery;
      box.innerHTML = info.masked;
      box.classList.remove('blurred');
      if (wrap) wrap.style.display = 'block';
      if (clBox) {
        clBox.style.display = 'block';
        const resEl = $('#yg-cloze-res');
        if (resEl && !street.clozeFeedback) resEl.textContent = '';
      }
    } else {
      box.innerHTML = formatYgCaption(street.caption);
      box.classList.toggle('blurred', !!street.blind);
      if (wrap) wrap.style.display = 'block';
      if (clBox) clBox.style.display = street.clozeSolved ? 'block' : 'none';
    }
  } else {
    if (wrap) wrap.style.display = 'none';
    if (clBox) clBox.style.display = 'none';
  }
  const veil = $('#yg-cap-veil');
  if (veil) veil.style.display = (street.blind && !(street.clozeMode && !street.clozeSolved)) ? 'flex' : 'none';
}
function updateStreetStatus() {
  const el = $('#street-status');
  if (!el || !street) return;
  const acc = street.accent;
  const alt = $('#street-alt-accent');
  if (street.loading) {
    el.textContent = acc === 'nz' ? '⏳ جاري البحث عن متحدثين نيوزيلنديين حقيقيين…' : '⏳ جاري البحث عن متحدثين أصليين…';
    if (alt) alt.innerHTML = '';
  } else if (street.error) {
    el.textContent = street.error;
    if (alt) alt.innerHTML = '';
  } else if (street.total > 0) {
    const fb = street.usedFallback ? ` (بحث عن «${street.activeQuery}»)` : '';
    el.textContent = `متحدث ${street.cur} من ${street.total}${fb}`;
    if (alt) alt.innerHTML = '';
  } else {
    el.textContent = acc === 'nz' ? 'لا مقاطع مطابقة في نيوزيلندا — جرّب لهجة قريبة أو الرابط المباشر:' : 'لم يُعثر على مقاطع مطابقة داخل المشغّل — جرّب الرابط المباشر بالأسفل.';
    if (alt) alt.innerHTML = acc === 'nz'
      ? `<button class="btn small outline" data-action="ygAccent" data-acc="aus">جرّب أستراليا</button><button class="btn small outline" data-action="ygAccent" data-acc="">جرّب كل اللهجات</button>`
      : '';
  }
  const badge = $('.street-badge');
  if (badge) badge.textContent = streetAccentBadge(acc);
  const link = $('.street-fallback');
  if (link) link.href = `https://youglish.com/pronounce/${encodeURIComponent(street.activeQuery)}/english${acc ? '/' + acc : ''}`;
  updateStreetControls();
}
function renderStreetModal() {
  const root = streetRoot();
  if (!street) { root.innerHTML = ''; return; }
  const acc = street.accent;
  const directUrl = `https://youglish.com/pronounce/${encodeURIComponent(street.activeQuery)}/english${acc ? '/' + acc : ''}`;
  const teAkaUrl = street.isMaori ? `https://maoridictionary.co.nz/search?keywords=${encodeURIComponent(maoriSearchTerm(street.query))}` : '';
  const qChips = (street.queries && street.queries.length > 1)
    ? `<div class="street-qchips" ${street.blind ? 'style="display:none"' : ''}>${street.queries.map(q => `<button class="${q.toLowerCase() === street.query.toLowerCase() ? 'on' : ''}" data-action="ygQuery" data-q="${esc(q)}" dir="ltr">${esc(q)}</button>`).join('')}</div>`
    : '';
  const accRow = `<div class="street-accents">${STREET_ACCENTS.map(([code, lbl]) => `<button class="${acc === code ? 'on' : ''}" data-action="ygAccent" data-acc="${code}">${lbl}</button>`).join('')}</div>`;
  const speedRow = `<div class="street-tools-row"><div class="street-speeds"><span class="lbl" style="align-self:center">السرعة:</span>${[0.75, 0.9, 1].map(r => `<button class="${street.speed === r ? 'on' : ''}" data-action="ygSpeed" data-r="${r}" dir="ltr">${r === 1 ? '1.0×' : r + '×'}</button>`).join('')}</div><div style="display:flex;gap:5px"><button class="blind-toggle ${street.blind ? 'on' : ''}" data-action="ygBlind">${street.blind ? '👁️ اكشف النص' : '🙈 سماع أعمى'}</button><button class="blind-toggle ${street.clozeMode ? 'cloze-on' : ''}" data-action="ygCloze">${street.clozeMode ? '🎯 إيقاف الفراغ' : '🎯 تحدي الفراغ'}</button></div></div>`;
  const isFav = (S.coach.streetFavs || []).some(f => f.query.toLowerCase() === street.query.toLowerCase() && (f.accent || '') === (acc || ''));
  root.innerHTML = `<div class="street-backdrop" data-action="streetBackdrop">
    <div class="street-sheet" role="dialog" aria-modal="true" aria-label="من الشارع النيوزيلندي">
      <div class="street-head"><h3>🎬 من الشارع النيوزيلندي</h3><span class="street-badge">${streetAccentBadge(acc)}</span><button class="street-x" data-action="streetClose" aria-label="إغلاق">✕</button></div>
      <div class="street-q"><div><b id="street-q-en" class="${street.blind ? 'blind-q' : 'en'}" ${street.blind ? '' : 'dir="ltr"'}>${street.blind ? '🙈 اسمع أولاً — النص مخفي' : esc(street.query)}</b>${street.ar ? `<small>${esc(street.ar)}</small>` : ''}</div><div style="display:flex;gap:5px"><button class="s-ctrl-btn ${isFav ? 'on' : ''}" data-action="ygFav" title="احفظ المقطع في المفضلة">${isFav ? '🔖' : '🏷️'}</button><button class="s-ctrl-btn ${street.savedStar ? 'on' : ''}" data-action="ygSaveStar" title="أضف لـ المهمة عندي">⭐</button></div></div>
      ${qChips}
      ${accRow}
      ${speedRow}
      <div class="street-status" id="street-status">⏳ جاري التحميل…</div>
      <div class="street-alt-accent" id="street-alt-accent"></div>
      <div class="yg-wrap ${street.blind ? 'yg-blind' : ''}"><div id="yg-host"><div class="yg-loading">جاري تجهيز مقاطع حقيقية من نيوزيلندا…</div></div></div>
      <div class="yg-caption-wrap" id="yg-cap-wrap" style="display:none"><div class="yg-caption-box ${street.blind ? 'blurred' : ''}" id="yg-cap-box"></div><div class="yg-caption-veil" id="yg-cap-veil" data-action="ygBlind" style="display:${street.blind ? 'flex' : 'none'}">👁️ اضغط لكشف النص</div></div>
      <div class="yg-cloze-box" id="yg-cloze-box" style="display:none">
        <div style="font-size:12.5px;font-weight:800;color:#9c36b5">🎯 اكتب الكلمة/العبارة اللي قالها المتحدث الحقيقي بالفراغ:</div>
        <div class="yg-cl-row"><input id="yg-cloze-in" dir="ltr" placeholder="اكتب ما سمعت…" autocomplete="off"><button class="btn small primary" data-action="ygClozeCheck">تحقق</button><button class="btn small outline" data-action="ygClozeReveal">👁️</button></div>
        <div class="yg-cloze-res" id="yg-cloze-res"></div>
      </div>
      <div class="street-ctrl">
        <button class="btn outline" data-action="ygPrev" disabled>⏮️ السابق</button>
        <button class="btn outline" data-action="ygBack" disabled>⏪ -5ث</button>
        <button class="btn outline" data-action="ygReplay" disabled>🔁 أعد</button>
        <button class="btn blue" data-action="ygNext" disabled>⏭️ كيوي آخر</button>
      </div>
      <a id="street-teaka" class="teaka-btn" href="${teAkaUrl || '#'}" target="_blank" rel="noopener noreferrer" style="display:${teAkaUrl ? 'flex' : 'none'}">🌿 استمع للنطق الماوري الموثّق (قاموس Te Aka)</a>
      <a class="street-fallback" href="${directUrl}" target="_blank" rel="noopener noreferrer">فتح في YouGlish مباشرة ↗</a>
    </div>
  </div>`;
  updateStreetStatus();
}
function fetchStreetQuery(mySession, query, accent) {
  mySession.query = query;
  mySession.activeQuery = query;
  mySession.accent = accent;
  mySession.loading = true;
  mySession.total = 0;
  mySession.cur = 0;
  mySession.caption = '';
  mySession.clozeSolved = false;
  mySession.clozeTarget = query;
  mySession.clozeFeedback = '';
  mySession.usedFallback = false;
  mySession.triedFallback = false;
  mySession.error = '';
  mySession.isMaori = isMaoriWord(query);
  syncStreetHeader();
  updateStreetStatus();
  updateStreetCaption();
  try { ygWidget.fetch(query, 'english', accent || undefined); } catch { mySession.loading = false; updateStreetStatus(); }
}
function openStreetKiwi(query, arHint = '', opts = {}) {
  stopRec();
  stopCoachRec();
  stopAudio();
  const clean = String(query || '').replace(/[?.!…]+/g, '').trim();
  if (!clean) return;
  const queries = Array.isArray(opts.queries) && opts.queries.length
    ? [...new Set([clean, ...opts.queries.map(x => String(x || '').replace(/[?.!…]+/g, '').trim()).filter(Boolean)])]
    : [clean];
  const acc = opts.accent != null ? opts.accent : 'nz';
  const blind = !!opts.blind;
  recordStreetHistory(clean);
  document.body.style.overflow = 'hidden';
  street = {
    query: clean,
    activeQuery: clean,
    queries,
    accent: acc,
    speed: 1,
    blind,
    clozeMode: !!opts.cloze,
    clozeSolved: false,
    clozeTarget: clean,
    clozeFeedback: '',
    caption: '',
    ar: arHint || '',
    loading: true,
    total: 0,
    cur: 0,
    usedFallback: false,
    triedFallback: false,
    error: '',
    isMaori: isMaoriWord(clean),
    savedStar: false
  };
  renderStreetModal();
  const mySession = street;
  loadYG().then(() => {
    if (street !== mySession) return;
    const host = $('#yg-host');
    if (!host) return;
    host.innerHTML = '';
    const w = Math.max(280, Math.min(520, window.innerWidth - 36));
    ygWidget = new window.YG.Widget('yg-host', {
      width: w,
      components: 8,
      autoStart: 1,
      backgroundColor: '#ffffff',
      captionColor: '#1f2937',
      markerColor: '#fef08a',
      captionSize: 18,
      events: {
        onFetchDone: e => {
          if (street !== mySession) return;
          if (e.totalResult > 0) {
            street.loading = false;
            street.total = e.totalResult;
            street.cur = 1;
            updateStreetStatus();
          } else if (!street.triedFallback) {
            const fb = pickFallbackQuery(street.query);
            street.triedFallback = true;
            if (fb && fb.toLowerCase() !== street.activeQuery.toLowerCase()) {
              street.activeQuery = fb;
              street.usedFallback = true;
              try { ygWidget.fetch(fb, 'english', street.accent || undefined); } catch { street.loading = false; updateStreetStatus(); }
              return;
            }
            street.loading = false;
            street.total = 0;
            updateStreetStatus();
          } else {
            street.loading = false;
            street.total = 0;
            updateStreetStatus();
          }
        },
        onVideoChange: e => {
          if (street !== mySession) return;
          if (e && e.trackNumber) {
            street.cur = e.trackNumber;
            street.caption = '';
            updateStreetStatus();
            updateStreetCaption();
          }
          try { if (ygWidget && ygWidget.setSpeed && street.speed !== 1) ygWidget.setSpeed(street.speed); } catch { }
        },
        onCaptionChange: e => {
          if (street !== mySession) return;
          if (e && e.caption) { street.caption = e.caption; updateStreetCaption(); }
        },
        onPlayerReady: () => {
          if (street !== mySession) return;
          try { if (ygWidget && ygWidget.setSpeed && street.speed !== 1) ygWidget.setSpeed(street.speed); } catch { }
          updateStreetControls();
        },
        onPlayerStateChange: () => {
          if (street !== mySession) return;
          updateStreetControls();
        },
        onCaptionConsumed: () => {
          if (street !== mySession) return;
          updateStreetControls();
        },
        onError: () => {
          if (street !== mySession) return;
          street.loading = false;
          street.error = '⚠️ تعذّر تشغيل المشغّل المضمّن — يمكنك فتح المقاطع مباشرة من الرابط بالأسفل.';
          updateStreetStatus();
        }
      }
    });
    ygWidget.fetch(clean, 'english', acc || undefined);
  }).catch(() => {
    if (street !== mySession) return;
    street.loading = false;
    street.error = '⚠️ تعذّر الاتصال بـ YouGlish — تحقّق من الإنترنت أو افتح الرابط المباشر بالأسفل.';
    const host = $('#yg-host');
    if (host) host.innerHTML = `<div class="yg-loading">اضغط «فتح في YouGlish مباشرة ↗» بالأسفل لمشاهدة مقاطع كيوي حقيقية.</div>`;
    updateStreetStatus();
  });
}
function closeStreetKiwi() {
  stopDictation();
  try { if (ygWidget && ygWidget.pause) ygWidget.pause(); } catch { }
  ygWidget = null;
  street = null;
  document.body.style.overflow = '';
  const r = $('#street-root');
  if (r) r.innerHTML = '';
}

/* ----- اللهجة: خريطة تحوّل العلل + استوديو ردّد وقارن ----- */
const VOWEL_MAP = {
  kit: { id: 'kit', label: 'i', sub: 'fish / six', title: 'تحوّل حرف i القصير (KIT)', ex: ['fish', 'chips', 'six'], yg: 'fish and chips', desc: 'ينسحب حرف i للخلف نحو وسط الفم (ə)، فتسمع fish قريبة من «فَش» وsix قريبة من «سَكس». هذه أشهر بصمة في اللهجة النيوزيلندية!' },
  dress: { id: 'dress', label: 'e', sub: 'pen / bed', title: 'ارتفاع حرف e القصير (DRESS)', ex: ['pen', 'bed', 'ten'], yg: 'pen', desc: 'يرتفع حرف e ليقترب من i، فقد تسمع pen كأنها pin، وbed كأنها bid، وten كأنها tin.' },
  trap: { id: 'trap', label: 'a', sub: 'bad / cat', title: 'ارتفاع حرف a القصير (TRAP)', ex: ['bad', 'bag', 'cat'], yg: 'bad', desc: 'يرتفع حرف a ليقترب من e، فتسمع bad قريبة من bed، وbag قريبة من beg.' },
  nonrhotic: { id: 'nonrhotic', label: 'r', sub: 'car / water', title: 'إسقاط حرف r في النهاية', ex: ['car', 'water', 'park'], yg: 'water', desc: 'حرف r لا يُنطق في نهاية الكلمة أو قبل حرف ساكن، فتتحوّل car إلى «كا»، وwater إلى «ووتَ»، وpark إلى «باك».' },
  near: { id: 'near', label: 'eer=air', sub: 'beer ≈ bear', title: 'اندماج NEAR و SQUARE', ex: ['beer', 'bear', 'chair'], yg: 'beer', desc: 'كثير من النيوزيلنديين ينطقون beer وbear وear وair وcheer وchair بنفس الصوت تقريباً — السياق هو الذي يحسم المعنى!' }
};
const RULE_YG = ['fish and chips', 'pen', 'bad', 'water', 'beer', 'barbie', 'soon', 'petrol', 'docket', 'plaster', 'whanau', 'gonna'];

function vowelMapCard() {
  const cur = VOWEL_MAP[vowelSel] || VOWEL_MAP.kit;
  const node = (id, x, y, w = 82) => {
    const v = VOWEL_MAP[id];
    const on = vowelSel === id ? 'on' : '';
    return `<g class="vmap-node ${on}" data-action="vowelPick" data-v="${id}" tabindex="0" role="button" aria-label="${esc(v.title)}">
      <rect class="vn-bg" x="${x - w / 2}" y="${y - 24}" width="${w}" height="48" rx="14"></rect>
      <text class="vn-lbl" x="${x}" y="${y - 3}" text-anchor="middle">${esc(v.label)}</text>
      <text class="vn-sub" x="${x}" y="${y + 13}" text-anchor="middle">${esc(v.sub)}</text>
    </g>`;
  };
  return `<div class="card"><h3>🗺️ خريطة لهجة الكيوي التفاعلية</h3>
    <p style="margin-top:0;font-size:14px;color:var(--mute)">اضغط على أي صوت في مخطط الفم لتسمع كيف يغيّر النيوزيلنديون حروف العلة:</p>
    <svg class="vmap-svg" viewBox="0 0 360 225" direction="ltr" aria-label="خريطة تحوّل حروف العلة النيوزيلندية">
      <defs>
        <marker id="vArr" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 z" fill="#1cb0f6"></path>
        </marker>
      </defs>
      <polygon points="48,30 312,30 278,196 105,196" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="2" stroke-dasharray="5,4"></polygon>
      <text class="vmap-grid-txt" x="56" y="20">أمام الفم</text>
      <text class="vmap-grid-txt" x="266" y="20">خلف الفم</text>
      <text class="vmap-grid-txt" x="10" y="64">مرتفع</text>
      <text class="vmap-grid-txt" x="10" y="182">منخفض</text>
      <!-- أسهم التحوّل الكيوي -->
      <path d="M 106 154 L 102 140" stroke="#1cb0f6" stroke-width="2.8" fill="none" marker-end="url(#vArr)"></path>
      <path d="M 100 88 L 100 81" stroke="#1cb0f6" stroke-width="2.8" fill="none" marker-end="url(#vArr)"></path>
      <path d="M 142 52 L 194 52" stroke="#1cb0f6" stroke-width="2.8" fill="none" marker-end="url(#vArr)"></path>
      <circle cx="218" cy="52" r="14" fill="rgba(255,200,0,0.22)" stroke="#e5b400" stroke-width="2"></circle>
      <text x="218" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#b88d00">ə</text>
      ${node('kit', 100, 52, 78)}
      ${node('dress', 100, 114, 78)}
      ${node('trap', 112, 180, 78)}
      ${node('near', 268, 96, 96)}
      ${node('nonrhotic', 260, 174, 94)}
    </svg>
    <div class="vmap-detail">
      <h4>${esc(cur.title)}</h4>
      <p>${esc(cur.desc)}</p>
      <div class="chips">${cur.ex.map(w => `<button class="chip-w" data-action="sayX" data-w="${w}">🔊 ${en(w)}</button>`).join('')}</div>
      <button class="btn small outline street-btn" data-action="street" data-q="${esc(cur.yg)}" data-ar="${esc(cur.title)}">🎬 اسمعها من كيوي حقيقي</button>
    </div>
  </div>`;
}

let audioCtx = null;
function getAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  return audioCtx;
}
function estimatePitch(frame, sr) {
  const minLag = Math.floor(sr / 390);
  const maxLag = Math.floor(sr / 75);
  let energy = 0;
  for (let i = 0; i < frame.length; i++) energy += frame[i] * frame[i];
  if (energy < 1e-5) return 0;
  let bestLag = 0, bestCorr = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0, normA = 0, normB = 0;
    for (let i = 0; i < frame.length - lag; i++) {
      const a = frame[i], b = frame[i + lag];
      sum += a * b; normA += a * a; normB += b * b;
    }
    const denom = Math.sqrt(normA * normB);
    const c = denom > 0 ? sum / denom : 0;
    if (c > bestCorr) { bestCorr = c; bestLag = lag; }
  }
  return bestCorr > 0.36 && bestLag > 0 ? sr / bestLag : 0;
}
function smoothArr(arr) {
  return arr.map((v, i) => {
    if (v == null) return null;
    const vals = [arr[i - 1], v, arr[i + 1]].filter(x => x != null);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });
}
async function analyzeAudioSource(url) {
  try {
    const ac = getAudioCtx();
    if (!ac) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const audio = await ac.decodeAudioData(buf);
    const sr = audio.sampleRate;
    const ch0 = audio.getChannelData(0);
    const len = ch0.length;
    const mono = ch0;
    // اكتشاف حدود الكلام الفعلي
    const win = Math.max(128, Math.floor(sr * 0.02));
    const rmsFrames = [];
    let maxRms = 0;
    for (let i = 0; i < len; i += win) {
      let s = 0, end = Math.min(len, i + win);
      for (let j = i; j < end; j++) s += mono[j] * mono[j];
      const r = Math.sqrt(s / Math.max(1, end - i));
      rmsFrames.push(r);
      if (r > maxRms) maxRms = r;
    }
    if (maxRms < 1e-4) return null;
    const thr = maxRms * 0.09;
    let firstF = rmsFrames.findIndex(r => r > thr);
    let lastF = rmsFrames.length - 1;
    while (lastF > firstF && rmsFrames[lastF] <= thr) lastF--;
    if (firstF < 0) firstF = 0;
    const startIdx = Math.max(0, (firstF - 1) * win);
    const endIdx = Math.min(len, (lastF + 2) * win);
    const active = mono.subarray(startIdx, endIdx);
    const activeDur = Math.max(0.15, active.length / sr);

    // غلاف الطاقة: 80 عموداً
    const BINS = 80;
    const env = [];
    let envMax = 0;
    for (let b = 0; b < BINS; b++) {
      const a = Math.floor(b * active.length / BINS);
      const z = Math.max(a + 1, Math.floor((b + 1) * active.length / BINS));
      let s = 0;
      for (let i = a; i < z; i++) s += active[i] * active[i];
      const r = Math.sqrt(s / (z - a));
      env.push(r);
      if (r > envMax) envMax = r;
    }
    const envNorm = env.map(v => envMax > 0 ? v / envMax : 0);

    // منحنى النبرة (F0): 40 إطاراً، مطبّعاً بنصف-نغمة نسبةً للمتوسط الوسيط
    const PBINS = 40;
    const pWin = Math.min(active.length, Math.floor(sr * 0.032));
    const rawF0 = [];
    for (let k = 0; k < PBINS; k++) {
      const center = Math.floor((k + 0.5) * active.length / PBINS);
      const a = Math.max(0, Math.min(active.length - pWin, center - (pWin >> 1)));
      rawF0.push(estimatePitch(active.subarray(a, a + pWin), sr));
    }
    const voiced = rawF0.filter(f => f > 0).sort((a, b) => a - b);
    let pitch = rawF0.map(() => null);
    let endRise = 0;
    if (voiced.length >= 4) {
      const med = voiced[voiced.length >> 1];
      pitch = smoothArr(rawF0.map(f => f > 0 ? Math.max(-10, Math.min(10, 12 * Math.log2(f / med))) : null));
      const midVals = pitch.slice(8, 28).filter(x => x != null);
      const endVals = pitch.slice(28).filter(x => x != null);
      if (midVals.length && endVals.length) {
        endRise = (endVals.reduce((a, b) => a + b, 0) / endVals.length) - (midVals.reduce((a, b) => a + b, 0) / midVals.length);
      }
    }
    return { dur: activeDur, env: envNorm, pitch, endRise };
  } catch { return null; }
}
function pearson(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) {
    const xa = a[i] - ma, xb = b[i] - mb;
    num += xa * xb; da += xa * xa; db += xb * xb;
  }
  const den = Math.sqrt(da * db);
  return den > 1e-6 ? num / den : 0;
}
function compareAcoustics(ref, usr) {
  if (!ref || !usr) return null;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const durRatio = Math.min(ref.dur, usr.dur) / Math.max(ref.dur, usr.dur);
  const durScore = clamp((durRatio - 0.35) / 0.55, 0, 1);

  let bestEnv = -1;
  for (let shift = -4; shift <= 4; shift++) {
    const ra = [], ua = [];
    for (let i = 0; i < ref.env.length; i++) {
      const j = i + shift;
      if (j >= 0 && j < usr.env.length) { ra.push(ref.env[i]); ua.push(usr.env[j]); }
    }
    const r = pearson(ra, ua);
    if (r > bestEnv) bestEnv = r;
  }
  const envScore = clamp((bestEnv + 0.1) / 0.85, 0, 1);

  const rp = [], up = [];
  for (let i = 0; i < Math.min(ref.pitch.length, usr.pitch.length); i++) {
    if (ref.pitch[i] != null && usr.pitch[i] != null) { rp.push(ref.pitch[i]); up.push(usr.pitch[i]); }
  }
  let pct;
  if (rp.length >= 6) {
    const pCorr = pearson(rp, up);
    const pitchScore = clamp((pCorr + 0.2) / 0.9, 0, 1);
    pct = Math.round(clamp(0.32 * durScore + 0.40 * envScore + 0.28 * pitchScore, 0, 1) * 100);
  } else {
    pct = Math.round(clamp(0.42 * durScore + 0.58 * envScore, 0, 1) * 100);
  }

  const tips = [];
  if (usr.dur < ref.dur * 0.78) tips.push('أسرع قليلاً من الكيوي — جرّب الإبطاء ومجاراة الإيقاع');
  else if (usr.dur > ref.dur * 1.32) tips.push('أبطأ قليلاً من الكيوي — حاول ربط الكلمات بسلاسة أكثر');
  if (ref.endRise > 1.8 && usr.endRise < 0.8) tips.push('انتبه لرفع النبرة في نهاية العبارة (نبرة الكيوي الصاعدة ↗)');
  if (envScore < 0.52) tips.push('حاول مطابقة أماكن الشدّة والوقفات مع الموجة الزرقاء');

  const headline = pct >= 78 ? 'تطابق رائع وإيقاع كيوي ممتاز! 🌟' : pct >= 55 ? 'مقارب جداً! جرّب محاولة أخرى لتحسين النبرة 👍' : 'بداية جيدة — اسمع الأصلي ببطء ثم قلّده 👂';
  const tip = tips.length ? tips[0] : 'حافظ على نفس الإيقاع وتوزيع الوقفات بين الكلمات.';
  return { pct, headline, tip, tier: pct >= 78 ? 'hi' : pct >= 55 ? 'mid' : '' };
}
function drawHalfWave(ctx, data, y0, h, w, barColor, label) {
  const padX = 12, midY = y0 + h / 2, maxBar = h * 0.36;
  ctx.fillStyle = barColor;
  ctx.globalAlpha = 0.55;
  if (data && data.env) {
    const n = data.env.length;
    const step = (w - padX * 2) / n;
    const bw = Math.max(1.5, step * 0.62);
    for (let i = 0; i < n; i++) {
      const bh = Math.max(2, data.env[i] * maxBar);
      ctx.fillRect(padX + i * step, midY - bh, bw, bh * 2);
    }
    ctx.globalAlpha = 1;
    // خط منحنى النبرة (Pitch) بلون ذهبي
    if (data.pitch) {
      ctx.strokeStyle = '#f5a623';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      let pen = false;
      const pn = data.pitch.length;
      for (let i = 0; i < pn; i++) {
        const p = data.pitch[i];
        if (p == null) { pen = false; continue; }
        const px = padX + (i + 0.5) * (w - padX * 2) / pn;
        const py = midY - Math.max(-1, Math.min(1, p / 9)) * (h * 0.38);
        if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else {
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = barColor;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padX, midY); ctx.lineTo(w - padX, midY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.7;
    ctx.font = '600 12px "Segoe UI", Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, w / 2, midY - 8);
    ctx.globalAlpha = 1;
  }
}
function drawShadowCanvas() {
  const cv = $('#studio-canvas');
  if (!cv || !shadow) return;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(240, cv.clientWidth || 300);
  const h = 152;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);
  c.clearRect(0, 0, w, h);
  const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches;
  c.strokeStyle = isDark ? '#2f4650' : '#dde3e8';
  c.lineWidth = 1;
  c.beginPath(); c.moveTo(10, h / 2); c.lineTo(w - 10, h / 2); c.stroke();
  drawHalfWave(c, shadow.refData, 4, h / 2 - 6, w, '#1cb0f6', 'جاري قراءة موجة الكيوي…');
  drawHalfWave(c, shadow.userData, h / 2 + 2, h / 2 - 6, w, '#58cc02', 'اضغط «سجّل» لترى موجتك ونبرتك هنا');
}
function ensureRefAnalysis(sh) {
  if (!sh || sh.refData || sh.refLoading) return;
  sh.refLoading = true;
  const url = sh.refUrl || `audio/${vdir()}/${sh.it.id}.s.mp3`;
  analyzeAudioSource(url).then(data => {
    if (shadow !== sh) return;
    sh.refData = data;
    sh.refLoading = false;
    if (sh.userData) sh.score = compareAcoustics(sh.refData, sh.userData);
    if (view === 'accent' && !sess && !coachSess && !quiz && !dlg) render();
  });
}

function accentView() {
  const it = shadow ? shadow.it : null, rec = shadow || {};
  const sc = rec.score;
  const shText = it ? (it.ex || it.en) : '';
  const shAr = it ? (it.exAr || it.ar) : '';
  const shYg = it ? ((it.yg && it.yg[0]) || it.en) : '';
  const shPlayAct = (it && shadow.personal) ? `data-action="sayP" data-id="${esc(it.id)}"` : (it ? `data-action="sayEx" data-id="${it.id}"` : '');
  return `${topbar()}<main class="page"><h2 style="margin:4px 0 12px">🎧 لهجة الكيوي</h2>
    ${vowelMapCard()}
    <div class="card"><h3>🎙️ استوديو ردّد وقارن</h3>${it ? `<div class="shadow-s">${en(shText)}</div><div style="color:var(--mute);font-size:15px">${esc(shAr)}</div>
      <canvas id="studio-canvas" class="studio-canvas"></canvas>
      <div class="studio-legend"><span><i style="background:#1cb0f6"></i>الأصلي (الكيوي)</span><span><i style="background:#58cc02"></i>صوتك</span><span><i style="background:#f5a623"></i>منحنى النبرة</span></div>
      ${sc ? `<div class="score-box ${sc.tier}"><div class="score-ring">${sc.pct}%</div><div class="score-meta"><b>${esc(sc.headline)}</b><small>${esc(sc.tip)}</small></div></div>` : ''}
      <div class="speed-row"><span>السرعة:</span>${[0.7, 0.78, 0.85, 1].map(r => `<button class="${shadowRate === r ? 'on' : ''}" data-action="shadowRate" data-r="${r}" dir="ltr">${r === 1 ? '1.0×' : r + '×'}</button>`).join('')}</div>
      <div class="rec-row"><button class="btn small blue" ${shPlayAct}>🔊 الأصلي</button>
      <button class="btn small ${rec.on ? 'danger' : 'primary'}" data-action="record">${rec.on ? '⏹ إيقاف' : '🎙️ سجّل'}</button>
      ${rec.url ? '<button class="btn small outline" data-action="compare">🔁 مقارنة متتابعة</button>' : ''}</div>
      <div class="rule-foot"><button class="btn ghost small" data-action="shadowNext">جملة أخرى ←</button><button class="street-mini" data-action="street" data-q="${esc(shYg)}" data-ar="${esc(shAr)}">🎬 من الشارع</button></div>` :
      '<p style="margin-top:0">اسمع الجملة، سجّل صوتك، وشاهد مقارنة موجتك ومنحنى النبرة مع المتحدث النيوزيلندي مباشرة في متصفحك (التسجيل يبقى في جهازك ولا يُرسل).</p><button class="btn blue block" data-action="shadowNext">ابدأ الاستوديو</button>'}</div>
    <div class="card"><h3>👂 أي كلمة سمعت؟</h3><p style="margin-top:0">كلمتان متقاربتان، بصوت نيوزيلندي. بعض الأزواج صعبة خصوصاً على المتحدث بالعربية، مثل p و b.</p>
      <button class="btn primary block" data-action="quiz">ابدأ (10 أسئلة)</button></div>
    ${ACCENT.rules.map((r, ri) => `<div class="card"><h3>${r.t}</h3><p style="margin-top:0">${esc(r.d)}</p><div class="chips">${r.words.map(w => `<button class="chip-w" data-action="sayX" data-w="${w}">🔊 ${en(w)}</button>`).join('')}</div><button class="btn small outline street-btn" data-action="street" data-q="${esc(RULE_YG[ri] || r.words[0])}" data-ar="${esc(r.t)}">🎬 اسمعها من كيويين حقيقيين</button></div>`).join('')}
    <div class="tip">يجمع التطبيق بين النطق النيوزيلندي المولّد داخل الدروس وأصوات النيوزيلنديين الحقيقيين عبر زر «🎬 من الشارع النيوزيلندي».</div></main>${navbar()}`;
}
const stopRec = () => { if (shadow && shadow.on) shadow.mr.stop(); };
function startQuiz() {
  stopRec();
  quiz = { n: 0, right: 0, list: shuf(ACCENT.pairs).slice(0, 10).map(p => ({ p, a: pick(p), v: pick(['f', 'm']) })), sel: null };
  render(); sayX(quiz.list[0].a, quiz.list[0].v);
}
function quizView() {
  const z = quiz, top = w => `<div class="s-top"><button class="x" data-action="quizEnd" aria-label="إغلاق">✕</button><div class="bar"><i style="width:${w}%"></i></div></div>`;
  if (z.n >= z.list.length) return `<div class="sess">${top(100)}<div class="s-body sum"><div class="em">${z.right >= 8 ? '🏆' : '👂'}</div><h1>${z.right} من ${z.list.length}</h1><p>${z.right >= 8 ? 'أذنك ممتازة!' : 'كرّرها كل يوم، الأذن تتعوّد بالتدريب.'}</p></div><div class="s-foot"><button class="btn primary" data-action="quizEnd">تم</button></div></div>`;
  const q = z.list[z.n];
  return `<div class="sess">${top(z.n / z.list.length * 100)}<div class="s-body"><h2>أي كلمة سمعت؟</h2><button class="listen-btn" data-action="quizPlay" aria-label="استمع">🔊</button>
    <div class="opts">${q.p.map(w => `<button class="opt en ${z.sel ? (w === q.a ? 'right' : w === z.sel ? 'wrong' : '') : ''}" data-action="quizPick" data-w="${w}">${esc(w)}</button>`).join('')}</div>
    ${z.sel ? '<p style="color:var(--mute)">اضغط على أي كلمة لتسمع الفرق.</p>' : ''}</div>
    ${z.sel ? `<div class="s-foot"><button class="btn ${z.sel === q.a ? 'primary' : 'danger'}" data-action="quizNext">متابعة</button></div>` : ''}</div>`;
}
function shadowNext() {
  if (shadow && shadow.on) return;
  if (shadow && shadow.url) URL.revokeObjectURL(shadow.url);
  const seen = ITEMS.filter(i => isSeen(i.id));
  shadow = { it: pick((seen.length ? seen : U[0].items).filter(i => !shadow || i !== shadow.it)), refData: null, userData: null, score: null };
  render();
  ensureRefAnalysis(shadow);
  say(shadow.it, 's', false, null, shadowRate);
}
async function record() {
  const sh = shadow; if (!sh) return;
  if (sh.on) { sh.mr.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('التسجيل غير مدعوم في هذا المتصفح'); return; }
  stopAudio();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (shadow !== sh) { stream.getTracks().forEach(t => t.stop()); return; }
    const chunks = [], mr = sh.mr = new MediaRecorder(stream);
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => {
      stream.getTracks().forEach(t => t.stop()); sh.on = false;
      if (sh.url) URL.revokeObjectURL(sh.url);
      sh.url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
      sh.userData = null; sh.score = null;
      if (view === 'accent' && !sess && !quiz && !dlg) { render(); compare(); }
      analyzeAudioSource(sh.url).then(data => {
        if (shadow !== sh) return;
        sh.userData = data;
        if (sh.refData && sh.userData) sh.score = compareAcoustics(sh.refData, sh.userData);
        if (view === 'accent' && !sess && !quiz && !dlg) render();
      });
    };
    mr.start(); sh.on = true; render();
    setTimeout(() => { if (sh.on) mr.stop(); }, 12000);
  } catch { toast('🎙️ اسمح للمتصفح باستخدام الميكروفون'); }
}
const compare = () => {
  if (!shadow || !shadow.it) return;
  const done = () => shadow && shadow.url && play(shadow.url);
  if (shadow.personal) playPersonal(shadow.it, { rate: shadowRate, done });
  else say(shadow.it, 's', false, done, shadowRate);
};
function openShadowForPersonal(it) {
  stopRec(); stopCoachRec();
  if (shadow && shadow.url) URL.revokeObjectURL(shadow.url);
  shadow = { it, personal: true, refUrl: `audio/p/${it.id}.mp3`, refData: null, userData: null, score: null };
  coachSess = null; view = 'accent'; render(); window.scrollTo(0, 0);
  ensureRefAnalysis(shadow);
  playPersonal(it, { rate: shadowRate });
}

/* ----- الحوارات ----- */
function startDialog(ui) {
  stopRec();
  const L = DIALOGS[ui].lines;
  dlg = { ui, n: 0, bad: [], opts: null };
  dlgOpts(); if (!L[0].wrong) reveal(); else render();
}
function dlgOpts() { const l = DIALOGS[dlg.ui].lines[dlg.n]; dlg.bad = []; dlg.opts = l && l.wrong ? shuf([l.en, ...l.wrong]) : null; }
function reveal() { const i = dlg.n++; dlgOpts(); render(); sayLine(dlg.ui, i); }
function playAllLines(d, i = 0) { if (dlg !== d || i >= DIALOGS[d.ui].lines.length) return; sayLine(d.ui, i, () => playAllLines(d, i + 1)); }
function playAll() {
  const d = dlg; if (!d) return;
  stopAudio();
  player.onerror = () => playAllLines(d, 0);
  player.src = `audio/d/d${d.ui + 1}.mp3`;
  player.defaultPlaybackRate = player.playbackRate = 1;
  const p = player.play(); if (p && p.catch) p.catch(() => playAllLines(d, 0));
}
function dialogView() {
  const D = DIALOGS[dlg.ui], L = D.lines, end = dlg.n >= L.length;
  const lines = L.slice(0, dlg.n).map((l, i) => `<button class="line ${l.wrong ? 'me' : ''}" data-action="line" data-i="${i}">🔊 ${en(l.en)}<small>${esc(l.ar)}</small></button>`).join('');
  const opts = dlg.opts ? `<p class="your-turn">دورك: ما الردّ المناسب؟</p><div class="opts">${dlg.opts.map((o, i) => `<button class="opt en ${dlg.bad.includes(o) ? 'wrong' : ''}" data-action="dlgPick" data-i="${i}" ${dlg.bad.includes(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>` : '';
  const foot = end ? '<div class="s-foot"><button class="btn outline" data-action="playAll">🔊 الحوار كاملاً</button><button class="btn primary" data-action="dlgDone">إنهاء</button></div>'
    : dlg.opts ? '' : '<div class="s-foot"><button class="btn primary" data-action="dlgNext">متابعة</button></div>';
  return `<div class="sess"><div class="s-top"><button class="x" data-action="dlgClose" aria-label="إغلاق">✕</button><div class="bar"><i style="width:${dlg.n / L.length * 100}%"></i></div></div>
    <div class="s-body"><h2>💬 ${esc(D.title)}</h2><div class="lines">${lines}</div>${opts}${end ? `<div class="tip">💡 ${esc(D.tip)}</div>` : ''}</div>${foot}</div>`;
}

/* ----- session views ----- */
function introView() {
  const s = sess, it = s.items[s.intro];
  return `<div class="sess"><div class="s-top"><button class="x" data-action="quit" aria-label="إغلاق">✕</button>
    <div class="bar"><i style="width:${(s.intro) / s.items.length * 100}%"></i></div></div>
    <div class="s-body"><h2>كلمات جديدة (${s.intro + 1}/${s.items.length})</h2>
    <div class="intro-card"><button class="spk" style="width:64px;height:64px;font-size:30px" data-action="say" data-id="${it.id}">🔊</button>
      <div class="w">${en(it.en)}</div>${tagBadge(it) ? `<div class="tag-row">${tagBadge(it)}</div>` : ''}${pronLine(it)}<div class="m">${esc(it.ar)}</div>
      <div class="ex">${en(it.ex)} <button class="spk" style="width:36px;height:36px;font-size:16px" data-action="sayEx" data-id="${it.id}" aria-label="استمع للجملة">🔊</button><small>${esc(it.exAr)}</small></div>
      ${it.tip ? `<div class="tip" style="text-align:start">💡 ${esc(it.tip)}</div>` : ''}
      <button class="street-mini" data-action="street" data-q="${esc(it.en)}" data-ar="${esc(it.ar)}">🎬 من الشارع</button></div>
    <div class="dots">${s.items.map((_, i) => `<i class="${i === s.intro ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="s-foot"><button class="btn primary" data-action="introNext">${s.intro < s.items.length - 1 ? 'التالي' : 'ابدأ التمارين'}</button></div></div>`;
}
function feedback(ex) {
  const c = sess.cur, it = ex.it;
  const title = c.ok ? (c.almost ? 'قريب! انتبه للإملاء، وسنراجعها أبكر 👌' : pick(['ممتاز! 🎉', 'أحسنت! 👏', 'صحيح! ✅', 'رائع! 🌟'])) : (c.skipped ? 'الإجابة:' : 'الإجابة الصحيحة:');
  return `<div class="s-foot ${c.ok ? 'good' : 'bad'}"><div class="fb"><b>${title}</b>
    ${(!c.ok || c.almost) ? `<div class="ans">${en(it.en)}</div>` : ''}<div>${esc(it.ar)} ${tagBadge(it)}</div>${pronLine(it)}
    <div class="exm">${en(it.ex)} <button class="spk" style="width:32px;height:32px;font-size:14px" data-action="sayEx" data-id="${it.id}">🔊</button><div style="color:var(--mute)">${esc(it.exAr)}</div></div>
    ${it.tip ? `<div class="tip">💡 ${esc(it.tip)}</div>` : ''}
    <button class="street-mini" data-action="street" data-q="${esc(it.en)}" data-ar="${esc(it.ar)}">🎬 من الشارع</button></div>
    <button class="btn ${c.ok ? 'primary' : 'danger'}" data-action="next">متابعة</button></div>`;
}
function sessionView() {
  const s = sess;
  if (s.phase === 'intro') return introView();
  if (s.phase === 'done') return summaryView();
  const ex = s.queue[s.qi], c = s.cur, it = ex.it;
  const prog = Math.min(100, s.okCount / s.baseLen * 100);
  let body = '', foot = '';
  const optsHtml = (isEn) => `<div class="opts">${ex.opts.map((o, i) => {
    let cls = 'opt' + (isEn ? ' en' : '');
    if (c.checked) { if (o.ok) cls += ' right'; else if (c.sel === i) cls += ' wrong'; }
    else if (c.sel === i) cls += ' sel';
    return `<button class="${cls}" data-action="opt" data-i="${i}" ${c.checked ? 'disabled' : ''}>${esc(o.text)}</button>`;
  }).join('')}</div>`;

  if (ex.type === 'mcqEnAr') {
    body = `<h2>ما معنى هذه الكلمة؟</h2><div class="prompt"><button class="spk" data-action="say" data-id="${it.id}">🔊</button><div class="big">${en(it.en)}</div></div>${optsHtml(false)}`;
  } else if (ex.type === 'mcqArEn') {
    body = `<h2>كيف نقولها بالإنجليزية؟</h2><div class="prompt"><div class="big ar">${esc(it.ar)}</div></div>${optsHtml(true)}`;
  } else if (ex.type === 'listen') {
    body = `<h2>استمع واختر الكلمة الصحيحة</h2><button class="listen-btn" data-action="say" data-id="${it.id}" aria-label="استمع">🔊</button>
      <button class="btn small outline slow" data-action="slow" data-id="${it.id}">🐢 ببطء</button>${optsHtml(true)}`;
  } else if (ex.type === 'listenSent') {
    body = `<h2>استمع للجملة واختر معناها</h2><button class="listen-btn" data-action="sayEx" data-id="${it.id}" aria-label="استمع">🔊</button>
      <button class="btn small outline slow" data-action="slow" data-kind="s" data-id="${it.id}">🐢 ببطء</button>${optsHtml(false)}`;
  } else if (ex.type === 'cloze') {
    const sentence = esc(it.ex).replace(new RegExp(reEsc(esc(clozeCore(it.en))), 'i'), '<u>&nbsp;</u>');
    body = `<h2>أكمل الجملة</h2><div class="cloze en" dir="ltr">${sentence}</div><div style="color:var(--mute);margin-bottom:16px">${esc(it.exAr)}</div>${optsHtml(true)}`;
  } else if (ex.type === 'type') {
    const pat = it.en.replace(/[\p{L}\p{N}]/gu, '•');
    const cls = c.checked ? (c.ok ? 'right' : 'wrong') : '';
    body = `<h2>اكتب بالإنجليزية</h2><div class="prompt"><div class="big ar">${esc(it.ar)}</div></div>
      <div class="pattern">${esc(pat)}</div>
      <input id="ans" class="type-in ${cls}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr" value="${esc(c.val || '')}" ${c.checked ? 'readonly' : ''} placeholder="...">
      <div class="tip" style="margin-top:12px">لا تهتم بالحروف الكبيرة أو علامات التشكيل (ā = a).</div>`;
  } else if (ex.type === 'match') {
    const m = ex;
    body = `<h2>طابق الكلمات مع معانيها</h2><div class="match">
      <div class="col">${m.left.map(i => `<button class="tile en ${m.done.includes(i.id) ? 'ok' : ''} ${m.sel && m.sel.side === 'l' && m.sel.id === i.id ? 'sel' : ''} ${m.flash && m.flash.includes('l' + i.id) ? 'bad' : ''}" data-action="tile" data-side="l" data-id="${i.id}">${esc(i.en)}</button>`).join('')}</div>
      <div class="col">${m.right.map(i => `<button class="tile ${m.done.includes(i.id) ? 'ok' : ''} ${m.sel && m.sel.side === 'r' && m.sel.id === i.id ? 'sel' : ''} ${m.flash && m.flash.includes('r' + i.id) ? 'bad' : ''}" data-action="tile" data-side="r" data-id="${i.id}">${esc(i.ar)}</button>`).join('')}</div></div>`;
  }

  if (ex.type === 'match') {
    foot = ex.done.length === ex.items.length
      ? `<div class="s-foot good"><div class="fb"><b>ممتاز! 🎉</b></div><button class="btn primary" data-action="next">متابعة</button></div>` : '';
  } else if (c.checked) foot = feedback(ex);
  else {
    const ready = ex.type === 'type' ? !!(c.val && c.val.trim()) : c.sel != null;
    foot = `<div class="s-foot"><button class="btn ghost" data-action="skip">لا أعرف</button><button class="btn primary" data-action="check" ${ready ? '' : 'disabled'} style="flex:1">تحقق</button></div>`;
  }
  return `<div class="sess"><div class="s-top"><button class="x" data-action="quit" aria-label="إغلاق">✕</button><div class="bar"><i style="width:${prog}%"></i></div></div>
    <div class="s-body">${body}</div>${foot}</div>`;
}
function summaryView() {
  const s = sess, total = s.right + s.wrong, acc = total ? Math.round(s.right / total * 100) : 100;
  const tips = s.items.filter(i => i.tip);
  const tip = tips.length ? pick(tips) : null;
  return `<div class="sess"><div class="s-body sum"><div class="em">${acc >= 80 ? '🏆' : acc >= 50 ? '💪' : '🌱'}</div>
    <h1>${s.kind === 'lesson' ? 'أنهيت الدرس!' : 'انتهت المراجعة!'}</h1>
    ${s.goalHit ? '<p>🎯 حققت هدف اليوم!</p>' : ''}
    <div class="boxes"><div class="box" style="border-color:var(--gold)"><h4 style="background:var(--gold)">النقاط</h4><div dir="ltr">+${s.xp}</div></div>
      <div class="box" style="border-color:var(--green)"><h4 style="background:var(--green)">الدقة</h4><div>${acc}%</div></div>
      <div class="box" style="border-color:var(--blue)"><h4 style="background:var(--blue)">🔥 أيام</h4><div>${curStreak()}</div></div></div>
    ${tip ? `<div class="kiwi-tip">💡 <b>${en(tip.en)}</b>: ${esc(tip.tip)}</div>` : ''}
    <div class="list">${s.items.map(i => `<div class="li"><span>${s.first[i.id] === false ? '❌' : '✅'} ${en(i.en)}</span><span style="color:var(--mute);font-size:14px">${s.first[i.id] === false ? 'ستتكرر بعد قليل' : whenText(S.items[i.id].due)}</span></div>`).join('')}</div></div>
    <div class="s-foot"><button class="btn primary block" data-action="quit">متابعة</button></div></div>`;
}

/* =====================================================================
   🎬 تبويب «الشارع» — سينما اليوتيوب للناطقين الأصليين (YouGlish NZ)
   ===================================================================== */
const STREET_PLAYLISTS = [
  { t: '⚡ فكّ الدمج بالشارع (اسمعهم يبلعون الكلمات)', qs: ['what do you', 'what are you up to', 'going to', 'want to', 'would have', 'could have', 'kind of', 'sort of', 'supposed to', 'tell them', 'give her', 'let me', 'did you'] },
  { t: '🎯 الضمائر والأفعال المساعدة المضغوطة', qs: ["she'd rather", "she'd better", "she'd already", 'theirs', 'hers', 'ours', "would've", "could've", "couldn't have", "there's a"] },
  { t: '🧩 الأفعال المركّبة (OUT / UP / OFF / IN / DOWN)', qs: ['flat out', 'booked out', 'top out', 'sort out', 'burn out', 'head off', 'call off', 'top up', 'wrap up', 'pick up', 'break in', 'pitch in', 'clock in', 'flick through'] },
  { t: '⚖️ سُلّم التلطيف الكيوي (might / would / could)', qs: ['I might head off', 'might grab', 'would you mind if', 'if I were you', 'could you cover', 'when you get a chance', "might've", 'have to'] },
  { t: '💼 مقابلات الشغل في نيوزيلندا', qs: ['in my last role', 'available to start', 'typical day', 'experience working with', 'easy-going', 'just to make sure', 'ended up doing', 'keen to pitch in'] },
  { t: '🥝 كلام الكيوي والماوري الحقيقي', qs: ['sweet as', 'chur', 'kia ora', 'whanau', 'yeah nah', 'knackered', 'yeah right', "she'll be right", 'no worries', 'heaps', 'good as gold', 'dairy', 'jandals', 'chilly bin'] }
];

function dailyBlindPicks() {
  const pool = allPersonalItems().filter(i => !isFlagged(i.id) && (i.track === 'pronouns' || i.track === 'blend' || i.track === 'phrasal') && i.yg && i.yg[0]);
  let hash = 0; for (let i = 0; i < dailyBlindSeed.length; i++) hash = (hash * 31 + dailyBlindSeed.charCodeAt(i)) >>> 0;
  const picks = [], used = new Set();
  for (let k = 0; k < Math.min(3, pool.length); k++) {
    let idx = (hash + k * 17) % pool.length;
    while (used.has(idx)) idx = (idx + 1) % pool.length;
    used.add(idx);
    picks.push(pool[idx]);
  }
  return picks;
}

const cleanTitle = t => String(t || '').replace(/^(blend|pron|order|sound)-/i, '').replace(/-/g, ' ').trim();
function streetView() {
  const hist = S.coach.streetHistory || [];
  const starred = allPersonalItems().filter(i => isStarred(i.id) && i.yg && i.yg[0]);
  const blindItems = dailyBlindPicks();
  const favs = S.coach.streetFavs || [];
  const favHtml = favs.length ? `<div class="playlist-card"><h3>🔖 مفضلة الشارع (${favs.length})</h3>${favs.map((f, i) => `<div class="fav-item-row"><button class="fav-open" data-action="streetFavOpen" data-i="${i}"><b>🎬 ${en(f.query)} <small style="display:inline;color:var(--blue)">(${f.accent || 'all'})</small></b>${f.caption ? `<small dir="ltr">${esc(String(f.caption).replace(/\[\[\[|\]\]\]/g, '').slice(0, 68))}</small>` : ''}</button><button class="fav-del" data-action="streetFavDel" data-i="${i}" aria-label="حذف">✕</button></div>`).join('')}</div>` : '';
  return `${topbar()}<main class="page">
    <div class="street-hero">
      <h2>🎬 من الشارع النيوزيلندي</h2>
      <p>ابحث عن أي عبارة أو كلمة سمعتها اليوم وشاهد نيوزيلنديين حقيقيين يقولونها على يوتيوب (بدون تكلفة).</p>
      <div class="street-search-row">
        <input id="street-q" dir="ltr" placeholder="e.g. flat out, she'd rather, panel beater" value="${esc(streetSearchVal)}">
        <button class="btn" data-action="streetSearch">🎬 ابحث</button>
      </div>
      ${hist.length ? `<div class="street-qchips" style="margin-top:10px">${hist.slice(0, 6).map(h => `<button style="background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.35);color:#fff" data-action="street" data-q="${esc(h)}" dir="ltr">🕘 ${esc(h)}</button>`).join('')}</div>` : ''}
    </div>
    <div class="blind-chal-card">
      <h3>🙈 تحدي الشارع الأعمى اليومي</h3>
      <p style="margin:0;font-size:13.5px;color:var(--mute)">ثلاث جمل من نقاط ضعفك (الضمائر، الدمج، المركّبة) — النص مخفي لتعتمد على أذنك أولاً!</p>
      <div class="blind-chal-list">${blindItems.map((it, idx) => `<button class="blind-chal-item" data-action="streetBlind" data-id="${esc(it.id)}">
        <div><b>${esc(P_TRACK_BY_ID[it.track]?.icon || '🎯')} تحدي #${idx + 1} · ${esc(P_TRACK_BY_ID[it.track]?.ar || '')}</b><small>${esc(it.ar.slice(0, 58))}</small></div>
        <span class="ex-badge blind" style="margin:0">🙈 اسمع أعمى</span>
      </button>`).join('')}</div>
    </div>
    ${favHtml}
    <div class="playlist-card">
      <h3>⭐ كلماتك «المهمة عندي» في الشارع (${starred.length})</h3>
      <div class="chips">${starred.map(it => `<button class="yt-chip star" data-action="streetItem" data-id="${esc(it.id)}">🎬 ${en(it.yg[0])}</button>`).join('')}</div>
    </div>
    ${STREET_PLAYLISTS.map(pl => `<div class="playlist-card"><h3>${esc(pl.t)}</h3><div class="chips">${pl.qs.map(q => `<button class="yt-chip" data-action="street" data-q="${esc(q)}">🎬 ${en(q)}</button>`).join('')}</div></div>`).join('')}
  </main>${navbar()}`;
}

/* =====================================================================
   🎯 مدرّب خليل الشخصي (Coach) — SRS موحّد + أرضية ضمائر + سماع أعمى
   ===================================================================== */
const CONTRACTION_PAIRS = [
  ["whaddaya", "what are you"], ["whaddaya", "what do you"],
  ["whaddidya", "what did you"], ["d'ya", "do you"], ["didja", "did you"],
  ["wouldja", "would you"], ["wanna", "want to"], ["gonna", "going to"],
  ["gotta", "got to"], ["kinda", "kind of"], ["sorta", "sort of"],
  ["lemme", "let me"], ["gimme", "give me"], ["dunno", "don't know"],
  ["dunno", "do not know"], ["s'posed to", "supposed to"], ["hafta", "have to"],
  ["gedda", "get a"], ["cuppa", "cup of"],
  ["would've", "would have"], ["could've", "could have"], ["might've", "might have"],
  ["should've", "should have"], ["couldn't've", "couldn't have"],
  ["couldn't've", "could not have"], ["wouldn't've", "wouldn't have"],
  ["wouldn't've", "would not have"], ["he'd've", "he would have"],
  ["she'd", "she would"], ["she'd", "she had"], ["he'd", "he would"], ["he'd", "he had"],
  ["i'd", "i would"], ["i'd", "i had"], ["we'd", "we would"], ["we'd", "we had"],
  ["they'd", "they would"], ["they'd", "they had"], ["you'd", "you would"], ["you'd", "you had"],
  ["there's", "there is"], ["i'll", "i will"], ["we're", "we are"],
  ["'em", "them"], ["'im", "him"], ["'er", "her"]
];
function expandEn(s) {
  let out = String(s || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [shortF, fullF] of CONTRACTION_PAIRS) {
    const re = new RegExp(`(?:^| )${reEsc(shortF)}(?= |$)`, 'g');
    out = out.replace(re, m => (m.startsWith(' ') ? ' ' : '') + fullF);
  }
  return out.replace(/'/g, '').replace(/\s+/g, ' ').trim();
}
function gradeCoachTyped(input, it, mode) {
  const rawIn = String(input || '').trim();
  if (!rawIn) return 'no';
  const fIn = flat(rawIn), eIn = expandEn(rawIn).replace(/ /g, '');
  const targets = mode === 'blindListen'
    ? [it.blindTarget, ...(it.blindAccept || [])].filter(Boolean)
    : [it.transform?.answer || it.en, it.en].filter(Boolean);
  for (const t of targets) {
    const ft = flat(t), et = expandEn(t).replace(/ /g, '');
    if (fIn === ft || eIn === et) return 'exact';
  }
  for (const t of targets) {
    const ft = flat(t), et = expandEn(t).replace(/ /g, '');
    const tol = ft.length >= 12 ? 2 : ft.length >= 5 ? 1 : 0;
    if (tol && (lev(fIn, ft) <= tol || lev(eIn, et) <= tol)) return 'almost';
  }
  if (mode === 'transform' || mode === 'blindListen') {
    const stop = new Set(['the', 'a', 'an', 'to', 'is', 'am', 'are', 'in', 'on', 'at', 'of', 'for', 'and', 'but', 'it', 'that', 'this', 'my', 'your']);
    const tok = s => expandEn(s).split(' ').filter(w => w && !stop.has(w));
    const inTok = new Set(tok(rawIn));
    for (const t of targets) {
      const tTok = tok(t);
      if (!tTok.length) continue;
      const hit = tTok.filter(w => inTok.has(w)).length;
      const ratio = hit / tTok.length;
      if (mode === 'transform' && ratio >= 0.65) return 'almost';
      if (mode === 'blindListen' && hit >= tTok.length && inTok.size <= tTok.length + 2) return 'almost';
    }
  }
  return 'no';
}
/* ---------- Free Browser Speech-to-Text (Web Speech API en-NZ) ---------- */
function stopDictation() {
  if (activeDict) { try { activeDict.stop(); } catch { } activeDict = null; }
}
function startDictation({ onInterim, onFinal, onEnd } = {}) {
  if (!SpeechRec) { toast('ℹ️ الإملاء الصوتي مدعوم في Chrome / Edge — جرّب تسجيل الصوت أو الكتابة'); return false; }
  stopDictation(); stopAudio(); stopCoachRec();
  try {
    const rec = new SpeechRec();
    rec.lang = 'en-NZ'; rec.interimResults = true; rec.maxAlternatives = 1;
    let finalTxt = '';
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalTxt += ' ' + t;
        else interim += t;
      }
      if (onInterim) onInterim((finalTxt + ' ' + interim).trim());
    };
    rec.onerror = () => { toast('🎙️ تعذّر التقاط الصوت — تأكّد من إذن الميكروفون'); };
    rec.onend = () => {
      activeDict = null;
      if (finalTxt.trim() && onFinal) onFinal(finalTxt.trim());
      if (onEnd) onEnd(finalTxt.trim());
    };
    activeDict = rec;
    rec.start();
    return true;
  } catch { toast('🎙️ تعذّر بدء الإملاء الصوتي'); return false; }
}
function diffSpoken(spoken, target) {
  const sWords = new Set(expandEn(spoken).split(' ').filter(Boolean));
  const rawWords = String(target || '').split(/\s+/).filter(Boolean);
  let hit = 0;
  const html = rawWords.map(w => {
    const clean = expandEn(w).replace(/ /g, '');
    const ok = clean && (sWords.has(clean) || [...sWords].some(sw => clean.length >= 5 && lev(sw, clean) <= 1));
    if (ok) hit++;
    return `<span class="${ok ? 'w-ok' : 'w-miss'}">${esc(w)}</span>`;
  }).join(' ');
  const pct = rawWords.length ? Math.round((hit / rawWords.length) * 100) : 0;
  return { pct, html };
}

/* ---------- Context Transfer (fresh 2nd NZ scene at stage >= 2) ---------- */
const CONTEXT_TRANSFERS = {
  'p-kiwi-head-off': { ctx: 'خلصت قهوة مع زميلك بعد الدوام بالمدينة وبدك ترجع تلحق الباص.', them: 'Fancy sticking around for another one?', you: "Nah, I might head off now to catch my bus." },
  'p-kiwi-flat-out': { ctx: 'صاحبك بعتلك مسج يسألك إذا فاضي تساعدو بنقل كنب الجمعة.', them: 'Any chance you could help me move this Friday?', you: "Sorry mate, I'm flat out at work all week." },
  'p-phrasal-booked-out': { ctx: 'حاولت تحجز عند الحلاق يوم السبت الصبح قبل مناسبة.', them: 'Hey, I tried calling for a haircut on Saturday.', you: "Yeah, they're usually booked out by Thursday." },
  'p-phrasal-booked-out-state': { ctx: 'حدا سألك عن الفندق جنب البحر بالويكند الطويل.', them: 'Reckon we can still grab a room for the long weekend?', you: "We're booked out solid till Tuesday, sorry mate." },
  'p-phrasal-break-in-2': { ctx: 'زميلك لاحظ إنك لابس جزمة الشغل الجديدة بالمكتب.', them: 'Why are you wearing your work boots indoors?', you: "Just trying to break in my new boots before my shift." },
  'p-phrasal-top-up': { ctx: 'رصيد موبايلك قرب يخلص قبل ما تتصل بأهلك.', them: 'How come you stopped at the dairy?', you: "I just needed to top my phone up before I ran out." },
  'p-star-top-out': { ctx: 'بتحكي مع زميلك عن إيجارات الشقق بويلينغتون هالسنة.', them: 'Rent keeps climbing every month around here, eh.', you: "Yeah, surely it's going to top out soon." },
  'p-phrasal-sort-out': { ctx: 'توصيلة الزبون وصلت ناقصة والمشرف سألك شو بتعمل.', them: 'The client just rang about the missing box.', you: "No dramas, I'll sort it out right away." },
  'p-phrasal-flick': { ctx: 'زميلك بالورشة طلب جدول الدوام الجديد بسرعة.', them: 'Have you got next week’s roster handy?', you: "Yeah, I'll flick it to you when I get back to my desk." },
  'p-modals-might-head-off': { ctx: 'إنت بسهرة لطيفة مع الجيران بس الساعة صارت 11.', them: 'Do you want another cuppa?', you: "Cheers, I might head off soon — early start tomorrow." },
  'p-modals-could-you-flick': { ctx: 'بدك رقم الفاتورة من المحاسبة بدون ما يبين أمر مباشر.', them: 'Do you need anything else for that order?', you: "Could you flick me that invoice when you get a chance?" },
  'p-modals-could-you': { ctx: 'اضطريت تروح موعد طبيب وبدك زميلك يغطي مكانك.', them: 'Everything alright with your schedule this week?', you: "Could you cover my Thursday shift if you're free?" },
  'p-kiwi-yeah-nah': { ctx: 'زميلك عزمك تطلع معه تركض بالمطر والبرد.', them: 'Keen for a quick jog around the park?', you: "Yeah nah, I think I'll stay inside today." },
  'p-kiwi-keen-as': { ctx: 'رفيقك اقترح تروحوا تجربة شوي عند الشط يوم الأحد.', them: 'Weather looks mint on Sunday — up for a barbie?', you: "Keen as! Just flick me the time." },
  'p-kiwi-all-sorted': { ctx: 'المدير رجع يتأكد إذا مشكلة الحجز انحلت.', them: 'Did you get a chance to fix that booking?', you: "All sorted, mate — the customer's happy." },
  'p-star-panel-beater': { ctx: 'شاحنة صغيرة حكت صدام سيارتك بالموقف.', them: 'Oh no, that bumper took a real hit!', you: "Yeah, I'll need to take it to a panel beater this week." },
  'p-star-battery-went-flat': { ctx: 'تلفونك طفى وما قدرت ترد على اتصال زميلك.', them: 'Tried ringing you earlier — went straight to voicemail.', you: "Sorry bro, my phone battery went flat on the bus." },
  'p-kiwi-chunky': { ctx: 'بتفرجي صاحبك كلب صاحبتكم السمين اللطيف.', them: 'Oh look at that little dog!', you: "He's a chunky wee fella, isn't he!" },
  'p-star-cheeky': { ctx: 'زميلك أخذ آخر قطعة كيك وابتسم بمزح.', them: 'Oops, was that the last piece of cake?', you: "You cheeky bugger — I was saving that!" },
  'p-pronouns-shed-would-v1': { ctx: 'زميلك سألك إذا رفيقتك رح تقبل عرض الشغل.', them: 'Think she’d take the job in Auckland?', you: "She'd love to take it if the pay matched." },
  'p-pronouns-shed-better-rather': { ctx: 'الدنيا قربت تشتي وأختك طالعة بدون جاكيت.', them: 'Is she walking to the station?', you: "She'd better grab a jacket before she heads off." },
  'p-pronouns-pron-hers-not-theirs': { ctx: 'لقيتوا شنتة لونها أزرق بالمكتب وبتحاولوا تعرفوا لمين.', them: 'Is that blue bag the team’s?', you: "Yeah nah, that's hers, not theirs." },
  'p-pronouns-pron-theres-theirs': { ctx: 'صديقك عم يدوّر على طرد وصل لهون ومو لاقيه.', them: 'Did our parcel arrive yet?', you: "There's a box by the door — pretty sure it's theirs." },
  'p-blend-would-ve-told-him': { ctx: 'صاحبك قال إنك ما خبرتو عن تغيير موعد الاجتماع.', them: 'Why didn’t you tell me the meeting moved?', you: "If I'd seen him, I would've told him straight away." }
};

/* ---------- Pattern Error Tracker -> Auto Contrast Drills ---------- */
function mapItemToPattern(id) {
  const it = P_BY_ID[id]; if (!it) return '';
  if (id.includes('shed') || id.includes('whether-rather')) return 'shed';
  if (it.track === 'pronouns') return 'pronouns';
  if (id.includes('would-ve') || id.includes('hedev') || id.includes('if-id-known') || id.includes('could-ve') || id.includes('might-ve')) return 'timeline';
  if (it.track === 'modals') return 'modals';
  if (id.includes('booked-out') || id.includes('flat-out') || id.includes('break-in') || id.includes('flick')) return 'state';
  return '';
}

function gradePersonal(id, outcome, confidence = 'sure') {
  const s = S.coach.srs[id] || (S.coach.srs[id] = { stage: 0, due: 0, ok: 0, bad: 0, seen: 0, guessOk: 0 });
  s.seen = (s.seen || 0) + 1;
  if (outcome === 'ok' && confidence === 'sure') {
    s.ok = (s.ok || 0) + 1;
    s.stage = Math.min(COACH_INT.length - 1, (s.stage || 0) + 1);
    s.due = Date.now() + COACH_INT[s.stage] * DAY;
  } else if (outcome === 'almost' || (outcome === 'ok' && confidence === 'guess')) {
    s.ok = (s.ok || 0) + 1;
    s.guessOk = (s.guessOk || 0) + 1;
    s.stage = Math.max(1, s.stage || 1);
    s.due = Date.now() + 1 * DAY;
  } else {
    s.bad = (s.bad || 0) + 1;
    s.stage = 0;
    s.due = Date.now() + 2 * 60 * MIN;
    const pat = mapItemToPattern(id);
    if (pat) S.coach.patternErrors[pat] = (S.coach.patternErrors[pat] || 0) + 1;
  }
  save();
}
function pickCoachExType(it, stage) {
  const opts = [];
  if (it.blindTarget && (it.track === 'blend' || it.track === 'pronouns' || stage >= 1)) opts.push('blindListen');
  if (it.cloze && it.clozeOpts && it.clozeOpts.length >= 2) opts.push('cloze');
  if (it.transform && it.transform.prompt) opts.push('transform');
  if (it.scene && it.scene.them && it.scene.you) opts.push('sceneChoice');
  if (it.speakPrompt && !it.custom) opts.push('speak');
  if (!opts.length) return it.scene && it.scene.them ? 'sceneChoice' : 'blindListen';
  if (stage === 0) {
    if ((it.track === 'blend' || it.track === 'pronouns') && opts.includes('blindListen')) return 'blindListen';
    if (opts.includes('cloze')) return 'cloze';
    if (opts.includes('sceneChoice')) return 'sceneChoice';
    return opts[0];
  }
  if (stage >= 2 && opts.includes('transform')) return 'transform';
  return pick(opts);
}
function buildSceneDistractors(it) {
  const same = shuf(allPersonalItems().filter(x => x.id !== it.id && x.track === it.track && x.en !== it.en));
  const other = shuf(allPersonalItems().filter(x => x.id !== it.id && x.track !== it.track && x.en !== it.en));
  const pool = [...same, ...other];
  const out = [];
  for (const x of pool) {
    if (!out.some(y => y.toLowerCase() === x.en.toLowerCase()) && x.en.toLowerCase() !== (it.scene?.you || it.en).toLowerCase()) {
      out.push(x.scene?.you || x.en);
    }
    if (out.length === 2) break;
  }
  return out;
}
function makeCoachEx(it) {
  const stage = pSt(it.id).stage || 0;
  if (stage >= 2 && CONTEXT_TRANSFERS[it.id]) {
    const tr = CONTEXT_TRANSFERS[it.id];
    const ex = { id: it.id, type: 'sceneChoice', transfer: true, sceneOverride: tr };
    ex.opts = shuf([{ text: tr.you, ok: true }, ...buildSceneDistractors(it).map(t => ({ text: t, ok: false }))]);
    return ex;
  }
  const type = pickCoachExType(it, stage);
  const ex = { id: it.id, type };
  if (type === 'cloze') {
    ex.opts = shuf(it.clozeOpts).map(t => ({ text: t, ok: norm(t) === norm(it.clozeAns) }));
    if (!ex.opts.some(o => o.ok)) ex.opts[0] = { text: it.clozeAns, ok: true };
  } else if (type === 'sceneChoice') {
    const target = it.scene?.you || it.en;
    ex.opts = shuf([{ text: target, ok: true }, ...buildSceneDistractors(it).map(t => ({ text: t, ok: false }))]);
  }
  return ex;
}
function pickFromPool(pool, count, excludeIds) {
  const avail = pool.filter(i => !excludeIds.has(i.id));
  const due = avail.filter(i => pSt(i.id).seen > 0 && pSt(i.id).due <= Date.now()).sort((a, b) => pSt(a.id).due - pSt(b.id).due);
  const unseen = shuf(avail.filter(i => !pSt(i.id).seen));
  const rest = shuf(avail.filter(i => pSt(i.id).seen > 0 && pSt(i.id).due > Date.now())).sort((a, b) => pSt(a.id).stage - pSt(b.id).stage);
  const ordered = [...due, ...unseen, ...rest];
  const picked = [];
  for (const it of ordered) {
    if (picked.length >= count) break;
    picked.push(it); excludeIds.add(it.id);
  }
  return picked;
}
function startCoachSession(mode = 'mixed6', trackId = null) {
  stopRec(); stopCoachRec(); stopAudio();
  const poolAll = allPersonalItems().filter(i => !isFlagged(i.id));
  if (!poolAll.length) { toast('لا توجد عناصر متاحة للتدريب'); return; }
  const picked = [];
  const used = new Set();
  const pronounsPool = poolAll.filter(i => i.track === 'pronouns');
  const floorNeeded = needsPronounFloor();

  if (mode === 'track' && trackId) {
    picked.push(...pickFromPool(poolAll.filter(i => i.track === trackId), 6, used));
  } else if (mode === 'starred') {
    picked.push(...pickFromPool(poolAll.filter(i => isStarred(i.id)), 6, used));
  } else if (mode === 'due') {
    const due = pDueItems();
    due.slice(0, 8).forEach(it => { if (!used.has(it.id)) { picked.push(it); used.add(it.id); } });
  } else if (mode === 'weekly') {
    const unseen = shuf(poolAll.filter(i => !pSt(i.id).seen)).slice(0, 6);
    picked.push(...(unseen.length ? unseen : shuf(poolAll).slice(0, 6)));
    S.coach.lastWeekly = Date.now();
  } else if (mode === 'burst2') {
    S.coach.burstCount = (S.coach.burstCount || 0) + 1;
    if (floorNeeded && S.coach.burstCount % 3 === 0) {
      picked.push(...pickFromPool(pronounsPool, 1, used));
    }
    const due = pDueItems();
    for (const d of due) { if (picked.length >= 2) break; if (!used.has(d.id)) { picked.push(d); used.add(d.id); } }
    if (picked.length < 2) {
      const priorityTracks = ['pronouns', 'blend', 'phrasal', 'modals', 'order', 'kiwi', 'pron'];
      for (const tid of priorityTracks) {
        if (picked.length >= 2) break;
        picked.push(...pickFromPool(poolAll.filter(i => i.track === tid), 1, used));
      }
    }
    while (picked.length < 2 && used.size < poolAll.length) picked.push(...pickFromPool(poolAll, 1, used));
  } else {
    // mixed6 — interleaving + guaranteed Pronoun Floor (>=1 pronoun while mastered < 10)
    if (floorNeeded) picked.push(...pickFromPool(pronounsPool, Math.min(2, pronounsPool.length), used));
    const mixOrder = shuf(['blend', 'phrasal', 'modals', 'order', 'kiwi', 'pron']);
    for (const tid of mixOrder) {
      if (picked.length >= 6) break;
      picked.push(...pickFromPool(poolAll.filter(i => i.track === tid), 1, used));
    }
    if (picked.length < 6) picked.push(...pickFromPool(poolAll, 6 - picked.length, used));
  }

  if (!picked.length) { toast('لا توجد مراجعات مستحقة حالياً 🙂'); return; }
  const queue = shuf(picked).map(makeCoachEx);
  coachSess = {
    mode,
    trackId: trackId || null,
    queue,
    qi: 0,
    right: 0,
    wrong: 0,
    almost: 0,
    results: [],
    cur: { conf: 'sure', val: '', sel: null, checked: false, outcome: '', recUrl: null, recScore: null, refData: null, userData: null },
    phase: 'play',
    savedAt: Date.now()
  };
  persistCoachSess();
  render();
  autoplayCoach();
}
function persistCoachSess() {
  if (!coachSess || coachSess.phase !== 'play') { S.coach.savedSess = null; save(); return; }
  S.coach.savedSess = {
    mode: coachSess.mode,
    trackId: coachSess.trackId,
    queue: coachSess.queue,
    qi: coachSess.qi,
    right: coachSess.right,
    wrong: coachSess.wrong,
    almost: coachSess.almost,
    results: coachSess.results,
    savedAt: Date.now()
  };
  save();
}
function resumeCoachSess() {
  const sv = S.coach.savedSess;
  if (!sv || !Array.isArray(sv.queue) || !sv.queue.length) return;
  coachSess = {
    ...sv,
    phase: 'play',
    cur: { conf: 'sure', val: '', sel: null, checked: false, outcome: '', recUrl: null, recScore: null, refData: null, userData: null }
  };
  render();
  autoplayCoach();
}
function autoplayCoach() {
  const ex = coachSess && coachSess.queue[coachSess.qi];
  const it = ex && P_BY_ID[ex.id];
  if (ex && it && (ex.type === 'blindListen' || (ex.type === 'speak' && S.speak))) {
    setTimeout(() => playPersonal(it, { rate: 1 }), 260);
  }
}
const stopCoachRec = () => { if (coachRec && coachRec.on) { try { coachRec.mr.stop(); } catch { } } };
async function toggleCoachRecord() {
  const ex = coachSess && coachSess.queue[coachSess.qi];
  const it = ex && P_BY_ID[ex.id];
  if (!it) return;
  if (coachRec && coachRec.on) { coachRec.mr.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('التسجيل غير مدعوم في هذا المتصفح'); return; }
  stopAudio();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [], mr = new MediaRecorder(stream);
    const myCur = coachSess.cur;
    coachRec = { on: true, mr };
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      coachRec.on = false;
      if (myCur.recUrl) URL.revokeObjectURL(myCur.recUrl);
      myCur.recUrl = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
      render();
      if (!it.custom) {
        Promise.all([analyzeAudioSource(`audio/p/${it.id}.mp3`), analyzeAudioSource(myCur.recUrl)]).then(([refD, usrD]) => {
          if (!coachSess || coachSess.cur !== myCur) return;
          myCur.refData = refD; myCur.userData = usrD;
          if (refD && usrD) myCur.recScore = compareAcoustics(refD, usrD);
          render();
        });
      }
    };
    mr.start();
    render();
    setTimeout(() => { if (coachRec && coachRec.on) coachRec.mr.stop(); }, 12000);
  } catch { toast('🎙️ اسمح للمتصفح باستخدام الميكروفون'); }
}
function checkCoach(skipped = false) {
  const ex = coachSess.queue[coachSess.qi];
  const it = P_BY_ID[ex.id];
  const c = coachSess.cur;
  if (!it || c.checked) return;
  let outcome = 'wrong';
  if (skipped) {
    outcome = 'wrong';
    c.skipped = true;
  } else if (ex.type === 'blindListen' || ex.type === 'transform') {
    const r = gradeCoachTyped(c.val, it, ex.type);
    outcome = r === 'exact' ? 'ok' : r === 'almost' ? 'almost' : 'wrong';
  } else if (ex.type === 'cloze' || ex.type === 'sceneChoice') {
    if (c.sel == null) return;
    outcome = ex.opts[c.sel].ok ? 'ok' : 'wrong';
  } else if (ex.type === 'speak') {
    outcome = 'ok';
  }
  c.checked = true;
  c.outcome = outcome;
  if (outcome === 'ok') { coachSess.right++; sndOk(); }
  else if (outcome === 'almost') { coachSess.almost++; sndOk(); }
  else { coachSess.wrong++; sndBad(); }
  gradePersonal(it.id, outcome, c.conf || 'sure');
  coachSess.results.push({ id: it.id, title: it.title, en: it.en, outcome, conf: c.conf });
  persistCoachSess();
  if (S.speak && ex.type !== 'blindListen') playPersonal(it, { rate: 1 });
  render();
}
function nextCoach() {
  stopCoachRec();
  if (!coachSess) return;
  coachSess.qi++;
  if (coachSess.qi >= coachSess.queue.length) {
    const xp = coachSess.right * 4 + coachSess.almost * 2 + 5;
    addXP(xp, coachSess.results.length);
    coachSess.xp = xp;
    coachSess.phase = 'done';
    S.coach.savedSess = null;
    save();
    sndWin(); confetti();
    render();
    return;
  }
  coachSess.cur = { conf: 'sure', val: '', sel: null, checked: false, outcome: '', recUrl: null, recScore: null, refData: null, userData: null };
  persistCoachSess();
  render();
  autoplayCoach();
}
function pauseCoachSess() {
  stopCoachRec(); stopDictation(); stopAudio();
  if (coachSess && coachSess.phase === 'play') {
    persistCoachSess();
    toast('💾 انحفظ مكانك — بترجع لنفس التمرين بأي وقت');
  }
  coachSess = null;
  render();
}

function coachRichFeedback(it, c) {
  const isOk = c.outcome === 'ok', isAlmost = c.outcome === 'almost';
  const title = isOk
    ? (c.conf === 'guess' ? 'صح! بس بما إنك كنت عم تخمّن رح نراجعها بكرا لتثبت 👌' : pick(['ممتاز يا خليل! 🎉', 'إتقان! 👏', 'مظبوطة 100%! 🌟']))
    : isAlmost
      ? 'المعنى صح! الصياغة الكيوية الأدق هي: 👌'
      : (c.skipped ? 'الإجابة:' : 'الإجابة الصحيحة:');
  const ygQ = (it.yg && it.yg[0]) || it.title;
  const ygList = JSON.stringify(it.yg || [ygQ]);
  const audioLbl = it.custom ? '🎙️ صوت المتصفح (عنصر شخصي)' : '🤖 صوت كيوي مولّد محلياً (مش 100% كيوي)';
  return `<div class="s-foot scroll-fb ${isOk || isAlmost ? 'good' : 'bad'}">
    <div class="fb">
      <b>${title}</b>
      <div class="ans">${en(it.en)}</div>
      <div style="margin-bottom:4px">${esc(it.ar)}</div>
      <div class="fb-audio-row">
        <button class="btn small blue" data-action="sayP" data-id="${esc(it.id)}">🔊 1.0×</button>
        <button class="btn small outline" data-action="sayPSlow" data-id="${esc(it.id)}">🐢 0.78×</button>
        <button class="btn small outline" data-action="streetItem" data-id="${esc(it.id)}">🎬 بالشارع</button>
        ${!it.custom ? `<button class="btn small outline" data-action="shadowPersonal" data-id="${esc(it.id)}">🎙️ ظلّلها</button>` : ''}
      </div>
      <span class="audio-honesty">${audioLbl}</span>
      <div class="rich-fb">
        ${it.heard && it.orig ? `<div class="rich-box"><b class="rb-lbl">⚡ كيف بتنسمع بالشارع</b><div>${en(it.heard)}</div><small style="color:var(--mute)">الأصل: ${en(it.orig)}</small></div>` : ''}
        ${it.why ? `<div class="rich-box"><b class="rb-lbl">🧠 ليش هيك؟</b><div>${esc(it.why).replace(/\n/g, '<br>')}</div></div>` : ''}
        ${it.how ? `<div class="rich-box"><b class="rb-lbl">🔄 إمتى وكيف</b><div>${esc(it.how)}</div></div>` : ''}
        ${it.template ? `<div class="rich-box"><b class="rb-lbl">🧩 القالب الجاهز</b><div>${esc(it.template)}</div></div>` : ''}
        ${it.arTrap ? `<div class="rich-box warn"><b class="rb-lbl">⚠️ غلطة الترجمة الحرفية</b><div>${esc(it.arTrap)}</div></div>` : ''}
        ${it.scene && (it.scene.them || it.scene.ctx) ? `<div class="rich-box scene-b"><b class="rb-lbl">🎭 المشهد الكيوي</b>${it.scene.ctx ? `<div class="sc-line">${esc(it.scene.ctx)}</div>` : ''}${it.scene.them ? `<div class="sc-line"><b>هم:</b> ${en(it.scene.them)}</div>` : ''}${it.scene.you ? `<div class="sc-line"><b>إنت:</b> ${en(it.scene.you)}</div>` : ''}</div>` : ''}
        ${it.whenSay ? `<div class="rich-box good-r"><b class="rb-lbl">✅ إمتى منقولها (وقدام مين؟)</b><div>${esc(it.whenSay)}</div></div>` : ''}
        ${it.whenNot ? `<div class="rich-box warn"><b class="rb-lbl">❌ مش إمتى</b><div>${esc(it.whenNot)}</div></div>` : ''}
      </div>
    </div>
    <button class="btn ${isOk || isAlmost ? 'primary' : 'danger'} btn-sticky" data-action="coachNext">متابعة ←</button>
  </div>`;
}
const EX_BADGE_MAP = {
  blindListen: ['blind', '🙈 سماع أعمى — اكتب الكلمة الصغيرة'],
  cloze: ['pron', '🧩 أكمل الفراغ'],
  transform: ['transform', '🔄 تمرين تحويل'],
  sceneChoice: ['scene', '🎭 شو الرد الكيوي بالموقف؟'],
  speak: ['speak', '🗣️ تمرين حكي وتظليل بصوتك']
};
function coachSessionView() {
  const s = coachSess;
  if (s.phase === 'done') {
    return `<div class="sess"><div class="s-body sum"><div class="em">${s.wrong === 0 ? '🏆' : '💪'}</div>
      <h1>خلصت الجلسة!</h1>
      <p style="color:var(--mute)">الثبات القصير بيغلب الدفعة الطويلة — ممتاز يا خليل!</p>
      <div class="boxes"><div class="box" style="border-color:var(--gold)"><h4 style="background:var(--gold)">النقاط</h4><div dir="ltr">+${s.xp}</div></div>
        <div class="box" style="border-color:var(--green)"><h4 style="background:var(--green)">صح</h4><div>${s.right + s.almost}</div></div>
        <div class="box" style="border-color:var(--red)"><h4 style="background:var(--red)">للمراجعة</h4><div>${s.wrong}</div></div></div>
      <div class="list">${s.results.map(r => `<div class="li"><span>${r.outcome === 'wrong' ? '❌' : r.outcome === 'almost' ? '👌' : '✅'} <b>${esc(cleanTitle(r.title))}</b></span><button class="street-mini" style="margin:0" data-action="streetItem" data-id="${esc(r.id)}">🎬 بالشارع</button></div>`).join('')}</div>
    </div><div class="s-foot"><button class="btn primary block" data-action="coachPause">رجوع للتدريب</button></div></div>`;
  }
  const ex = s.queue[s.qi], it = P_BY_ID[ex.id], c = s.cur;
  if (!it) { nextCoach(); return ''; }
  const prog = (s.qi / s.queue.length) * 100;
  const [bCls, bLbl] = ex.transfer ? ['transfer', '🔄 نقل لسياق كيوي جديد'] : (EX_BADGE_MAP[ex.type] || ['pron', 'تمرين']);
  const tr = P_TRACK_BY_ID[it.track];
  let body = `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px"><span class="ex-badge ${bCls}">${bLbl}</span><span class="audio-honesty">${tr ? tr.icon + ' ' + esc(tr.ar) : ''}</span></div>`;

  if (ex.type === 'blindListen') {
    body += `<h2>اسمع بدون نص، واكتب الكلمات الصغيرة المضغوطة</h2>
      <button class="listen-btn" data-action="sayP" data-id="${esc(it.id)}" aria-label="استمع">🔊</button>
      <div style="display:flex;justify-content:center;gap:8px;margin-bottom:14px">
        <button class="btn small outline" data-action="sayPSlow" data-id="${esc(it.id)}">🐢 إبطاء 0.78× (نفس المقطع)</button>
      </div>
      <input id="c-ans" class="type-in ${c.checked ? (c.outcome === 'wrong' ? 'wrong' : 'right') : ''}" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(c.val || '')}" ${c.checked ? 'readonly' : ''} placeholder="e.g. would've / her / theirs / wanna">
      <div class="tip">💡 لا تخمّن كل الجملة — اكتب بس الجزء المضغوط اللي سمعتو!</div>`;
  } else if (ex.type === 'cloze') {
    body += `<h2>اختر الكلمة الدقيقة</h2>
      <div class="cloze en" dir="ltr">${esc(it.cloze || it.en).replace(/___/g, '<u>&nbsp;</u>')}</div>
      <div style="color:var(--mute);margin-bottom:14px">${esc(it.ar)}</div>
      <div class="opts">${ex.opts.map((o, i) => {
        let cls = 'opt en';
        if (c.checked) { if (o.ok) cls += ' right'; else if (c.sel === i) cls += ' wrong'; }
        else if (c.sel === i) cls += ' sel';
        return `<button class="${cls}" data-action="coachOpt" data-i="${i}" ${c.checked ? 'disabled' : ''}>${esc(o.text)}</button>`;
      }).join('')}</div>`;
  } else if (ex.type === 'sceneChoice') {
    const sc = ex.sceneOverride || it.scene || {};
    body += `<h2>${ex.transfer ? 'نفس التعبير بمشهد كيوي جديد — شو الرد؟' : 'شو الرد الكيوي المناسب بهالموقف؟'}</h2>
      <div class="scene-prompt">${sc.ctx ? `<div class="sc-ctx">📍 ${esc(sc.ctx)}</div>` : ''}<div class="sc-them">هم: ${esc(sc.them || '')}</div></div>
      <div class="opts">${ex.opts.map((o, i) => {
        let cls = 'opt en';
        if (c.checked) { if (o.ok) cls += ' right'; else if (c.sel === i) cls += ' wrong'; }
        else if (c.sel === i) cls += ' sel';
        return `<button class="${cls}" data-action="coachOpt" data-i="${i}" ${c.checked ? 'disabled' : ''}>${esc(o.text)}</button>`;
      }).join('')}</div>`;
  } else if (ex.type === 'transform') {
    const dictOn = !!(activeDict && c.dictTarget === 'input');
    body += `<h2>حوّل الجملة على الطريقة الكيوية</h2>
      <div class="transform-card"><div class="tr-orig">${esc(it.transform.prompt)}</div><div class="tr-instr">✨ ${esc(it.transform.instr)}${it.transform.cue ? ' — ' + esc(it.transform.cue) : ''}</div></div>
      <div class="tr-in-row"><input id="c-ans" class="type-in ${c.checked ? (c.outcome === 'wrong' ? 'wrong' : 'right') : ''}" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(c.val || '')}" ${c.checked ? 'readonly' : ''} placeholder="اكتب جملتك أو احكيها…">${!c.checked ? `<button class="tr-mic-btn ${dictOn ? 'on' : ''}" data-action="coachDictateInput" title="إملاء بالصوت (en-NZ)">${dictOn ? '⏹' : '🎙️ بالصوت'}</button>` : ''}</div>
      <div class="tip">✅ التقييم متسامح بالمعنى — المهم الفكرة الكيوية!</div>`;
  } else if (ex.type === 'speak') {
    const recOn = !!(coachRec && coachRec.on);
    const dictOn = !!(activeDict && c.dictTarget === 'speak');
    const diffHtml = c.spoken ? (() => {
      const df = diffSpoken(c.spoken, it.en);
      return `<div class="stt-box"><div class="stt-head"><span>📝 تفريغ كلامك (Web Speech en-NZ)</span><b>${df.pct}% تطابق</b></div><div class="stt-diff">${df.html}</div><div class="stt-heard">Heard: "${esc(c.spoken)}"</div></div>`;
    })() : (c.interim ? `<div class="stt-box"><div class="stt-head"><span>🎙️ عم أسمعك…</span></div><div class="stt-heard">${esc(c.interim)}</div></div>` : '');
    body += `<h2>احكيها بصوتك!</h2>
      <div class="scene-prompt"><div class="sc-ctx">🗣️ ${esc(it.speakPrompt)}</div><div style="font-size:14px;color:var(--mute)">المعنى: ${esc(it.ar)}</div></div>
      <div class="rec-row" style="justify-content:center">
        <button class="btn small blue" data-action="sayP" data-id="${esc(it.id)}">🔊 النموذج</button>
        <button class="btn small outline" data-action="sayPSlow" data-id="${esc(it.id)}">🐢 0.78×</button>
        <button class="btn small ${recOn ? 'danger' : 'primary'}" data-action="coachRecord">${recOn ? '⏹ إيقاف' : '🎙️ سجّل'}</button>
        <button class="btn small ${dictOn ? 'danger' : 'outline'}" data-action="coachDictate">${dictOn ? '⏹ وقّف الفحص' : '🗣️ افحص كلامك'}</button>
      </div>
      ${diffHtml}
      ${c.recUrl ? `<div style="text-align:center;margin-top:8px"><button class="btn small outline" data-action="coachPlayRec">▶️ اسمع تسجيلك</button></div>` : ''}
      ${c.recScore ? `<div class="score-box ${c.recScore.tier}"><div class="score-ring">${c.recScore.pct}%</div><div class="score-meta"><b>${esc(c.recScore.headline)}</b><small>${esc(c.recScore.tip)}</small></div></div>` : ''}
      <div class="tip" style="margin-top:10px">احكي الجملة بصوت عالي قبل ما تكشف النموذج — الصوت بيبقى بجهازك بس.</div>`;
  }

  let foot = '';
  if (c.checked) {
    foot = coachRichFeedback(it, c);
  } else {
    const confHtml = ex.type !== 'speak'
      ? `<div class="conf-row"><span>قدّيش واثق؟</span><button class="conf-pill sure ${c.conf === 'sure' ? 'on' : ''}" data-action="coachConf" data-c="sure">💪 متأكد</button><button class="conf-pill guess ${c.conf === 'guess' ? 'on' : ''}" data-action="coachConf" data-c="guess">🤔 عم خمّن</button></div>`
      : '';
    const ready = ex.type === 'speak' ? true : (ex.type === 'blindListen' || ex.type === 'transform') ? !!(c.val && c.val.trim()) : c.sel != null;
    const btnLbl = ex.type === 'speak' ? 'حكيتها — اكشف النموذج!' : 'تحقق';
    foot = `<div class="s-foot" style="flex-direction:column;align-items:stretch">${confHtml}<div style="display:flex;gap:10px"><button class="btn ghost" data-action="coachSkip">لا أعرف</button><button class="btn primary" data-action="coachCheck" ${ready ? '' : 'disabled'} style="flex:1">${btnLbl}</button></div></div>`;
  }

  return `<div class="sess">
    <div class="s-top">
      <button class="x" data-action="coachPause" aria-label="إيقاف مؤقت وحفظ">✕</button>
      <div class="bar"><i style="width:${prog}%"></i></div>
      <button class="s-ctrl-btn ${isStarred(it.id) ? 'on' : ''}" data-action="coachStar" data-id="${esc(it.id)}" aria-label="المهمة عندي" title="المهمة عندي">⭐</button>
      <button class="s-ctrl-btn flag" data-action="openFlag" data-id="${esc(it.id)}" aria-label="في غلط" title="في غلط / أوقف العنصر">🚩</button>
    </div>
    <div class="s-body">${body}</div>
    ${foot}
  </div>`;
}

/* ---------- NZDT Rhythm Pill & .ics Calendar Export ---------- */
function nzdtHour() {
  try {
    const h = parseInt(new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', hour: 'numeric', hour12: false }).format(new Date()), 10);
    return Number.isFinite(h) ? h % 24 : new Date().getHours();
  } catch { return new Date().getHours(); }
}
function exportIcs() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KiwiEnglish//KhalilTrainer//AR', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:kiwi-burst-1@nzenglish', 'DTSTART:20261229T150000', 'DURATION:PT3M',
    'RRULE:FREQ=DAILY', 'SUMMARY:🎯 جرعة كيوي سريعة (تمرينين)', 'DESCRIPTION:تمرينين سريعين على مدرّب خليل الشخصي + مقطع من الشارع النيوزيلندي.', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:kiwi-burst-2@nzenglish', 'DTSTART:20261229T220000', 'DURATION:PT3M',
    'RRULE:FREQ=DAILY', 'SUMMARY:🎬 تحدي الشارع الأعمى (يوتيوب NZ)', 'DESCRIPTION:مراجعة المساء وتحدي السماع الأعمى على فيديوهات كيوي حقيقية.', 'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'kiwi-english-reminders.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('📅 نزل ملف التذكير (.ics) — افتحه ليضاف لتقويمك');
}

/* ---------- Contrast Drills (⚖️ مقارنات سريعة) + Visual Timeline ---------- */
const CONTRAST_DRILLS = [
  {
    id: 'shed', title: "she'd: would ولا had؟", icon: '⚡',
    timeline: false,
    qs: [
      { p: "She'd love to come if she had time.", q: "شو أصل she'd هون؟", opts: ['she would (فعل مجرد love)', 'she had (تصريف تالت)'], ok: 0, why: 'بعدها love (فعل مجرد V1) ← دايماً she would.' },
      { p: "She'd already left when I arrived.", q: "شو أصل she'd هون؟", opts: ['she would', 'she had (تصريف تالت left)'], ok: 1, why: 'بعدها left (تصريف تالت V3) ← دايماً she had.' },
      { p: "She'd rather stay at home tonight.", q: "شو أصل she'd هون؟", opts: ['she would rather (تفضيل)', 'she had rather'], ok: 0, why: 'استثناء محفوظ: rather دايماً مع would.' },
      { p: "She'd better head off before the rain.", q: "شو أصل she'd هون؟", opts: ['she would better', 'she had better (نصيحة قوية)'], ok: 1, why: 'استثناء محفوظ: better دايماً مع had (بدون to بعديها!).' }
    ]
  },
  {
    id: 'pronouns', title: "her / hers / there's / theirs", icon: '🎯',
    timeline: false,
    qs: [
      { p: "She lent ___ book to him.", q: "اختار الضمير الصح قبل الاسم book:", opts: ['her', 'hers', 'she'], ok: 0, why: 'في اسم بعدها (book) ← her. لو لحالها بدون اسم ← hers.' },
      { p: "Yeah nah, that bag is ___ , not theirs.", q: "اختار الضمير اللي بيوقف لحاله:", opts: ['her', 'hers', 'she'], ok: 1, why: 'ما في اسم بعدها ← hers (بدون فاصلة!).' },
      { p: "___ a message for them on the desk.", q: "معنى «في رسالة»:", opts: ["There's", 'Theirs', 'Their'], ok: 0, why: "There's = there is (في/يوجد)." },
      { p: "That blue car over there is ___.", q: "معنى «تبعهم»:", opts: ["there's", 'their', 'theirs'], ok: 2, why: 'theirs = تبعهم (بدون اسم وبدون فاصلة).' }
    ]
  },
  {
    id: 'timeline', title: "would've vs will vs wanted", icon: '⏳',
    timeline: true,
    qs: [
      { p: "لو كنت شفته، كنت قلتله (بس ما شفته أبداً):", q: "أي جملة صح زمنياً؟", opts: ["If I'd seen him, I would've told him.", "I will tell him if I saw him.", "I wanted to tell him if I saw him."], ok: 0, why: "ماضي انتهى وما صار: If I'd + V3 ← would've + V3." },
      { p: "إذا بشوفه بكرا، رح قلّه (لسا ممكن):", q: "أي جملة صح؟", opts: ["If I'd seen him, I would've told him.", "If I see him, I'll tell him.", "I wanted to tell him, but I didn't."], ok: 1, why: "مستقبل حقيقي وممكن: If I see ← I'll tell." },
      { p: "كنت حابب قلّه، بس ما شفته (نية بس):", q: "أي جملة طبيعية؟", opts: ["I wanted to tell him, but I didn't see him.", "I wanted to tell him if I saw him.", "I will tell him if I saw him."], ok: 0, why: 'wanted لحالها رغبة بالماضي — منكمّلها بـ but I didn’t see him.' },
      { p: "I could've grabbed milk, but the dairy was shut.", q: "شو معناها؟", opts: ['ممكن أجيب حليب بعدين', 'كان فيني أجيب بس الفرصة راحت', 'رح أجيب حليب أكيد'], ok: 1, why: "could've + V3 = فرصة بالماضي ما صارت." }
    ]
  },
  {
    id: 'modals', title: 'might vs may vs could you', icon: '⚖️',
    timeline: false,
    qs: [
      { p: "خلصت قهوة مع جارك وبدك تمشي بلطف:", q: "أكثر خيار كيوي طبيعي:", opts: ['I might head off soon.', 'I will leave now.', 'I may depart shortly.'], ok: 0, why: 'might بتلطّف المغادرة على الطريقة الكيوية، بينما will قاطعة وmay رسمية.' },
      { p: "بدك زميلك يغطي دوامك الجمعة (طلب مهذّب):", q: "أفضل بداية كيوية:", opts: ['Cover my shift on Friday.', 'Could you cover my Friday shift if you’re free?', 'May you cover my shift?'], ok: 1, why: 'Could you... أدب كيوي وبتترك للشخص مخرج يرفض بلطف.' },
      { p: "الشرطة أو البنك عم يطلبوا رخصتك:", q: "أي صيغة بتسمعها؟", opts: ['May I see your licence, please?', 'Might I see your licence?'], ok: 0, why: 'may للإذن الرسمي — مش غلط أبداً، بس بالمواقف الرسمية أكتر.' },
      { p: "مقابلة شغل: سألوك إمتى فيك تبلّش:", q: "أي جواب أقوى؟", opts: ['I might start on Monday.', 'I can start on Monday if that suits.'], ok: 1, why: 'can = قدرة واستعداد واضح؛ might بالمقابلة بتخليهم يشكّوا.' }
    ]
  },
  {
    id: 'state', title: 'booked out / flat out / break in', icon: '🧩',
    timeline: false,
    qs: [
      { p: "المطعم مليان وما في طاولة فاضية:", q: "التركيب الصح:", opts: ["We're booked out tonight.", "We've booked out tonight."], ok: 0, why: "be + booked out = حالة المكان (مليان). we booked out the hall = فعل حجزنا القاعة." },
      { p: "مضغوط بالشغل على الآخر (بدك تعتذر بلطف):", q: "التعبير الكيوي القياسي:", opts: ["I'm busy out today.", "I'm flat out today."], ok: 1, why: "busy out مش إنجليزي قياسي! الصح flat out (أو snowed under)." },
      { p: "بتلبس البوط الجديد بالبيت قبل رحلة المشي:", q: "أي معنى لـ break in؟", opts: ['[1/3] اقتحام وسرقة', '[2/3] تليين البوط الجديد', '[3/3] مقاطعة الحكي'], ok: 1, why: 'break in [2/3] = يليّن البوط باللبس لياخد شكل إجرك قبل الـ tramp.' },
      { p: "زملائك عم يحكوا والمدير عالتلفون هلأ:", q: "أي جملة صح؟", opts: ['Sorry to break in, but the boss is on the phone.', 'Sorry to flat out, the boss is calling.'], ok: 0, why: 'break in [3/3] = مقاطعة حديث بأدب.' }
    ]
  }
];
function startContrast(cid) {
  stopDictation(); stopCoachRec(); stopAudio();
  const d = CONTRAST_DRILLS.find(x => x.id === cid);
  if (!d) return;
  contrastSess = { d, qi: 0, sel: null, checked: false, right: 0, phase: 'play' };
  render();
}
function contrastView() {
  const s = contrastSess, d = s.d;
  if (s.phase === 'done') {
    return `<div class="sess"><div class="s-body sum"><div class="em">${s.right >= 3 ? '🏆' : '💪'}</div>
      <h1>${s.right} من ${d.qs.length}</h1>
      <p style="color:var(--mute)">${s.right >= 3 ? 'فرّقت بيناتهم تمام! انمسح التنبيه عن هالنمط.' : 'أعيدها كمان مرة عشان ترسخ المقارنة براسك.'}</p>
      <div class="boxes"><div class="box" style="border-color:var(--gold)"><h4 style="background:var(--gold)">النقاط</h4><div dir="ltr">+${s.right * 4 + 4}</div></div></div>
    </div><div class="s-foot"><button class="btn primary block" data-action="contrastClose">رجوع للتدريب</button></div></div>`;
  }
  const q = d.qs[s.qi];
  const tlHtml = d.timeline ? `<div class="timeline-box">
    <div class="tl-lane past"><b>❌ ماضي ما صار</b><span>If I'd seen → I would've</span></div>
    <div class="tl-lane future"><b>🟢 مستقبل ممكن</b><span>If I see → I'll tell</span></div>
    <div class="tl-lane wish"><b>💭 نية بالماضي</b><span>I wanted to, but…</span></div>
  </div>` : '';
  const foot = s.checked
    ? `<div class="s-foot ${s.sel === q.ok ? 'good' : 'bad'}"><div class="fb"><b>${s.sel === q.ok ? 'ممتاز! ✅' : 'انتبه لهالفرق:'}</b><div>${esc(q.why)}</div></div><button class="btn ${s.sel === q.ok ? 'primary' : 'danger'}" data-action="contrastNext">متابعة ←</button></div>`
    : `<div class="s-foot"><button class="btn primary block" data-action="contrastCheck" ${s.sel != null ? '' : 'disabled'}>تحقق</button></div>`;
  return `<div class="sess"><div class="s-top"><button class="x" data-action="contrastClose">✕</button><div class="bar"><i style="width:${(s.qi / d.qs.length) * 100}%"></i></div></div>
    <div class="s-body"><span class="ex-badge transform">⚖️ مقارنة سريعة · ${esc(d.title)}</span>${tlHtml}
      <div class="transform-card"><div class="tr-orig">${esc(q.p)}</div></div>
      <h2>${esc(q.q)}</h2>
      <div class="opts">${q.opts.map((o, i) => {
        let cls = 'opt';
        if (s.checked) { if (i === q.ok) cls += ' right'; else if (s.sel === i) cls += ' wrong'; }
        else if (s.sel === i) cls += ' sel';
        return `<button class="${cls}" data-action="contrastOpt" data-i="${i}" ${s.checked ? 'disabled' : ''}>${esc(o)}</button>`;
      }).join('')}</div>
    </div>${foot}</div>`;
}

/* ---------- Kiwi Job Interview Roleplay Simulator ---------- */
const INTERVIEW_QS = [
  { id: 'iv-1', q: "Kia ora, thanks for coming in! Could you tell me a bit about your background and experience?", ar: 'أهلاً فيك! ممكن تحكيلنا شوي عن خلفيتك وخبرتك؟', model: (p) => `I've been working in ${p.field || 'this field'} for ${p.years || 'a few years'}. I have experience working with people and getting things sorted.`, tip: "استعمل I've been working + for… وبعدها I have experience working with + فعل ing. لا تحكي عامية مثل chur أو knackered بالمقابلة!", yg: ['experience working with', 'for a few years'] },
  { id: 'iv-2', q: "In your last role, what were your main responsibilities?", ar: 'بشغلك الماضي، شو كانت مسؤولياتك الأساسية؟', model: (p) => `In my last role, I was responsible for ${p.roleTask || 'supporting customers and keeping things running smoothly'}.`, tip: 'بعد responsible for دايماً بيجي فعل بـ ing (مثلاً helping / organising).', yg: ['in my last role', 'responsible for'] },
  { id: 'iv-3', q: "Can you give me a good example of a problem you sorted out at work?", ar: 'ممكن تعطينا مثال لمشكلة حلّيتها بالشغل؟', model: () => "A good example was when a delivery was stuck. What I ended up doing was calling the team early and sorting it out before three.", tip: 'قالبين ذهبيين لسرد قصة نجاح بالمقابلة: A good example was when… و What I ended up doing was…', yg: ['a good example', 'what I ended up doing'] },
  { id: 'iv-4', q: "How would your teammates describe working with you?", ar: 'كيف زملائك بيوصفوا الشغل معك؟', model: () => "I'm pretty easy-going and keen to pitch in wherever needed.", tip: 'easy-going (مرن) + keen to pitch in (متحمس يساعد الفريق) — وصف محبوب جداً بنيوزيلندا!', yg: ['easy-going', 'pitch in'] },
  { id: 'iv-5', q: "If you're successful, when would you be available to start?", ar: 'إذا قبلناك، إمتى فيك تبلّش شغل؟', model: () => "I can start on Monday if that suits. I'm available to start next week.", tip: 'قول I can start (واثق) مش I might start (متردد!).', yg: ['I can start', 'available to start'] },
  { id: 'iv-6', q: "Great, thanks. Do you have any questions for us about the role?", ar: 'ممتاز، عندك أي أسئلة إلنا عن الوظيفة؟', model: () => "What does a typical day look like in this role? Just to make sure I've got that right, would I be starting at nine?", tip: 'هالسؤالين بيبّينوا إنك محترف ومتأقلم مع ثقافة الشغل الكيوي (look like = طبيعة اليوم، مش الشكل!).', yg: ['typical day', 'just to make sure'] }
];
function startInterview() {
  stopDictation(); stopCoachRec(); stopAudio();
  ivSess = { qi: 0, val: '', spoken: '', interim: '', revealed: false, done: false };
  render();
  setTimeout(() => play(`audio/p/${INTERVIEW_QS[0].id}.mp3`, { text: INTERVIEW_QS[0].q }), 260);
}
function interviewView() {
  const s = ivSess, prof = S.coach.interviewProfile || {};
  if (s.done) {
    return `<div class="sess"><div class="s-body sum"><div class="em">💼</div>
      <h1>خلصت المقابلة الكيوية!</h1>
      <p style="color:var(--mute)">تدرّبت على كل الـ 6 أسئلة الأساسية لمقابلات الشغل بنيوزيلندا.</p>
      <div class="boxes"><div class="box" style="border-color:var(--green)"><h4 style="background:var(--green)">النقاط</h4><div dir="ltr">+25</div></div></div>
    </div><div class="s-foot"><button class="btn primary block" data-action="ivClose">رجوع للتدريب</button></div></div>`;
  }
  const q = INTERVIEW_QS[s.qi];
  const modelTxt = q.model(prof);
  const dictOn = !!(activeDict && s.dictOn);
  const diffHtml = s.spoken ? (() => {
    const df = diffSpoken(s.spoken, modelTxt);
    return `<div class="stt-box"><div class="stt-head"><span>🗣️ تحليل كلامك مقابل القالب</span><b>${df.pct}%</b></div><div class="stt-diff">${df.html}</div></div>`;
  })() : (s.interim ? `<div class="stt-box"><div class="stt-head"><span>🎙️ عم أسمعك…</span></div><div class="stt-heard">${esc(s.interim)}</div></div>` : '');
  const foot = s.revealed
    ? `<div class="s-foot scroll-fb good"><div class="fb"><b>👀 ملاحظة الفجوة (قارن جوابك بالنموذج الكيوي):</b>
        <div class="gap-grid">
          <div class="gap-col yours"><b>جوابك</b><div dir="ltr">${esc(s.val || s.spoken || '(ما كتبت — اسمع النموذج وكرّره بصوتك)')}</div></div>
          <div class="gap-col model"><b>النموذج الكيوي الطبيعي</b><div dir="ltr">${esc(modelTxt)}</div></div>
        </div>
        ${diffHtml}
        <div class="rich-box" style="margin-top:8px"><b class="rb-lbl">💡 نصيحة خليل</b><div>${esc(q.tip)}</div></div>
        <div class="fb-audio-row"><button class="btn small outline" data-action="street" data-q="${esc(q.yg[0])}" data-ar="${esc(q.ar)}">🎬 اسمعها بالشارع</button></div>
      </div><button class="btn primary btn-sticky" data-action="ivNext">${s.qi < INTERVIEW_QS.length - 1 ? 'السؤال التالي ←' : 'إنهاء المقابلة (+25 XP)'}</button></div>`
    : `<div class="s-foot"><button class="btn ghost" data-action="ivReveal">اكشف النموذج</button><button class="btn primary" data-action="ivReveal" style="flex:1">قارن جوابي</button></div>`;
  return `<div class="sess"><div class="s-top"><button class="x" data-action="ivClose">✕</button><div class="bar"><i style="width:${(s.qi / INTERVIEW_QS.length) * 100}%"></i></div></div>
    <div class="s-body">
      <span class="ex-badge scene">💼 مقابلة شغل كيوي · سؤال ${s.qi + 1}/${INTERVIEW_QS.length}</span>
      <details class="iv-profile"><summary>✏️ خصّص بياناتك لتتفصّل الإجابات عليك</summary>
        <div class="iv-prof-grid">
          <input id="iv-field" placeholder="مجالك (e.g. hospitality)" value="${esc(prof.field || '')}">
          <input id="iv-years" placeholder="سنين الخبرة (e.g. 3 years)" value="${esc(prof.years || '')}">
          <input id="iv-task" class="span2" placeholder="أهم مسؤوليتك (e.g. helping customers)" value="${esc(prof.roleTask || '')}">
        </div>
      </details>
      <div class="iv-q-card">
        <div style="display:flex;justify-content:space-between;align-items:center"><small style="color:var(--mute);font-weight:800">المدير النيوزيلندي:</small><button class="btn small blue" data-action="ivPlay">🔊 اسمع السؤال</button></div>
        <div class="iv-q-txt">${esc(q.q)}</div>
        <div style="color:var(--mute);font-size:14px">${esc(q.ar)}</div>
      </div>
      <div class="tr-in-row"><textarea id="iv-ans" class="type-in" style="min-height:80px;font-size:15px" dir="ltr" placeholder="اكتب أو احكي جوابك…">${esc(s.val || '')}</textarea></div>
      <div class="rec-row" style="margin-top:8px"><button class="btn small ${dictOn ? 'danger' : 'primary'}" data-action="ivDictate">${dictOn ? '⏹ إيقاف' : '🗣️ جاوب بالصوت (en-NZ)'}</button></div>
    </div>${foot}</div>`;
}

function coachView() {
  const allP = allPersonalItems().filter(i => !isFlagged(i.id));
  const dueP = pDueItems();
  const pronMast = pMasteredCount('pronouns');
  const floorOn = needsPronounFloor();
  const sv = S.coach.savedSess;
  const starred = allP.filter(i => isStarred(i.id));
  const weeklyDue = Date.now() - (S.coach.lastWeekly || 0) >= 7 * DAY;
  const g = Math.min(100, todayXP() / S.goal * 100);
  const h = nzdtHour();
  const inWindow = h >= 14 || h < 3;
  const rhythmHtml = `<div class="rhythm-pill ${inWindow ? '' : 'rest'}">${inWindow ? '⚡ وقت تدريبك الآن (14:00–03:00 NZ) — تمرينين بياخدوا دقيقتين!' : '🌙 وقت راحتك — نرجع نتدرب بعد 2 الظهر بتوقيت نيوزيلندا'}</div>`;
  const contrastHtml = CONTRAST_DRILLS.map(d => {
    const errs = (S.coach.patternErrors || {})[d.id] || 0;
    return `<button class="contrast-pill ${errs >= 2 ? 'hot' : ''}" data-action="startContrast" data-id="${d.id}">${d.icon} ${esc(d.title)}${errs >= 2 ? '<span class="hot-dot">🔥 مقترح</span>' : ''}</button>`;
  }).join('');
  const trackCards = P_DATA.tracks.map(t => {
    const tList = allP.filter(i => i.track === t.id);
    const mast = tList.filter(i => pSt(i.id).stage >= 2).length;
    const seen = tList.filter(i => pSt(i.id).seen > 0).length;
    const dueN = tList.filter(i => pSt(i.id).seen > 0 && pSt(i.id).due <= Date.now()).length;
    const pct = tList.length ? Math.round(mast / tList.length * 100) : 0;
    return `<div class="track-card" style="--tc:${t.color}">
      <div class="tc-head"><span class="tc-ic">${t.icon}</span>${dueN ? `<span class="tc-due">${dueN} مراجعة</span>` : ''}</div>
      <h4>${esc(t.ar)}</h4>
      <div class="tc-en">${esc(t.en)}</div>
      <div class="tc-bar"><i style="width:${Math.max(seen ? 6 : 0, pct)}%"></i></div>
      <div class="tc-meta"><span>${mast}/${tList.length} متقنة</span><span>${seen} شفتها</span></div>
      <div class="tc-btns">
        <button class="btn small primary" style="--bgc:${t.color};--sh:rgba(0,0,0,.22)" data-action="coachTrack" data-t="${t.id}">تدريب</button>
        <button class="btn small outline" data-action="openTrack" data-t="${t.id}">تصفّح</button>
      </div>
    </div>`;
  }).join('');

  return `${topbar()}<main class="page">
    ${rhythmHtml}
    ${sv ? `<div class="resume-card"><div><h3>▶️ عندك جلسة مفتوحة</h3><p>التمرين ${sv.qi + 1} من ${sv.queue.length} — انحفظ مكانك تلقائياً</p></div><button class="btn" data-action="coachResume">أكمل</button></div>` : ''}
    <div class="coach-hero">
      <h2>🎯 مدرّب خليل الشخصي</h2>
      <p>جرعات قصيرة ومخلوطة مبنية على أخطائك الحقيقية — الضمائر المضغوطة، فكّ الدمج، الأفعال المركّبة، والشارع الكيوي.</p>
      <div class="coach-actions">
        <button class="btn primary span2" data-action="coachBurst2">⚡ تمرينين سريعين (إيقاعك اليومي)</button>
        <button class="btn blue" data-action="coachMixed6">🎲 جلسة مخلوطة (6)</button>
        <button class="btn outline" style="--bgc:rgba(255,255,255,.15);--fg:#fff;--sh:transparent;border-color:rgba(255,255,255,.35)" data-action="coachDue" ${dueP.length ? '' : 'disabled'}>🔁 مراجعات (${dueP.length})</button>
        <button class="btn outline span2" style="--bgc:rgba(255,255,255,.12);--fg:#fff;--sh:transparent;border-color:rgba(255,255,255,.3)" data-action="coachWeekly">${weeklyDue ? '🔍 حان وقت الفحص الأسبوعي!' : '🔍 فحص أسبوعي (عناصر جديدة)'}</button>
      </div>
    </div>
    <div class="iv-banner"><div><h3>💼 محاكي مقابلة شغل كيوي</h3><p>6 أسئلة حقيقية + قوالبك الشخصية + صوت ومقارنة فجوة</p></div><button class="btn" data-action="startInterview">ابدأ</button></div>
    <div class="goal-label"><span>🎯 هدف اليوم</span><span>${todayXP()} / ${S.goal}</span></div><div class="goal"><i style="width:${g}%"></i></div>
    <div class="floor-strip ${floorOn ? '' : 'ok'}">
      <div><b>${floorOn ? `🎯 أرضية الضمائر: ${pronMast}/10` : `✅ أنجزت أرضية الضمائر (${pronMast}/10)`}</b>
      <small>${floorOn ? 'الضمائر أضعف مسار عندك — النظام يضمن لك تمرين ضمائر بكل 6 خانات!' : 'ممتاز! الضمائر ما عادت عائق قدام الباقي.'}</small></div>
      <button class="btn small ${floorOn ? 'danger' : 'outline'}" data-action="coachTrack" data-t="pronouns">درّبها</button>
    </div>
    <div class="contrast-shelf"><h3>⚖️ مقارنات سريعة (Contrast Drills)</h3><div class="contrast-grid">${contrastHtml}</div></div>
    <h3 style="margin:6px 2px 10px;font-size:17px">📚 مساراتك السبعة (${allP.length} عنصر)</h3>
    <div class="track-grid">${trackCards}</div>
    <div class="star-shelf">
      <div class="star-shelf-head"><h3>⭐ «المهمة عندي» (${starred.length})</h3>
        <div style="display:flex;gap:6px"><button class="btn small primary" data-action="coachStarred">تدريب</button><button class="btn small blue" data-action="openCustom">+ أضف كلمة</button></div>
      </div>
      <div class="star-list">${starred.map(it => `<button class="star-pill" data-action="streetItem" data-id="${esc(it.id)}" title="اضغط لسماعها من كيوي حقيقي">⭐ ${en(cleanTitle(it.title.replace(/\[[123]\/3\].*$/, '').trim()))} <span style="opacity:.7">🎬</span></button>`).join('')}</div>
      <div style="font-size:12px;color:var(--mute)">اضغط على أي كلمة لمشاهدتها على يوتيوب بصوت نيوزيلنديين حقيقيين، أو اضغط «+ أضف كلمة» لحفظ أي عبارة جديدة مع موقفها!</div>
    </div>
  </main>${navbar()}`;
}

/* ---------- Modals: Track Browser | Add Custom Word | Flag Item ---------- */
function renderModal() {
  let r = $('#modal-root');
  if (!r) { r = document.createElement('div'); r.id = 'modal-root'; document.body.appendChild(r); }
  if (!modal) { r.innerHTML = ''; return; }
  if (modal.kind === 'track') {
    const t = P_TRACK_BY_ID[modal.tid];
    const allT = allPersonalItems().filter(i => i.track === modal.tid);
    const fams = ['all', 'OUT', 'UP', 'OFF', 'IN', 'DOWN', 'OTHER'];
    const famBar = modal.tid === 'phrasal'
      ? `<div class="filter-bar">${fams.map(f => `<button class="f-chip ${trackFamily === f ? 'on' : ''}" data-action="trackFam" data-f="${f}">${f === 'all' ? 'الكل' : f}</button>`).join('')}</div>`
      : '';
    const list = allT.filter(i => modal.tid !== 'phrasal' || trackFamily === 'all' || i.family === trackFamily);
    r.innerHTML = `<div class="modal-backdrop" data-action="modalBackdrop"><div class="modal-sheet" role="dialog" aria-modal="true">
      <div class="street-head"><h3>${t.icon} ${esc(t.ar)} (${list.length})</h3><button class="btn small primary" data-action="coachTrack" data-t="${t.id}">تدريب</button><button class="street-x" data-action="modalClose">✕</button></div>
      ${famBar}
      ${list.map(it => {
        const open = openPItem === it.id;
        const st = pSt(it.id);
        return `<div class="p-item-card ${open ? 'open' : ''}">
          <div class="pi-head" data-action="toggleP" data-id="${esc(it.id)}">
            <button class="spk" data-action="sayP" data-id="${esc(it.id)}" aria-label="استمع">🔊</button>
            <div class="pi-t"><b>${esc(cleanTitle(it.title))} ${isStarred(it.id) ? '⭐' : ''} ${isFlagged(it.id) ? '🚩' : ''}</b><small>${esc(it.ar)}</small></div>
            <span class="str str${Math.min(4, st.stage)}">${st.seen ? `م${st.stage}` : 'جديد'}</span>
          </div>
          <div class="pi-more">
            <div style="font-weight:700;margin-bottom:4px">${en(it.en)}</div>
            ${it.why ? `<div class="tip">🧠 ${esc(it.why)}</div>` : ''}
            ${it.whenSay ? `<div class="tip">✅ ${esc(it.whenSay)}</div>` : ''}
            ${it.whenNot ? `<div class="tip" style="color:var(--red)">❌ ${esc(it.whenNot)}</div>` : ''}
            <div class="fb-audio-row" style="margin-top:8px">
              <button class="btn small outline" data-action="sayPSlow" data-id="${esc(it.id)}">🐢 0.78×</button>
              <button class="btn small blue" data-action="streetItem" data-id="${esc(it.id)}">🎬 من الشارع</button>
              <button class="btn small outline" data-action="coachStar" data-id="${esc(it.id)}">${isStarred(it.id) ? '★ مضافة' : '☆ المهمة عندي'}</button>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div></div>`;
  } else if (modal.kind === 'custom') {
    r.innerHTML = `<div class="modal-backdrop" data-action="modalBackdrop"><div class="modal-sheet" role="dialog" aria-modal="true">
      <div class="street-head"><h3>⭐ أضف كلمة مع موقفها</h3><button class="street-x" data-action="modalClose">✕</button></div>
      <label>الكلمة أو التعبير (بالإنجليزي)</label>
      <input id="cw-title" dir="ltr" placeholder="e.g. knock off" value="${esc(modal.prefill || '')}">
      <label>جملة كاملة من الموقف</label>
      <input id="cw-en" dir="ltr" placeholder="e.g. What time do you knock off today?">
      <label>المعنى بالعربي الشامي</label>
      <input id="cw-ar" placeholder="مثلاً: أي ساعة بتخلّص دوام اليوم؟">
      <label>المسار</label>
      <select id="cw-track">${P_DATA.tracks.map(t => `<option value="${t.id}" ${t.id === 'kiwi' ? 'selected' : ''}>${t.icon} ${esc(t.ar)}</option>`).join('')}</select>
      <label>إمتى منقولها وقدام مين؟</label>
      <textarea id="cw-when" placeholder="مثلاً: مع زملاء الشغل بنهاية الدوام…"></textarea>
      <label>مش إمتى؟ (اختياري)</label>
      <textarea id="cw-not" placeholder="مثلاً: مش رسمية كتير للمقابلة…"></textarea>
      <button class="btn primary block" style="margin-top:12px" data-action="saveCustom">💾 احفظها بـ «المهمة عندي»</button>
    </div></div>`;
  } else if (modal.kind === 'flag') {
    const it = P_BY_ID[modal.id];
    r.innerHTML = `<div class="modal-backdrop" data-action="modalBackdrop"><div class="modal-sheet" role="dialog" aria-modal="true">
      <div class="street-head"><h3>🚩 في غلط / أوقف العنصر</h3><button class="street-x" data-action="modalClose">✕</button></div>
      <p style="margin:6px 0;font-size:14px;color:var(--mute)">العنصر: <b>${esc(it ? it.title : modal.id)}</b> — رح يوقف فوراً وما يطلع بالتمارين لحد ما ترجعه من تبويب «تقدّمي».</p>
      <label>شو المشكلة؟ (اختياري)</label>
      <textarea id="flag-reason" placeholder="مثلاً: الصوت مش طبيعي / الشرح مش واضح / كبست بالغلط…"></textarea>
      <button class="btn danger block" style="margin-top:12px" data-action="confirmFlag">🚩 أوقف العنصر</button>
    </div></div>`;
  }
}

/* ---------- render ---------- */
function render() {
  const app = $('#app');
  const wasQ = document.activeElement && document.activeElement.id === 'q';
  const qPos = wasQ ? document.activeElement.selectionStart : null;
  if (dlg || quiz) {
    app.innerHTML = dlg ? dialogView() : quizView();
    const b = $('.s-body'); if (dlg) b.scrollTop = b.scrollHeight;
    renderModal();
    return;
  }
  if (ivSess) { app.innerHTML = interviewView(); renderModal(); return; }
  if (contrastSess) { app.innerHTML = contrastView(); renderModal(); return; }
  if (coachSess) {
    app.innerHTML = coachSessionView();
    const inp = $('#c-ans'); if (inp && !coachSess.cur.checked) inp.focus();
    renderModal();
    return;
  }
  if (sess) {
    app.innerHTML = sessionView();
    const inp = $('#ans'); if (inp && !sess.cur.checked) inp.focus();
    renderModal();
    return;
  }
  const v = { coach: coachView, street: streetView, library: libraryView, accent: accentView, stats: statsView }[view] || coachView;
  app.innerHTML = v();
  if (view === 'library' && libTab === 'units' && !homeScrolled) { homeScrolled = true; const c = $('#cur-unit'); if (c && curUnit() > 0) requestAnimationFrame(() => c.scrollIntoView({ block: 'start' })); }
  if (view === 'accent' && shadow) { ensureRefAnalysis(shadow); requestAnimationFrame(drawShadowCanvas); }
  if (view === 'library' && libTab === 'words' && wasQ) { const q = $('#q'); if (q) { q.focus(); if (qPos != null) q.setSelectionRange(qPos, qPos); } }
  renderModal();
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-action]'); if (!t) return;
  const a = t.dataset.action, d = t.dataset;
  switch (a) {
    case 'tab': stopRec(); stopCoachRec(); stopDictation(); stopAudio(); modal = null; ivSess = null; contrastSess = null; view = d.tab; render(); window.scrollTo(0, 0); break;
    case 'exportIcs': exportIcs(); break;
    case 'startContrast': startContrast(d.id); break;
    case 'contrastOpt': if (contrastSess && !contrastSess.checked) { contrastSess.sel = +d.i; render(); } break;
    case 'contrastCheck': if (contrastSess && contrastSess.sel != null) { const q = contrastSess.d.qs[contrastSess.qi]; contrastSess.checked = true; if (contrastSess.sel === q.ok) { contrastSess.right++; sndOk(); } else sndBad(); render(); } break;
    case 'contrastNext': if (contrastSess) { contrastSess.qi++; contrastSess.sel = null; contrastSess.checked = false; if (contrastSess.qi >= contrastSess.d.qs.length) { const xp = contrastSess.right * 4 + 4; addXP(xp, contrastSess.d.qs.length); if (contrastSess.right >= 3) { delete S.coach.patternErrors[contrastSess.d.id]; save(); } contrastSess.phase = 'done'; sndWin(); confetti(); } render(); } break;
    case 'contrastClose': stopAudio(); contrastSess = null; render(); break;
    case 'startInterview': startInterview(); break;
    case 'ivPlay': if (ivSess) { const q = INTERVIEW_QS[ivSess.qi]; play(`audio/p/${q.id}.mp3`, { text: q.q }); } break;
    case 'ivDictate': if (ivSess) { if (activeDict && ivSess.dictOn) { stopDictation(); ivSess.dictOn = false; render(); } else { ivSess.dictOn = true; const okD = startDictation({ onInterim: t => { if (ivSess) { ivSess.interim = t; const el = $('#iv-ans'); if (el) el.value = t; } }, onFinal: t => { if (ivSess) { ivSess.spoken = t; ivSess.val = t; } }, onEnd: () => { if (ivSess) { ivSess.dictOn = false; ivSess.interim = ''; render(); } } }); if (!okD) ivSess.dictOn = false; else render(); } } break;
    case 'ivReveal': if (ivSess) { stopDictation(); ivSess.revealed = true; render(); } break;
    case 'ivNext': if (ivSess) { stopDictation(); ivSess.qi++; ivSess.val = ''; ivSess.spoken = ''; ivSess.interim = ''; ivSess.revealed = false; if (ivSess.qi >= INTERVIEW_QS.length) { addXP(25, INTERVIEW_QS.length); ivSess.done = true; sndWin(); confetti(); } else setTimeout(() => play(`audio/p/${INTERVIEW_QS[ivSess.qi].id}.mp3`, { text: INTERVIEW_QS[ivSess.qi].q }), 260); render(); } break;
    case 'ivClose': stopDictation(); stopAudio(); ivSess = null; render(); break;
    case 'coachDictate': if (coachSess && !coachSess.cur.checked) { const c = coachSess.cur; if (activeDict && c.dictTarget === 'speak') { stopDictation(); c.dictTarget = ''; render(); } else { c.dictTarget = 'speak'; const okD = startDictation({ onInterim: t => { if (coachSess) { coachSess.cur.interim = t; render(); } }, onFinal: t => { if (coachSess) coachSess.cur.spoken = t; }, onEnd: () => { if (coachSess) { coachSess.cur.dictTarget = ''; coachSess.cur.interim = ''; render(); } } }); if (!okD) c.dictTarget = ''; else render(); } } break;
    case 'coachDictateInput': if (coachSess && !coachSess.cur.checked) { const c = coachSess.cur; if (activeDict && c.dictTarget === 'input') { stopDictation(); c.dictTarget = ''; render(); } else { c.dictTarget = 'input'; const okD = startDictation({ onInterim: t => { if (coachSess) { coachSess.cur.val = t; const el = $('#c-ans'); if (el) el.value = t; const btn = $('[data-action="coachCheck"]'); if (btn) btn.disabled = !t.trim(); } }, onFinal: t => { if (coachSess) coachSess.cur.val = t; }, onEnd: () => { if (coachSess) { coachSess.cur.dictTarget = ''; render(); } } }); if (!okD) c.dictTarget = ''; else render(); } } break;
    case 'ygCloze': if (street) { street.clozeMode = !street.clozeMode; street.clozeSolved = false; street.clozeFeedback = ''; if (street.clozeMode) street.blind = true; updateStreetCaption(); } break;
    case 'ygClozeCheck': {
      if (!street) break;
      const val = ($('#yg-cloze-in')?.value || '').trim();
      const target = street.clozeTarget || street.activeQuery;
      const resEl = $('#yg-cloze-res');
      if (!val) break;
      const fIn = flat(val), fT = flat(target), eIn = expandEn(val).replace(/ /g, ''), eT = expandEn(target).replace(/ /g, '');
      const tol = fT.length >= 12 ? 2 : fT.length >= 5 ? 1 : 0;
      const ok = fIn === fT || eIn === eT || (tol && (lev(fIn, fT) <= tol || lev(eIn, eT) <= tol));
      if (ok) {
        street.clozeSolved = true; street.blind = false; addXP(5, 1); sndOk();
        if (resEl) { resEl.className = 'yg-cloze-res ok'; resEl.textContent = `✅ ممتاز! (${target}) +5 XP`; }
        updateStreetCaption();
      } else {
        sndBad();
        if (resEl) { resEl.className = 'yg-cloze-res bad'; resEl.textContent = '❌ قريبة — أعد -5ث واسمعها تاني!'; }
      }
      break;
    }
    case 'ygClozeReveal': if (street) { street.clozeSolved = true; street.blind = false; const resEl = $('#yg-cloze-res'); if (resEl) { resEl.className = 'yg-cloze-res'; resEl.textContent = `الإجابة: ${street.clozeTarget || street.activeQuery}`; } updateStreetCaption(); } break;
    case 'ygFav': {
      if (!street) break;
      const favs = S.coach.streetFavs || (S.coach.streetFavs = []);
      const idx = favs.findIndex(f => f.query.toLowerCase() === street.query.toLowerCase() && (f.accent || '') === (street.accent || ''));
      if (idx >= 0) { favs.splice(idx, 1); t.textContent = '🏷️'; t.classList.remove('on'); toast('أُزيل المقطع من المفضلة'); }
      else { favs.unshift({ id: Date.now().toString(36), query: street.query, accent: street.accent || '', caption: street.caption || '', ar: street.ar || '', at: Date.now() }); S.coach.streetFavs = favs.slice(0, 30); t.textContent = '🔖'; t.classList.add('on'); toast('🔖 انحفظ المقطع في مفضلة الشارع!'); }
      save(); break;
    }
    case 'streetFavOpen': { const f = (S.coach.streetFavs || [])[+d.i]; if (f) openStreetKiwi(f.query, f.ar || '', { accent: f.accent }); break; }
    case 'streetFavDel': { if (S.coach.streetFavs) { S.coach.streetFavs.splice(+d.i, 1); save(); render(); } break; }
    case 'libTab': libTab = d.lt; render(); window.scrollTo(0, 0); break;
    case 'coachBurst2': startCoachSession('burst2'); break;
    case 'coachMixed6': startCoachSession('mixed6'); break;
    case 'coachDue': startCoachSession('due'); break;
    case 'coachWeekly': startCoachSession('weekly'); break;
    case 'coachStarred': startCoachSession('starred'); break;
    case 'coachTrack': modal = null; startCoachSession('track', d.t); break;
    case 'coachResume': resumeCoachSess(); break;
    case 'coachPause': pauseCoachSess(); break;
    case 'coachOpt': if (coachSess && !coachSess.cur.checked) { coachSess.cur.sel = +d.i; render(); } break;
    case 'coachConf': if (coachSess && !coachSess.cur.checked) { coachSess.cur.conf = d.c; render(); } break;
    case 'coachCheck': checkCoach(false); break;
    case 'coachSkip': checkCoach(true); break;
    case 'coachNext': nextCoach(); break;
    case 'coachRecord': toggleCoachRecord(); break;
    case 'coachPlayRec': if (coachSess && coachSess.cur.recUrl) play(coachSess.cur.recUrl); break;
    case 'sayP': e.stopPropagation(); if (P_BY_ID[d.id]) playPersonal(P_BY_ID[d.id], { rate: 1 }); break;
    case 'sayPSlow': e.stopPropagation(); if (P_BY_ID[d.id]) playPersonal(P_BY_ID[d.id], { rate: 0.78 }); break;
    case 'shadowPersonal': if (P_BY_ID[d.id]) openShadowForPersonal(P_BY_ID[d.id]); break;
    case 'coachStar': {
      e.stopPropagation();
      const id = d.id;
      if (S.coach.starred[id]) { delete S.coach.starred[id]; toast('أُزيلت من المهمة عندي'); }
      else { S.coach.starred[id] = true; toast('⭐ أُضيفت لـ «المهمة عندي»'); }
      save(); render();
      break;
    }
    case 'openTrack': trackFamily = 'all'; openPItem = null; modal = { kind: 'track', tid: d.t }; renderModal(); break;
    case 'trackFam': trackFamily = d.f; renderModal(); break;
    case 'toggleP': openPItem = openPItem === d.id ? null : d.id; renderModal(); break;
    case 'openCustom': modal = { kind: 'custom', prefill: d.prefill || '' }; renderModal(); break;
    case 'saveCustom': {
      const title = ($('#cw-title')?.value || '').trim();
      const enTxt = ($('#cw-en')?.value || '').trim() || title;
      const arTxt = ($('#cw-ar')?.value || '').trim();
      if (!title || !arTxt) { toast('اكتب الكلمة والمعنى بالعربي أولاً'); break; }
      const id = `p-custom-${Date.now().toString(36)}`;
      const item = {
        id, track: $('#cw-track')?.value || 'kiwi', num: (S.coach.custom.length + 1),
        title, en: enTxt, ar: arTxt, starred: true, custom: true, family: '',
        blindTarget: title, blindAccept: [title],
        how: ($('#cw-when')?.value || '').trim(),
        why: '', template: '', arTrap: '', scene: null, kiwiMeaning: arTxt,
        whenSay: ($('#cw-when')?.value || '').trim(),
        whenNot: ($('#cw-not')?.value || '').trim(),
        transform: null, speakPrompt: '', yg: [title]
      };
      S.coach.custom.push(item);
      S.coach.starred[id] = true;
      refreshPIndex();
      save(); modal = null; toast('⭐ انحفظت بـ «المهمة عندي»!'); render();
      break;
    }
    case 'openFlag': modal = { kind: 'flag', id: d.id }; renderModal(); break;
    case 'confirmFlag': {
      const id = modal && modal.id;
      if (id) {
        S.coach.flagged[id] = { reason: ($('#flag-reason')?.value || '').trim(), at: Date.now() };
        save(); modal = null;
        toast('🚩 أُوقف العنصر — بترجعه بأي وقت من «تقدّمي»');
        if (coachSess && coachSess.phase === 'play' && coachSess.queue[coachSess.qi]?.id === id) nextCoach();
        else render();
      }
      break;
    }
    case 'unflag': {
      delete S.coach.flagged[d.id];
      save(); toast('✅ رجع العنصر للتدريب'); render();
      break;
    }
    case 'modalBackdrop': if (e.target === t) { modal = null; renderModal(); } break;
    case 'modalClose': modal = null; renderModal(); break;
    case 'streetSearch': {
      const val = ($('#street-q')?.value || streetSearchVal || '').trim();
      if (!val) { toast('اكتب كلمة أو عبارة للبحث'); break; }
      streetSearchVal = val;
      openStreetKiwi(val);
      break;
    }
    case 'streetItem': {
      e.stopPropagation();
      const it = P_BY_ID[d.id];
      if (it) openStreetKiwi((it.yg && it.yg[0]) || it.title, it.ar, { queries: it.yg || [it.title] });
      break;
    }
    case 'streetBlind': {
      const it = P_BY_ID[d.id];
      if (it) openStreetKiwi((it.yg && it.yg[0]) || it.title, it.ar, { queries: it.yg || [it.title], blind: true });
      break;
    }
    case 'ygQuery': if (street) { if (ygWidget && ygWidget.fetch) fetchStreetQuery(street, d.q, street.accent); else { street.query = d.q; street.activeQuery = d.q; syncStreetHeader(); updateStreetStatus(); } } break;
    case 'ygAccent': if (street) { if (ygWidget && ygWidget.fetch) fetchStreetQuery(street, street.query, d.acc); else { street.accent = d.acc; syncStreetHeader(); updateStreetStatus(); } } break;
    case 'ygSpeed': if (street) { street.speed = parseFloat(d.r) || 1; try { if (ygWidget && ygWidget.setSpeed) ygWidget.setSpeed(street.speed); } catch { } document.querySelectorAll('.street-speeds button').forEach(b => b.classList.toggle('on', parseFloat(b.dataset.r) === street.speed)); } break;
    case 'ygBlind': if (street) { street.blind = !street.blind; updateStreetCaption(); } break;
    case 'ygSaveStar': {
      if (!street) break;
      const q = street.query;
      const existing = allPersonalItems().find(i => i.title.toLowerCase() === q.toLowerCase() || (i.yg && i.yg.some(y => y.toLowerCase() === q.toLowerCase())));
      if (existing) {
        S.coach.starred[existing.id] = true; street.savedStar = true; save(); toast('⭐ أُضيفت لـ «المهمة عندي»!'); t.classList.add('on');
      } else {
        closeStreetKiwi();
        modal = { kind: 'custom', prefill: q };
        renderModal();
      }
      break;
    }
    case 'lesson': startLesson(+d.u, +d.l); break;
    case 'review': startReview('due'); break;
    case 'weak': startReview('weak'); break;
    case 'quit': quit(); break;
    case 'introNext':
      if (sess.intro < sess.items.length - 1) { sess.intro++; render(); if (S.speak) say(sess.items[sess.intro]); }
      else { sess.phase = 'play'; render(); }
      break;
    case 'opt': if (!sess.cur.checked) { sess.cur.sel = +d.i; render(); } break;
    case 'check': check(); break;
    case 'skip': skip(); break;
    case 'next': next(); break;
    case 'say': e.stopPropagation(); say(BY_ID[d.id]); break;
    case 'slow': say(BY_ID[d.id], d.kind || 'w', true); break;
    case 'sayEx': e.stopPropagation(); say(BY_ID[d.id], 's', false, null, (view === 'accent' && shadow && shadow.it && shadow.it.id === d.id) ? shadowRate : null); break;
    case 'toggle': openWord = openWord === d.id ? null : d.id; render(); break;
    case 'dialog': startDialog(+d.u); break;
    case 'dlgPick': {
      const l = DIALOGS[dlg.ui].lines[dlg.n], o = dlg.opts[+d.i];
      if (o === l.en) reveal(); else { dlg.bad.push(o); sndBad(); render(); }
      break;
    }
    case 'dlgNext': reveal(); break;
    case 'line': sayLine(dlg.ui, +d.i); break;
    case 'playAll': playAll(); break;
    case 'dlgDone': { const first = !S.dlg[dlg.ui]; S.dlg[dlg.ui] = true; addXP(first ? 10 : 3); stopAudio(); dlg = null; sndWin(); render(); toast(`أحسنت! +${first ? 10 : 3}`); break; }
    case 'dlgClose': stopAudio(); dlg = null; render(); break;
    case 'quiz': startQuiz(); break;
    case 'quizPlay': sayX(quiz.list[quiz.n].a, quiz.list[quiz.n].v); break;
    case 'quizPick': {
      const q = quiz.list[quiz.n];
      if (!quiz.sel) { quiz.sel = d.w; if (d.w === q.a) { quiz.right++; sndOk(); } else sndBad(); render(); }
      else sayX(d.w, q.v);
      break;
    }
    case 'quizNext': quiz.n++; quiz.sel = null; render(); if (quiz.n < quiz.list.length) sayX(quiz.list[quiz.n].a, quiz.list[quiz.n].v); else if (quiz.right) addXP(quiz.right); break;
    case 'quizEnd': stopAudio(); quiz = null; render(); break;
    case 'sayX': sayX(d.w); break;
    case 'vowelPick': {
      vowelSel = d.v;
      const vw = VOWEL_MAP[vowelSel];
      render();
      if (vw && vw.ex && vw.ex[0]) sayX(vw.ex[0]);
      break;
    }
    case 'shadowRate':
      shadowRate = parseFloat(d.r) || 1;
      render();
      if (shadow && shadow.it) say(shadow.it, 's', false, null, shadowRate);
      break;
    case 'street': e.stopPropagation(); openStreetKiwi(d.q, d.ar || ''); break;
    case 'streetBackdrop': if (e.target === t) closeStreetKiwi(); break;
    case 'streetClose': closeStreetKiwi(); break;
    case 'ygPrev': try { if (ygWidget && street && street.cur > 1) ygWidget.previous(); } catch { } break;
    case 'ygBack': try { if (ygWidget) { ygWidget.move(-5); if (ygWidget.play) ygWidget.play(); } } catch { } break;
    case 'ygReplay': try { if (ygWidget) { ygWidget.replay(); if (ygWidget.play) ygWidget.play(); } } catch { } break;
    case 'ygNext': try { if (ygWidget && street && street.cur < street.total) ygWidget.next(); } catch { } break;
    case 'shadowNext': shadowNext(); break;
    case 'record': record(); break;
    case 'compare': compare(); break;
    case 'tile': tile(d.side, d.id); break;
    case 'voice': S.voice = d.v; save(); render(); say(ITEMS[1]); break;
    case 'track': trackFilter = d.t; render(); break;
    case 'wordTag': wordTag = d.tag; render(); break;
    case 'flip': S[d.key] = !S[d.key]; save(); render(); break;
    case 'export': exportData(); break;
    case 'import': $('#file').click(); break;
    case 'reset':
      if (confirm('سيتم مسح كل تقدّمك نهائياً. متأكد؟')) { S = DEFAULTS(); save(); render(); toast('تم المسح'); }
      break;
  }
});
function tile(side, id) {
  const m = sess.queue[sess.qi];
  if (m.flash || m.done.includes(id)) return;
  if (side === 'l' && S.speak) say(BY_ID[id]);
  if (!m.sel || m.sel.side === side) { m.sel = { side, id }; render(); return; }
  if (m.sel.id === id) {
    m.done.push(id); m.sel = null; sndOk();
    if (m.done.length === m.items.length) sess.okCount++;
    render();
  } else {
    m.errors++; sess.wrong++; sndBad();
    m.flash = [m.sel.side + m.sel.id, side + id]; m.sel = null; render();
    setTimeout(() => { m.flash = null; if (sess && sess.queue[sess.qi] === m) render(); }, 450);
  }
}
document.addEventListener('input', e => {
  if (e.target.id === 'ans' && sess) {
    sess.cur.val = e.target.value;
    const b = $('[data-action="check"]'); if (b) b.disabled = !e.target.value.trim();
  } else if (e.target.id === 'c-ans' && coachSess) {
    coachSess.cur.val = e.target.value;
    const b = $('[data-action="coachCheck"]'); if (b) b.disabled = !e.target.value.trim();
  } else if (e.target.id === 'iv-ans' && ivSess) {
    ivSess.val = e.target.value;
  } else if (e.target.id === 'iv-field') {
    S.coach.interviewProfile.field = e.target.value; save();
  } else if (e.target.id === 'iv-years') {
    S.coach.interviewProfile.years = e.target.value; save();
  } else if (e.target.id === 'iv-task') {
    S.coach.interviewProfile.roleTask = e.target.value; save();
  } else if (e.target.id === 'street-q') {
    streetSearchVal = e.target.value;
  } else if (e.target.id === 'q') { wordQuery = e.target.value; render(); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.set;
  if (k) { S[k] = k === 'voice' ? e.target.value : parseInt(e.target.value, 10); save(); render(); if (k === 'voice') say(ITEMS[1]); }
  if (e.target.id === 'file' && e.target.files[0]) importData(e.target.files[0]);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && street) { closeStreetKiwi(); return; }
  if (e.key === 'Escape' && modal) { modal = null; renderModal(); return; }
  if (e.key !== 'Enter') return;
  if (e.target && e.target.id === 'street-q') { const b = $('[data-action="streetSearch"]'); if (b) b.click(); return; }
  if (e.target && e.target.id === 'yg-cloze-in') { const b = $('[data-action="ygClozeCheck"]'); if (b) b.click(); return; }
  if (quiz) { const b = $('[data-action="quizNext"],[data-action="quizEnd"]'); if (b) b.click(); return; }
  if (dlg) { const b = $('[data-action="dlgNext"],[data-action="dlgDone"]'); if (b) b.click(); return; }
  if (coachSess) {
    if (coachSess.phase === 'done') return $('[data-action="coachPause"]')?.click();
    const nx = $('[data-action="coachNext"]'), ck = $('[data-action="coachCheck"]');
    if (nx) nx.click(); else if (ck && !ck.disabled) ck.click();
    return;
  }
  if (!sess) return;
  if (sess.phase === 'intro') return $('[data-action="introNext"]').click();
  if (sess.phase === 'done') return $('[data-action="quit"]').click();
  const nx = $('[data-action="next"]'), ck = $('[data-action="check"]');
  if (nx) nx.click(); else if (ck && !ck.disabled) ck.click();
});

/* ---------- backup ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `kiwi-english-backup-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
      if (!isObj(d) || !isObj(d.items)) throw 0;
      const next = ensureCoach(Object.assign(DEFAULTS(), d));
      if (!isObj(next.done)) next.done = {};
      if (!isObj(next.dlg)) next.dlg = {};
      if (!isObj(next.log)) next.log = {};
      S = next; refreshPIndex(); save(); render(); toast('✅ تم الاستيراد');
    } catch { toast('❌ الملف غير صالح'); }
  };
  r.readAsText(file);
}

/* ---------- boot ---------- */
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
