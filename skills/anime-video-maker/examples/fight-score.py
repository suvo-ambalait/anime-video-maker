"""30 s fight score with hits on the action. Cuts: 0 3.6 6.8 9.8 13.0 16.0 19.4 22.4 25.6 30
SKILL=/path/to/skill python fight-score.py  ->  mix.wav"""
import os,sys,json;sys.path.insert(0,os.environ['SKILL']+'/scripts')
from score import Score
json.dump([],open('voice.json','w'))
S=Score(30,seed=9)
# calm before: wind, low strings, koto (0-6.8)
S.chord([38,45,50],0,6.6,.20,'string_ensemble_1',att=1.5,rel=1)
for i,m in enumerate([62,65,69,67,65,62,60,62]):S.play('koto',m,.4+i*.8,.7,.28,.25*(-1)**i)
for at,m,d in[(1.2,74,.9),(2.6,77,.6),(4.0,74,1.4)]:S.play('shakuhachi',m,at,d,.26,.1,.06,.5)
# drawing the sword (6.8-13): pulse rises
for i in range(16):
    at=6.8+i*.4;S.play('taiko_drum',45 if i%2==0 else 48,at,.8,.35+.025*i)
    S.play('cello',[38,38,41,38][i%4]+12,at,.3,.26,-.2,0,.1);S.play('contrabass',[38,38,41,38][i%4],at,.3,.28,0,0,.1)
S.sweep(10.3,.5,.03);S.chord([50,57,62,65],9.8,3.2,.24,'tremolo_strings',att=.2)
# the fight (13-25.6): fast drums, hits on every action
for i in range(50):
    at=13+i*.25
    if i%4==0:S.play('taiko_drum',41,at,.9,.75)
    elif i%2==0:S.play('taiko_drum',48,at,.5,.45,.3)
    else:S.play('taiko_drum',52,at,.3,.25,-.3)
    S.play('cello',[38,41,43,41][(i//2)%4]+12,at,.2,.28,-.2,0,.08)
for at,ch in[(13,[50,53,57]),(16,[48,52,55]),(19.4,[46,50,53]),(22.4,[45,49,52])]:S.chord(ch,at,3,.26,'string_ensemble_1',att=.08,rel=.5)
for at,m,d in[(13.4,74,.4),(14.0,77,.4),(14.6,81,.8),(16.4,79,.4),(17.0,77,.4),(17.6,74,.9),(19.8,82,.5),(20.4,81,.5),(22.8,81,.4),(23.3,85,1.2)]:S.play('french_horn',m-12,at,d,.24,.2,.05,.3)
for at in[13.6,16.5,19.9]:S.sweep(at,.45,.034)
S.thunder(20.4,.07);S.thunder(23.0,.06)
for at in[20.4,23.0]:
    for j,m in enumerate([86,93,98]):S.play('music_box',m,at+j*.03,.6,.16,.3*(-1)**j,fx=True)
S.play('taiko_drum',36,20.4,2,1.0);S.play('taiko_drum',36,23.0,2,1.0)
# after: open D major, calm (25.6-30)
S.chord([38,50,57,62,66],25.6,4,.30,att=.3,rel=1.2);S.play('taiko_drum',41,25.6,2.4,.8)
for i,m in enumerate([62,66,69,74,78]):S.play('koto',m,25.8+i*.14,2,.32,-.3+.15*i)
for at,m,d in[(26.6,78,.6),(27.3,81,.5),(27.9,86,1.6)]:S.play('shakuhachi',m,at,d,.32,.1,.05,.7)
S.wind([0,6.8,13,25.6,30],[.008,.010,.014,.007,.004])
S.mix('mix.wav',music=.075,duck=0)
