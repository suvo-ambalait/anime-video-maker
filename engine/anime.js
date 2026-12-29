// Anime drawing kit: characters, backgrounds, effects and a film runner. See ../references/engine.md
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const {createCanvas,GlobalFonts}=require(require.resolve('@napi-rs/canvas',{paths:[process.cwd(),__dirname]}));
GlobalFonts.registerFromPath(path.join(__dirname,'../fonts/NotoSansBengali-Bold.ttf'),'Bn');
const [W,H]=(process.env.ANIME_SIZE||'1280x720').split('x').map(Number),FPS=+(process.env.ANIME_FPS||24),TAU=Math.PI*2,{sin,cos,PI,min,max,abs}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const layer=(w,h,f)=>{const c=createCanvas(w,h);f(c.getContext('2d'));return c};
const cv=createCanvas(W,H),g=cv.getContext('2d');
function lg(c,x0,y0,x1,y1,...s){const q=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([a,b])=>q.addColorStop(a,b));return q}
function rg(c,x,y,r,...s){const q=c.createRadialGradient(x,y,0,x,y,r);s.forEach(([a,b])=>q.addColorStop(a,b));return q}
function glow(x,y,r,col,a=1){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.fillStyle=rg(g,x,y,r,[0,col],[1,'rgba(0,0,0,0)']);g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function smooth(c,p){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const l=p[p.length-1];c.lineTo(l[0],l[1])}
// flowing lock of hair or cloth
function rib(x,y,ang,len,w,t,ph,fill,o={}){const n=16,amp=o.amp??.45,L=[],R=[];let a,px=x,py=y;for(let i=0;i<=n;i++){const s=i/n;a=ang+(o.curl||0)*s+amp*s*sin(t*(o.f||5)-s*4+ph);const ww=o.cloth?w*(.75+.35*s):w*Math.pow(1-s,.75)*(.75+.7*s);L.push([px-sin(a)*ww/2,py+cos(a)*ww/2]);R.push([px+sin(a)*ww/2,py-cos(a)*ww/2]);px+=cos(a)*len/n;py+=sin(a)*len/n}
 smooth(g,L.concat(R.reverse()));g.closePath();g.fillStyle=fill;g.fill();if(o.line){g.strokeStyle=o.line;g.lineWidth=o.lw||2;g.lineJoin='round';g.stroke()}
 if(o.rim){smooth(g,o.rimL?L:R.reverse());g.strokeStyle=o.rim;g.lineWidth=o.rw||2;g.stroke()}}
// ---- painted backgrounds
function cloudBank(seed,w,h,base,cols,scale){return layer(w,h,c=>{const r=rng(seed),B=[];for(let k=0;k<9;k++){const cx=r()*w,pk=(.35+r()*.65)*scale;for(let i=0;i<46;i++){const u=r()*2-1,v=r();B.push([cx+u*230*(1-v*.55),base-v*210*pk*(1-u*u*.6),(26+r()*52)*(1-v*.35)])}}
 c.fillStyle=cols[0];B.forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],0,TAU);c.fill()});c.fillRect(0,base,w,h);
 c.globalCompositeOperation='source-atop';
 for(let k=1;k<cols.length;k++){c.fillStyle=cols[k];B.forEach(b=>{c.beginPath();c.arc(b[0]+k*b[2]*.2,b[1]-k*b[2]*.24,b[2]*(1-.2*k),0,TAU);c.fill()})}
 c.fillStyle=lg(c,0,base-60,0,h,[0,'rgba(0,0,0,0)'],[1,cols[0]]);c.fillRect(0,0,w,h)})}
function city(seed,w,h,col,win,top,bw){return layer(w,h,c=>{const r=rng(seed);let x=-20;while(x<w){const b=bw*(.6+r()*.9),t=top+r()*(h-top)*.55;c.fillStyle=col;c.fillRect(x,t,b,h);if(r()<.4)c.fillRect(x+b*.45,t-24-r()*30,3,60);if(r()<.4)c.fillRect(x+b*.2,t-12,b*.35,14);
 for(let yy=t+12;yy<h;yy+=13)for(let xx=x+7;xx<x+b-9;xx+=11)if(r()<.3){c.fillStyle=win[(r()*win.length)|0];c.globalAlpha=.4+r()*.6;c.fillRect(xx,yy,5,6);c.globalAlpha=1}x+=b+r()*7}})}
const stars=(()=>{const r=rng(5);return Array.from({length:260},()=>[r()*1500,r()*520,.5+r()*1.5,r()*9])})();
function world(o){return{sky:layer(1500,900,c=>{c.fillStyle=lg(c,0,0,0,760,...o.sky);c.fillRect(0,0,1500,900)}),far:cloudBank(o.seed||11,1600,760,560,o.far,1.25),near:cloudBank((o.seed||11)+12,1700,760,650,o.near,.9),
 c1:o.land=='hills'?hills(3,1600,720,o.c1,470,120):city(3,1600,720,o.c1,o.win,470,60),c2:o.land=='hills'?hills(9,1700,720,o.c2,560,80):city(9,1700,720,o.c2,o.win,520,95),stars:o.stars??1}}
function hills(seed,w,h,col,top,amp){return layer(w,h,c=>{const r=rng(seed),a=r()*9,b=r()*9;const y=x=>top+amp*.5*sin(x/210+a)+amp*.3*sin(x/83+b);c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,y(x));c.lineTo(w,h);c.fill();for(let x=0;x<w;x+=9+r()*16){const s=9+r()*18;c.beginPath();c.moveTo(x-s*.45,y(x)+5);c.lineTo(x,y(x)-s*1.5);c.lineTo(x+s*.45,y(x)+5);c.fill()}})}
const PRE={dusk:{sky:[[0,'#141a4d'],[.32,'#3b2f7d'],[.58,'#a8468e'],[.78,'#f0735f'],[1,'#ffc27a']],far:['#6b3a86','#b2558f','#ee8a7c','#ffc99a'],near:['#4a2c74','#8a4189','#d86a80'],c1:'#4b2a68',c2:'#241a47',win:['#ffd98f','#ffb35c','#8fd6ff'],stars:1},
 dawn:{sky:[[0,'#0c1f5c'],[.4,'#2a5fb0'],[.7,'#79b8e0'],[1,'#ffe3bd']],far:['#5f86c4','#96b9e2','#cfe2f5','#fff4e4'],near:['#476cab','#7ba4d6','#b9d6f0'],c1:'#4569a3',c2:'#1c2f5f',win:['#ffe2a0','#ffc870','#a6e0ff'],stars:.5},
 day:{sky:[[0,'#1f6fd0'],[.5,'#57aeea'],[1,'#d4f0fa']],far:['#8fb9e0','#c3def2','#eef7fd','#ffffff'],near:['#78a8d6','#b4d5ee','#f2f9fd'],c1:'#7fa6cf',c2:'#3f648f',win:['#dff2ff','#b9defa'],stars:0},
 night:{sky:[[0,'#060a24'],[.5,'#121d52'],[1,'#33498f']],far:['#1c2758','#293a78','#3c5298','#5871b8'],near:['#121b45','#1f2d66','#30458a'],c1:'#18214f',c2:'#0b1030',win:['#ffd98f','#ffc46b','#9fdcff'],stars:1},
 storm:{sky:[[0,'#0b1020'],[.5,'#26324d'],[1,'#5d7387']],far:['#1d2538','#2f3b52','#46566e','#61738a'],near:['#141a2a','#222c40','#364458'],c1:'#1a2236',c2:'#0c111f',win:['#ffd98f','#ffb35c'],stars:0},
 sakura:{sky:[[0,'#7aa7e8'],[.5,'#c3c4f0'],[1,'#ffdfe6']],far:['#d59ac0','#eebbd2','#fbdbe6','#fff4f6'],near:['#c07fae','#e0a3c4','#f7cbdc'],c1:'#a987bd',c2:'#6d5591',win:['#fff'],land:'hills',stars:0}};
