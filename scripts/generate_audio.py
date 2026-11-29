import asyncio
import json
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "src" / "data" / "bookData.json"
AUDIO_DIR = ROOT / "public" / "audio"

VOICES = {
    "florian": "de-DE-FlorianMultilingualNeural",
    "seraphina": "de-DE-SeraphinaMultilingualNeural",
}

SEM = asyncio.Semaphore(10)


async def generate_one(text: str, voice_key: str, voice_name: str, out_path: Path):
    if out_path.exists() and out_path.stat().st_size > 500:
        return True
    out_path.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(3):
        try:
            async with SEM:
                communicate = edge_tts.Communicate(
                    text=text,
                    voice=voice_name,
                    rate="-2%",
                )
                await communicate.save(str(out_path))
            if out_path.exists() and out_path.stat().st_size > 200:
                return True
        except Exception as e:
            if attempt == 2:
                print(f"FAILED [{voice_key}] {out_path.name}: {e}")
                return False
            await asyncio.sleep(1.0 * (attempt + 1))
    return False


async def main():
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    tasks = []
    total_phrases = 0

    for page in data["pages"]:
        for section in page["sections"]:
            for phrase in section["phrases"]:
                total_phrases += 1
                pid = phrase["id"]
                text = phrase["de"]
                for vkey, vname in VOICES.items():
                    out_file = AUDIO_DIR / vkey / f"{pid}.mp3"
                    tasks.append(generate_one(text, vkey, vname, out_file))

    print(f"Generating {len(tasks)} HD realistic German audio files for {total_phrases} phrases...")
    results = await asyncio.gather(*tasks)
    ok = sum(1 for r in results if r)
    print(f"Done! {ok}/{len(tasks)} HD audio files ready.")


if __name__ == "__main__":
    asyncio.run(main())
