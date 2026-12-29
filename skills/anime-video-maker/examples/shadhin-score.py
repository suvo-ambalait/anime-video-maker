import os,sys;sys.path.insert(0,os.environ['SKILL']+'/scripts')
from score import Score
S=Score(15)
# home: slow river tune in D, plucked strings under a bamboo flute
for at,b_,ns in[(0,38,[62,66,69]),(1.75,43,[59,62,67]),(3.5,47,[62,66,71]),(5.25,45,[61,64,69])]:
    S.chord([b_]+ns,at,1.7,.20);S.play('contrabass',b_,at,1.6,.30,0,.05)
    for i,o in enumerate([0,1,2,1,2,1]):S.play('acoustic_guitar_nylon',[ns[0],ns[1],ns[2]][o]+(0),at+i*.29,1.2,.34-.03*(i%2),.25*(-1)**i)
for at,m,d,v in[(.1,74,.5,.36),(.55,76,.3,.32),(2.75,78,.75,.34),(3.35,76,.35,.3),(6.55,81,.5,.3)]:S.play('shakuhachi',m,at,d,v,.15,.06,.5)
for at,m in[(2.8,74),(3.1,69),(6.6,73),(6.8,76)]:S.play('sitar',m,at,1.2,.26,-.35)
# threat
S.chord([38,45,50,53],6.95,2.6,.34,'string_ensemble_1',.25,.4)
for i in range(18):S.play('tremolo_strings',[62,65][i//9],7.05+i*.145,.2,.10,.3)
for at,v in[(7.0,.9),(8.35,.55),(8.6,.7),(9.35,.6),(9.5,.75)]:S.play('taiko_drum',45,at,1.4,v)
# he stands up: drums and low strings
for i in range(11):
    at=9.7+i*.2625;r=[38,38,41,38,38,43,38,38,41,43,45][i];S.play('cello',r+12,at,.2,.34,-.2,0,.12);S.play('contrabass',r,at,.2,.34,0,0,.12)
    if i%2==0:S.play('taiko_drum',43,at,.9,.62)
    elif i%4==3:S.play('taiko_drum',50,at,.6,.42,.3)
S.chord([50,57,62,65],9.7,1.35,.26,att=.12);S.chord([53,57,60,65],11.05,1.4,.30,att=.12)
for at,m,d in[(9.95,74,.9),(11.05,77,.6),(11.7,79,.45),(12.15,81,.35)]:S.play('french_horn',m-12,at,d,.24,.2,.05,.3)
# sunset: opens into D major, tune comes back
S.chord([38,50,57,62,66],12.6,2.3,.32,att=.06,rel=.8);S.play('taiko_drum',41,12.6,2.4,1.0)
for i,m in enumerate([62,66,69,74,78]):S.play('acoustic_guitar_nylon',m,12.75+i*.11,2,.36,-.3+.15*i)
for at,m,d in[(12.9,81,.55),(13.4,78,.35),(13.75,74,1.0)]:S.play('shakuhachi',m,at,d,.40,.1,.05,.6)
S.wind([0,6.9,7.4,9.5,12.4,12.9,15],[.0045,.0045,.0215,.017,.02,.0065,.006]);S.thunder(6.98);S.sweep(10.0,.45,.022);S.sweep(12.6,.8,.034)
for i,m in enumerate([86,90,93,98]):S.play('music_box',m,10.35+i*.07,1.2,.13,.3*(-1)**i,fx=True)
S.mix('mix.wav')
