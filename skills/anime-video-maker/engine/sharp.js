// Sharp anime portrait: brush-like tapered strokes, hard two-tone shadow, black masses, neon rim light on black.
// node: const S=require('./sharp.js'); S.portrait({...}); S.save('hero.png')
const path=require('path'),fs=require('fs');
const {createCanvas,GlobalFonts}=require(require.resolve('@napi-rs/canvas',{paths:[process.cwd(),__dirname]}));
GlobalFonts.registerFromPath(path.join(__dirname,'../fonts/NotoSansBengali-Bold.ttf'),'Bn');
const [W,H]=(process.env.ANIME_SIZE||'1440x1800').split('x').map(Number),cv=createCanvas(W,H),g=cv.getContext('2d');g.lineCap='round';g.lineJoin='round';
const K='#06050b',{sin,cos,PI,min,max,hypot,atan2,abs}=Math,mix=(a,b,k)=>a+(b-a)*k;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function P(p){g.beginPath();g.moveTo(...p[0]);for(const a of p.slice(1))a.length==2?g.lineTo(...a):a.length==4?g.quadraticCurveTo(...a):g.bezierCurveTo(...a)}
function F(p,f){P(p);g.closePath();g.fillStyle=f;g.fill()}
function clip(p,fn){g.save();P(p);g.closePath();g.clip();fn();g.restore()}
const lg=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([a,b])=>q.addColorStop(a,b));return q};
// ink line: sharp at both ends, w = half thickness in the middle
function ink(a,c,b,w,col=K){const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;F([a,[c[0]+nx,c[1]+ny,b[0],b[1]],[c[0]-nx,c[1]-ny,a[0],a[1]]],col)}
// brush lock: cubic centre line, widest near the root, needle tip. rim: colour along one edge
const at=(p,s)=>{const u=1-s;return[0,1].map(i=>u*u*u*p[0][i]+3*u*u*s*p[1][i]+3*u*s*s*p[2][i]+s*s*s*p[3][i])};
function lock(p,w,col=K,o={}){const n=26,A=[],B=[],R=[];for(let i=0;i<=n;i++){const s=i/n,q=at(p,s),e=at(p,min(1,s+.01)),f=at(p,max(0,s-.01)),dx=e[0]-f[0],dy=e[1]-f[1],l=hypot(dx,dy)||1,ww=o.both?w*Math.pow(sin(PI*Math.pow(s,.8)),1.15):w*Math.pow(1-s,.85)*(.55+1.25*Math.pow(s,.6)*(1-s)+.25),nx=-dy/l,ny=dx/l;A.push([q[0]+nx*ww,q[1]+ny*ww]);B.push([q[0]-nx*ww,q[1]-ny*ww]);const a0=o.from??.3,k=s<a0?0:sin(PI*min(1,(s-a0)/(1-a0)*.92+.04)),sd=o.side??-1,th=ww*(o.th??.62)*k;R.push([q[0]+sd*nx*(ww-th),q[1]+sd*ny*(ww-th)])}
 const line=(L,m)=>L.forEach((q,i)=>(i||!m)?g.lineTo(...q):g.moveTo(...q));g.beginPath();line(A,1);line(B.slice().reverse());g.closePath();g.fillStyle=col;g.fill();
 if(o.rim){const E=(o.side??-1)<0?B:A;g.beginPath();line(E,1);line(R.slice().reverse());g.closePath();g.fillStyle=o.rim;g.fill()}}
