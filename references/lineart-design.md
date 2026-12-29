# Clean line-art character design (the default for characters)

The look: full body on a white page, ink outlines that swell and thin like a pen, flat colour with one shadow tone, real cloth folds, natural proportions, a pale blob behind and an oval shadow under the feet. No neon, no gradients on the figure.

## Start
```bash
npm i @napi-rs/canvas
cp SKILL/engine/lineart.js SKILL/examples/lineart-hero.js . && mkdir -p ../fonts && cp SKILL/fonts/*.ttf ../fonts/
node lineart-hero.js        # character.png, 2400x3000
```
Or leave the engine in place and set `LINEART_KIT=SKILL/engine/lineart.js`. The example is a finished man in an open shirt, T-shirt, jeans and sneakers. For a new character, copy it and redraw the parts that differ; do not only recolour it. Change at least the hair, clothes, face shape and pose.

## Engine
| Call | Use |
|---|---|
| `shape(points,fill,inside,lineWidth)` | One closed part. Points are joined by a smooth curve; `[x,y,1]` is a sharp corner. `inside` draws shadows clipped to the part, before the outline |
| `flat(points,colour)` | Shadow or light patch, no outline |
| `pen(points,width,colour,{a:1,b:1})` | Pen stroke with needle ends; `a` or `b` keeps that end thick |
| `folds([[width,p1,p2,p3],...])` | Many cloth creases at once |

## Proportions of the example (centre x = 0, head to sole 1700 units)
Head top 82, chin 369, shoulders y 446 at x ±170, belt 830, crotch 962, knees 1320, ankles 1650, soles 1795. That is about 7.5 heads for an adult. Teen: 7. Child: 5.5. For a woman: shoulders ±135, waist ±80, hips ±125, softer jaw, thinner neck, slightly larger eyes with heavier upper lashes, thinner brows.

## Order
Blob and floor shadow, shoes, trousers, belt, shirt, neck, a hand that goes into a pocket, jacket body, sleeves, cuffs, forearm and hand, scarf, ears, face, eyes, nose, mouth, hair.

## What makes it convincing
- Outlines 5-5.5, inner lines 3-4.5, small ticks 2.6. Never one even width.
- Folds start at a pull point: armpit, inner elbow, waist, crotch, back of the knee, ankle. Curve them round the limb, let them fade before the far side, and vary length and spacing.
- Give the outline of cloth small bumps where the folds meet it: knee, cuff, ankle.
- One shadow side for the whole figure (left here), plus shadow under chin, hair, sleeve and jacket edge.
- Draw four separate fingers and a thumb, slightly curled. A hand in a pocket, behind the back or holding something is easier and looks natural.
- Do not stand the figure like a mannequin: one hand busy, weight on one leg, a small tilt of head or shoulders.
- Face small and calm: narrow eyes, thick brows, short nose line, small mouth. Serious is the default.
- Hair is one black shape with sharp tips, a few loose strands and 6-8 light strokes in the direction of growth.

## Check
Look at the whole figure, then zoom to the face, both hands and the feet, and fix those before sending. If the person sent a reference, match its way of drawing, not its character: change the outfit, face, hair and pose. No known characters.
