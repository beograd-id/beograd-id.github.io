// Presentation deck: each gesture moves exactly one screen.
// Wheel / trackpad, touch swipe, keyboard, menu buttons and #hash links all go through DECK.go().
(()=>{
const deck=document.getElementById('deck');
const slides=[...document.querySelectorAll('.slide:not(.off)')];
const IDS=slides.map(s=>s.dataset.hash||s.id);
slides.forEach((s,i)=>{s.style.zIndex=i+1;const sh=document.createElement('div');sh.className='shade';s.appendChild(sh);s._sh=sh});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---- phone / portrait window: an ordinary scrolling page, no slide transitions ----
// The same API (DECK.go, deckenter, deckchange) is kept so every screen script works unchanged:
// a screen "is entered" when it reaches the upper part of the window.
if(window.MOB){
  const root=document.documentElement,hdr=document.getElementById('hdr'),tog=hdr.querySelector('.mtog');
  const THEMES=slides.map(s=>s.dataset.theme||'light');
  const DECK=window.DECK={idx:-1,p:0,indexOf:el=>slides.indexOf(el),go:null};
  window.__deck={toStage:(x,y)=>[x,y],box:()=>[0,0,innerWidth,innerHeight]};
  // unitless widths for CSS scaling (collage, type specimen): window and text column
  const size=()=>{const w=root.clientWidth;root.style.setProperty('--vw',w);root.style.setProperty('--cw',w-2*Math.max(20,(w-680)/2))};
  size();addEventListener('resize',()=>{if(!window.__isMob())location.reload();else size()});
  const menu=open=>{hdr.classList.toggle('open',open);tog.setAttribute('aria-expanded',open);tog.setAttribute('aria-label',open?'закрыть меню':'меню')};
  tog.addEventListener('click',()=>menu(!hdr.classList.contains('open')));
  // screens are sticky (see stack below), so a screen's place in the page = sum of the heights above it
  const posOf=n=>slides.slice(0,n).reduce((a,s)=>a+s.offsetHeight,0);
  const go=DECK.go=n=>{menu(false);n=Math.max(0,Math.min(slides.length-1,n));scrollTo({top:posOf(n),behavior:reduce?'auto':'smooth'})};
  // like the deck's cards: a screen pins when its bottom reaches the window bottom and the next one slides over it
  // full width from below, with rounded top corners that flatten as it comes in; the covered one dims
  slides.forEach((s,i)=>{s.style.setProperty('position','sticky','important');s.style.setProperty('z-index',i+1,'important');
    const sh=document.createElement('div');sh.className='mshade';s.appendChild(sh);s._msh=sh});
  const pin=()=>slides.forEach(s=>s.style.top=Math.min(0,innerHeight-s.offsetHeight)+'px');
  pin();addEventListener('resize',pin);if(window.ResizeObserver){const ro=new ResizeObserver(pin);slides.forEach(s=>ro.observe(s))}
  const stack=()=>{const H=innerHeight;
    slides.forEach((s,i)=>{
      const qi=i?Math.max(0,Math.min(1,1-s.getBoundingClientRect().top/H)):1;   // how far this screen has come in
      const n=slides[i+1],qo=n?Math.max(0,Math.min(1,1-n.getBoundingClientRect().top/H)):0; // how far the next one covers it
      const r=(1-qi)*28;s.style.borderRadius=r>.1?`${r.toFixed(1)}px ${r.toFixed(1)}px 0 0`:'';
      s._msh.style.opacity=(qo*.5).toFixed(3)})};
  // snap: a short swipe is enough — once the finger and the momentum stop half-way between two screens,
  // the move is finished in the direction of travel (a tiny pull springs back)
  let touching=false,dir=1,lastY=scrollY,idle=0,anim=0;
  const ease=t=>1-Math.pow(1-t,3);
  const glide=to=>{cancelAnimationFrame(anim);const from=scrollY,d=to-from;if(Math.abs(d)<1)return;
    if(reduce){scrollTo(0,to);return}
    const T=Math.min(520,260+Math.abs(d)*.35),t0=performance.now();
    const f=now=>{const t=Math.min(1,(now-t0)/T);scrollTo(0,from+d*ease(t));if(t<1)anim=requestAnimationFrame(f);else anim=0};anim=requestAnimationFrame(f)};
  const settle=()=>{if(touching||anim||hdr.classList.contains('open'))return;
    const H=innerHeight,y=scrollY;
    for(let i=1;i<slides.length;i++){const P=posOf(i);
      if(y>P-H+1&&y<P-1){const q=(y-(P-H))/H;           // 0 = previous screen whole, 1 = this one whole
        glide(dir>0?(q>.1?P:P-H):(q<.9?P-H:P));return}}};
  const wait=()=>{clearTimeout(idle);idle=setTimeout(settle,120)};
  addEventListener('touchstart',()=>{touching=true;cancelAnimationFrame(anim);anim=0;clearTimeout(idle)},{passive:true});
  addEventListener('touchend',()=>{touching=false;wait()},{passive:true});
  addEventListener('touchcancel',()=>{touching=false;wait()},{passive:true});
  addEventListener('wheel',()=>{cancelAnimationFrame(anim);anim=0},{passive:true});
  addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-lastY)>.5){dir=y>lastY?1:-1;lastY=y}if(!anim)wait()},{passive:true});
  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.go)));
  let ticking=false;
  const check=()=>{ticking=false;
    // header colour follows the screen under it; "entered" = the screen whose top passed 40% of the window
    let top=0,at=0;slides.forEach((s,k)=>{const t=s.getBoundingClientRect().top;if(t<=56)top=k;if(t<=innerHeight*.4)at=k});
    if(hdr.dataset.theme!==THEMES[top])hdr.dataset.theme=THEMES[top];
    if(at!==DECK.idx){const prev=DECK.idx;DECK.idx=at;DECK.p=at;
      hdr.querySelectorAll('[data-go]').forEach(b=>b.classList.toggle('cur',b.classList.contains('pill')&&+b.dataset.go===at&&at>0));
      try{history.replaceState(null,'','#'+(slides[at].dataset.hash||slides[at].id))}catch(e){}
      dispatchEvent(new CustomEvent('deckenter',{detail:{idx:at,slide:slides[at],from:prev}}))}
    stack();dispatchEvent(new Event('deckchange'))};
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(check)}},{passive:true});
  addEventListener('hashchange',()=>{if(location.hash==='#merch'&&window.__toMerch)return window.__toMerch();const i=slides.findIndex(s=>(s.dataset.hash||s.id)===location.hash.slice(1));if(i>=0&&i!==DECK.idx)go(i)});
  // start: jump to the screen named in the address once everything is laid out
  addEventListener('DOMContentLoaded',()=>{const h=location.hash.slice(1),i=slides.findIndex(s=>(s.dataset.hash||s.id)===h);
    if(h==='merch'&&window.__toMerch)document.querySelector('#merch .g-merch').scrollIntoView();else if(i>0)scrollTo(0,posOf(i));
    check()});
  return;
}
let S=1,OX=0,OY=0,FX=0,FY=0;
const DECK=window.DECK={idx:0,p:0,indexOf:el=>slides.indexOf(el),go:null};
window.__deck={toStage:(cx,cy)=>[(cx-OX)/S,(cy-OY)/S],
  // the whole window in layout units: [left, top, right, bottom] (left is negative when the window is wider than 1440×873)
  box:()=>[-FX,0,1440+FX,873+FY]};
