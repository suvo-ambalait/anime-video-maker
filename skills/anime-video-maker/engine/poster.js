// Cinematic anime poster look: gradient skies, glowing sun or moon, cel clouds, stars, rim light, bloom, colour grade.
// Builds on lineart.js (shape, pen, flat). Default frame 720x1280 at scale 1.5 = 1080x1920. See ../references/poster-design.md
process.env.ANIME_SIZE=process.env.ANIME_SIZE||'720x1280';
const L=require('./lineart.js'),fs=require('fs'),{spawn}=require('child_process');
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[process.cwd(),__dirname]}));
const {g,cv,W,H,K}=L,{sin,cos,PI,max,min,abs,hypot}=Math;
const FF=process.env.FFMPEG||'ffmpeg';
const canvas=()=>{const c=createCanvas(W*K,H*K),x=c.getContext('2d');x.scale(K,K);x.lineJoin='round';x.lineCap='round';return[c,x]};
// seeded random: const r=rand(7); r() is 0-1
const rand=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
// sky: stops [[0,'#0b1a33'],[.6,'#1d4a7a'],[1,'#3f7fae']] top to bottom
function sky(stops,x=g){const q=x.createLinearGradient(0,0,0,H);stops.forEach(([p,c])=>q.addColorStop(p,c));x.fillStyle=q;x.fillRect(-20,-20,W+40,H+40)}
// big sun or moon. o: {top,bottom} disc colours, glow colour, glowSize, bands (sun stripes), craters (moon)
function disc(cx,cy,r,o={},x=g){const gl=x.createRadialGradient(cx,cy,r*.8,cx,cy,r*(o.glowSize||2.2));gl.addColorStop(0,o.glow||'rgba(255,240,220,.55)');gl.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gl;x.fillRect(cx-r*3,cy-r*3,r*6,r*6);
 x.save();x.beginPath();x.arc(cx,cy,r,0,PI*2);x.clip();const d=x.createLinearGradient(0,cy-r,0,cy+r);d.addColorStop(0,o.top||'#fff6e0');d.addColorStop(1,o.bottom||o.top||'#ffd9a0');x.fillStyle=d;x.fillRect(cx-r,cy-r,2*r,2*r);
 if(o.craters){const R=rand(o.craters);for(let i=0;i<26;i++){const a=R()*PI*2,d2=R()*r*.85,s=r*(.04+R()*.14);x.globalAlpha=.10+R()*.14;x.fillStyle=o.crater||'#9cc6e0';x.beginPath();x.ellipse(cx+cos(a)*d2,cy+sin(a)*d2,s,s*.85,R()*3,0,7);x.fill()}x.globalAlpha=1}
 if(o.shade){const s=x.createRadialGradient(cx-r*.35,cy-r*.35,r*.2,cx,cy,r*1.05);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(1,o.shade);x.fillStyle=s;x.fillRect(cx-r,cy-r,2*r,2*r)}
 if(o.bands){x.fillStyle=o.bandColour||'#000';for(let i=0;i<o.bands;i++){const y=cy+r*(.25+i*.2),h=r*(.025+i*.022);x.fillRect(cx-r,y,2*r,h)}}x.restore()}
// twinkling stars over the top part of the frame
function stars(seed,n,t,o={},x=g){const R=rand(seed),h=o.h||H*.7;for(let i=0;i<n;i++){const sx=R()*W,sy=R()*h,s=.5+R()*R()*2.2,ph=R()*7,tw=.55+.45*sin(t*(1.5+R()*2.5)+ph);x.globalAlpha=tw*(o.alpha||.9)*(1-sy/h*.5);x.fillStyle=o.colour||'#eaf6ff';x.beginPath();x.arc(sx,sy,s,0,7);x.fill();if(s>2){x.fillRect(sx-s*2.5,sy-.4,s*5,.8);x.fillRect(sx-.4,sy-s*2.5,.8,s*5)}}x.globalAlpha=1}
// constellation: points [[x,y],...], drawn in as k goes 0 to 1
function constellation(pts,k,o={},x=g){const n=pts.length-1,u=ease(k)*n;x.strokeStyle=o.colour||'rgba(170,215,255,.55)';x.lineWidth=o.w||1.1;x.beginPath();x.moveTo(...pts[0]);for(let i=1;i<=n;i++){const f=min(1,max(0,u-(i-1)));if(f<=0)break;x.lineTo(lerp(pts[i-1][0],pts[i][0],f),lerp(pts[i-1][1],pts[i][1],f))}x.stroke();
 pts.forEach(([a,b],i)=>{if(i>u+.01)return;x.fillStyle=o.dot||'#f2fbff';x.beginPath();x.arc(a,b,o.r||2.4,0,7);x.fill()})}