const WC={};const W_=(n,o)=>{const k=n+JSON.stringify(o||0);return WC[k]=WC[k]||world({...PRE[n],...o})};
function bg(S,t=0,z=0,night){if(typeof S=='string')S=W_(S);night??=S.stars;const W=1280,H=720,k0=max(cv.width/W,cv.height/H);g.save();g.translate(cv.width/2,cv.height/2);g.scale(k0,k0);g.translate(-W/2,-H/2);g.drawImage(S.sky,-60,0,1400,840);g.fillStyle='#fff';for(const s of stars){g.globalAlpha=(.35+.5*abs(sin(t*2+s[3])))*cl(1-s[1]/430)*night;g.beginPath();g.arc(s[0]-100,s[1]*.8,s[2],0,TAU);g.fill()}g.globalAlpha=1;
 const L=(im,sp,k,y)=>{g.save();g.translate(W/2,H/2);g.scale(1+z*k,1+z*k);g.drawImage(im,-W/2-120-t*sp,-H/2+y);g.restore()};
 L(S.far,7,.25,-20);L(S.near,12,.45,20);L(S.c1,2,.6,30);L(S.c2,3,.9,55);g.restore()}
function meteor(x,y,r,t,a=.62){g.save();g.translate(x,y);g.rotate(-a);const q=rng(4);
 [['rgba(190,35,60,.55)',1.9,9],['rgba(255,95,45,.8)',1.5,6.5],['rgba(255,190,80,.95)',1.2,4.4]].forEach(([c,k,l],j)=>{g.fillStyle=c;g.beginPath();g.moveTo(-r*k*.55,0);g.bezierCurveTo(-r*k*.6,r*k*.75,r*.3,r*k*.72,r*1.1,r*k*.5);
 for(let i=0;i<6;i++){const yy=mix(.5,-.5,i/5)*r*k,e=r*l*(.55+.45*abs(sin(t*17+i*2.1+j)));g.quadraticCurveTo(r*l*.4,yy*.8,e*(1-abs(i-2.5)*.17),yy*.32);if(i<5)g.quadraticCurveTo(r*l*.35,yy*.6,r*1.3,mix(.5,-.5,(i+.5)/5)*r*k*.8)}
 g.bezierCurveTo(r*.3,-r*k*.72,-r*k*.6,-r*k*.75,-r*k*.55,0);g.fill()});
 const P=Array.from({length:13},(_,i)=>{const rr=r*(.82+q()*.25);return[cos(i/13*TAU)*rr,sin(i/13*TAU)*rr]});g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle='#3a1830';g.fill();g.save();g.clip();
 g.fillStyle='#6e2838';g.beginPath();g.ellipse(-r*.45,r*.1,r*.75,r*.95,0,0,TAU);g.fill();g.fillStyle='#b8443c';g.beginPath();g.ellipse(-r*.8,r*.1,r*.5,r*.9,0,0,TAU);g.fill();
 g.strokeStyle='#ffc35a';g.lineWidth=max(1.5,r*.035);for(let i=0;i<8;i++){let px=(q()*2-1)*r,py=(q()*2-1)*r;g.beginPath();g.moveTo(px,py);for(let k=0;k<4;k++){px+=(q()-.5)*r*.6;py+=(q()-.5)*r*.6;g.lineTo(px,py)}g.stroke()}g.restore();g.restore();glow(x,y,r*3.4,'rgba(255,110,50,.55)')}
// ---- girl from behind, feet at 0,0, about 300 tall
const G={hair:'#27418f',hairD:'#17255e',hairM:'#203579',hairL:'#6f9df0',hairB:'#3f63c4',cloth:'#2b3270',clothD:'#1c2150',clothM:'#262c62',clothL:'#343c80',scarf:'#e23a55',scarfD:'#a81f3c',eye0:'#14296e',eye1:'#1f78d6',eye2:'#4fd8ff',eye3:'#c9fbff',star:'#ffd35c',skin:'#ffe0cf',skinD:'#f0ac9f'};
function limb(p,w0,w1,c){const n=p.length;g.fillStyle=c;for(let i=0;i<n-1;i++){const[a,b]=[p[i],p[i+1]],wa=mix(w0,w1,i/(n-1))/2,wb=mix(w0,w1,(i+1)/(n-1))/2,an=Math.atan2(b[1]-a[1],b[0]-a[0]),s=sin(an),k=cos(an);g.beginPath();g.moveTo(a[0]-s*wa,a[1]+k*wa);g.lineTo(b[0]-s*wb,b[1]+k*wb);g.arc(b[0],b[1],wb,an+PI/2,an-PI/2,true);g.lineTo(a[0]+s*wa,a[1]-k*wa);g.arc(a[0],a[1],wa,an-PI/2,an-PI*1.5,true);g.fill()}}
function back(x,y,s,t,rim){g.save();g.translate(x,y);g.scale(s,s);
 rib(4,-222,.02,215,20,t,1,G.scarfD,{cloth:1,amp:.5,f:6});
 limb([[-11,-122],[-14,-62],[-15,-8]],24,14,'#171a3c');limb([[12,-122],[17,-62],[20,-8]],24,14,'#1d2147');
 g.fillStyle='#0f1130';g.beginPath();g.roundRect(-26,-34,22,36,6);g.roundRect(10,-34,22,36,6);g.fill();
 g.fillStyle='#e9e3ef';g.beginPath();g.moveTo(-20,-150);g.lineTo(21,-150);g.quadraticCurveTo(38+4*sin(t*6),-118,40+7*sin(t*6),-102);g.lineTo(-31,-102);g.closePath();g.fill();g.fillStyle='#a79cc4';g.beginPath();g.moveTo(-20,-150);g.lineTo(-2,-150);g.lineTo(-8,-102);g.lineTo(-31,-102);g.fill();
 limb([[-28,-206],[-40,-168],[-37,-128]],17,11,G.clothM);limb([[28,-206],[39,-168],[35,-128]],17,11,G.clothL);
 g.fillStyle=G.cloth;g.beginPath();g.moveTo(-32,-212);g.quadraticCurveTo(0,-226,32,-212);g.quadraticCurveTo(29,-172,23,-146);g.lineTo(-22,-146);g.quadraticCurveTo(-29,-172,-32,-212);g.fill();
 g.strokeStyle=rim;g.lineWidth=2.4;g.beginPath();g.moveTo(33,-210);g.lineTo(45,-168);g.lineTo(41,-130);g.moveTo(29,-98);g.lineTo(25,-60);g.lineTo(27,-36);g.stroke();
 for(let i=0;i<9;i++)rib(-16+i*4,-262+i*3,.62-i*.05,150+((i*37)%50),25,t,i*.5,i%3?G.hair:G.hairD,{amp:.4,f:5.5,rim:i<2?rim:null,rimL:0});
 g.fillStyle=G.scarf;g.beginPath();g.ellipse(0,-218,25,11,0,0,TAU);g.fill();
 g.fillStyle=G.hair;g.beginPath();g.ellipse(0,-258,30,34,0,0,TAU);g.fill();g.fillStyle=G.hairB;g.beginPath();g.ellipse(8,-272,17,9,.35,0,TAU);g.fill();
 for(let i=0;i<5;i++)rib(-22+i*11,-246,1.35-i*.12,58,17,t,i,i%2?G.hairD:G.hair,{amp:.3});
 g.strokeStyle=rim;g.lineWidth=2.6;g.beginPath();g.arc(0,-258,32,-1.2,.35);g.stroke();
 rib(8,-216,-.1,190,21,t,0,G.scarf,{cloth:1,amp:.5,f:6,rim:'#ff9a86',rw:2});g.restore()}
