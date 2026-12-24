// يولّد الصوت النيوزيلندي (Kiwi English) عبر Gemini TTS بأقل عدد طلبات ممكن (Batch Mode):
// - يرسل كلمات وجمل الوحدة كاملة في طلب واحد مع فواصل صمت واضحة، ثم يقطّعها تلقائياً بـ ffmpeg silencedetect
// - يحفظ كل حوار كامل بصوتين (Puck رجل + Kore امرأة) في ملف واحد مترابط طبيعي: audio/d/d{u}.mp3
//
// الاستخدام:
//   node tools/gen-audio-gemini-batch.mjs --unit=1 --voice=f     (توليد كلمات وجمل الوحدة 1 بصوت Kore)
//   node tools/gen-audio-gemini-batch.mjs --unit=1 --voice=m     (توليد كلمات وجمل الوحدة 1 بصوت Puck)
//   node tools/gen-audio-gemini-batch.mjs --dialog=1             (توليد الحوار 1 كاملاً بصوتين)
//   node tools/gen-audio-gemini-batch.mjs --unit=1 --all         (كل ما سبق للوحدة 1)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { execFileSync, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

function loadKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const p of [path.join(root, '.env'), path.join(here, '.env')]) {
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
    if (m) return m[1].trim();
  }
  return '';
}

const API_KEY = loadKey();
if (!API_KEY) {
  console.error('❌ لم يُعثر على GEMINI_API_KEY في .env');
  process.exit(1);
}

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v === undefined ? true : v];
}));

const MODEL = args.model || 'gemini-3.8-flash-tts';
const VOICES = { m: 'Puck', f: 'Kore' };

const ctx = {};
vm.createContext(ctx);
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
vm.runInContext(src('data.js') + src('extra.js') + ';Object.assign(this,{DATA,DIALOGS,ACCENT})', ctx);

const MAN = path.join(here, 'audio-manifest.json');
const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : {};

const ensurePunct = t => /[.!?…]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`;

async function callGeminiTTS(body) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err.slice(0, 350)}`);
  }
  const data = await res.json();
  const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
  if (!part) throw new Error('No audio returned: ' + JSON.stringify(data).slice(0, 250));
  return {
    buf: Buffer.from(part.inlineData.data, 'base64'),
    mime: part.inlineData.mimeType || 'audio/L16;rate=24000'
  };
}

function rawToWav(buf, mime, wavPath) {
  fs.mkdirSync(path.dirname(wavPath), { recursive: true });
  const tmpRaw = wavPath + '.raw';
  fs.writeFileSync(tmpRaw, buf);
  try {
    const isPcm = /L16|pcm/i.test(mime);
    const rate = (mime.match(/rate=(\d+)/i) || [])[1] || '24000';
    const ffArgs = isPcm
      ? ['-y', '-f', 's16le', '-ar', rate, '-ac', '1', '-i', tmpRaw, '-ac', '1', '-ar', '24000', wavPath]
      : ['-y', '-i', tmpRaw, '-ac', '1', '-ar', '24000', wavPath];
    execFileSync('ffmpeg', ffArgs, { stdio: 'ignore' });
  } finally {
    if (fs.existsSync(tmpRaw)) fs.unlinkSync(tmpRaw);
  }
}

function getDuration(file) {
  const out = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', file
  ], { encoding: 'utf8' });
  return parseFloat(out.trim());
}

// يكتشف فترات الصمت ويفصل المقطع الكبير إلى مقاطع مستقلة مطابقة للعدد المتوقع
function detectSegments(wavPath, expectedCount) {
  const totalDur = getDuration(wavPath);
  // نجرّب عتبات صمت مختلفة للعثور على العدد المطابق تماماً
  const trials = [
    { d: 0.65, n: '-35dB' },
    { d: 0.55, n: '-35dB' },
    { d: 0.75, n: '-35dB' },
    { d: 0.50, n: '-32dB' },
    { d: 0.45, n: '-32dB' },
    { d: 0.85, n: '-38dB' },
    { d: 0.60, n: '-30dB' },
  ];
  for (const t of trials) {
    const res = spawnSync('ffmpeg', [
      '-i', wavPath, '-af', `silencedetect=noise=${t.n}:d=${t.d}`, '-f', 'null', '-'
    ], { encoding: 'utf8' });
    const log = res.stderr || '';
    const silences = [];
    let curStart = null;
    for (const line of log.split('\n')) {
      const mStart = line.match(/silence_start:\s*([0-9.]+)/);
      const mEnd = line.match(/silence_end:\s*([0-9.]+)/);
      if (mStart) curStart = parseFloat(mStart[1]);
      if (mEnd && curStart !== null) {
        silences.push([curStart, parseFloat(mEnd[1])]);
        curStart = null;
      }
    }
    if (curStart !== null) silences.push([curStart, totalDur]);

    const segs = [];
    let pos = 0;
    for (const [s, e] of silences) {
      if (s - pos > 0.18) segs.push([pos, s]);
      pos = e;
    }
    if (totalDur - pos > 0.18) segs.push([pos, totalDur]);

    if (segs.length === expectedCount) {
      console.log(`  ✅ تم اكتشاف ${segs.length} مقطعاً مطابقاً (noise=${t.n}, d=${t.d}s)`);
      return segs;
    }
  }
  return null;
}

