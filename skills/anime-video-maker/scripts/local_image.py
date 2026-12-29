"""Anime pictures with a free model on this computer (no service, no key). Works on CPU; uses an NVIDIA GPU with 4 GB+ if present.
Install once (about 5 GB with the model; put HF_HOME on a disk with room):
  pip install torch --index-url https://download.pytorch.org/whl/cpu
  pip install diffusers transformers accelerate peft safetensors pillow   (+ rembg onnxruntime for --cut)
python local_image.py "prompt" out.png   |   python local_image.py shots.json -   (list of {"prompt","out","seed","neg","size"})
python local_image.py "prompt" out.png [--size 512x896] [--hires 1.6] [--seed 42] [--steps 8] [--cut]
--cut also writes out_cut.png: the character alone on a transparent background (rembg, isnet-anime).
Default model: gsdf/Counterfeit-V2.5 (CreativeML OpenRAIL-M). Fast mode: LCM-LoRA, 6-8 steps. Pictures are AI-generated."""
import argparse, os, time
a = argparse.ArgumentParser()
a.add_argument('prompt'); a.add_argument('out')
a.add_argument('--neg', default='')
a.add_argument('--size', default='512x896'); a.add_argument('--hires', type=float, default=1.6 if __import__('torch').cuda.is_available() else 1.3, help='second pass scale; 1 to skip (CPU default 1.3)')
a.add_argument('--strength', type=float, default=.5, help='how much the second pass may change')
a.add_argument('--seed', type=int, default=42); a.add_argument('--steps', type=int, default=8)
a.add_argument('--model', default=os.environ.get('ANIME_MODEL', 'gsdf/Counterfeit-V2.5'))
a.add_argument('--cfg', type=float, default=None, help='guidance; LCM default 1.6, use 1.0 for twice the speed');a.add_argument('--no-lcm', action='store_true', help='normal sampler, 25-30 steps: better, about 4x slower')
a.add_argument('--cut', action='store_true')
o = a.parse_args()
import torch
from diffusers import StableDiffusionPipeline, StableDiffusionImg2ImgPipeline, LCMScheduler, DPMSolverMultistepScheduler
QUALITY = 'masterpiece, best quality, ultra detailed, anime key visual, beautiful detailed eyes, clean lineart, cel shading, '
NEG = 'lowres, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, deformed, distorted face, ugly, blurry, jpeg artifacts, text, watermark, signature, username, 3d, realistic, photo, ' + o.neg + ', '
gpu = torch.cuda.is_available() and torch.cuda.get_device_properties(0).total_memory > 3.5e9
dev, dt = ('cuda', torch.float16) if gpu else ('cpu', torch.float32)
torch.set_num_threads(os.cpu_count() or 4)
t0 = time.time()
pipe = StableDiffusionPipeline.from_pretrained(o.model, torch_dtype=dt, safety_checker=None, requires_safety_checker=False).to(dev)
if o.no_lcm:
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True); steps, cfg = max(o.steps, 25), 7.0
else:
    pipe.load_lora_weights('latent-consistency/lcm-lora-sdv1-5'); pipe.fuse_lora(); pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config); steps, cfg = o.steps, 1.6
if o.cfg is not None: cfg = o.cfg
if gpu: pipe.enable_attention_slicing()   # on CPU the default attention is faster
def make(prompt, out, seed=o.seed, neg='', size=o.size):
    t1 = time.time(); w, h = (int(v) // 8 * 8 for v in size.lower().split('x'))
    kw = dict(prompt=QUALITY + prompt, negative_prompt=NEG + neg, guidance_scale=cfg, generator=torch.Generator(dev).manual_seed(seed))
    img = pipe(width=w, height=h, num_inference_steps=steps, **kw).images[0]
    print(f'{out}: first pass {w}x{h} {time.time()-t1:.0f}s', flush=True)
    if o.hires > 1:
        W2, H2 = int(w * o.hires) // 8 * 8, int(h * o.hires) // 8 * 8
        kw['generator'] = torch.Generator(dev).manual_seed(seed)
        img = i2i(image=img.resize((W2, H2), 1), strength=o.strength, num_inference_steps=max(steps, int(steps / o.strength) + 1), **kw).images[0]
        print(f'{out}: hires pass {W2}x{H2} {time.time()-t1:.0f}s', flush=True)
    img.save(out)
    if o.cut:
        global cutter
        from rembg import remove, new_session
        cutter = cutter or new_session('isnet-anime')
        remove(img, session=cutter).save(os.path.splitext(out)[0] + '_cut.png')
    print('OK', out, f'{time.time()-t1:.0f}s  (AI-generated with {o.model} on {dev})', flush=True)
cutter = None
i2i = StableDiffusionImg2ImgPipeline(**pipe.components)
if o.prompt.endswith('.json'):
    import json
    for j in json.load(open(o.prompt, encoding='utf8')): make(j['prompt'], j['out'], j.get('seed', o.seed), j.get('neg', ''), j.get('size', o.size))
else: make(o.prompt, o.out)
