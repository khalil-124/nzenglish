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
const DEFAULTS = () => ({ items: {}, done: {}, xp: 0, streak: 0, best: 0, lastDay: null, log: {}, goal: 30, sound: true, speak: true, unlockAll: false, voice: 'f', dlg: {} });
function load() {
  try { return Object.assign(DEFAULTS(), JSON.parse(localStorage.getItem(LS_KEY)) || {}); }
  catch { return DEFAULTS(); }
}
let S = load();
const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch { } };

let view = 'home';          // home | words | stats
let sess = null;            // الجلسة الحالية (درس أو مراجعة)
let wordQuery = '';
let openWord = null;
let dlg = null;             // حوار جارٍ
let quiz = null;            // اختبار «أي كلمة سمعت؟»
let shadow = null;          // جملة الترديد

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
function play(url, { slow = false, text = '', done = null } = {}) {
  stopAudio();
  player.onended = done;
  player.onerror = () => {
    if (nzVoice && text) { const u = new SpeechSynthesisUtterance(text); u.voice = nzVoice; u.lang = 'en-NZ'; u.rate = slow ? 0.6 : 0.95; u.onend = done; speechSynthesis.speak(u); }
    else toast(url.startsWith('blob:') ? '🔇 تعذّر تشغيل التسجيل' : '🔇 تعذّر تحميل الصوت. تحقّق من الإنترنت');
  };
  player.src = url;
  player.defaultPlaybackRate = player.playbackRate = slow ? 0.7 : 1;
  const p = player.play(); if (p && p.catch) p.catch(() => { });
}
const vdir = () => (S.voice === 'm' ? 'm' : 'f');
// kind: 'w' كلمة | 's' جملة
const say = (it, kind = 'w', slow = false, done = null) =>
  play(`audio/${vdir()}/${it.id}.${kind}.mp3`, { slow, done, text: kind === 'w' ? (it.say || it.en) : (it.sayEx || it.ex) });