// painted space: domain-warped noise in a few colours, grainy, plus paint spatter
function nebula(o={}){const r=rng(o.seed||7),w=W/3|0,h=H/3|0,G=Array.from({length:4096},()=>r()),v=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,e=y-b,u=f*f*(3-2*f),t=e*e*(3-2*e),q=(i,j)=>G[((i&63)+(j&63)*64)];return mix(mix(q(a,b),q(a+1,b),u),mix(q(a,b+1),q(a+1,b+1),u),t)},fb=(x,y)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*v(x,y);x=x*2.03+7.1;y=y*2.03+3.7;a*=.5}return s};
 const C=(o.colors||[[40,50,200],[120,30,190],[240,30,150],[255,80,70]]),c2=createCanvas(w,h),x2=c2.getContext('2d'),im=x2.createImageData(w,h),cx=(o.x??.52)*w,cy=(o.y??.4)*h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/70,Y=y/70,q=fb(X+fb(X,Y)*2.2,Y+fb(X+5,Y+9)*2.2),d=hypot((x-cx)/w*1.25,(y-cy)/h*1.15),m=max(0,1-d*1.75),k=max(0,q-.40+m*.26)*4.2*m*(.78+.44*r()),t=fb(X*.7+20,Y*.7+4)*1.9-.4,i=max(0,min(C.length-1.001,t*C.length)),a=C[i|0],b=C[(i|0)+1]||a,z=i%1,j=(y*w+x)*4;for(let c=0;c<3;c++)im.data[j+c]=min(255,mix(a[c],b[c],z)*k+[6,5,11][c]);im.data[j+3]=255}
 x2.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(c2,0,0,W,H);
 for(let i=0;i<420;i++){const x=r()*W,y=r()*H*.94,s=r();g.globalAlpha=.3+.7*r();g.fillStyle=['#fff','#ffd23c','#ff3f7d','#35dfe0','#9a5bff','#ff6a2a'][(r()*6)|0];g.beginPath();g.arc(x,y,.7+s*s*s*s*7,0,7);g.fill()}g.globalAlpha=1;
 for(let i=0;i<(o.stars??5);i++){const x=(.08+r()*.84)*W,y=(.05+r()*.5)*H,s=10+r()*16;F([[x,y-s],[x,y,x+s,y],[x,y,x,y+s],[x,y,x-s,y],[x,y,x,y-s]],['#ffe24a','#7ff3ee','#ff8ab8'][i%3])}}
