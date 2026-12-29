"""Real-motion anime clips with no GPU of your own: sends a picture and a motion prompt to a free Hugging Face Space
(their free GPU does the work) and saves the MP4. pip install gradio_client
python free_video.py first_frame.png "she draws her katana and slashes forward, hair blowing" out.mp4 [--seconds 3.5] [--space wan|ltx]
Free use has a daily GPU quota per visitor. A free Hugging Face account (set HF_TOKEN) gives more. Spaces change or go
offline: if one fails, the script tries the next. The picture and prompt are sent to that Space. Clips are AI-generated."""
import argparse, os, shutil, sys, time
a = argparse.ArgumentParser()
a.add_argument('image'); a.add_argument('prompt'); a.add_argument('out')
a.add_argument('--seconds', type=float, default=3.5); a.add_argument('--seed', type=int, default=42)
a.add_argument('--space', default='wan', help='wan, ltx, or a Space id')
o = a.parse_args()
from gradio_client import Client as _C, handle_file
def Client(sp, **k):
    tok = os.environ.get('HF_TOKEN')
    try: return _C(sp, token=tok, verbose=False)
    except TypeError: return _C(sp, hf_token=tok, verbose=False)
STYLE = ', anime style, cel shading, smooth fluid animation, consistent character, dynamic motion'
NEG = 'static, still image, blurry, distorted face, deformed hands, extra limbs, flicker, text, watermark, worst quality, low quality'
def wan(sp):
    c = Client(sp); kw = dict(input_image=handle_file(o.image), prompt=o.prompt + STYLE, steps=6, negative_prompt=NEG,
                  duration_seconds=o.seconds, guidance_scale=1, guidance_scale_2=1, seed=o.seed, randomize_seed=False, api_name='/generate_video')
    try: r = c.predict(**kw)
    except Exception as e:
        if 'last_image' not in str(e): raise
        r = c.predict(last_image=None, **kw)       # some copies of the Space also take an optional last frame
    return r[0]
def ltx(sp):
    from PIL import Image
    w, h = Image.open(o.image).size; s = 768 / max(w, h); W, H = int(w * s) // 32 * 32, int(h * s) // 32 * 32
    c = Client(sp)
    r = c.predict(prompt=o.prompt + STYLE, negative_prompt=NEG, input_image_filepath=handle_file(o.image), input_video_filepath=None,
                  height_ui=H, width_ui=W, mode='image-to-video', duration_ui=min(o.seconds, 8), ui_frames_to_use=9, seed_ui=o.seed,
                  randomize_seed=False, ui_guidance_scale=1, improve_texture_flag=True, api_name='/image_to_video')
    return r[0]
SPACES = {'wan': [('zerogpu-aoti/wan2-2-fp8da-aoti-faster', wan), ('r3gm/wan2-2-fp8da-aoti-preview', wan), ('Lightricks/ltx-video-distilled', ltx)],
          'ltx': [('Lightricks/ltx-video-distilled', ltx), ('zerogpu-aoti/wan2-2-fp8da-aoti-faster', wan)]}
order = SPACES.get(o.space, [(o.space, wan)])
quota, wait = False, 0
for sp, fn in order:
    t = time.time()
    try:
        r = fn(sp); path = r['video'] if isinstance(r, dict) else r
        shutil.copy(path, o.out); print('OK', o.out, f'{time.time()-t:.0f}s  (AI-generated on the free Space {sp})'); sys.exit(0)
    except Exception as e:
        m = str(e); print(f'{sp} failed: {m[:300]}', file=sys.stderr)
        if 'quota' in m.lower() or 'limit' in m.lower(): quota = True
        import re; w = re.search(r'Try again in (\d+):(\d+):(\d+)', m)
        if w: wait = max(wait, int(w[1]) * 3600 + int(w[2]) * 60 + int(w[3]))
if quota:
    print(f'QUOTA wait={max(wait, 300)}  (the free GPU quota refills over time; free_film.py waits and goes on by itself)', file=sys.stderr); sys.exit(3)
sys.exit('FAILED: no free Space could make the clip now. Try again later, or use notebooks/anime_sdxl_colab.ipynb')
