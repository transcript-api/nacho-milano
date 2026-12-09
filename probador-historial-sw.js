/* Background image jobs. No request-body logs, cache or silent reruns. */
importScripts('/probador-historial-db.js');
const db=self.NMTryDB;
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
let drain;
async function notify(id,status){
 for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
  c.postMessage({type:'nm-try-change',id,status});
 }
}
function runQueue(){
 if(drain)return drain;
 drain=(async()=>{
  await db.prune();
  for(let item; (item=await db.claim());){
   const {job,body}=item;
   await notify(job.id,'running');
   let data;
   const ctrl=new AbortController();
   const timer=setTimeout(()=>ctrl.abort(),125000);
   try{
    const response=await fetch('/api/try-on',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify(body)});
    const json=await response.json();
    if(!response.ok||!json.image||json.image.length>4000000) data={error:json.error||'provider'};
    else{
     const bytes=Uint8Array.from(atob(json.image),c=>c.charCodeAt(0));
     data={blob:new Blob([bytes],{type:'image/jpeg'})};
    }
   }catch{data={error:'interrupted'}}
   finally{clearTimeout(timer)}
   try{await db.finish(job.id,data)}catch{data={error:'storage'};await db.finish(job.id,data)}
   await notify(job.id,data.blob?'ready':'failed');
  }
 })().finally(()=>{drain=null});
 return drain;
}
self.addEventListener('message',e=>{
 const m=e.data;
 if(m?.type==='nm-try-kick'){e.waitUntil(runQueue());return}
 if(m?.type!=='nm-try-add'||!e.ports[0])return;
 const port=e.ports[0];
 e.waitUntil((async()=>{
  let out;
  try{
   const {job,payload}=m;
   if(!/^[-\w]{24,80}$/.test(job?.id)||payload?.consent!==true||typeof payload.photo!=='string'||payload.photo.length>2300000)out={error:'request'};
   else out=await db.put({...job,status:'queued',created:Date.now()},payload);
  }catch{out={error:'storage'}}
  port.postMessage(out);
  if(out.ok){await notify(m.job.id,'queued');await runQueue();
    if((await db.list()).some(x=>x.status==='queued'))await runQueue();}
 })());
});