function roof(c1,c2,rim){const W=max(cv.width,1280);g.fillStyle=c1;g.fillRect(0,622,W,100);g.fillStyle=c2;g.fillRect(0,640,W,90);g.fillStyle=rim;g.fillRect(0,620,W,3);g.strokeStyle=c2;g.lineWidth=5;for(let x=620;x<W+80;x+=88){g.beginPath();g.moveTo(x,622);g.lineTo(x,560);g.stroke()}g.lineWidth=6;g.beginPath();g.moveTo(620,560);g.lineTo(W,560);g.moveTo(620,592);g.lineTo(W,592);g.stroke();g.strokeStyle=rim;g.lineWidth=2;g.beginPath();g.moveTo(620,557);g.lineTo(W,557);g.stroke()}
// ---- face
function eye(s,o,gl,look=0){g.save();g.scale(s,1);
 const lid=()=>{g.moveTo(-35,10);g.bezierCurveTo(-27,-36*o+8*(1-o),14,-52*o+10*(1-o),41,-8+16*(1-o))};
 if(o>.08){g.beginPath();lid();g.bezierCurveTo(42,20*o,24,42*o,2,41*o);g.bezierCurveTo(-16,41*o,-30,30*o,-35,10);g.fillStyle='#f7f6ff';g.fill();g.save();g.clip();
 const ix=2+look*s;g.fillStyle='#101a4a';g.beginPath();g.ellipse(ix,1,28,38,0,0,TAU);g.fill();g.fillStyle=lg(g,0,-36,0,38,[0,G.eye0],[.45,G.eye1],[.8,G.eye2],[1,G.eye3]);g.beginPath();g.ellipse(ix,1,25,35,0,0,TAU);g.fill();
 g.fillStyle='#0b1238';g.beginPath();g.ellipse(ix,0,10,16,0,0,TAU);g.fill();g.fillStyle='rgba(190,250,255,.75)';g.beginPath();g.ellipse(ix,24,15,8,0,0,TAU);g.fill();
 g.fillStyle='rgba(40,40,100,.42)';g.fillRect(-40,-50,90,34);g.restore();
 g.fillStyle='#fff';g.beginPath();g.ellipse(ix-9*s,-15*o,9,11*o,-.3,0,TAU);g.ellipse(ix+11*s,14*o,4.5,5*o,0,0,TAU);g.fill();
 if(gl>0){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=gl;g.fillStyle=rg(g,ix,4,70,[0,'rgba(90,220,255,.75)'],[1,'rgba(0,0,0,0)']);g.fillRect(-90,-80,180,170);g.restore()}
 g.strokeStyle='#5a3350';g.lineWidth=2.4;g.beginPath();g.moveTo(34,24*o);g.quadraticCurveTo(20,42*o,0,42*o);g.stroke();
 g.strokeStyle='#a8606a';g.lineWidth=2;g.beginPath();g.moveTo(-26,-34*o);g.quadraticCurveTo(8,-60*o,38,-26*o);g.stroke()}
 g.fillStyle='#15123a';g.beginPath();if(o>.08){lid();g.lineTo(52,-20);g.quadraticCurveTo(42,-26*o-6,30,-34*o);g.bezierCurveTo(12,-52*o,-22,-42*o,-35,10)}else{g.moveTo(-36,8);g.quadraticCurveTo(2,34,44,6);g.lineTo(54,8);g.quadraticCurveTo(4,46,-36,8)}g.fill();g.restore()}
