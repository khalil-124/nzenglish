// مصنع الصوت الكيوي الذكي (Kiwi Forge) — مجاني بالكامل عبر Gemini TTS
// - ينتقل تلقائياً من gemini-3.8-flash-tts إلى gemini-3.8-flash-lite-tts عند نفاد الحصة اليومية
// - يولّد بالترتيب الأعلى أثراً:
//   1) مختبر اللهجة (audio/{f,m}/x-*.mp3) مع توجيه صوتي صريح لتحولات حروف العلة النيوزيلندية
//   2) الحوارات الكاملة بصوتين متفاعلين (audio/d/d2..d20.mp3) عبر multiSpeakerVoiceConfig
//   3) وحدات الصوت النسائي المتبقية (u15-f..u20-f + سطور حواراتها)
//   4) وحدات الصوت الرجالي المتبقية (u2-m..u20-m + سطور حواراتها)
// - يوحّد مستوى الصوت (loudnorm / dynaudnorm) ويتحقق من الحجم والمدة قبل الحفظ
//
// الاستخدام:
//   node tools/kiwi-forge.mjs
//   node tools/kiwi-forge.mjs --priority=accent|dialogs|units|all
//   node tools/kiwi-forge.mjs --limit=5 --dry-run
//   node tools/kiwi-forge.mjs --force --priority=accent

import fs from 'fs';
import os from 'os';
import path from 'path';
import vm from 'vm';
import { execFileSync, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const work = path.join(os.tmpdir(), 'kiwi-forge');
fs.mkdirSync(work, { recursive: true });

function loadKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const p of [path.join(root, '.env'), path.join(here, '.env')]) {
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
    if (m) return m[1].trim();
  }
  return '';
}

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const clean = a.replace(/^--/, '');
  const eq = clean.indexOf('=');
  if (eq === -1) return [clean, true];
  return [clean.slice(0, eq), clean.slice(eq + 1)];
}));

const PRIORITY = String(args.priority || 'all').toLowerCase();
const LIMIT = args.limit ? Number(args.limit) : Infinity;
const DRY_RUN = !!args['dry-run'];
const FORCE = !!args.force;

const API_KEY = loadKey();
if (!API_KEY && !DRY_RUN) {
  console.error('❌ لم يُعثر على GEMINI_API_KEY في .env');
  process.exit(1);
}

const MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-3.8-flash-lite-tts'
];
const exhaustedModels = new Set();
let activeModelIdx = 0;
const xSlug = w => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
const usesMeta = model => model.startsWith('gemini-3.8-');

const VOICES = { f: 'Kore', m: 'Puck' };

const MAORI_GUIDE =
  'Pronounce Māori words authentically in te reo Māori: ' +
  'Kia ora (kee-aw-rah), Whānau (faa-nau), Aotearoa (ah-oh-teh-ah-raw-ah), ' +
  'Kūmara (koo-mah-rah), Marae (mah-rye), Haka (hah-kah), Pākehā (paa-keh-haa), ' +
  'Aroha (ah-raw-hah), Tēnā koe (teh-naa koh-eh), Ka kite anō (kah kee-teh ah-nor), ' +
  'Matariki (mah-tah-ree-kee), Hāngī (haa-ngee), Ngā mihi (ngaa mee-hee), Waitangi (why-tah-ngee).';

const STYLE_MAIN =
  'Authentic native New Zealand English (Kiwi) accent from Aotearoa (definitely NOT American, British, or Australian). ' +
  'Warm, friendly, natural Kiwi intonation and rhythm, clear learner-friendly pace. ' +
  'Use authentic New Zealand vowel shifts and pronounce any Māori words naturally in te reo Māori ' +
  '(wh as f, pure vowels a/e/i/o/u, tapped r, long vowels on macrons).';

