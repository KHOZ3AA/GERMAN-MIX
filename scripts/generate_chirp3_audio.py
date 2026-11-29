import base64
import json
import os
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "src" / "data" / "bookData.json"
AUDIO_DIR = ROOT / "public" / "audio"

# Google Cloud Text-to-Speech Chirp 3 HD German voices
CHIRP3_VOICES = {
    "chirp3_male": "de-DE-Chirp3-HD-Charon",
    "chirp3_female": "de-DE-Chirp3-HD-Aoede",
}


def synthesize_chirp3_gcp(text: str, voice_name: str, api_key: str, out_path: Path):
    url = f"https://texttospeech.googleapis.com/v1/text:synthesize?key={api_key}"
    payload = {
        "input": {"text": text},
        "voice": {"languageCode": "de-DE", "name": voice_name},
        "audioConfig": {"audioEncoding": "MP3"},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        body = json.loads(resp.read().decode("utf-8"))
        audio_bytes = base64.b64decode(body["audioContent"])
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(audio_bytes)


def main():
    api_key = os.environ.get("GOOGLE_CLOUD_API_KEY")
    if not api_key:
        print("ERROR: Set GOOGLE_CLOUD_API_KEY environment variable first.")
        return

    pages_filter = os.environ.get("PAGES", "10")
    allowed_pages = {int(p.strip()) for p in pages_filter.split(",") if p.strip()}

    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    count = 0
    for page in data["pages"]:
        if page["page"] not in allowed_pages:
            continue
        for section in page["sections"]:
            for phrase in section["phrases"]:
                for vkey, vname in CHIRP3_VOICES.items():
                    out_file = AUDIO_DIR / vkey / f"{phrase['id']}.mp3"
                    if out_file.exists() and out_file.stat().st_size > 500:
                        continue
                    synthesize_chirp3_gcp(phrase["de"], vname, api_key, out_file)
                    count += 1
                    print(f"OK [{vkey}] {phrase['id']}: {phrase['de']}")

    print(f"Done! Generated {count} Google Chirp 3 HD German audio files.")


if __name__ == "__main__":
    main()