function fit(){S=Math.min(innerWidth/1440,innerHeight/873);OX=(innerWidth-1440*S)/2;OY=0;
  FX=OX/S;FY=innerHeight/S-873; // layout: centred across, pinned to the top; backgrounds and clipping reach the window edges (FY = extra height below)
  deck.style.transform=`translate(${OX}px,${OY}px) scale(${S})`;
  deck.style.setProperty('--fx',FX+'px');deck.style.setProperty('--fb',FY+'px');
  edge.style.left=-FX+'px';edge.style.width=(1440+2*FX)+'px';render()}
const FULL=()=>`inset(0 ${-FX}px ${-FY}px)`;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const THEMES=slides.map(s=>s.dataset.theme||'light'),hdr=document.getElementById('hdr'),edge=document.getElementById('edge');
function render(){
  const p=DECK.p;let edgeY=-1,edgeT=0;
  slides.forEach((s,i)=>{
    const d=p-i; // 0 = in place; >0 = covered by the next one; <0 = waiting below
    if(d<=-1||d>=1){s.style.visibility='hidden';return} // fully covered screens are not drawn at all
    s.style.visibility='visible';
    if(d<0){ // incoming: the next screen pops up from below like a card — rounded corners, a touch smaller, then settles flat
      const t=ease(1+d),k=1-t,r=k*40;
      s.style.transform=`translateY(${k*(873+FY)*.92}px) scale(${.92+t*.08})`;
      s.style.clipPath=`inset(0 ${-FX}px ${-FY}px round ${r}px)`;
      s._sh.style.opacity=0;
    } else { // outgoing: stays underneath as the previous card — shrinks a little, rounds its corners and dims
      const t=Math.min(1,d);
      s.style.transform=t>0.0005?`translateY(${-t*24}px) scale(${1-t*.06})`:'none';
      s.style.clipPath=t>0.0005?`inset(0 ${-FX}px ${-FY}px round ${t*40}px)`:FULL();s._sh.style.opacity=t*.45;
      s.style.pointerEvents=t>0.5?'none':'';
    }
  });
  if(edgeY>0&&edgeY<873){edge.style.opacity=Math.sin(edgeT*Math.PI);edge.style.transform=`translateY(${edgeY}px) scaleX(${.15+edgeT*.85})`}else edge.style.opacity=0;
  const cur=Math.min(slides.length-1,Math.max(0,Math.round(p)));
  if(hdr.dataset.theme!==THEMES[cur])hdr.dataset.theme=THEMES[cur];
  hdr.querySelectorAll('[data-go]').forEach(b=>b.classList.toggle('cur',b.classList.contains('pill')&&+b.dataset.go===cur&&cur>0));
  dispatchEvent(new Event('deckchange'));
}
// ---- animated move to a screen; input is locked while it runs ----
let anim=null,busyUntil=0;
function go(n,instant){
  n=Math.max(0,Math.min(slides.length-1,n));
  if(n===DECK.idx&&!anim&&Math.abs(DECK.p-n)<.001)return;
  const from=DECK.p,dur=(instant||reduce)?0:Math.min(1000,720+Math.abs(n-from)*140);
  const entering=n!==DECK.idx,prev=DECK.idx;DECK.idx=n;if(anim)cancelAnimationFrame(anim);
  if(entering)dispatchEvent(new CustomEvent('deckenter',{detail:{idx:n,slide:slides[n],from:prev}}));
  try{history.replaceState(null,'','#'+IDS[n])}catch(e){}
  busyUntil=performance.now()+dur+120;
  if(!dur){DECK.p=n;anim=null;render();return}
  const t0=performance.now();
  const tick=now=>{const k=Math.min(1,(now-t0)/dur);DECK.p=from+(n-from)*(k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2);render();
    if(k<1)anim=requestAnimationFrame(tick);else{anim=null;DECK.p=n;render()}};
  anim=requestAnimationFrame(tick);
}
DECK.go=go;
const busy=()=>performance.now()<busyUntil;
// a screen may have inner steps (slide._step(dir) returns true while it has a page left in that direction):
// the screen stays, only its content changes
function step(dir){const s=slides[DECK.idx];
  if(s._step&&s._step(dir)){busyUntil=performance.now()+(reduce?200:800);return}
  go(DECK.idx+dir)}