const STYLE_ACCENT =
  'Authentic strong New Zealand English (Kiwi) accent for a pronunciation training lab. ' +
  'Clearly demonstrate genuine Kiwi vowel phonology: centralised KIT vowel (fish/chips/six/sit/bit/milk), ' +
  'raised DRESS vowel (pen/bed/ten/yes/men/bet), raised TRAP vowel (bad/bag/man/cat/pan/tan), ' +
  'non-rhotic endings (car/water/park/here), and merged NEAR-SQUARE (beer/bear/ear/air/cheer/chair). ' +
  'Speak each word cleanly and distinctly with a brief pause after each word.';

const STYLE_PERSONAL =
  'Authentic everyday native New Zealand English (Kiwi) accent from Aotearoa (definitely NOT American, British, or Australian). ' +
  'Speak naturally at a relaxed, real-world conversational speed with genuine connected speech and natural weak forms ' +
  '(e.g. reduced him/her/them, natural contractions like would\'ve/could\'ve/might\'ve/she\'d/he\'d\'ve/gonna/wanna/gotta). ' +
  'Do NOT over-enunciate weak words like a robot — keep the natural Kiwi rhythm and intonation. ' +
  'Leave a clear brief silent pause between each sentence.';

const MAORI_RE = /[āēīōūĀĒĪŌŪ]|\b(kia ora|aotearoa|whanau|kai|mahi|marae|haka|pakeha|aroha|tena koe|ka kite|kumara|matariki|hangi|nga mihi|waitangi)\b/i;

const ctx = {};
vm.createContext(ctx);
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
vm.runInContext(src('data.js') + src('extra.js') + src('personal.js') + ';Object.assign(this,{DATA,DIALOGS,ACCENT,PERSONAL})', ctx);

const MAN = path.join(here, 'audio-manifest.json');
const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : {};
const saveMan = () => {
  const tmp = MAN + '.tmp';
  const json = JSON.stringify(man, null, 1);
  for (let a = 0; a < 4; a++) {
    try { fs.writeFileSync(tmp, json); fs.renameSync(tmp, MAN); return; }
    catch {
      try { fs.writeFileSync(MAN, json); return; } catch { }
    }
  }
};

const punct = t => /[.!?…]$/.test(t.trim()) ? t.trim() : t.trim() + '.';
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
const dur = f => {
  const out = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', f
  ], { encoding: 'utf8' });
  return parseFloat(out.trim()) || 0;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

const isDone = (file, allowedPrefixes = ['gemini-forge:', 'gemini-styled:']) => {
  if (FORCE) return false;
  const val = man[file] || '';
  return allowedPrefixes.some(p => val.startsWith(p)) && fs.existsSync(path.join(root, file));
};

const isAccentDone = file => isDone(file, ['gemini-forge:']);
const isDialogDone = file => isDone(file, ['gemini-forge:', 'gemini-styled:']);
const isUnitDone = file => isDone(file, ['gemini-forge:', 'gemini-styled:']);

// بناء المهام حسب الأولوية
const tasks = [];

// أولوية 0: عناصر مدرّب خليل الشخصي (audio/p/<id>.mp3)
if (PRIORITY === 'personal' || PRIORITY === 'all') {
  const pItems = (ctx.PERSONAL?.items || []).filter(it => !isUnitDone(`audio/p/${it.id}.mp3`));
  const chunkSize = 12;
  for (let i = 0; i < pItems.length; i += chunkSize) {
    const slice = pItems.slice(i, i + chunkSize);
    const items = slice.map(it => ({ file: `audio/p/${it.id}.mp3`, text: punct(it.en), raw: it.en }));
    tasks.push({
      kind: 'batch',
      priority: 0,
      id: `personal-${Math.floor(i / chunkSize) + 1}`,
      v: 'f',
      items,
      style: STYLE_PERSONAL
    });
  }
}

