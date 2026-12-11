#!/usr/bin/env node
// Local authoring tool only. Does not upload assets, touch Shopify or publish.
import {readFile, writeFile, stat, realpath, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve, sep, extname} from 'node:path';
import sharp from 'sharp';
import {createHash} from 'node:crypto';

const root=fileURLToPath(new URL('../',import.meta.url));
const assetRoot=await realpath(resolve(root,'assets'));
const modes=new Set(['--check','--write']);
const [mode='--check',file='catalogo-real.json',...rest]=process.argv.slice(2);
if(!modes.has(mode)||rest.length)throw Error('Uso: node scripts/preparar-catalogo.mjs [--check|--write] [catalogo.json]');
const source=resolve(root,file), canonical=resolve(root,'catalogo-real.json');
const products=JSON.parse(await readFile(source,'utf8'));
if(!Array.isArray(products)||!products.length)throw Error('El catálogo debe tener productos.');
const requireText=(s,label,max=4500)=>{
 if(typeof s!=='string'||!s.trim()||s!==s.trim()||s.length>max||/[\u0000-\u001f]/u.test(s))throw Error(label+' inválido.');
};
const seen=new Set(), fresh=[];
const formats=new Set(['.jpg','.jpeg','.png','.webp','.avif']);
async function asset(name, label){
 if(typeof name!=='string'||!/^assets\/(?:[\w-]+\/)*[\w.-]+$/u.test(name)||!formats.has(extname(name).toLowerCase()))
  throw Error(label+': usá una ruta de imagen local dentro de assets/.');
 const path=await realpath(resolve(root,name)).catch(()=>{throw Error(label+': no encontré '+name);});
 const info=await stat(path);
 if(!path.startsWith(assetRoot+sep)||!info.isFile()||info.size>10*1024*1024)throw Error(label+': archivo fuera de assets o mayor a 10 MiB.');
 return path;
}
for(const p of products){
 if(!p||typeof p.id!=='string'||!/^nm-[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(p.id)||p.id.length>90||seen.has(p.id))
  throw Error('ID inválido o repetido: '+p?.id);
 seen.add(p.id);
 requireText(p.name,p.id+' nombre',150);requireText(p.category,p.id+' categoría',80);
 requireText(p.description,p.id+' descripción');
 if(!['es-UY','pt-BR'].includes(p.descriptionLanguage)||p.draft!==true||!Array.isArray(p.colors)||!p.colors.length)
  throw Error(p.id+': falta idioma, draft: true o colores.');
 const filename=resolve(root,'producto-'+p.id+'.html');
 const present=await stat(filename).then(s=>s.isFile()).catch(e=>{if(e.code==='ENOENT')return false;throw e;});
 if(!present)fresh.push({p,filename});
 const colors=new Set();
 for(const c of p.colors){
  const label=p.id+' / '+c?.name;
  requireText(c?.name,label+' nombre',100);
  const key=c.name.normalize('NFKC').toLocaleLowerCase('es-UY');
  if(colors.has(key))throw Error(label+': color repetido.');
  colors.add(key);
  if(!Array.isArray(c.sizes)||new Set(c.sizes).size!==c.sizes.length||(!present&&!c.sizes.length))
   throw Error(label+': indicá talles o medidas verificadas para la prenda nueva.');
  for(const size of c.sizes)requireText(size,label+' talle',40);
  if(!c.photos?.front)throw Error(label+': falta la foto frontal.');
  const front=await asset(c.photos.front,label);
  for(const kind of ['back','profile','texture','ambient'])if(c.photos[kind])await asset(c.photos[kind],label+' / '+kind);
  // The garment in transit must actually have both visible and transparent pixels.
  {
   const cut=c.photos.cutout?await asset(c.photos.cutout,label+' / recorte'):front;
   const im=sharp(cut,{limitInputPixels:24000000});
   const meta=await im.metadata();
   if(!meta.hasAlpha)throw Error(label+': agregá photos.cutout con fondo transparente.');
   const {data}=await im.resize(90,90,{fit:'inside'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   let clear=0,opaque=0;
   for(let i=3;i<data.length;i+=4){if(data[i]<16)clear++;if(data[i]>240)opaque++;}
   if(clear<data.length*.0125||opaque<data.length*.00625)
    throw Error(label+': el recorte necesita una prenda visible y fondo realmente transparente.');
  }
 }
}
const htmlEsc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const template=await readFile(new URL('../producto-nm-bermuda-champy.html',import.meta.url),'utf8');
const stamp=(s,regex,replacement)=>{
 if(!regex.test(s))throw Error('Cambió la ficha base; revisá '+String(regex));
 return s.replace(regex,()=>replacement);
};
const pagedata=fresh.map(({p,filename})=>{
 const n=htmlEsc(p.name),d=htmlEsc(p.description),l=p.descriptionLanguage;
 let h=stamp(template,/<title>[^<]*<\/title>/,`<title>${n} | Nacho Milano</title>`);
 h=stamp(h,/<meta name="description" content="[^"]*"\s*\/?\s*>/,`<meta name="description" content="${d}">`);
 h=stamp(h,/data-product="nm-[^"]+"/,`data-product="${p.id}"`);
 h=stamp(h,/<h1 class="pageTitle" lang="[^"]+">[^<]*<\/h1>/,`<h1 class="pageTitle">${n}</h1>`);
 h=stamp(h,/<p class="productDesc" lang="[^"]+">[^<]*<\/p>/,`<p class="productDesc" lang="${l}">${d}</p>`);
 h=stamp(h,/aria-label="Guardar [^"]*"/,`aria-label="Guardar ${n}"`);
 return {filename,h};
});
if(mode==='--write'){
 const generated='window.NM_DRAFT='+JSON.stringify(products).replaceAll('<','\\u003c')+';\n';
 for(const {filename,h} of pagedata)await writeFile(filename,h,{flag:'wx'});
 if(source!==canonical)await writeFile(canonical,JSON.stringify(products,null,2)+'\n');
 await writeFile(resolve(root,'catalogo-real.js'),generated);
 const version=createHash('sha256').update(generated).digest('hex').slice(0,12);
 for(const entry of await readdir(root,{withFileTypes:true})){
  if(!entry.isFile()||!entry.name.endsWith('.html'))continue;
  const path=resolve(root,entry.name),before=await readFile(path,'utf8');
  const after=before.replace(/src="catalogo-real\.js(?:\?[^"]*)?"/g,'src="catalogo-real.js?v='+version+'"');
  if(after!==before)await writeFile(path,after);
 }
}
console.log(`${products.length} fichas válidas, ${fresh.length} ${mode==='--write'?'creadas':'por crear'}. No se publicó nada.`);
