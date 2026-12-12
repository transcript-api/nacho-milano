'use strict';
(() => {
 const host=document.querySelector('#nmLookVideoPreview'),previous=document.querySelector('#runwayScene');
 if(!host||!previous||!window.NMLooksPorPrenda)return;
 // This branch only: these are existing showroom assets, never the photographer's new pictures.
 const looks=window.NM_BUILD.looks,keys=['swell','rustic','off'];
 const names=['Swell y lino','Rústic y lino','Swell blanco y lino negro'];
 const pt=['Swell e linho','Rústic e linho','Swell branca e linho preto'];
 const palette=looks.slice(0,3).map((look,i)=>({
  title:names[i],titlePt:pt[i],editorialPhoto:'assets/looks-orbita-hd/look-'+keys[i]+'-front.webp',
  editorialAlt:look.copy,pieces:look.items.map(({id,color})=>({id,color}))
 }));
 if(window.NMLooksPorPrenda.mount(host,palette)){host.hidden=false;previous.hidden=true}
})();
