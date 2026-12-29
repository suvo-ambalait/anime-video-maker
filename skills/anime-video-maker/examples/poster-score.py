"""Music for poster-demo.js (15 s, no voice): night piano, sunset koto and drums, warm strings at the end.
SKILL=/path/to/skill python poster-score.py   ->  mix.wav"""
import os,sys,json;sys.path.insert(0,os.environ['SKILL']+'/scripts')
from score import Score
json.dump([],open('voice.json','w'))          # no dialogue
S=Score(15)
# night (0-5): soft piano arpeggio over pad, A minor - F - C - G
for at,ch in[(0,[57,60,64]),(1.25,[53,57,60]),(2.5,[48,52,55]),(3.75,[55,59,62])]:
    S.chord([ch[0]-12]+ch,at,1.3,.16,att=.6)
    for i,o in enumerate([0,1,2,1,2,1]):S.play('acoustic_grand_piano',ch[o]+12,at+i*.21,.9,.30-.04*(i%2),.25*(-1)**i)
for at,m in[(.4,88),(2.9,91)]:S.play('music_box',m,at,1.5,.10,.3,fx=True)
# sunset (5-10): koto, taiko, shakuhachi
S.sweep(5.0,.6,.025)
for i in range(10):
    at=5+i*.5;S.play('taiko_drum',[45,45,48,45][i%4],at,1.0,.55 if i%2==0 else .35)
    S.play('koto',[69,72,76,74,72,69,67,69,72,76][i],at+.25,.6,.32,.2*(-1)**i)
S.chord([45,52,57,60],5,2.5,.22,att=.3);S.chord([41,48,53,57],7.5,2.5,.24,att=.3)
for at,m,d in[(5.6,76,.8),(6.6,79,.5),(7.2,81,1.0),(8.6,79,.6),(9.2,76,.7)]:S.play('shakuhachi',m,at,d,.30,.1,.06,.5)
# autumn (10-15): warm strings, piano melody, rises to C major for the title
S.sweep(10.0,.5,.02)
for at,ch in[(10,[48,55,60,64]),(11.5,[45,52,57,60]),(13,[41,48,53,60,65])]:S.chord(ch,at,1.6 if at<13 else 2,.24,att=.4,rel=.9)
for at,m,d in[(10.2,72,.4),(10.6,76,.4),(11.0,79,.8),(11.7,77,.4),(12.1,76,.4),(12.5,72,.6),(13.1,74,.4),(13.5,76,1.2)]:S.play('acoustic_grand_piano',m,at,d,.34,.1)
for i,m in enumerate([84,88,91,96]):S.play('music_box',m,13.4+i*.09,1.4,.12,.3*(-1)**i,fx=True)
S.wind([0,5,6,9.5,10.5,15],[.004,.006,.012,.012,.004,.003])
S.mix('mix.wav',music=.07,duck=0)
