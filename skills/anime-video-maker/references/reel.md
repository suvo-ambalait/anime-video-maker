# Vertical story film (9:16) to a recorded voice

The way to make a 1-3 minute comedy or story reel: one narrator, many short shots. Start from `examples/reel-demo.js`.

```bash
mkdir reel && cd reel && npm init -y && npm i @napi-rs/canvas && pip install --break-system-packages soundfile scipy
export SKILL=/path/to/this/skill
python3 $SKILL/scripts/lips.py voice.mp3        # vo.wav, env.json (lips), voice.json; prints every spoken piece with its time
cp $SKILL/examples/reel-demo.js film.js         # write the shots, then: ANIME_SCALE=.75 node film.js still 1,5,9
node film.js render film.mp4                    # 1080x1920; about 2 minutes per minute of film on 2 cores, so run it in the background
python3 $SKILL/scripts/assemble.py project.json # subtitles
ffmpeg -i sub.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart final.mp4
```

## Order of work
1. Transcribe or match the script to the pieces that `lips.py` prints, so each line has a start and end.
2. Put cuts in the silences, 2-5 s a shot. A new idea, place or speaker gets a new shot. A 2.5 minute reel needs about 35.
3. Move lips only for the person who speaks: `talk:mouth(T,start,end)`. While the narrator talks about someone, that mouth stays shut.
4. Look at a contact sheet of one still per shot before the full render. Check that big words, subtitles and faces do not overlap.

## People: `engine/cast.js`
`draw({who,...})`: `saju` (striped shirt), `raju` (blue check shirt), `ammu` (mother, green saree), `rony` (red shirt), `goon1-3`, and the school cast `shadhin nila ariyan tutul rudro`. Options as in `lineart-film.md`, plus `phone:1` (phone at the ear), `grit:1` (clenched teeth), `smile`, `smirk`, `eye` up to 1.25 (shock), `brow` -1.7 (crying) to 1.4 (furious).
`side({who,arm:[x,y],talk})`: side view with a gripping hand; place it with `prof(x,y,scale,left,rotation,o)`. `behind(...)`: seen from the back.
A new person is one entry in `CAST`: hair number 0-6, skin, shirt and trouser colours, extras (`glasses tache scar saree plain closed tie`). Everyday people look best with `closed:1,plain:1` and a `cloth()` check or stripe.
Nobody should stand in a row facing the camera in a fight: turn attackers with `prof`, let hands touch, put the victim in the middle.

## Sets and effects: `engine/scenes.js`
`street room kitchen counter bed ringing chat think`, and `cam tint vig rays speed shake flash dots big spiky tears sweat pop`. Night or fear is `tint('#5a5690',.6)`. Text: `big(words,x,y,size,pop(t,start))`, centre at y 880 or less; two or three words, on the punch line only.

## Subtitles
`project.json`: `"size":[1080,1920],"subtitle_scale":1.12,"subtitle_margin":220`, one scene with `film.mp4`; each line has `text`, `at` and a silent `audio` file as long as it should stay. The margin keeps clear of the buttons in reel apps.

## Music
Copy the idea of `examples/shadhin-score.py`, but end with `S.mix_voice('vo.wav')`. Comedy: `pizzicato_strings`, `marimba`, `bassoon`, `acoustic_bass`; a `taiko_drum` hit and low strings for the angry caller; guitar and `shakuhachi` when everything goes calm; `music_box` for a ringing phone.

## Script for ElevenLabs (Eleven v3 or v4)
- No speaker names in the text to paste. One voice for a narrated reel; otherwise one block per speaker.
- Short sentences. Tags in square brackets steer the voice: `[pause] [long pause] [whispers] [shouting] [tired]`. Older models may read them aloud. SSML breaks do not work in v3 and v4.
- Spell the way people talk. Avoid one-letter words and abbreviations.
- A story taken from someone else's video needs their permission and a credit.
