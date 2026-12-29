---
name: anime-video-maker
description: Make anime-style videos and characters for free, with no GPU. Draws, voices, scores and subtitles a finished MP4 in code, or writes Wan and AniSora prompts and joins the clips. Use for any anime video, character or scene request.
---

# Anime Video Maker

Turn an idea into an anime video using only free tools. Reply in the person's language and script (Banglish in, Banglish out). Write AI prompts in English.

## Two ways to make it
| | A. Drawn in code (default) | B. AI clips |
|---|---|---|
| Look | Clean, flat 2D anime | Detailed, close to Kling |
| Needs | Nothing; all of it runs here | The person's GPU or a cloud notebook |
| Steps | 1, 2, then `references/lineart-film.md` | 1 to 7 below |

Use A unless the person has clips, has a GPU, or asks for AI-model quality. State plainly which one was used: never call a code-drawn film AI-generated, and never claim to have run Wan, AniSora or Kling here. When asked for a quick demo, choose the story yourself and go straight to the film.

**For any character design, choose the style first:**
- **Clean line art (default):** full body, ink outlines, flat colour, white page. Read `references/lineart-design.md`; engine `engine/lineart.js`, example `examples/lineart-hero.js`.
- **Sharp neon poster:** only when asked for dark, neon or poster style. Read `references/sharp-design.md`; engine `engine/sharp.js`.
- **Cinematic anime key visual (code):** when asked for a "real anime" look, lofi, sunset or moon scenes, glow, or sends reference art like that. Big gradient sky, sun or moon, cel clouds, rim light, bloom, big anime eyes. Read `references/poster-design.md`; engine `engine/poster.js`, demo `examples/poster-demo.js` (15 s, three shots) with music `examples/poster-score.py`.
- **Fully painted AI illustration:** when the person wants painted hair, water or fire effects, or quality code cannot reach. Read `references/ai-illustration.md`: a free model on their own computer, even with no GPU (`scripts/local_image.py`, Counterfeit-V2.5 + LCM, ask before the 5 GB download), a free web API (`scripts/free_image.py`), a Colab notebook (`notebooks/anime_sdxl_colab.ipynb`) or their GPU. Animate the pictures with `examples/ai-demo.js`. For **real motion** (fights, running, hair and cloth moving) on the person's own low-VRAM NVIDIA GPU (4-8 GB is enough, no account, no quota), read `references/low-vram-video.md`: `scripts/lowvram_setup.py` once, then `scripts/comfy_video.py` per clip. Only with no usable GPU (fights, running, hair and cloth moving), use free Hugging Face Spaces: `scripts/free_image.py`, `scripts/free_video.py`, `scripts/free_film.py`; no account needed: free_film.py waits for the free quota to refill and goes on by itself (a free HF_TOKEN only makes it faster). Say that these pictures are AI-generated.

**For a film,** the default is the line-art look: read `references/lineart-film.md`. For a vertical reel, a story with everyday people, or a film made to a recorded voice (ElevenLabs or a phone), read `references/reel.md`. Use `references/engine.md` for the flat neon look with Nila and Ariyan.

What is in the folder: `engine/lineart.js` and `engine/shadhin.js` (line-art films), `engine/cast.js` (12 posable people, phone and side poses), `engine/scenes.js` (vertical sets and effects), `scripts/lips.py` (lips and timing from a recording), `examples/reel-demo.js` (9:16 demo), `engine/sharp.js` (sharp neon character portraits), `engine/anime.js` (characters, backgrounds, effects, film runner), `scripts/voice.py` (free voice), `scripts/score.py` (music with real instrument samples, effects, final mix), `scripts/music.py` (synthesised fallback), `scripts/assemble.py` (subtitles, mix, final MP4), `examples/duo.js` (a full short film), `fonts/` (Bangla).

## Step 1: Ask once, only what is missing
Story idea, length (default 30 s), shape (16:9 or 9:16), voice language. For way B, also GPU and VRAM. If they say "you decide", use the defaults and go on.

## Step 2: Plan
For films over 30 s, stop for approval after the plan. For shorter ones, go on.
1. **Story:** hook in the first 3 seconds, conflict, turn, ending. Use original characters, not ones from existing anime.
2. **Character sheet:** per character, one fixed English description of 25-40 words: age, hair, eyes, outfit, one unique mark. Paste it word for word into every prompt with that character. This keeps the face consistent.
3. **Shot table:** number, seconds (3-5 each), what happens, camera, dialogue, sound. One action per shot. A 30 s film is about 7-9 shots.

