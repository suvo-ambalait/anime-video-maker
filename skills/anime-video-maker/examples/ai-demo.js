// Bring AI anime pictures to life: slow camera, the character cut out and moved apart from the background (2.5D),
// rim light, particles, bloom. Pictures come from scripts/local_image.py (shot1.png + shot1_cut.png, ...).
// SKILL=/path/to/skill node ai-demo.js still 2,7,12   |   node ai-demo.js render demo.mp4
const P=require((process.env.SKILL||require('path').join(__dirname,'..'))+'/engine/poster.js');
const {g,W,H,K,paint,rim,post,particles,bokeh,birds,stars,title,ease}=P,fs=require('fs');
const {loadImage}=require(require.resolve('@napi-rs/canvas',{paths:[process.cwd(),__dirname]}));
const {sin,max}=Math;
// draw a picture to cover the frame; z zoom, (px,py) pan in pixels
function cover(img,z=1,px=0,py=0){const s=max(W/img.width,H/img.height)*z,w=img.width*s,h=img.height*s;g.imageSmoothingQuality='high';g.drawImage(img,(W-w)/2+px,(H-h)/2+py,w,h)}
// one shot: background moves a little, character a little more (parallax), then light and life on top
function shot(A,o){return({t,k,T})=>{const z=1.04+.07*ease(k),bx=o.pan*(k-.5),by=-6*ease(k);
 cover(A.bg,z,bx,by);
 if(A.cut){const fig=paint(()=>cover(A.cut,z*1.03+.004*sin(t*1.7),bx*1.9,by*1.6+sin(t*1.7)*1.5));rim(fig,o.rimFrom,o.rim,{glow:o.glow,blur:6,alpha:.55})}
 o.life(t,k);post({bloom:.22,bloomSize:12,grade:o.grade,vignette:.35,vignetteColour:o.vig,grain:.04},t);
 if(o.end&&T>13.2){const e=ease((T-13.2)/.7);g.save();g.setTransform(K,0,0,K,0,0);const q=g.createLinearGradient(0,H*.7,0,H);q.addColorStop(0,'rgba(20,8,4,0)');q.addColorStop(1,`rgba(20,8,4,${.75*e})`);g.fillStyle=q;g.fillRect(0,H*.7,W,H*.3);
  title('Anime Video Maker',W/2,H*.85,{size:50,alpha:e});title('AI ছবি (ফ্রি মডেল, নিজের কম্পিউটারে) · কোডে অ্যানিমেশন',W/2,H*.85+52,{size:23,alpha:e,colour:'#ffe2b0'});g.restore()}}}
(async()=>{const L=async n=>({bg:await loadImage(fs.readFileSync(n+'.png')),cut:fs.existsSync(n+'_cut.png')?await loadImage(fs.readFileSync(n+'_cut.png')):null});
 const [a,b,c]=await Promise.all(['shot1','shot2','shot3'].map(L));
 P.film({cuts:[0,5,10,15],fps:24,scenes:[
  shot(a,{pan:-14,rimFrom:[[3,-3],[-3,-3]],rim:'#e6f6ff',glow:.35,grade:[[['#0a1a40','#2a5a8a'],'soft-light',.25]],vig:'#061028',
   life:(t)=>{stars(3,90,t,{h:H*.45,alpha:.6});particles('ember',5,24,t,{colours:['#cfe8ff','#ffffff'],wind:8,fall:-12,s:9,alpha:.8})}}),
  shot(b,{pan:16,rimFrom:[[3,-3],[-3,-3]],rim:'#ffb98c',glow:.35,grade:[[['#5a2a8a','#ff9a5a'],'soft-light',.22]],vig:'#2a1240',
   life:(t)=>{birds(4,6,t,{y:220,h:200,speed:-30,colour:'#3a2150'});particles('chip',21,28,t,{colours:['#ff9c6a','#f6c08a','#c0485a'],wind:-90,fall:30,s:9})}}),
  shot(c,{pan:-10,rimFrom:[[-3,-3],[3,-3]],rim:'#fff0b4',glow:.35,grade:[[['#ffd27a','#c0502a'],'soft-light',.2]],vig:'#5a2410',end:1,
   life:(t)=>{bokeh(5,14,t,{r:14,blur:4,alpha:.35,colours:['#fff7d8','#ffe2a0'],h:H*.6});particles('leaf',8,14,t,{colours:['#f2a02a','#e0602a','#f7cf4a','#c8401e'],wind:30,fall:70,s:16})}})]})})();
