// 12 s example with both characters. Copy into a project folder and change it.
const A=require(process.env.ANIME_KIT||(process.env.SKILL||'..')+'/engine/anime.js');const {g,W,H,ss,mix}=A;
const V=JSON.parse(require('fs').readFileSync('voice.json'));
A.film({cuts:[0,3,5.6,7.2,8.7,12],scenes:[
 ({t,q,T,f})=>{A.bg('storm',t,.03+t*.02);if(t<.12||(t>.2&&t<.32))A.flash(.35);if(t<.4)A.lightning(980,-20,860,500,(f/2)|0);A.glow(880,300,500,'rgba(255,170,80,.3)');A.boyAt(430,420-t*4,.98+t*.02,-.03,{o:A.blink(t+1),brow:.8,m:'smirk',talk:A.talk(T,V[0]),t:q});A.rain(t)},
 ({t,q,T})=>{A.bg('storm',t+3,.12);A.girl.face(720,mix(350,340,t/2.6),1.16+t*.02,.04,q,A.blink(t+.4)*.98,A.talk(T,V[1]),0,.5,'#a9d8ff');A.rain(t)},
 ({t,q,f})=>{const k=ss(0,.25,t);A.split(()=>{A.speed(330,340,t,'#bfe6ff',70,320,.7);A.girl.face(300-120*(1-k),320,1.35,-.04,q,1,0,.6,1.2,'#9befff')},()=>{A.speed(980,340,t,'#ffd9a0',70,320,.7);A.boyAt(985+120*(1-k),300,1.22,.04,{o:1,brow:1.2,m:'smirk',t:q})});A.flash((t-1.45)*7)},
 ({t,q,T,f})=>{if(t>1&&t<1.17){A.impact(640,300,t);return false}if(t>=1.17){g.fillStyle='#123a7a';g.fillRect(0,0,W,H);A.burst(640,300,t-1.17,['#26304a','#ffc25a']);return}A.shake(f,14,()=>{A.bg('storm',t,.25);for(let i=0;i<4;i++)A.lightning([120,380,930,1190][i],-20,[330,470,800,960][i],760,(f/2|0)*7+i,undefined,7);A.glow(640,330,520,'rgba(255,180,80,.45)');A.boyAt(640,330,1.1+t*.25,-.05,{o:1,brow:1.3,m:'yell',t:q*2});A.speed(640,340,t,'#fff0c8',70,470,.7)})},
 ({t,q})=>{A.bg('dawn',t,.1-t*.015);A.fallingLights(t,60);g.save();g.translate(0,-6);A.roof('#34508a','#152449','#ffe9c4');A.girl.back(300,626,1.25,q,'#fff0cc');A.boy.back(470,626,1.34,q,'#fff0cc');g.restore();A.title('নীলা ও আরিয়ান',900,200,88,ss(.9,1.6,t));A.flash(1-t/.35);A.flash((t-2.8)/.45,'5,10,30')}]});
