'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const crypto=require('node:crypto');
const sharp=require('sharp');
const quota=require('../lib/probador-quota.cjs');
const h=require('../api/try-on.js');
const HOST='nacho-milano.vercel.app';
const store=()=>{
 let state=null,v=0;
 return {async read(){return {state:structuredClone(state),tag:v?v:null}},async write(s,tag){if(tag!==(v?v:null))return false;state=structuredClone(s);v++;return true},state:()=>state};
};
test('CAS stops simultaneous duplicate and caps visits across clients',async()=>{
 const s=store(),input={guest:'a',network:'b',request:'c'};
 assert.deepEqual((await Promise.all([quota.reserve(input,s),quota.reserve(input,s)])).sort(),['duplicate','ok']);
 assert.equal(await quota.reserve({...input,request:'d'},s),'ok');assert.equal(await quota.reserve({...input,request:'e'},s),'ok');
 assert.equal(await quota.reserve({...input,request:'f'},s),'guest_limit');
 let state=null;
 for(let i=0;i<25;i++){
  const r=quota.nextState(state,{day:'2026-12-'+String(10+Math.floor(i/12)),guest:'g'+i,network:'n'+i,request:'r'+i});
  assert.ok(r.state);state=r.state;
 }
 assert.equal(quota.nextState(state,{day:'2026-12-15',guest:'new',network:'new',request:'new'}).error,'pilot_limit');
});
test('global-only lets one visitor use the full daily allowance but still caps total',async()=>{
 const s=store(),input={guest:'a',network:'b'};
 const start=Date.parse('2026-12-10T12:00:00Z');
 for(let i=0;i<25;i++){
  const time=start+Math.floor(i/12)*86400000;
  assert.equal(await quota.reserve({...input,request:String(i)},s,'global-only',time),'ok');
  if(i===11)assert.equal(await quota.reserve({...input,request:'next'},s,'global-only',time),'daily_limit');
 }
 assert.equal(await quota.reserve({...input,request:'next'},s,'global-only',start+86400000*4),'pilot_limit');
});
test('unlimited admits a single session beyond all pilot quotas and keeps replay protection',async()=>{
 const s=store(),input={guest:'a',network:'b'},now=Date.parse('2026-12-10T12:00:00Z');
 const q=i=>({...input,request:i.toString(16).padStart(64,'0')});
 for(let i=0;i<36;i++)assert.equal(await quota.reserve(q(i),s,'unlimited',now),'ok');
 assert.deepEqual((await Promise.all([quota.reserve(q(36),s,'unlimited',now),quota.reserve(q(36),s,'unlimited',now)])).sort(),['duplicate','ok']);
 assert.equal(await quota.reserve(q(36),s,'unlimited',now+86400000),'duplicate');
 assert.equal(await quota.reserve(q(36),s,'unlimited',now+2*86400000+1),'ok');
 assert.equal(Object.keys(s.state().expires).length,1);
});
test('a real JPEG is normalized without metadata; invalid bytes never go upstream',async()=>{
 const bytes=await sharp({create:{width:520,height:720,channels:3,background:'#85776c'}}).withExif({IFD0:{Copyright:'Private scene'}}).jpeg().toBuffer();
 assert.ok((await sharp(bytes).metadata()).exif);
 const cleaned=await h._test.normalize(bytes);
 assert.equal((await sharp(cleaned).metadata()).exif,undefined);
 await assert.rejects(h._test.normalize(Buffer.from('invalid')));
});
test('one edit from signed same-origin guest only; duplicate and off switch fail closed',async t=>{
 const keys=['OPENAI_API_KEY','BLOB_READ_WRITE_TOKEN','VERCEL_ENV','VERCEL_PROJECT_ID','NM_TRY_ON_PUBLIC'], old={...process.env};
 t.after(()=>{for(const k of keys)if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]});
 Object.assign(process.env,{OPENAI_API_KEY:'fixture-provider',BLOB_READ_WRITE_TOKEN:'fixture-blob',VERCEL_ENV:'production',VERCEL_PROJECT_ID:'prj_vayN0AxCFVym1sb5ZDQZkSLzPerQ',NM_TRY_ON_PUBLIC:'prj_vayN0AxCFVym1sb5ZDQZkSLzPerQ'});
 // Route the actual exported reservation through a memory implementation of the same CAS contract.
 const s=store();
 const reserve=quota.reserve;
 t.mock.method(quota,'reserve',(q,_s,mode)=>reserve(q,s,mode));
 const bodies=[];
 const output=await sharp({create:{width:360,height:550,channels:3,background:'#f0ede7'}}).jpeg().toBuffer();
 t.mock.method(global,'fetch',async (url,init)=>{
  if(String(url).startsWith('https://'+HOST+'/assets/')) {
   assert.equal(init.headers,undefined);
   return new Response(new Uint8Array(25),{headers:{'content-type':'image/webp'}});
  }
  assert.equal(url,'https://api.openai.com/v1/images/edits');bodies.push(init.body);
  return Response.json({data:[{b64_json:output.toString('base64')}]});
 });
 const res=()=>({headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(body){this.body=body;return this}});
 const g=res();await h({method:'GET',headers:{host:HOST}},g);
 assert.equal(g.body.configured,true);assert.match(g.headers['Set-Cookie'],/HttpOnly; SameSite=Strict/);
 const headers={host:HOST,origin:'https://'+HOST,cookie:g.headers['Set-Cookie'].split(';')[0],'x-vercel-forwarded-for':'203.0.113.20','content-type':'application/json','sec-fetch-site':'same-origin'};
 const payload={productId:'nm-camisa-swell',color:'OFF',companion:{productId:'nm-calca-de-linho-com-elastano',color:'Preto'},background:'white',consent:true,operation:crypto.randomUUID(),photo:output.toString('base64'),fix:'first'};
 const p=res(), post=over=>({method:'POST',headers,body:{...payload,...over}});
 await h(post({}),p);assert.equal(p.code,200);assert.equal(bodies.length,1);assert.equal(bodies[0].getAll('image[]').length,5);assert.match(bodies[0].get('safety_identifier'),/^[0-9a-f]{64}$/);
 await h(post({}),p);assert.equal(p.body.error,'duplicate');
 await h({...post({}),headers:{...headers,origin:'https://other.test'}},p);assert.equal(p.code,403);
 await h(post({consent:false,operation:crypto.randomUUID()}),p);assert.equal(p.code,400);
 await h({...post({}),headers:{...headers,cookie:'__Secure-nm-try=fake'}},p);assert.equal(p.code,403);
 await h(post({operation:crypto.randomUUID()}),p);assert.equal(bodies[0].get('safety_identifier'),bodies[1].get('safety_identifier'));
 for(let i=0;i<28;i++){await h(post({operation:crypto.randomUUID()}),p);assert.equal(p.code,200);}
 assert.equal(bodies.length,30);
 delete process.env.NM_TRY_ON_PUBLIC;
 await h(post({operation:crypto.randomUUID()}),p);assert.equal(p.code,503);assert.equal(bodies.length,30);
});
