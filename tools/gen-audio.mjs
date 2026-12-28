// يولّد ملفات الصوت النيوزيلندي (Microsoft Neural en-NZ) للكلمات والجمل والحوارات ومختبر اللهجة.
// الاستخدام:  cd tools && npm i && node gen-audio.mjs
// audio-manifest.json يحفظ النص الذي وُلّد منه كل ملف، فلا يُعاد إلا الناقص أو ما تغيّر نصّه.
// say / sayEx: تهجئة صوتية بديلة لما يُنطق دون تغيير النص الظاهر.
import { EdgeTTS } from 'node-edge-tts';
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..');
const ctx = {}; vm.createContext(ctx);
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
vm.runInContext(src('data.js') + src('extra.js') + src('personal.js') + ';Object.assign(this,{DATA,DIALOGS,ACCENT,PERSONAL})', ctx);
const VOICES = { f: 'en-NZ-MollyNeural', m: 'en-NZ-MitchellNeural' };
const MAN = path.join(here, 'audio-manifest.json');
const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : {};

const xSlug = w => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
const jobs = [], add = (v, name, text) => jobs.push({ v, file: `audio/${v}/${name}.mp3`, text });
for (const v of Object.keys(VOICES)) {
  ctx.DATA.units.forEach((u, ui) => u.items.forEach((it, i) => {
    add(v, `${ui + 1}-${i + 1}.w`, it.say || it.en);
    add(v, `${ui + 1}-${i + 1}.s`, it.sayEx || it.ex);
  }));
  const words = new Set([...ctx.ACCENT.rules.flatMap(r => r.words), ...ctx.ACCENT.pairs.flat()]);
  words.forEach(w => add(v, `x-${xSlug(w)}`, w + '.'));
}
ctx.DIALOGS.forEach((d, di) => d.lines.forEach((l, i) => add(l.v, `d${di + 1}-${i + 1}`, l.say || l.en)));
(ctx.PERSONAL?.items || []).forEach(it => jobs.push({ v: 'f', file: `audio/p/${it.id}.mp3`, text: it.en }));
const INTERVIEW_QS = [
  ['iv-1', "Kia ora, thanks for coming in! Could you tell me a bit about your background and experience?"],
  ['iv-2', "In your last role, what were your main responsibilities?"],
  ['iv-3', "Can you give me a good example of a problem you sorted out at work?"],
  ['iv-4', "How would your teammates describe working with you?"],
  ['iv-5', "If you're successful, when would you be available to start?"],
  ['iv-6', "Great, thanks. Do you have any questions for us about the role?"]
];
INTERVIEW_QS.forEach(([id, text]) => jobs.push({ v: 'm', file: `audio/p/${id}.mp3`, text }));

const saveMan = () => {
  const tmp = MAN + '.tmp', json = JSON.stringify(man, null, 1);
  for (let a = 0; a < 5; a++) {
    try { fs.writeFileSync(tmp, json); fs.renameSync(tmp, MAN); return; }
    catch { try { fs.writeFileSync(MAN, json); return; } catch { } }
  }
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
// الملفات المولّدة بأداة أخرى (gemini / qwen) لا يُكتب فوقها
const todo = jobs.filter(j => !(/^(gemini|qwen)/.test(man[j.file]) && fs.existsSync(path.join(root, j.file)))).filter(j => man[j.file] !== j.text || !fs.existsSync(path.join(root, j.file)));
console.log(`${jobs.length} ملف، المطلوب توليده: ${todo.length}`);
let fail = 0;
for (const [n, j] of todo.entries()) {           // واحد واحد مع مهلة: الخدمة ترفض الطلبات المتلاحقة (429)
  const out = path.join(root, j.file), tmp = out + '.tmp'; let ok = false;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (fs.existsSync(out) && fs.statSync(out).size > 1000 && !man[j.file]) {
    man[j.file] = j.text;
    if (n % 25 === 24) { saveMan(); console.log(`${n + 1}/${todo.length}`); }
    continue;
  }
  for (let a = 0; a < 7 && !ok; a++) {
    await sleep(1200 + a * 8000);
    try {
      await new EdgeTTS({ voice: VOICES[j.v], lang: 'en-NZ', outputFormat: 'audio-24khz-96kbitrate-mono-mp3', timeout: 20000 }).ttsPromise(j.text, tmp);
      ok = fs.statSync(tmp).size > 1000;
    } catch { }
  }
  if (ok) { fs.renameSync(tmp, out); man[j.file] = j.text; if (n % 10 === 9 || n === todo.length - 1) saveMan(); }
  else { fail++; console.error('FAILED', j.file, j.text); }
  if (n % 25 === 24) console.log(`${n + 1}/${todo.length}`);
}
saveMan();
console.log(`done, failed ${fail}`);
process.exit(fail ? 1 : 0);