const sayLine = (ui, i, done = null) => play(`audio/${DIALOGS[ui].lines[i].v}/d${ui + 1}-${i + 1}.mp3`, { done, text: DIALOGS[ui].lines[i].en });
const sayX = (w, v = vdir(), done = null) => play(`audio/${v}/x-${w}.mp3`, { done, text: w });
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
  const due = dueItems().length;
  return `<div class="topbar">
    <div class="chip">🔥 ${curStreak()} <small>يوم</small></div>
    <div class="chip">⭐ ${S.xp} <small>نقطة</small></div>
    <div class="chip">🔁 ${due} <small>مراجعة</small></div>
  </div>`;
}
function navbar() {
  const due = dueItems().length;
  const tabs = [['home', '🏠', 'الدروس'], ['review', '🔁', 'مراجعة'], ['accent', '🎧', 'اللهجة'], ['words', '📚', 'الكلمات'], ['stats', '📊', 'تقدّمي']];
  return `<nav class="nav">${tabs.map(([k, ic, l]) =>
    `<button class="${view === k ? 'on' : ''}" data-action="tab" data-tab="${k}"><span class="ic">${ic}</span>${l}${k === 'review' && due ? `<span class="badge">${due}</span>` : ''}</button>`).join('')}</nav>`;
}
function unlocked(k) { return S.unlockAll || k === 0 || !!S.done[k - 1]; }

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
function homeView() {
  const g = Math.min(100, todayXP() / S.goal * 100);
  let h = `${topbar()}<main class="page">${voicePick()}${reviewCard()}
    <div class="goal-label"><span>🎯 هدف اليوم</span><span>${todayXP()} / ${S.goal}</span></div><div class="goal"><i style="width:${g}%"></i></div>`;
  U.forEach((u, ui) => {
    const doneN = [0, 1].filter(l => S.done[ui * 2 + l]).length;
    h += `<section class="unit" ${ui === curUnit() ? 'id="cur-unit"' : ''} style="--c:${u.color}"><div class="unit-head"><div><div class="u-n">الوحدة ${ui + 1} · ${doneN}/2</div><h2>${u.ar}</h2><div class="sub">${en(u.en)}</div></div><div class="u-ic">${u.icon}</div></div><div class="path">`;
    for (let l = 0; l < 2; l++) {
      const k = ui * 2 + l, items = u.items.slice(l * 5, l * 5 + 5), ok = unlocked(k), done = !!S.done[k];
      const cls = !ok ? 'locked' : done ? 'done' : '';
      const dots = items.map(i => `<i class="s${strength(i.id)}"></i>`).join('');
      h += `<div class="node-wrap l${l}"><button class="node ${cls}" data-action="lesson" data-u="${ui}" data-l="${l}" aria-label="درس">${!ok ? '🔒' : done ? '✓' : (l ? '⭐' : u.icon)}</button>
        <div class="node-label">${items.slice(0, 3).map(i => en(i.en)).join(' · ')}…</div><div class="mini-dots">${dots}</div></div>`;
    }
    const dOk = S.unlockAll || doneN === 2;
    h += `<button class="dlg-card ${dOk ? '' : 'locked'}" data-action="dialog" data-u="${ui}"><span class="ic">${dOk ? '💬' : '🔒'}</span><span><b>حوار: ${esc(DIALOGS[ui].title)}</b><small>${dOk ? 'اسمع وردّ بنفسك' : 'يُفتح بعد إكمال الدرسين'}</small></span><span>${S.dlg[ui] ? '✅' : ''}</span></button>`;
    h += `</div></section>`;
  });
  return h + `</main>${navbar()}`;
}
function reviewView() {
  const due = dueItems(), seen = ITEMS.filter(i => isSeen(i.id));
  let h = `${topbar()}<main class="page">`;
  if (!seen.length) h += `<div class="empty-state"><div class="em">🌱</div><p>لم تتعلّم أي كلمة بعد.<br>أكمل أول درس ثم ارجع هنا للمراجعة.</p></div>`;
  else {
    h += `<div class="card"><h3>🔁 المراجعة الذكية</h3>
      <p style="margin-top:0">الكلمة التي تنساها ترجع بسرعة، والتي تحفظها تتباعد مواعيدها. ولا تصل لمستوى «مألوفة» إلا إذا كتبتها من الذاكرة.</p>
      <div class="grid2"><div class="stat"><b>${due.length}</b><span>مستحقة الآن</span></div><div class="stat"><b>${seen.length}</b><span>كلمات تعلّمتها</span></div></div></div>`;
    h += due.length
      ? `<button class="btn primary block" data-action="review">ابدأ مراجعة ${arNum(Math.min(12, due.length), 'كلمة واحدة', 'كلمتين', 'كلمات', 'كلمة')}</button>`
      : `<div class="empty-state"><div class="em">🎉</div><p>أنهيت كل المراجعات المستحقة!</p></div><button class="btn blue block" data-action="weak">تدريب على أضعف الكلمات</button>`;
    const soon = seen.filter(i => S.items[i.id].due > Date.now()).sort((a, b) => S.items[a.id].due - S.items[b.id].due).slice(0, 5);
    if (soon.length) h += `<div class="card" style="margin-top:16px"><h3>⏰ القادمة</h3>${soon.map(i => `<div class="row"><span>${en(i.en)}</span><span style="color:var(--mute);font-size:14px">${whenText(S.items[i.id].due)}</span></div>`).join('')}</div>`;
  }
  return h + `</main>${navbar()}`;
}
function whenText(t) {
  const d = t - Date.now();
  if (d <= 0) return 'الآن';
  if (d < 60 * MIN) return `بعد ${arNum(Math.ceil(d / MIN), 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة')}`;
  if (d < DAY) return `بعد ${arNum(Math.round(d / (60 * MIN)), 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}`;
  return `بعد ${arNum(Math.round(d / DAY), 'يوم', 'يومين', 'أيام', 'يوماً')}`;
}
function wordsView() {
  const q = wordQuery.trim().toLowerCase(), nq = norm(wordQuery);
  let h = `${topbar()}<main class="page"><input class="search" id="q" dir="auto" placeholder="🔎 ابحث بالإنجليزية أو العربية" value="${esc(wordQuery)}">`;
  let any = false;
  U.forEach((u, ui) => {
    const list = u.items.filter(i => !q || i.en.toLowerCase().includes(q) || (nq && (norm(i.en).includes(nq) || norm(i.ex).includes(nq))) || i.ar.includes(q) || i.exAr.includes(q));
    if (!list.length) return; any = true;
    h += `<div class="group-title">${u.icon} ${u.ar}</div>`;
    list.forEach(i => {
      const lv = strength(i.id), open = openWord === i.id;
      h += `<div class="word ${lv === 0 ? 'unseen' : ''} ${open ? 'open' : ''}"><div class="word-row" data-action="toggle" data-id="${i.id}">
        <button class="spk" data-action="say" data-id="${i.id}" aria-label="استمع">🔊</button>
        <div class="t"><b>${en(i.en)}</b><span>${esc(i.ar)}</span></div><span class="str str${lv}">${STR_LABEL[lv]}</span></div>
        <div class="more"><div>${en(i.ex)} <button class="spk" style="width:32px;height:32px;font-size:14px" data-action="sayEx" data-id="${i.id}" aria-label="استمع للجملة">🔊</button></div><div style="color:var(--mute)">${esc(i.exAr)}</div>${i.tip ? `<div class="tip">💡 ${esc(i.tip)}</div>` : ''}</div></div>`;
    });
  });
  if (!any) h += `<div class="empty-state"><div class="em">🤷</div><p>لا نتائج</p></div>`;
  return h + `</main>${navbar()}`;
}
function statsView() {
  const counts = [0, 0, 0, 0, 0]; ITEMS.forEach(i => counts[strength(i.id)]++);
  const total = ITEMS.length;
  const days = []; for (let i = 13; i >= 0; i--) { const t = Date.now() - i * DAY; days.push({ k: dayKey(t), d: new Date(t).getDate() }); }
  const mx = Math.max(10, ...days.map(d => (S.log[d.k] || { xp: 0 }).xp));
  const answered = Object.values(S.items).reduce((a, s) => a + s.ok + s.bad, 0);
  const correct = Object.values(S.items).reduce((a, s) => a + s.ok, 0);
  const acc = answered ? Math.round(correct / answered * 100) : 0;
  return `${topbar()}<main class="page">
    <div class="card"><h3>📈 ملخّص</h3><div class="grid2">
      <div class="stat"><b>${S.xp}</b><span>مجموع النقاط</span></div>
      <div class="stat"><b>${curStreak()}</b><span>أيام متتالية (الأفضل ${S.best})</span></div>
      <div class="stat"><b>${total - counts[0]}/${total}</b><span>كلمات تعلّمتها</span></div>
      <div class="stat"><b>${acc}%</b><span>دقة الإجابات</span></div></div></div>
    <div class="card"><h3>🧠 قوة حفظك</h3>
      <div class="strbar">${counts.map((c, i) => `<i style="width:${c / total * 100}%;background:${STR_COLOR[i]}"></i>`).join('')}</div>
      <div class="legend">${counts.map((c, i) => `<span><i style="background:${STR_COLOR[i]}"></i>${STR_LABEL[i]} ${c}</span>`).join('')}</div></div>
    <div class="card"><h3>🗓️ آخر 14 يوماً (نقاط)</h3>
      <div class="chart">${days.map(d => { const v = (S.log[d.k] || { xp: 0 }).xp; return `<div class="${v ? '' : 'zero'}" style="height:${Math.max(3, v / mx * 100)}%" title="${v}"></div>`; }).join('')}</div>
      <div class="chart-x">${days.map(d => `<span>${d.d}</span>`).join('')}</div></div>
    <div class="card"><h3>⚙️ الإعدادات</h3>
      <div class="row"><span>هدف اليوم (نقاط)</span><select data-set="goal">${[10, 20, 30, 50, 80].map(n => `<option ${S.goal === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="row"><span>المؤثرات الصوتية</span><button class="switch ${S.sound ? 'on' : ''}" data-action="flip" data-key="sound" aria-label="صوت"></button></div>
      <div class="row"><span>نطق الكلمات تلقائياً</span><button class="switch ${S.speak ? 'on' : ''}" data-action="flip" data-key="speak" aria-label="نطق"></button></div>
      <div class="row"><span>الصوت النيوزيلندي</span><select data-set="voice"><option value="f" ${S.voice !== 'm' ? 'selected' : ''}>بنت</option><option value="m" ${S.voice === 'm' ? 'selected' : ''}>شب</option></select></div>
      <div class="row"><span>فتح كل الدروس</span><button class="switch ${S.unlockAll ? 'on' : ''}" data-action="flip" data-key="unlockAll" aria-label="فتح الدروس"></button></div></div>
    <div class="card"><h3>💾 نسخة احتياطية</h3>
      <p style="margin-top:0;color:var(--mute);font-size:15px">تقدّمك محفوظ على هذا الجهاز/المتصفح فقط. صدّره لتنقله إلى جهاز آخر.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small blue" data-action="export">تصدير</button>
      <button class="btn small outline" data-action="import">استيراد</button>
      <button class="btn small ghost" data-action="reset" style="color:var(--red)">مسح كل شيء</button></div>
      <input type="file" id="file" accept="application/json" hidden></div>
  </main>${navbar()}`;
}

/* ----- اللهجة ----- */
function accentView() {
  const it = shadow ? shadow.it : null, rec = shadow || {};
  return `${topbar()}<main class="page"><h2 style="margin:4px 0 12px">🎧 لهجة الكيوي</h2>
    <div class="card"><h3>👂 أي كلمة سمعت؟</h3><p style="margin-top:0">كلمتان متقاربتان، بصوت نيوزيلندي. بعض الأزواج صعبة خصوصاً على المتحدث بالعربية، مثل p و b.</p>
      <button class="btn primary block" data-action="quiz">ابدأ (10 أسئلة)</button></div>
    <div class="card"><h3>🎙️ ردّد وقارن</h3>${it ? `<div class="shadow-s">${en(it.ex)}</div><div style="color:var(--mute)">${esc(it.exAr)}</div>
      <div class="rec-row"><button class="btn small blue" data-action="sayEx" data-id="${it.id}">🔊 الأصلي</button><button class="btn small outline" data-action="slow" data-kind="s" data-id="${it.id}">🐢</button>
      <button class="btn small ${rec.on ? 'danger' : 'primary'}" data-action="record">${rec.on ? '⏹ إيقاف' : '🎙️ سجّل'}</button>
      ${rec.url ? '<button class="btn small outline" data-action="compare">🔁 قارن</button>' : ''}</div>
      <button class="btn ghost small" data-action="shadowNext">جملة أخرى ←</button>` :
      '<p style="margin-top:0">اسمع الجملة، سجّل صوتك، ثم قارن. التسجيل يبقى في جهازك ولا يُرسل.</p><button class="btn blue block" data-action="shadowNext">ابدأ</button>'}</div>
    ${ACCENT.rules.map(r => `<div class="card"><h3>${r.t}</h3><p style="margin-top:0">${esc(r.d)}</p><div class="chips">${r.words.map(w => `<button class="chip-w" data-action="sayX" data-w="${w}">🔊 ${en(w)}</button>`).join('')}</div></div>`).join('')}
    <div class="tip">الصوتان هنا مولّدان بالكمبيوتر ولهجتهما النيوزيلندية خفيفة. في الشارع قد تسمع لهجة أقوى.</div></main>${navbar()}`;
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
  shadow = { it: pick((seen.length ? seen : U[0].items).filter(i => !shadow || i !== shadow.it)) };
  render(); say(shadow.it, 's');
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
      if (view === 'accent' && !sess && !quiz && !dlg) { render(); compare(); }
    };
    mr.start(); sh.on = true; render();
    setTimeout(() => { if (sh.on) mr.stop(); }, 12000);
  } catch { toast('🎙️ اسمح للمتصفح باستخدام الميكروفون'); }
}
const compare = () => say(shadow.it, 's', false, () => shadow && shadow.url && play(shadow.url));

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
      <div class="w">${en(it.en)}</div><div class="m">${esc(it.ar)}</div>
      <div class="ex">${en(it.ex)} <button class="spk" style="width:36px;height:36px;font-size:16px" data-action="sayEx" data-id="${it.id}" aria-label="استمع للجملة">🔊</button><small>${esc(it.exAr)}</small></div>
      ${it.tip ? `<div class="tip" style="text-align:start">💡 ${esc(it.tip)}</div>` : ''}</div>
    <div class="dots">${s.items.map((_, i) => `<i class="${i === s.intro ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="s-foot"><button class="btn primary" data-action="introNext">${s.intro < s.items.length - 1 ? 'التالي' : 'ابدأ التمارين'}</button></div></div>`;
}
function feedback(ex) {
  const c = sess.cur, it = ex.it;
  const title = c.ok ? (c.almost ? 'قريب! انتبه للإملاء، وسنراجعها أبكر 👌' : pick(['ممتاز! 🎉', 'أحسنت! 👏', 'صحيح! ✅', 'رائع! 🌟'])) : (c.skipped ? 'الإجابة:' : 'الإجابة الصحيحة:');
  return `<div class="s-foot ${c.ok ? 'good' : 'bad'}"><div class="fb"><b>${title}</b>
    ${(!c.ok || c.almost) ? `<div class="ans">${en(it.en)}</div>` : ''}<div>${esc(it.ar)}</div>
    <div class="exm">${en(it.ex)} <button class="spk" style="width:32px;height:32px;font-size:14px" data-action="sayEx" data-id="${it.id}">🔊</button><div style="color:var(--mute)">${esc(it.exAr)}</div></div>
    ${it.tip ? `<div class="tip">💡 ${esc(it.tip)}</div>` : ''}</div>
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

/* ---------- render ---------- */
function render() {
  const app = $('#app');
  const wasQ = document.activeElement && document.activeElement.id === 'q';
  const qPos = wasQ ? document.activeElement.selectionStart : null;
  if (dlg || quiz) {
    app.innerHTML = dlg ? dialogView() : quizView();
    const b = $('.s-body'); if (dlg) b.scrollTop = b.scrollHeight;
    return;
  }
  if (sess) {
    app.innerHTML = sessionView();
    const inp = $('#ans'); if (inp && !sess.cur.checked) inp.focus();
    return;
  }
  const v = { home: homeView, review: reviewView, accent: accentView, words: wordsView, stats: statsView }[view];
  app.innerHTML = v();
  if (view === 'home' && !homeScrolled) { homeScrolled = true; const c = $('#cur-unit'); if (c && curUnit() > 0) requestAnimationFrame(() => c.scrollIntoView({ block: 'start' })); }
  if (view === 'words' && wasQ) { const q = $('#q'); if (q) { q.focus(); if (qPos != null) q.setSelectionRange(qPos, qPos); } }
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-action]'); if (!t) return;
  const a = t.dataset.action, d = t.dataset;
  switch (a) {
    case 'tab': stopRec(); stopAudio(); view = d.tab; render(); window.scrollTo(0, 0); break;
    case 'lesson': {
      const ui = +d.u, li = +d.l, k = ui * 2 + li;
      if (!unlocked(k)) { toast('🔒 أكمل الدرس السابق أولاً'); break; }
      startLesson(ui, li); break;
    }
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
    case 'sayEx': e.stopPropagation(); say(BY_ID[d.id], 's'); break;
    case 'toggle': openWord = openWord === d.id ? null : d.id; render(); break;
    case 'dialog': if (S.unlockAll || (S.done[+d.u * 2] && S.done[+d.u * 2 + 1])) startDialog(+d.u); else toast('🔒 أكمل درسي الوحدة أولاً'); break;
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
    case 'shadowNext': shadowNext(); break;
    case 'record': record(); break;
    case 'compare': compare(); break;
    case 'tile': tile(d.side, d.id); break;
    case 'voice': S.voice = d.v; save(); render(); say(ITEMS[1]); break;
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
  } else if (e.target.id === 'q') { wordQuery = e.target.value; render(); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.set;
  if (k) { S[k] = k === 'voice' ? e.target.value : parseInt(e.target.value, 10); save(); render(); if (k === 'voice') say(ITEMS[1]); }
  if (e.target.id === 'file' && e.target.files[0]) importData(e.target.files[0]);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (quiz) { const b = $('[data-action="quizNext"],[data-action="quizEnd"]'); if (b) b.click(); return; }
  if (dlg) { const b = $('[data-action="dlgNext"],[data-action="dlgDone"]'); if (b) b.click(); return; }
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
      const next = Object.assign(DEFAULTS(), d);
      if (!isObj(next.done)) next.done = {};
      if (!isObj(next.dlg)) next.dlg = {};
      if (!isObj(next.log)) next.log = {};
      S = next; save(); render(); toast('✅ تم الاستيراد');
    } catch { toast('❌ الملف غير صالح'); }
  };
  r.readAsText(file);
}

/* ---------- boot ---------- */
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
