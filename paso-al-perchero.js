'use strict';
(() => {
 const hero=document.querySelector('#inicio .hero'),rail=document.querySelector('#perchero'),bar=document.querySelector('#bar');
 if(!hero||!rail||!bar)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let req=0,previous='';
 const clamp=n=>Math.max(0,Math.min(1,n));
 const update=()=>{
  req=0;
  if(reduce.matches){hero.style.removeProperty('--nm-mist');rail.style.removeProperty('--nm-stage');previous='';return}
  const h=hero.getBoundingClientRect(),r=rail.getBoundingClientRect(),
   viewport=document.documentElement.clientHeight,header=bar.offsetHeight;
  const scroll=clamp(((viewport-Math.max(header,r.top))/Math.max(170,viewport*.48)));
  const p=Math.max(scroll*.72,clamp((header-h.top)/Math.max(130,h.height*.39)));
  const stage=clamp((viewport-r.top-12)/Math.max(140,viewport*.46));
  const a=p.toFixed(3),b=(stage*stage*(3-2*stage)).toFixed(3);
  if(previous===a+'/'+b)return;
  previous=a+'/'+b;
  hero.style.setProperty('--nm-mist',a);rail.style.setProperty('--nm-stage',b);
 };
 const request=()=>{if(!req)req=requestAnimationFrame(update)};
 window.addEventListener('scroll',request,{passive:true});
 window.addEventListener('resize',request,{passive:true});
 reduce.addEventListener?.('change',request);
 request();
})();
