(() => {
 'use strict';
 const search=document.querySelector('.shopActions [data-search]');
 const db=globalThis.NMTryDB;
 if(!search||!db||!navigator.serviceWorker||!globalThis.indexedDB)return;
 const words={
  es:{title:'Mis pruebas',eyebrow:'ATELIER · PROBADOR VIRTUAL',empty:'Tus próximas pruebas van a aparecer acá.',queued:'En espera',running:'Generando',ready:'Lista para ver',failed:'No se completó',back:'Todas las pruebas',close:'Cerrar mis pruebas',remove:'Borrar',clear:'Eliminar historial',confirm:'¿Borrar las pruebas terminadas de este navegador?',desc:'Resultados privados en este navegador por hasta 7 días. No se guardan en tu cuenta.',toast:'Tu prueba ya está lista',view:'Ver resultado',viewAll:'Ver mis pruebas',new:'Nueva',saving:'Generando tu prueba',queuedHelp:'Se prepara después de la prueba activa.',runningHelp:'Podés seguir mirando la tienda.',failedHelp:'Hacé una nueva prueba desde la ficha si querés reintentar.',quota:'No quedan pruebas disponibles ahora.',interrupted:'Se interrumpió la generación. No se reenvió automáticamente.',storage:'No hay espacio para guardar la foto. Borrá resultados que no necesites.'},
  pt:{title:'Minhas provas',eyebrow:'ATELIER · PROVADOR VIRTUAL',empty:'Suas próximas provas vão aparecer aqui.',queued:'Na fila',running:'Gerando',ready:'Pronta para ver',failed:'Não foi concluída',back:'Todas as provas',close:'Fechar minhas provas',remove:'Apagar',clear:'Limpar histórico',confirm:'Apagar as provas finalizadas deste navegador?',desc:'Resultados privados neste navegador por até 7 dias. Não são salvos na sua conta.',toast:'Sua prova ficou pronta',view:'Ver resultado',viewAll:'Ver minhas provas',new:'Nova',saving:'Gerando sua prova',queuedHelp:'Aguarde a prova que está sendo gerada.',runningHelp:'Você pode continuar navegando pela loja.',failedHelp:'Abra o produto para fazer uma nova prova, se quiser.',quota:'Não há mais provas disponíveis agora.',interrupted:'A geração foi interrompida. Nenhuma nova tentativa foi feita automaticamente.',storage:'Sem espaço para salvar a foto. Apague resultados que não precisa mais.'}
 };
 const w=()=>words[document.documentElement.lang.toLowerCase().startsWith('pt')?'pt':'es'];
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const btn=(cls,label,fn)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
 const icon='<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4.5" y="5" width="15" height="14" rx="2"/><path d="m5 15 4.2-4.2 3 2.8 2.1-1.8 5 5"/><circle cx="15.8" cy="8.7" r=".9"/></svg>';
 const tool=btn('nmHistoryTool','',()=>open());
 tool.innerHTML=icon;
 tool.setAttribute('aria-haspopup','dialog');
 tool.setAttribute('aria-controls','nmHistoryDialog');
 const badge=el('span','nmHistoryBadge');badge.setAttribute('aria-hidden','true');badge.hidden=true;tool.append(badge);
 search.after(tool);
 const bar=tool.closest('.bar');bar?.classList.add('nmHasHistory');
 const panel=el('dialog','nmTry nmHistory');panel.id='nmHistoryDialog';panel.setAttribute('aria-labelledby','nmHistoryTitle');document.body.append(panel);
 const toast=el('div','nmHistoryToast');toast.hidden=true;
 const live=el('div','nmHistoryLive');live.setAttribute('role','status');live.setAttribute('aria-live','polite');
 document.body.append(toast,live);
 let jobs=[],openId=null,urls=[],opener,rev=0,timer;
 const SW_URL='/probador-historial-sw.js?v=20261209public';
 const ready=navigator.serviceWorker.register(SW_URL).then(()=>navigator.serviceWorker.ready).then(reg=>reg.active).catch(()=>null);
 const prep=ready.then(worker=>{worker?.postMessage({type:'nm-try-kick'});return db.prune()}).catch(()=>{});
 async function add(job,payload){
  const worker=await Promise.race([ready,new Promise(r=>setTimeout(()=>r(null),5000))]);
  if(!worker)return {error:'storage'};
  return new Promise(resolve=>{
   const ch=new MessageChannel();
   const t=setTimeout(async()=>{
    ch.port1.close();resolve((await db.list().catch(()=>[])).some(x=>x.id===job.id)?{ok:true}:{error:'timeout'});
   },4500);
   ch.port1.onmessage=e=>{clearTimeout(t);ch.port1.close();resolve(e.data)};
   worker.postMessage({type:'nm-try-add',job,payload},[ch.port2]);
  });
 }
 function revoke(){for(const u of urls)URL.revokeObjectURL(u);urls=[]}
 async function image(id,target){
  const image=await db.photo(id).catch(()=>null);
  if(!target.isConnected||!(image instanceof Blob))return;
  const u=URL.createObjectURL(image);urls.push(u);target.src=u;
 }
 function paint(){
  const k=w(), active=jobs.filter(db.open).length, newCount=jobs.filter(j=>j.status==='ready'&&j.unseen).length;
  tool.setAttribute('aria-label',k.title+(active+newCount?' · '+(active+newCount):''));
  tool.title=k.title;
  tool.toggleAttribute('data-working',active>0);
  tool.toggleAttribute('data-unseen',newCount>0);
  badge.hidden=active+newCount===0;badge.textContent=String(Math.min(99,active+newCount));
  if(!panel.open)return;
  const preserve=document.activeElement?.dataset?.focus;
  revoke();
  const body=el('div','nmTryPanel'),head=el('header','nmTryHead'),labels=el('div');
  const title=el('h2',null,k.title);title.id='nmHistoryTitle';labels.append(el('span','nmTryKicker',k.eyebrow),title);
  const x=btn('nmTryClose','×',()=>panel.close());x.setAttribute('aria-label',k.close);x.dataset.focus='close';head.append(labels,x);
  const div=el('div','nmTryBody'),selected=jobs.find(j=>j.id===openId&&j.status==='ready');
  if(selected){
   const goBack=btn('nmHistoryLink',k.back,()=>{openId=null;paint();panel.querySelector('.nmHistoryCardBtn')?.focus()});
   goBack.dataset.focus='back';
   const img=el('img','nmHistoryFull'); img.alt=selected.label;img.decoding='async';
   div.append(goBack,el('h3','nmHistoryName',selected.label),img);
   queueMicrotask(()=>void image(selected.id,img));
   const del=btn('nmHistoryLink',k.remove,async()=>{await db.remove(selected.id);openId=null;await refresh();panel.querySelector('.nmTryClose')?.focus()});del.dataset.focus='delete';div.append(del);
  }else{
   const grid=el('div','nmHistoryGrid');
   for(const j of jobs){
    const card=el('article','nmHistoryCard');card.dataset.state=j.status;
    const meta=el('div','nmHistoryMeta');meta.append(el('span','nmHistoryState',k[j.status]),el('strong',null,j.label));
    if(j.status==='ready'){
     const action=btn('nmHistoryCardBtn','',()=>select(j.id));action.dataset.focus=j.id;
     const img=el('img','nmHistoryThumb');img.alt='';img.loading='lazy';img.decoding='async';
     action.append(img,meta);card.append(action);queueMicrotask(()=>void image(j.id,img));
    }else{
     const art=el('div','nmHistoryPlaceholder');art.setAttribute('aria-hidden','true');art.innerHTML=icon;
     card.append(art,meta,el('p','nmHistoryDetail',['pilot_limit','guest_limit','daily_limit'].includes(j.error)?k.quota:j.error==='interrupted'?k.interrupted:j.error==='storage'?k.storage:k[j.status+'Help']));
    }
    grid.append(card);
   }
   if(!jobs.length)div.append(el('p','nmHistoryEmpty',k.empty));
   else div.append(grid);
   if(jobs.some(j=>!db.open(j))){const clear=btn('nmHistoryLink',k.clear,async()=>{if(window.confirm(w().confirm)){await db.remove();await refresh();panel.querySelector('.nmTryClose')?.focus()}});clear.dataset.focus='clear';div.append(clear);}
  }
  div.append(el('p','nmTryNote',k.desc));
  body.append(head,div);panel.replaceChildren(body);
  if(preserve)panel.querySelector('[data-focus="'+CSS.escape(preserve)+'"]')?.focus({preventScroll:true});
 }
 async function refresh(){
  const stamp=++rev, next=await db.list().catch(()=>[]);
  if(stamp!==rev)return;jobs=next;paint();
 }
 async function select(id){openId=id;await db.seen(id);await refresh();if(panel.open)panel.querySelector('[data-focus="back"]')?.focus()}
 function open(id=null){
  openId=id; if(!panel.open){opener=document.activeElement;panel.showModal();}
  toast.hidden=true;clearTimeout(timer);
  if(id){void select(id)}else{paint();panel.querySelector('.nmTryClose')?.focus();void refresh();}
 }
 panel.addEventListener('close',()=>{revoke();panel.replaceChildren();if(opener?.isConnected)opener.focus()});
 function alertReady(id){
  const k=w();if(panel.open)return;
  toast.replaceChildren(btn('nmHistoryToastOpen',k.toast+' · '+k.view,()=>open(id)),btn('nmHistoryToastClose','×',()=>{toast.hidden=true}));
  toast.lastChild.setAttribute('aria-label',k.close);
  live.textContent=k.toast;
  toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{toast.hidden=true;live.textContent=''},12000);
 }
 navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type!=='nm-try-change')return;
  const {id,status}=e.data;
  void refresh();
  if(status==='ready'){
   const event=new CustomEvent('nmTryResult',{detail:{id,status},cancelable:true});
   if(window.dispatchEvent(event))alertReady(id);
  }else window.dispatchEvent(new CustomEvent('nmTryResult',{detail:{id,status}}));
 });
 function fly(pic,file){
  if(!pic?.src||matchMedia('(prefers-reduced-motion: reduce)').matches||!tool.animate)return;
  bar?.setAttribute('data-nm-flight','');
  setTimeout(()=>bar?.removeAttribute('data-nm-flight'),570);
  const a=pic.getBoundingClientRect(),b=tool.getBoundingClientRect();
  if(!a.width||!b.width||b.bottom<0||b.top>innerHeight)return;
  const ghost=el('img','nmHistoryFly');ghost.alt='';ghost.setAttribute('aria-hidden','true');const local=file?URL.createObjectURL(file):null;ghost.src=local||pic.src;
  const vh=Math.min(180,a.height),vw=Math.min(130,a.width),sx=a.left+(a.width-vw)/2,sy=Math.max(14,Math.min(a.top+(a.height-vh)/2,innerHeight-vh-12));
  Object.assign(ghost.style,{left:sx+'px',top:sy+'px',width:vw+'px',height:vh+'px'});
  document.body.append(ghost);
  const dx=b.left+b.width/2-sx-vw/2, dy=b.top+b.height/2-sy-vh/2;
  const anim=ghost.animate([{transform:'translate3d(0,0,0) scale(1)',opacity:.96},{transform:'translate3d('+dx+'px,'+dy+'px,0) scale(.12)',opacity:.15}],{duration:510,easing:'cubic-bezier(.22,.77,.23,1)'});
  anim.finished.catch(()=>{}).finally(()=>{ghost.remove();if(local)URL.revokeObjectURL(local)});
 }
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){void db.prune().then(refresh).catch(()=>{});void ready.then(s=>s?.postMessage({type:'nm-try-kick'}));}});
 setInterval(()=>{if(!document.hidden)void db.prune().then(refresh).catch(()=>{})},20000);
 void prep.then(refresh);paint();
 globalThis.NMTryHistory={ready,add,photo:db.photo,list:db.list,seen:db.seen,open,fly,refresh};
})();