function face(cx,cy,sc,rot,t,o,mouth,gl,brow,rimc){g.save();g.translate(cx,cy);g.rotate(rot);g.scale(sc,sc);const ln='#141338',w=sin(t*5)*5;
 for(let i=0;i<15;i++)rib(-120+i*17,-120+((i*53)%150),.12+(i%5)*.13,430+((i*71)%150),64,t,i*.6,i%3==0?G.hairD:i%3==1?G.hair:G.hairM,{amp:.35,f:4.5,line:ln,lw:2.4});
 // neck, clothes
 g.fillStyle='#f3bfae';g.beginPath();g.moveTo(-50,130);g.lineTo(-56,270);g.lineTo(62,270);g.lineTo(52,130);g.fill();g.fillStyle='#c97f8e';g.beginPath();g.moveTo(-50,140);g.lineTo(-53,205);g.quadraticCurveTo(10,262,55,190);g.lineTo(52,130);g.fill();
 g.fillStyle=G.cloth;g.strokeStyle=ln;g.lineWidth=4;g.beginPath();g.moveTo(-60,250);g.quadraticCurveTo(-210,280,-290,350);g.lineTo(-330,1500);g.lineTo(330,1500);g.lineTo(290,350);g.quadraticCurveTo(210,280,60,250);g.closePath();g.fill();g.stroke();
 g.fillStyle=G.clothD;g.beginPath();g.moveTo(-60,255);g.quadraticCurveTo(-210,280,-290,350);g.lineTo(-330,1500);g.lineTo(-150,1500);g.lineTo(-150,620);g.quadraticCurveTo(-190,400,-60,255);g.fill();
 rib(70,262,.05,520,74,t,2,G.scarfD,{cloth:1,amp:.4,f:5,line:ln,lw:3});
 g.fillStyle=G.scarf;g.beginPath();g.moveTo(-104,222);g.bezierCurveTo(-60,262,60,262,106,216);g.bezierCurveTo(136,250,128,300,90,322);g.bezierCurveTo(30,352,-60,346,-106,312);g.bezierCurveTo(-134,290,-126,244,-104,222);g.fill();g.stroke();
 g.fillStyle=G.scarfD;g.beginPath();g.moveTo(-108,300);g.bezierCurveTo(-60,322,40,322,112,276);g.bezierCurveTo(108,322,20,344,-40,338);g.bezierCurveTo(-80,332,-108,318,-108,300);g.fill();g.strokeStyle='#7c1530';g.lineWidth=3;g.beginPath();g.moveTo(-70,262);g.quadraticCurveTo(0,290,84,254);g.stroke();
 // face
 const fp=()=>{g.beginPath();g.moveTo(-146,-90);g.bezierCurveTo(-156,20,-146,84,-104,132);g.bezierCurveTo(-70,170,-28,202,0,204);g.bezierCurveTo(28,202,70,170,104,132);g.bezierCurveTo(146,84,156,20,146,-90);g.closePath()};
 fp();g.fillStyle=G.skin;g.fill();g.save();g.clip();g.fillStyle=G.skinD;g.beginPath();g.moveTo(-170,-90);g.lineTo(-122,-20);g.bezierCurveTo(-128,60,-90,130,-14,208);g.lineTo(-190,220);g.fill();
 const bangs=dy=>{const T=[[-150,64],[-116,-34],[-88,44],[-50,-58],[-26,36],[10,-66],[42,34],[72,-50],[96,46],[120,-30],[150,64]];g.moveTo(-190,-10+dy);T.forEach((p,i)=>{const tip=i%2==0,x=p[0]+(tip?w*.9:0),y=p[1]+dy;const q=T[i-1]||[-190,0];g.quadraticCurveTo(tip?x-3:q[0]+8,tip?y-46:p[1]+34+dy,x,y)});g.lineTo(190,-10+dy)};
 g.fillStyle='#e79a96';g.beginPath();bangs(17);g.lineTo(190,-260);g.lineTo(-190,-260);g.fill();
 g.fillStyle='rgba(255,110,120,.28)';g.beginPath();g.ellipse(-88,104,30,13,0,0,TAU);g.ellipse(88,104,30,13,0,0,TAU);g.fill();
 g.fillStyle='#fff2e4';g.beginPath();g.moveTo(146,-10);g.quadraticCurveTo(140,84,100,136);g.lineTo(116,136);g.lineTo(170,20);g.fill();g.restore();
 fp();g.strokeStyle=ln;g.lineWidth=3.6;g.stroke();
 g.save();g.translate(-73,56);eye(-1,o,gl);g.restore();g.save();g.translate(73,56);eye(1,o,gl);g.restore();
 g.strokeStyle='#c4787c';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(3,102);g.lineTo(-4,113);g.lineTo(3,115);g.stroke();
 const m=mouth;g.strokeStyle='#8a3547';g.lineWidth=3.4;if(m>.08){g.fillStyle='#8c2740';g.beginPath();g.moveTo(-22,148);g.quadraticCurveTo(0,143,22,148);g.quadraticCurveTo(14,152+30*m,0,152+30*m);g.quadraticCurveTo(-14,152+30*m,-22,148);g.fill();g.stroke();g.save();g.clip();g.fillStyle='#fff';g.fillRect(-18,144,36,6);g.fillStyle='#f0788a';g.beginPath();g.ellipse(0,156+28*m,13,9,0,0,TAU);g.fill();g.restore()}else{g.beginPath();g.moveTo(-17,151);g.quadraticCurveTo(0,156,17,150);g.stroke()}
 g.lineCap='butt';
 // hair front
 const R=8+w;const hair=()=>{g.beginPath();g.moveTo(-150+w,64);g.quadraticCurveTo(-150,120,-166+R,232);g.bezierCurveTo(-232,120,-240,-268,0,-272);g.bezierCurveTo(240,-268,226,110,182+R,238);g.quadraticCurveTo(152,120,150+w,64);
 g.quadraticCurveTo(146,14,120,-30);[[96,46,72,-50],[42,34,10,-66],[-26,36,-50,-58],[-88,44,-116,-34]].forEach(([x,y,a,b])=>{g.quadraticCurveTo(x+16,y-24,x+w*.9,y);g.quadraticCurveTo(x-10,y-46,a,b)});g.quadraticCurveTo(-140,10,-150+w,64);g.closePath()};hair();
 g.fillStyle=G.hair;g.fill();g.save();g.clip();g.fillStyle=G.hairD;g.beginPath();g.moveTo(-240,-300);g.lineTo(-120,-190);g.bezierCurveTo(-190,-60,-150,40,-140,260);g.lineTo(-260,260);g.fill();
 g.strokeStyle=G.hairD;g.lineWidth=5;[[-116,-34,-60,-240],[-50,-58,-24,-250],[10,-66,6,-250],[72,-50,36,-245],[120,-30,74,-225]].forEach(([a,b,c,d])=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a*1.06,-150,c,d);g.stroke()});
 g.fillStyle=G.hairL;g.beginPath();g.moveTo(-128,-128);for(let i=0;i<=12;i++){const x=-128+i*22;g.lineTo(x,-148-34*cos((x-10)/130)+(i%2?4:-20)*sin((i+.4)/12.8*PI))}for(let i=12;i>=0;i--){const x=-128+i*22;g.lineTo(x,-148-34*cos((x-10)/130)+(i%2?38:10)*sin((i+.4)/12.8*PI))}g.closePath();g.fill();
 g.strokeStyle=rimc;g.lineWidth=20;g.beginPath();g.moveTo(60,-268);g.bezierCurveTo(240,-230,226,110,190+R,238);g.stroke();g.restore();hair();
 g.strokeStyle=ln;g.lineWidth=4;g.stroke();
 g.fillStyle=G.star;g.strokeStyle=ln;g.lineWidth=3;g.save();g.translate(-128,-70);g.rotate(.2);g.beginPath();for(let i=0;i<10;i++){const r=i%2?11:25,a=i/10*TAU-PI/2;g.lineTo(cos(a)*r,sin(a)*r)}g.closePath();g.fill();g.stroke();g.restore();
 g.fillStyle='#15123a';for(const s of[-1,1]){g.save();g.translate(73*s,-14+brow*9);g.scale(s,1);g.rotate(-.04+brow*.24);g.globalAlpha=.85;g.beginPath();g.moveTo(-36,6);g.quadraticCurveTo(4,-14,46,-1);g.quadraticCurveTo(4,-5,-36,14);g.fill();g.restore()}
 g.restore()}
function speed(cx,cy,t,col,n,r0,al){const r=rng(((t*12)|0)*77+3);g.save();g.globalAlpha=al;g.fillStyle=col;for(let i=0;i<n;i++){const a=r()*TAU,d=r0*(.8+r()*.6),w=.004+r()*.013;g.beginPath();g.moveTo(cx+cos(a)*d,cy+sin(a)*d*.62);g.lineTo(cx+cos(a-w)*1500,cy+sin(a-w)*1500);g.lineTo(cx+cos(a+w)*1500,cy+sin(a+w)*1500);g.fill()}g.restore()}
function parts(seed,n,t,f){const r=rng(seed);for(let i=0;i<n;i++)f(r(),r(),r(),r(),i,t)}
// flying girl: local up = travel direction
function fly(x,y,s,rot,t,sw){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);const rim='#7eeaff';
 for(let i=0;i<8;i++)rib(-12+i*3.4,-92,1.35+i*.06,190+((i*41)%60),27,t,i*.5,i%3?G.hair:G.hairD,{amp:.32,f:9,rim:i==0?rim:null});
 rib(-6,-62,1.75,270,24,t,0,G.scarfD,{cloth:1,amp:.4,f:9});
 limb([[-10,36],[-30,84],[-12,140]],27,13,'#171a3c');limb([[12,36],[30,74],[52,116]],27,13,'#232855');limb([[-12,132],[-4,164]],17,15,'#0f1130');limb([[50,112],[64,140]],17,15,'#0f1130');
 g.fillStyle='#e9e3ef';g.beginPath();g.moveTo(-20,4);g.lineTo(20,4);g.quadraticCurveTo(38,34,44,52);g.lineTo(20,46);g.lineTo(-6,56);g.lineTo(-38,48);g.closePath();g.fill();
 limb([[-26,-50],[-54,-20],[-62,22]],19,12,G.clothM);limb([[-62,22],[-62,30]],13,12,'#f3bfae');
 g.fillStyle=G.cloth;g.beginPath();g.moveTo(-32,-56);g.quadraticCurveTo(0,-70,32,-56);g.lineTo(22,8);g.lineTo(-22,8);g.fill();
 g.save();g.translate(28,-52);g.rotate(sw);limb([[0,0],[14,-34],[10,-72]],19,12,G.clothL);limb([[10,-74],[10,-82]],13,12,G.skin);
 g.fillStyle='#d9b45a';g.fillRect(-6,-94,32,6);g.globalCompositeOperation='lighter';g.fillStyle='rgba(60,190,255,.45)';g.beginPath();g.moveTo(-6,-92);g.lineTo(2,-290);g.lineTo(12,-320);g.lineTo(26,-92);g.fill();g.globalCompositeOperation='source-over';g.fillStyle='#eaffff';g.beginPath();g.moveTo(4,-94);g.lineTo(8,-280);g.lineTo(12,-304);g.lineTo(17,-94);g.fill();g.restore();
 g.fillStyle=G.scarf;g.beginPath();g.ellipse(0,-64,26,12,0,0,TAU);g.fill();g.fillStyle=G.hair;g.beginPath();g.ellipse(2,-100,31,34,0,0,TAU);g.fill();g.fillStyle=G.hairL;g.beginPath();g.ellipse(11,-114,17,8,.35,0,TAU);g.fill();
 for(let i=0;i<4;i++)rib(-20+i*13,-92,1.6-i*.1,60,18,t,i,i%2?G.hairD:G.hair,{amp:.25,f:9});
 g.strokeStyle=rim;g.lineWidth=3;g.beginPath();g.arc(2,-100,33,-1.3,.5);g.moveTo(33,-54);g.lineTo(24,6);g.stroke();g.restore()}
