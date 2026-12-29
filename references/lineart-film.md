# Line-art film with Shadhin (default look for films)

`examples/shadhin-film.js` is a finished 15 s Bangla film: five shots, village river world in three moods (`day red eve`), boat, kash flowers, wind, raised fist, title. Copy it as `film.js` and change the shots.

```bash
mkdir film && cd film && npm init -y && npm i @napi-rs/canvas
pip install --break-system-packages coqui-tts torch torchcodec soundfile scipy     # native Bangla voice, sound
export SKILL=/path/to/this/skill
cp $SKILL/examples/shadhin-film.js film.js
python3 $SKILL/scripts/voice.py script.json      # Bangla text gives a Bangla voice
cp $SKILL/examples/shadhin-score.py score_film.py && python3 score_film.py    # mix.wav: music, effects and voice, already balanced
ANIME_SCALE=1 node film.js still 1,5,8           # look first
node film.js render film.mp4                     # 1920x1080
python3 $SKILL/scripts/assemble.py project.json  # subtitles only: "size":[1920,1080], lines use "audio":"v0.wav", output sub.mp4
ffmpeg -i sub.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k film-final.mp4
```

## Posing him: `draw({...})` from `engine/shadhin.js`
`hair` 0 side-swept (final), 1 long, 2 fade, 3 curly; `t` film time; `wind` 0-2; `eye` 0-1; `talk` 0-1; `brow` 0 calm to 1.3 fierce; `tilt` radians; `look` -3 to 3; `fist` 0-1 raises the fist; `glow` 0-1 lights the tiger marks. Head to sole is 1700 units with x centred on 0: scale .35 shows the whole body in 720 px, 1.1 waist up, 1.8 close-up. Lips: `A.talk(T,V[i])`; blinking: `A.blink(T)`.

Another pose or character: redraw the body with `lineart-design.md`, keep the same head, and move cloth and hair with `A.setDeform((x,y)=>[x,y])`. For more people, phone calls, side views and grabbing hands use `engine/cast.js` (see `reel.md`). There is no walk or run yet; use cuts, camera moves, wind and hands instead, and say so if asked for running.

## Bangla voice
- Default `bn_male`, also `bn_female`: native Bangladeshi speakers, Apache 2.0. Needs `pip install --break-system-packages coqui-tts torch torchcodec` and a 900 MB first download. Every line differs a little by `"take"`; make 3-4 and keep the cleanest.
- Only if that cannot be installed: `hm_omega` or `hf_alpha` (Kokoro). They have an audible Hindi accent, which people dislike. Never make a man's voice by pitching a woman's down.
- Leave 0.2-0.5 s of quiet before and after a line, but no gap over a second unless the picture earns it. Fit the cuts to the voice, not the voice to the cuts.
- Subtitle keeps the right spelling; `say` may be spelled by ear (শাধীন). If a word comes out wrong with the Kokoro voices, give the sounds: `"ipa":"kˈeu dʒˈodi ˈeɾ kʰˈoti kˈoɾte ˈaʃe,"`. ক্ষ is kʰ at the start of a word, য is dʒ, স and শ are ʃ.
- Speed .9-1.0, short sentences, a comma where a person would breathe.
- The person's own phone recording is still better: `"audio":"line1.m4a"`.

## Sound
- Use `scripts/score.py`, not `music.py`, whenever GitHub can be reached: it plays real instrument recordings. `music.py` is only the fallback, because its synthesised sound is harsh.
- Write the score to the cuts. Bangla feel: `shakuhachi` as a bamboo flute, `sitar`, `acoustic_guitar_nylon` as a plucked lute, `string_ensemble_1`, `taiko_drum` as a dhol. Threat: low strings and few slow drum hits. Action: cello and contrabass pulse with drums.
- Few effects, quiet: soft wind, one distant thunder, one whoosh per big move. No constant noise, no loud booms under speech.
- `mix` prints how far the voice is above the rest. Keep every line above 10 dB. You cannot hear it: say so and ask the person to listen.
