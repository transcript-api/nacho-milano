'use strict';
(() => {
 const stage=document.querySelector('.nmHome #primera-coleccion');
 if(!stage)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,last='';
 const layout=()=>{
  frame=0;
  if(reduce.matches){stage.removeAttribute('data-nm-screen');last='';return}
  const root=document.documentElement,edge=stage.getBoundingClientRect();
  const span=Math.max(80,Math.min(116,root.clientHeight*.12));
  // The screen starts entering as soon as its leading edge is at the viewport.
  const t=Math.max(0,Math.min(1,(root.clientHeight+11-edge.top)/span));
  const p=(1-Math.pow(1-t,2.1)).toFixed(4),shade=(4*t*(1-t)).toFixed(4);
  const values=[p,shade,edge.left,root.clientWidth];
  if(last===values.join('|'))return;
  last=values.join('|');
  stage.style.setProperty('--nm-screen-progress',p);
  stage.style.setProperty('--nm-screen-edge',shade);
  stage.style.setProperty('--nm-screen-left',edge.left+'px');
  stage.style.setProperty('--nm-screen-width',root.clientWidth+'px');
  stage.setAttribute('data-nm-screen','');
 };
 const queue=()=>{if(!frame)frame=requestAnimationFrame(layout)};
 for(const event of ['scroll','resize','pageshow'])window.addEventListener(event,queue,{passive:true});
 window.addEventListener('load',queue,{once:true,passive:true});
 if(typeof ResizeObserver==='function'){
  const observer=new ResizeObserver(queue);
  const hero=document.getElementById('inicio'),rack=document.getElementById('perchero');
  if(hero)observer.observe(hero);if(rack)observer.observe(rack);
 }
 reduce.addEventListener?.('change',queue);
 queue();
})();