// أولوية 1: مختبر اللهجة (الكلمات الناقصة فقط × صوتين) في دفعات صغيرة (10–11 كلمة)
if (PRIORITY === 'all' || PRIORITY === 'accent') {
  const accentWords = [...new Set([...ctx.ACCENT.rules.flatMap(r => r.words), ...ctx.ACCENT.pairs.flat()])];
  const chunkSize = 11;
  for (const v of ['f', 'm']) {
    const todoWords = accentWords.filter(w => !isAccentDone(`audio/${v}/x-${xSlug(w)}.mp3`));
    for (let i = 0; i < todoWords.length; i += chunkSize) {
      const slice = todoWords.slice(i, i + chunkSize);
      const items = slice.map(w => ({ file: `audio/${v}/x-${xSlug(w)}.mp3`, text: punct(w), raw: w }));
      tasks.push({
        kind: 'batch',
        priority: 1,
        id: `accent-new-${v}-${Math.floor(i / chunkSize) + 1}`,
        v,
        items,
        style: STYLE_ACCENT
      });
    }
  }
}

// أولوية 2: الحوارات الكاملة بصوتين متفاعلين (d2..d20 + d1 إذا لم يوجد أو مع --force)
if (PRIORITY === 'all' || PRIORITY === 'dialogs') {
  ctx.DIALOGS.forEach((d, di) => {
    const file = `audio/d/d${di + 1}.mp3`;
    if (isDialogDone(file)) return;
    tasks.push({
      kind: 'dialog',
      priority: 2,
      id: `dialog-${di + 1}`,
      dialogIndex: di,
      file,
      dialog: d
    });
  });
}

// أولوية 3 و 4: الوحدات المتبقية (النسائي أولاً u15-f..u20-f ثم الرجالي u2-m..u20-m)
if (PRIORITY === 'all' || PRIORITY === 'units') {
  for (const v of ['f', 'm']) {
    const prio = v === 'f' ? 3 : 4;
    ctx.DATA.units.forEach((u, ui) => {
      const items = [];
      const add = (name, t) => items.push({ file: `audio/${v}/${name}.mp3`, text: punct(t), raw: t });
      u.items.forEach((it, i) => {
        // نرسل النص الأصلي it.en / it.ex وليس التهجئة المحرّفة say
        add(`${ui + 1}-${i + 1}.w`, it.en);
        add(`${ui + 1}-${i + 1}.s`, it.ex);
      });
      ctx.DIALOGS[ui]?.lines.forEach((l, i) => {
        if (l.v === v) add(`d${ui + 1}-${i + 1}`, l.en);
      });
      if (items.every(x => isUnitDone(x.file))) return;
      const hasMaori = ui === 5 || items.some(x => MAORI_RE.test(x.raw));
      tasks.push({
        kind: 'batch',
        priority: prio,
        id: `u${ui + 1}-${v}`,
        v,
        items,
        style: hasMaori ? `${STYLE_MAIN} ${MAORI_GUIDE}` : STYLE_MAIN
      });
    });
  }
}

class AllQuotasExhausted extends Error {}

function pickModel() {
  for (let i = 0; i < MODELS.length; i++) {
    const idx = (activeModelIdx + i) % MODELS.length;
    if (!exhaustedModels.has(MODELS[idx])) {
      activeModelIdx = idx;
      return MODELS[idx];
    }
  }
  return null;
}