// ---- wheel / trackpad: one gesture = one screen (inertia tail is swallowed) ----
let acc=0,lastWheel=0,used=false,innerAt=0;
// a screen with slide._scroller scrolls like a normal page; the deck takes over only at its edges
const scroller=()=>slides[DECK.idx]._scroller;
const canScroll=(sc,dir)=>dir>0?sc.scrollTop+sc.clientHeight<sc.scrollHeight-1:sc.scrollTop>0;
addEventListener('wheel',e=>{
  const now=performance.now(),sc=scroller();
  if(sc&&!busy()&&Math.abs(e.deltaY)>=Math.abs(e.deltaX)&&e.deltaY){
    if(canScroll(sc,Math.sign(e.deltaY))){innerAt=lastWheel=now;used=true;
      if(!sc.contains(e.target)){e.preventDefault();sc.scrollTop+=e.deltaY}return}
    if(now-innerAt<400){innerAt=lastWheel=now;e.preventDefault();return} // inertia reached the edge: same gesture, stay
  }
  e.preventDefault();
  if(busy()){lastWheel=now;used=true;acc=0;return}   // anything during a transition belongs to the same gesture
  if(now-lastWheel>260){used=false;acc=0}            // a real pause starts a new gesture
  lastWheel=now;
  if(used)return;
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  acc+=e.deltaMode===1?e.deltaY*30:e.deltaY;
  if(Math.abs(acc)>35){used=true;step(acc>0?1:-1);acc=0}
},{passive:false});
// ---- touch: vertical swipe changes the screen; horizontal swipes are left to the sliders ----
let ty=null,tx=null,tTop=0;
addEventListener('touchstart',e=>{if(e.touches.length===1){ty=e.touches[0].clientY;tx=e.touches[0].clientX;const sc=scroller();tTop=sc?sc.scrollTop:0}},{passive:true});
addEventListener('touchmove',e=>{const sc=scroller();if(!(sc&&sc.contains(e.target)))e.preventDefault()},{passive:false});
addEventListener('touchend',e=>{if(ty===null)return;const t=e.changedTouches[0],dy=t.clientY-ty,dx=t.clientX-tx;ty=tx=null;
  if(busy())return;const sc=scroller();
  // inner page: leave it only from the edge the swipe started at (iOS rubber-band makes scrollTop negative at the top, so compare with <= 0)
  if(sc){const atTop=sc.scrollTop<=1&&tTop<=1,atEnd=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-1&&tTop+sc.clientHeight>=sc.scrollHeight-1;if(dy>0?!atTop:!atEnd)return}
  if(Math.abs(dy)>50&&Math.abs(dy)>Math.abs(dx)*1.2)step(dy<0?1:-1)},{passive:true});
