'use strict';
const {get,put,BlobPreconditionFailedError}=require('@vercel/blob');
const KEY='nacho/tryon/pilot-01.json';
const REPLAY_WINDOW=48*60*60*1000;
const MAX_TOTAL=25, MAX_DAILY=12, MAX_GUEST=3, MAX_NETWORK=8;
const dayTime=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Montevideo',year:'numeric',month:'2-digit',day:'2-digit'});
function nextState(prev,{day,guest,network,request,mode='pilot'}){
 const p=prev??{v:1,total:0,seen:[],day:'',today:0,guests:{},networks:{}};
 if(p.v!==1||!Number.isSafeInteger(p.total)||p.total<0||!Array.isArray(p.seen)||p.seen.length!==p.total||!Number.isSafeInteger(p.today)||p.today<0||!p.guests||!p.networks||typeof p.day!=='string')throw Error('invalid_quota_state');
 if(p.seen.includes(request))return {error:'duplicate'};
 if(p.total>=MAX_TOTAL)return {error:'pilot_limit'};
 if(day<p.day)throw Error('quota_clock');
 const same=p.day===day, today=same?p.today:0, guests=same?{...p.guests}:{}, networks=same?{...p.networks}:{};
 if(today>=MAX_DAILY)return {error:'daily_limit'};
 if(mode==='pilot'){
  if((guests[guest]??0)>=MAX_GUEST||(networks[network]??0)>=MAX_NETWORK)return {error:'guest_limit'};
  guests[guest]=(guests[guest]??0)+1;
  networks[network]=(networks[network]??0)+1;
 }
 return {state:{v:1,total:p.total+1,seen:[...p.seen,request],day,today:today+1,guests,networks}};
}
const blob=(key,maxBytes)=>({
 async read(){
  const b=await get(key,{access:'private',useCache:false,abortSignal:AbortSignal.timeout(4000)});
  if(!b)return {state:null,tag:null};
  if(b.statusCode!==200||!b.blob.etag||b.blob.size>maxBytes)throw Error('quota_read');
  return {state:await new Response(b.stream).json(),tag:b.blob.etag};
 },
 async write(state,tag){
  try{
   await put(key,JSON.stringify(state),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:!!tag,...(tag?{ifMatch:tag}:{}),abortSignal:AbortSignal.timeout(4000)});
   return true;
  }catch(e){
   if(e instanceof BlobPreconditionFailedError||(!tag&&/(already exists|allowOverwrite)/i.test(e?.message??'')))return false;
   throw e;
  }
 }
});
function nextReplayState(prev,{request,now}){
 const p=prev??{v:2,expires:{}};
 if(p.v!==2||!p.expires||typeof p.expires!=='object'||Array.isArray(p.expires))throw Error('invalid_replay_state');
 if(Object.hasOwn(p.expires,request)&&p.expires[request]>now)return {error:'duplicate'};
 const expires=Object.fromEntries(Object.entries(p.expires).filter(([,expiry])=>Number.isSafeInteger(expiry)&&expiry>now));
 expires[request]=now+REPLAY_WINDOW;
 return {state:{v:2,expires}};
}
async function reserve(input,store,mode='pilot',now=Date.now()){
 if(!['pilot','global-only','unlimited'].includes(mode))throw Error('invalid_generation_mode');
 const {request}=input;
 if(mode==='unlimited'&&!/^[a-f0-9]{64}$/.test(request))throw Error('invalid_replay_key');
 const target=store??(mode==='unlimited'?blob('nacho/tryon/replay-02/'+request.slice(0,3)+'.json',1000000):blob(KEY,50000));
 // Preserve legacy duplicate suppression during the cutover to a replay-only ledger.
 if(mode==='unlimited'&&!store){
  const legacy=await blob(KEY,50000).read();
  if(legacy.state?.seen?.includes(request))return 'duplicate';
 }
 const day=dayTime.format(new Date(now));
 for(let i=0;i<4;i++){
  const p=await target.read();
  const r=mode==='unlimited'?nextReplayState(p.state,{request,now}):nextState(p.state,{...input,day,mode});
  if(r.error)return r.error;
  if(await target.write(r.state,p.tag))return 'ok';
 }
 return 'quota_busy';
}
module.exports={reserve,nextState,nextReplayState};
