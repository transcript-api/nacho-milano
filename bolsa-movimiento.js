'use strict';
(() => {
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const base = new URL('.', document.currentScript.src);
 // Offline studio render of the exact same bag geometry seen by the physics.
 const render=(name)=>{
  const im=new Image();im.src=new URL('assets/bolsa-render/'+name+'.webp',base).href;im.alt='';return im;
 };
 const paperBody=render('cuerpo'),paperFront=render('frente');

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
 // Ground plane shares the bag's exact footprint and vanishing angle.
 const ground = (rendered) => svg(`
  <defs>
   <filter id="nmBagAmbient" x="-40%" y="-140%" width="200%" height="390%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.2"/></filter>
   <filter id="nmBagContact" x="-20%" y="-85%" width="155%" height="275%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.05"/></filter>
  </defs>
  <path d="${rendered?'M17 112 96 101 113 112 29 126 19 121Z':'M16 113 90 102 115 111 40 126 28 123Z'}" fill="#2d2521" opacity=".29" filter="url(#nmBagAmbient)"/>
  <path d="${rendered?'M17.6 112.08 95.87 101.6 104.43 111.53 26.16 122Z':'M18 113 92 104 108 111 34 123Z'}" fill="#201a17" opacity=".62" filter="url(#nmBagContact)"/>
  <path d="${rendered?'M17.6 112.08 26.16 122 104.43 111.53':'M20 113 34 122 104 111'}" fill="none" stroke="#221c19" opacity=".34" stroke-width="1.1"/>
 `);
 const cords=(face,weight)=>svg(`
  <path data-nm-rope="${face}" fill="none" stroke="#121113" stroke-width="${weight}" stroke-linecap="round"/>
  <path data-nm-rope="${face}" fill="none" stroke="#a09aa0" stroke-opacity=".63" stroke-width=".82" stroke-linecap="round"/>
 `);
 const back = (rendered) => rendered?cords('back',3.25):svg(`
  <path d="M14 41 93 32 108 43 30 55Z" fill="#101012" stroke="#202023" stroke-linejoin="round"/>
  <path d="M16 42 93 34 103 42 30 53Z" fill="#343336"/>
  <path d="M22 43 93 35 101 41 30 50Z" fill="#161618"/>
  <path data-nm-rope="back" fill="none" stroke="#131315" stroke-width="4.9" stroke-linecap="round"/>
  <path data-nm-rope="back" fill="none" stroke="#98959a" stroke-opacity=".54" stroke-width="1.2" stroke-linecap="round"/>
 `);
 const front = (rendered) => rendered?cords('front',3.13):svg(`
  <defs>
   <linearGradient id="nmBagPaper" x2=".88" y2="1" gradientUnits="objectBoundingBox">
    <stop stop-color="#333034"/><stop offset=".27" stop-color="#242325"/><stop offset=".72" stop-color="#19181a"/><stop offset="1" stop-color="#111012"/>
   </linearGradient>
   <linearGradient id="nmBagFold" x2=".92" y2="1">
    <stop stop-color="#444146"/><stop offset=".53" stop-color="#252326"/><stop offset="1" stop-color="#131214"/>
   </linearGradient>
  </defs>
  <path d="M14 41 30 55 33 122 18 113Z" fill="url(#nmBagFold)" stroke="#171618" stroke-linejoin="round"/>
  <path d="m18 48 8 55-8 10 15 9-7-19z" fill="#141315" opacity=".8"/>
  <path d="m15 44 4 67 13 8" stroke="#c5c0c7" stroke-opacity=".25" fill="none"/>
  <path d="M30 55 108 43 106 109Q106 111 103 112L34 122Q32 122 32 120Z" fill="url(#nmBagPaper)" stroke="#141416" stroke-linejoin="round"/>
  <path d="m31 55 76-11" stroke="#ded9dc" stroke-opacity=".43" fill="none" stroke-width=".72"/>
  <path d="M33 119Q34 121 38 120l67-10" stroke="#a5a0a5" stroke-opacity=".26" fill="none" stroke-width=".85"/>
  <path d="m32 61 2 55m72-68-1.8 57" stroke="#a5a0a5" stroke-opacity=".16" fill="none" stroke-width=".7"/>
  <circle cx="49" cy="60" r="2.5" fill="#080809" stroke="#828084" stroke-width=".65"/>
  <circle cx="84" cy="55" r="2.5" fill="#080809" stroke="#828084" stroke-width=".65"/>
  <path data-nm-rope="front" stroke="#0d0d0f" stroke-width="4.3" fill="none" stroke-linecap="round"/>
  <path data-nm-rope="front" stroke="#807d81" stroke-opacity=".67" stroke-width="1.17" fill="none" stroke-linecap="round"/>
 `);
 function ropePaths(root,rendered) {
  const rear=[...root.querySelectorAll('[data-nm-rope="back"]')];
  const fore=[...root.querySelectorAll('[data-nm-rope="front"]')];
  return (sway=0,soft=0,tail=0) => {
   const r=rendered?`M37.21 34.98C${(28+sway).toFixed(2)} ${(-4+soft*.73).toFixed(2)} ${(68+sway).toFixed(2)} ${(-13+soft*.76).toFixed(2)} 75.06 29.92`:`M35 40C${(24+sway).toFixed(2)} ${(1+soft).toFixed(2)} ${(75+sway).toFixed(2)} ${(-6+soft).toFixed(2)} 82 34`;
   const f=rendered?`M46.97 46.3C${(44-sway*.53+tail).toFixed(2)} ${(67-soft*.7+tail*.82).toFixed(2)} ${(89-sway*.45+tail).toFixed(2)} ${(65-soft*.74+tail*.86).toFixed(2)} 84.82 41.24`:`M49 60C${(49-sway*.45+tail).toFixed(2)} ${(79-soft*.39+tail*.48).toFixed(2)} ${(87-sway*.45+tail*.86).toFixed(2)} ${(82-soft*.39+tail*.63).toFixed(2)} 84 55`;
   rear.forEach(path=>path.setAttribute('d',r));
   fore.forEach(path=>path.setAttribute('d',f));
  };
 }
 const bezier=(a,b,c,d,t)=>{
  const q=1-t;return q*q*q*a+3*q*q*t*b+3*q*t*t*c+t*t*t*d;
 };
 let active;
 function play({gallery, trigger, target, photo, wordmark, source}, onFinish) {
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
  const size = Math.round(width*.79), rendered=!wordmark&&paperBody.complete&&paperBody.naturalWidth>0&&paperFront.complete&&paperFront.naturalWidth>0;
  const mouth = [x+width*.56-size*.5, y+height*(rendered ? .30 : .39)-size*.5];
  const sourceRect=source?.getBoundingClientRect();
  const from = sourceRect?.width&&sourceRect.bottom>52&&sourceRect.top<h-12 ? [
   clamp(sourceRect.left+sourceRect.width*.50-size*.5,5,w-size-5),
   clamp(sourceRect.top+sourceRect.height*.43-size*.5,52,h-size-10)
  ] : [
   clamp((overPhoto ? g.left+g.width*.48 : x+width*.18)-size*.5, 5, w-size-5),
   clamp(overPhoto ? top+(bottom-top)*.34-size*.5 : y-size*.58, 54, Math.max(54,y-size*.52))
  ];
  const make = (cls) => Object.assign(document.createElement('div'),{className:cls});
  const root = make('nmBagScene'), rig=make('nmBagRig'), parcel = make('nmBagParcel'), floor = make('nmBagShadow'),
   backLayer = make('nmBagParcel'), garment = new Image(), logo = new Image();
  root.setAttribute('aria-hidden','true');
  root.style.setProperty('--nm-bag-width',width+'px');
  root.style.setProperty('--nm-garment-size',size+'px');
  garment.className='nmBagGarment';
  garment.alt=logo.alt='';
  garment.fetchPriority='high';garment.src=photo; garment.hidden=true;
  logo.className='nmBagWordmark';
  logo.src=wordmark || new URL('assets/marca-horizontal.svg',base).href;
  if(rendered){
   backLayer.append(paperBody.cloneNode(),back(true));parcel.append(paperFront.cloneNode(),front(true));
   root.dataset.render='3d';
  }else{
   backLayer.append(back(false));parcel.append(front(false),logo);
  }
  floor.append(ground(rendered));rig.append(floor, backLayer, garment, parcel);root.append(rig);
  document.body.append(root);
  const ropes=ropePaths(root,rendered); ropes();
  const header=target.closest('header');
  let frameRequest=0, trackingFrame=0, arrivalTimer=0, driftX=0, driftY=0, inFlight=false, engaged=false;
  const life = new AbortController(), animations=new Set(), signal=life.signal;
  const cleanup = () => {
   if (signal.aborted) return;
   life.abort(); clearTimeout(arrivalTimer); header?.classList.remove('nmBagArrival'); source?.removeAttribute('data-nm-piece-in-flight'); cancelAnimationFrame(frameRequest); cancelAnimationFrame(trackingFrame); for(const animation of animations) animation.cancel(); root.remove();
   if (active===cleanup) active=null;
  };
  active=cleanup;
  let joltAt=-1000,jolt=0;
  // Maintain the landing plane against its source as the page moves.
  // When the photo scrolls away, park it just inside the viewport until takeoff.
  const track=()=>{
   trackingFrame=0;
   if(inFlight||signal.aborted)return;
   const ww=document.documentElement.clientWidth,hh=document.documentElement.clientHeight;
   const live=frame.getBoundingClientRect();
   const topInset=header?.dataset.tucked==='true'?12:(header?.offsetHeight??49)+9;
   const minY=Math.min(y,clamp(topInset,10,Math.max(10,hh-height-18)));
   driftX=clamp(x+live.left-g.left,10,Math.max(10,ww-width-10))-x;
   const nextY=clamp(y+live.bottom-g.bottom,minY,Math.max(minY,hh-height-18))-y;
   const dy=nextY-driftY;
   if(Math.abs(dy)>1){jolt=clamp(dy*.68,-10,10);joltAt=performance.now();}
   driftY=nextY;
   rig.style.transform=position(driftX,driftY);
  };
  const trackSoon=()=>{if(!trackingFrame&&!inFlight)trackingFrame=requestAnimationFrame(track)};
  const register=()=>{engaged=true};
  for(const type of ['pointerdown','keydown'])
   window.addEventListener(type,register,{capture:true,passive:true,signal});
  window.addEventListener('scroll',()=>{register();trackSoon()},{passive:true,capture:true,signal});
  window.addEventListener('resize',trackSoon,{passive:true,signal});
  window.addEventListener('pagehide',cleanup,{once:true,signal});
  document.addEventListener('visibilitychange',() => {if(document.hidden)cleanup()},{signal});
  media.addEventListener?.('change',cleanup,{once:true,signal});
  const motion = (node, frames, duration, easing='linear') => {
   const a=node.animate(frames,{duration,easing,fill:'both'}); animations.add(a);return a.finished;
  };
  const both = (frames, duration, easing) => Promise.all([motion(backLayer,frames,duration,easing),motion(parcel,frames,duration,easing)]);
  // Match the shadow to the SVG's projected sole, not the padded image box.
  const shadow=position(x,y);
  const at=position(x,y);
  floor.style.transform=shadow;
  const wave=(clock,length,field)=>{
   const tick=()=>{
    if(signal.aborted)return;
    const ms=Number(clock.currentTime)||0;
    if(ms>=length){ropes();return}
    const [swing,flex,tail=0]=field(ms);
    const age=Math.max(0,performance.now()-joltAt);
    const drag=age<420?jolt*Math.exp(-age/125)*Math.cos(age/52):0;
    ropes(swing+drag*.38,flex+drag*.72,tail-drag*.46);
    frameRequest=requestAnimationFrame(tick);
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
    {transform:shadow+' scale(.95,1)',opacity:0,offset:0},
    {transform:shadow+' scale(.98,1)',opacity:.28,offset:.39},
    {transform:shadow,opacity:.95,offset:hit/landing},
    {transform:shadow+' scale(1.017,1)',opacity:.56,offset:404/landing},
    {transform:shadow,opacity:.94,offset:486/landing},
    {transform:shadow,opacity:.94,offset:1}
   ],landing);
   const clock=parcel.getAnimations().at(-1);
   wave(clock,landing,ms=>{
    if(ms<hit){
     const q=ms/hit;return [-5*Math.sin(Math.PI*q),-6*Math.sin(Math.PI*q)];
    }
    const q=(ms-hit)/(landing-hit), k=(1-q)*(1-q);
    return [12*Math.sin(q*15)*k,14*Math.sin(q*13)*k,6*Math.sin(q*17-.38)*k];
   });
   await Promise.all([land,contact]);
   cancelAnimationFrame(frameRequest);ropes();
   if (signal.aborted) return;
   if (garment.complete && garment.naturalWidth) {
    garment.hidden=false;
    source?.setAttribute('data-nm-piece-in-flight','');
    const insert=motion(garment,[
     {transform:position(...from,-9,1.08),opacity:0,offset:0,easing:'cubic-bezier(.24,.68,.4,1)'},
     {transform:position(from[0]+(mouth[0]-from[0])*.27,Math.min(from[1]-9,mouth[1]-19),-4,1),opacity:1,offset:.30,easing:'cubic-bezier(.51,.08,.8,.62)'},
     {transform:position(mouth[0],mouth[1]-8,5,.79),opacity:1,offset:.69,easing:'cubic-bezier(.24,.47,.36,1)'},
     {transform:position(mouth[0],mouth[1]+23,0,.59),opacity:1,offset:.93},
     {transform:position(mouth[0],mouth[1]+28,0,.55),opacity:0,offset:1}
    ],610);
    // The rear rope brushes the fabric; the front rope reacts a fraction later.
    wave(garment.getAnimations().at(-1),610,ms=>{
     const rear=Math.max(0,(ms-356)/254),front=Math.max(0,(ms-402)/208);
     const a=Math.sin(rear*Math.PI*2.05)*Math.pow(1-rear,1.18);
     const b=Math.sin(front*Math.PI*2.1)*Math.pow(1-front,1.2);
     return [8*a,13*a,5.4*b];
    });
    await insert;source?.removeAttribute('data-nm-piece-in-flight');cancelAnimationFrame(frameRequest);ropes();
    garment.hidden=true;
   }
   // The bag rests for 1.5 s after the garment disappears; it remains non-interactive.
   // The scroll-away header comes back before the bag approaches it, not mid-flight.
   arrivalTimer=setTimeout(()=>header?.classList.add('nmBagArrival'),1140);
   const rest=both([{transform:at,opacity:1},{transform:at,opacity:1}],1500);
   wave(parcel.getAnimations().at(-1),1500,ms=>{
    const q=ms/1500,fade=Math.exp(-q*21);
    return [2.5*Math.sin(q*27)*fade,2*Math.sin(q*30)*fade,1.4*Math.sin(q*23)*fade];
   });
   await rest;cancelAnimationFrame(frameRequest);ropes();
   if (signal.aborted) return;
   track();inFlight=true;
   const icon=target.querySelector('svg')??target;
   const end=icon.getBoundingClientRect();
   const cx=end.left+end.width/2, cy=end.top+end.height/2;
   const onscreen=end.width>0 && end.height>0 && cx>0 && cx<document.documentElement.clientWidth && cy>0 && cy<document.documentElement.clientHeight;
   const scale=.12, anchorX=width*(rendered?26.16:34)/120, anchorY=height*122/124;
   const dx=cx-driftX-anchorX-(width*.57-anchorX)*scale, dy=cy-driftY-anchorY+(anchorY-height*.59)*scale;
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
    return [-9*spring,8*spring,5*Math.sin(q*2*Math.PI)*(1-q)];
   });
   await Promise.all([leave,motion(floor,[{opacity:.94},{opacity:0}],205,'ease-out')]);
   if (signal.aborted) return;
   cleanup();
   if (onscreen) target.animate([{transform:'scale(1)'},{transform:'scale(1.10)',offset:.34},{transform:'scale(1)'}],{duration:240,easing:'ease-out'});
   if(!engaged)onFinish?.();
  })().catch(() => cleanup());
  return true;
 }
 // A theme adapter can call this after a confirmed native cart add, without replacing the cart.
 window.NMBagMotion=Object.freeze({play});
})();