For way A, now read `references/lineart-film.md` and follow it. Steps 3 and 4 are for way B only.

## Step 3: Prompts for each shot
Give two copy-ready prompts per shot.

**Image prompt (first frame):**
`anime key visual, [character sheet text], [pose and expression], [place], [time and light], [shot size and angle], clean line art, cel shading, detailed painted background`

**Video prompt (image to video):**
`[one main movement], [small secondary movement: hair, cloth, dust], [one camera move], [mood], anime style, cel shading, consistent character`

Negative prompt, where the tool has one: `blurry, extra fingers, deformed hands, distorted face, flicker, text, watermark, 3d render, photorealistic`

Tips to pass on: make the image first, then animate it. Reuse the best character image as the reference. Avoid fast hand detail and long talking close-ups; cut to a reaction, a back view or a wide shot during dialogue. Generate 2-3 versions and keep the best.

## Step 4: Which free model
| VRAM | Use |
|---|---|
| 4-8 GB | Wan 2.2 5B GGUF in ComfyUI, set up and run by `scripts/lowvram_setup.py` and `scripts/comfy_video.py` (`references/low-vram-video.md`) |
| 6 GB | FramePack: github.com/lllyasviel/FramePack |
| 8 GB | Wan 2.2 5B, GGUF version, in ComfyUI: github.com/Wan-Video/Wan2.2 |
| 12 GB or more | AniSora, made for anime: github.com/bilibili/Index-anisora |
| No GPU | A free cloud GPU notebook; limits change, so check them first |

ComfyUI: github.com/Comfy-Org/ComfyUI. Check the current README before giving install steps, because these change often.

Free audio on their own GPU: music with github.com/ace-step/ACE-Step-1.5, sound effects from video with github.com/hkchengrex/MMAudio. Check the model weights' licence before monetised use.

## Step 5: Voice
- **English or Hindi:** the script speaks it with Kokoro, free, no key. Voices: `am_michael` hero, `am_onyx` villain, `am_puck` comic, `bm_george` narrator, `af_heart` heroine, `bf_emma` calm woman, `hm_omega` and `hf_alpha` Hindi (write Hindi in Devanagari).
- **Bangla:** `scripts/voice.py` speaks Bangla text for free (`bn_male`, `bn_female`, native speakers); see `references/lineart-film.md`. Offer the person's own phone recording as the better choice. Clone only a voice whose owner agreed.

## Step 6: Join everything
Work on copies in a new folder. Install once: `pip install --break-system-packages kokoro-onnx soundfile` (needed only for the built-in voice; the first run downloads about 350 MB from GitHub). Write `project.json` in that folder:

```json
{
  "size": [1280, 720], "fps": 24, "output": "anime.mp4",
  "music": "music.mp3", "music_gain": 0.35,
  "scenes": [
    {"file": "shot1.mp4", "start": 0, "duration": 4, "fade_in": 0.5, "keep_audio": false,
     "lines": [{"text": "আমি হাল ছাড়বো না!", "say": "I will never give up!", "voice": "am_michael", "at": 0.5}],
     "sfx": [{"file": "wind.mp3", "at": 0, "gain": 0.5}]},
    {"file": "shot2.png", "duration": 3, "fade_out": 0.5,
     "lines": [{"text": "শেষ দৃশ্য", "audio": "my_voice.mp3"}]}
  ]
}
```

- `text` is the subtitle. `say` is what the voice speaks, if different. Use `audio` for a recorded file or `voice` for the built-in one; with neither, the line is subtitle only.
- Use `[720, 1280]` for 9:16. Set `"subtitles": false` to turn subtitles off.
- `keep_audio: true` keeps the clip's own sound.

Run `python3 SKILL/scripts/assemble.py project.json`, where SKILL is this skill's folder. It fits every clip to one size, ducks the music under speech, sets loudness to about -16 LUFS and burns in subtitles with the bundled Bangla font.

If it prints that a frame is held, the clip is shorter than its dialogue: shorten the line, or ask for a longer clip.

## Step 7: Check and deliver
Look at one still per scene: cropping, subtitle reading, character match. You cannot hear the audio, so say so and ask the person to listen. Send the MP4. Offer a title and thumbnail prompt.

If the voice download is blocked, say so and use recorded audio or subtitles only.