const boy=(()=>{const INK='#15172b';
const C={hair:'#2c3350',hd:'#1a1f38',hl:'#6f86b8',st:'#f4f7ff',sk:'#ffdcc4',ss:'#e9a48e',jk:'#17766f',jd:'#0d4f51',jl:'#2aa392',or:'#ff8a2b',e0:'#7a2c0a',e1:'#f08a1e',e2:'#ffe07a',od:'#cf5a12',tee:'#f4f1ea',td:'#c5c4d6',pt:'#2b2d42',pd:'#1c1d30',sh:'#f0ede6',plaster:1};
const lg=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([a,b])=>q.addColorStop(a,b));return q};
const rg=(x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach(([a,b])=>q.addColorStop(a,b));return q};
// path: [x,y] line, [cx,cy,x,y] quad, 6 = cubic
function P(p){g.beginPath();g.moveTo(...p[0]);for(const a of p.slice(1))a.length==2?g.lineTo(...a):a.length==4?g.quadraticCurveTo(...a):g.bezierCurveTo(...a);}
function S(p,f,lw=7,st=INK){P(p);g.closePath();if(f){g.fillStyle=f;g.fill()}if(lw){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}}
function L(p,c,lw){P(p);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
function clip(p,fn){g.save();P(p);g.closePath();g.clip();fn();g.restore()}
function shaded(p,f,fn,lw=7){S(p,f,0);clip(p,fn);S(p,null,lw)}
const mir=p=>p.map(a=>a.map((v,i)=>i%2?v:-v));
function sw(pts,k=.16){const o=[pts[0]];for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],dx=b[0]-a[0],dy=b[1]-a[1],q=pts[i][2]??k;o.push([(a[0]+b[0])/2+dy*q,(a[1]+b[1])/2-dx*q,b[0],b[1]])}return o}
const OUT=[[-136,150],[-150,40],[-214,92],[-176,-14],[-262,-30],[-190,-104],[-256,-182],[-146,-188],[-168,-296],[-62,-238],[-34,-344],[44,-244],[124,-322],[122,-206],[230,-234],[184,-118],[264,-86],[176,-14],[216,88],[150,40],[136,150]];
const INN=[[122,-6],[106,34],[80,-66],[50,4],[26,-86],[-4,34],[-30,-80],[-62,2],[-84,-62],[-112,30],[-124,-4],[-136,150]];
const hairAt=t=>sw(OUT.concat(INN).map((p,i)=>{const k=i<OUT.length?(i%2?0:7):(i%2?5:0);return[p[0]+sin(t*4.5+i*.6)*k,p[1]+cos(t*4+i)*k*.5,i<OUT.length?undefined:.1]}));
function eye(s,o,look){g.save();g.scale(s,1);const top=[-33,8];
 const lid=()=>{g.moveTo(...top);g.bezierCurveTo(-24,-26*o,16,-38*o,40,-12*o)};
 if(o>.1){g.beginPath();lid();g.bezierCurveTo(40,12*o,24,29*o,2,29*o);g.bezierCurveTo(-16,29*o,-28,22*o,-33,8);g.fillStyle='#fbfaff';g.fill();g.save();g.clip();const x=1+look*s;
 g.fillStyle='#5a1f08';g.beginPath();g.ellipse(x,-2,23,29,0,0,7);g.fill();g.fillStyle=lg(0,-30,0,28,[0,C.e0],[.5,C.e1],[1,C.e2]);g.beginPath();g.ellipse(x,-2,20,26,0,0,7);g.fill();g.fillStyle='#35110a';g.beginPath();g.ellipse(x,-3,8,12,0,0,7);g.fill();g.fillStyle='rgba(50,30,70,.38)';g.fillRect(-40,-40,90,28);g.restore();
 g.fillStyle='#fff';g.beginPath();g.ellipse(x-7*s,-13*o,7,8*o,0,0,7);g.ellipse(x+9*s,10*o,3.6,4*o,0,0,7);g.fill();
 L([[36,14*o],[22,30*o,4,30*o]],'#6b3a35',3);L([[-22,-26*o-4],[10,-46*o,40,-26*o]],'#b86f5e',2.4);
 g.fillStyle=INK;g.beginPath();lid();g.lineTo(52,-22*o);g.quadraticCurveTo(38,-24*o-4,28,-30*o);g.bezierCurveTo(8,-42*o,-20,-32*o,-33,8);g.fill()}
 else L([[-34,14],[2,-20,42,12]],INK,8);g.restore()}
