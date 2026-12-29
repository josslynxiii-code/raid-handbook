// Public Warcraft Logs tables, not the separate MythicSim projections on the same page.
export const PERFORMANCE_URL='https://kami-labs.fr/en/tier-list-wow-forever/';
const ROLES=['dps','tank','healer'];
const OFFICIAL_NAMES={'Sonya Darkhallow':'索尼娅·暗影之谷','Umbrinoth':'翁布里诺斯'};
const check=(ok,reason)=>{if(!ok)throw new Error('KAMI Labs: '+reason)};
function dateString(s){
 const a=/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/.exec(s.trim());
 check(a,'invalid snapshot date');
 const m='January February March April May June July August September October November December'.split(' ').indexOf(a[1]);
 const iso=new Date(Date.UTC(+a[3],m,+a[2]));
 check(m>=0&&iso.getUTCMonth()===m&&iso.getUTCDate()===+a[2],'bad calendar date');
 return iso.toISOString().slice(0,10)
}
const decode=s=>s.replace(/&#0*38;|&amp;/g,'&').replace(/&#0*39;|&apos;|&rsquo;|’/g,"'").replace(/&nbsp;/g,' ').trim();
function competitionRanking(rows){
 const sorted=rows.slice().sort((a,b)=>b.value-a.value);
 let rank=0;
 sorted.forEach((row,index)=>{if(!index||row.value!==sorted[index-1].value)rank=index+1;row.rank=rank})
}
function readValue(row,field){
 const m=row.match(new RegExp('<td\\s+data-l="'+field+'"[^>]*>\\s*([0-9,]+)\\s*(?=<)','i'));
 return m?Number(m[1].replace(/,/g,'')):NaN
}
export function parsePerformance(html,previous){
 check(previous?.raids?.length===3,'missing reference raid list');
 const stamp=html.match(/Collected on\s+([A-Za-z]+ \d+, \d{4})\s*·\s*logs from\s+([A-Za-z]+ \d+, \d{4})\s+to\s+([A-Za-z]+ \d+, \d{4})/i);
 check(stamp,'no log dates');
 const collected=dateString(stamp[1]),from=dateString(stamp[2]),date=dateString(stamp[3]);
 check(date>=from&&date<=collected&&date>=previous.date&&collected<=new Date(Date.now()+86400000).toISOString().slice(0,10),'partial or stale snapshot');
 const zones=new Map(previous.raids.map(r=>[r.zone,new Map()]));
 const known=previous.raids[0].rows,keys=Object.keys(known);
 check(keys.length===28,'invalid specialization count');
 for(const [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)){
   const link=row.match(/href="https:\/\/forever\.warcraftlogs\.com\/zone\/rankings\/(\d+)#([^"]+)"/i);
   if(!link||!zones.has(+link[1]))continue;
   const arg=new URLSearchParams(decode(link[2])),id=(arg.get('class')+'-'+arg.get('spec')).toLowerCase();
   if(!Object.hasOwn(known,id))continue;
   const name=decode(row.match(/<th\b[^>]*scope="row"[^>]*>([^<]+)/i)?.[1]||'');
   const zone=zones.get(+link[1]),boss=Number(arg.get('boss'));
   check(name&&boss&&arg.get('metric')===known[id].unit.toLowerCase(),'unknown boss or metric');
   if(!zone.has(boss))zone.set(boss,{name,records:new Map()});
   const group=zone.get(boss);
   check(group.name===name&&!group.records.has(id),'duplicate or conflicting boss');
   if(readValue(row,'Parses')!==100||!row.includes('(100th)'))continue;
   const first=readValue(row,'1st'),value=readValue(row,'Median'),last=readValue(row,'Last ranked');
   check(first>=value&&value>=last&&last>0,'invalid performance distribution');
   group.records.set(id,{rank:0,first,value,last})
 }
 const raids=previous.raids.map(r=>{
   const names=new Map([...Object.entries(OFFICIAL_NAMES),...r.bossNamesEn.map((n,i)=>[n,r.bossNames[i]])]);
   const all=[...zones.get(r.zone).values()];
   const eligible=all.filter(z=>z.records.size===keys.length&&names.has(z.name));
   check(eligible.length>=r.bosses&&r.bossNamesEn.every(n=>eligible.some(b=>b.name===n)),r.id+' incomplete');
   const bossNamesEn=eligible.map(q=>q.name),bossNames=bossNamesEn.map(n=>names.get(n)),bosses=eligible.length;
   const rows={};
   for(const role of ROLES){
     const ids=Object.keys(r.rows).filter(k=>r.rows[k].role===role);
     for(const group of eligible)competitionRanking(ids.map(id=>group.records.get(id)));
     const summaries=ids.map(id=>{
       const byBoss=eligible.map(b=>b.records.get(id)),sum=byBoss.reduce((v,q)=>v+q.value,0);
       return [id,{...r.rows[id],total:ids.length,value:Math.round(sum*10/bosses)/10,byBoss}]
     }).sort((a,b)=>b[1].value-a[1].value);
     competitionRanking(summaries.map(x=>x[1]));
     for(const [id,row] of summaries)rows[id]=row
   }
   check(Object.keys(rows).length===keys.length,'missing class data');
   return {...r,bossNames,bossNamesEn,bosses,samples:bosses*100,rows}
 });
 return {...previous,from,date,collected,raids,url:PERFORMANCE_URL,
  method:'每个首领按专精取前 100 条公开战报，用第 50 名作参考，再对各首领等权平均。同一角色可能多次上榜。仅纳入 28 个专精都满 100 条的首领。按职责分别排名，坦克只比较输出，治疗量受团队承伤影响。'}
}
export async function fetchPerformance(previous,fetcher=fetch){
 const res=await fetcher(PERFORMANCE_URL,{headers:{Accept:'text/html','Accept-Language':'en'},signal:AbortSignal.timeout(18000)});
 check(res.ok,'HTTP '+res.status);
 const html=await res.text();
 check(html.length<3000000,'unexpected response size');
 return parsePerformance(html,previous)
}
