# Sharp neon poster style

For full-body or ordinary character design use `lineart-design.md` instead.

The look: a serious three-quarter portrait on black, hard two-tone shadow, large black masses, ink lines that end in points, hair built from many thin locks, and a few neon colours along the edges.

## Quick use
```bash
npm i @napi-rs/canvas      # once, in the project folder
cat > hero.js <<'JS'
const S=require('SKILL/engine/sharp.js');
S.poster('shadhin','shadhin.png');            // cast: shadhin, ariyan, rudro
JS
node hero.js
```
Default size 1440x1800; set `ANIME_SIZE=1080x1920` for a phone wallpaper or story. Files are PNG.

A new character: `S.poster([{seed:12,colors:[[r,g,b],...4]},{...options}],'name.png','বাংলা নাম')`.

## Options for `portrait`
| Option | Meaning |
|---|---|
| `skin shade deep light` | Skin, hard shadow, deepest shadow, lit edge. Make `shade` a colour, not grey: crimson, blue or violet |
| `eye` | Three colours, top to bottom |
| `hair`, `neon`, `shine` | Hair mass, edge colours from front to back, highlight |
| `seed` | Changes the hair shape. Try 4-6 and pick the best |
| `length wild sweep spike` | Hair length 0.7-1.4, curl 0-1.3, swept back 0-1, `spike:1` for straight spikes |
| `fringe` | Moves the fringe down (+) or up (-) |
| `brow` | 1 stern, 1.6 fierce |
| `scar pendant check stripes` | `true` or `false`. `check` is the gamcha pattern, `stripes` the tiger vest |
| `scarf` `vest` `splash` | Three scarf colours, three vest colours, accent strokes |
| `scale x y` | Framing |

## Rules that keep it sharp
- Black is the biggest shape. With black hair the nebula behind the head must be bright, or the outline disappears.
- One skin tone, one shadow, one light. No soft shading on the character; softness belongs only to the background.
- Every stroke ends in a point: use `S.lock(cubicPoints,width,colour,{rim,both})` and `S.ink(from,control,to,width)`. No round caps, no even-width outlines, no straight-cut ends.
- Four or five accent colours at most. Neon goes on the light side of hair and shoulders, not everywhere.
- Mouth closed and small, eyes narrow under a thick upper lid, brows angled down to the nose.
- Hair in uneven clumps of different width. If it looks like a comb, change the seed or the fringe points.

## Different faces
The engine draws one young male face, turned right. Colours, hair, brows and clothes change it, but two characters side by side will look related. For a woman, an older man, a child or another angle, copy `portrait` into the project file and redraw the `face`, eye, nose and mouth points; keep `lock`, `ink`, `nebula` and the shadow method. Check the new face large before adding detail. Mirror with `S.g.translate(S.W,0); S.g.scale(-1,1)` for a left-facing portrait.

## When the person sends a reference picture
Take the way it is made: light, line, contrast, palette, mood. Do not rebuild that picture: change the pose or direction, the clothes and the background, and keep the person's own character. Do not draw a known character.

Say plainly that this is code-drawn. For fully painted detail, also give an image-model prompt with the same colours and features, starting `sharp anime character portrait, three-quarter view, hard-edged cel shading, heavy black shadows, neon rim light, crisp tapered ink lines, black cosmic background`.