function head(e){const FACE=[[-134,-90],[-142,10,-138,70,-112,118],[-84,164,-34,212,0,214],[34,212,84,164,112,118],[138,70,142,10,134,-90]];
 const ear=[[-130,30],[-172,14,-168,66],[-162,108,-122,106]];for(const p of[ear,mir(ear)])S(p,C.sk,5);L([[-154,48],[-148,70,-136,82]],C.ss,4);L([[154,48],[148,70,136,82]],C.ss,4);
 shaded(FACE,C.sk,()=>{g.fillStyle=C.ss;P([[-150,-90],[-112,-20],[-116,70,-70,130],[-40,180,4,216],[-160,220]]);g.fill();
  g.save();g.translate(0,20);P(INN.map(p=>[p[0],p[1]]).concat([[-190,-200],[190,-200]]));g.fillStyle='#e39a86';g.fill();g.restore();
  if(e.blush){g.fillStyle='rgba(255,100,90,.25)';g.beginPath();g.ellipse(-80,108,26,11,0,0,7);g.ellipse(80,108,26,11,0,0,7);g.fill()}},5);
 for(const s of[-1,1]){g.save();g.translate(68*s,56);eye(s,e.o,e.look||0);g.restore()}
 L([[4,92],[-8,122],[4,125]],'#bd7463',3.4);
 if(e.talk>.08){const h=26*e.talk+8,m=[[-26,150],[0,144,26,150],[24,150+h,0,151+h],[-24,150+h,-26,150]];shaded(m,'#7a1f2c',()=>{g.fillStyle='#fff';g.fillRect(-40,140,80,14)},4)}else if(e.m=='smirk')L([[-22,158],[6,166,30,150]],'#8a3a36',4.5);
 if(e.m=='grin'){const m=[[-42,144],[0,154,42,144],[34,188,0,190],[-34,188,-42,144]];shaded(m,'#8a2634',()=>{g.fillStyle='#fff';g.fillRect(-50,140,100,18);g.fillStyle='#ef7a80';g.beginPath();g.ellipse(0,190,24,13,0,0,7);g.fill()},4)}
 if(e.m=='yell'){const m=[[-34,146],[0,134,34,146],[36,190,0,192],[-36,190,-34,146]];shaded(m,'#7a1f2c',()=>{g.fillStyle='#fff';g.fillRect(-40,136,80,15);g.fillRect(-24,182,48,12)},4)}
 if(e.m=='o')S([[-12,162],[-12,146,0,146],[13,146,13,163],[12,180,0,180],[-12,180,-12,162]],'#8a2634',4);
 // plaster on cheek
 g.save();g.translate(84,122);g.rotate(-.35);g.fillStyle='#fff6df';g.strokeStyle=INK;g.lineWidth=3;if(!C.plaster){g.restore();g.save();g.globalAlpha=0}g.beginPath();g.roundRect(-23,-8,46,16,7);g.fill();g.stroke();g.fillStyle='#ecc98e';g.fillRect(-8,-6,16,12);g.restore();
 shaded(hairAt(e.t||0),C.hair,()=>{g.fillStyle=C.hd;P([[-300,-60],[-150,-200],[-150,-60,-110,20],[-120,200],[-300,200]]);g.fill();
  [[-124,-4,-112,-150],[-84,-62,-70,-200],[-30,-80,-30,-230],[26,-86,34,-225],[80,-66,86,-190],[122,-6,136,-130]].forEach(([a,b,c,d])=>L([[a,b],[a*1.1,(b+d)/2,c,d]],C.hd,7));
  // white lock
  S([[30,-236],[96,-150,80,-66],[70,-24,50,4],[34,-36,26,-86],[42,-160,30,-236]],C.st,0);S([[30,-236],[58,-150,42,-86],[42,-36,50,4],[34,-36,26,-86],[42,-160,30,-236]],'#bccbe8',0);
  g.fillStyle=C.hl;[[-104,-104,30],[-62,-134,38],[-16,-146,34],[104,-122,30]].forEach(([x,y,h])=>{P([[x-15,y+10],[x,y-h],[x+15,y+6],[x+3,y+h*.8],[x-15,y+10]]);g.fill()});
  L([[150,-300],[270,-160,160,60]],'#7fd6c8',12)},7);
 for(const s of[-1,1]){g.save();g.translate(68*s,8+(e.lift||0));g.scale(s,1);g.rotate(-e.brow*.27);S([[-38,2],[4,-16,46,-2],[4,-2,-36,14]],'#11152b',0);g.restore()}}
function bolt(x,y,s,r,c='#fff'){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);S([[6,-50],[-26,8],[-4,8],[-10,50],[26,-10],[4,-10]],c,0);g.restore()}
function body(e){
 // legs
 const leg=[[-196,1110],[-6,1110],[-14,1290],[-46,1700,-66,1900],[-74,2200,-92,2500],[-226,2500],[-240,2100,-236,1880],[-240,1500,-196,1110]];
 for(const m of[0,1]){const p=m?mir(leg):leg;shaded(p,C.pt,()=>{g.fillStyle=C.pd;g.fillRect(m?0:-260,1100,m?80:80,1500);g.fillRect(-260,1100,520,130);L(m?[[230,1890],[170,1930,110,1910]]:[[-230,1890],[-170,1930,-90,1910]],C.pd,12);L(m?[[214,2380],[150,2410,96,2390]]:[[-226,2380],[-150,2410,-90,2390]],C.pd,12)});
  const sh=[[-250,2480],[-74,2480],[-66,2600],[-52,2690,-76,2706],[-300,2706],[-318,2640,-262,2590],[-250,2480]],q=m?mir(sh):sh;shaded(q,C.jk,()=>{g.fillStyle=C.sh;g.fillRect(-340,2664,680,60);g.beginPath();g.ellipse(m?270:-270,2680,90,62,0,0,7);g.fill();g.fillStyle=C.or;g.fillRect(-340,2478,680,34)});for(let i=0;i<3;i++)L(m?[[110,2545+i*36],[190,2553+i*36]]:[[-190,2553+i*36],[-110,2545+i*36]],C.sh,11)}
 // tee and neck
 S([[-150,300],[150,300],[190,1130],[-190,1130]],C.tee,7);g.fillStyle=C.td;P([[-150,300],[-60,300],[-90,700,-60,1130],[-190,1130]]);g.fill();L([[40,1000],[80,900,70,800]],C.td,9);
 bolt(20,640,2.1,.12,C.or);
 S([[-190,1100],[190,1100],[194,1160],[-194,1160]],'#6b4128',7);S([[-34,1096],[34,1096],[34,1164],[-34,1164]],'#e6c25c',6);
 S([[-62,150],[-66,290],[-20,350,0,352],[24,350,66,290],[62,150]],C.sk,6);S([[-60,150],[60,150],[60,200],[20,280,-58,250]],C.ss,0);L([[-92,300],[0,400,92,300]],C.td,16);L([[-92,296],[0,392,92,296]],INK,5);
 L([[-60,280],[0,420,56,286]],'#4a4d66',6);S([[0,352],[18,378],[0,418],[-18,378]],C.or,5);
 // far (left) arm in pocket, right arm down
 const armR=[[250,326],[330,350,362,470],[430,640,452,800],[466,980,452,1130],[316,1130],[318,960,300,840],[270,700,230,560]];
 const armL=[[-250,326],[-334,350,-368,470],[-444,650,-486,800],[-480,880,-420,930],[-320,1050,-236,1130],[-150,1040],[-240,930,-316,800],[-280,700,-230,560]];
 S([[-240,1120],[-160,1036],[-120,1110],[-160,1190],[-226,1180]],C.sk,6);
 // fist
 S([[326,1130],[446,1130],[466,1200],[470,1290,400,1300],[320,1300,308,1220],[326,1130]],C.pd,6);S([[312,1212],[464,1206],[464,1290,398,1302],[318,1300,312,1212]],C.sk,6);for(let i=1;i<4;i++)L([[314+i*37,1228],[316+i*36,1286]],'#a7604f',5);S([[304,1190],[330,1176],[352,1236],[330,1262],[306,1240]],C.sk,5);
 const arm=(p,l)=>shaded(p,C.jk,()=>{g.fillStyle=C.jd;if(l){P([[-520,700],[-330,440],[-300,800],[-200,1140],[-520,1100]]);g.fill()}else{P([[220,500],[300,560],[340,800],[350,1140],[220,1140]]);g.fill()}g.fillStyle=C.or;if(l){P([[-262,1006],[-150,1030],[-236,1140],[-330,1070]]);g.fill()}else g.fillRect(300,1066,180,80);
  L(l?[[-420,560],[-380,590,-330,580]]:[[430,700],[390,730,340,722]],C.jd,10);L(l?[[-470,790],[-400,830,-340,812]]:[[446,806],[400,840,330,830]],C.jd,10);if(!l)L([[352,430],[438,640,458,830]],C.jl,14)});
 arm(armR,0);arm(armL,1);S([[372,560],[424,552],[440,640],[388,650]],C.or,5);bolt(406,600,.62,-.15);
 // jacket fronts
 const jl=[[-96,296],[-210,300,-300,344],[-300,560,-252,760],[-240,960,-246,1096],[-120,1112],[-96,860,-112,600],[-124,430,-96,296]];
 for(const m of[0,1]){const p=m?mir(jl):jl;shaded(p,C.jk,()=>{g.fillStyle=C.jd;if(m){P([[90,296],[150,420],[140,760],[160,1120],[90,1120]]);g.fill()}else{P([[-310,330],[-220,420],[-210,800],[-180,1120],[-320,1120]]);g.fill()}g.fillStyle=C.or;g.fillRect(-300,1050,600,70);L(m?[[126,330],[134,700,116,1050]]:[[-112,330],[-122,700,-106,1050]],'#e6e9ee',9);if(m)L([[280,380],[270,700,236,1040]],C.jl,12)});
  L(m?[[176,860],[226,930]]:[[-176,860],[-226,930]],C.jd,14)}
 // collar
 const co=[[-66,214],[-150,240,-176,330],[-150,420,-112,470],[-88,380,-60,318],[-66,214]];for(const m of[0,1]){const p=m?mir(co):co;shaded(p,m?C.jl:C.jk,()=>{L(m?[[72,216],[158,250,176,332]]:[[-72,216],[-158,250,-176,332]],C.or,20)},6)}
 head(e)}
