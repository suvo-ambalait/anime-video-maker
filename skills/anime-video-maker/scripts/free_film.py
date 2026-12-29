"""Whole film with no GPU and no account: for each shot a first picture, then a real-motion clip from a free Hugging Face Space.
python free_film.py shots.json [--hours 24] [--then project.json]   (--then: run assemble.py on it when every clip is done)
shots.json: [{"characters":{"KAI":"..."}}, {"name":"s1","image":"{KAI}, ...","motion":"what moves","seconds":3.5,"seed":1}, ...]
A shot may give "from":"file.png" to reuse a picture, or "from":"last:s3" to start where clip s3 ended.
- Pictures: free Animagine Space first; if its quota is used up, local_image.py on this computer (CPU, no quota) when installed.
- Clips: when the free GPU quota runs out it waits until the quota has refilled and goes on by itself, up to --hours.
- Finished files are kept: running it again continues. A free Hugging Face token (HF_TOKEN) only makes it faster."""
import json, os, re, subprocess as sp, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); PY = sys.executable
FF = os.environ.get('FFMPEG', 'ffmpeg')
args = sys.argv[1:]; hours = float(args[args.index('--hours') + 1]) if '--hours' in args else 24
shots = json.load(open(args[0], encoding='utf8')); end = time.time() + hours * 3600
CHAR = {}
for s in shots: CHAR.update(s.get('characters', {}))
def log(*a): print(time.strftime('%H:%M'), *a, flush=True)
def run(a):
    r = sp.run([PY, '-X', 'utf8'] + a, capture_output=True, text=True, encoding='utf8', errors='replace'); out = (r.stdout + r.stderr).strip()
    return r.returncode, out
try: import torch, diffusers; LOCAL = True
except Exception: LOCAL = False
S = [s for s in shots if 'name' in s]
def pic(s, local_only=False):
    n = s['name']; img = s.get('from') or f'{n}.png'
    if img.startswith('last:'):
        src = img[5:] + '.mp4'; img = f'{n}.png'
        if not os.path.exists(src): return None
        if not os.path.exists(img): sp.run([FF, '-v', 'error', '-y', '-sseof', '-0.1', '-i', src, '-frames:v', '1', img], check=True)
    if os.path.exists(img): return img
    p = s['image']
    for k, v in CHAR.items(): p = p.replace('{' + k + '}', v)
    c = 1
    if not local_only: c, out = run([os.path.join(HERE, 'free_image.py'), p, img, '--size', s.get('size', '768x1344'), '--seed', str(s.get('seed', 42))])
    if c and LOCAL:
        log(n, 'picture: drawing it on this computer (CPU, a few minutes)')
        w, h = (int(v) for v in s.get('size', '768x1344').split('x')); k = 896 / h
        c, out = run([os.path.join(HERE, 'local_image.py'), p, img, '--size', f'{int(w*k)//8*8}x896', '--seed', str(s.get('seed', 42)), '--cfg', '1', '--steps', '6', '--hires', '1'])
    if c: log(n, 'picture failed:', out[-200:]); return None
    log(n, 'picture OK'); return img
ready = 0                      # time when the free GPU quota should have refilled
while not all(os.path.exists(f"{s['name']}.mp4") for s in S):
    if time.time() > end: sys.exit('out of time; run again later to go on')
    if time.time() >= ready:
        for s in S:
            n = s['name']; clip = f'{n}.mp4'
            if os.path.exists(clip): continue
            img = pic(s)
            if not img: continue
            c, out = run([os.path.join(HERE, 'free_video.py'), img, s['motion'], clip, '--seconds', str(s.get('seconds', 3.5)), '--seed', str(s.get('seed', 42))])
            if c == 0: log(n, 'clip OK'); continue
            m = re.search(r'QUOTA wait=(\d+)', out)
            if not m: log(n, 'clip failed, trying again later:', out[-200:]); ready = time.time() + 300; break
            ready = time.time() + int(m[1]); log(n, f'free GPU quota used up: goes on by itself at {time.strftime("%H:%M", time.localtime(ready))}'); break
    todo = [s for s in S if not os.path.exists(f"{s['name']}.mp4") and not os.path.exists(f"{s['name']}.png") and not s.get('from', '').startswith('last:')]
    if todo and LOCAL and time.time() < ready: pic(todo[0], local_only=True)
    else: time.sleep(max(5, min(60, ready - time.time())))
log('OK all shots')
if '--then' in args:
    pj = args[args.index('--then') + 1]; log('joining the film:', pj)
    r = sp.run([PY, '-X', 'utf8', os.path.join(HERE, 'assemble.py'), pj]); log('film done' if r.returncode == 0 else 'assemble.py failed')
