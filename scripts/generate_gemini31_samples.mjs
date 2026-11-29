import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'src', 'data', 'bookData.json');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');

const MODEL = 'gemini-3.1-flash-tts-preview';
const DELAY_MS = 21000; // Free tier ~3 RPM -> 1 request every 21s avoids 429

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pcmToWav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(24000, 24);
  h.writeUInt32LE(48000, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function genWithRetry(apiKey, vkey, vname, ph) {
  const out = path.join(AUDIO_DIR, vkey, `${ph.id}.wav`);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) {
    return 'skipped';
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Speak naturally like a real native German speaker from Germany in everyday conversation, with warm human tone and realistic intonation. Say only the German sentence:\n${ph.de}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: vname } },
          },
        },
      }),
    });

    if (r.status === 429) {
      const wait = 35000 * attempt;
      console.log(`RATE_LIMIT [${vkey}] ${ph.id}, waiting ${wait / 1000}s (attempt ${attempt})...`);
      await sleep(wait);
      continue;
    }

    if (!r.ok) {
      console.log(`FAIL [${vkey}] ${ph.id}: HTTP ${r.status} ${(await r.text()).slice(0, 140)}`);
      return 'failed';
    }

    const d = await r.json();
    const part = d?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!part?.data) {
      console.log(`NO_DATA [${vkey}] ${ph.id}`);
      return 'failed';
    }

    const raw = Buffer.from(part.data, 'base64');
    const wav = part.mimeType?.includes('wav') ? raw : pcmToWav(raw);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, wav);
    console.log(`OK [${vkey}] ${ph.id} (${wav.length}B)`);
    return 'generated';
  }

  console.log(`GAVE_UP [${vkey}] ${ph.id} after 429 retries`);
  return 'failed';
}

async function main() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY');
    process.exit(1);
  }

  const bookData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const page10 = bookData.pages.find((p) => p.page === 10);
  const phrases = page10.sections.flatMap((s) => s.phrases);

  const targets = [
    { key: 'g31_male', name: 'Charon' },
    { key: 'g31_female', name: 'Aoede' },
  ];

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const t of targets) {
    for (const ph of phrases) {
      const res = await genWithRetry(apiKey, t.key, t.name, ph);
      if (res === 'generated') {
        generated++;
        await sleep(DELAY_MS);
      } else if (res === 'skipped') {
        skipped++;
      } else {
        failed++;
      }
    }
  }

  console.log(`ALL DONE! generated=${generated}, skipped=${skipped}, failed=${failed}`);
}

main();