// ---- the character, three-quarter view to the right. o: see DEF
const DEF={skin:'#e2996a',shade:'#a32a45',deep:'#4a1230',light:'#ffcf9c',eye:['#8a3408','#f7a21c','#ffef86'],hair:K,seed:4,length:1,wild:1,spike:0,neon:['#ffd91f','#ffb41f','#ff5a2a','#25d8cc','#7fd8a8','#5a55e8','#e83a9a'],shine:'#23cfc8',brow:1,scar:true,scarf:['#f0412c','#ff8a2a','#c01a52'],check:true,vest:['#ff9a24','#e2481f','#ffd23c'],stripes:true,splash:['#2a59d8','#16a39a','#ff5a2a','#d92a8c','#46b35c'],x:.5,y:.43,scale:2.05};
function portrait(opt={}){const o={...DEF,...opt},r=rng(o.seed),pick=a=>a[(r()*a.length)|0];g.save();g.translate(W*o.x,H*o.y);const k=o.scale*min(W/1440,H/1800);g.scale(k,k);
 // neck
 const neck=[[-66,70],[-74,150,-112,214],[-20,300],[62,236],[34,190,36,140]];F(neck,o.skin);
 clip(neck,()=>{F([[-120,60],[60,130],[36,168],[10,182,-18,176],[-40,214,-34,300],[-140,300]],o.shade);F([[-130,60],[44,140],[0,156,-30,158],[-70,190,-80,300],[-140,300]],K);ink([-22,176],[2,220],[30,252],4,o.shade);ink([-6,178],[12,214],[32,246],1.6,o.deep);ink([40,186],[36,220],[34,250],3,o.shade)});
 g.save();g.translate(0,-20);(o.bodyFn||body)(o,r,pick);g.restore();
 // back hair and crown
 const cx=-34,cy=-84;g.fillStyle=o.hair;g.beginPath();g.ellipse(cx,cy-6,128,122,-.12,0,7);g.fill();F([[-140,-60],[-150,20,-118,92],[-84,96,-78,40],[-70,-60]],o.hair);
 const L=[],back=o.sweep??.75;for(let i=0;i<86;i++){const u=i/85,a=mix(.35,-4.05,u)+(r()-.5)*.12,x=cx+cos(a)*108,y=cy-6+sin(a)*100,tuft=.55+.45*sin(u*19+o.seed)+(r()-.5)*.35,len=(56+max(0,tuft)*62)*o.length*(u>.84?.6:u<.09?.55:1);
  let nx=cos(a),ny=sin(a);const tx=sin(a),ty=-cos(a),f=back*(u<.12?.25:u<.8?1:.3);nx+=tx*f;ny+=ty*f;if(u>.8)ny+=.5;const l=hypot(nx,ny);nx/=l;ny/=l;const c=o.spike?0:(.32+r()*.42)*o.wild*(u<.8?1:-1)*(r()<.05?-1:1),bx=-tx*c,by=-ty*c;
  L.push({p:[[x-nx*30,y-ny*30],[x+nx*len*.35,y+ny*len*.35],[x+(nx+bx*.25)*len*.75,y+(ny+by*.25)*len*.75],[x+(nx+bx*1.25)*len,y+(ny+by*1.25)*len]],w:13+r()*14,u,s:-1,z:r()})}
 L.sort((a,b)=>a.z-b.z);const N=o.neon;for(const q of L){const i=min(N.length-1,max(0,(q.u*N.length+(r()-.5)*1.5)|0));lock(q.p,q.w,o.hair,r()<.58?{rim:N[i],side:q.s,from:.2+r()*.35,th:.35+r()*.6}:{})}
 // face
 const face=[[100,-120],[110,-60,107,-30],[103,-8,96,4],[104,20,104,36],[100,62,92,82],[89,104,82,122],[72,148,52,162],[38,170,22,166],[-28,152,-80,100],[-98,72,-104,10],[-108,-60,-96,-120]];F(face,o.skin);
 const bangs=(()=>{const q=[],T=[[112,-34],[100,-62],[90,-8],[78,-50],[62,-26],[54,-58],[36,-2],[22,-40],[8,-22],[-6,-52],[-22,0],[-36,-34],[-50,-8],[-58,30],[-70,46]],n=T.length;for(let i=0;i<n;i++){const u=i/(n-1),d=(r()-.5)*12,tx=T[i][0]+d,ty=T[i][1]+(o.fringe||0)+(r()-.5)*10,x0=mix(58,-86,u),y0=-150+u*16,b=mix(30,10,u);q.push({p:[[x0,y0],[x0+b*.6+14,y0+34],[tx+b,mix(y0,ty,.55)],[tx,ty]],w:[13,8,15,8,13,8,16,8,12,7,15,9,12,10,9][i],u})}return q})();
 clip(face,()=>{
  F([[-130,-130],[-58,-60],[-68,8,-48,46],[-40,62,-58,78],[-34,122,18,172],[-150,190]],o.shade);
  g.save();g.translate(5,15);for(const b of bangs)lock(b.p,b.w*1.25,o.shade);g.restore();F([[-120,-130],[120,-130],[116,-66],[50,-84,-20,-74],[-60,-60,-110,10]],o.shade);
  F([[60,-12],[78,4],[72,26],[76,50],[62,30,58,8]],o.shade); // eye socket by the nose
  F([[-140,-40],[-84,-20],[-88,50,-76,88],[-46,130,4,164],[-140,190]],o.deep);
  F([[100,14],[110,40,92,92],[95,60,86,38]],o.light);F([[82,118],[74,150,44,166],[62,146,68,128]],o.light);F([[74,20],[84,46],[90,60],[82,50,76,30]],o.light);
  0});
 ink([107,-34],[103,-8],[96,6],2.2);ink([95,2],[106,22],[103,46],2.4);ink([103,40],[99,70],[82,118],2.4);ink([84,112],[74,150],[34,168],3);ink([40,167],[-20,158],[-84,96],3.6);
 // ear
 const ear=[[-90,0],[-116,-28,-128,2],[-134,36,-108,68],[-96,76,-90,56]];F(ear,o.skin);clip(ear,()=>{F([[-140,-30],[-112,-12],[-118,26,-100,54],[-96,84],[-140,80]],o.shade);F([[-100,6],[-116,4,-112,30],[-102,40,-100,20]],o.deep)});for(const[a,c,b,w]of[[[-90,0],[-122,-34],[-128,14],2.2],[[-128,10],[-126,52],[-98,71],2.2],[[-98,2],[-118,-4],[-114,28],1.8],[[-114,24],[-100,30],[-102,48],1.6]])ink(a,c,b,w);
 // nose, mouth
 F([[78,50],[88,62],[84,67],[71,68],[77,63]],o.shade);ink([86,54],[91,64],[80,68],1.7);ink([79,68],[74,70],[69,66],1.4);
 ink([40,109],[62,104],[84,106],2);ink([40,109],[37,111],[36,115],1.3);F([[56,117],[68,120],[77,117],[68,125]],o.shade);
 // eyes
 const E=(w,x,y,rx,ry,top)=>{F(w,'#fff6e6');clip(w,()=>{g.fillStyle='rgba(120,40,80,.5)';g.fillRect(x-60,-20,120,top+22);g.fillStyle=K;g.beginPath();g.ellipse(x,y,rx+2,ry+2,0,0,7);g.fill();g.fillStyle=lg(0,y-ry,0,y+ry,[0,o.eye[0]],[.42,o.eye[1]],[1,o.eye[2]]);g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.fillStyle=K;g.beginPath();g.ellipse(x+rx*.12,y-1,rx*.38,ry*.42,0,0,7);g.fill();g.fillStyle='rgba(20,4,20,.5)';g.fillRect(x-60,-20,120,top+20);g.fillStyle='#fff';g.beginPath();g.ellipse(x+rx*.42,y-ry*.36,rx*.22,ry*.2,0,0,7);g.fill()})};
 E([[-22,20],[-8,8,18,7],[34,12,41,24],[32,35,10,36],[-10,35,-22,20]],17,20,12.5,15.5,12);F([[-36,12],[-26,7],[-8,-3,18,-1],[36,3,44,25],[34,14,17,10],[-6,9,-21,21],[-26,17,-36,12]],K);ink([-33,8],[-24,8],[-14,4],2);ink([-14,29],[4,40],[26,35],1.5);ink([-24,-3],[-2,-13],[28,-8],1.4,o.deep);
 E([[69,22],[75,9,87,7],[96,8,99,12],[100,23,95,30],[82,37,69,22]],87,20,7.6,15,12);F([[65,25],[71,7,87,0],[97,-1,105,3],[101,10],[89,7,79,12],[72,16,65,25]],K);ink([78,33],[88,37],[95,30],1.3);
 // brows
 const by=-6*(o.brow-1);F([[50,0-by],[53,-11-by],[22,-25,-26,-33],[-46,-34],[-22,-23,8,-13],[32,-7,50,0-by]],K);F([[67,0-by],[66,-11-by],[86,-21,104,-24],[100,-15,88,-9],[76,-4,67,0-by]],K);ink([59,-16],[56,-8],[60,1],1.6,o.deep);
 if(o.scar){ink([14,50],[4,66],[-6,90],2.6,o.light);ink([15,50],[6,67],[-5,89],1.1,o.deep)}
 // fringe
 for(let i=bangs.length-1;i>=0;i--){const b=bangs[i];lock(b.p,b.w,o.hair,i%3!=1?{rim:N[min(N.length-1,(b.u*4.2)|0)],side:-1,from:.38,th:.3}:{})}
 F([[-120,-60],[-110,-150,-30,-170],[50,-176,88,-140],[60,-128,20,-130],[-60,-124,-84,-40]],o.hair);
 F([[-122,-60],[-60,-70],[-66,10],[-84,20],[-100,-6],[-120,-10]],o.hair);
 for(const[x,y,tx,ty,w]of[[-78,-60,-74,70,10],[-84,-40,-92,40,9],[-70,-70,-58,34,8]])lock([[x,y],[x+8,y+40],[tx+9,ty-34],[tx,ty]],w,o.hair,{rim:o.shine,side:-1,from:.45,th:.28});
 // broken shine band
 for(const[x,y,n]of[[50,-168,2],[10,-190,3],[-40,-182,2],[-92,-158,3],[-20,-150,2]])for(let i=0;i<n;i++){const l=34+r()*34,X=x-i*15,Y=y+i*7+(r()-.5)*10;lock([[X-l*.55,Y-l*.10],[X-l*.1,Y-l*.32],[X+l*.32,Y-l*.05],[X+l*.55,Y+l*.62]],2.4+r()*3.8,i==1&&r()<.5?N[1]:o.shine,{both:1})}
 g.restore()}
