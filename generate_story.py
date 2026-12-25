import asyncio
import json
import os
import re
import sys
from pathlib import Path

import edge_tts
from faster_whisper import WhisperModel
from google import genai

OUTPUT_DIR = Path("output")
OUTPUT_DIR.mkdir(exist_ok=True)

# Voz rápida y enérgica estilo TikTok/Shorts en inglés
VOICE = os.getenv("TTS_VOICE", "en-US-GuyNeural")
LANGUAGE = "en"

SYSTEM_PROMPT = """
You are a viral short-form storytelling writer creating "In this town..." style 3D blocky (Roblox-inspired) stories heavily inspired by famous anime tropes (secret powers, academies, tournaments, curses, shinobi clans, hunters, portals, awakenings). Do NOT use copyrighted character names directly; create original characters with unmistakable anime energy.

Create a gripping 3-PART story arc based on the user's premise (or invent an addictive anime-inspired premise if none is provided).
Rules:
- Each part should be 35-45 seconds when read fast (~90-115 words per part).
- Part 1 MUST end with a tense cliffhanger giving the viewer a choice: Option A or Option B ("What would you do? Comment A to ... or B to ... Part 2 drops next.").
- Part 2 MUST continue naturally from the most dramatic choice, escalate the conflict, and end with another A or B cliffhanger.
- Part 3 MUST deliver a shocking anime-style plot twist/awakening and a quick call to follow for the next story.
- Choose a unique outfit/hair color palette for the main character in this story (matching the anime vibe).
- Break each part into 5 to 7 short visual scenes. For each scene, specify:
  - "scene": one of ["rooftop", "alley", "dojo", "classroom", "portal_shrine", "forest"]
  - "pose": one of ["idle", "talk", "point", "walk", "power_up", "scared"]
  - "camera": one of ["wide", "closeup", "pan_left", "pan_right", "zoom_in"]
  - "mood": one of ["sunset", "night", "danger", "calm"]
  - "text": exact narration sentence(s) for that scene.

Return ONLY valid JSON (no markdown fences, no extra text):
{
  "title_base": "Short catchy anime-style title",
  "character": {
    "shirt_color": "#e63946",
    "pants_color": "#1d3557",
    "hair_color": "#2b1d14",
    "headband_color": "#f4a261"
  },
  "parts": [
    {
      "part": 1,
      "title": "Part 1 title #Shorts #Anime #Roblox",
      "caption": "Short engaging caption with hashtags",
      "choice_a": "Max 4 words for A",
      "choice_b": "Max 4 words for B",
      "scenes": [
        {
          "scene": "rooftop",
          "pose": "power_up",
          "camera": "wide",
          "mood": "sunset",
          "text": "In this town, everyone awakens a cursed power at sixteen..."
        }
      ]
    },
    {
      "part": 2,
      "title": "Part 2 title #Shorts #Anime #Roblox",
      "caption": "...",
      "choice_a": "...",
      "choice_b": "...",
      "scenes": [...]
    },
    {
      "part": 3,
      "title": "Part 3 title #Shorts #Anime #Roblox",
      "caption": "...",
      "choice_a": "",
      "choice_b": "",
      "scenes": [...]
    }
  ]
}
"""


def generate_script(premise: str) -> dict:
    api_key = os.environ["GEMINI_API_KEY"]
    client = genai.Client(api_key=api_key)

    user_prompt = (
        f"Premise: {premise}"
        if premise.strip()
        else "Invent a brand-new, super addictive anime-inspired 'In this town...' premise."
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=f"{SYSTEM_PROMPT}\n\n{user_prompt}",
    )

    raw = response.text.strip()
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)
    return json.loads(raw)


async def generate_tts(text: str, out_path: Path):
    communicate = edge_tts.Communicate(text, VOICE, rate="+12%")
    await communicate.save(str(out_path))


def extract_word_timestamps(audio_path: Path, model: WhisperModel) -> list:
    segments, _ = model.transcribe(str(audio_path), word_timestamps=True, language=LANGUAGE)
    words = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            words.append({
                "word": w.word.strip(),
                "start": round(w.start, 3),
                "end": round(w.end, 3),
            })
    return words


def main():
    premise = sys.argv[1] if len(sys.argv) > 1 else ""
    print(f"Generando historia anime de 3 partes. Premisa: {premise or '(automática)'}")

    story = generate_script(premise)
    story_path = OUTPUT_DIR / "story.json"
    story_path.write_text(json.dumps(story, indent=2, ensure_ascii=False), encoding="utf-8")

    whisper_model = WhisperModel("small", device="cpu", compute_type="int8")

    for part_data in story["parts"]:
        part_num = part_data["part"]
        full_text = " ".join(s["text"].strip() for s in part_data["scenes"])
        audio_path = OUTPUT_DIR / f"voice_part{part_num}.mp3"
        words_path = OUTPUT_DIR / f"words_part{part_num}.json"

        print(f"Generando voz rápida Parte {part_num}...")
        asyncio.run(generate_tts(full_text, audio_path))

        print(f"Extrayendo timestamps Parte {part_num}...")
        words = extract_word_timestamps(audio_path, whisper_model)
        words_path.write_text(json.dumps(words, indent=2, ensure_ascii=False), encoding="utf-8")

        duration = words[-1]["end"] + 2.0 if words else 38.0
        part_data["duration"] = round(duration, 2)
        part_data["audio_file"] = f"voice_part{part_num}.mp3"
        part_data["words_file"] = f"words_part{part_num}.json"

    story_path.write_text(json.dumps(story, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Listo: story.json, audios y palabras generados correctamente.")


if __name__ == "__main__":
    main()