function arcs(x,y,s,seed,n){let q=seed;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const a=r()*7;let px=x+Math.cos(a)*s*.3,py=y+Math.sin(a)*s*.3;const p=[[px,py]];for(let k=0;k<5;k++){px+=Math.cos(a)*s*.2+(r()-.5)*s*.3;py+=Math.sin(a)*s*.2+(r()-.5)*s*.3;p.push([px,py])}L(p,'rgba(255,170,60,.55)',s*.05);L(p,'#fff6cf',s*.018)}}

// back view, feet at 0,0, about 300 tall like girlBack
function back(x,y,s,t,rim){g.save();g.translate(x,y);g.scale(s,s);limb([[-12,-130],[-16,-66],[-18,-8]],27,17,C.pd);limb([[13,-130],[19,-66],[23,-8]],27,17,C.pt);g.fillStyle=C.jk;g.beginPath();g.roundRect(-30,-30,26,32,6);g.roundRect(9,-30,26,32,6);g.fill();g.fillStyle=C.sh;g.fillRect(-31,-6,28,8);g.fillRect(8,-6,28,8);
 limb([[-35,-216],[-50,-174],[-46,-130]],21,14,C.jd);limb([[35,-216],[50,-174],[46,-130]],21,14,C.jk);limb([[-46,-124],[-45,-114]],13,13,C.sk);limb([[46,-124],[45,-114]],13,13,C.sk);
 g.fillStyle=C.jk;g.beginPath();g.moveTo(-40,-224);g.quadraticCurveTo(0,-238,40,-224);g.quadraticCurveTo(36,-170,31+2*sin(t*6),-124);g.lineTo(-31+2*sin(t*6),-124);g.quadraticCurveTo(-36,-170,-40,-224);g.fill();g.fillStyle=C.jd;g.beginPath();g.moveTo(-40,-224);g.lineTo(-16,-230);g.lineTo(-20,-124);g.lineTo(-31,-124);g.fill();g.fillStyle=C.or;g.fillRect(-31+2*sin(t*6),-134,62,10);bolt(2,-182,.5,.1,C.or);
 g.fillStyle=C.sk;g.fillRect(-11,-244,22,18);g.fillStyle=C.jl;g.beginPath();g.ellipse(0,-228,25,9,0,0,7);g.fill();
 g.save();g.translate(0,-270);g.scale(.205,.205);const h=sw(OUT.map((p,i)=>[p[0]+(i%2?0:9*sin(t*5+i)),p[1]]).concat([[90,60],[60,150],[20,70],[-20,160],[-60,70],[-100,150]]));S(h,C.hair,0);clip(h,()=>{g.fillStyle=C.hd;g.beginPath();g.ellipse(-150,60,150,260,.2,0,7);g.fill();L([[60,-330],[60,-200,40,-60]],C.st,34)});g.restore();
 g.strokeStyle=rim||'#ffb08a';g.lineWidth=2.4;g.beginPath();g.moveTo(41,-222);g.lineTo(59,-174);g.lineTo(54,-132);g.moveTo(31,-112);g.lineTo(28,-60);g.lineTo(31,-30);g.stroke();g.restore()}
return{pal:C,body,head,bolt,arcs,back}})();