function body(o,r,pick){const N=o.vest;
 const b=[[-10,276],[-70,250,-104,196],[-190,214,-236,262],[-290,330,-300,520],[270,520],[250,330,196,262],[150,226,84,204],[60,250,-10,276]];F(b,K);
 clip(b,()=>{ // lit planes built from brush strokes
  if(o.stripes)for(let i=0;i<8;i++){const y=250+i*31;lock([[236+i*5,y-10],[196,y-6],[150-r()*10,y+12],[104-r()*20,y+34]],11+r()*4,i%3?N[0]:N[2]);lock([[-286,y+16],[-240,y+12],[-206,y+26],[-168+r()*16,y+46]],10+r()*4,N[1])}
  for(let i=0;i<5;i++){const x=[-20,6,40,70,-60][i];lock([[x,330],[x+6,380],[x-8,430],[x+4,500]],2+r()*3,pick(o.splash),{both:1})}});
 scarf(o);
 lock([[96,216],[150,224],[214,262],[250,340]],3,'#ffe07a',{both:1});}
function scarf(o){ // wrap and long tail blown to the left
 const S=o.scarf,grid=(a)=>{g.save();g.rotate(a);for(let i=-600;i<600;i+=15){g.fillStyle='rgba(255,232,170,.55)';g.fillRect(i,-700,1.5,1400);g.fillRect(-700,i,1400,1.5);g.fillStyle='rgba(80,0,40,.33)';g.fillRect(i+6,-700,4,1400);g.fillRect(-700,i+6,1400,4)}g.restore()};
 const cloth=(p,grad,a,folds)=>{F(p,grad);clip(p,()=>{if(o.check)grid(a);for(const f of folds)lock(...f)})};
 const G1=lg(-520,150,-90,260,[0,'#ffd23c'],[.3,S[1]],[.65,S[0]],[1,S[2]]);
 cloth([[-104,206],[-190,170,-262,214],[-350,262,-420,214],[-470,184,-540,206],[-480,222,-452,256],[-500,262,-512,290],[-400,330,-300,300],[-200,268,-120,296]],G1,.2,[[[[-110,236],[-200,200],[-300,280],[-440,238]],13],[[[-120,270],[-200,240],[-290,300],[-400,290]],10],[[[-240,216],[-300,240],[-360,262],[-430,226]],6,S[2]]]);
 cloth([[-108,176],[-60,236,24,250],[58,236,82,186],[112,206,112,250],[84,312,0,322],[-110,316,-164,262],[-160,204,-108,176]],lg(-160,200,110,300,[0,S[2]],[.45,S[0]],[1,S[1]]),.42,[[[[-160,250],[-100,310],[0,300],[104,262]],13],[[[-128,206],[-70,262],[0,276],[60,254]],7],[[[-150,226],[-90,282],[-10,296],[70,280]],4,S[2]]]);
 cloth([[-6,296],[46,286],[66,360,40,430],[52,470,34,520],[-34,520],[-2,440,-14,380]],lg(0,290,20,520,[0,S[0]],[1,S[2]]),.14,[[[[4,292],[20,360],[-16,430],[0,520]],9],[[[40,300],[52,360],[30,420],[44,500]],4]]);
 if(o.pendant!==false){ink([-54,304],[-20,352],[-36,372],2,'#ffd23c');ink([-96,300],[-70,360],[-38,374],2,'#ffd23c');F([[-48,368],[-28,368],[-24,398,-50,424],[-42,396,-48,368]],'#fff0c8');F([[-50,360],[-26,360],[-26,373],[-50,373]],'#ffb41f')}
}
// lower edge breaks up into strokes and drops instead of a cut
function dissolve(o={}){const r=rng(o.seed||3),c=o.splash||DEF.splash,y0=H*(o.y??.83);g.fillStyle=lg(0,y0-40,0,H*.985,[0,'rgba(6,5,11,0)'],[.6,K],[1,K]);g.fillRect(0,y0-40,W,H-y0+40);
 for(let i=0;i<(o.strokes??0);i++){const u=(i+.5)/o.strokes*2-1,x=W/2+u*W*.36+(r()-.5)*40,y=y0+(1-u*u)*H*.06+r()*40,l=70+r()*130,q=-u*l*.55;lock([[x,y],[x+q*.1,y+l*.4],[x+q*.5,y+l*.6],[x+q,y+l]],3+r()*7*(1-abs(u)*.5),c[(r()*c.length)|0],{both:1})}
 for(let i=0;i<44;i++){const x=W*(.16+r()*.68),y=y0+r()*H*.14;g.fillStyle=c[(r()*c.length)|0];g.beginPath();g.arc(x,y,1+r()*r()*8,0,7);g.fill()}}
