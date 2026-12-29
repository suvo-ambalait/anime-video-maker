# Real-motion anime video on a low-VRAM GPU (the default for real motion)

Wan 2.2 TI2V-5B image-to-video, quantised to GGUF, runs in ComfyUI on the person's own NVIDIA GPU with 4-8 GB of VRAM. Everything is local: no account, no quota, no limit. Characters really move: punches, sword swings, running, hair and cloth.

| VRAM | Model size chosen | 3 s clip at 512x896 (rough) |
|---|---|---|
| 4-5 GB | Q3_K_M (2.6 GB) + text encoder Q3 | 8-15 min |
| 6 GB | Q4_K_M (3.4 GB) | 5-10 min |
| 8 GB | Q5_K_M (3.8 GB) | 3-6 min |
| 12 GB+ | Q6_K / Q8_0 | 2-4 min |
| under 4 GB or no NVIDIA GPU | runs on CPU: test only | hours |

Times are estimates; say so. RAM: 16 GB recommended. Disk: about 10-12 GB in all.

## Setup (once; ask before the download)
Needs git and Python 3.10+.
```bash
python SKILL/scripts/lowvram_setup.py D:/anime-video-gpu      # checks the GPU, picks the size, installs ComfyUI + ComfyUI-GGUF + models
```

## Make a clip
```bash
python SKILL/scripts/comfy_video.py D:/anime-video-gpu first.png "she draws her katana and slashes forward, hair whipping" clip.mp4 --seconds 3
```
- First picture: from `scripts/local_image.py` (same computer) or `scripts/free_image.py`. 9:16 at 512x896 is a good low-VRAM size; 704x1280 on 12 GB+.
- One clear action per clip, described as motion: who moves, which body part, which direction, how fast, plus hair, cloth and camera.
- ComfyUI stays running between clips, so later clips skip the model load. `--stop` closes it after the clip.
- Out of memory: use `--size 448x784`, fewer seconds, or rerun setup with `--quant Q3_K_M`.
- Join clips with `scripts/assemble.py`; music with hits on the action: `examples/fight-score.py`.

## When the person has no usable GPU
Offer, in order: free Hugging Face Spaces (`scripts/free_video.py`, about 2 GPU-minutes a day without an account, 5 with a free one; refills 24 h after first use), or a free cloud notebook. Say plainly how many clips a day that gives.