async function callTTS(buildBody) {
  let attempts = 0;
  while (attempts < 14) {
    attempts++;
    const model = pickModel();
    if (!model) throw new AllQuotasExhausted('انتهت الحصة اليومية على جميع النماذج');
    const body = typeof buildBody === 'function' ? buildBody(model) : buildBody;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(300000)
      });
    } catch (e) {
      console.log(`  ⚠ خطأ شبكة (${model}): ${e.message} — انتظار 12ث`);
      await sleep(12000);
      continue;
    }

    if (res.status === 429) {
      const txt = await res.text();
      if (/PerDay|per day|daily|GenerateRequestsPerDay/i.test(txt)) {
        console.log(`  ⏸ نفدت الحصة اليومية للنموذج ${model} — جاري التبديل إن وجد بديل...`);
        exhaustedModels.add(model);
        activeModelIdx = (activeModelIdx + 1) % MODELS.length;
        continue;
      }
      const mDelay = txt.match(/"retryDelay":\s*"(\d+)/);
      const waitSec = mDelay ? Number(mDelay[1]) + 5 : 42;
      console.log(`  ⏳ حد دقيقية (429) على ${model} — انتظار ${waitSec}ث`);
      await sleep(waitSec * 1000);
      continue;
    }

    if (res.status >= 500) {
      console.log(`  ⚠ خطأ خادم ${res.status} (${model}) — انتظار 15ث`);
      await sleep(15000);
      continue;
    }

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`HTTP ${res.status} (${model}): ${errTxt.slice(0, 350)}`);
    }

    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts?.filter(p => p.inlineData?.data) ?? [];
    if (!parts.length) {
      console.log(`  ⚠ رد صوتي فارغ (${model}) — إعادة محاولة`);
      await sleep(8000);
      continue;
    }
    const mime = parts[0].inlineData.mimeType || 'audio/L16;rate=24000';
    const buf = Buffer.concat(parts.map(p => Buffer.from(p.inlineData.data, 'base64')));
    return { buf, mime, model };
  }
  throw new Error('تجاوز عدد المحاولات');
}

function saveRawToWav(buf, mime, wavPath) {
  const raw = wavPath + '.raw';
  fs.writeFileSync(raw, buf);
  try {
    const isPcm = /L16|pcm/i.test(mime);
    const rate = (mime.match(/rate=(\d+)/i) || [])[1] || '24000';
    const ffArgs = isPcm
      ? ['-f', 's16le', '-ar', rate, '-ac', '1', '-i', raw, '-ac', '1', '-ar', '24000', wavPath]
      : ['-i', raw, '-ac', '1', '-ar', '24000', wavPath];
    ff(ffArgs);
  } finally {
    if (fs.existsSync(raw)) fs.unlinkSync(raw);
  }
}

function detectSplit(wav, items) {
  const total = dur(wav);
  const n = items.length;
  if (n === 1) return [[0, total]];
  for (const d of [0.35, 0.25, 0.45, 0.20]) {
    for (const db of [-40, -35, -45, -32, -50, -30]) {
      const log = spawnSync('ffmpeg', [
        '-i', wav, '-af', `silencedetect=noise=${db}dB:d=${d}`, '-f', 'null', '-'
      ], { encoding: 'utf8' }).stderr || '';
      const st = [...log.matchAll(/silence_start:\s*(-?[\d.]+)/g)].map(m => Math.max(0, +m[1]));
      const en = [...log.matchAll(/silence_end:\s*([\d.]+)/g)].map(m => +m[1]);
      const all = st.map((s, i) => [s, en[i] ?? total]);
      const lead = all.find(([s]) => s < 0.05);
      const tail = all.find(([, e]) => e > total - 0.05);
      const inner = all
        .filter(x => x !== lead && x !== tail)
        .filter(([s, e]) => e - s >= 0.18)
        .sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
      if (inner.length < n - 1) continue;
      const cuts = inner.slice(0, n - 1).sort((a, b) => a[0] - b[0]);
      const segs = [];
      let pos = lead ? lead[1] : 0;
      for (const [s, e] of cuts) { segs.push([pos, s]); pos = e; }
      segs.push([pos, tail ? tail[0] : total]);
      const rates = segs.map(([a, b], i) => (b - a) / (0.20 + 0.05 * items[i].text.length));
      if (segs.every(([a, b]) => b - a >= 0.16) && rates.every(r => r > 0.38 && r < 2.8)) {
        return segs;
      }
    }
  }
  return null;
}

