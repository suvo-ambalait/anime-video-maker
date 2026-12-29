# Fully painted anime illustrations with free AI models

Use this when the person wants the look of a finished anime key visual: painted hair, glowing water or fire, soft light on the skin. Code cannot draw that; an image model can. Say plainly that these pictures are AI-generated, and which model and service made them. Never claim that Claude drew them.

## Free routes
| Route | Needs | Quality | Notes |
|---|---|---|---|
| 1. Free web API: `scripts/free_image.py` | Internet only | Good | Fastest to try. A third-party service: limits, models and terms change, and the prompt is sent to their server. Tell the person before the first call |
| 2. Google Colab notebook: `notebooks/anime_sdxl_colab.ipynb` | A Google account | Best | Free GPU time is limited and changes; check it first. Runs anime SDXL models |
| 3. Own computer, any (CPU is enough): `scripts/local_image.py` | 16 GB RAM, about 5 GB disk | Very good | Free and offline after one download. SD 1.5 anime model Counterfeit-V2.5 with LCM-LoRA: about 1-3 min per picture on a laptop CPU |
| 4. Own computer with a GPU | NVIDIA GPU, 8 GB+ VRAM | Best | ComfyUI (github.com/Comfy-Org/ComfyUI) with SDXL anime models |

Models for anime (check each model card for the current version and licence before commercial use):
- Animagine XL 4.0: `cagliostrolab/animagine-xl-4.0` on Hugging Face
- Illustrious XL and NoobAI-XL: anime SDXL models with their own licences

## Real motion with no GPU: free Hugging Face Spaces (best for video)
Free Spaces on Hugging Face run Wan 2.2 image-to-video, LTX-Video and Animagine XL 4.0 on their own GPUs. This computer only sends the picture and prompt and saves the result, so it works on any laptop.
```bash
pip install gradio_client
python SKILL/scripts/free_image.py "1girl, solo, ..." first.png --size 768x1344      # Animagine XL 4.0, about 30-60 s
python SKILL/scripts/free_video.py first.png "she draws her katana and slashes" clip.mp4   # Wan 2.2, 3.5 s clip, about 1 min
python SKILL/scripts/free_film.py shots.json      # every shot of a film: picture, then clip; run again to go on
```
- No account is needed: `free_film.py` waits by itself whenever the free GPU quota runs out and goes on when it has refilled, and meanwhile draws the remaining first pictures on this computer with `local_image.py` (if installed), so the quota goes to the clips. Start it in the background and check its log. A 30 s film can take some hours this way.
- Faster (optional): a free account at huggingface.co, a token with read access (Settings > Access Tokens) that they set themselves: `setx HF_TOKEN hf_...` on Windows, `export HF_TOKEN=hf_...` elsewhere. Never ask them to paste the token into the chat. The quota refills over a day; a 30 s film of 9 clips may take more than one day on a free account. `free_film.py` keeps finished shots, so just run it again.
- One action per clip, 3-4 s each, cut on the action. In `shots.json`, `"characters": {"KAI": "..."}` defines a character sheet once and `{KAI}` pastes it in; `"from": "last:s3"` starts a shot from the last frame of s3 for continuity.
- Join the clips with `scripts/assemble.py` (fades, subtitles, sound) and use `examples/fight-score.py` as a model for music with hits on the action.
- Spaces can change their inputs or go offline. If every Space fails, say so and offer Colab or the CPU route for pictures.

## Route 3: on this computer (default when the person wants pictures now and has no GPU)
Ask once before installing: it downloads about 5 GB. Put everything on a disk with room.
```bash
python3 -m venv /big/disk/anime-ai/venv && source /big/disk/anime-ai/venv/bin/activate   # Windows: venv\Scripts\activate
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install diffusers transformers accelerate peft safetensors pillow rembg onnxruntime
export HF_HOME=/big/disk/anime-ai/hf-cache U2NET_HOME=/big/disk/anime-ai/u2net
python SKILL/scripts/local_image.py "1girl, solo, ..." out.png --cut      # out.png and out_cut.png
python SKILL/scripts/local_image.py shots.json - --cut                    # several pictures, model loaded once
```
Prompts for this model work best as short tags: `1girl, solo, long red-brown hair, amber eyes, knit sweater, by a window, autumn, warm sunlight, upper body`. The script adds quality and negative tags. 512x896 with `--hires 1.6` suits 9:16.

To turn the pictures into a video: `examples/ai-demo.js` moves the camera, separates the character from the background (the `_cut.png`), adds rim light, particles and bloom, and puts a title on the last shot. Write in the title or caption that the pictures are AI-generated.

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
