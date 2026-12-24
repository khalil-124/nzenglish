// يولّد كل الصوت عبر Gemini 3.8 TTS مع تعليمات لهجة الكيوي: طلب واحد لكل (وحدة × صوت) ثم تقطيع على الوقفات.
// الاستخدام:  node tools/gen-audio-kiwi.mjs        (يكمل من حيث توقّف، ولا يعيد المولّد)
// المفتاح GEMINI_API_KEY في ملف .env بجذر المشروع.
import fs from 'fs'; import os from 'os'; import path from 'path'; import vm from 'vm';
import { execFileSync, spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..');
const work = path.join(os.tmpdir(), 'kiwi-tts'); fs.mkdirSync(work, { recursive: true });
const key = process.env.GEMINI_API_KEY || fs.readFileSync(path.join(root, '.env'), 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)/m)[1].trim();
const ctx = {}; vm.createContext(ctx);
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
vm.runInContext(src('data.js') + src('extra.js') + ';Object.assign(this,{DATA,DIALOGS,ACCENT})', ctx);
const MAN = path.join(here, 'audio-manifest.json'), man = JSON.parse(fs.readFileSync(MAN, 'utf8'));

const STYLE = 'Native New Zealand English (Kiwi) accent from Aotearoa, not American, British or Australian. Warm and natural, clear and slightly slow for a language learner. Pronounce Māori words the way New Zealanders do.';
const VOICES = { f: 'Kore', m: 'Puck' };
const punct = t => /[.!?…]$/.test(t.trim()) ? t.trim() : t.trim() + '.';
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = x => man[x.file]?.startsWith('gemini-styled:') && fs.existsSync(path.join(root, x.file));

// المجموعات
const groups = [];
for (const [v] of Object.entries(VOICES)) {
  ctx.DATA.units.forEach((u, ui) => {
    const items = [], add = (name, t) => items.push({ file: `audio/${v}/${name}.mp3`, text: punct(t) });
    u.items.forEach((it, i) => { add(`${ui + 1}-${i + 1}.w`, it.en); add(`${ui + 1}-${i + 1}.s`, it.ex); });
    ctx.DIALOGS[ui]?.lines.forEach((l, i) => { if (l.v === v) add(`d${ui + 1}-${i + 1}`, l.en); });
    groups.push({ id: `u${ui + 1}-${v}`, v, items });
  });
  const words = [...new Set([...ctx.ACCENT.rules.flatMap(r => r.words), ...ctx.ACCENT.pairs.flat()])];
  for (let i = 0; i < words.length; i += 20)
    groups.push({ id: `accent${i / 20 + 1}-${v}`, v, items: words.slice(i, i + 20).map(w => ({ file: `audio/${v}/x-${w}.mp3`, text: punct(w) })) });
}

