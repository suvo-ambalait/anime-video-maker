# Fully painted anime illustrations with free AI models

Use this when the person wants the look of a finished anime key visual: painted hair, glowing water or fire, soft light on the skin. Code cannot draw that; an image model can. Say plainly that these pictures are AI-generated, and which model and service made them. Never claim that Claude drew them.

## Three free routes
| Route | Needs | Quality | Notes |
|---|---|---|---|
| 1. Free web API: `scripts/free_image.py` | Internet only | Good | Fastest to try. A third-party service: limits, models and terms change, and the prompt is sent to their server. Tell the person before the first call |
| 2. Google Colab notebook: `notebooks/anime_sdxl_colab.ipynb` | A Google account | Best | Free GPU time is limited and changes; check it first. Runs anime SDXL models |
| 3. Own computer | NVIDIA GPU, 8 GB+ VRAM | Best | ComfyUI (github.com/Comfy-Org/ComfyUI) with the same models |

Models for anime (check each model card for the current version and licence before commercial use):
- Animagine XL 4.0: `cagliostrolab/animagine-xl-4.0` on Hugging Face
- Illustrious XL and NoobAI-XL: anime SDXL models with their own licences

## Route 1: free API
```bash
python3 SKILL/scripts/free_image.py "PROMPT" out.png --size 832x1216 --seed 42
```
If it fails or returns an error page, say so and offer route 2. Do not retry more than twice.

## Prompt formula (English)
`[style tags], [character sheet text], [pose and expression], [place], [light], [colours], [shot and angle], [quality tags]`

Quality tags for SDXL anime models: `masterpiece, best quality, very aesthetic, absurdres`
Negative prompt: `lowres, bad anatomy, bad hands, extra fingers, missing fingers, deformed face, blurry, jpeg artifacts, text, watermark, signature, 3d, photorealistic`

Four looks that match common requests:
- **Flat poster cel:** `anime poster illustration, flat cel shading, bold shapes, limited palette, thick clean outlines, huge setting sun behind the character, purple and blue sky, cream clouds, rocks in the foreground, full body, low angle`
- **Lofi night:** `lofi anime illustration, back view, hoodie and headphones, standing on a rooftop, huge glowing full moon, constellation lines in a starry sky, power lines, blue palette, calm mood`
- **Elemental glow:** `dramatic anime key visual, close-up profile, swirling water splashing around the body, glowing blue light, droplets, dark background, rim light, high contrast, dynamic`
- **Soft autumn portrait:** `anime portrait, soft shading, girl resting her cheek on her hand by a window, autumn trees outside, warm golden backlight, glowing eyes with highlights, blush, knit sweater and scarf, bokeh`

## Keep the same character in every picture
1. Write a character sheet of 25-40 words (SKILL.md step 2) and paste it word for word into every prompt.
2. Keep the model, size, sampler and steps the same. Change the seed only to try variants; write down the best seed.
3. Make a turnaround first: `character sheet, front view, side view, back view, same character, white background`. Reuse the best face as the reference image in tools that take one (IP-Adapter in ComfyUI).

## Rules
- No known characters, no named artists' styles, no copying a person's photo. Take a reference's mood, light and colours; change face, hair, outfit and pose.
- Remove nothing that marks a picture as AI-made when the person will publish it.
- To animate a picture, use way B in SKILL.md (Wan or AniSora, image to video).
