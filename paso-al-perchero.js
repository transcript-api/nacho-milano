'use strict';
(() => {
 const gate=document.querySelector('.nmCatalogGate'),screen=gate?.querySelector('.nmCatalogScreen');
 if(!gate||!screen||!document.body.classList.contains('nmHome'))return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=n=>Math.max(0,Math.min(1,n));
 let req=0,last='';
 const update=()=>{
  req=0;
  if(reduce.matches){
   delete document.body.dataset.catalogPush;
   screen.style.removeProperty('--nm-push');screen.style.removeProperty('--nm-edge');
   last='';return;
  }
  // Measure the untransformed gate: the incoming screen never feeds back into scroll math.
  const vh=document.documentElement.clientHeight,top=gate.getBoundingClientRect().top;
  const run=Math.max(88,Math.min(134,vh*.14)),t=clamp((vh-14-top)/run);
  const push=(t*t*(3-2*t)).toFixed(4),edge=(4*t*(1-t)).toFixed(4);
  if(last===push+'/'+edge)return;
  last=push+'/'+edge;document.body.dataset.catalogPush='';
  screen.style.setProperty('--nm-push',push);screen.style.setProperty('--nm-edge',edge);
 };
 const ask=()=>{if(!req)req=requestAnimationFrame(update)};
 window.addEventListener('scroll',ask,{passive:true});
 window.addEventListener('resize',ask,{passive:true});
 window.addEventListener('load',ask,{once:true,passive:true});
 reduce.addEventListener?.('change',ask);
 ask();
})();
