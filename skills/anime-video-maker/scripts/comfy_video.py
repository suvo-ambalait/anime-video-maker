"""Real-motion clip on this computer with Wan 2.2 TI2V-5B (GGUF) in ComfyUI: no account, no quota. Set up first with lowvram_setup.py.
python comfy_video.py D:/anime-video-gpu first.png "she draws her katana and slashes forward" out.mp4 [--seconds 3] [--size 512x896] [--steps 20] [--seed 1]
Starts ComfyUI in low-VRAM mode if it is not running, and leaves it running for the next clip (--stop to close it).
Times on a 6-8 GB laptop GPU: roughly 3-8 min for a 3 s clip at 512x896. Clips are AI-generated."""
import argparse, json, os, shutil, subprocess as sp, sys, tempfile, time, urllib.request, uuid
from pathlib import Path
a = argparse.ArgumentParser()
a.add_argument('dir'); a.add_argument('image'); a.add_argument('prompt'); a.add_argument('out')
a.add_argument('--seconds', type=float, default=3); a.add_argument('--size', default='512x896')
a.add_argument('--steps', type=int, default=20); a.add_argument('--cfg', type=float, default=5); a.add_argument('--seed', type=int, default=1)
a.add_argument('--port', type=int, default=8188); a.add_argument('--stop', action='store_true')
o = a.parse_args(); R = Path(o.dir).resolve(); CFG = json.loads((R / 'anime-video.json').read_text())
URL = f'http://127.0.0.1:{o.port}'; FF = os.environ.get('FFMPEG', 'ffmpeg')
STYLE = ', anime style, cel shading, smooth fluid animation, dynamic motion, consistent character'
NEG = 'static, still frame, blurry, distorted face, deformed hands, extra limbs, extra fingers, flicker, text, watermark, worst quality, low quality, 3d, photorealistic'

def get(p, data=None, head=None):
    r = urllib.request.Request(URL + p, data=data, headers=head or {}); return urllib.request.urlopen(r, timeout=60).read()
def up():
    try: get('/system_stats'); return True
    except Exception: return False
srv = None
if not up():
    py = R / 'venv' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
    cmd = [str(py), 'main.py', '--listen', '127.0.0.1', '--port', str(o.port), '--disable-auto-launch'] + (['--cpu'] if CFG.get('cpu') else ['--lowvram'])
    log = open(R / 'comfyui.log', 'a'); srv = sp.Popen(cmd, cwd=R / 'ComfyUI', stdout=log, stderr=log)
    print('starting ComfyUI ...', flush=True)
    for _ in range(300):
        if up(): break
        if srv.poll() is not None: sys.exit(f'ComfyUI stopped; see {R / "comfyui.log"}')
        time.sleep(2)
    else: sys.exit('ComfyUI did not start in 10 min')

# upload the first frame
b = uuid.uuid4().hex; img = Path(o.image).read_bytes(); name = f'start_{uuid.uuid4().hex[:8]}.png'
body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + img + f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode()
name = json.loads(get('/upload/image', body, {'Content-Type': f'multipart/form-data; boundary={b}'}))['name']

w, h = (int(v) // 32 * 32 for v in o.size.lower().split('x')); n = int(round(o.seconds * 24 / 4)) * 4 + 1
wf = {
 '1': {'class_type': 'UnetLoaderGGUF', 'inputs': {'unet_name': CFG['unet']}},
 '2': {'class_type': 'CLIPLoaderGGUF', 'inputs': {'clip_name': CFG['clip'], 'type': 'wan'}},
 '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': CFG['vae']}},
 '4': {'class_type': 'LoadImage', 'inputs': {'image': name}},
 '5': {'class_type': 'CLIPTextEncode', 'inputs': {'text': o.prompt + STYLE, 'clip': ['2', 0]}},
 '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['2', 0]}},
 '7': {'class_type': 'Wan22ImageToVideoLatent', 'inputs': {'vae': ['3', 0], 'width': w, 'height': h, 'length': n, 'batch_size': 1, 'start_image': ['4', 0]}},
 '8': {'class_type': 'ModelSamplingSD3', 'inputs': {'model': ['1', 0], 'shift': 8.0}},
 '9': {'class_type': 'KSampler', 'inputs': {'model': ['8', 0], 'seed': o.seed, 'steps': o.steps, 'cfg': o.cfg, 'sampler_name': 'uni_pc', 'scheduler': 'simple',
        'positive': ['5', 0], 'negative': ['6', 0], 'latent_image': ['7', 0], 'denoise': 1.0}},
 '10': {'class_type': 'VAEDecode', 'inputs': {'samples': ['9', 0], 'vae': ['3', 0]}},
 '11': {'class_type': 'SaveImage', 'inputs': {'images': ['10', 0], 'filename_prefix': 'anime_clip'}}}
t0 = time.time()
r = json.loads(get('/prompt', json.dumps({'prompt': wf, 'client_id': uuid.uuid4().hex}).encode(), {'Content-Type': 'application/json'}))
if r.get('node_errors'): sys.exit(f'workflow error: {json.dumps(r["node_errors"])[:600]}')
pid = r['prompt_id']; print(f'making {n} frames at {w}x{h} ({o.seconds:.1f} s) ...', flush=True)
while True:
    hst = json.loads(get(f'/history/{pid}'))
    if pid in hst:
        st = hst[pid].get('status', {})
        if st.get('status_str') == 'error': sys.exit('ComfyUI error: ' + json.dumps(st.get('messages', []))[-800:])
        if st.get('completed') or hst[pid].get('outputs'): break
    time.sleep(3)
frames = hst[pid]['outputs']['11']['images']; tmp = Path(tempfile.mkdtemp())
for i, f in enumerate(frames):
    q = urllib.parse.urlencode({'filename': f['filename'], 'subfolder': f['subfolder'], 'type': f['type']})
    (tmp / f'{i:05d}.png').write_bytes(get('/view?' + q))
sp.run([FF, '-v', 'error', '-y', '-framerate', '24', '-i', str(tmp / '%05d.png'), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', o.out], check=True)
shutil.rmtree(tmp, ignore_errors=True)
print('OK', o.out, f'{len(frames)} frames, {time.time()-t0:.0f}s  (AI-generated with Wan 2.2 TI2V-5B {CFG["unet"].split("-")[-1][:-5]} on this computer)')
if o.stop and srv: srv.terminate()