function cutToMp3(wavPath, start, end, outMp3) {
  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  const padStart = Math.max(0, start - 0.04);
  const padEnd = end + 0.08;
  execFileSync('ffmpeg', [
    '-y', '-i', wavPath,
    '-ss', padStart.toFixed(3), '-to', padEnd.toFixed(3),
    '-af', 'adelay=40|40,apad=pad_dur=0.10',
    '-ac', '1', '-ar', '24000', '-b:a', '40k',
    outMp3
  ], { stdio: 'ignore' });
}

async function runUnitBatch(unitNum, voiceKey) {
  const unit = ctx.DATA.units[unitNum - 1];
  if (!unit) throw new Error(`الوحدة ${unitNum} غير موجودة`);

  const entries = [];
  unit.items.forEach((it, i) => {
    entries.push({ file: `audio/${voiceKey}/${unitNum}-${i + 1}.w.mp3`, text: ensurePunct(it.en) });
    entries.push({ file: `audio/${voiceKey}/${unitNum}-${i + 1}.s.mp3`, text: ensurePunct(it.ex) });
  });

  const script = entries.map(e => e.text).join('\n\n');
  const prompt =
    'Read the following separate New Zealand English (Kiwi) phrases and example sentences aloud.\n' +
    'Style: Warm, friendly, natural New Zealand English (Kiwi) accent, language_code en-NZ, moderate learner-friendly pace, clear everyday enunciation, authentic Kiwi intonation. Pronounce Māori words naturally as spoken in Aotearoa New Zealand.\n' +
    'CRITICAL: Leave a FULL, COMPLETELY SILENT pause of about 1.5 seconds between EVERY SINGLE line so each item can be split cleanly into its own audio file. Do NOT read numbers, labels, or any extra words — ONLY speak the lines below:\n\n' +
    script;

  console.log(`▶ توليد الوحدة ${unitNum} (${voiceKey}=${VOICES[voiceKey]}) — ${entries.length} مقطعاً في طلب واحد...`);
  const body = {
    contents: [{ parts: [{ text: script }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        languageCode: 'en-NZ',
        voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES[voiceKey] } }
      }
    }
  };
  let result;
  try {
    result = await callGeminiTTS(body);
  } catch (e) {
    if (String(e.message).includes('languageCode')) {
      delete body.generationConfig.speechConfig.languageCode;
      result = await callGeminiTTS(body);
    } else throw e;
  }

  const batchWav = path.join(here, `_batch_u${unitNum}_${voiceKey}.wav`);
  rawToWav(result.buf, result.mime, batchWav);
  const segs = detectSegments(batchWav, entries.length);
  if (!segs) {
    console.warn(`⚠️ لم يتطابق عدد المقاطع تلقائياً (${entries.length}). الملف الكامل محفوظ في: ${batchWav}`);
    return false;
  }

  for (let i = 0; i < entries.length; i++) {
    const outFile = path.join(root, entries[i].file);
    cutToMp3(batchWav, segs[i][0], segs[i][1], outFile);
    man[entries[i].file] = `gemini-batch:${VOICES[voiceKey]}:${entries[i].text}`;
  }
  fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
  fs.unlinkSync(batchWav);
  console.log(`✅ تم تقطيع وحفظ ${entries.length} ملف بنجاح للوحدة ${unitNum} (${voiceKey})!`);
  return true;
}

async function runDialogFull(dialogNum) {
  const dlg = ctx.DIALOGS[dialogNum - 1];
  if (!dlg) throw new Error(`الحوار ${dialogNum} غير موجود`);
  const speakerName = v => v === 'm' ? 'Sam' : 'Mia';
  const parts = dlg.lines.map(l => ({
    text: ensurePunct(l.en),
    speechMetadata: { speaker: speakerName(l.v) }
  }));

  console.log(`▶ توليد الحوار ${dialogNum} (${dlg.title}) كاملاً بصوتين (Sam=Puck, Mia=Kore)...`);
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        languageCode: 'en-NZ',
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            { speaker: 'Sam', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
            { speaker: 'Mia', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
          ]
        }
      }
    }
  };
  const result = await callGeminiTTS(body);
  const tmpWav = path.join(here, `_dlg_${dialogNum}.wav`);
  rawToWav(result.buf, result.mime, tmpWav);
  const outMp3 = path.join(root, `audio/d/d${dialogNum}.mp3`);
  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  execFileSync('ffmpeg', [
    '-y', '-i', tmpWav, '-ac', '1', '-ar', '24000', '-b:a', '40k', outMp3
  ], { stdio: 'ignore' });
  fs.unlinkSync(tmpWav);
  man[`audio/d/d${dialogNum}.mp3`] = `gemini-dlg:${dlg.title}`;
  fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
  console.log(`✅ تم حفظ الحوار الكامل: audio/d/d${dialogNum}.mp3`);
  return true;
}

if (args.all && args.unit) {
  const u = Number(args.unit);
  await runUnitBatch(u, 'f');
  await runUnitBatch(u, 'm');
  await runDialogFull(u);
} else if (args.unit && args.voice) {
  await runUnitBatch(Number(args.unit), args.voice);
} else if (args.dialog) {
  await runDialogFull(Number(args.dialog));
} else {
  console.log('أمثلة:\n  node tools/gen-audio-gemini-batch.mjs --unit=1 --voice=f\n  node tools/gen-audio-gemini-batch.mjs --dialog=1\n  node tools/gen-audio-gemini-batch.mjs --unit=1 --all');
}
