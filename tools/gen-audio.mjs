// يولّد ملفات الصوت النيوزيلندي (Microsoft Neural en-NZ) لكل كلمة وجملة.
// الاستخدام:  cd tools && npm i && node gen-audio.mjs        (يتخطى الملفات الموجودة)
//             node gen-audio.mjs --force                      (يعيد توليد الكل)
// يمكنك إضافة say / sayEx في data.js لتعديل ما يُنطق (إملاء صوتي بديل) دون تغيير النص الظاهر.
import { EdgeTTS } from 'node-edge-tts';
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + ';this.DATA=DATA', ctx);
const VOICES = { f: 'en-NZ-MollyNeural', m: 'en-NZ-MitchellNeural' };
const force = process.argv.includes('--force');
const jobs = [];
ctx.DATA.units.forEach((u, ui) => u.items.forEach((it, i) => {
  const id = `${ui + 1}-${i + 1}`;
  for (const v of Object.keys(VOICES)) {
    jobs.push({ v, file: `audio/${v}/${id}.w.mp3`, text: it.say || it.en });
    jobs.push({ v, file: `audio/${v}/${id}.s.mp3`, text: it.sayEx || it.ex });
  }
}));
let done = 0, fail = 0;
async function run(j) {
  const out = path.join(root, j.file);
  if (!force && fs.existsSync(out) && fs.statSync(out).size > 1000) { done++; return; }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  for (let a = 0; a < 4; a++) {
    try {
      const t = new EdgeTTS({ voice: VOICES[j.v], lang: 'en-NZ', outputFormat: 'audio-24khz-96kbitrate-mono-mp3', timeout: 20000 });
      await t.ttsPromise(j.text, out);
      if (fs.statSync(out).size > 1000) { done++; return; }
    } catch (e) { await new Promise(r => setTimeout(r, 800 * (a + 1))); }
  }
  fail++; console.error('FAILED', j.file, j.text);
}
const N = 4; let k = 0;
await Promise.all(Array.from({ length: N }, async () => { while (k < jobs.length) { await run(jobs[k++]); if (done % 40 === 0) console.log(done + '/' + jobs.length); } }));
console.log(`done ${done}/${jobs.length}, failed ${fail}`);
process.exit(fail ? 1 : 0);