// ---- effects
function sparks(t,n,col,seed=8,sp=170){parts(seed,n,t,(a,b,c,d)=>{const x=(a*(W+240)+t*(120+c*sp))%(W+240)-100,y=b*H-sin(t*2+d*9)*20;g.fillStyle=col;g.beginPath();g.arc(x,y,1+c*2.6,0,TAU);g.fill()})}
function petals(t,n=40,col='#ffb7cf',seed=5){parts(seed,n,t,(a,b,c,d,i)=>{const x=(a*(W+300)+t*(70+c*90))%(W+300)-150,y=(b*(H+100)+t*(50+d*60))%(H+100)-50;g.save();g.translate(x,y);g.rotate(t*(1+c)+i);g.scale(1,.35+.5*abs(sin(t*2+i)));g.fillStyle=col;g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(0,-9,10,0);g.quadraticCurveTo(0,8,-9,0);g.fill();g.restore()})}
function rain(t,n=170,a=.45){g.strokeStyle=`rgba(200,225,255,${a})`;parts(3,n,t,(x,y,c)=>{const l=26+c*46,X=((x*(W+300)-t*260*(1+c))%(W+300)+W+300)%(W+300)-80,Y=(y*(H+120)+t*1500*(.8+c*.5))%(H+120)-60;g.lineWidth=.8+c*1.5;g.beginPath();g.moveTo(X,Y);g.lineTo(X+l*.2,Y-l);g.stroke()})}
function fallingLights(t,n=85){parts(77,n,t,(a,b,c,d)=>{const y=(b*(H+180)+t*(45+c*75))%(H+140)-70,x=a*(W+120)-60-t*28,l=16+c*36;g.strokeStyle=lg(g,x,y,x+l*.5,y-l*1.5,[0,'rgba(255,255,235,.95)'],[1,'rgba(255,225,150,0)']);g.lineWidth=1.4+c*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*.5,y-l*1.5);g.stroke();glow(x,y,7+c*12,'rgba(255,240,180,.9)',.5+.5*sin(t*6+d*9))})}
function lightning(x0,y0,x1,y1,seed,col='rgba(255,190,90,.55)',w=9){const r=rng(seed),go=(a,b,c,d,w,k)=>{const p=[[a,b]];for(let i=1;i<9;i++){const s=i/9;p.push([mix(a,c,s)+(r()-.5)*70*k,mix(b,d,s)+(r()-.5)*46*k])}p.push([c,d]);for(const[cc,ww]of[[col,w*2.6],['#fffbe6',w]]){g.strokeStyle=cc;g.lineWidth=ww;g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}if(k==1)for(let i=2;i<8;i+=2)go(...p[i],p[i][0]+(r()-.5)*300,p[i][1]+80+r()*130,w*.4,.5)};go(x0,y0,x1,y1,w,1)}
function impact(x,y,T,r=215){const inv=((T*FPS)|0)%4<2;g.fillStyle=inv?'#fff':'#000';g.fillRect(-60,-60,W+120,H+120);speed(x,y,T,inv?'#000':'#fff',80,r*1.05,1);g.fillStyle=inv?'#000':'#fff';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle=inv?'#fff':'#000';g.beginPath();g.moveTo(x-750,y+520);g.lineTo(x+410,y-370);g.lineTo(x-720,y+550);g.fill()}
function burst(x,y,u,col=['#4a2140','#ffb45a']){const k=cl(u/.9);glow(x,y,W*.7,'rgba(140,220,255,.9)',1-k*.5);speed(x,y,u+5,'#e8fcff',60,260+u*500,.7*(1-k));g.save();g.globalCompositeOperation='lighter';for(let j=0;j<3;j++){g.strokeStyle=`rgba(${150+j*40},235,255,${.9-k*.8})`;g.lineWidth=(26-j*8)*(1-k)+2;g.beginPath();g.ellipse(x,y,140+u*(900+j*260),(140+u*(900+j*260))*.8,0,0,TAU);g.stroke()}g.restore();parts(31,46,u,(a,b,c,d,i)=>{const an=a*TAU,v=160+b*760,s=(8+c*34)*(1-k*.35);g.save();g.translate(x+cos(an)*v*(u+.06),y+sin(an)*v*(u+.06)+u*u*150);g.rotate(d*9+u*6);g.fillStyle=col[i%3?0:1];g.beginPath();g.moveTo(-s,-s*.4);g.lineTo(0,-s);g.lineTo(s,-s*.1);g.lineTo(s*.3,s*.8);g.fill();g.restore()})}
function flash(a,c='255,255,255'){if(a>0){g.fillStyle=`rgba(${c},${cl(a)})`;g.fillRect(-80,-80,W+160,H+160)}}
function strip(op,fn,col='#2f63c9',h=.32){const y=H/2,k=H*h*op;g.save();g.beginPath();g.moveTo(0,y-k-24);g.lineTo(W,y-k+24);g.lineTo(W,y+k+24);g.lineTo(0,y+k-24);g.closePath();g.clip();g.fillStyle=col;g.fillRect(0,0,W,H);fn();g.restore();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(0,y-k-24);g.lineTo(W,y-k+24);g.moveTo(0,y+k-24);g.lineTo(W,y+k+24);g.stroke()}
function split(left,right,col=['#1c50c8','#c4452a']){const a=W*.56,b=W*.44;for(const[i,f]of[left,right].entries()){g.save();g.beginPath();if(i){g.moveTo(a,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(b,H)}else{g.moveTo(0,0);g.lineTo(a,0);g.lineTo(b,H);g.lineTo(0,H)}g.closePath();g.clip();g.fillStyle=col[i];g.fillRect(0,0,W,H);f();g.restore()}g.strokeStyle='#fff';g.lineWidth=10;g.beginPath();g.moveTo(a,-5);g.lineTo(b,H+5);g.stroke()}
function title(txt,x,y,size,a=1,bar='#ff5470'){if(a<=0)return;g.save();g.globalAlpha=cl(a);g.textAlign='center';g.font=size+'px Bn';g.shadowColor='rgba(10,20,60,.85)';g.shadowBlur=size*.18;g.fillStyle='#fff';g.fillText(txt,x,y);g.fillText(txt,x,y);g.shadowBlur=0;const w=g.measureText(txt).width;g.fillStyle=bar;g.fillRect(x-w/2*cl(a),y+size*.27,w*cl(a),5);g.restore()}
const boyAt=(x,y,s,rot,e)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);boy.body(e);g.restore()};
const shake=(f,s,fn)=>{const r=rng(f*3+1);g.save();g.translate((r()-.5)*s,(r()-.5)*s);fn();g.restore()};
const talk=(t,v)=>v&&t>v[0]&&t<v[1]?.25+.75*abs(sin((((t*12)|0)/12)*11.3)*cos((((t*12)|0)/12)*5.1)):0;
const blink=t=>{const u=t%2.9;return u>2.72?(u>2.76&&u<2.85?0:.45):1};
const bl=createCanvas(80,45),b2=bl.getContext('2d');
function bloom(a=.3){b2.globalCompositeOperation='source-over';b2.drawImage(cv,0,0,80,45);b2.globalCompositeOperation='multiply';b2.drawImage(cv,0,0,80,45);g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='screen';g.globalAlpha=a;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,W,H);g.restore()}
// ---- runner: node film.js still 1,2.5 | node film.js render film.mp4
function film({cuts,scenes,after}){const N=Math.round(cuts[cuts.length-1]*FPS);
 const draw=f=>{const T=f/FPS;let S=0;while(S<scenes.length-1&&T>=cuts[S+1]-1e-6)S++;const t=T-cuts[S];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);const r=scenes[S]({t,T,f,q:((T*12)|0)/12,k:t/(cuts[S+1]-cuts[S])});if(r!==false)bloom();if(after)after({T,f})};
 const[,me,mode,a,b,c]=process.argv;
 if(mode=='still'){for(const x of a.split(',')){draw(Math.round(x*FPS));fs.writeFileSync(`still_${x}.jpg`,cv.toBuffer('image/jpeg',90))}}
 else if(mode=='part'){const p=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',FPS,'-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',c],{stdio:['pipe','inherit','inherit']});p.on('close',x=>process.exit(x));(async()=>{for(let f=+a;f<+b;f++){draw(f);if(!p.stdin.write(Buffer.from(g.getImageData(0,0,W,H).data.buffer)))await new Promise(r=>p.stdin.once('drain',r))}p.stdin.end()})()}
 else if(mode=='render'){const n=min(4,require('os').cpus().length),out=a||'film.mp4',ps=[];for(let i=0;i<n;i++)ps.push(new Promise((ok,no)=>spawn(process.execPath,[me,'part',Math.round(N*i/n),Math.round(N*(i+1)/n),`part_${i}.mp4`],{stdio:'inherit'}).on('close',x=>x?no(Error('part '+i+' failed')):ok())));
  Promise.all(ps).then(()=>{fs.writeFileSync('parts_list.txt',ps.map((_,i)=>`file 'part_${i}.mp4'\n`).join(''));spawn('ffmpeg',['-y','-v','error','-f','concat','-i','parts_list.txt','-c','copy',out],{stdio:'inherit'}).on('close',x=>{ps.forEach((_,i)=>fs.unlinkSync(`part_${i}.mp4`));fs.unlinkSync('parts_list.txt');console.log(x?'FAILED':'OK '+out+' '+N/FPS+'s');process.exit(x)})}).catch(e=>{console.error(e.message);process.exit(1)})}
 else console.log('usage: node film.js still 1,2.5 | render film.mp4')}
module.exports={W,H,FPS,g,cv,cl,ss,mix,rng,layer,lg,rg,glow,rib,limb,world:W_,PRE,bg,meteor,roof,girl:{pal:G,face,back,fly},boy,boyAt,speed,parts,sparks,petals,rain,fallingLights,lightning,impact,burst,flash,strip,split,title,shake,talk,blink,bloom,film};
