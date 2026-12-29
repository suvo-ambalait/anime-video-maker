# Cinematic poster look (code, free, no GPU)

The look: an anime key visual. A big gradient sky, a glowing sun or moon, cel clouds, stars, a figure with a bright rim of light from behind, soft bloom, a colour grade and a little film grain. It is close to lofi and poster anime art. It is drawn in code, so call it "drawn in code", never AI art.

Good for: back views and silhouettes against the sky, a quiet close-up of a face with big eyes, title cards, 5-15 s reels. Not reachable in code: painterly hair with hundreds of strands, water or fire made of thousands of drops, photoreal light. For those, use `references/ai-illustration.md`.

## Start
```bash
npm i @napi-rs/canvas
export SKILL=/path/to/this/skill
cp $SKILL/examples/poster-demo.js film.js
node film.js still 3,7.5,12          # one picture per shot: look at them
node film.js render film.mp4         # 1080x1920, 24 fps
cp $SKILL/examples/poster-score.py score_film.py && python3 score_film.py   # mix.wav
ffmpeg -i film.mp4 -i mix.wav -c:v copy -c:a aac -shortest final.mp4
```
Set `FFMPEG=/path/to/ffmpeg` if ffmpeg is not on the PATH. For 16:9 set `ANIME_SIZE=1280x720` and move things to fit.

## Engine: `engine/poster.js` (it includes everything in `lineart.js`)
| Call | Use |
|---|---|
| `sky(stops)` | Vertical gradient, `[[0,'#0b1a33'],[1,'#4f93bf']]` |
| `disc(x,y,r,{top,bottom,glow,glowSize,bands,bandColour,craters,shade})` | Sun (with `bands` stripes) or moon (with `craters`) |
| `stars(seed,n,t)`, `constellation(points,k)` | Twinkling stars; lines that draw in as k goes 0-1 |
| `cloud(x,y,size,{fill,shade,light,seed})` | Flat cel cloud with a lit top and shadow base |
| `birds`, `particles('leaf'/'petal'/'chip'/'ember')`, `bokeh` | Life in the frame |
| `wire(a,b,sag)` | Power lines |
| `paint(fn)` | Draw into a separate layer; returns it |
| `rim(layer,[[dx,dy],...],colour,{glow})` | Draws the layer with a light edge on the sides facing the light |
| `ribbon(at,width)` | Outline for a ponytail, scarf tail or cape; animate with `sway(t,u)` |
| `post({bloom,grade,vignette,grain},t)` | Finish the whole frame. Call it last |
| `title(text,x,y,{size,alpha})` | Bangla or English text |
| `film({cuts,scenes})` | `still` and `render`, with a short dip to black at each cut |

## Recipe for each shot
1. `sky`, then the sun or moon, stars, far clouds, mountains or city, the ground, all in one `paint` layer.
2. The figure in its own `paint` layer, then `rim` with offsets pointing toward the light. Backlit figure: two offsets, up-left and up-right.
3. Particles in front.
4. `post`: bloom .25-.4, one gradient grade in `soft-light` at .3, vignette .35-.5, grain .04-.06.
5. A slow camera push (`cam(k,.05)` in the demo) and wind on hair, scarf, sleeves and hem.

## Palettes that work
- Night: sky `#071224 → #2c6c9e`, moon `#f4fbff`, rim `#e6f6ff`, clouds `#6f9fc6 / #4e7ca6`.
- Sunset: sky `#2a1f5e → #d46e8a → #f8d08c`, sun `#ffe7a0 → #ff6a6e`, rim `#ffb98c`, ground `#1b1229`.
- Autumn: window `#fff0b8 → #e88a3e`, bokeh in yellows and oranges, rim `#fff0b4`, hair `#b4482a`.

## Faces (see `girl()` in the demo)
Big eyes: white almond, iris with a dark-top to bright-bottom gradient, dark pupil, a warm glow at the bottom of the iris, one big and one small white highlight that do not move with the blink, a heavy upper lash with a flick at the outer corner, a thin lower lash. Blush: soft pink oval plus three short slanted lines. Small nose tick, small mouth curve. Bangs with pointed tips between and over the eyes, a light band across the top of the hair, two strand lines.

## Check
Look at one still per shot at full size: face, hands, edges of the rim light, whether text can be read. Use original characters; take a reference's mood and colour, not its character.
