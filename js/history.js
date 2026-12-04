(()=>{
const stage=document.getElementById('stage');
// the collage is cropped to the 1440×873 frame: the red margins of a wide window stay empty
const crop=document.createElement('div');crop.className='h-crop';
if(window.MOB){const box=document.createElement('div');box.className='h-box';box.appendChild(crop);stage.insertBefore(box,document.getElementById('strip'))}else stage.prepend(crop);

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const POP='cubic-bezier(.34,1.6,.55,1)',OUT='cubic-bezier(.5,0,.9,.4)',EASE='cubic-bezier(.6,0,.2,1)';
// Geometry from Figma (Section 3, collages v2): [key, kind, boxLeft, boxTop, boxW, boxH, innerW, innerH, transform, opts]
// kinds: paper (lays down), land (wipes in), card (pops), grow (grows up from its base), detail (pops & sways), sign (pops, no sway)
// opts: src (file in img/), crop (inner img box), pos (object-position); a key repeated in the next scene travels there
const S=[
 {y:'5000',suf:' до н. э.',cap:'мыс над слиянием Савы и Дуная',els:[
   ['h1-paper','paper',745.0,411.0,663.0,286.0,0,0,'',{src:'h/h1-paper.webp'}],
   ['h1-arch','sign',1017.0,272.0,340.001,278.644,0,0,'',{src:'h/2dbb5.svg'}],
   ['h1-land','land',627.0,388.0,603.0,329.0,0,0,'',{src:'h/h1-land.webp'}],
   ['h1-vhc','detail',1066.0,350.0,221.0,253.0,0,0,'',{src:'h/h1-vhc.webp'}],
   ['h1-grid','sign',1115.0,623.0,242.449,94.15,0,0,'',{src:'h/cf0eb.svg'}],
   ['h1-img','paper',713.0,179.0,695.0,743.0,695.0,743.0,'rotate(180deg) scaleY(-1)',{crop:'left:-89.83%;top:-24.09%;width:194.05%;height:136.07%',src:'h/h1-img.webp'}],
   ['h1-vinca','land',764.0,117.0,505.091,402.23,447.366,310.916,'rotate(167.21deg) scaleY(-1)',{src:'h/h1-vinca.webp'}],
   ['h1-mask','detail',1162.0,164.0,167.803,156.64,142.156,127.073,'rotate(13.44deg)',{src:'h/h1-mask.webp'}],
   ['h1-sit','detail',698.0,455.0,93.0,192.0,0,0,'',{src:'h/h1-sit.webp'}],
   ['h1-idol1','detail',1020.98,596.73,111.03,179.546,71.0,167.0,'rotate(-14.69deg)',{src:'h/h1-idol1.webp'}],
   ['h1-idol2','detail',1273.0,343.0,67.876,101.819,51.078,93.865,'rotate(10.88deg)',{src:'h/h1-idol2.webp'}]]},
 {y:'279',suf:' до н. э.',cap:'кельты · сингидун',els:[
   ['h2-img','paper',195.0,-42.0,1186.0,889.0,0,0,'',{src:'h/h2-img.webp'}],
   ['h2-grid','sign',993.0,217.0,278.0,253.65,0,0,'',{src:'h/2a344.svg'}],
   ['h2-land','land',776.0,325.0,537.773,354.206,500.154,279.156,'rotate(-9.03deg)',{src:'h/h2-land.webp'}],
   ['h2-land2','land',1087.0,39.0,543.143,450.4,509.321,407.207,'rotate(-174.96deg) scaleY(-1)',{pos:'50% 100%',src:'h/h2-land2.webp'}],
   ['h2-tork','detail',1073.0,502.0,288.052,284.394,239.0,234.0,'rotate(13.85deg)',{src:'h/h2-tork.webp'}],
   ['h2-torc','detail',802.0,295.0,157.0,158.0,0,0,'',{src:'h/h2-torc.webp'}],
   ['h2-coin','detail',900.0,613.0,93.0,91.0,0,0,'',{src:'h/h2-coin.webp'}],
   ['h2-glass','detail',1239.0,449.0,108.0,73.0,0,0,'',{src:'h/h2-glass.webp'}]]},
 {y:'86',suf:' н. э.',cap:'римляне · сингидунум',els:[
   ['h3-grid','sign',1177.0,435.0,152.0,367.369,0,0,'',{src:'h/9c684.svg'}],
   ['h3-col','sign',956.0,150.26,72.0,676.48,0,0,'',{src:'h/3f023.svg'}],
   ['h3-img','paper',666.0,90.0,723.0,713.0,0,0,'',{crop:'left:-90.32%;top:-28.91%;width:195.44%;height:148.56%',src:'h/h3-img.webp'}],
   ['h3-land','land',527.0,475.0,862.0,287.0,862.0,287.0,'rotate(180deg) scaleY(-1)',{pos:'50% 100%',src:'h/h3-land.webp'}],
   ['h3-land2','land',763.0,449.0,238.872,148.67,226.0,123.0,'rotate(-173.26deg) scaleY(-1)',{src:'h/h3-land2.webp'}],
   ['h3-v1','sign',1079.0,523.0,22.0,23.0,0,0,'',{src:'h/c16e2.svg'}],
   ['h3-v2','sign',1121.0,286.0,18.0,20.0,0,0,'',{src:'h/04588.svg'}],
   ['h3-v3','sign',1070.0,306.0,40.0,44.0,0,0,'',{src:'h/c0834.svg'}],
   ['h3-v4','sign',897.0,369.0,28.0,31.0,0,0,'',{src:'h/46fed.svg'}],
   ['h3-bottle','detail',1039.0,338.0,284.36,382.38,198.0,341.0,'rotate(16.01deg)',{src:'h/h3-bottle.webp'}],
   ['h3-helm','detail',879.0,234.0,245.885,282.1,228.0,267.0,'rotate(-3.96deg)',{src:'h/h3-helm.webp'}],
   ['h3-coin','detail',1130.0,225.0,85.0,83.0,0,0,'',{src:'h/h3-coin.webp'}],
   ['h3-helm2','detail',564.0,524.0,232.525,227.858,184.849,177.319,'rotate(19.01deg)',{src:'h/h3-helm2.webp'}]]},
 {y:'878',suf:' н. э.',cap:'первое имя · београд',els:[
   ['h4-land','land',929.0,582.0,429.118,257.291,412.41,224.951,'rotate(-4.6deg)',{src:'h/h4-land.webp'}],
   ['h4-chalice','detail',860.65,364.46,196.94,209.753,194.0,207.0,'rotate(0.82deg)',{src:'h/h4-chalice.webp'}],
   ['h4-coin','detail',1156.0,326.0,158.0,168.0,0,0,'',{src:'h/h4-coin.webp'}],
   ['h4-solid','detail',1067.0,215.0,126.0,127.0,0,0,'',{src:'h/h4-solid.webp'}],
   ['h4-cross','detail',1172.0,80.0,126.945,156.061,116.153,147.736,'rotate(-4.32deg)',{src:'h/h4-cross.webp'}],
   ['h4-ivory','detail',882.0,128.0,129.44,174.513,108.0,161.0,'rotate(8.03deg)',{src:'h/h4-ivory.webp'}],
   ['h4-pcross','detail',661.0,529.0,211.0,179.0,0,0,'',{src:'h/h4-pcross.webp'}]]},
 {y:'1521',cap:'османы · торговый узел',els:[
   ['h-panorama','land',372.0,462.0,1068.0,453.0,0,0,'',{src:'h/h-panorama.webp'}],
   ['h5-img','paper',628.0,-31.0,812.0,914.0,0,0,'',{crop:'left:-72.78%;top:-14.79%;width:172.78%;height:114.97%',src:'h/h5-img.webp'}],
   ['h5-osman','detail',1025.0,242.0,266.0,513.0,0,0,'',{src:'h/h5-osman.webp'}],
   ['h5-ewer','detail',855.21,523.99,161.935,229.766,0,0,'',{src:'h/h5-ewer.webp'}],
   ['h5-dish','detail',917.0,113.0,170.0,169.0,0,0,'',{src:'h/h5-dish.webp'}],
   ['h5-tile','detail',1132.0,92.0,254.0,478.0,254.0,478.0,'rotate(180deg) scaleY(-1)',{src:'h/h5-tile.webp'}],
   ['h5-land2','land',553.0,548.0,400.0,218.0,0,0,'',{src:'h/h5-land2.webp'}],
   ['h5-dzh','detail',421.0,584.0,279.0,152.0,0,0,'',{src:'h/h5-dzh.webp'}],
   ['h5-lamp','detail',824.0,308.0,155.772,174.806,95.0,147.0,'rotate(-30deg)',{src:'h/h5-lamp.webp'}]]},
 {y:'1717',cap:'австрийская империя',els:[
   ['h6-img8','paper',92.0,-62.0,1301.0,975.0,0,0,'',{src:'h/h6-img8.webp'}],
   ['h6-img3','paper',257.0,118.0,971.0,728.0,0,0,'',{src:'h/h6-img3.webp'}],
   ['h-panorama','land',400.0,436.0,1023.0,434.0,0,0,'',{src:'h/h-panorama.webp'}],
   ['h6-facade','grow',657.0,426.0,509.0,277.0,0,0,'',{src:'h/h6-facade.webp'}],
   ['h6-orel','detail',835.0,333.0,154.0,103.0,0,0,'',{src:'h/h6-orel.webp'}],
   ['h6-stand','detail',1074.0,326.0,275.84,275.84,244.0,244.0,'rotate(-8.07deg)',{src:'h/h6-stand.webp'}],
   ['h6-cruc','detail',621.0,460.0,110.0,283.0,0,0,'',{src:'h/h6-cruc.webp'}],
   ['h6-cup','detail',969.0,649.0,148.0,139.0,0,0,'',{src:'h/h6-cup.webp'}],
   ['h6-medal','detail',987.0,198.0,87.0,87.0,0,0,'',{src:'h/h6-medal.webp'}]]},
 {y:'2012',cap:'новый белград',els:[
   ['h7-tower','grow',1229.0,244.0,140.0,321.0,0,0,'',{src:'h/h7-tower.webp'}],
   ['h7-img','paper',533.0,148.0,886.0,596.0,0,0,'',{crop:'left:-46.44%;top:-35.07%;width:146.5%;height:163.26%',src:'h/h7-img.webp'}],
   ['h7-geneks','grow',1108.0,292.0,126.0,186.0,0,0,'',{src:'h/h7-geneks.webp'}],
   ['h7-bridge','grow',817.0,283.0,558.0,304.0,0,0,'',{src:'h/h7-bridge.webp'}],
   ['h7-bw','grow',835.0,172.0,162.0,393.0,0,0,'',{src:'h/h7-bw.webp'}],
   ['h7-tram','detail',1104.0,479.0,250.0,137.0,0,0,'',{src:'h/h7-tram.webp'}],
   ['h7-s0','sign',1229.0,702.0,16.516,12.808,0,0,'',{src:'h/a5f2e.svg'}],
   ['h7-s1','sign',1344.0,321.0,19.886,9.775,0,0,'',{src:'h/2bf50.svg'}],
   ['h7-s2','sign',1364.0,306.0,13.819,14.831,0,0,'',{src:'h/bdef0.svg'}],
   ['h7-s3','sign',835.0,449.0,16.516,12.808,0,0,'',{src:'h/a5f2e.svg'}],
   ['h7-s4','sign',1256.0,616.0,12.471,14.493,0,0,'',{src:'h/7e8f4.svg'}],
   ['h7-s5','sign',1317.0,676.0,12.471,14.493,0,0,'',{src:'h/7e8f4.svg'}],
   ['h7-s6','sign',1357.97,534.0,12.551,14.493,0,0,'',{src:'h/1a2a7.svg'}],
   ['h7-s7','sign',1237.0,231.0,9.438,13.482,0,0,'',{src:'h/da3fc.svg'}],
   ['h7-s8','sign',1253.0,256.0,9.438,13.482,0,0,'',{src:'h/da3fc.svg'}],
   ['h7-s9','sign',1357.0,436.0,14.156,9.775,0,0,'',{src:'h/ec1e8.svg'}],
   ['h7-s10','sign',1058.0,283.0,13.819,14.831,0,0,'',{src:'h/bdef0.svg'}],
   ['h7-s11','sign',1209.0,715.0,19.886,9.775,0,0,'',{src:'h/2bf50.svg'}],
   ['h7-s12','sign',1084.0,702.0,12.471,14.493,0,0,'',{src:'h/7e8f4.svg'}],
   ['h7-s13','sign',804.0,630.0,12.808,12.134,0,0,'',{src:'h/2c8e4.svg'}],
   ['h7-s14','sign',753.0,565.0,19.886,9.775,0,0,'',{src:'h/2bf50.svg'}],
   ['h7-s15','sign',1033.0,293.0,13.145,10.773,0,0,'',{src:'h/822f7.svg'}],
   ['h7-s16','sign',823.0,426.0,12.471,14.493,0,0,'',{src:'h/7e8f4.svg'}],
   ['h7-s17','sign',807.0,449.0,13.819,13.819,0,0,'',{src:'h/d4bd8.svg'}],
   ['h7-s18','sign',1076.0,511.0,13.819,14.831,0,0,'',{src:'h/bdef0.svg'}],
   ['h7-s19','sign',1217.0,440.0,19.886,9.775,0,0,'',{src:'h/2bf50.svg'}],
   ['h7-s20','sign',1076.97,725.0,12.551,14.493,0,0,'',{src:'h/1a2a7.svg'}],
   ['h7-s21','sign',956.0,506.0,19.886,9.775,0,0,'',{src:'h/2bf50.svg'}],
   ['h7-s22','sign',730.0,582.0,14.156,9.775,0,0,'',{src:'h/ec1e8.svg'}],
   ['h7-s23','sign',1369.0,552.0,16.516,12.808,0,0,'',{src:'h/a5f2e.svg'}],
   ['h7-s24','sign',1379.97,350.0,12.551,14.493,0,0,'',{src:'h/1a2a7.svg'}],
   ['h7-s25','sign',1230.0,421.0,13.145,10.773,0,0,'',{src:'h/822f7.svg'}]]},
 {y:'2027',cap:'наше время · город к экспо',els:[
   ['h8-v0','sign',848.0,157.0,126.327,135.571,0,0,'',{src:'h/b0df0.svg'}],
   ['h8-img7','paper',85.0,-81.0,1269.0,951.0,0,0,'',{src:'h/h8-img7.webp'}],
   ['h8-star','sign',876.46,307.0,31.81,36.731,0,0,'',{src:'h/8d34c.svg'}],
   ['h8-img4','paper',483.0,217.0,916.0,589.0,0,0,'',{crop:'left:-38.86%;top:-45.55%;width:138.86%;height:161.89%',src:'h/h8-img4.webp'}],
   ['h8-kula','grow',874.0,242.0,434.0,506.0,0,0,'',{src:'h/h8-kula.webp'}],
   ['h8-u','sign',1157.0,571.0,130.644,107.073,0,0,'',{src:'h/c3171.svg'}],
   ['h8-v1','sign',787.0,270.0,61.0,42.0,0,0,'',{src:'h/a989a.svg'}],
   ['h8-v2','sign',1271.0,495.0,23.918,34.169,0,0,'',{src:'h/2d14c.svg'}],
   ['h8-v3','sign',1298.0,449.0,35.023,35.023,0,0,'',{src:'h/fbbdc.svg'}],
   ['h8-v4','sign',1220.0,646.0,134.0,126.947,0,0,'',{src:'h/748a1.svg'}],
   ['h8-v5','sign',1295.0,603.0,41.857,32.46,0,0,'',{src:'h/faaf3.svg'}],
   ['h8-v6','sign',1068.0,664.0,203.0,157.429,0,0,'',{src:'h/31f7b.svg'}]]}
];
const geo=e=>{const [,,L,T,W,H,iw,ih,tr]=e;const w=iw||W,h=ih||H;
  return {left:(L+W/2-w/2)+'px',top:(T+H/2-h/2)+'px',width:w+'px',height:h+'px',transform:tr||'none'}};
// preload
new Set(S.flatMap(s=>s.els.map(e=>e[9].src))).forEach(n=>{const im=new Image();im.src=`img/${n}`});
const rnd=(a,b)=>a+Math.random()*(b-a);
const anim=(el,f,o)=>reduce?el.animate([f[f.length-1]],{duration:1,fill:'forwards'}):el.animate(f,o);
const live=new Map(); // key -> {el,fx,kind}

function create(e){
  const [key,kind,,,,,,,,o={}]=e;
  const el=document.createElement('div');el.className='el';
  const fx=document.createElement('div');fx.className='fx'+(o.crop?' crop':'');
  const sw=document.createElement('div');sw.className='sw';
  const img=document.createElement('img');img.src=`img/${o.src}`;img.alt='';img.decoding='async';
  if(o.crop){img.style.cssText='position:absolute;max-width:none;object-fit:fill;'+o.crop}
  if(o.pos){img.style.objectPosition=o.pos;img.style.objectFit='fill'} // Figma 'object-bottom' without cover = the whole image, not a crop
  if(o.src.endsWith('.svg'))img.style.objectFit='fill';
  sw.appendChild(img);fx.appendChild(sw);el.appendChild(fx);
  Object.assign(el.style,geo(e));crop.appendChild(el);
  if(!reduce){
    if(kind==='detail')sw.style.animation=`sway ${rnd(2.8,4).toFixed(2)}s ${(-rnd(0,3)).toFixed(2)}s ease-in-out infinite`;
    if(key.startsWith('river'))sw.style.animation='drift 6s ease-in-out infinite';
  }
  return {el,fx,kind};
}
function enter(r,delay){
  const {fx,kind}=r;
  const F={
    paper:[{transform:'translateY(-50px) rotate(5deg)',opacity:0},{transform:'none',opacity:1}],
    land:[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
    card:[{transform:'scale(.6) rotate(-6deg)',opacity:0},{transform:'none',opacity:1}],
    grow:[{transformOrigin:'50% 100%',transform:'scaleY(.35)',clipPath:'inset(100% 0 0 0)'},{transformOrigin:'50% 100%',transform:'none',clipPath:'inset(0 0 0 0)'}],
    detail:[{transform:`scale(.15) rotate(${rnd(-20,20)}deg)`,opacity:0},{transform:'none',opacity:1}],
    sign:[{transform:`scale(0) rotate(${rnd(-90,90)}deg)`,opacity:0},{transform:'none',opacity:1}]}[kind];
  const dur={paper:600,land:800,card:600,grow:900,detail:520,sign:420}[kind];
  const ease={paper:POP,land:EASE,card:POP,grow:'cubic-bezier(.2,.9,.2,1)',detail:POP,sign:POP}[kind];
  anim(fx,F,{duration:dur,delay,easing:ease,fill:'both'});
}
function leave(r,delay){
  const a=anim(r.fx,[{transform:'none',opacity:1},{transform:`translateY(40px) rotate(${rnd(-10,10)}deg) scale(.8)`,opacity:0}],
    {duration:300,delay,easing:OUT,fill:'forwards'});
  const done=()=>r.el.remove(); if(reduce)done(); else a.onfinish=done;
}
const DELAY={paper:0,land:150,card:300,grow:450,detail:750,sign:900};
function show(s){
  const keys=new Set(s.els.map(e=>e[0]));
  let i=0;[...live].forEach(([k,r])=>{if(!keys.has(k)){leave(r,i++*50);live.delete(k)}});
  const cnt={};
  s.els.forEach((e,idx)=>{
    const [key,kind,,,,,,,,o={}]=e;const z=o.under?1:10+idx;
    if(live.has(key)){ // carried over: travel to the new position
      const r=live.get(key);r.el.style.zIndex=z;const g=geo(e);const cs=r.el.style;
      const from={left:cs.left,top:cs.top,width:cs.width,height:cs.height,transform:cs.transform||'none'};
      Object.assign(r.el.style,g);
      if(JSON.stringify(from)!==JSON.stringify(g))anim(r.el,[from,g],{duration:900,easing:EASE});
    } else {
      const r=create(e);r.el.style.zIndex=z;live.set(key,r);
      cnt[kind]=(cnt[kind]||0);enter(r,250+DELAY[kind]+cnt[kind]++*(kind==='grow'?220:kind==='sign'?35:130));
    }
  });
}
// date strip
const numEl=document.getElementById('num'),capEl=document.querySelector('#cap span'),dot=document.getElementById('dot');
let dotX=0;
function setYear(s,idx){
  anim(capEl,[{transform:'none',opacity:1},{transform:'translateY(-100%)',opacity:0}],{duration:160,fill:'forwards'})
   .onfinish=()=>{capEl.textContent=s.cap;anim(capEl,[{transform:'translateY(100%)',opacity:0},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})};
  const x=(document.getElementById('line').offsetWidth||853)*idx/(S.length-1);
  anim(dot,[{transform:`translateX(${dotX}px)`},{transform:`translateX(${x}px)`}],{duration:idx===0?700:600,easing:EASE,fill:'forwards'});dotX=x;
  numEl.innerHTML='';
  const ds=[...s.y].map((ch,i)=>{const d=document.createElement('span');d.className='d';d.textContent=reduce?ch:String(Math.floor(Math.random()*10));numEl.appendChild(d);return [d,ch,i]});
  if(s.suf){const f=document.createElement('span');f.className='suf';f.textContent=s.suf;numEl.appendChild(f);
    anim(f,[{opacity:0},{opacity:1}],{duration:300,delay:450,fill:'both'})}
  if(reduce)return;
  ds.forEach(([d,ch,i])=>{let n=0;const stop=5+i*2;
    const t=setInterval(()=>{
      if(++n>=stop){clearInterval(t);d.textContent=ch;d.animate([{transform:'translateY(-16%) scaleY(1.1)'},{transform:'translateY(4%) scaleY(.94)'},{transform:'none'}],{duration:280,easing:'ease-out'})}
      else d.textContent=String(Math.floor(Math.random()*10));
    },45);});
}
let k=0;
// phone: each scene is fitted into the collage window with safe margins (its pieces' bounding box, papers left out — they are backdrops)
const fitScene=sc=>{if(!window.MOB)return;const box=crop.parentNode,W=box.clientWidth,H=box.clientHeight,PAD=20;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  sc.els.forEach(e=>{if(e[1]==='paper')return;x0=Math.min(x0,Math.max(0,e[2]));y0=Math.min(y0,Math.max(0,e[3]));x1=Math.max(x1,Math.min(1440,e[2]+e[4]));y1=Math.max(y1,Math.min(873,e[3]+e[5]))});
  if(x1<=x0)return;const k=Math.min((W-2*PAD)/(x1-x0),(H-2*PAD)/(y1-y0));
  crop.style.transform=`translate(${(W-(x1-x0)*k)/2-x0*k}px,${(H-(y1-y0)*k)/2-y0*k}px) scale(${k})`};
let fitK=0;if(window.MOB)addEventListener('resize',()=>fitScene(S[fitK]));
function play(){fitK=k;fitScene(S[k]);show(S[k]);setYear(S[k],k);k=(k+1)%S.length}
// no autoplay: the first era is shown once, then the visitor turns the eras with the arrows
function go(d){k=((k-1+d)%S.length+S.length)%S.length;play()}
document.getElementById('hPrev').addEventListener('click',()=>go(-1));
document.getElementById('hNext').addEventListener('click',()=>go(1));
// phone: swipe the collage left/right to turn the eras (vertical scroll stays with the page)
if(window.MOB){const box=stage.querySelector('.h-box');let x0=null,y0=0;
  box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  box.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)go(dx<0?1:-1)},{passive:true});}
anim(document.getElementById('line'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:800,easing:EASE,fill:'both'});
anim(dot,[{transform:'scale(0)'},{transform:'scale(1)'}],{duration:300,easing:POP});
document.fonts.ready.then(()=>setTimeout(play,400));
})();
