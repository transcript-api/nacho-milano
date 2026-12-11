'use strict';
(() => {
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const base = new URL('.', document.currentScript.src);
 const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
 const position = (x, y, angle = 0, sx = 1, sy = sx) =>
  `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${sx},${sy})`;
 const svg = (paths) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('viewBox', '0 0 120 124');
  // Authored vector shapes, no interpolation or shopper-supplied markup.
  node.innerHTML = paths;
  return node;
 };
 // Flat paper panels share the same sole. Rope endpoints stay pinned to the eyelets.
 const back = () => svg(`
  <path d="M14 41 93 32 108 43 30 55Z" fill="#101012" stroke="#202023" stroke-linejoin="round"/>
  <path d="M16 42 93 34 103 42 30 53Z" fill="#343336"/>
  <path d="M22 43 93 35 101 41 30 50Z" fill="#161618"/>
  <path data-nm-rope="back" fill="none" stroke="#131315" stroke-width="4.9" stroke-linecap="round"/>
  <path data-nm-rope="back" fill="none" stroke="#98959a" stroke-opacity=".54" stroke-width="1.2" stroke-linecap="round"/>
 `);
 const front = () => svg(`
  <defs>
   <linearGradient id="nmBagPaper" x2=".88" y2="1" gradientUnits="objectBoundingBox">
    <stop stop-color="#2d2b2d"/><stop offset=".33" stop-color="#232224"/><stop offset=".86" stop-color="#151416"/><stop offset="1" stop-color="#100f11"/>
   </linearGradient>
   <linearGradient id="nmBagFold" x2=".92" y2="1">
    <stop stop-color="#444146"/><stop offset=".53" stop-color="#252326"/><stop offset="1" stop-color="#131214"/>
   </linearGradient>
  </defs>
  <path d="M14 41 30 55 33 122 18 113Z" fill="url(#nmBagFold)" stroke="#171618" stroke-linejoin="round"/>
  <path d="m18 48 8 55-8 10 15 9-7-19z" fill="#141315" opacity=".8"/>
  <path d="m15 44 4 67 13 8" stroke="#c5c0c7" stroke-opacity=".25" fill="none"/>
  <path d="M30 55 108 43 106 109Q106 111 103 112L34 122Q32 122 32 120Z" fill="url(#nmBagPaper)" stroke="#141416" stroke-linejoin="round"/>
  <path d="m31 55 76-11m-73 76 70-10" stroke="#c6c0c7" stroke-opacity=".37" fill="none"/>
  <circle cx="49" cy="60" r="2.5" fill="#080809" stroke="#828084" stroke-width=".65"/>
  <circle cx="84" cy="55" r="2.5" fill="#080809" stroke="#828084" stroke-width=".65"/>
  <path data-nm-rope="front" stroke="#0d0d0f" stroke-width="4.3" fill="none" stroke-linecap="round"/>
  <path data-nm-rope="front" stroke="#807d81" stroke-opacity=".67" stroke-width="1.17" fill="none" stroke-linecap="round"/>
 `);
 function ropePaths(root) {
  const rear=[...root.querySelectorAll('[data-nm-rope="back"]')];
  const fore=[...root.querySelectorAll('[data-nm-rope="front"]')];
  return (sway=0,soft=0) => {
   const r=`M35 40C${(24+sway).toFixed(2)} ${(1+soft).toFixed(2)} ${(75+sway).toFixed(2)} ${(-6+soft).toFixed(2)} 82 34`;
   const f=`M49 60C${(49-sway*.69).toFixed(2)} ${(79-soft*.57).toFixed(2)} ${(87-sway*.69).toFixed(2)} ${(82-soft*.57).toFixed(2)} 84 55`;
   rear.forEach(path=>path.setAttribute('d',r));
   fore.forEach(path=>path.setAttribute('d',f));
  };
 }
 const bezier=(a,b,c,d,t)=>{
  const q=1-t;return q*q*q*a+3*q*q*t*b+3*q*t*t*c+t*t*t*d;
 };
 let active;
 function play({gallery, trigger, target, photo, wordmark}, onFinish) {
  active?.();
  if (media.matches || !Element.prototype.animate || !gallery || !trigger || !target || !photo) return false;
  const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
  if (w < 240 || h < 270) return false;
  const frame = gallery.querySelector('.productGalleryTrack') ?? gallery;
  const g = frame.getBoundingClientRect(), t = trigger.getBoundingClientRect();
  const bottom = Math.min(g.bottom, h-26), top = Math.max(g.top, 56);
  const overPhoto = bottom-top >= 78 && g.width >= 120;
  const width = Math.round(clamp(w*.275, 90, 146)), height = width*124/120;
  const x = Math.round(clamp((overPhoto ? g.right : t.right)-width-12, 12, w-width-12));
  const y = Math.round(clamp(overPhoto ? bottom-height-9 : t.top-height-16, 58, h-height-35));
  const size = Math.round(width*.79);
  const mouth = [x+width*.57-size*.5, y+height*.39-size*.5];
  const from = [
   clamp((overPhoto ? g.left+g.width*.48 : x+width*.18)-size*.5, 5, w-size-5),
   clamp(overPhoto ? top+(bottom-top)*.34-size*.5 : y-size*.58, 54, Math.max(54,y-size*.52))
  ];
  const make = (cls) => Object.assign(document.createElement('div'),{className:cls});
  const root = make('nmBagScene'), parcel = make('nmBagParcel'), floor = make('nmBagShadow'),
   backLayer = make('nmBagParcel'), garment = new Image(), logo = new Image();
  root.setAttribute('aria-hidden','true');
  root.style.setProperty('--nm-bag-width',width+'px');
  root.style.setProperty('--nm-garment-size',size+'px');
  garment.className='nmBagGarment';
  garment.alt=logo.alt='';
  garment.src=photo; garment.hidden=true;
  logo.className='nmBagWordmark';
  logo.src=wordmark || new URL('assets/marca-horizontal.svg',base).href;
  backLayer.append(back()); parcel.append(front(),logo);
  root.append(floor, backLayer, garment, parcel);
  document.body.append(root);
  const ropes=ropePaths(root); ropes();
  let frameRequest=0;
  const life = new AbortController(), animations=new Set(), signal=life.signal;
  const cleanup = () => {
   if (signal.aborted) return;
   life.abort(); cancelAnimationFrame(frameRequest); for(const animation of animations) animation.cancel(); root.remove();
   if (active===cleanup) active=null;
  };
  active=cleanup;
  for(const type of ['pointerdown','keydown','resize','pagehide'])
   window.addEventListener(type,cleanup,{once:true,capture:true,signal});
  document.addEventListener('scroll',cleanup,{once:true,passive:true,signal});
  document.addEventListener('visibilitychange',() => {if(document.hidden)cleanup()},{signal});
  media.addEventListener?.('change',cleanup,{once:true,signal});
  const motion = (node, frames, duration, easing='linear') => {
   const a=node.animate(frames,{duration,easing,fill:'both'}); animations.add(a);return a.finished;
  };
  const both = (frames, duration, easing) => Promise.all([motion(backLayer,frames,duration,easing),motion(parcel,frames,duration,easing)]);
  // Match the shadow to the SVG's projected sole, not the padded image box.
  const groundY=y+height*122/124;
  const shadow=position(x+width*.025,groundY-width*.084);
  const at=position(x,y);
  floor.style.transform=shadow;
  const wave=(clock,length,field)=>{
   const tick=()=>{
    if(signal.aborted)return;
    const ms=Number(clock.currentTime)||0;
    if(ms>=length){ropes();return}
    ropes(...field(ms)); frameRequest=requestAnimationFrame(tick);
   };
   tick();
  };
  (async () => {
   const landing=610, hit=330, lift=Math.round(width*.062), fall=Math.min(158,height+36);
   const drop=[
    {transform:position(x-8,y-fall,-6,.99),opacity:0,offset:0,easing:'ease-out'},
    {transform:position(x-7,y-fall*.88,-5,.993),opacity:1,offset:91/landing,easing:'cubic-bezier(.51,.22,.82,.67)'},
    {transform:position(x,y,0,1.009,.994),opacity:1,offset:hit/landing,easing:'cubic-bezier(.16,.67,.32,1)'},
    {transform:position(x,y-lift,1.2),opacity:1,offset:404/landing,easing:'cubic-bezier(.58,.03,.84,.63)'},
    {transform:position(x,y,0,1.004,.996),opacity:1,offset:486/landing,easing:'ease-out'},
    {transform:position(x,y-1,0),opacity:1,offset:528/landing,easing:'ease-in'},
    {transform:at,opacity:1,offset:1}
   ];
   const land=both(drop,landing);
   const contact=motion(floor,[
    {transform:shadow+' scale(.91,1.24)',opacity:0,offset:0},
    {transform:shadow+' scale(.96,1.2)',opacity:.35,offset:.39},
    {transform:shadow,opacity:.95,offset:hit/landing},
    {transform:shadow+' scale(1.03,1.15)',opacity:.68,offset:404/landing},
    {transform:shadow,opacity:.94,offset:486/landing},
    {transform:shadow,opacity:.94,offset:1}
   ],landing);
   const clock=parcel.getAnimations().at(-1);
   wave(clock,landing,ms=>{
    if(ms<hit){
     const q=ms/hit;return [-5*Math.sin(Math.PI*q),-6*Math.sin(Math.PI*q)];
    }
    const q=(ms-hit)/(landing-hit), k=(1-q)*(1-q);
    return [11*Math.sin(q*14)*k,12*Math.sin(q*13)*k];
   });
   await Promise.all([land,contact]);
   cancelAnimationFrame(frameRequest);ropes();
   if (signal.aborted) return;
   if (garment.complete && garment.naturalWidth) {
    garment.hidden=false;
    await motion(garment,[
     {transform:position(...from,-9,1.08),opacity:0,offset:0,easing:'cubic-bezier(.24,.68,.4,1)'},
     {transform:position(from[0]+(mouth[0]-from[0])*.27,Math.min(from[1]-9,mouth[1]-19),-4,1),opacity:1,offset:.30,easing:'cubic-bezier(.51,.08,.8,.62)'},
     {transform:position(mouth[0],mouth[1]-8,5,.79),opacity:1,offset:.69,easing:'cubic-bezier(.24,.47,.36,1)'},
     {transform:position(mouth[0],mouth[1]+23,0,.59),opacity:1,offset:.93},
     {transform:position(mouth[0],mouth[1]+28,0,.55),opacity:0,offset:1}
    ],610);
    garment.hidden=true;
   }
   // The bag rests for 1.5 s after the garment disappears; it remains non-interactive.
   await both([{transform:at,opacity:1},{transform:at,opacity:1}],1500);
   if (signal.aborted) return;
   const icon=target.querySelector('svg')??target;
   const end=icon.getBoundingClientRect();
   const cx=end.left+end.width/2, cy=end.top+end.height/2;
   const onscreen=end.width>0 && end.height>0 && cx>0 && cx<w && cy>0 && cy<h;
   const scale=.12, anchorX=width*34/120, anchorY=height*122/124;
   const dx=cx-anchorX-(width*.57-anchorX)*scale, dy=cy-anchorY+(anchorY-height*.59)*scale;
   const distance=Math.hypot(dx-x,dy-y);
   const duration=onscreen?Math.round(clamp(490+distance*.19,515,660)):260;
   // Sample one continuous arc; position, rotation and scale share its easing.
   const flight=onscreen?Array.from({length:21},(_,i)=>{
    const f=i/20, shrink=1-(1-scale)*Math.pow(f,1.22);
    return {offset:f,transform:position(
     bezier(x,x+(dx-x)*.05,dx+Math.min(26,Math.abs(dx-x)*.10),dx,f),
     bezier(y,y-Math.min(102,distance*.22),dy+Math.min(140,distance*.29),dy,f),
     -6*Math.sin(f*Math.PI),shrink
    ),opacity:clamp((1-f)/.16,0,1)};
   }):[{transform:at,opacity:1},{transform:position(x,y-18,0,.87),opacity:0}];
   const leave=both(flight,duration,'cubic-bezier(.36,.01,.39,1)');
   const clockOut=parcel.getAnimations().at(-1);
   wave(clockOut,duration,ms=>{
    const q=ms/duration, spring=Math.sin(q*Math.PI);
    return [-8*spring,6*spring];
   });
   await Promise.all([leave,motion(floor,[{opacity:.94},{opacity:0}],205,'ease-out')]);
   if (signal.aborted) return;
   cleanup();
   if (onscreen) target.animate([{transform:'scale(1)'},{transform:'scale(1.10)',offset:.34},{transform:'scale(1)'}],{duration:240,easing:'ease-out'});
   onFinish?.();
  })().catch(() => cleanup());
  return true;
 }
 // A theme adapter can call this after a confirmed native cart add, without replacing the cart.
 window.NMBagMotion=Object.freeze({play});
})();
