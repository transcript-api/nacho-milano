(()=> {
 'use strict';
 const pilot=new Set(['nm-camisa-rustic','nm-camisa-swell','nm-calca-de-linho-com-elastano']);
 const ctx=()=>window.NM_PRODUCT_CONTEXT?.current?.();
 const at=document.querySelector('[data-nm-try-on-anchor]')??document.querySelector('#productChoice .purchaseRow');
 if(!at || !pilot.has(ctx()?.productId))return;
 const p={es:{
 launch:'Probador virtual',hint:'Visualizá esta prenda en una foto tuya.',close:'Cerrar probador',camera:'Tomar una foto',gallery:'Elegir de la galería',send:'Autorizar y generar',retry:'Autorizar y volver a generar',original:'Original',result:'Con la prenda',pick:'Elegí una foto con buena luz, una sola persona adulta y prendas separadas y visibles.',check:'Usá una foto tuya. Al generar, autorizás su envío a OpenAI para esta prueba.',note:'Vista orientativa, no recomienda talle. El resultado queda en este navegador hasta 7 días.',processing:'Generando tu prueba. Esto puede demorar un minuto o más.',bad:'No pudimos abrir esta foto. Probá con otra en JPG, PNG o WebP.',error:'No se pudo generar. Tu foto sigue acá; podés reintentar.',notReady:'El probador todavía no acepta fotos. Podés seguir recorriendo la tienda.',cannot:'No se pudo usar esta foto. Elegí otra de cuerpo vestido.',reference:'Referencia ilustrada del catálogo',detail:'Qué querés corregir',options:['Volver a probar','Textura de la tela','Costuras y detalles','Silueta y caída','Color','Largo de la prenda'],more:'Seguir mirando mientras carga',wait:'Puede tardar un minuto o más.',queued:'En la fila, después de la prueba activa.',full:'Ya hay dos pruebas en curso. Podés agregar otra cuando termine una.',local:'Este navegador no pudo guardar la prueba. Abrila en Chrome o Safari con almacenamiento habilitado.',preparing:'Preparando tu foto…'
 },pt:{
 launch:'Provador virtual',hint:'Veja esta peça em uma foto sua.',close:'Fechar provador',camera:'Tirar uma foto',gallery:'Escolher da galeria',send:'Autorizar e gerar',retry:'Autorizar e gerar novamente',original:'Original',result:'Com a peça',pick:'Escolha uma foto bem iluminada, com uma pessoa adulta e peças separadas e visíveis.',check:'Use uma foto sua. Ao gerar, você autoriza o envio à OpenAI para esta prova.',note:'Prévia ilustrativa, não recomenda tamanho. O resultado fica neste navegador por até 7 dias.',processing:'Gerando sua prévia. Pode levar um minuto ou mais.',bad:'Não foi possível abrir esta foto. Tente JPG, PNG ou WebP.',error:'Não foi possível gerar. Você pode tentar outra vez.',notReady:'O provador ainda não aceita fotos. Você pode continuar navegando.',cannot:'Não foi possível usar esta foto. Escolha outra com o corpo vestido.',reference:'Referência ilustrativa do catálogo',detail:'O que você quer corrigir',options:['Tentar de novo','Textura do tecido','Costuras e detalhes','Silhueta e caimento','Cor','Comprimento da peça'],more:'Continuar navegando enquanto carrega',wait:'Pode levar um minuto ou mais.',queued:'Na fila, depois da prova ativa.',full:'Já existem duas provas em andamento. Adicione outra quando uma terminar.',local:'Este navegador não conseguiu guardar a prova. Abra no Chrome ou Safari com armazenamento habilitado.',preparing:'Preparando sua foto…'
 }};
 const config={
  es:{scene:'Fondo de la prueba',scenes:['Blanco','Crema','Original'],withTop:'Sumar una camisa',withBottom:'Sumar un pantalón',solo:'Solo esta prenda',whole:'Para probar dos prendas, usá una foto de la cabeza a los tobillos, con los brazos separados.',lookResult:'Con el look',policy:'Qué pasa con tu foto',privateCopy:'Nacho Milano usa tu foto solo para esta prueba de ropa. El envío a OpenAI puede implicar procesamiento fuera de tu país y conservación por seguridad. Mis pruebas guarda el resultado en este navegador hasta 7 días; borrarlo acá no lo borra del proveedor. La prueba es opcional y no afecta tu compra.',contact:'Contacto y privacidad',quota:'Alcanzaste el límite de pruebas de hoy o se agotaron los cupos del piloto.',colors:{Preto:'Negro',Branco:'Blanco',Bege:'Beige',Areia:'Arena',Verde:'Verde',Mascavo:'Marrón',OFF:'Crudo'},names:{'nm-calca-de-linho-com-elastano':'Lino con elastano'}},
  pt:{scene:'Fundo da prova',scenes:['Branco','Creme','Original'],withTop:'Adicionar uma camisa',withBottom:'Adicionar uma calça',solo:'Somente esta peça',whole:'Para provar duas peças, use uma foto da cabeça aos tornozelos, com os braços afastados.',lookResult:'Com o look',policy:'O que acontece com sua foto',privateCopy:'Nacho Milano usa sua foto apenas para esta prova de roupa. O envio à OpenAI pode envolver processamento fora do seu país e retenção por segurança. Minhas provas guarda o resultado neste navegador por até 7 dias; apagar aqui não apaga no provedor. A prova é opcional e não afeta sua compra.',contact:'Contato e privacidade',quota:'Você atingiu o limite de hoje ou acabaram as vagas do piloto.',colors:{},names:{'nm-calca-de-linho-com-elastano':'Linho com elastano'}}
 };
 const locale=()=>document.documentElement.lang.toLowerCase().startsWith('pt')?'pt':'es';
 const words=()=>p[document.documentElement.lang.toLowerCase().startsWith('pt')?'pt':'es'];
 const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const button=(cls,label,fn)=>{const e=mk('button',cls,label);e.type='button';e.addEventListener('click',fn);return e};
 const entry=button('nmTryEntry','',e=>open(e.currentTarget));entry.setAttribute('aria-haspopup','dialog');entry.setAttribute('aria-controls','nmTryDialog');
 const entryIcon=mk('span','nmTryEntryIcon','✦');entryIcon.setAttribute('aria-hidden','true');
 const entryLabel=mk('strong','nmTryEntryLabel',words().launch);entry.append(entryIcon,entryLabel);at.after(entry);
 const floating=button('nmFitTrigger nmTryFloat','',e=>open(e.currentTarget));
 floating.setAttribute('aria-haspopup','dialog');floating.setAttribute('aria-controls','nmTryDialog');
 const floatingIcon=mk('span','nmTryFloatIcon','✦');floatingIcon.setAttribute('aria-hidden','true');
 const floatingLabel=mk('span',null,words().launch);floating.append(floatingIcon,floatingLabel);
 document.body.append(floating);
 const dialog=mk('dialog','nmTry');dialog.id='nmTryDialog';dialog.setAttribute('aria-labelledby','nmTryTitle');document.body.append(dialog);
 new MutationObserver(()=>{entryLabel.textContent=floatingLabel.textContent=words().launch}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 let state, input, camera, submit, status, tog, fixes, pic, render, progress, badge, caption, activeLauncher, id=0;
 const clear=()=>{
  id++;
  if(state?.url)URL.revokeObjectURL(state.url);
  if(state?.result)URL.revokeObjectURL(state.result);
  state=null;
  dialog.replaceChildren();
 };
 dialog.addEventListener('close',()=>{clear();if(activeLauncher?.isConnected)activeLauncher.focus({preventScroll:true})});
 function open(trigger){
  if(dialog.open)return;
  const c=ctx(); if(!pilot.has(c?.productId))return;
  activeLauncher=trigger;clear();state={c,count:0,busy:false,background:'white',extra:null};
  const w=words(), labelsText=config[locale()];
  const region=mk('div','nmTryPanel'),head=mk('header','nmTryHead'),labels=mk('div');
  labels.append(mk('span','nmTryKicker','NACHO MILANO / ATELIER'));
  const title=mk('h2',null,w.launch);title.id='nmTryTitle';labels.append(title);
  head.append(labels,button('nmTryClose','×',()=>dialog.close()));head.lastChild.setAttribute('aria-label',w.close);
  head.lastChild.autofocus=true;
  const wrap=mk('div','nmTryBody');
  const desc=mk('p','nmTryDesc',w.pick);desc.id='nmTryPhotoHint';
  const design=mk('div','nmTryDesign');
  const scene=mk('fieldset','nmTryScene');scene.append(mk('legend',null,labelsText.scene));
  const radios=mk('div','nmTrySwatches');
  ['white','warm','original'].forEach((key,i)=>{
   const group=mk('label','nmTrySwatch'),input=mk('input');
   input.type='radio';input.name='nmTryBackground';input.value=key;input.checked=key==='white';
   const dot=mk('i');dot.dataset.background=key;dot.setAttribute('aria-hidden','true');
   input.onchange=()=>{if(state&&!state.busy&&input.checked){state.background=key;resetResult()}};
   group.append(input,dot,mk('span',null,labelsText.scenes[i]));radios.append(group);
  });
  scene.append(radios);
  const garmentBox=mk('section','nmFitGarments');
  const primary=mk('div','nmFitSlot'),companion=mk('div','nmFitSlot');
  const rail=mk('div','nmFitRail');rail.id='nmFitChoices';rail.hidden=true;
  const railTitle=mk('p','nmFitRailTitle'), cards=mk('div','nmFitCards');
  rail.append(railTitle,cards);garmentBox.append(primary,companion,rail);
  const pickerText=locale()==='pt'?
   {label:'Peças da prova',edit:'Trocar cor',swap:'Trocar peça',remove:'Remover',addTop:'Escolher uma camisa',addBottom:'Escolher uma calça',close:'Fechar seleção',missing:'Escolha pelas fotos',color:{OFF:'Off-white'}}:
   {label:'Prendas de la prueba',edit:'Cambiar color',swap:'Cambiar prenda',remove:'Quitar',addTop:'Elegir una camisa',addBottom:'Elegir un pantalón',close:'Cerrar selección',missing:'Elegí por foto',color:{OFF:'Crudo',AzulClaro:'Azul claro'}};
  garmentBox.setAttribute('aria-label',pickerText.label);
  let options=[], active='', opener=null;
  const isBottom=c.productId.includes('calca');
  const opposite=isBottom?'top':'bottom';
  const label=(value)=>{
   const product=window.NM_DRAFT?.find(x=>x.id===value.productId);
   const name=labelsText.names[value.productId]??product?.name??'';
   const color=pickerText.color[value.color]??labelsText.colors[value.color]??value.color;
   return {name,color,photo:product?.colors.find(v=>v.name===value.color)?.photos?.front};
  };
  const preview=(value)=>{
   const info=label(value);const frame=mk('span','nmFitImage');
   if(info.photo){const img=mk('img');img.alt='';img.src=info.photo;img.decoding='sync';frame.append(img);}
   return frame;
  };
  const makeSlot=(host,value,mode,title)=>{
   const action=button('nmFitSlotAction','',()=>toggle(mode));
   action.dataset.mode=mode; action.setAttribute('aria-controls',rail.id);action.setAttribute('aria-expanded',String(active===mode));
   action.disabled=state.busy||!options.some(v=>mode==='primary'?v.productId===c.productId&&v.colors.length>1:v.slot===opposite);
   const stack=mk('span','nmFitSlotText');
   if(value){
    const data=label(value), edit=mode==='primary'?pickerText.edit:pickerText.swap;
    action.append(preview(value));stack.append(mk('strong',null,data.name),mk('span',null,data.color));
    action.append(stack,mk('span','nmFitEdit',edit));
    action.setAttribute('aria-label',edit+' · '+data.name+' · '+data.color);
   }else{
    const plus=mk('span','nmFitAdd','＋');plus.setAttribute('aria-hidden','true');
    action.append(plus,stack);stack.append(mk('strong',null,title),mk('span',null,pickerText.missing));
   }
   host.replaceChildren(action);
   if(mode==='extra'&&value){
    const remove=button('nmFitRemove',pickerText.remove,()=>change(null,'extra'));
    remove.disabled=state.busy;host.append(remove);
   }
  };
  const refreshSlots=()=>{
   makeSlot(primary,state.c,'primary');
   makeSlot(companion,state.extra,'extra',isBottom?pickerText.addTop:pickerText.addBottom);
  };
  function toggle(mode,focus=true){
   if(state.busy)return;
   active=active===mode?'':mode;rail.hidden=!active;
   refreshSlots();
   opener=garmentBox.querySelector('[data-mode="'+mode+'"]');
   cards.replaceChildren();
   if(!active){if(focus)opener?.focus();return;}
   railTitle.textContent=active==='primary'?pickerText.edit:(isBottom?pickerText.addTop:pickerText.addBottom);
   const groups=options.filter(v=>active==='primary'?v.productId===c.productId:v.slot===opposite);
   for(const item of groups)for(const color of item.colors){
    const value={productId:item.productId,color},data=label(value);
    if(!data.photo)continue;
    value.label=data.name+' · '+data.color;
    const mode=active,selected=mode==='primary'?state.c:state.extra;
    const card=button('nmFitCard','',()=>change(value,mode));
    card.dataset.variant=value.productId+'|'+color;
    card.setAttribute('aria-pressed', String(selected?.productId===value.productId&&selected?.color===color));
    card.append(preview(value),mk('strong',null,data.name),mk('span','nmFitColor',data.color));cards.append(card);
   }
   if(focus)(cards.querySelector('[aria-pressed="true"]')??cards.firstElementChild)?.focus({preventScroll:true});
  }
  function change(value,mode){
   if(!state||state.busy)return;
   if(mode==='primary'&&value)state.c={...state.c,color:value.color};
   if(mode==='extra')state.extra=value;
   active='';rail.hidden=true;cards.replaceChildren();refreshSlots();
   desc.textContent=state.extra?labelsText.whole:w.pick;resetResult();
   garmentBox.querySelector('[data-mode="'+mode+'"]')?.focus({preventScroll:true});
  }
  rail.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();e.stopPropagation();toggle(active)}});
  const sceneFold=mk('details','nmFitBackdrop'), sceneTitle=mk('summary');
  const updateScene=()=>sceneTitle.textContent=labelsText.scene+' · '+labelsText.scenes[['white','warm','original'].indexOf(state.background)];
  scene.addEventListener('change',updateScene);updateScene();sceneFold.append(sceneTitle,scene);
  design.append(garmentBox,sceneFold);
  const choices=mk('div','nmTryChoices');
  const field=mode=>{const i=mk('input');i.type='file';i.accept='image/*';i.hidden=true;i.setAttribute('aria-describedby','nmTryPhotoHint');if(mode==='camera')i.setAttribute('capture','user');i.onchange=()=>{const f=i.files?.[0];i.value='';if(f)read(f)};return i};
  input=field('gallery');camera=field('camera');
  choices.append(button('nmTryTool',w.camera,()=>camera.click()),button('nmTryTool',w.gallery,()=>input.click()));
  status=mk('p','nmTryStatus');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const stage=mk('div','nmTryStage');stage.hidden=true;pic=mk('img','nmTryPic');stage.append(pic);
  tog=mk('div','nmTryToggle');tog.hidden=true;
  const original=button('',w.original,()=>show(false)), result=button('',w.result,()=>show(true));tog.append(original,result);
  const check=mk('p','nmTryConsentNotice',w.check);check.id='nmTrySendNotice';
  const correction=mk('label','nmTryFix',w.detail);fixes=mk('select');['first','texture','detail','shape','color','hem'].forEach((key,i)=>{const o=mk('option',null,w.options[i]);o.value=key;fixes.append(o)});correction.append(fixes);correction.hidden=true;
  submit=button('nmTryRun',w.send,generate);submit.setAttribute('aria-describedby',check.id);submit.disabled=true;
  progress=mk('div','nmTryProgress');progress.hidden=true;
  const skeleton=mk('div','nmTryMeter');skeleton.setAttribute('aria-hidden','true');
  badge=mk('strong','nmTryPhase');badge.setAttribute('aria-live','polite');caption=mk('span','nmTryWait');
  const more=button('nmTryContinue',w.more,()=>{const source=pic, file=state?.file;globalThis.NMTryHistory?.fly(source,file);dialog.close()});
  progress.append(badge,skeleton,caption,more);
  const note=mk('p','nmTryNote',w.note);
  const privacy=mk('details','nmTryPrivacy'),summary=mk('summary',null,labelsText.policy),contact=mk('a',null,labelsText.contact);
  contact.href='/politicas.html#privacidad';privacy.append(summary,mk('p',null,labelsText.privateCopy),contact);
  wrap.append(design,desc,choices,input,camera,stage,tog,privacy,correction,check,submit,progress,status,note,mk('p','nmTryNote',w.reference));
  region.append(head,wrap);dialog.append(region);dialog.showModal();
  render=(showResult=false)=>{if(!state)return;stage.hidden=!state.url;tog.hidden=!state.result;correction.hidden=!state.count;scene.disabled=state.busy;garmentBox.querySelectorAll('button').forEach(b=>b.toggleAttribute('inert',state.busy));choices.querySelectorAll('button').forEach(b=>b.disabled=state.busy||!state.ready);fixes.disabled=state.busy;result.textContent=state.extra?labelsText.lookResult:w.result;original.setAttribute('aria-pressed',String(!showResult));result.setAttribute('aria-pressed',String(showResult));if(state.url){pic.src=showResult&&state.result?state.result:state.url;pic.alt=showResult?result.textContent:w.original}submit.textContent=state.count?w.retry:w.send;sync()};
  function resetResult(){
   if(state.result)URL.revokeObjectURL(state.result);state.result=null;state.count=0;fixes.value='first';
   status.textContent=state.ready?'':w.notReady;render();
  }
  state.ready=false;refreshSlots();choices.querySelectorAll('button').forEach(b=>b.disabled=true);const selected=state;
  fetch('/api/try-on',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(x=>{if(state!==selected)return;state.ready=x?.configured===true;
   if(!state.ready)status.textContent=w.notReady;
   options=Array.isArray(x?.looks)?x.looks.filter(i=>i&&Array.isArray(i.colors)):[];
   refreshSlots();render()}).catch(()=>{if(state===selected)status.textContent=w.notReady});
 }
 function show(done){render(done)}
 function sync(){if(!state)return;submit.disabled=!state.ready||!state.file||state.busy;}
 async function read(file){
  if(!state || state.busy)return;
  const token=++id;
  let b;
  try{
   if(file.size>18*1024*1024 || file.size<128 || !/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type))throw Error('invalid');
   b=await createImageBitmap(file);
   if(Math.min(b.width,b.height)<256 || b.width*b.height>48000000) throw Error('dimensions');
   const m=Math.min(1,1920/Math.max(b.width,b.height));
   const canvas=mk('canvas');canvas.width=Math.round(b.width*m);canvas.height=Math.round(b.height*m);
   const c=canvas.getContext('2d',{alpha:false});c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(b,0,0,canvas.width,canvas.height);
   let out=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9));
   if(out?.size>1700000)out=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.76));
   if(!out||out.size>1700000)throw Error('size');
   if(!state||token!==id)return;
   if(state.url)URL.revokeObjectURL(state.url);
   if(state.result)URL.revokeObjectURL(state.result);
   state.url=URL.createObjectURL(out);state.file=out;state.result=null;state.count=0;fixes.value='first';
   status.textContent=state.ready?'':words().notReady;render();
  }catch{if(state&&token===id)status.textContent=words().bad}
  finally{b?.close?.()}
 }
 const b64=file=>new Promise((ok,err)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=err;r.readAsDataURL(file)});
 function updateProgress(statusCode){
  if(!state)return;
  if(statusCode!=='queued'&&statusCode!=='running')return;
  progress.hidden=false;
  badge.textContent=statusCode==='queued'?words().queued:words().processing;
  caption.textContent=words().wait;
  progress.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 async function apply(job){
  const s=state;
  if(!s||job.id!==s.job)return;
  if(job.status==='queued'||job.status==='running'){updateProgress(job.status);return}
  if(job.status!=='ready'&&job.status!=='failed')return;
  const payload=job.status==='ready'?await globalThis.NMTryHistory.photo(job.id).catch(()=>null):null;
  if(state!==s)return;
  s.job=null;s.busy=false;s.count++;
  progress.hidden=true;
  if(payload instanceof Blob){
   if(s.result)URL.revokeObjectURL(s.result);
   s.result=URL.createObjectURL(payload);status.textContent='';render(true);
   void globalThis.NMTryHistory.seen(job.id).then(globalThis.NMTryHistory.refresh);
  }else{
   status.textContent=job.error==='photo_not_supported'?words().cannot:['guest_limit','daily_limit','pilot_limit'].includes(job.error)?config[locale()].quota:job.error==='storage'?words().local:words().error;
   render(Boolean(s.result));
  }
 }
 window.addEventListener('nmTryResult',e=>{
  const s=state;if(!s||s.job!==e.detail?.id||!dialog.open)return;
  e.preventDefault();
  void globalThis.NMTryHistory.list().then(jobs=>{const j=jobs.find(x=>x.id===e.detail.id);if(j)void apply(j)});
 });
 async function generate(){
  const s=state,w=words(),history=globalThis.NMTryHistory;if(!s||submit.disabled)return;
  if(!history){status.textContent=w.local;return}
  s.busy=true;status.textContent=w.preparing;render(false);
  const extra=s.extra, background=s.background, fix=s.count?fixes.value:'first';
  const primary=document.querySelector('h1')?.textContent?.trim()+' · '+s.c.color;
  const label=extra?(s.c.productId.includes('calca')?extra.label+' + '+primary:primary+' + '+extra.label):primary;
  const job={id:crypto.randomUUID(),label};
  s.job=job.id;
  try{
   const photo=await b64(s.file);
   if(state!==s)return;
   const meta=await history.add(job,{productId:s.c.productId,color:s.c.color,photo,consent:true,operation:job.id,fix,background,...(extra?{companion:{productId:extra.productId,color:extra.color}}:{})});
   if(state!==s||s.job!==job.id)return;
   if(!meta.ok){status.textContent=meta.error==='queue_full'?w.full:meta.error==='storage'?w.local:w.error;s.busy=false;s.job=null;render(Boolean(s.result));return}
   status.textContent='';
   const current=(await history.list()).find(x=>x.id===job.id);
   if(state===s&&current)await apply(current);
  }catch{if(state===s){status.textContent=w.error;s.busy=false;s.job=null;render(Boolean(s.result))}}
 }
})();
