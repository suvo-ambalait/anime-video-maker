"""Sound kit: real instrument samples, soft effects and a clean mix. Import it from a score file; see examples/shadhin-score.py
Samples: FluidR3 GM (gleitz/midi-js-soundfonts on GitHub), fetched once per note into ~/.cache/gm"""
import json, subprocess as sp, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, fftconvolve, resample_poly
SR=48000;NM=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];C=Path.home()/'.cache/gm'
flt=lambda x,t,f,o=2:sosfiltfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=0)
class Score:
    def __init__(s,length,seed=3):
        s.N=int(SR*length);s.mu=np.zeros((s.N+SR*6,2));s.fx=np.zeros_like(s.mu);s.mem={};s.rg=np.random.default_rng(seed)
    def note(s,inst,m):
        if (inst,m) in s.mem:return s.mem[inst,m]
        f=C/inst/f'{NM[m%12]}{m//12-1}.mp3';f.parent.mkdir(parents=True,exist_ok=True)
        if not f.exists():urllib.request.urlretrieve(f'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{inst}-mp3/{f.name}',f)
        b=sp.run(['ffmpeg','-v','error','-i',str(f),'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout;s.mem[inst,m]=np.frombuffer(b,np.float32).reshape(-1,2).astype(float);return s.mem[inst,m]
    def play(s,inst,m,at,d,v,pan=0,att=.0,rel=.35,fx=False):
        """inst: General MIDI name, m: MIDI note, at/d: seconds, v: 0-1"""
        b=s.fx if fx else s.mu;x=s.note(inst,m);n=min(len(x),int((d+rel)*SR));x=x[:n].copy();r=min(int(rel*SR),n);x[-r:]*=np.linspace(1,0,r)[:,None]**1.5
        if att:q=min(int(att*SR),n);x[:q]*=np.linspace(0,1,q)[:,None]
        p=int(at*SR);y=b[p:p+n];y+=x[:len(y)]*v*np.array([1-max(0,pan),1+min(0,pan)])
    def chord(s,ns,at,d,v,i='string_ensemble_1',att=.5,rel=.9):
        for j,m in enumerate(ns):s.play(i,m,at,d,v,(-.4,.4,-.15,.2)[j%4],att,rel)
    def wind(s,times,levels):
        """soft air; keep levels at .004 (calm) to .022 (storm)"""
        t=np.arange(s.N)/SR;a=np.stack([flt(s.rg.standard_normal(s.N),'band',[180,520]) for _ in'ab'],1);a/=a.std();s.fx[:s.N]+=a*(np.interp(t,times,levels)*(.75+.25*np.sin(t*1.9)+.15*np.sin(t*3.3)))[:,None]
    def thunder(s,at,v=.055):
        q=np.arange(int(2.6*SR))/SR;x=flt(s.rg.standard_normal(len(q)),'low',150);x/=x.std();x*=np.minimum(1,q/.03)*np.exp(-q*1.5)*(1+.5*np.sin(q*17+2*np.sin(q*5)));p=int(at*SR);s.fx[p:p+len(q)]+=x[:,None]*v
    def sweep(s,at,d=.5,v=.025):
        """whoosh, loudest at `at`"""
        n=int(d*SR);u=np.arange(n)/n;x=s.rg.standard_normal(n);y=flt(x,'band',[300,900])*(1-u)+flt(x,'band',[900,2600])*u;y/=y.std();y*=np.where(u<.75,(u/.75)**2.4,((1-u)/.25)**1.5);p=max(0,int((at-d*.75)*SR));s.fx[p:p+n]+=y[:,None]*v
    def mix(s,out='mix.wav',music=.050,duck=.62):
        """voice.json + v0.wav... on top, everything else steps back while someone speaks"""
        J=json.load(open('voice.json'));N=s.N;vo=np.zeros(N)
        for i,(a0,b0) in enumerate(J):
            a,sr=sf.read(f'v{i}.wav');a=resample_poly(a,SR,sr);a=flt(a,'high',85);a=a+.10*flt(a,'high',3000);e=np.sqrt(flt(a**2,'low',12).clip(1e-9));a=a*flt(np.where(e>.09,(.09/e)**.25,1),'low',20);a*=.105/np.sqrt((a**2).mean());p=int(a0*SR);y=vo[p:p+len(a)];y+=a[:len(y)]
        n=int(1.7*SR);ir=np.stack([s.rg.standard_normal(n)*np.exp(-np.arange(n)/SR*3.8) for _ in'ab'],1);ir=flt(ir,'low',5500);ir/=np.sqrt((ir**2).sum(0));wet=lambda x,g:x+g*np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
        mu=flt(wet(s.mu,.32)[:N],'high',35);fx=wet(s.fx,.15)[:N];mu*=music/max(1e-9,np.sqrt((mu**2).mean()));on=np.zeros(N)
        for a,b in J:on[max(0,int((a-.12)*SR)):int((b+.1)*SR)]=1
        e=np.clip(flt(on,'low',3),0,1)[:,None];mu*=1-duck*e;fx*=1-.35*e;v2=np.stack([vo,vo],1)+.07*np.stack([fftconvolve(vo,ir[:SR//2,c])[:N] for c in(0,1)],1);y=v2+mu+fx;y[-int(.7*SR):]*=np.linspace(1,0,int(.7*SR))[:,None]**1.3
        sf.write('raw.wav',y,SR,subtype='FLOAT');I=float(sp.run('ffmpeg -hide_banner -i raw.wav -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr.rsplit('I:',1)[1].split()[0])
        sp.run(f'ffmpeg -y -v error -i raw.wav -af "volume={-15.5-I}dB,alimiter=limit=0.84:attack=4:release=80:level=false" -ar 48000 {out}',shell=True,check=True)
        r=lambda y,a,b:20*np.log10(np.sqrt((y[int(a*SR):int(b*SR)]**2).mean())+1e-9);print('OK',out,'voice above the rest, dB:',[round(r(v2,a,b)-r(mu+fx,a,b),1) for a,b in J],'(keep above 10)')
    def mix_voice(s,voice='vo.wav',out='mix.wav',music=.037,duck=.58):
        """one continuous recording (vo.wav and voice.json from lips.py) on top; keeps whispers and shouts, only evens them a little"""
        V=json.load(open('voice.json'));N=s.N;a,sr=sf.read(voice);a=resample_poly(a,SR,sr);a=flt(a,'high',80);a=a+.10*flt(a,'high',3000);vo=np.zeros(N);n=min(N,len(a));vo[:n]=a[:n];on=np.zeros(N)
        for x,y in V:on[max(0,int((x-.1)*SR)):int((y+.1)*SR)]=1
        e=np.sqrt(flt(vo**2,'low',10).clip(1e-9));l=np.sqrt((vo[on>0]**2).mean());vo*=flt(np.clip(l/np.maximum(e,l*.35),.6,2.2)**.45,'low',12);vo*=.105/np.sqrt((vo[on>0]**2).mean())
        L=int(1.7*SR);ir=np.stack([s.rg.standard_normal(L)*np.exp(-np.arange(L)/SR*3.8) for _ in'ab'],1);ir=flt(ir,'low',5500);ir/=np.sqrt((ir**2).sum(0));wet=lambda x,k:x+k*np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
        mu=flt(wet(s.mu,.28)[:N],'high',35);fx=wet(s.fx,.12)[:N];lv=np.sqrt(flt((mu**2).mean(1),'low',.25).clip(1e-9));mu*=(np.sqrt((mu**2).mean())/np.maximum(lv,1e-3)).clip(.5,1.7)[:,None]**.5;mu*=music/max(1e-9,np.sqrt((mu**2).mean()))
        k=np.clip(flt(on,'low',2.5),0,1)[:,None];mu*=1-duck*k;fx*=.62*(1-.35*k);v2=np.stack([vo,vo],1);y=v2+mu+fx;y[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
        sf.write('raw.wav',y,SR,subtype='FLOAT');I=float(sp.run('ffmpeg -hide_banner -nostats -i raw.wav -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr.rsplit('I:',1)[1].split()[0])
        sp.run(f'ffmpeg -y -v error -i raw.wav -af "volume={-15-I}dB,alimiter=limit=0.84:attack=4:release=80:level=false" -ar 48000 {out}',shell=True,check=True)
        r=lambda z,a,b:20*np.log10(np.sqrt((z[int(a*SR):int(b*SR)]**2).mean())+1e-9);d=[(round(float(r(v2,a,b)-r(mu+fx,a,b)),1),a) for a,b in V];print('OK',out,'quietest margins (dB, at second):',sorted(d)[:5],'(keep above 10)')
