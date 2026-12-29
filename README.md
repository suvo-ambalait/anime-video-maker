# Anime Video Maker

Make 2D anime-style videos in code: characters, scenes, lip movement, music and Bangla subtitles, out to a finished MP4. No GPU and no paid service needed.

বাংলায়: কোড দিয়ে ফ্রিতে 2D anime ভিডিও বানানোর টুল। চরিত্র, দৃশ্য, মুখ মেলানো, মিউজিক আর বাংলা সাবটাইটেল, সব এক জায়গায়। GPU লাগে না।

![Demo](docs/demo.jpg)

## What it does
- 12 ready characters and sets: street, bedroom, kitchen, phone call, group chat
- Lips that follow the loudness of any voice recording
- Music from real instrument samples, mixed under the voice
- 16:9 and 9:16, 1080p
- Works as a Claude skill, or by hand from the command line

## Use it as a Claude skill
Zip this folder (with `SKILL.md` inside) and upload it as a skill in Claude, if your plan or organisation allows custom skills. Then ask: "Make a 30 second anime video about ...".

## Use it by hand
You need Node 18+, Python 3.10+ and ffmpeg.

```bash
git clone <this repo> && cd anime-video-maker
export SKILL=$PWD
mkdir -p ../film && cd ../film && npm init -y && npm i @napi-rs/canvas
cp $SKILL/examples/reel-demo.js film.js
node film.js still 1,4,7,10      # pictures to check
node film.js render film.mp4     # 1080x1920 video, no sound
```

Voice, lips, music and subtitles: see [`references/reel.md`](references/reel.md) and [`references/lineart-film.md`](references/lineart-film.md).

## Folders
| Folder | What is in it |
|---|---|
| `engine/` | Drawing engine, characters, sets |
| `scripts/` | Voice, lips, music, subtitles |
| `examples/` | Films to copy |
| `references/` | Guides |
| `fonts/` | Noto Sans Bengali |

## Licences
Code: MIT, see `LICENSE`. Font: SIL Open Font License, see `fonts/OFL.txt`. Voice models and instrument samples are downloaded when used and keep their own licences; check them before commercial use.
