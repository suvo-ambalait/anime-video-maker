# Anime Video Maker

Make 2D anime-style videos in code: characters, scenes, lip movement, music and Bangla subtitles, out to a finished MP4. No GPU and no paid service needed.

বাংলায়: কোড দিয়ে ফ্রিতে 2D anime ভিডিও বানানোর টুল। চরিত্র, দৃশ্য, মুখ মেলানো, মিউজিক আর বাংলা সাবটাইটেল, সব এক জায়গায়। GPU লাগে না।

![Demo](docs/demo.jpg)

## What it does
- 12 ready characters and sets: street, bedroom, kitchen, phone call, group chat
- Cinematic anime key-visual look in code: glowing moon and sun, cel clouds, rim light, bloom, big anime eyes (`references/poster-design.md`)
- Fully painted anime pictures with free AI models, even on a laptop with no GPU (`scripts/local_image.py`), a free web API script and a Google Colab notebook (`references/ai-illustration.md`)
- Lips that follow the loudness of any voice recording
- Music from real instrument samples, mixed under the voice
- 16:9 and 9:16, 1080p
- Real-motion anime clips (fights, running, wind) with no GPU of your own, through free Hugging Face Spaces (Wan 2.2, LTX-Video, Animagine XL): `scripts/free_film.py`
- Works as a Claude skill, or by hand from the command line

## Install in Claude Code (plugin)
In Claude Code, run:

```
/plugin install anime-video-maker --marketplace suvo-ambalait/anime-video-maker
```

On older Claude Code versions, use two steps:

```
/plugin marketplace add suvo-ambalait/anime-video-maker
/plugin install anime-video-maker@anime-video-maker
```

Then ask: "Make a 30 second anime video about ...".

## Use it as a Claude skill (claude.ai)
Zip the `skills/anime-video-maker` folder (with `SKILL.md` inside) and upload it as a skill in Claude, if your plan or organisation allows custom skills.

## Use it by hand
You need Node 18+, Python 3.10+ and ffmpeg.

```bash
git clone <this repo> && cd anime-video-maker
export SKILL=$PWD/skills/anime-video-maker
mkdir -p ../film && cd ../film && npm init -y && npm i @napi-rs/canvas
cp $SKILL/examples/reel-demo.js film.js
node film.js still 1,4,7,10      # pictures to check
node film.js render film.mp4     # 1080x1920 video, no sound
```

Voice, lips, music and subtitles: see [`reel.md`](skills/anime-video-maker/references/reel.md) and [`lineart-film.md`](skills/anime-video-maker/references/lineart-film.md).

## Folders
| Folder | What is in it |
|---|---|
| `skills/anime-video-maker/engine/` | Drawing engine, characters, sets |
| `.../scripts/` | Voice, lips, music, subtitles |
| `.../examples/` | Films to copy |
| `.../references/` | Guides |
| `.../fonts/` | Noto Sans Bengali |

## Licences
Code: MIT, see `LICENSE`. Font: SIL Open Font License, see `skills/anime-video-maker/fonts/OFL.txt`. Voice models and instrument samples are downloaded when used and keep their own licences; check them before commercial use.
