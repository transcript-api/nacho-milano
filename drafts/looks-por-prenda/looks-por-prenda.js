'use strict';
/* Preview of the outfit rail. Uses the same catalog and cart as the normal product detail. */
(() => {
 const make=(tag,cls,text)=>{
  const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;
 };
 const usable=path=>typeof path==='string'&&/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif)$/i.test(path);
 const img=(src,alt)=>{
  const el=make('img');el.src=src;el.alt=alt;el.decoding='async';el.draggable=false;return el;
 };
 const action=(label,css,fn)=>{
  const el=make('button',css,label);el.type='button';el.addEventListener('click',fn);return el;
 };
 const local=()=>document.documentElement.lang.toLowerCase().startsWith('pt');
 const t=(es,pt)=>local()?pt:es;
 let sizeGroupSequence=0;
 const localText=(es,pt)=>pt&&local()?pt:es;
 function validate(look,catalog){
  if(!look?.title||!look.editorialAlt||!usable(look.editorialPhoto)||!Array.isArray(look.pieces)||!look.pieces.length||look.pieces.length>3)return null;
  const used=new Set(),rows=[];
  for(const piece of look.pieces){
   if(!piece?.id||used.has(piece.id))return null;
   const product=catalog.get(piece.id),color=product?.colors.find(c=>c.name===piece.color);
   const front=color?.photos?.cutout||color?.photos?.front;
   if(!usable(front)||!Array.isArray(color.sizes)||!color.sizes.length)return null;
   used.add(piece.id);rows.push({piece,product,color,front});
  }
  return {...look,rows};
 }
 function mount(host,deck){
  if(!host)return false;
  const catalog=new Map((window.NM_DRAFT||[]).map(p=>[p.id,p])),raw=Array.isArray(deck)?deck:[deck];
  const scenes=raw.map(look=>validate(look,catalog));
  if(!scenes.length||scenes.some(x=>!x))return false;
  const wrapper=make('section','nmLookEdit'),left=make('div','nmLookEdit__editorial'),scene=make('div','nmLookEdit__scene'),
   controls=make('div','nmLookEdit__controls'),details=make('div','nmLookEdit__details'),heading=make('h2','nmLookEdit__title'),
   plate=make('div','nmLookEdit__rail'),counter=make('span','nmLookEdit__count'),side=[];
  let index=0, touchStart=null;
  wrapper.setAttribute('aria-label',t('Looks de la colección','Looks da coleção'));
  const older=action('←','nmLookEdit__nav',()=>choose(index-1));
  const newer=action('→','nmLookEdit__nav',()=>choose(index+1));
  older.setAttribute('aria-label',t('Look anterior','Look anterior'));newer.setAttribute('aria-label',t('Look siguiente','Próximo look'));
  const picker=make('div','nmLookEdit__picker');
  scenes.forEach((s,i)=>{
   const a=action(String(i+1).padStart(2,'0'),'nmLookEdit__jump',()=>choose(i));
   a.setAttribute('aria-label',s.title);picker.append(a);side.push(a);
  });
  controls.append(older,counter,newer,picker);
  left.append(scene,controls);details.append(heading,plate);wrapper.append(left,details);
  wrapper.tabIndex=0;
  wrapper.addEventListener('keydown',e=>{
   if(e.target!==wrapper||!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();choose(index+(e.key==='ArrowRight'?1:-1));
  });
  scene.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchStart=[e.clientX,e.clientY]},{passive:true});
  scene.addEventListener('pointercancel',()=>{touchStart=null});
  scene.addEventListener('pointerup',e=>{
   if(!touchStart)return;
   const [x,y]=touchStart;touchStart=null;
   if(Math.abs(e.clientX-x)>42&&Math.abs(e.clientX-x)>Math.abs(e.clientY-y)*1.3)choose(index+(e.clientX<x?1:-1));
  });
  function tile(s){
   const preview=make('figure','nmLookEdit__figure');
   preview.append(img(s.editorialPhoto,s.editorialAlt));
   return preview;
  }
  function choose(i,first=false){
   i=(i+scenes.length)%scenes.length;
   if(!first&&i===index)return;
   const direction=i===((index+1)%scenes.length)?1:-1;index=i;
   const s=scenes[index],before=scenes[(index+scenes.length-1)%scenes.length],after=scenes[(index+1)%scenes.length];
   const portrait=tile(s),prev=action(null,'nmLookEdit__neighbor nmLookEdit__neighbor--prev',()=>choose(index-1)),
    next=action(null,'nmLookEdit__neighbor nmLookEdit__neighbor--next',()=>choose(index+1));
   prev.setAttribute('aria-label',before.title);next.setAttribute('aria-label',after.title);
   prev.append(img(before.editorialPhoto,''));next.append(img(after.editorialPhoto,''));
   scene.replaceChildren(prev,portrait,next);
   heading.textContent=localText(s.title,s.titlePt);
   counter.textContent=`${String(index+1).padStart(2,'0')} / ${String(scenes.length).padStart(2,'0')}`;
   side.forEach((button,n)=>button.setAttribute('aria-current',n===index?'true':'false'));
   const list=make('ul','nmLookEdit__pieces');list.setAttribute('role','list');
   for(const {piece,product,color,front} of s.rows){
    const item=make('li','nmLookEdit__item');item.setAttribute('data-nm-piece-media','');
    const visual=make('a','nmLookEdit__piecePhoto');
    visual.href='producto-'+product.id+'.html?'+new URLSearchParams({color:color.name});
    const garment=img(front,product.name+' · '+color.name);
    const wire=document.createElementNS('http://www.w3.org/2000/svg','svg');
    wire.setAttribute('viewBox','0 0 48 25');wire.setAttribute('aria-hidden','true');wire.classList.add('nmLookEdit__hanger');
    const line=document.createElementNS(wire.namespaceURI,'path');
    const isBottom=['Pantalones','Shorts'].includes(product.category);
    line.setAttribute('d',isBottom?
     'M21 4a3 3 0 1 1 6 0c0 2.2-3 2.5-3 6v4M6 14h36M11 14v7h4v-7m18 0v7h4v-7':
     'M21 4a3 3 0 1 1 6 0c0 2.2-3.3 2.1-3.3 6L3 20h42L26 10');
    line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-linejoin','round');wire.append(line);
    visual.append(wire,garment);
    const title=make('h3','nmLookEdit__pieceTitle',product.name),variant=make('p','nmLookEdit__color',color.name);
    const sizes=make('fieldset','nmLookEdit__sizes');
    const legend=make('legend','nmLookEdit__sizeLegend',t('Talle','Tamanho'));
    const choices=make('div','nmLookEdit__sizeChoices');
    const group='nm-look-size-'+(++sizeGroupSequence);
    sizes.append(legend,choices);
    sizes.setAttribute('aria-label',t('Talle de ','Tamanho de ')+product.name+' · '+color.name);
    const status=make('p','nmLookEdit__feedback');
    status.id=group+'-feedback';
    status.setAttribute('role','status');
    for(const value of color.sizes){
     const label=make('label','nmLookEdit__sizeOption'),input=make('input');
     input.type='radio';input.name=group;input.value=value;
     input.setAttribute('aria-describedby',status.id);
     input.addEventListener('change',()=>{status.textContent='';sizes.removeAttribute('data-size-required')});
     label.append(input,make('span',null,value));choices.append(label);
    }
    const add=action(t('Agregar','Adicionar'),'buy nmLookEdit__add',()=>{
     status.textContent='';
     const choice=choices.querySelector('input:checked');
     const result=window.NM_LOOK_CART?.addPiece({...piece,size:choice?.value||null},{trigger:add,gallery:portrait,source:garment});
     if(result==='ok'){status.textContent=t('En tu carrito','No carrinho');return}
     if(result==='size'){sizes.setAttribute('data-size-required','');status.textContent=t('Elegí un talle.','Escolha um tamanho.');choices.querySelector('input')?.focus();return}
     status.textContent=result==='limit'?t('Máximo por talle.','Limite por tamanho.'):t('No se pudo agregar.','Não foi possível adicionar.');
    });
    add.setAttribute('aria-label',t('Agregar ','Adicionar ')+product.name+' · '+color.name);
    item.append(visual,title,variant,sizes,add,status);list.append(item);
   }
   plate.replaceChildren(list);
   if(!first&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Element.prototype.animate){
    portrait.animate([{transform:`translate3d(${direction*21}px,0,0) scale(.985)`,opacity:.15},{transform:'none',opacity:1}],{duration:335,easing:'cubic-bezier(.2,.6,.25,1)'});
    list.animate([{transform:'translateY(9px)',opacity:.25},{transform:'none',opacity:1}],{duration:295,easing:'cubic-bezier(.2,.65,.25,1)'});
   }
  }
  host.replaceChildren(wrapper);choose(0,true);return true;
 }
 window.NMLooksPorPrenda=Object.freeze({mount});
})();
