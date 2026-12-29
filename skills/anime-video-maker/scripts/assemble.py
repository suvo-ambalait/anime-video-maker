import json, re, subprocess as sp, sys, urllib.request
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
P = Path(sys.argv[1] if len(sys.argv) > 1 else "project.json").resolve()
D = P.parent; J = json.loads(P.read_text("utf8")); B = D / "build"; B.mkdir(exist_ok=True)
W, H = J.get("size", [1280, 720]); FPS = J.get("fps", 24); FONT = J.get("font", "Noto Sans Bengali")
REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"

def ff(*a): sp.run(["ffmpeg", "-y", "-v", "error", *map(str, a)], check=True)
import shutil as _sh
def _info(f): return sp.run(["ffmpeg", "-hide_banner", "-i", str(f)], capture_output=True, text=True, errors="replace").stderr
def dur(f):
    if _sh.which("ffprobe"): return float(sp.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))
    h, m, x = re.search(r"Duration: (\d+):(\d+):([\d.]+)", _info(f)).groups(); return int(h) * 3600 + int(m) * 60 + float(x)
def has_audio(f):
    if _sh.which("ffprobe"): return bool(sp.check_output(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(f)]).strip())
    return "Audio:" in _info(f)

_k = None
def speak(text, voice, speed, out):
    global _k
    import soundfile as sf
    from kokoro_onnx import Kokoro
    if _k is None:
        m = Path.home() / ".cache/kokoro"; m.mkdir(parents=True, exist_ok=True)
        for n in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
            if not (m / n).exists():
                urllib.request.urlretrieve(REL + n, m / (n + ".part")); (m / (n + ".part")).rename(m / n)
        _k = Kokoro(str(m / "kokoro-v1.0.onnx"), str(m / "voices-v1.0.bin"))
    lang = {"a": "en-us", "b": "en-gb", "h": "hi"}.get(voice[0], "en-us")
    a, sr = _k.create(text, voice=voice, speed=speed, lang=lang); sf.write(out, a, sr)

def ts(t): c = round(t * 100); return f"{c//360000}:{c//6000%60:02}:{c//100%60:02}.{c%100:02}"

subs, aud, parts, T = [], [], [], 0.0
for i, s in enumerate(J["scenes"]):
    src = D / s["file"]; img = src.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")
    ss = s.get("start", 0); base = s.get("duration") or (4.0 if img else dur(src) - ss)
    t = 0.3; end = 0.0
    for n, l in enumerate(s.get("lines", [])):
        t = l.get("at", t); f = None
        if l.get("audio"): f = D / l["audio"]
        elif l.get("voice"):
            f = B / f"v{i}_{n}.wav"; speak(l.get("say") or l["text"], l["voice"], l.get("speed", 1.0), f)
        d = dur(f) if f else max(1.5, len(l["text"]) / 14)
        if f: aud.append((f, T + t, l.get("gain", 1.0), "voice"))
        if l.get("text"): subs.append((T + t, T + t + d + 0.15, l["text"]))
        end = t + d; t = end + 0.25
    L = round(max(base, end + 0.4) * FPS) / FPS
    for x in s.get("sfx", []): aud.append((D / x["file"], T + x.get("at", 0), x.get("gain", 0.7), "fx"))
    if not img and s.get("keep_audio") and has_audio(src): aud.append((src, T, s.get("clip_gain", 0.6), "fx", ss, L))
    fit = f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}"
    if img:
        z = f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},zoompan=z='1+0.10*on/{round(L*FPS)}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d={round(L*FPS)}:s={W}x{H}:fps={FPS}"
        inp, vf = ["-i", src], z
    else:
        inp, vf = ["-ss", ss, "-i", src], f"{fit},fps={FPS},tpad=stop_mode=clone:stop_duration={L}"
    if s.get("fade_in"): vf += f",fade=t=in:d={s['fade_in']}"
    if s.get("fade_out"): vf += f",fade=t=out:st={L-s['fade_out']}:d={s['fade_out']}"
    o = B / f"s{i}.mp4"
    ff(*inp, "-an", "-vf", vf + ",setsar=1,format=yuv420p", "-frames:v", round(L * FPS), "-c:v", "libx264", "-crf", 16, "-preset", "veryfast", o)
    if not img and L - base > 0.6: print(f"NOTE scene {i+1}: last frame is held {L-base:.1f}s; clip is shorter than its dialogue")
    parts.append(o); T += L

import shutil; shutil.copytree(SKILL / "fonts", B / "fonts", dirs_exist_ok=True)
(B / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
fs = int((round(min(W, H) * 0.062)) * J.get("subtitle_scale", 1.35))
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV
Style: D,{FONT},{fs},&H00FFFFFF,&H00000000,&H80000000,1,1,{max(3, fs//9)},1,2,{W//12},{W//12},{J.get("subtitle_margin", H//22 if W > H else H//6)}
[Events]
Format: Layer,Start,End,Style,Text
"""
for k, (a, b, x) in enumerate(subs):
    if k + 1 < len(subs): b = min(b, subs[k + 1][0])
    x = re.sub(r"[{}\\]", "", x).replace("\n", "\\N")
    ass += f"Dialogue: 0,{ts(a)},{ts(b)},D,{x}\n"
(B / "subs.ass").write_text(ass, "utf8")

inp, fl, vs, fx = ["-f", "concat", "-i", "list.txt"], [], [], []
for n, a in enumerate(aud, 1):
    if len(a) == 6: inp += ["-ss", a[4], "-t", a[5]]
    inp += ["-i", a[0]]
    fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={a[2]},adelay={round(a[1]*1000)}:all=1[a{n}]")
    (vs if a[3] == "voice" else fx).append(f"[a{n}]")
def bus(lst, name):
    fl.append((f"{''.join(lst)}amix=inputs={len(lst)}:normalize=0:duration=longest," if lst else "anullsrc=r=48000:cl=stereo,") + f"apad,atrim=0:{T}[{name}]")
bus(vs, "vo"); bus(fx, "fx")
if J.get("music"):
    inp += ["-stream_loop", -1, "-i", D / J["music"]]; m = len(aud) + 1
    fl += [f"[{m}:a]aresample=48000,aformat=channel_layouts=stereo,volume={J.get('music_gain', 0.35)},atrim=0:{T},afade=t=in:d=1,afade=t=out:st={max(0, T-2)}:d=2[mu]",
           "[vo]asplit[v1][v2]", "[mu][v2]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=500[md]",
           "[v1][fx][md]amix=inputs=3:normalize=0[mx]"]
else: fl.append("[vo][fx]amix=inputs=2:normalize=0[mx]")
silent = not aud and not J.get("music")
fl.append("[mx]" + ("anull" if silent else "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000") + "[out]")
cap = [] if J.get("subtitles") is False else ["-vf", "ass=subs.ass:fontsdir=fonts"]
out = D / J.get("output", "anime.mp4")
sp.run(list(map(str, ["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[out]", *cap,
    "-t", T, "-c:v", "libx264", "-crf", 18, "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])), cwd=B, check=True)
print(f"OK {out}  {dur(out):.2f}s (planned {T:.2f}s)")
