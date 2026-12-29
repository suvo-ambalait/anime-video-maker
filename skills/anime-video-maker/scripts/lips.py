"""Any recording to a film-ready voice: python3 lips.py voice.mp3 [lead seconds, default 0.3]
Writes vo.wav (the voice with a short lead-in), voice.json ([[start,end],...] of every spoken piece, film time) and env.json (mouth opening 0-1, 12 per second)."""
import json,re,subprocess as sp,sys
import numpy as np,soundfile as sf
src=sys.argv[1];lead=float(sys.argv[2]) if len(sys.argv)>2 else .3;SR=44100
sp.run(['ffmpeg','-y','-v','error','-i',src,'-ac','1','-ar',str(SR),'_v.wav'],check=True);a,_=sf.read('_v.wav')
lvl=20*np.log10(np.sqrt((a**2).mean())+1e-9)
o=sp.run(['ffmpeg','-hide_banner','-nostats','-i','_v.wav','-af',f'silencedetect=n={min(-30,lvl-16):.0f}dB:d=0.28','-f','null','-'],capture_output=True,text=True).stderr
S=[max(0,float(x)) for x in re.findall(r'silence_start: ([\d.-]+)',o)];E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)];D=len(a)/SR;seg=[];p=0
for i,s in enumerate(S+[D]):
    if s-p>.12:seg.append([round(p+lead,2),round(s+lead,2)])
    p=E[i] if i<len(E) else D
v=np.concatenate([np.zeros(int(lead*SR)),a,np.zeros(int(1.5*SR))]);sf.write('vo.wav',v,SR)
e=np.array([np.sqrt((v[int(k/12*SR):int((k+1)/12*SR)]**2).mean()) if int(k/12*SR)<len(v) else 0 for k in range(int(len(v)/SR*12)+3)]);q=np.percentile(e[e>.01],80)
json.dump([round(float(x),2) for x in np.clip((e/q-.18)/.82,0,1)**.8],open('env.json','w'));json.dump(seg,open('voice.json','w'))
import os;os.remove('_v.wav');print(f'film length at least {len(v)/SR:.2f} s');[print(i,*x) for i,x in enumerate(seg)]