// cel cloud: a row of puffs with a flat lit top and a flat shadow base. o: {fill,shade,light,seed,n}
function cloud(cx,cy,s,o={},x=g){const R=rand(o.seed||1),n=o.n||7,P=[];for(let i=0;i<n;i++){const f=i/(n-1)-.5,rr=s*(.32+.35*(1-abs(f)*1.6)*(.7+.6*R()));P.push([cx+f*s*2.2,cy-rr*.35,rr])}
 const blob=(dy,col,sc=1)=>{x.fillStyle=col;x.beginPath();P.forEach(([a,b,r])=>{x.moveTo(a+r*sc,b+dy);x.arc(a,b+dy,r*sc,0,7)});x.rect(cx-s*1.15,cy-s*.05+dy,s*2.3,s*.5);x.fill()};
 x.save();x.beginPath();x.rect(cx-s*2,cy-s*2,s*4,s*2.15);x.clip();blob(0,o.fill||'#f3e7d6');x.save();x.beginPath();P.forEach(([a,b,r])=>{x.moveTo(a+r,b);x.arc(a,b,r,0,7)});x.rect(cx-s*1.15,cy-s*.05,s*2.3,s*.5);x.clip();blob(s*.16,o.shade||'#d9b9a8',.92);x.restore();
 if(o.light){x.save();x.globalCompositeOperation='source-atop';x.fillStyle=o.light;x.beginPath();P.forEach(([a,b,r])=>{x.moveTo(a-r*.18+r*.62,b-r*.2);x.arc(a-r*.18,b-r*.2,r*.62,0,7)});x.fill();x.restore()}x.restore()}
// birds (small V marks) flying across. k 0-1 for the whole pass
function birds(seed,n,t,o={},x=g){const R=rand(seed);x.strokeStyle=o.colour||'#2a1f3a';x.lineWidth=o.w||2;for(let i=0;i<n;i++){const sp=.6+R()*.6,bx=((R()*W+t*(o.speed||40)*sp)%(W+80))-40,by=(o.y||300)+R()*(o.h||200)+sin(t*.8+i)*8,s=(o.s||9)*(.6+R()*.7),f=sin(t*9*sp+i*2)*.6;x.beginPath();x.moveTo(bx-s,by-s*f);x.quadraticCurveTo(bx-s*.4,by-s*.25,bx,by);x.quadraticCurveTo(bx+s*.4,by-s*.25,bx+s,by-s*f);x.stroke()}}
// falling or drifting bits: kind 'leaf' | 'petal' | 'ember' | 'chip'. wind is pixels per second sideways
function particles(kind,seed,n,t,o={},x=g){const R=rand(seed),cols=o.colours||['#f0a030','#e0642a','#f7c64a'];for(let i=0;i<n;i++){const sp=(o.fall||60)*(.6+R()*.8),ph=R()*100,px=((R()*W+(o.wind||20)*t+sin(t*1.3+ph)*30)%(W+60)+W+60)%(W+60)-30,py=((R()*H+sp*t)%(H+60)+H+60)%(H+60)-30,s=(o.s||8)*(.55+R()*.8),a=t*(1+R()*2)+ph,c=cols[i%cols.length];
 x.save();x.translate(px,py);x.rotate(a);x.globalAlpha=o.alpha||1;x.fillStyle=c;
 if(kind=='leaf'){x.scale(s/10,s/10*(.5+.5*abs(cos(a*1.3))));x.beginPath();for(let j=0;j<5;j++){const q=-PI/2+(j-2)*.62,r2=j==2?10:7.5;x.lineTo(cos(q)*r2,sin(q)*r2);x.lineTo(cos(q+.31)*3.6,sin(q+.31)*3.6)}x.lineTo(0,6);x.closePath();x.fill();x.strokeStyle='rgba(90,40,20,.45)';x.lineWidth=.7;x.beginPath();x.moveTo(0,6);x.lineTo(0,-8);x.stroke()}
 else if(kind=='petal'){x.beginPath();x.ellipse(0,0,s*.55,s*.3*abs(cos(a)),0,0,7);x.fill()}
 else if(kind=='chip'){x.beginPath();x.moveTo(-s*.5,-s*.3);x.lineTo(s*.6,-s*.1);x.lineTo(s*.1,s*.4);x.closePath();x.fill()}
 else{x.globalAlpha=(o.alpha||1)*(.4+.6*abs(sin(t*3+ph)));x.beginPath();x.arc(0,0,s*.25,0,7);x.fill()}x.restore()}}
