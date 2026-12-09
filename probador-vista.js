(() => {
 'use strict';
 const allowed=new Set(['nm-camisa-rustic','nm-camisa-swell','nm-calca-de-linho-com-elastano']);
 const current=()=>window.NM_PRODUCT_CONTEXT?.current?.();
 const base=document.querySelector('#productChoice .purchaseRow');
 if(!base||!allowed.has(current()?.productId))return;
 const es={name:'Probador virtual',preview:'Vista previa',close:'Cerrar',notice:'La prueba con tu foto todavía no está habilitada.',steps:['Elegí una foto tuya','Probá esta prenda o sumá una segunda','Elegí el fondo y encontrá el resultado en Mis pruebas'],col:{OFF:'Blanco roto',Preto:'Negro',Branco:'Blanco',Mascavo:'Marrón',Areia:'Arena'},pants:'Pantalón de lino con elastano'};
 const pt={name:'Provador virtual',preview:'Prévia',close:'Fechar',notice:'A prova com a sua foto ainda não está disponível.',steps:['Escolha uma foto sua','Prove esta peça ou adicione uma segunda','Escolha o fundo e veja o resultado em Minhas provas'],col:{},pants:'Calça de Linho com Elastano'};
 const lang=()=>document.documentElement.lang.toLowerCase().startsWith('pt')?pt:es;
 const elem=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node};
 const trigger=elem('button','nmPreviewEntry');trigger.type='button';trigger.dataset.nmLocale='';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','nmPublicTryPreview');
 const triggerText=elem('strong'),triggerTag=elem('span');
 const icon=elem('span','nmPreviewIcon','✦');icon.setAttribute('aria-hidden','true');
 trigger.append(icon,triggerText,triggerTag);base.after(trigger);
 const dialog=elem('dialog','nmPublicTry');dialog.id='nmPublicTryPreview';dialog.dataset.nmLocale='';dialog.setAttribute('aria-labelledby','nmPublicTryTitle');document.body.append(dialog);
 let opener;
 function paint(){
  const w=lang();triggerText.textContent=w.name;triggerTag.textContent=w.preview;
  if(!dialog.open)return;
  const c=current(),p=window.NM_DRAFT?.find(x=>x.id===c.productId),variant=p?.colors.find(x=>x.name===c.color);
  const header=elem('header','nmPublicTryHead'),labels=elem('div');
  const title=elem('h2','',''+w.name);title.id='nmPublicTryTitle';
  labels.append(elem('p','','NACHO MILANO / ATELIER'),title);
  const close=elem('button','nmPublicTryClose','×');close.type='button';close.setAttribute('aria-label',w.close);close.addEventListener('click',()=>dialog.close());header.append(labels,close);
  const body=elem('div','nmPublicTryBody'),fig=elem('figure','nmPublicTryFigure');
  const name=p?.id.includes('calca')?w.pants:p?.name;
  const label=[name,w.col[c.color]??c.color].filter(Boolean).join(' · ');
  if(variant?.photos?.front){const image=elem('img');image.alt=label;image.src=variant.photos.front;fig.append(image)}
  fig.append(elem('figcaption','',label));
  const text=elem('div','nmPublicTryCopy'), steps=elem('ol','nmPublicTrySteps');
  for(const step of w.steps)steps.append(elem('li','',step));
  text.append(elem('p','nmPublicTryStatus',w.preview),steps,elem('p','nmPublicTryNotice',w.notice));
  body.append(fig,text);dialog.replaceChildren(header,body);
 }
 trigger.addEventListener('click',()=>{opener=trigger;dialog.showModal();paint();dialog.querySelector('button').focus()});
 dialog.addEventListener('close',()=>{dialog.replaceChildren();opener?.focus()});
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});paint();
})();