function encodeNormalized(wav, start, end, outMp3, { isDialog = false } = {}) {
  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  const tmpMp3 = outMp3 + '.tmp.mp3';
  const segLen = end - start;
  // dynaudnorm يعمل بثبات ممتاز على الكلمات القصيرة جداً؛ loudnorm ممتاز للمقاطع الأطول والحوارات
  const normFilter = segLen >= 2.2 || isDialog
    ? 'loudnorm=I=-16:TP=-1.5:LRA=11'
    : 'dynaudnorm=f=150:g=15:m=8';

  const ffArgs = isDialog
    ? ['-i', wav, '-af', normFilter, '-ac', '1', '-ar', '24000', '-b:a', '64k', tmpMp3]
    : [
      '-i', wav,
      '-ss', Math.max(0, start - 0.05).toFixed(3),
      '-to', (end + 0.11).toFixed(3),
      '-af', `adelay=30|30,${normFilter},apad=pad_dur=0.06`,
      '-ac', '1', '-ar', '24000', '-b:a', '64k',
      tmpMp3
    ];
  ff(ffArgs);
  const sz = fs.statSync(tmpMp3).size;
  const d = dur(tmpMp3);
  const maxD = isDialog ? 95 : 12.5;
  if (sz <= 1500 || d < 0.22 || d > maxD) {
    fs.unlinkSync(tmpMp3);
    throw new Error(`جودة غير صالحة لـ ${path.basename(outMp3)} (bytes=${sz}, dur=${d.toFixed(2)}s)`);
  }
  fs.renameSync(tmpMp3, outMp3);
  return { sz, d };
}

async function runBatch(id, v, items, style, depth = 0) {
  const wav = path.join(work, `${id}.wav`);
  const buildBody = model => {
    if (usesMeta(model)) {
      return {
        contents: [{
          role: 'user',
          parts: items.map(x => ({ text: `${x.text} <long pause>`, speechMetadata: { style } }))
        }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES[v] } } }
        }
      };
    }
    const transcript = items.map(x => x.text).join('\n...\n');
    return {
      contents: [{
        parts: [{
          text: `${style}\nLeave a clear 1.5-second silent pause between each item below. Read ONLY the transcript aloud, item by item:\n${transcript}`
        }]
      }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES[v] } } }
      }
    };
  };
  for (let a = 0; a < 2; a++) {
    const { buf, mime, model } = await callTTS(buildBody);
    saveRawToWav(buf, mime, wav);
    const segs = detectSplit(wav, items);
    if (segs) {
      let allOk = true;
      for (let i = 0; i < items.length; i++) {
        const outFile = path.join(root, items[i].file);
        try {
          encodeNormalized(wav, segs[i][0], segs[i][1], outFile);
          man[items[i].file] = `gemini-forge:${model}:${VOICES[v]}:${items[i].text}`;
        } catch (err) {
          console.log(`  ⚠ تخطي ${items[i].file}: ${err.message}`);
          allOk = false;
        }
      }
      saveMan();
      if (fs.existsSync(wav)) fs.unlinkSync(wav);
      if (allOk) {
        console.log(`  ✅ ${id} (${items.length} ملف) عبر ${model}`);
        return true;
      }
    } else {
      console.log(`  ⚠ تعذّر التقطيع التلقائي لـ ${id} (محاولة ${a + 1})`);
    }
  }
  if (depth < 2 && items.length > 3) {
    const half = Math.ceil(items.length / 2);
    console.log(`  ↳ تقسيم ${id} إلى نصفين (${half} + ${items.length - half})`);
    const left = await runBatch(`${id}a`, v, items.slice(0, half), style, depth + 1);
    const right = await runBatch(`${id}b`, v, items.slice(half), style, depth + 1);
    return left && right;
  }
  return false;
}

