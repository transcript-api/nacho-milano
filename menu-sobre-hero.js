'use strict';
(() => {
 const home=document.body,bar=document.querySelector('#bar'),hero=document.querySelector('#inicio .hero'),rack=document.querySelector('#perchero');
 if(!home?.classList.contains('nmHome')||!bar||!hero||!rack)return;
 let pending=0,last='';
 const clamp=t=>Math.max(0,Math.min(1,t));
 const sync=()=>{
  pending=0;
  const distance=rack.getBoundingClientRect().top-bar.offsetHeight,blend=Math.min(112,Math.max(68,hero.offsetHeight*.14));
  const t=clamp((blend+14-distance)/blend),alpha=t*t*(3-2*t);
  const key=alpha.toFixed(3),tone=alpha>=.66?'ink':'pale';
  if(last===key+tone)return;
  last=key+tone;
  home.style.setProperty('--nm-header-alpha',key);home.dataset.nmHeaderTone=tone;
 };
 const ask=()=>{if(!pending)pending=requestAnimationFrame(sync)};
 for(const e of ['scroll','resize','pageshow'])window.addEventListener(e,ask,{passive:true});
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(ask);ro.observe(hero);ro.observe(bar)}
 sync();
})();
