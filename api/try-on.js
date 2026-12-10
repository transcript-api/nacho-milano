'use strict';
const crypto = require('node:crypto');
const {isIP}=require('node:net');
const sharp=require('sharp');
const quota=require('../lib/probador-quota.cjs');
const catalog = require('../catalogo-real.json');
const pilot = new Set(['nm-camisa-rustic','nm-camisa-swell','nm-calca-de-linho-com-elastano']);
const backgrounds={
 original:'Preserve the original scene and its lighting.',
 white:'Replace only the background with a seamless clean white studio backdrop. Keep the original lighting on the person; use a subtle, plausible contact shadow only where feet meet a visible floor. No objects from the original background, halo, outline or clipped hair.',
 warm:'Replace only the background with a seamless warm off-white studio backdrop (#F2EDE4). Keep the original light on the person and only a subtle contact shadow where physically visible. No props, halo, outline or clipped hair.'
};
const assetRoot = 'https://nacho-milano.vercel.app/';
const fixes = {
  first: 'First preview.',
  texture: 'Prioritize the macro swatch: preserve weave scale, finish and material; no synthetic sheen.',
  detail: 'Prioritize construction visible in the exact front image: closure, collar, seams, buttons, waist and ties.',
  shape: 'Keep the person’s body landmarks and original silhouette. Adapt fabric drape, not body shape.',
  color: 'Match exact product reference color under the light of the original scene. Do not recolor the subject, skin or garments that are not being edited.',
  hem: 'Correct garment length first. Use waist and hip landmarks, shoulder-to-hem proportion and the reference garment silhouette. For a shirt do not let the hem reach down over the thighs. Do not shorten the torso, change body volume, tuck in a reference untucked shirt or alter the lower garment.'
};
const LIMIT=1700000;
function variant(productId,color) {
  if (!pilot.has(productId)) return;
  const p=catalog.find(x=>x.id===productId), c=p?.colors.find(x=>x.name===color);
  if (!c?.photos?.front || !c?.photos?.texture) return;
  return {productId, name:p.name, color:c.name, slot:productId.includes('calca')?'bottom':'top', area:productId.includes('calca')?'existing trousers only':'existing top only',front:c.photos.front,texture:c.photos.texture,illustrated:c.illustration===true};
}
function selectLook(productId,color,companion){
 const v=variant(productId,color);
 if(!v)return;
 if(companion===undefined)return [v];
 if(!companion||typeof companion!=='object'||Array.isArray(companion)||!Object.hasOwn(companion,'productId')||!Object.hasOwn(companion,'color')||Object.keys(companion).length!==2)return;
 const extra=variant(companion.productId,companion.color);
 if(!extra||extra.slot===v.slot)return;
 return v.slot==='top'?[v,extra]:[extra,v];
}
function options(){
 return catalog.filter(p=>pilot.has(p.id)).map(p=>({
  productId:p.id, name:p.name, slot:p.id.includes('calca')?'bottom':'top',
  colors:p.colors.filter(c=>variant(p.id,c.name)).map(c=>c.name)
 })).filter(p=>p.colors.length);
}
function decode(b64){
  if(typeof b64!=='string'||b64.length>2300000||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b64)) return;
  const b=Buffer.from(b64,'base64');if(b.length<128 || b.length>LIMIT || b[0]!==255||b[1]!==216||b[2]!==255||b.at(-2)!==255||b.at(-1)!==217)return;
  return b;
}
function prompt(v, fix, background='original'){
 return [
  'Photographic virtual try-on, not a fashion portrait. Inputs in order: original user photo, exact catalog front reference, fabric close-up for that color.',
  'Edit '+v.area+' in input 1. Dress the clothed adult in '+v.name+' / '+v.color+'.',
  'Preserve the individual, facial features, expression, hair, skin, posture, proportions and all body volumes. No slimming, fitness enhancement, beauty retouching, enlargement or changed pose.',
  backgrounds[background]+' Preserve original crop, accessories and every other garment. Keep foreground hands and hair in front of fabric when physically appropriate.',
  'Match visible garment color, cut, weave, collar, hem, length, seams, fasteners and any verified detailing. Do not invent labels, stitching, pockets, patterns or alternate colors. Adapt drape to the existing body; never alter the body to fit the clothing.',
  v.area==='existing top only' ? 'Use visible shoulders, waist and hip to transfer the shirt proportions. Follow the reference hem and sleeve length, not the hem of a robe or an oversized top. Both Rústic and Swell fall near the hip, not mid-thigh, unless the exact reference visibly differs.' : 'Transfer the waist, rise, leg opening and hem from the trousers reference, using the original ankle and hip positions. Do not lengthen the legs or change footwear.',
  'If the source obscures the non-target garment, do not invent its style, visible seams or color, and do not redraw its silhouette.',
  v.name==='Camisa Rústic' ? 'The Rústic has an open top button and no visible chest pocket. Preserve the non-uniform matte weave. Safari has dark buttons; Azul Claro has light buttons. Keep the visible count and spacing of the front reference where they are unobstructed.' : '',

  'Do not infer size or claim measurement accuracy. Keep the result a fully clothed, natural preview.',
  fixes[fix]
 ].filter(Boolean).join(' ');
}
function lookPrompt(look,fix,background){
 if(look.length===1)return prompt(look[0],fix,background);
 const [shirt,pants]=look;
 return [
  'Photographic virtual try-on of two exact catalog garments in one edit, not a fashion portrait.',
  'Image 1 is the original visitor photo and is the only identity and pose source. Image 2 is the shirt front, image 3 its fabric close-up. Image 4 is the trousers front, image 5 its fabric close-up. Never swap or mix reference colors, constructions or fabrics.',
  'Replace the existing top with '+shirt.name+' / '+shirt.color+' and the existing trousers with '+pants.name+' / '+pants.color+'. Leave footwear, jewelry, all visible skin outside the changed garments, face, hair, fingers and accessories intact.',
  'Preserve the individual, expression, camera perspective, body volumes and original crop. No slimming, enlarging, beauty retouching, pose change or outpainting. If part of the legs is cropped or covered, do not invent it.',
  'Keep both garments distinct: independent colors, weave, finish, openings, seams, fasteners and hems. Respect the original hip and ankle positions, reference rise, leg width and shirt length. Keep reference shirt untucked unless the reference clearly shows otherwise; overlap must look natural. Do not force the waist to show through the shirt or extend the hem over the thighs.',
  shirt.productId==='nm-camisa-rustic'?'The Rústic has an open top button and no visible chest pocket. Safari has dark buttons; Azul Claro has light buttons. Keep the matte fabric and visible button spacing.':'',
  backgrounds[background],
  'Keep the look fully clothed. Do not infer size or claim measurement accuracy.',
  fixes[fix]
 ].filter(Boolean).join(' ');
}
const HOSTS=new Set(['nacho-milano.vercel.app','nacho-milano-santimkt777-3804.vercel.app']);
const PID='prj_vayN0AxCFVym1sb5ZDQZkSLzPerQ';
const cookieName='__Secure-nm-try';
const hex=(buf)=>buf.toString('hex');
function clientHost(req){return String(req.headers.host??'').toLowerCase()}
function publicState(req){
 return HOSTS.has(clientHost(req))&&process.env.NM_TRY_ON_PUBLIC===PID&&
 (!process.env.VERCEL_PROJECT_ID||process.env.VERCEL_PROJECT_ID===PID)&&
 (!process.env.VERCEL_ENV||process.env.VERCEL_ENV==='production')&&
 Boolean(process.env.OPENAI_API_KEY?.trim()&&process.env.BLOB_READ_WRITE_TOKEN?.trim());
}
function hash(type,s){
 return crypto.createHmac('sha256',process.env.OPENAI_API_KEY).update('nacho-tryon:'+type+':'+s).digest('hex');
}
function visitor(req){
 const row=String(req.headers.cookie??'').split(';').find(x=>x.trim().startsWith(cookieName+'='));
 const m=(row?.split('=')[1]??'').match(/^([a-f0-9]{32})\.([a-f0-9]{64})$/);
 if(!m||!crypto.timingSafeEqual(Buffer.from(m[2],'hex'),Buffer.from(hash('cookie',m[1]),'hex')))return;
 return m[1];
}
function issueCookie(res){
 const id=hex(crypto.randomBytes(16));
 res.setHeader('Set-Cookie',cookieName+'='+id+'.'+hash('cookie',id)+'; Max-Age=86400; Path=/api/try-on; Secure; HttpOnly; SameSite=Strict');
}
async function normalize(bytes){
 const img=sharp(bytes,{limitInputPixels:4300000,failOn:'error'});
 const d=await img.metadata();
 if(d.format!=='jpeg'||!d.width||!d.height||Math.min(d.width,d.height)<256||Math.max(d.width,d.height)>2048)throw Error('invalid_photo');
 return img.rotate().resize({width:1920,height:1920,fit:'inside',withoutEnlargement:true}).jpeg({quality:90}).toBuffer();
}
async function ref(src){
 if (!/^assets\/coleccion-detalles\/[a-z0-9-]+\.webp$/.test(src)) throw Error('catalog_ref');
 const response=await fetch(new URL(src,assetRoot),{redirect:'error',signal:AbortSignal.timeout(8000)});
 const len=Number(response.headers.get('content-length'));
 if(!response.ok || !response.headers.get('content-type')?.startsWith('image/webp') || len>3000000)throw Error('catalog_ref');
 const buf=await response.arrayBuffer();if(buf.byteLength>3000000)throw Error('catalog_ref');
 return new Blob([buf],{type:'image/webp'});
}
async function handler(req,res){
 const started=Date.now();
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('Vercel-CDN-Cache-Control','no-store');
 const reply=(status,error)=>res.status(status).json({error});
 if(req.method==='GET'){
  const configured=publicState(req);
  if(configured&&!visitor(req))issueCookie(res);
  return res.status(200).json({configured,...(configured?{looks:options()}: {})});
 }
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return reply(405,'method');}
 if(!publicState(req))return reply(503,'not_configured');
 if(req.headers.origin!=='https://'+clientHost(req)||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return reply(403,'origin');
 const id=visitor(req);
 const ip=String(req.headers['x-vercel-forwarded-for']??'').trim();
 if(!id||!isIP(ip))return reply(403,'session');
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return reply(415,'body');
 if(Number(req.headers['content-length'])>2400000)return reply(413,'photo_size');
 const {productId,color,photo,consent,fix,background='original',companion,operation}=req.body??{};
 const look=selectLook(productId,color,companion);
 if(!look||!Object.hasOwn(fixes,fix)||!Object.hasOwn(backgrounds,background)||typeof background!=='string'||consent!==true||typeof operation!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(operation))return reply(400,'request');
 const bytes=decode(photo);
 if(!bytes)return reply(400,'photo_format');
 let plain;
 try{plain=await normalize(bytes)}catch{return reply(400,'photo_format')}
 try{
  const reserved=await quota.reserve({guest:hash('guest',id),network:hash('network',ip),request:hash('request',id+':'+operation)},undefined,'unlimited');
  if(reserved!=='ok')return reply(reserved==='duplicate'?409:reserved==='quota_busy'?503:429,reserved);
  const refs=await Promise.all(look.map(v=>Promise.all([ref(v.front),ref(v.texture)])));
  const form=new FormData();
  form.set('model','gpt-image-2');
  form.set('prompt',lookPrompt(look,fix,background));
  form.set('safety_identifier',hash('provider',id));
  form.set('quality','high');form.set('size','auto');form.set('output_format','jpeg');form.set('output_compression','85');
  form.append('image[]',new Blob([plain],{type:'image/jpeg'}),'visitor.jpg');
  for(const [i,[front,texture]] of refs.entries()) {
   const label=look.length===1?'variant':look[i].slot;
   form.append('image[]',front,label+'-front.webp');form.append('image[]',texture,label+'-detail.webp');
  }
  const remaining=108000-(Date.now()-started);
  if(remaining<65000)return reply(503,'busy');
  const provider=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:form,signal:AbortSignal.timeout(remaining)});
  if(!provider.ok){
    const issue=await provider.json().catch(()=>({}));
    const code=issue.error?.code;
    // Never log an upstream error message, request body, or image.
    if(provider.status===401 || provider.status===403)return reply(503,'provider_config');
    if(provider.status===429)return reply(429,'provider_limit');
    if(code==='content_policy_violation'||code==='moderation_blocked')return reply(422,'photo_not_supported');
    return reply(502,'provider');
  }
  const result=await provider.json(),item=result.data?.[0];
  // Count only units, never the request or image content.
  if(result.usage)console.info('NM_TRY_TOKENS',Number(result.usage.input_tokens)||0,Number(result.usage.output_tokens)||0);
  if(typeof item?.b64_json!=='string'||!item.b64_json||item.b64_json.length>4000000)return reply(502,'result_size');
  const requestId=crypto.randomUUID();
  return res.status(200).json({image:item.b64_json,requestId,catalogIllustrated:look.some(v=>v.illustrated)});
 } catch(e){return reply(e?.name==='TimeoutError'||e?.name==='AbortError'?504:502,'unavailable');}
}
module.exports=handler;
module.exports._test={normalize,selectLook,lookPrompt,decode,publicState,visitor};
