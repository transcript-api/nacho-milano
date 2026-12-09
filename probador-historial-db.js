/* Shared by the page and its same-origin worker; never sends photos itself. */
(() => {
 const NAME='nm-try-history-v1', TTL=7*86400000, STALE=140000, LIMIT=2;
 let opening;
 function db(){
  if(!opening)opening=new Promise((ok,bad)=>{
   const q=indexedDB.open(NAME,1);
   q.onupgradeneeded=()=>{q.result.createObjectStore('jobs',{keyPath:'id'});q.result.createObjectStore('photos')};
   q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error);
  }).catch(e=>{opening=null;throw e});
  return opening;
 }
 const open=j=>j.status==='queued'||j.status==='running';
 async function transact(mode,fn){
  const d=await db();
  return new Promise((ok,bad)=>{
   const t=d.transaction(['jobs','photos'],mode);
   let result;
   t.oncomplete=()=>ok(result);t.onabort=()=>bad(t.error||Error('storage'));t.onerror=()=>bad(t.error||Error('storage'));
   fn(t.objectStore('jobs'),t.objectStore('photos'),x=>{result=x});
  });
 }
 function scan(j,fn){const q=j.getAll();q.onsuccess=()=>fn(q.result)}
 function list(){return transact('readonly',(j,p,set)=>scan(j,all=>set(all.sort((a,b)=>b.created-a.created))))}
 function put(job,payload){return transact('readwrite',(j,p,set)=>scan(j,all=>{
  const found=all.find(x=>x.id===job.id);
  if(found){set({ok:true});return}
  if(all.filter(open).length>=LIMIT){set({error:'queue_full'});return}
  j.add(job);p.add(payload,job.id);set({ok:true});
 }))}
 function claim(){return transact('readwrite',(j,p,set)=>scan(j,all=>{
  if(all.some(x=>x.status==='running'))return;
  const job=all.filter(x=>x.status==='queued').sort((a,b)=>a.created-b.created)[0];
  if(!job)return;
  const q=p.get(job.id);
  q.onsuccess=()=>{if(!q.result){j.put({...job,status:'failed',error:'interrupted',finished:Date.now()});return}
   j.put({...job,status:'running',started:Date.now()});set({job,body:q.result});};
 }))}
 function finish(id,data){return transact('readwrite',(j,p)=>{
  const q=j.get(id);
  q.onsuccess=()=>{const job=q.result;if(!job||job.status!=='running')return;
   p.delete(id);if(data.blob)p.put(data.blob,id);
   j.put({...job,status:data.blob?'ready':'failed',error:data.error||null,finished:Date.now(),unseen:Boolean(data.blob)});
  };
 })}
 function photo(id){return transact('readonly',(j,p,set)=>{const q=p.get(id);q.onsuccess=()=>set(q.result)})}
 function seen(id){return transact('readwrite',(j,p)=>{const q=j.get(id);q.onsuccess=()=>{if(q.result?.unseen)j.put({...q.result,unseen:false})}})}
 function remove(id){return transact('readwrite',(j,p)=>scan(j,all=>{for(const x of all)if(!open(x)&&(!id||x.id===id)){j.delete(x.id);p.delete(x.id)}}))}
 function prune(){return transact('readwrite',(j,p)=>scan(j,all=>{
  const now=Date.now();
  for(const x of all){
   if(!open(x)&&(x.finished||x.created)<now-TTL){j.delete(x.id);p.delete(x.id)}
   else if((x.status==='running'&&x.started<now-STALE)||(x.status==='queued'&&x.created<now-2*STALE)){
    p.delete(x.id);j.put({...x,status:'failed',error:'interrupted',finished:now});
   }
  }
 }))}
 globalThis.NMTryDB={list,put,claim,finish,photo,seen,remove,prune,open};
})();
