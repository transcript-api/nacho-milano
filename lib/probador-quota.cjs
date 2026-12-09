'use strict';
const {get,put,BlobPreconditionFailedError}=require('@vercel/blob');
const KEY='nacho/tryon/pilot-01.json';
const MAX_TOTAL=25, MAX_DAILY=12, MAX_GUEST=3, MAX_NETWORK=8;
const dayTime=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Montevideo',year:'numeric',month:'2-digit',day:'2-digit'});
function nextState(prev,{day,guest,network,request}){
 const p=prev??{v:1,total:0,seen:[],day:'',today:0,guests:{},networks:{}};
 if(p.v!==1||!Number.isSafeInteger(p.total)||p.total<0||!Array.isArray(p.seen)||p.seen.length!==p.total||!Number.isSafeInteger(p.today)||p.today<0||!p.guests||!p.networks||typeof p.day!=='string')throw Error('invalid_quota_state');
 if(p.seen.includes(request))return {error:'duplicate'};
 if(p.total>=MAX_TOTAL)return {error:'pilot_limit'};
 if(day<p.day)throw Error('quota_clock');
 const same=p.day===day, today=same?p.today:0, guests=same?{...p.guests}:{}, networks=same?{...p.networks}:{};
 if(today>=MAX_DAILY)return {error:'daily_limit'};
 if((guests[guest]??0)>=MAX_GUEST||(networks[network]??0)>=MAX_NETWORK)return {error:'guest_limit'};
 guests[guest]=(guests[guest]??0)+1;
 networks[network]=(networks[network]??0)+1;
 return {state:{v:1,total:p.total+1,seen:[...p.seen,request],day,today:today+1,guests,networks}};
}
const blob={
 async read(){
  const b=await get(KEY,{access:'private',useCache:false,abortSignal:AbortSignal.timeout(4000)});
  if(!b)return {state:null,tag:null};
  if(b.statusCode!==200||!b.blob.etag||b.blob.size>50000)throw Error('quota_read');
  return {state:await new Response(b.stream).json(),tag:b.blob.etag};
 },
 async write(state,tag){
  try{
   await put(KEY,JSON.stringify(state),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:!!tag,...(tag?{ifMatch:tag}:{}),abortSignal:AbortSignal.timeout(4000)});
   return true;
  }catch(e){
   if(e instanceof BlobPreconditionFailedError||(!tag&&/(already exists|allowOverwrite)/i.test(e?.message??'')))return false;
   throw e;
  }
 }
};
async function reserve(input,store=blob){
 const day=dayTime.format(new Date());
 for(let i=0;i<4;i++){
  const p=await store.read();
  const r=nextState(p.state,{day,...input});
  if(r.error)return r.error;
  if(await store.write(r.state,p.tag))return 'ok';
 }
 return 'quota_busy';
}
module.exports={reserve,nextState};
