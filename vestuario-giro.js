/* View the exact outfit's published angle plates. Never generate or warp garments. */
(() => {
 'use strict';
 const angles=[
  ['front','Frente','0°'],['right','Perfil derecho','90°'],
  ['back','Espalda','180°'],['left','Perfil izquierdo','270°']
 ];
 const reviewed=new Set(['look-swell','look-rustic','look-off','look-azul','look-campana-champy','look-campana-crema','look-campana-verde','look-campana-areia']);
 const setKey=items=>JSON.stringify(items.map(({id,color})=>JSON.stringify([id,color])).sort());
 const span=(tag,css,text)=>{
  const node=document.createElement(tag); if(css)node.className=css;
  if(text)node.textContent=text;
  return node;
 };
 const button=(css,text,label)=>{
  const node=span('button',css,text);node.type='button';if(label)node.setAttribute('aria-label',label);return node;
 };
 function mount(center,selection,pending,direct=()=>false){
  if(typeof window.HTMLDialogElement?.prototype.showModal!=='function')return ()=>{};
  const entries=new Map();
  for(const look of window.NM_BUILD?.looks||[]){
   if(!look.draft||look.items?.length!==2)continue;
   const slug=/^coleccion-detalles\/(look-[a-z0-9-]+)$/.exec(look.photo)?.[1];
   if(reviewed.has(slug))entries.set(setKey(look.items),{look,slug});
  }
  if(!entries.size)return ()=>{};
  const bar=span('div','nmTurnEntry');
  const trigger=button('nmTurnButton','Ver el look en 360°');
  const availability=span('p','nmTurnEntry__note');
  trigger.hidden=true;trigger.setAttribute('aria-haspopup','dialog');
  bar.append(trigger,availability);center.append(bar);

  const dlg=span('dialog','nmTurnDialog');
  const heading=span('h2','nmTurnDialog__title','El look puesto');
  heading.id='nmTurnDialogTitle';dlg.setAttribute('aria-labelledby',heading.id);
  const header=span('header','nmTurnDialog__head'),copy=span('div'), outfit=span('p','nmTurnDialog__look');
  const editorial=span('p','nmTurnDialog__editorial','Vista editorial del conjunto');
  const close=button('nmTurnDialog__close','×','Cerrar giro del look');close.autofocus=true;
  copy.append(heading,outfit,editorial);header.append(copy,close);
  const stage=span('div','nmTurnDialog__stage');
  stage.tabIndex=0;stage.setAttribute('role','group');
  stage.setAttribute('aria-label','Vistas del look');stage.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End');
  const status=span('p','nmTurnDialog__status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const cue=span('p','nmTurnDialog__cue','Arrastrá para girar o elegí un ángulo.');
  const footer=span('div','nmTurnDialog__foot'),controls=span('div','nmTurnDialog__controls');
  const next=button('nmTurnDialog__step','→','Ángulo siguiente'),prev=button('nmTurnDialog__step','←','Ángulo anterior');
  const tabs=angles.map(([,name,degree],i)=>{
   const tab=button('nmTurnDialog__angle',degree,name);tab.title=name;tab.onclick=()=>paint(i);return tab;
  });
  controls.append(prev,...tabs,next);footer.append(controls,cue);
  stage.append(status);dlg.append(header,stage,footer);document.body.append(dlg);
  let active=null,frames=[],index=0,gesture=null;

  function makeFrame(e,i){
   const image=new Image(),angle=angles[i][0];
   image.className='nmTurnDialog__frame';image.draggable=false;image.decoding='async';image.alt=angles[i][1];
   const base=e.slug+'-'+angle+'.webp';
   const frame={image,done:false,failed:false};
   frame.ready=new Promise(resolve=>{
    const visit=async dir=>{
     try{image.src='assets/'+dir+'/'+base;await image.decode();frame.done=true;}
     catch{
      if(dir==='looks-orbita-hd'){await visit('looks-orbita');return;}
      frame.failed=true;
     }
    };
    visit('looks-orbita-hd').finally(resolve);
   });
   return frame;
  }
  function paint(nextIndex){
   if(!active||!dlg.open)return;
   index=(nextIndex%4+4)%4;
   const i=index, open=active;
   const frame=frames[i] ||= makeFrame(open,i);
   stage.dataset.angle=angles[i][0];
   tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)));
   if(frame.done){
    stage.replaceChildren(frame.image,status);
    status.textContent=angles[i][1];status.dataset.ready='true';
   }else{
    stage.replaceChildren(status);status.dataset.ready='false';
    status.textContent=frame.failed?'Esta vista no se pudo cargar.':'Cargando vista…';
    if(!frame.failed)frame.ready.then(()=>{
     if(open===active&&i===index&&dlg.open)paint(i);
    });
   }
  }
  function current(){
   const s=selection();
   if(!s?.top||!s?.bottom||pending())return null;
   return entries.get(setKey([s.top,s.bottom]))||null;
  }
  function sync(){
   const ready=current();
   trigger.hidden=!ready;
   availability.hidden=Boolean(ready)||pending()||direct();
   availability.textContent='Este conjunto solo tiene vista de frente.';
  }
  trigger.onclick=()=>{
   const ready=current();if(!ready||dlg.open)return;
   active={...ready};frames=[];outfit.textContent=ready.look.name;
   dlg.showModal();paint(0);
   const open=active;
   // Avoid delaying the initial view with the other three requests.
   frames[0].ready.then(()=>{
    if(dlg.open&&active===open)for(let i=1;i<4;i++)frames[i]||=makeFrame(open,i);
   });
  };
  close.onclick=()=>dlg.close();
  dlg.addEventListener('close',()=>{active=null;frames=[];gesture=null;stage.replaceChildren(status);trigger.focus({preventScroll:true});});
  prev.onclick=()=>paint(index-1);next.onclick=()=>paint(index+1);
  dlg.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();paint(e.key==='Home'?0:e.key==='End'?3:index+(e.key==='ArrowLeft'?-1:1));
  });
  stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,from:index};
   stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
   if(!gesture||gesture.id!==e.pointerId)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.15)return;
   const width=Math.max(45,Math.min(112,stage.clientWidth/4));
   const steps=Math.round(-dx/width);
   const n=(gesture.from+steps%4+4)%4;
   if(n!==index)paint(n);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
   stage.addEventListener(event,e=>{if(gesture?.id===e.pointerId)gesture=null;});
  sync();return sync;
 }
 window.NM_WARDROBE_TURN=Object.freeze({mount});
})();
