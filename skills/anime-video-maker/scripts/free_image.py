"""Make one anime picture with a free web image API (no key). The prompt is sent to a third-party server.
python3 free_image.py "prompt" out.png [--size 832x1216] [--seed 42] [--model flux]
Set FREE_IMAGE_URL to use another endpoint that takes the same {prompt}?width=&height=&seed= form."""
import argparse, os, sys, urllib.parse, urllib.request

BASE = os.environ.get('FREE_IMAGE_URL', 'https://image.pollinations.ai/prompt/')
STYLE = ', anime key visual, clean line art, cel shading, detailed painted background, masterpiece, best quality'
NEG = 'lowres, bad anatomy, bad hands, extra fingers, deformed face, blurry, text, watermark, 3d, photorealistic'

a = argparse.ArgumentParser()
a.add_argument('prompt'); a.add_argument('out')
a.add_argument('--size', default='832x1216'); a.add_argument('--seed', type=int, default=42)
a.add_argument('--model', default='flux'); a.add_argument('--raw', action='store_true', help='do not add the anime style words')
o = a.parse_args()
w, h = o.size.lower().split('x')
q = urllib.parse.urlencode({'width': w, 'height': h, 'seed': o.seed, 'model': o.model, 'nologo': 'true', 'negative': NEG})
url = BASE + urllib.parse.quote(o.prompt + ('' if o.raw else STYLE)) + '?' + q
req = urllib.request.Request(url, headers={'User-Agent': 'anime-video-maker/1.1'})
try:
    with urllib.request.urlopen(req, timeout=180) as r:
        kind, data = r.headers.get('Content-Type', ''), r.read()
except Exception as e:
    sys.exit(f'FAILED: the free image service did not answer ({e}). Try again later, or use notebooks/anime_sdxl_colab.ipynb')
if not kind.startswith('image/'):
    sys.exit(f'FAILED: got {kind or "no type"} instead of a picture: {data[:200]!r}')
open(o.out, 'wb').write(data)
print('OK', o.out, len(data) // 1024, 'KB  (AI-generated with', o.model, 'via', urllib.parse.urlparse(BASE).netloc + ')')