class Quota extends Error { }
async function tts(items, voice, wav) {
  const body = {
    contents: [{ role: 'user', parts: items.map(x => ({ text: `${x.text} <long pause>`, speechMetadata: { style: STYLE } })) }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } }
  };
  for (let a = 0; a < 6; a++) {
    let res;
    try {
      res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent',
        { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(300000) });
    } catch (e) { console.log('  network:', e.message); await sleep(15000); continue; }
    if (res.status === 429) {
      const t = await res.text();
      if (/PerDay|per day|daily/i.test(t)) throw new Quota(t.slice(0, 500));
      const s = +(t.match(/"retryDelay":\s*"(\d+)/)?.[1] || 40);
      console.log(`  429, wait ${s + 5}s`); await sleep((s + 5) * 1000); continue;
    }
    if (res.status >= 500) { await sleep(20000); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const parts = (await res.json()).candidates?.[0]?.content?.parts?.filter(p => p.inlineData?.data) ?? [];
    if (!parts.length) { console.log('  empty response, retry'); await sleep(10000); continue; }
    const mime = parts[0].inlineData.mimeType || '', raw = wav + '.raw';
    fs.writeFileSync(raw, Buffer.concat(parts.map(p => Buffer.from(p.inlineData.data, 'base64'))));
    ff(/L16|pcm/i.test(mime) ? ['-f', 's16le', '-ar', mime.match(/rate=(\d+)/)?.[1] || '24000', '-ac', '1', '-i', raw, wav] : ['-i', raw, wav]);
    fs.unlinkSync(raw);
    return;
  }
  throw new Error('retries exhausted');
}

// الحدود = أطول n-1 وقفة، مع التأكد أن مدة كل مقطع معقولة لطول نصّه
function split(wav, items) {
  const total = dur(wav), n = items.length;
  for (const db of [-40, -35, -45, -32, -50]) {
    const log = spawnSync('ffmpeg', ['-i', wav, '-af', `silencedetect=noise=${db}dB:d=0.25`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const st = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map(m => +m[1]), en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
    const all = st.map((s, i) => [s, en[i] ?? total]);
    const lead = all.find(([s]) => s < 0.05), tail = all.find(([, e]) => e > total - 0.05);
    const inner = all.filter(x => x !== lead && x !== tail).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    if (inner.length < n - 1) continue;
    const cuts = inner.slice(0, n - 1).sort((a, b) => a[0] - b[0]);
    const segs = []; let pos = lead ? lead[1] : 0;
    for (const [s, e] of cuts) { segs.push([pos, s]); pos = e; }
    segs.push([pos, tail ? tail[0] : total]);
    const rate = segs.map(([a, b], i) => (b - a) / (0.2 + 0.05 * items[i].text.length));
    if (rate.every(r => r > 0.45 && r < 2.4)) return segs;
  }
  return null;
}

async function run(id, v, items, depth = 0) {
  const wav = path.join(work, `${id}.wav`);
  for (let a = 0; a < 2; a++) {
    await tts(items, VOICES[v], wav);
    const segs = split(wav, items);
    if (segs) {
      items.forEach((x, i) => {
        const [s, e] = segs[i];
        ff(['-i', wav, '-ss', Math.max(0, s - 0.06).toFixed(3), '-to', (e + 0.12).toFixed(3), '-ac', '1', '-ar', '24000', '-b:a', '64k', path.join(root, x.file)]);
        man[x.file] = `gemini-styled:${VOICES[v]}:${x.text}`;
      });
      fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
      return true;
    }
    console.log(`  split failed (${id}), attempt ${a + 1}`);
  }
  if (depth < 2 && items.length > 3) {
    const h = Math.ceil(items.length / 2);
    const x = await run(id + 'a', v, items.slice(0, h), depth + 1), y = await run(id + 'b', v, items.slice(h), depth + 1);
    return x && y;
  }
  return false;
}

const failed = [];
const todo = groups.filter(g => !g.items.every(done));
console.log(`groups ${groups.length}, to do ${todo.length}`);
for (const [n, g] of todo.entries()) {
  try {
    const ok = await run(g.id, g.v, g.items);
    if (!ok) failed.push(g.id);
    console.log(`[${n + 1}/${todo.length}] ${g.id} ${ok ? 'OK' : 'FAILED'}`);
  } catch (e) {
    failed.push(g.id); console.log(`[${n + 1}/${todo.length}] ${g.id} ERROR ${e.message}`);
    if (e instanceof Quota) { console.log('QUOTA: daily limit reached, run again later'); break; }
  }
}

// الحوار الكامل = دمج سطوره
ctx.DIALOGS.forEach((d, di) => {
  const lines = d.lines.map((l, i) => ({ file: `audio/${l.v}/d${di + 1}-${i + 1}.mp3` }));
  if (!lines.every(done)) return;
  const filter = lines.map((_, i) => `[${i}:a]apad=pad_dur=0.3[a${i}]`).join(';') + ';' + lines.map((_, i) => `[a${i}]`).join('') + `concat=n=${lines.length}:v=0:a=1[o]`;
  fs.mkdirSync(path.join(root, 'audio/d'), { recursive: true });
  ff([...lines.flatMap(l => ['-i', path.join(root, l.file)]), '-filter_complex', filter, '-map', '[o]', '-ac', '1', '-ar', '24000', '-b:a', '64k', path.join(root, `audio/d/d${di + 1}.mp3`)]);
  man[`audio/d/d${di + 1}.mp3`] = `gemini-styled:${d.title}`;
});
fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
const left = groups.flatMap(g => g.items).filter(x => !done(x)).length;
console.log(`done. failed groups: ${failed.join(' ') || 'none'}; files left: ${left}`);
