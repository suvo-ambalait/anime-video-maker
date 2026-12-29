"""One anime picture with no GPU of your own. First tries the free Animagine XL 4.0 Hugging Face Space (pip install gradio_client),
then a free web API. The prompt is sent to that service. Pictures are AI-generated.
python3 free_image.py "1girl, solo, ..." out.png [--size 832x1216] [--seed 42]
Danbooru-style tags work best. A free Hugging Face account (HF_TOKEN) gives a larger daily quota."""
import argparse, os, shutil, sys, urllib.parse, urllib.request
a = argparse.ArgumentParser()
a.add_argument('prompt'); a.add_argument('out')
a.add_argument('--size', default='832x1216'); a.add_argument('--seed', type=int, default=42)
a.add_argument('--neg', default='')
o = a.parse_args()
w, h = (int(v) for v in o.size.lower().split('x'))
NEG = 'lowres, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, deformed face, blurry, jpeg artifacts, text, watermark, signature, 3d, photorealistic, ' + o.neg

def space():
    from gradio_client import Client
    tok = os.environ.get('HF_TOKEN')
    try: c = Client('Asahina2K/animagine-xl-4.0', token=tok, verbose=False)
    except TypeError: c = Client('Asahina2K/animagine-xl-4.0', hf_token=tok, verbose=False)
    r = c.predict(prompt=o.prompt, negative_prompt=NEG, seed=o.seed, custom_width=w, custom_height=h, guidance_scale=5, num_inference_steps=28,
                  sampler='Euler a', aspect_ratio_selector='Custom', style_selector='(None)', use_upscaler=False, upscaler_strength=.55,
                  upscale_by=1.5, add_quality_tags=True, api_name='/generate')
    x = r[0] if isinstance(r, (list, tuple)) else r
    if isinstance(x, list): x = x[0]
    if isinstance(x, dict): x = x.get('image') or x.get('path') or x
    if isinstance(x, dict): x = x.get('path')
    shutil.copy(x, o.out); return 'Animagine XL 4.0 (free Hugging Face Space)'

def web():
    base = os.environ.get('FREE_IMAGE_URL', 'https://image.pollinations.ai/prompt/')
    q = urllib.parse.urlencode({'width': w, 'height': h, 'seed': o.seed, 'nologo': 'true', 'negative': NEG})
    req = urllib.request.Request(base + urllib.parse.quote(o.prompt + ', anime key visual, cel shading') + '?' + q, headers={'User-Agent': 'anime-video-maker'})
    with urllib.request.urlopen(req, timeout=180) as r:
        if not r.headers.get('Content-Type', '').startswith('image/'): raise RuntimeError('no picture returned')
        open(o.out, 'wb').write(r.read())
    return urllib.parse.urlparse(base).netloc

for fn in (space, web):
    try: print('OK', o.out, '(AI-generated with', fn() + ')'); sys.exit(0)
    except Exception as e: print(fn.__name__, 'failed:', str(e)[:300], file=sys.stderr)
sys.exit('FAILED: no free service answered. Try later, use scripts/local_image.py (CPU) or notebooks/anime_sdxl_colab.ipynb')
