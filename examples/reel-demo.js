// 9:16 demo, 12 s, four shots. Works without a voice; with env.json (scripts/lips.py) the lips follow the recording.
//   node reel-demo.js still 1,4,7,10      node reel-demo.js render film.mp4
const S=require((process.env.SKILL||require('path').join(__dirname,'..'))+'/engine/scenes.js');
const {A,g,fig,put,cam,tint,vig,big,pop,rays,shake,flash,street,room,bed,ringing,chat,mouth,sweat,spiky}=S,{sin}=Math;
A.film({cuts:[0,2.6,4.6,8.2,12],scenes:[
 ({t,T,q})=>{bed(t,T,q);for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;g.globalAlpha=1-p;big('z',270+p*150+i*10,520-p*260,60+p*50,1,'#fff',0);g.globalAlpha=1}vig(.45,700)},
 ({t,T})=>ringing(t,T,'রাজু','raju'),
 ({t,T,q,f})=>{shake(f,5,()=>{put(street(),1.25,0,-30);tint('#f2b08a',.3);fig(96,300,.8,{who:'goon1',t:q,wind:.2,eye:A.blink(T+1),brow:.8,smirk:1,look:4});fig(640,280,.84,{who:'rony',t:q+3,wind:.2,eye:A.blink(T+1.9),brow:.85,smirk:1,look:-4});fig(388,190,1.24,{who:'raju',t:q+1,wind:.4,eye:A.blink(T+2),phone:1,brow:1.1,talk:mouth(T,4.7,8)});rays(f,380,480,'#fff3cf',.4,380)});vig(.4);big('ছাতা কই?!',360,880,104,pop(t,.6),'#ff5a4a')},
 ({t,T,q})=>{put(room(),1.35,-20,30);tint('#ffdcae',.3);fig(372,110,1.4,{who:'saju',t:q,wind:.25,eye:A.blink(T+.7),phone:1,brow:-1,smile:.8,talk:mouth(T,8.4,11.4)});big('আমার কাছে!',360,880,104,pop(t,1),'#ffd24a')}]});
