'use strict';
(() => {
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const base = new URL('.', document.currentScript.src);
 const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
 const position = (x, y, angle = 0, sx = 1, sy = sx) =>
  `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${sx},${sy})`;
 const svg = (paths) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('viewBox', '0 0 120 108');
  // Authored vector shapes, no interpolation or shopper-supplied markup.
  node.innerHTML = paths;
  return node;
 };
 const back = () => svg(`
  <path d="M9 36 92 28 110 40 27 51Z" fill="#121214" stroke="#19191b" stroke-linejoin="round"/>
  <path d="M12 37 91 30 106 40 27 49Z" fill="#29292b"/>
  <path d="M19 37 91 31 96 35 25 45Z" fill="#414043" opacity=".72"/>
  <path d="M33 35C35 9 69-3 79 31" fill="none" stroke="#161618" stroke-width="4" stroke-linecap="round"/>
  <path d="M33 34C35 9 69-3 79 30" fill="none" stroke="#777477" stroke-width="1" stroke-linecap="round" opacity=".75"/>
 `);
 const front = () => svg(`
  <defs>
   <linearGradient id="nmBagPaper" x2=".83" y2="1" gradientUnits="objectBoundingBox">
    <stop stop-color="#2d2c2e"/><stop offset=".48" stop-color="#19191b"/><stop offset="1" stop-color="#0a0a0b"/>
   </linearGradient>
   <linearGradient id="nmBagFold" x2=".9" y2="1">
    <stop stop-color="#48474a"/><stop offset=".55" stop-color="#262528"/><stop offset="1" stop-color="#111113"/>
   </linearGradient>
  </defs>
  <path d="M9 36 27 51 29 105 13 97Z" fill="url(#nmBagFold)" stroke="#19191b" stroke-linejoin="round"/>
  <path d="m14 44 7 44-8 9 16 8-8-17z" fill="#101012" opacity=".8"/>
  <path d="M27 51 110 40 108 95 29 105Z" fill="url(#nmBagPaper)" stroke="#141416" stroke-linejoin="round"/>
  <path d="m28 51 80-10m-78 62 77-9" stroke="#aaa7aa" stroke-opacity=".37" fill="none"/>
  <circle cx="47" cy="55" r="2" fill="#080809" stroke="#666467" stroke-width=".55"/>
  <circle cx="82" cy="50" r="2" fill="#080809" stroke="#666467" stroke-width=".55"/>
  <path d="M47 55C49 80 84 76 82 50" stroke="#0d0d0f" stroke-width="3.7" fill="none" stroke-linecap="round"/>
  <path d="M47 55C49 80 84 76 82 50" stroke="#646165" stroke-opacity=".63" stroke-width="1.2" fill="none" stroke-linecap="round"/>
 `);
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
  const width = Math.round(clamp(w*.28, 91, 146)), height = width*.9;
  const x = Math.round(clamp((overPhoto ? g.right : t.right)-width-12, 12, w-width-12));
  const y = Math.round(clamp(overPhoto ? bottom-height-9 : t.top-height-16, 58, h-height-35));
  const size = Math.round(width*.79);
  const mouth = [x+width*.57-size*.5, y+height*.42-size*.5];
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
  const life = new AbortController(), animations=new Set(), signal=life.signal;
  const cleanup = () => {
   if (signal.aborted) return;
   life.abort(); for(const animation of animations) animation.cancel(); root.remove();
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
  const shadow = position(x,y+height-13);
  const at = position(x,y);
  floor.style.transform=shadow;
  (async () => {
   await Promise.all([
    both([
     {transform:position(x-9,y-142,-13,.91),opacity:0,offset:0,easing:'cubic-bezier(.66,.01,.88,.52)'},
     {transform:position(x,y,3,1.05,.94),opacity:1,offset:.69,easing:'cubic-bezier(.1,.66,.36,1)'},
     {transform:position(x,y-7,-1.7,.99,1.02),opacity:1,offset:.83,easing:'ease-in'},
     {transform:at,opacity:1,offset:1}
    ],455),
    motion(floor,[{transform:shadow+' scale(.55)',opacity:0},{transform:shadow+' scale(1.04)',opacity:.86,offset:.8},{transform:shadow,opacity:.77}],455)
   ]);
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
   const end=target.getBoundingClientRect();
   const cx=end.left+end.width/2, cy=end.top+end.height/2;
   const onscreen=end.width>0 && end.height>0 && cx>0 && cx<w && cy>0 && cy<h;
   const scale=.16;
   const dx=cx-width/2, dy=cy-height*(.92-.42*scale);
   await Promise.all([
    both(onscreen?[
     {transform:at,opacity:1,offset:0,easing:'cubic-bezier(.39,.03,.55,.94)'},
     {transform:position(x+(dx-x)*.46,y+(dy-y)*.57,-9,.72),opacity:1,offset:.54,easing:'cubic-bezier(.32,.05,.24,1)'},
     {transform:position(dx,dy,0,scale),opacity:0,offset:1}
    ]:[{transform:at,opacity:1},{transform:position(x,y-18,-3,.87),opacity:0}],onscreen?475:260),
    motion(floor,[{opacity:.77},{opacity:0}],180,'ease-out')
   ]);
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
