/* Direct, non-destructive turntable. Each asset is tied to an exact SKU–color pair. */
(() => {
 'use strict';
 const angleLabels=['Frente','Tres cuartos de frente','Perfil derecho','Tres cuartos de espalda','Espalda','Tres cuartos de espalda','Perfil izquierdo','Tres cuartos de frente'];
 const count=angleLabels.length, step=360/count, mod=(x,m)=>((x%m)+m)%m;
 const packs=new Map([['rustic-safari|calca-preto','rustic-safari-calca-preto']]);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function mount(stage, photo, selection, blocked){
  const mk=(name,cls)=>{const v=document.createElement(name);v.className=cls;return v;};
  const canvas=mk('div','nmTurnInline__media'), hint=mk('div','nmTurnInline__hint');
  const line=mk('span','nmTurnInline__cue'), reset=mk('button','nmTurnInline__reset'), feedback=mk('span','nmTurnInline__feedback');
  const badge=mk('span','nmTurnInline__badge');badge.textContent='Giro ilustrativo';
  reset.type='button';reset.textContent='Frente';
  reset.setAttribute('aria-label','Volver al frente');
  line.textContent='Arrastrá para girar';feedback.setAttribute('role','status');
  canvas.setAttribute('aria-hidden','true');hint.append(badge,line,reset,feedback);stage.append(canvas,hint);
  canvas.hidden=hint.hidden=true;
  let current='', generation=0, state='idle', frames=[], degrees=0, rendered=0, gesture=null, raf=0, lastFrame=-1;
  const choose=()=>{const s=selection();return blocked()?'':packs.get((s.top?.key||'')+'|'+(s.bottom?.key||''))||'';};
  const toggle=(yes)=>{canvas.hidden=hint.hidden=!yes;const changed=stage.hasAttribute('data-fit-turn')!==yes;stage.toggleAttribute('data-fit-turn',yes);stage.tabIndex=yes?0:-1;
   if(yes){stage.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home');stage.setAttribute('aria-label','Girar el maniquí');}
   else{stage.removeAttribute('aria-keyshortcuts');stage.removeAttribute('aria-label');}
   if(changed)stage.dispatchEvent(new Event('nm:giro-directo'));};
  function resetView(){cancelAnimationFrame(raf);raf=0;gesture=null;degrees=rendered=0;lastFrame=-1;paint(0);stage.removeAttribute('data-fit-turning');feedback.textContent='';}
  function wash(){
   generation++;state='idle';resetView();frames=[];canvas.replaceChildren();toggle(false);
  }
  function paint(value){
   rendered=value;
   // One photograph at a time, with a short opacity handoff only at angle
   // boundaries; no stretch, perspective warp or synthesized intermediate pose.
   const pos=mod(value,360)/step, i=Math.floor(pos), frac=pos-i, j=(i+1)%count;
   const mix=motion.matches?Number(frac>=.5):Math.max(0,Math.min(1,(frac-.43)/.14));
   for(const [k,im] of frames.entries())if(k)im.style.opacity=String(k===i?1-mix:k===j?mix:0);
   const front=i===0?1-mix:j===0?mix:0;
   photo.style.opacity=state==='ready'&&front<1?String(front):'';
   const near=(frac<.5?i:j);
   if(lastFrame!==near){
    stage.dataset.fitAngle=String(near*step);
    lastFrame=near;reset.disabled=near===0;
   }
  }
  function report(){feedback.textContent=angleLabels[Math.round(mod(degrees,360)/step)%count];}
  function settle(to){
   cancelAnimationFrame(raf);raf=0;degrees=to;
   if(motion.matches){paint(to);report();return;}
   const from=rendered,start=performance.now();
   const tick=now=>{const t=Math.min(1,(now-start)/155),ease=1-(1-t)**3;paint(from+(to-from)*ease);if(t<1)raf=requestAnimationFrame(tick);else {raf=0;report();}};
   raf=requestAnimationFrame(tick);
  }
  async function warm(){
   if(!current||state!=='idle')return;
   state='loading';const token=generation, name=current;
   const nextFrames=[null,...angleLabels.slice(1).map((_,i)=>{
    const img=new Image();img.alt='';img.draggable=false;img.decoding='async';img.src='assets/probador-giro/'+name+'/'+(i+1)+'.webp';return img;
   })];
   try{await Promise.all(nextFrames.slice(1).map(x=>x.decode()));}
   catch{if(token===generation){state='error';resetView();toggle(false);}return;}
   if(token!==generation||name!==current||name!==choose())return;
   frames=nextFrames;canvas.replaceChildren(...frames.slice(1));state='ready';paint(0);toggle(true);
  }
  function sync(){
   const name=choose();if(name===current)return;
   wash();current=name;
   if(current){
    if(observer)observer.observe(stage);
    else warm();
    if(inView)warm();
   }
  }
  let inView=false;
  const observer='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(inView)warm();},{rootMargin:'160px'}):null;
  const isReady=()=>state==='ready'&&current===choose();
  function moveStep(n){if(!isReady())return;settle((Math.round(degrees/step)+n)*step);}
  reset.onclick=()=>{if(isReady())settle(Math.round(degrees/360)*360);};
  stage.addEventListener('keydown',e=>{if(e.target!==stage||!isReady())return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveStep(e.key==='ArrowLeft'?-1:1);}
   if(e.key==='Home'){e.preventDefault();reset.click();}
  });
  stage.addEventListener('pointerdown',e=>{
   if(!isReady()||!e.isPrimary||e.button!==0||e.target.closest('button, a')||stage.hasAttribute('data-fit-dragging'))return;
   cancelAnimationFrame(raf);raf=0;degrees=rendered;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:degrees,moving:false,time:performance.now(),prevX:e.clientX,speed:0};
  });
  stage.addEventListener('pointermove',e=>{
   const g=gesture;if(!g||g.id!==e.pointerId||!isReady())return;
   const dx=e.clientX-g.x,dy=e.clientY-g.y,now=performance.now();
   if(!g.moving){
    if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)*1.15){gesture=null;return;}
    if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.15)return;
    g.moving=true;stage.setPointerCapture(e.pointerId);stage.setAttribute('data-fit-turning','');
   }
   const scale=360/Math.max(216,stage.clientWidth*1.42);
   if(now>g.time)g.speed=(e.clientX-g.prevX)/Math.max(8,now-g.time);
   g.time=now;g.prevX=e.clientX;
   degrees=g.start-dx*scale;
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint(degrees);});
  });
  const finish=(e,coast)=>{
   const g=gesture;if(!g||g.id!==e.pointerId)return;
   gesture=null;stage.removeAttribute('data-fit-turning');
   if(!g.moving){settle(degrees);return;}
   const momentum=coast&&!motion.matches&&performance.now()-g.time<95?Math.max(-28,Math.min(28,-g.speed*14)):0;
   settle(Math.round((degrees+momentum)/step)*step);
  };
  stage.addEventListener('pointerup',e=>finish(e,true));
  stage.addEventListener('pointercancel',e=>finish(e,false));
  stage.addEventListener('lostpointercapture',e=>finish(e,false));
  stage.addEventListener('pointerleave',e=>{if(gesture&&!gesture.moving)finish(e,false);});
  return {sync,front:()=>{if(isReady())resetView();}};
 }
 window.NM_INLINE_WARDROBE_TURN=Object.freeze({mount});
})();
