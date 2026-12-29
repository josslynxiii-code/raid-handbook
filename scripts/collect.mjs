// Public statistics only. Each source validates independently. Preserve the
// previous snapshot (including its original timestamps) on any failed source.
import {items,trees} from './dictionary.mjs';
import {fetchRosters} from './wythic.mjs';
import {fetchBossBuilds} from './gearinsight.mjs';
import {parsePerformance,PERFORMANCE_URL} from './kamilabs.mjs';
import {validateBatch,validateBosses,validatePerformance,mergeBossRows} from './ledger.mjs';

async function readPage(url,max,fetcher,signal){
 for(let attempt=0;attempt<2;attempt++){
  signal.throwIfAborted();
  let retry=true;
  try{
   const response=await fetcher(url,{
    headers:{Accept:'text/html','Accept-Language':'en'},
    redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])
   });
   if(!response.ok){
    retry=response.status>=500;
    await response.body?.cancel();
    throw Error('HTTP '+response.status);
   }
   const bytes=[];
   let size=0;
   for await(const chunk of response.body){
    size+=chunk.byteLength;
    if(size>max){ retry=false;throw Error('oversize page'); }
    bytes.push(chunk);
   }
   return Buffer.concat(bytes,size).toString('utf8');
  }catch(e){
   if(signal.aborted||attempt||!retry)throw e;
  }
 }
}

export function mergeChecked(previous,values,now=Date.now()){
 const {data:old}=previous;
 const data={...old},checked={...previous.checked};
 function save(key,row){data[key]=row;checked[key]=now}
 for(const [key,value] of Object.entries(values)){
  try{
   if(key==='performance'){
    validatePerformance(value);
    if(value.date<old.performance.date||value.collected<old.performance.collected)throw Error('stale');
    save(key,value);
   }else if(key==='bosses'){
    const rows=validateBosses(value);
    if(!mergeBossRows(rows)||value.date<old.bosses.date||value.collected<old.bosses.collected)throw Error('stale');
    save(key,value);
   }else if(key==='rosters'){
    for(const row of validateBatch(value)){
     const before=old[row.key];
     if(row.pvp<Date.parse(before.pvp.at)||Object.entries(before.pve).some(([id,b])=>Date.parse(value[row.key].pve[id].at)<Date.parse(b.at))){
      console.warn('ledger: retained newer',row.key);
      continue;
     }
     save(row.key,value[row.key]);
    }
   }
  }catch{console.warn('ledger: retained previous',key,'after validation');}
 }
 return {checked,data};
}

export async function collect(previous,{fetcher=fetch,timeoutMs=120000}={}){
 const controller=new AbortController();
 const {signal}=controller;
 const read=(url,max)=>readPage(url,max,fetcher,signal);
 const sources={
  performance:async()=>parsePerformance(await read(PERFORMANCE_URL,3100000),previous.data.performance),
  bosses:()=>fetchBossBuilds(previous.data.bosses,trees,async url=>new Response(await read(url,1500000))),
  rosters:()=>fetchRosters(url=>read(url,6000000),items,trees)
 };
 const complete={};
 let timer;
 const deadline=new Promise(resolve=>{timer=setTimeout(resolve,timeoutMs)});
 try{
  const tasks=Object.entries(sources).map(async([key,load])=>{
   try{
    const value=await load();
    if(!signal.aborted)complete[key]=value;
   }catch{
    if(!signal.aborted)console.warn('ledger: failed to collect',key);
   }
  });
  await Promise.race([Promise.all(tasks),deadline]);
 }finally{
  clearTimeout(timer);
  controller.abort();
 }
 return mergeChecked(previous,complete);
}