// soft out-of-focus light spots (bokeh), drawn blurred
function bokeh(seed,n,t,o={},x=g){const R=rand(seed);x.save();x.filter=`blur(${o.blur||6}px)`;for(let i=0;i<n;i++){const bx=R()*W+sin(t*.4+i)*10,by=(o.y||0)+R()*(o.h||H),r=(o.r||30)*(.4+R());x.globalAlpha=(o.alpha||.35)*(.5+.5*R());x.fillStyle=(o.colours||['#fff3c4'])[i%(o.colours||[1]).length];x.beginPath();x.arc(bx,by,r,0,7);x.fill()}x.restore();x.filter='none'}
// a wire hanging between two points (power lines)
function wire(a,b,sag,col='#0c1422',w=1.6,x=g){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(...a);x.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag*2,...b);x.stroke()}
// draw fn onto its own transparent layer (same size as the frame); returns the canvas
function paint(fn){g.save();g.setTransform(1,0,0,1,0,0);const keep=createCanvas(W*K,H*K);keep.getContext('2d').drawImage(cv,0,0);g.clearRect(0,0,W*K,H*K);g.restore();g.save();fn();g.restore();const out=createCanvas(W*K,H*K);out.getContext('2d').drawImage(cv,0,0);g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W*K,H*K);g.drawImage(keep,0,0);g.restore();return out}
// rim light: a thin bright edge on the sides of a figure layer that face the light.
// from: list of [dx,dy] pointing toward the light, colour, glow: soft outer halo 0-1
function rim(fig,from,colour,o={}){const S=W*K,T=H*K,[c,x]=[createCanvas(S,T),null];const cx=c.getContext('2d'),tmp=createCanvas(S,T),tx=tmp.getContext('2d');
 for(const[dx,dy]of from){tx.globalCompositeOperation='source-over';tx.clearRect(0,0,S,T);tx.drawImage(fig,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=colour;tx.fillRect(0,0,S,T);tx.globalCompositeOperation='destination-out';tx.drawImage(fig,-dx*K,-dy*K);cx.drawImage(tmp,0,0)}
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(fig,0,0);g.globalAlpha=o.alpha||1;g.drawImage(c,0,0);if(o.glow){g.globalCompositeOperation='lighter';g.globalAlpha=o.glow;g.filter=`blur(${(o.blur||6)*K}px)`;g.drawImage(c,0,0);g.filter='none'}g.restore()}
// whole-frame finish: bloom (soft glow), grade [colour, mode, alpha], vignette 0-1, grain 0-1
const NOISE=(()=>{const c=createCanvas(256,256),x=c.getContext('2d'),d=x.createImageData(256,256),R=rand(5);for(let i=0;i<d.data.length;i+=4){const v=R()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c})();
function post(o={},t=0){const S=W*K,T=H*K;g.save();g.setTransform(1,0,0,1,0,0);
 if(o.bloom){const s=createCanvas(S/4|0,T/4|0),sx=s.getContext('2d');sx.filter=`brightness(${o.bloomCut||.9}) blur(${(o.bloomSize||10)*K/4}px)`;sx.drawImage(cv,0,0,s.width,s.height);g.globalCompositeOperation='screen';g.globalAlpha=o.bloom;g.drawImage(s,0,0,S,T)}
 for(const[c,m,a]of o.grade||[]){g.globalCompositeOperation=m;g.globalAlpha=a;if(Array.isArray(c)){const q=g.createLinearGradient(0,0,0,T);c.forEach((cc,i)=>q.addColorStop(i/(c.length-1),cc));g.fillStyle=q}else g.fillStyle=c;g.fillRect(0,0,S,T)}
 if(o.vignette){g.globalCompositeOperation='multiply';g.globalAlpha=o.vignette;const v=g.createRadialGradient(S/2,T/2,T*.3,S/2,T/2,T*.75);v.addColorStop(0,'#fff');v.addColorStop(1,o.vignetteColour||'#1a1030');g.fillStyle=v;g.fillRect(0,0,S,T)}
 if(o.grain){g.globalCompositeOperation='overlay';g.globalAlpha=o.grain;const p=g.createPattern(NOISE,'repeat'),f=(t*24|0)*97;g.translate(-(f%256),-((f*3)%256));g.fillStyle=p;g.fillRect(0,0,S+256,T+256)}g.restore()}
// text with a soft shadow; font family 'Bn' covers Bangla and Latin
function title(text,x0,y0,o={}){g.save();g.globalAlpha=o.alpha??1;g.font=`${o.weight||700} ${o.size||42}px Bn, sans-serif`;g.textAlign=o.align||'center';g.shadowColor=o.shadow||'rgba(0,0,0,.45)';g.shadowBlur=o.blur||14;g.fillStyle=o.colour||'#fff';g.fillText(text,x0,y0);g.restore()}
// node film.js still 1,6.5 | node film.js render film.mp4 . Each scene gets {t,T,k}; fade: seconds of dip to black at each cut
function film({cuts,scenes,fps=24,fade=.35}){const N=Math.round(cuts[cuts.length-1]*fps),[,me,mode,a,b,c]=process.argv;
 const draw=f=>{const T=f/fps;let S=0;while(S<scenes.length-1&&T>=cuts[S+1]-1e-6)S++;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';L.setDeform(null);g.fillStyle='#000';g.fillRect(0,0,W,H);const t=T-cuts[S];g.save();scenes[S]({t,T,f,k:t/(cuts[S+1]-cuts[S])});g.restore();
  const e=min(T-cuts[S],cuts[S+1]-T),edge=(S>0&&T-cuts[S]<fade)||(S<scenes.length-1&&cuts[S+1]-T<fade)||(S==0&&T<fade)||(S==scenes.length-1&&cuts[S+1]-T<fade*2);if(edge){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-ease(e/(S==scenes.length-1&&cuts[S+1]-T<fade*2?fade*2:fade));g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W*K,H*K);g.globalAlpha=1}};
 if(mode=='still')for(const x of a.split(',')){draw(Math.round(x*fps));fs.writeFileSync(`still_${x}.jpg`,cv.toBuffer('image/jpeg',90))}
 else if(mode=='part'){const p=spawn(FF,['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',W*K+'x'+H*K,'-r',fps,'-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p',c],{stdio:['pipe','inherit','inherit']});p.on('close',x=>process.exit(x));(async()=>{for(let f=+a;f<+b;f++){draw(f);if(!p.stdin.write(Buffer.from(g.getImageData(0,0,W*K,H*K).data.buffer)))await new Promise(r=>p.stdin.once('drain',r))}p.stdin.end()})()}
 else if(mode=='render'){const n=min(4,require('os').cpus().length),out=a||'film.mp4',ps=[];for(let i=0;i<n;i++)ps.push(new Promise((ok,no)=>spawn(process.execPath,[me,'part',Math.round(N*i/n),Math.round(N*(i+1)/n),`part_${i}.mp4`],{stdio:'inherit'}).on('close',x=>x?no(Error('part '+i+' failed')):ok())));
  Promise.all(ps).then(()=>{fs.writeFileSync('parts_list.txt',ps.map((_,i)=>`file 'part_${i}.mp4'\n`).join(''));spawn(FF,['-y','-v','error','-f','concat','-i','parts_list.txt','-c','copy',out],{stdio:'inherit'}).on('close',x=>{ps.forEach((_,i)=>fs.unlinkSync(`part_${i}.mp4`));fs.unlinkSync('parts_list.txt');console.log(x?'FAILED':'OK '+out);process.exit(x)})}).catch(e=>{console.error(e.message);process.exit(1)})}}
// sway: a wind offset that grows along a strand (u 0 at the root, 1 at the tip)
const sway=(t,u,amp=10,sp=2.2,ph=0)=>amp*u*u*sin(t*sp+ph-u*2.2);
// ribbon: a closed outline for a flowing strand (ponytail, scarf tail, cape). at(u) gives the centre [x,y] for u 0-1,
// width(u) its width; the tip is sharp. Pass the result to shape()
function ribbon(at,width,n=14){const A=[],B=[];for(let i=0;i<=n;i++){const u=i/n,p=at(u),q=at(min(1,u+.01)),r=at(max(0,u-.01)),dx=q[0]-r[0],dy=q[1]-r[1],l=hypot(dx,dy)||1,w=width(u)/2;A.push([p[0]-dy/l*w,p[1]+dx/l*w]);B.push([p[0]+dy/l*w,p[1]-dx/l*w])}const tip=at(1);return[[...A[0],1],...A.slice(1,-1),[tip[0],tip[1],1],...B.slice(1,-1).reverse(),[...B[0],1]]}
module.exports={...L,film,rand,lerp,ease,sky,disc,stars,constellation,cloud,birds,particles,bokeh,wire,paint,rim,post,title,sway,ribbon,canvas};
