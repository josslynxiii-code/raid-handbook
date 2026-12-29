const check=(yes,why)=>{if(!yes)throw Error('GearInsight: '+why)};
const RECORD_DATE='2026-12-16',ROOT='https://gearinsight.app';
const sum=arr=>arr.reduce((s,v)=>s+v,0);
function stamp(html){
 const s=html.match(/<p\b[^>]*data-i18n="fvbt_src"[^>]*>[^<]*<\/p>/i)?.[0]||'';
 const [from,date,collected]=s.match(/\d{4}-\d{2}-\d{2}/g)||[];
 check(from&&date>=from&&collected>=date&&collected<=new Date(Date.now()+86400000).toISOString().slice(0,10),'invalid data dates');
 return {from,date,collected}
}
function digest(code,trees){
 const [,cls,bits]=code.split('.');
 const digits=bits.split('-');
 const totals=[];
 const details=trees[cls.toLowerCase()].map(({name,nodes},t)=>{
   const data=digits[t],points=nodes.map(n=>Number(data[n.idx]));
   check(Math.max(...nodes.map(n=>n.idx))+1===data.length&&sum([...data].map(Number))===sum(points),'unknown talent node');
   totals.push(sum(points));
   const talents=[];
   nodes.forEach((node,i)=>{
     const value=points[i];
     if(!value)return;
     check(value<=node.max&&value>=0,'talent over maximum');
     check(node.req==null||points[node.req]===nodes[node.req].max,'missing prerequisite');
     check(sum(points.filter((_,j)=>nodes[j].row<node.row))>=node.need,'talent tier not unlocked');
     talents.push([node.name,value,node.max])
   });
   return {name,talents};
 });
 check(totals.length===3&&sum(totals)===51,'incorrect build length');
 return {points:totals.join('/'),trees:details}
}
export function parseBoss(html,record,trees){
 const id=new URL(record.source).searchParams.get('boss');
 check(id&&id===html.match(/<a class="bt-pill on"[^>]*data-enc="(\d+)"/)?.[1],'wrong boss');
 const specs={},dateInfo=stamp(html);
 for(const block of html.split('<div class="bt-sp"').slice(1)){
   const m=block.match(/^\s*data-spec="([A-Za-z]+)\/([A-Za-z]+)"(?: data-n="(\d+)")?/);
   check(m,'missing specialization');
   const key=(m[1]+'-'+m[2]).toLowerCase(),n=Number(m[3]||0);
   check(Object.hasOwn(record.specs,key)&&!Object.hasOwn(specs,key),'unexpected specialization');
   const selected=specs[key]=[];
   if(!n){check(block.includes('data-i18n="fvbt_none"'),'missing sample');continue}
   for(const entry of block.split('<div class="bt-b"').slice(1)){
     const code=entry.match(/^\s+data-code="(GIF2\.[A-Za-z]+\.[0-5]+-[0-5]+-[0-5]+)"/)?.[1];
     check(code&&code.split('.')[1]===m[1],'invalid build code');
     const usage=entry.match(/data-i18n="fvbt_users"\s+data-p-n="(\d+)"\s+data-p-t="(\d+)"/);
     const rank=Number(entry.match(/data-i18n="fvbt_best"\s+data-p-r="(\d+)"/)?.[1]);
     const overall=entry.match(/data-i18n="fvbt_all"\s+data-p-r="(\d+\+?)"/)?.[1];
     check(usage&&Number(usage[2])===n&&Number(usage[1])>0&&rank>=1&&rank<=50&&overall,'missing usage');
     const details=digest(code,trees);
     check(details.points===entry.match(/class="split"[^>]*>([\d\s/]+)</)?.[1].replace(/\s+/g,''),'inconsistent points');
     selected.push({url:ROOT+'/fv/t?c='+code,...details,code,boss:record.boss,source:record.source,n,count:+usage[1],rank,overall});
   }
   check(selected.length>0&&sum(selected.map(x=>x.count))<=n,'invalid use counts')
 }
 check(Object.keys(specs).length===28&&Object.values(specs).some(v=>v.length>0),'partial page');
 return {...dateInfo,record:{...record,specs}}
}
async function page(record,fetcher){
 const url=new URL(record.source),id=url.searchParams.get('boss');
 check(url.origin===ROOT&&url.pathname==='/wow/forever/boss-talents'&&/^\d+$/.test(id),'unknown source');
 const res=await fetcher(ROOT+'/wow/forever/boss-talents?boss='+id+'&cls=Hunter',{headers:{Accept:'text/html'},signal:AbortSignal.timeout(15000)});
 check(res.ok,'HTTP '+res.status);
 const html=await res.text();
 check(html.length<1500000,'unexpected response size');
 return html
}
// A single source date covers all bosses. Check one first. Replace only a complete edition.
export async function fetchBossBuilds(previous,trees,fetcher=fetch){
 const old=previous.builds?previous:{builds:previous,from:'2026-12-09',date:RECORD_DATE,collected:RECORD_DATE};
 const records=Object.values(old.builds).flat(),first=records[0];
 check(records.length>=21,'missing reference bosses');
 const lead=await page(first,fetcher);
 const result=parseBoss(lead,first,trees);
 const {from,date,collected}=result;
 check(date>=old.date&&collected>=old.collected,'stale edition');
 if(date===old.date&&collected===old.collected)return old;
 const updated=new Map([[first.source,result.record]]);
 let index=1;
 async function run(){
   while(index<records.length){
     const base=records[index++];
     const next=parseBoss(await page(base,fetcher),base,trees);
     check(next.from===from&&next.date===date&&next.collected===collected,'inconsistent edition');
     updated.set(base.source,next.record)
   }
 }
 await Promise.all(Array.from({length:5},run));
 check(updated.size===records.length,'incomplete edition');
 const builds=Object.fromEntries(Object.entries(old.builds).map(([k,arr])=>[k,arr.map(x=>updated.get(x.source))]));
 return {from,date,collected,builds}
}
