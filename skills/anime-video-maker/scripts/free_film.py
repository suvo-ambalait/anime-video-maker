"""Whole film with no GPU of your own: for each shot, a first picture (free_image.py) then a real-motion clip (free_video.py).
python free_film.py shots.json        shots.json: [{"name":"s1","image":"tags for the first frame","motion":"what moves","seconds":3.5,"seed":1}, ...]
A shot may give "from":"file.png" instead of "image" to reuse a picture, or "from":"last:s3" to start where clip s3 ended.
Already-made files are kept, so run it again after a quota stop and it goes on. Then join the clips with assemble.py."""
import json, os, subprocess as sp, sys
HERE = os.path.dirname(os.path.abspath(__file__)); PY = sys.executable
FF = os.environ.get('FFMPEG', 'ffmpeg')
shots = json.load(open(sys.argv[1], encoding='utf8'))
CHAR = {}
for s in shots:
    if 'characters' in s: CHAR.update(s['characters'])
def run(args):
    r = sp.run([PY, '-X', 'utf8'] + args, capture_output=True, text=True, encoding='utf8')
    print((r.stdout + r.stderr).strip().splitlines()[-1] if (r.stdout + r.stderr).strip() else r.returncode, flush=True); return r.returncode == 0
for s in shots:
    if 'name' not in s: continue
    n = s['name']; img = s.get('from') or f'{n}.png'; clip = f'{n}.mp4'
    if img.startswith('last:'):
        src = img[5:] + '.mp4'; img = f'{n}.png'
        if not os.path.exists(img): sp.run([FF, '-v', 'error', '-y', '-sseof', '-0.1', '-i', src, '-frames:v', '1', img], check=True)
    if not os.path.exists(img):
        p = s['image']
        for k, v in CHAR.items(): p = p.replace('{' + k + '}', v)
        if not run([os.path.join(HERE, 'free_image.py'), p, img, '--size', s.get('size', '768x1344'), '--seed', str(s.get('seed', 42))]): sys.exit(f'stopped at {n} (picture)')
    if not os.path.exists(clip):
        if not run([os.path.join(HERE, 'free_video.py'), img, s['motion'], clip, '--seconds', str(s.get('seconds', 3.5)), '--seed', str(s.get('seed', 42))]): sys.exit(f'stopped at {n} (clip)')
print('OK all shots')
