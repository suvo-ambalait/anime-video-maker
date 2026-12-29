"""One-time setup for real-motion anime video on a low-VRAM GPU (4-8 GB is enough), fully local: no account, no quota.
Installs ComfyUI + ComfyUI-GGUF and Wan 2.2 TI2V-5B (image to video) in a GGUF size that fits the GPU.
python lowvram_setup.py D:/anime-video-gpu          (needs git, about 6-12 GB of disk, 16 GB RAM recommended)
python lowvram_setup.py D:/anime-video-gpu --quant Q4_K_M --cpu      (choose the size yourself; --cpu for a test without a GPU)
Then: python comfy_video.py D:/anime-video-gpu first.png "what moves" out.mp4"""
import argparse, os, re, subprocess as sp, sys, venv
from pathlib import Path
a = argparse.ArgumentParser(); a.add_argument('dir'); a.add_argument('--quant'); a.add_argument('--cpu', action='store_true')
o = a.parse_args(); R = Path(o.dir).resolve(); R.mkdir(parents=True, exist_ok=True)

def vram():
    try:
        out = sp.run(['nvidia-smi', '--query-gpu=name,memory.total,compute_cap', '--format=csv,noheader,nounits'], capture_output=True, text=True).stdout
        n, m, c = [x.strip() for x in out.splitlines()[0].split(',')]; return n, int(m) / 1024, float(c)
    except Exception: return None, 0, 0
name, gb, cap = vram()
# (largest VRAM first) model quant, text-encoder quant
SIZES = [(14, 'Q8_0', 'Q8_0'), (10, 'Q6_K', 'Q6_K'), (7, 'Q5_K_M', 'Q5_K_M'), (5, 'Q4_K_M', 'Q4_K_M'), (0, 'Q3_K_M', 'Q3_K_M')]
q, tq = o.quant, None
for need, m, t in SIZES:
    if gb >= need: q = q or m; tq = t; break
gpu = name and cap >= 5.0 and gb >= 3.5 and not o.cpu
print(f'GPU: {name or "none"} {gb:.1f} GB  ->  model {q}, text encoder {tq}, {"CUDA" if gpu else "CPU (slow; for testing only)"}')
if name and gb < 3.5: print('This GPU has under 4 GB: it will run on the CPU, very slowly. Use the free Hugging Face Spaces or Kaggle route instead.')

def run(*c, **k): print('>', ' '.join(map(str, c))[:160], flush=True); sp.run(list(map(str, c)), check=True, **k)
C = R / 'ComfyUI'
if not C.exists(): run('git', 'clone', '--depth', '1', 'https://github.com/comfyanonymous/ComfyUI', C)
G = C / 'custom_nodes' / 'ComfyUI-GGUF'
if not G.exists(): run('git', 'clone', '--depth', '1', 'https://github.com/city96/ComfyUI-GGUF', G)
V = R / 'venv'
if not V.exists(): venv.create(V, with_pip=True)
py = V / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
env = dict(os.environ, PIP_CACHE_DIR=str(R / 'pip-cache'), HF_HOME=str(R / 'hf-cache'), HF_HUB_DISABLE_XET='1')   # plain HTTP downloads resume reliably
idx = 'https://download.pytorch.org/whl/' + ('cu126' if gpu else 'cpu')
run(py, '-m', 'pip', 'install', '-q', 'torch', 'torchvision', 'torchaudio', '--index-url', idx, env=env)
run(py, '-m', 'pip', 'install', '-q', '-r', C / 'requirements.txt', env=env)
run(py, '-m', 'pip', 'install', '-q', '-r', G / 'requirements.txt', 'huggingface_hub', env=env)
M = C / 'models'
files = [('QuantStack/Wan2.2-TI2V-5B-GGUF', f'Wan2.2-TI2V-5B-{q}.gguf', M / 'unet'),
         ('city96/umt5-xxl-encoder-gguf', f'umt5-xxl-encoder-{tq}.gguf', M / 'text_encoders'),
         ('Comfy-Org/Wan_2.2_ComfyUI_Repackaged', 'split_files/vae/wan2.2_vae.safetensors', M / 'vae')]
code = 'import sys,shutil;from huggingface_hub import hf_hub_download as d;from pathlib import Path\n' + ''.join(
    f'p=Path(r"{dst}")/Path("{fn}").name\nif not p.exists(): p.parent.mkdir(parents=True,exist_ok=True); shutil.copy(d("{rep}","{fn}"),p); print("got",p.name,flush=True)\n'
    for rep, fn, dst in files)
run(py, '-c', code, env=env)
(R / 'anime-video.json').write_text(f'{{"unet":"Wan2.2-TI2V-5B-{q}.gguf","clip":"umt5-xxl-encoder-{tq}.gguf","vae":"wan2.2_vae.safetensors","cpu":{str(not gpu).lower()}}}')
print('OK setup done:', R)
