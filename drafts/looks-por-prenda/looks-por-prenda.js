'use strict';
/* Draft component: load and mount deliberately. Does not replace the live orbit. */
(() => {
 const el=(tag,text,cls)=>{
  const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;
 };
 const pathOk=path=>typeof path==='string'&&/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif)$/i.test(path);
 const photo=(path,alt)=>{
  const i=el('img');i.src=path;i.alt=alt;i.decoding='async';i.loading='lazy';return i;
 };
 function mount(host,look){
  if(!host||!look||typeof look.title!=='string'||typeof look.editorialAlt!=='string'||!look.editorialAlt.trim()||!pathOk(look.editorialPhoto)
   ||!Array.isArray(look.pieces)||look.pieces.length<1||look.pieces.length>3)return false;
  const catalog=new Map((window.NM_DRAFT||[]).map(p=>[p.id,p]));
  const used=new Set(), rows=[];
  for(const piece of look.pieces){
   if(!piece?.id||used.has(piece.id))return false;
   const product=catalog.get(piece.id),color=product?.colors.find(c=>c.name===piece.color);
   const front=color?.photos?.cutout||color?.photos?.front;
   if(!pathOk(front))return false;
   used.add(piece.id);rows.push({piece,product,color,front});
  }
  const pt=(document.documentElement.lang||'').toLowerCase().startsWith('pt');
  const wrapper=el('section',null,'nmPieceLook'),visual=el('figure',null,'nmPieceLook__portrait');
  visual.append(photo(look.editorialPhoto,look.editorialAlt));
  const details=el('div',null,'nmPieceLook__details');
  details.append(el('h2',look.title));
  const rail=el('ul',null,'nmPieceLook__rail');rail.setAttribute('role','list');
  const status=el('p',null,'nmPieceLook__status');status.setAttribute('role','status');
  for(const {piece,product,color,front} of rows){
   const item=el('li',null,'nmPieceLook__piece');item.setAttribute('data-nm-piece-media','');
   const card=el('a',null,'nmPieceLook__photo');
   card.href='producto-'+product.id+'.html?'+new URLSearchParams({color:color.name});
   card.append(photo(front,product.name+' · '+color.name));
   const heading=el('h3',product.name),variant=el('p',color.name);
   const add=el('button',pt?'Escolher tamanho':'Elegir talle','buy');add.type='button';
   add.setAttribute('aria-haspopup','dialog');
   add.setAttribute('aria-label',add.textContent+': '+product.name+' · '+color.name);
   add.addEventListener('click',()=>{
    status.textContent='';
    if(!window.NM_LOOK_CART?.openPiece(piece,add))
     status.textContent=pt?'Não foi possível abrir esta peça.':'No se pudo abrir esta prenda.';
   });
   item.append(card,heading,variant,add);rail.append(item);
  }
  details.append(rail,status);wrapper.append(visual,details);host.replaceChildren(wrapper);
  return true;
 }
 window.NMLooksPorPrenda=Object.freeze({mount});
})();