const title=(t,y=.955,s=70)=>{g.textAlign='center';g.fillStyle='#fff';g.font=s+'px Bn';g.fillText(t,W/2,H*y)};
const save=f=>{fs.writeFileSync(f,cv.toBuffer('image/png'));console.log('OK',f)};
// ready-made cast: S.poster('shadhin','out.png')
const CAST={shadhin:[{seed:3,x:.5,y:.38},{seed:11,scale:2.22,y:.455}],
 ariyan:[{seed:12,colors:[[20,60,160],[20,140,170],[255,150,40],[255,220,90]]},{seed:23,scale:2.22,y:.455,skin:'#f3bd98',shade:'#3a4aa8',deep:'#1a1f5c',light:'#fff0cf',spike:1,sweep:.2,neon:['#ffe14a','#ffb41f','#25d8cc','#3b8bff'],shine:'#7fd0ff',scarf:['#17867c','#ff8a2a','#0d4f51'],check:false,vest:['#25d8cc','#17766f','#ff9a24'],splash:['#ff9a24','#25d8cc'],scar:false,pendant:false}],
 rudro:[{seed:21,colors:[[70,10,50],[170,15,40],[255,50,40],[255,130,60]]},{seed:31,scale:2.22,y:.455,skin:'#ecd3d6',shade:'#7c2350',deep:'#35102f',light:'#ffe6e0',eye:['#5c0312','#f0203a','#ff9a7a'],hair:'#c9cce4',length:1.35,wild:.7,neon:['#ffffff','#ffffff','#7d80ad','#7d80ad','#ff5a6a'],shine:'#8386b4',brow:1.6,scarf:['#8c1030','#d81f3a','#3d0820'],check:false,vest:['#5a4a7c','#c3162f','#e2b85a'],stripes:false,splash:['#c3162f','#5a4a7c'],pendant:false}]};
function poster(c,f,name){const[n,p]=typeof c=='string'?CAST[c]:c;nebula(n);portrait(p);dissolve({y:.9,splash:p.splash});if(name)title(name);if(f)save(f)}
module.exports={scarf,CAST,poster,W,H,g,cv,K,P,F,clip,lg,ink,lock,rng,nebula,portrait,dissolve,title,save,DEF};
