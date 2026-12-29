"""python3 music.py sound.json   ->  music.wav, sfx.wav (original, synthesised, free to use)
{"length":15,"seed":2,"music":[{"at":0,"end":7,"mood":"calm"}],"sfx":[{"type":"impact","at":10.4,"gain":1}]}
moods: calm sad tense action triumph fun     sfx: whoosh impact blade sparkle thunder heartbeat wind rain (wind, rain take "end")"""
import json, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
J = json.load(open(sys.argv[1])); SR = 48000; LEN = J["length"]; N = int(LEN * SR); rg = np.random.default_rng(J.get("seed", 2))
f = lambda m: 440 * 2 ** ((m - 69) / 12); mus = np.zeros((N + SR * 5, 2)); fx = np.zeros_like(mus); T = lambda d: np.arange(int(d * SR)) / SR
def add(b, x, at, g=1, p=0):
    i = int(at * SR)
    if i >= len(b): return
    x = x[:len(b) - i]; b[i:i+len(x), 0] += x * g * np.cos((p + 1) * np.pi / 4); b[i:i+len(x), 1] += x * g * np.sin((p + 1) * np.pi / 4)
def filt(x, k, fr): return sosfilt(butter(2, fr, k, fs=SR, output="sos"), x)
def noise(d): return rg.standard_normal(int(d * SR))
def piano(m, d=2.2): t = T(d); return sum(np.sin(2*np.pi*f(m)*h*(1+.0004*h*h)*t) * np.exp(-t*(1.6+h*.9)) / h**1.5 for h in range(1, 8)) * np.minimum(1, t/.004) * np.minimum(1, (d-t)/.05)
def pluck(m, d=.6): t = T(d); return (np.sin(2*np.pi*f(m)*t) + .4*np.sin(4*np.pi*f(m)*t)) * np.exp(-t*9) * np.minimum(1, t/.003)
def strs(ns, d, cut=2200): t = T(d); return filt(sum(((f(m)*(1+k)*t + rg.random()) % 1)*2-1 for m in ns for k in (-.004, 0, .0045)), "low", cut) * np.minimum(1, t/.35) * np.minimum(1, (d-t)/.4) / len(ns)
def kick(): t = T(.45); return np.sin(2*np.pi*(48*t + 5.5*(1-np.exp(-t*28)))) * np.exp(-t*8)
def bass(r): t = T(.24); return filt((f(r)*t) % 1*2-1, "low", 900) * np.exp(-t*7)
def snare(): t = T(.14); return filt(noise(.14), "high", 1500) * np.exp(-t*28)
# chords per mood: (root, chord tones); melody picks from the chord an octave up
M = {"calm": ([(41,[53,60,65,69]),(43,[55,62,67,71]),(45,[57,64,69,72]),(48,[55,60,64,67])], 1.9), "sad": ([(45,[57,60,64]),(41,[53,57,60]),(38,[50,57,62,65]),(40,[52,56,59,64])], 2.2),
     "tense": ([(45,[57,60,64]),(46,[58,61,65])], 1.6), "action": ([(45,[57,60,64,69]),(41,[53,57,60,65]),(43,[55,59,62,67]),(40,[52,56,59,64])], 1.6),
     "triumph": ([(48,[55,60,64,67]),(43,[55,59,62,67]),(45,[57,60,64,69]),(41,[53,60,65,69])], 1.8), "fun": ([(48,[60,64,67]),(45,[57,60,64]),(41,[53,57,60]),(43,[55,59,62])], 1.6)}
