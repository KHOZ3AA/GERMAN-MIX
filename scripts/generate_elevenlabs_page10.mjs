import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'src', 'data', 'bookData.json');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');

const MODEL_ID = 'eleven_v3';

// Contextual emotional cues for ElevenLabs v3 based on book section & linguistic register
function buildExpressiveText(phrase, sectionNum) {
  const de = phrase.de;
  if (sectionNum === '04') {
    // Surprise when running into someone
    return `[surprised, delighted] ${de}`;
  }
  if (sectionNum === '03') {
    // Long time no see
    return `[warmly, curious] ${de}`;
  }
  if (sectionNum === '02') {
    // Time-of-day greetings
    return `[cheerfully] ${de}`;
  }
  if (phrase.tag === 'رسمي') {
    return `[politely, warmly] ${de}`;
  }
  return `[friendly, casually] ${de}`;
}

async function synthesizeOne(apiKey, voiceId, text, outPath) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      language_code: 'de',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.78,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err.slice(0, 220)}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function resolveWorkingVoice(apiKey, candidates) {
  for (const c of candidates) {
    try {
      const tmp = path.join(AUDIO_DIR, '_probe.mp3');
      await synthesizeOne(apiKey, c.id, '[friendly] Hallo!', tmp);
      fs.rmSync(tmp, { force: true });
      console.log(`Selected voice: ${c.label} (${c.id})`);
      return c;
    } catch (e) {
      console.log(`Voice ${c.label} unavailable (${e.message.slice(0, 80)}), trying next...`);
    }
  }
  throw new Error('No working ElevenLabs voice found');
}

async function main() {
  const apiKey = (process.env.ELEVENLABS_API_KEY || '').trim();
  if (!apiKey) {
    console.error('Missing ELEVENLABS_API_KEY');
    process.exit(1);
  }

  const maleVoice = await resolveWorkingVoice(apiKey, [
    { id: 'aTTiK3YzK3dXETpuDE2h', label: 'Ben (Native German Male)' },
    { id: 'bIHbv24MWmeRgasZH58o', label: 'Will (Conversational Male)' },
    { id: 'cjVigY5qzO86Huf0OWal', label: 'Eric (Smooth Male)' },
  ]);

  const femaleVoice = await resolveWorkingVoice(apiKey, [
    { id: 'v3V1d2rk6528UrLKRuy8', label: 'Susi (Native German Female)' },
    { id: 'cgSgspJ2msm6clMCkdW9', label: 'Jessica (Warm Female)' },
    { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Sarah (Natural Female)' },
  ]);

  const bookData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const page10 = bookData.pages.find((p) => p.page === 10);

  let okCount = 0;
  for (const sec of page10.sections) {
    for (const ph of sec.phrases) {
      const expressive = buildExpressiveText(ph, sec.number);
      for (const [vkey, v] of [
        ['el_male', maleVoice],
        ['el_female', femaleVoice],
      ]) {
        const out = path.join(AUDIO_DIR, vkey, `${ph.id}.mp3`);
        if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
          okCount++;
          continue;
        }
        try {
          const bytes = await synthesizeOne(apiKey, v.id, expressive, out);
          okCount++;
          console.log(`OK [${vkey}] ${ph.id} (${bytes}B) -> ${expressive}`);
        } catch (e) {
          console.error(`FAIL [${vkey}] ${ph.id}: ${e.message}`);
        }
      }
    }
  }

  console.log(`Done! ${okCount} ElevenLabs v3 expressive German audio files ready for Page 10.`);
}

main();