// ---- keyboard ----
addEventListener('keydown',e=>{
  if(e.target.closest&&e.target.closest('input,textarea'))return;
  const k=e.key,sc=scroller();
  if(sc&&['ArrowDown','PageDown',' ','ArrowUp','PageUp'].includes(k)){const dir=['ArrowUp','PageUp'].includes(k)?-1:1;
    if(canScroll(sc,dir)){e.preventDefault();sc.scrollBy({top:dir*(k.startsWith('Arrow')?220:700),behavior:reduce?'auto':'smooth'});return}}
  if(['ArrowDown','PageDown',' '].includes(k)){e.preventDefault();if(!busy())step(1)}
  else if(['ArrowUp','PageUp'].includes(k)){e.preventDefault();if(!busy())step(-1)}
  else if(k==='Home'){e.preventDefault();go(0)}else if(k==='End'){e.preventDefault();go(slides.length-1)}
});
// ---- menu + links ----
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.go)));
addEventListener('hashchange',()=>{if(location.hash==='#merch'&&window.__toMerch){window.__toMerch();return}const i=IDS.indexOf(location.hash.slice(1));if(i>=0&&i!==DECK.idx)go(i)});
addEventListener('resize',fit);
// full screen (hidden where the browser can't do it, e.g. iPhone Safari)
const fsBtn=document.getElementById('fsBtn');
if(fsBtn){if(!document.fullscreenEnabled)fsBtn.remove();else fsBtn.addEventListener('click',()=>{
  document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})})}
// #project / #districts are also element ids: stop the browser from scrolling the viewport to them
const vp=document.getElementById('vp');
const pin=()=>{if(vp.scrollTop||vp.scrollLeft){vp.scrollTop=0;vp.scrollLeft=0}if(scrollX||scrollY)scrollTo(0,0)};
vp.addEventListener('scroll',pin);addEventListener('scroll',pin);addEventListener('load',pin);
// start on the screen named in the address (#home, #city, #project, #districts)
const start=IDS.indexOf(location.hash==='#merch'?'map':location.hash.slice(1));DECK.idx=start>0?start:0;DECK.p=DECK.idx;fit();
// the first screen plays its entrance once every script has attached
addEventListener('DOMContentLoaded',()=>dispatchEvent(new CustomEvent('deckenter',{detail:{idx:DECK.idx,slide:slides[DECK.idx]}})));
})();
