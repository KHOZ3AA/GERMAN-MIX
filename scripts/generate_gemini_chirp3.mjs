import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');
const DATA_PATH = path.join(ROOT, 'src', 'data', 'bookData.json');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');

function loadEnvKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  if (!fs.existsSync(ENV_PATH)) return '';
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [k, ...rest] = trimmed.split('=');
    if (k.trim() === 'GEMINI_API_KEY') return rest.join('=').trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

function pcm16ToWav(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

async function synthesizeGeminiTts(text, voiceName, apiKey, outPath) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Speak the following German sentence naturally like a native German speaker from Germany, with realistic conversational intonation and clear pronunciation. Say only the German sentence:\n${text}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!part?.data) throw new Error('No audio returned');

  const raw = Buffer.from(part.data, 'base64');
  const wav = part.mimeType?.includes('wav') ? raw : pcm16ToWav(raw, 24000, 1, 16);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, wav);
}

async function main() {
  const apiKey = loadEnvKey();
  if (!apiKey) {
    console.error('ERROR: Put GEMINI_API_KEY=... inside d:\\GERMAN BOOK\\super-german-app\\.env first.');
    process.exit(1);
  }

  const pagesArg = (process.env.PAGES || '10').split(',').map((s) => Number(s.trim()));
  const limitArg = Number(process.env.LIMIT || '0');
  const bookData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

  const voices = [
    { key: 'chirp3_male', name: 'Charon' },
    { key: 'chirp3_female', name: 'Aoede' },
  ];

  let generated = 0;
  for (const page of bookData.pages) {
    if (!pagesArg.includes(page.page)) continue;
    for (const sec of page.sections) {
      for (const ph of sec.phrases) {
        if (limitArg > 0 && generated >= limitArg * voices.length) break;
        for (const v of voices) {
          const outFile = path.join(AUDIO_DIR, v.key, `${ph.id}.wav`);
          if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1000) continue;
          try {
            await synthesizeGeminiTts(ph.de, v.name, apiKey, outFile);
            generated++;
            console.log(`OK [${v.key}] ${ph.id}`);
          } catch (e) {
            console.error(`FAIL [${v.key}] ${ph.id}: ${e.message}`);
          }
        }
      }
    }
  }
  console.log(`Done! Generated ${generated} Chirp 3 HD audio files.`);
}

main();