async function runDialog(task) {
  const { id, dialogIndex, file, dialog } = task;
  const speakerName = v => v === 'm' ? 'Sam' : 'Mia';
  const hasMaori = dialog.lines.some(l => MAORI_RE.test(l.en));
  const style = hasMaori ? `${STYLE_MAIN} ${MAORI_GUIDE}` : STYLE_MAIN;
  const buildBody = model => {
    const multiSpeakerVoiceConfig = {
      speakerVoiceConfigs: [
        { speaker: 'Sam', voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES.m } } },
        { speaker: 'Mia', voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES.f } } }
      ]
    };
    if (usesMeta(model)) {
      return {
        contents: [{
          role: 'user',
          parts: dialog.lines.map(l => ({
            text: punct(l.en),
            speechMetadata: { speaker: speakerName(l.v), style }
          }))
        }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { multiSpeakerVoiceConfig }
        }
      };
    }
    const script = dialog.lines.map(l => `${speakerName(l.v)}: ${punct(l.en)}`).join('\n');
    return {
      contents: [{
        parts: [{
          text: `TTS the following conversation between Sam and Mia. BOTH Sam and Mia MUST speak with an authentic native New Zealand English (Kiwi) accent from Aotearoa (definitely NOT American, British, or Australian). ${hasMaori ? MAORI_GUIDE : ''}\n${script}`
        }]
      }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { multiSpeakerVoiceConfig }
      }
    };
  };
  const { buf, mime, model } = await callTTS(buildBody);
  const wav = path.join(work, `${id}.wav`);
  saveRawToWav(buf, mime, wav);
  const totalD = dur(wav);
  const outFile = path.join(root, file);
  const res = encodeNormalized(wav, 0, totalD, outFile, { isDialog: true });
  if (fs.existsSync(wav)) fs.unlinkSync(wav);
  man[file] = `gemini-forge:${model}:multi:${dialog.title}`;
  saveMan();
  console.log(`  ✅ ${id} (${dialog.title}) — ${res.d.toFixed(1)}ث عبر ${model}`);
  return true;
}

// ملخص الخطة
const todo = tasks.slice(0, LIMIT);
const counts = {};
for (const t of tasks) counts[`p${t.priority}-${t.kind}`] = (counts[`p${t.priority}-${t.kind}`] || 0) + 1;
console.log(`🔥 Kiwi Forge — المهام المتبقية: ${tasks.length} (سيُنفَّذ: ${todo.length})`);
console.log('   توزيع:', JSON.stringify(counts));
if (DRY_RUN) {
  todo.forEach((t, i) => console.log(`   ${i + 1}. [P${t.priority}] ${t.id} (${t.kind}${t.items ? `, ${t.items.length} ملف` : ''})`));
  process.exit(0);
}

let okCount = 0;
const failed = [];
let quotaHit = false;

for (const [idx, task] of todo.entries()) {
  console.log(`\n[${idx + 1}/${todo.length}] ▶ ${task.id} (${task.kind})...`);
  try {
    const ok = task.kind === 'dialog'
      ? await runDialog(task)
      : await runBatch(task.id, task.v, task.items, task.style);
    if (ok) okCount++; else failed.push(task.id);
    // مهلة خفيفة بين الطلبات لتفادي حدود الدقيقة
    if (idx < todo.length - 1) await sleep(2500);
  } catch (e) {
    if (e instanceof AllQuotasExhausted) {
      console.log(`\n⏸ توقّف آمن: ${e.message}. شغّل السكربت لاحقاً ليكمل من حيث توقّف.`);
      quotaHit = true;
      break;
    }
    console.log(`  ❌ خطأ في ${task.id}: ${e.message}`);
    failed.push(task.id);
  }
}

console.log(`\n📊 الملخص: نجح ${okCount}/${todo.length} | فشل ${failed.length}${failed.length ? ` (${failed.join(', ')})` : ''} | توقف بسبب الحصة: ${quotaHit ? 'نعم' : 'لا'}`);
