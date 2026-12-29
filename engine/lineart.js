// Clean ink-and-flat-colour character art: brush-weight outlines, one shadow tone, cloth folds, white page.
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const {createCanvas,GlobalFonts}=require(require.resolve('@napi-rs/canvas',{paths:[process.cwd(),__dirname]}));
GlobalFonts.registerFromPath(path.join(__dirname,'../fonts/NotoSansBengali-Bold.ttf'),'Bn');
const [W,H]=(process.env.ANIME_SIZE||'1600x2000').split('x').map(Number),K=+(process.env.ANIME_SCALE||1.5);
const cv=createCanvas(W*K,H*K),g=cv.getContext('2d');g.scale(K,K);g.lineJoin='round';g.lineCap='round';
const INK='#17151c',{hypot,sin,max,min,PI}=Math;
// smooth curve through points; [x,y,1] is a sharp corner
let DF=null;const setDeform=f=>{DF=f};
function curve(p,closed){if(DF)p=p.map(q=>{const d=DF(q[0],q[1]);return[d[0],d[1],q[2]]});const out=[];let n=p.length;if(closed){let c=p.findIndex(q=>q[2]);if(c<0){const q=i=>p[(i+n)%n];for(let i=0;i<n;i++)seg(q(i-1),q(i),q(i+1),q(i+2),out);out.push(out[0]);return out}p=[...p.slice(c),...p.slice(0,c),p[c]];n=p.length}
 let s=0;for(let i=1;i<n;i++)if(p[i][2]||i==n-1){const r=p.slice(s,i+1);for(let j=0;j<r.length-1;j++)seg(r[j-1]||r[j],r[j],r[j+1],r[j+2]||r[j+1],out);s=i}out.push(p[n-1].slice(0,2));return out}
function seg(a,b,c,d,out){const n=max(4,Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/4));for(let i=0;i<n;i++){const t=i/n,u=t*t,v=u*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*v);out.push([f(0),f(1)])}}
const trace=q=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};
// brush outline: heavier on the lower-left (shadow) side, slightly uneven like a hand
function contour(q,w,col=INK){let s=0;g.fillStyle=col;const L=[],R=[];for(let i=0;i<q.length;i++){const a=q[max(0,i-1)],b=q[min(q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1;s+=i?hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]):0;const nx=-dy/l,ny=dx/l,ww=w*(.8+.22*sin(s*.021)+.14*sin(s*.057+2)+.22*Math.abs(ny*.6-nx*.5));L.push([q[i][0]+nx*ww/2,q[i][1]+ny*ww/2]);R.push([q[i][0]-nx*ww/2,q[i][1]-ny*ww/2])}
 for(let i=1;i<q.length;i++){g.beginPath();g.moveTo(...L[i-1]);g.lineTo(...L[i]);g.lineTo(...R[i]);g.lineTo(...R[i-1]);g.closePath();g.fill();const r=hypot(L[i][0]-R[i][0],L[i][1]-R[i][1])/2;g.beginPath();g.arc(q[i][0],q[i][1],r,0,7);g.fill()}}
// pen stroke: needle ends. o.a / o.b = 1 keeps that end thick
function pen(p,w=4,col=INK,o={}){const q=curve(p),n=q.length-1;if(n<1)return;const L=[],R=[];q.forEach((c,i)=>{const a=q[max(0,i-1)],b=q[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,t=i/n,k=(o.a?1:min(1,t/.35))*(o.b?1:min(1,(1-t)/.6)),ww=w*Math.pow(sin(PI/2*k),.8)/2;L.push([c[0]-dy/l*ww,c[1]+dx/l*ww]);R.push([c[0]+dy/l*ww,c[1]-dx/l*ww])});trace(L.concat(R.reverse()));g.closePath();g.fillStyle=col;g.fill()}
// flat shape; inside(fn) draws shadows clipped to it, before the outline
function shape(p,fill,inside,w=5.5){const q=curve(p,true);trace(q);g.closePath();g.fillStyle=fill;g.fill();if(inside){g.save();g.clip();inside();g.restore()}if(w)contour(q,w)}
const flat=(p,c)=>{trace(curve(p,true));g.closePath();g.fillStyle=c;g.fill()};
const folds=(list,col=INK)=>list.forEach(([w,...p])=>pen(p,w,col));
const save=f=>{fs.writeFileSync(f,cv.toBuffer('image/png'));console.log('OK',f)};
// keep what was just drawn as a picture, so a still background is drawn once
const layer=fn=>{g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W*K,H*K);g.restore();fn();const c=createCanvas(W*K,H*K);c.getContext('2d').drawImage(cv,0,0);return c};
// node film.js still 1,2.5 | node film.js render film.mp4      (set ANIME_SIZE=1280x720, ANIME_SCALE=1.5 for 1080p)
function film({cuts,scenes,fps=24}){const N=Math.round(cuts[cuts.length-1]*fps),[,me,mode,a,b,c]=process.argv;const draw=f=>{const T=f/fps;let S=0;while(S<scenes.length-1&&T>=cuts[S+1]-1e-6)S++;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';DF=null;g.fillStyle='#fff';g.fillRect(0,0,W,H);const t=T-cuts[S];scenes[S]({t,T,f,q:Math.floor(T*12+1e-6)/12,k:t/(cuts[S+1]-cuts[S])})};
 if(mode=='still')for(const x of a.split(',')){draw(Math.round(x*fps));fs.writeFileSync(`still_${x}.jpg`,cv.toBuffer('image/jpeg',90))}
 else if(mode=='part'){const p=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',W*K+'x'+H*K,'-r',fps,'-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',c],{stdio:['pipe','inherit','inherit']});p.on('close',x=>process.exit(x));(async()=>{for(let f=+a;f<+b;f++){draw(f);if(!p.stdin.write(Buffer.from(g.getImageData(0,0,W*K,H*K).data.buffer)))await new Promise(r=>p.stdin.once('drain',r))}p.stdin.end()})()}
 else if(mode=='render'){const n=min(4,require('os').cpus().length),out=a||'film.mp4',ps=[];for(let i=0;i<n;i++)ps.push(new Promise((ok,no)=>spawn(process.execPath,[me,'part',Math.round(N*i/n),Math.round(N*(i+1)/n),`part_${i}.mp4`],{stdio:'inherit'}).on('close',x=>x?no(Error('part '+i+' failed')):ok())));
  Promise.all(ps).then(()=>{fs.writeFileSync('parts_list.txt',ps.map((_,i)=>`file 'part_${i}.mp4'\n`).join(''));spawn('ffmpeg',['-y','-v','error','-f','concat','-i','parts_list.txt','-c','copy',out],{stdio:'inherit'}).on('close',x=>{ps.forEach((_,i)=>fs.unlinkSync(`part_${i}.mp4`));fs.unlinkSync('parts_list.txt');console.log(x?'FAILED':'OK '+out);process.exit(x)})}).catch(e=>{console.error(e.message);process.exit(1)})}}
const talk=(t,v)=>v&&t>v[0]&&t<v[1]?.2+.8*Math.abs(sin((((t*12)|0)/12)*11.3)*Math.cos((((t*12)|0)/12)*5.1)):0;
const blink=t=>{const u=t%2.9;return u>2.72?(u>2.76&&u<2.85?0:.45):1};
module.exports={setDeform,layer,film,talk,blink,W,H,K,g,cv,INK,curve,pen,shape,flat,folds,contour,trace,save};
