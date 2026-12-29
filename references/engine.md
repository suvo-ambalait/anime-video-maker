# Way A: draw the film in code

## Order of work
```bash
mkdir film && cd film && npm init -y && npm i @napi-rs/canvas
pip install --break-system-packages kokoro-onnx soundfile scipy
cp SKILL/engine/anime.js . && mkdir -p ../fonts && cp SKILL/fonts/*.ttf ../fonts/
cp SKILL/examples/duo.js film.js
python3 SKILL/scripts/voice.py script.json     # first: the voice sets the timing
python3 SKILL/scripts/music.py sound.json
node film.js still 1,4.5,8                     # look at these before rendering
node film.js render film.mp4
python3 SKILL/scripts/assemble.py project.json
```
Instead of copying the engine, set `ANIME_KIT=SKILL/engine/anime.js`. For 9:16 set `ANIME_SIZE=720x1280` on every `node` call and `"size": [720, 1280]` in `project.json`; place characters for that shape.

`script.json`: `[{"say":"I won't run!","voice":"af_heart","at":7.2,"speed":1.0}]`, or `"audio":"mine.mp3"` for a recording. It writes `v0.wav`... and `voice.json`. If a line runs past its shot, move the cuts.

`sound.json` format, moods and effects are listed at the top of `scripts/music.py`. A whoosh peaks at its `at` time. Put `impact` on the hit frame.

`project.json` for this route: one scene, `"file":"film.mp4"`, `"music":"music.wav"`, `"music_gain":0.5`, `"sfx":[{"file":"sfx.wav","at":0,"gain":0.6}]`, and `lines` with the subtitle `text`, `"audio":"v0.wav"` and the same `at`.

## Film file
`A.film({cuts:[0,3,6], scenes:[fn,fn]})`: `cuts` has one more entry than `scenes`. Each scene gets `{t,T,q,k,f}`: seconds in the shot, seconds in the film, film time in steps of 1/12 s, 0-1 progress, frame. Pass `q` to characters for the hand-drawn feel and `t` to backgrounds and cameras. Return `false` to skip the bloom, as for `impact`.

## Kit (canvas is 1280x720 by default, `A.g` is the 2D context)
| Call | Draws |
|---|---|
| `bg(name,t,zoom)` | `dusk dawn day night storm sakura`; moves in parallax. Custom: `bg(A.world('day',{land:'hills',seed:4}),t,z)` |
| `roof(c1,c2,rim)` | Rooftop with railing, feet line at y 626 |
| `girl.face(x,y,scale,tilt,q,eyes,mouth,glow,brow,rimColour)` | Portrait; eyes 0-1, brow 0 calm to 1.2 fierce. Scale 1.2 is a close-up, 2.7 eyes only |
| `girl.back(x,y,scale,q,rim)`, `boy.back(...)` | Full figure from behind, feet at x,y, 300 units tall |
| `girl.fly(x,y,scale,angle,q,sword)` | Flying with a sword; `sword` -1.5 to 0.5 is the swing |
| `boyAt(x,y,scale,tilt,{o,brow,m,talk,look,blush,t})` | Boy from the front, head at x,y. `m`: `smirk grin yell o`. Scale 1.1 is a portrait, 0.2 full body |
| `talk(T,V[i])`, `blink(t)` | Lip movement from `voice.json`; blinking |
| `sparks petals rain fallingLights` `(t,...)` | Weather and particles |
| `lightning(x0,y0,x1,y1,seed)`, `meteor(x,y,r,q)`, `glow(x,y,r,rgba)` | Change `seed` every 2 frames |
| `speed(x,y,t,colour,count,innerRadius,alpha)` | Speed lines |
| `impact(x,y,t)`, `burst(x,y,u)`, `flash(alpha)`, `shake(f,size,fn)` | Hit: about 4 impact frames, then the burst |
| `strip(open,fn)`, `split(leftFn,rightFn)` | Eye cut-in; two-character face-off |
| `title(text,x,y,size,alpha)` | Bangla or English title |

## New characters
Change colours before `film()`: `Object.assign(A.girl.pal,{hair:'#8c2f4a',hairD:'#5c1830',hairM:'#73233c',hairL:'#f08aa0',scarf:'#f2c14e'})`, or `A.boy.pal` (`hair hd hl st` hair, `e0 e1 e2` eyes, `jk jd jl or` jacket and trim, `plaster:0` removes the bandage). Read the palette objects in the engine for every key. The same objects colour all views, so a character stays consistent; two characters of the same kind need the palette swapped between their draw calls. For a new hairstyle, outfit or creature, write a new draw function in the film file with `A.rib` (flowing lock or cloth), `A.limb` and plain paths: flat colour, one shadow shape, one light shape, dark outline.

For a character image, draw to the canvas once and use `still`. Never redraw a character from an existing anime, and do not copy a real person.

## What makes it look like anime
- Cut every 1.5-4 s and vary wide, close, eyes, action, wide. No shot without movement in it.
- Build the hit: stillness, eye strip, speed lines, black and white impact, white flash, quiet wide shot.
- Close-ups carry dialogue; wide shots carry feeling. Hold the last shot at least 3 s with the title.
- Keep the bottom 100 px free for subtitles and titles away from heads.

## Check
Look at stills at the busiest moment of each shot, and one mid-line for the mouth. Fix before the full render.