for s in J.get("music", []):
    ch, bar = M[s["mood"]]; md = s["mood"]; t0 = s["at"]; g = s.get("gain", 1); i = 0
    while t0 < s["end"] - .1:
        r, ns = ch[i % len(ch)]; d = min(bar, s["end"] - t0); n = 8 if md in ("action", "fun") else 4; st = bar / n
        if md != "fun": add(mus, strs(ns, d + .35, {"calm":1500,"sad":1300,"tense":1000,"action":3800,"triumph":2700}[md]), t0, g*{"calm":.32,"sad":.34,"tense":.4,"action":.5,"triumph":.5}[md])
        for k in range(n):
            if k * st >= d - .02: break
            at = t0 + k * st; m = ns[int(rg.integers(len(ns)))] + 12 if md in ("calm", "sad", "triumph") else ns[[0,1,2,1][k % 4] % len(ns)] + 12; p = .35 * (-1) ** k
            if md in ("calm", "sad", "triumph"): add(mus, piano(m), at, g*(.45 if md == "triumph" else .34), p)
            if md == "triumph" and k % 2 == 0: add(mus, kick(), at, g*.5)
            if md == "action": add(mus, piano(m + 0, .8), at, g*.3, p); add(mus, bass(r), at, g*.75); add(mus, kick() if k % 2 == 0 else snare(), at, g*(.95 if k % 2 == 0 else .3))
            if md == "fun": add(mus, pluck(m), at, g*.4, p); add(mus, bass(r) if k % 2 == 0 else snare(), at, g*(.5 if k % 2 == 0 else .14))
            if md == "tense" and k % 2 == 0: add(mus, kick(), at, g*.6)
        t0 += bar; i += 1
def whoosh(d, pk): n = int(d*SR); t = np.arange(n)/n; x = noise(d); return (filt(x,"band",[300,1400])*(1-t) + filt(x,"band",[900,5200])*t) * np.where(t < pk, (t/pk)**2.5, ((1-t)/(1-pk))**2)
for s in J.get("sfx", []):
    k = s["type"]; at = s["at"]; g = s.get("gain", 1)
    if k == "whoosh": d = s.get("dur", .6); add(fx, whoosh(d, .7), max(0, at - d*.7), .75*g)       # peak lands on "at"
    elif k == "impact": t = T(2.6); add(fx, np.tanh(2*(np.sin(2*np.pi*(34*t + 9*(1-np.exp(-t*9))))*np.exp(-t*2.1) + filt(noise(2.6),"low",1100)*np.exp(-t*3.2)*1.3)), at, .85*g)
    elif k == "blade": t = T(1.1); add(fx, sum(np.sin(2*np.pi*q*t) for q in (2210,3170,4730,6120))*np.exp(-t*6), at, .12*g)
    elif k == "sparkle": t = T(1.4); add(fx, sum(np.sin(2*np.pi*q*t)*np.exp(-t*4) for q in (1760,2637,3520)), at, .09*g)
    elif k == "thunder": t = T(3.2); add(fx, filt(noise(3.2),"low",420)*np.exp(-t*1.5)*(1+.6*np.sin(t*23+np.sin(t*7)*3))*2.2 + np.pad(filt(noise(.22),"high",900)*np.exp(-T(.22)*22),(0,len(t)-len(T(.22)))), at, .7*g)
    elif k == "heartbeat": add(fx, kick(), at, .8*g); add(fx, kick(), at + .24, .5*g)
    elif k in ("wind", "rain"):
        d = s.get("end", LEN) - at; t = T(d); x = filt(filt(noise(d),"low",700),"high",120)*(.7+.3*np.sin(t*1.7)) if k == "wind" else filt(noise(d),"high",1800)*.45
        add(fx, x*np.minimum(1, t/.4)*np.minimum(1, (d-t)/.4), at, .22*g)
    else: sys.exit("unknown sfx " + k)
n = int(1.6*SR); ir = np.stack([rg.standard_normal(n)*np.exp(-np.arange(n)/SR*3.6) for _ in "ab"], 1); ir /= np.sqrt((ir**2).sum(0))
for nm, x, wet in (("music", mus, .3), ("sfx", fx, .16)):
    y = (x + wet*np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1))[:N]; e = int(.6*SR); y[-e:] *= np.linspace(1, 0, e)[:, None]
    sf.write(nm + ".wav", y / max(1e-6, abs(y).max()) * .85, SR); print("OK", nm + ".wav")
