(()=>{
// ---------- hero: 3D figures float, flee from the cursor ----------
const hero=document.getElementById('hero');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// [file, boxLeft, boxTop, boxSize, innerSize, rotation] — from Figma
const F=[['xta5wv',20,306,237,237,0],['sag1ke',11,609,255,255,0],['7fhaq1',175,464,257,257,0],['b3x5l9',304,576,321,321,0],
 ['kzqxp7',634.665,513,286.042,232,15.67],['lcta5k',806,568,336,336,0],['7jkg97',996,445.873,321.742,260,-16.05],
 ['an5jpf',1021,141,263,263,0],['d4ag15',1227,340,213,213,0],['55f6l4',1116,577,260,260,0]];
const figs=F.map(([n,L,T,B,sz,r])=>{
  const el=document.createElement('div');el.className='fig';el.style.width=el.style.height=sz+'px';
  el.innerHTML=`<img src="hero/${n}.webp" alt="">`;hero.appendChild(el);
  const a=Math.random()*Math.PI*2,sp=10+Math.random()*10;
  return {el,x:L+B/2,y:T+B/2,r:sz*.42,size:sz,rot:r,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vr:(Math.random()-.5)*6,base:sp};
});
// phone: figures fly out of the depth towards the viewer (tunnel), plus a few transparent doubles; no touch interaction
if(window.MOB){
  // the subtitle is fitted to the ink width of «Београд» (ProSRB side bearings ≈ .08em each side)
  const h1=hero.querySelector('.ttl h1'),sub=hero.querySelector('.ttl p');
  const fit=()=>{sub.style.fontSize='12px';const fs=parseFloat(getComputedStyle(h1).fontSize),ink=h1.offsetWidth-fs*.16;
    const w=sub.scrollWidth-12*.12;sub.style.fontSize=(12*ink/w).toFixed(2)+'px'};
  Promise.all([document.fonts.load('40px ProSRB'),document.fonts.load('12px SRBPRO')]).then(fit,fit);addEventListener('resize',fit);
  // flight: the 10 district signs leave the depth one after another in a fixed order, the cycle repeats without a pause.
  // One sign comes back only after the 9 others, on another heading (golden-angle turn) — no twins side by side.
  const ORDER=[0,5,2,7,4,9,1,6,3,8],GAP=.36;  // order of the signs (indices in F) and seconds between two launches
  const FAR=7,SPEED=.6;                        // start depth; depth units per second (scaled by depth below)
  const pool=F.map(()=>[]);figs.forEach((f,i)=>pool[i].push(f.el));
  const take=i=>{let el=pool[i].pop();if(!el){el=document.createElement('div');el.className='fig';
    el.innerHTML=`<img src="hero/${F[i][0]}.webp" alt="">`;hero.appendChild(el)}return el};
  // a sign flies only once its picture is loaded: no empty frames on a slow connection
  const ok=F.map(()=>false);
  const live=[];let n=0,acc=0;
  const launch=()=>{const i=ORDER[n%10];if(!ok[i]){n++;return}const a=n*2.39996+(Math.random()-.5)*.3,r=.6+Math.random()*.55;n++;
    const el=take(i);el.style.display='';
    live.push({i,el,size:F[i][4],X:Math.cos(a)*r,Y:Math.sin(a)*r*1.25,d:FAR,rot:(Math.random()-.5)*50,vr:(Math.random()-.5)*14,k:.85+Math.random()*.3})};
  const draw=p=>{const W=hero.clientWidth,H=hero.clientHeight,U=Math.min(W,H*.6);
    const x=W/2+p.X*U/p.d*1.1,y=H*.47+p.Y*U/p.d*1.1,sz=p.size*.62*p.k/p.d;
    // density grows as the sign comes closer: almost clear in the distance, fully opaque up front
    const t=Math.max(0,Math.min(1,(FAR-p.d)/(FAR-1.4))),o=t*t*(3-2*t);
    p.el.style.width=p.el.style.height=p.size*.62*p.k+'px';
    p.el.style.transform=`translate(${x-sz/2}px,${y-sz/2}px) scale(${1/p.d}) rotate(${p.rot}deg)`;
    p.el.style.transformOrigin='0 0';p.el.style.opacity=o.toFixed(3);p.el.style.zIndex=Math.round(20-p.d*2);
    return x+sz/2<0||x-sz/2>W||y+sz/2<0||y-sz/2>H};
  const tick=dt=>{
    for(acc+=dt;acc>=GAP;acc-=GAP)launch();
    for(let j=live.length-1;j>=0;j--){const p=live[j];p.d-=dt*SPEED*(p.d/2.2+.25);p.rot+=p.vr*dt;
      if(draw(p)&&p.d<2.5||p.d<.08){p.el.style.display='none';pool[p.i].push(p.el);live.splice(j,1)}}};  // leaves only past the edge
  figs.forEach(f=>f.el.style.display='none');
  const load=i=>new Promise(res=>{const im=new Image();im.onload=()=>{ok[i]=true;res()};im.onerror=()=>res();im.src=`hero/${F[i][0]}.webp`});
  const start=()=>{
    for(let t=0;t<9;t+=.05)tick(.05);            // start mid-stream, as if it had always been flying
    if(!reduce){
      let last=performance.now();
      const step=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
        if(hero.getBoundingClientRect().bottom>0)tick(dt);
        requestAnimationFrame(step)};
      requestAnimationFrame(step);
    }};
  // wait for the pictures (at most 6 s); a sign whose picture failed is simply skipped
  Promise.race([Promise.all(F.map((_,i)=>load(i))),new Promise(r=>setTimeout(r,6000))]).then(start);
}else{
// soft no-go zones: title and the weather/nav strip
const zones=[{x:415,y:250,w:610,h:265},{x:90,y:40,w:1260,h:200}];
let mx=-9999,my=-9999;
hero.addEventListener('pointermove',e=>{[mx,my]=window.__deck.toStage(e.clientX,e.clientY)});
hero.addEventListener('pointerleave',()=>{mx=my=-9999});
let last=performance.now();
function step(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const vis=window.DECK.p<1.05;
  if(vis&&!reduce){
    for(const f of figs){
      // flee from cursor
      const dx=f.x-mx,dy=f.y-my,d=Math.hypot(dx,dy),R=f.r+170;
      if(d<R&&d>0){const k=(1-d/R)*2600;f.vx+=dx/d*k*dt;f.vy+=dy/d*k*dt;f.vr+=(Math.random()-.5)*60*dt}
      // keep off the title & weather
      for(const z of zones){const cx=Math.max(z.x,Math.min(f.x,z.x+z.w)),cy=Math.max(z.y,Math.min(f.y,z.y+z.h));
        const ex=f.x-cx,ey=f.y-cy,ed=Math.hypot(ex,ey),lim=f.r*.75;
        if(ed<lim){const k=(1-ed/lim)*900;const nx=ed?ex/ed:0,ny=ed?ey/ed:1;f.vx+=nx*k*dt;f.vy+=ny*k*dt}}
      // nudge apart from each other
      for(const g of figs){if(g===f)continue;const ax=f.x-g.x,ay=f.y-g.y,ad=Math.hypot(ax,ay),m=(f.r+g.r)*.8;
        if(ad<m&&ad>0){const k=(1-ad/m)*500;f.vx+=ax/ad*k*dt;f.vy+=ay/ad*k*dt}}
      // relax back to a slow drift
      const sp=Math.hypot(f.vx,f.vy);
      if(sp>f.base){const s=Math.max(f.base/sp,1-1.6*dt);f.vx*=s;f.vy*=s}else if(sp<f.base*.7){f.vx*=1.02;f.vy*=1.02}
      f.vr*=1-1.2*dt;if(Math.abs(f.vr)<2)f.vr+=(Math.random()-.5)*.4;
      f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.vr*dt;
      // bounce on the edges of the browser window (not of the 1440×873 layout)
      const pad=f.r*.6,[L,T,Rr,B]=window.__deck.box();
      if(f.x<L+pad){f.x=L+pad;f.vx=Math.abs(f.vx)}if(f.x>Rr-pad){f.x=Rr-pad;f.vx=-Math.abs(f.vx)}
      if(f.y<T+pad){f.y=T+pad;f.vy=Math.abs(f.vy)}if(f.y>B-pad){f.y=B-pad;f.vy=-Math.abs(f.vy)}
    }
  }
  if(vis)for(const f of figs){const tilt=Math.max(-14,Math.min(14,f.vx*.12));
    f.el.style.transform=`translate(${f.x-f.size/2}px,${f.y-f.size/2}px) rotate(${f.rot}deg) perspective(600px) rotateY(${tilt}deg)`}
  requestAnimationFrame(step);
}
requestAnimationFrame(step);
// intro: figures drop in
figs.forEach((f,i)=>f.el.animate([{opacity:0,translate:'0 60px',scale:.6},{opacity:1,translate:'0 0',scale:1}],{duration:reduce?1:900,delay:200+i*110,easing:'cubic-bezier(.34,1.5,.55,1)',fill:'backwards'}));
}

// ---------- weather in Belgrade: Open-Meteo on the live site, the page's db inside the Claude artifact ----------
const setW=w=>{if(!w)return;
  if(w.temp!=null)document.getElementById('wT').textContent=Math.round(w.temp);
  if(w.precip!=null)document.getElementById('wP').textContent=`вероятность осадков: ${w.precip}%`;
  if(w.humidity!=null)document.getElementById('wH').textContent=`влажность: ${w.humidity}%`;
  if(w.wind!=null)document.getElementById('wW').textContent=`ветер: ${w.wind} км/ч`;};
async function openMeteo(){
  const u='https://api.open-meteo.com/v1/forecast?latitude=44.8125&longitude=20.4612&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=precipitation_probability&timezone=Europe%2FBelgrade&forecast_days=1';
  const r=await fetch(u);if(!r.ok)throw 0;const j=await r.json();
  const h=j.current.time.slice(0,13),k=j.hourly.time.findIndex(x=>x.slice(0,13)===h);
  setW({temp:j.current.temperature_2m,humidity:Math.round(j.current.relative_humidity_2m),wind:Math.round(j.current.wind_speed_10m),precip:k>=0?j.hourly.precipitation_probability[k]:null});
}
(async()=>{
  try{await openMeteo();setInterval(()=>openMeteo().catch(()=>{}),30*60*1000);return}catch(e){}
  try{const c=window.claude;if(!c||!c.use)return;const db=await c.use('db');if(!db)return;
    db.doc('weather/belgrade').onSnapshot(s=>{const v=s&&(typeof s.data==='function'?s.data():s.data);setW(v)},()=>{});}catch(e){}
})();
})();
