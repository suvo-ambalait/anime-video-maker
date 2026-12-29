"""python3 voice.py script.json   ->  v0.wav..., voice.json (start/end times for lip movement)
script.json: [{"say":"I won't run!","voice":"af_heart","at":7.2,"speed":1.0,"text":"subtitle"}]   use "audio":"my.mp3" for a recording
Bangla text: "bn_male" (default) or "bn_female", native speakers; change "take":2,3... for another reading.
Lighter fallback without torch: "hm_omega", "hf_alpha" (Hindi accent). If a word is said wrongly, give the sounds yourself: "ipa":"ˈamaɾ nˈam ʃˈadʰin."
"""
import json, re, subprocess, sys, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf
_cq = {}
def bangla_native(text, voice, speed, takes=1):
    """Native Bangladeshi speakers (Coqui VITS by mobassir94, Apache 2.0). pip install coqui-tts torch torchcodec. First run: 900 MB from GitHub, then about 330 MB kept."""
    import io, os, zipfile, torch
    n = "tts_models--bn--custom--vits_" + ("female" if voice == "bn_female" else "male"); root = Path.home() / ".cache/coqui-bn"; d = root / n
    if not (d / "ok").exists():
        root.mkdir(parents=True, exist_ok=True); z = root / (n + ".zip")
        urllib.request.urlretrieve(f"https://github.com/coqui-ai/TTS/releases/download/v0.13.3_models/{n}.zip", z)
        with zipfile.ZipFile(z) as q: q.extractall(root)
        z.unlink(); c = torch.load(d / "model_file.pth", map_location="cpu", weights_only=False); torch.save({k: c[k] for k in ("model", "config", "step", "epoch") if k in c}, d / "model_file.pth"); (d / "ok").touch()
    if voice not in _cq:
        from TTS.utils.synthesizer import Synthesizer
        _cq[voice] = Synthesizer(tts_checkpoint=str(d / "model_file.pth"), tts_config_path=str(d / "config.json"), use_cuda=False)
    s = _cq[voice]; m = s.tts_model; m.length_scale = 1 / speed; m.inference_noise_scale = .42; m.inference_noise_scale_dp = .45; torch.manual_seed(takes)
    return np.array(s.tts(text, split_sentences=False), dtype=np.float64), 22050
def bangla_ipa(text, vocab):
    """Bangla text -> sounds. Kokoro has no Bangla mode, but its Hindi voices pronounce these sounds well."""
    import espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    from phonemizer import phonemize
    p = phonemize(text, language="bn", backend="espeak", with_stress=True, preserve_punctuation=True).strip().replace("।", ".")
    return "".join(c for c in p if c in vocab)
L = json.loads(Path(sys.argv[1]).read_text("utf8")); k = None; out = []; last = 0
for i, l in enumerate(L):
    f = f"v{i}.wav"
    if l.get("audio"):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", l["audio"], "-ac", "1", "-ar", "24000", f], check=True); a, sr = sf.read(f)
    elif re.search("[\u0980-\u09ff]", l.get("say", "")) and l.get("voice", "bn_male") in ("bn_male", "bn_female"):
        a, sr = bangla_native(l["say"], l.get("voice", "bn_male"), l.get("speed", 1.0), l.get("take", 1))
    else:
        if k is None:
            from kokoro_onnx import Kokoro
            m = Path.home() / ".cache/kokoro"; m.mkdir(parents=True, exist_ok=True)
            for n in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
                if not (m / n).exists():
                    urllib.request.urlretrieve("https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/" + n, m / (n + ".part")); (m / (n + ".part")).rename(m / n)
            k = Kokoro(str(m / "kokoro-v1.0.onnx"), str(m / "voices-v1.0.bin"))
        bn = bool(re.search("[\u0980-\u09ff]", l.get("say", ""))) or "ipa" in l; v = l.get("voice", "hm_omega" if bn else "af_heart")
        if bn: a, sr = k.create(l.get("ipa") or bangla_ipa(l["say"], set(k.tokenizer.vocab)), voice=v, speed=l.get("speed", .92), is_phonemes=True)
        else: a, sr = k.create(l["say"], voice=v, speed=l.get("speed", 1.0), lang={"b": "en-gb", "h": "hi"}.get(v[0], "en-us"))
    nz = np.where(abs(a) > .01)[0]
    if len(nz): a = a[max(0, nz[0] - 400):nz[-1] + 3000]
    a = a / max(1e-6, abs(a).max()) * .8
    a[-1000:] = a[-1000:] * np.linspace(1, 0, len(a[-1000:]))
    sf.write(f, a, sr); s = l["at"]; e = round(s + len(a) / sr, 3); out.append([s, e]); print(f"{f} {s:.2f}-{e:.2f}  {l.get('say') or l.get('audio')}")
    if s < last: print(f"WARNING line {i} starts before line {i-1} ends ({last:.2f})")
    last = e
json.dump(out, open("voice.json", "w"))
