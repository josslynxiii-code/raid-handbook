// Read Wythic public aggregates for the handbook. Only parse the JSON payload.
export const specs={
 warrior:['arms','fury','protection'],paladin:['holy','protection','retribution'],
 hunter:['beastmastery','marksmanship','survival'],rogue:['assassination','combat','subtlety'],
 priest:['discipline','holy','shadow'],shaman:['elemental','enhancement','restoration'],
 mage:['arcane','fire','frost'],warlock:['affliction','demonology','destruction'],
 druid:['balance','feral','restoration']
};
const entry={warrior:'arms',paladin:'holy',hunter:'beast-mastery',rogue:'combat',priest:'holy',
 shaman:'elemental',mage:'fire',warlock:'affliction',druid:'feral-combat'};
const alias={beastmastery:'beast-mastery',feral:'feral-combat'};
const link=(c,s)=>'https://wythic.com/en/wow-forever/class/'+c+'/'+(alias[s]||s);
const key=s=>({TWO_HAND:'two-hand',MAIN_HAND:'mainhand',OFF_HAND:'offhand'}[s]||s.toLowerCase());
const text=(s,n=140)=>typeof s==='string'?s.trim().slice(0,n):'';
const qi={普通:'common',粗糙:'poor',神器:'artifact',史诗:'epic',精良:'rare',优秀:'uncommon',传说:'legendary'};
const norm=s=>text(s).replace(/[’‘]/g,"'").toLowerCase().replace(/\s+/g,' ');
function requireData(ok,msg){if(!ok)throw Error(msg)}
const positive=n=>Number.isSafeInteger(n)&&n>0;
const percentage=n=>Number.isFinite(n)&&n>=0&&n<=100;
const safeTime=s=>Number.isFinite(Date.parse(s))&&new Date(s).toISOString();
export function readPage(html,cls,mode){
 const lines=[];
 for(const m of html.matchAll(/<script[^>]*>self\.__next_f\.push\((\[1,[\s\S]*?\])\)<\/script>/g)){
  const a=JSON.parse(m[1]); if(typeof a[1]==='string')lines.push(a[1]);
 }
 // The only payload accepted is an ordinary JSON object from this page.
 for(const line of lines.join('').split('\n')){
  if(!line.includes('"computedAt":')||!line.includes('"builds":'))continue;
  const i=line.indexOf(':'); if(i<1)continue;
  const part=JSON.parse(line.slice(i+1));
  const props=part?.[3]?.children?.find?.(v=>v?.[3]?.cls===cls&&v[3].data?.stats)?.[3];
  if(!props)continue;
  requireData(props.initialMode===mode&&props.regionKey==='all','class page scope changed');
  const d=props.data;
  requireData(d.trees?.length===3&&safeTime(d.computedAt),'missing tree information');
  // Resolve shared equipment references only within the known data subtree.
  const refPrefix='$'+line.slice(0,i)+':props:children:'+part[3].children.findIndex(v=>v?.[3]===props)+':props:data:';
  function lookup(v){
   for(let n=0;n<6&&typeof v==='string'&&v.startsWith(refPrefix);n++){
    const path=v.slice(refPrefix.length).split(':');
    if(path.some(k=>k==='__proto__'||k==='constructor'||k==='prototype'))throw Error('invalid data key');
    v=path.reduce((a,k)=>a&&Object.hasOwn(a,k)?a[k]:null,d);
   }
   return v;
  }
  return {d,props,lookup,cls,mode};
 }
 throw Error(cls+' '+mode+': expected public class data not found');
}
const iconUrl=s=>/^https:\/\/(?:wow\.zamimg\.com|render\.worldofwarcraft\.com)\/[\w./-]+\.(?:jpg|png|webp)$/i.test(s)?s:null;
function item(eq,doc){
 eq=doc.lookup(eq);
 requireData(positive(eq?.item_id)&&(eq?.item_name_en||eq?.item_name),'missing equipment record for '+doc.cls);
 const src=doc.lookup(doc.d.sources?.[eq.item_id])||{};
 const pic=iconUrl(eq.icon_url);
 return {id:eq.item_id,en:text(eq.item_name_en||(eq.item_id===17736?'Rockgrip Gauntlets':eq.item_name)),ilvl:eq.item_level||null,
  quality:text(eq.quality),icon:pic?.split('/').pop().split('.')[0].toLowerCase()||null,iconUrl:pic,
  src:[text(src.labelEn),text(src.detailEn)].filter(Boolean).join(' · '),
  type:text(src.type),rank:src.rankReq?.rank||null,cost:text(src.costEn)};
}
function catalog(docs,items){
 const byName=new Map(),pairs=new Map(),seen=new Set(),verified=new Set();
 const save=(x,local=false)=>{
  const k=norm(x.en);if(!k)return;
  if(!local)verified.add(x.id);
  const list=byName.get(k)||new Map(),prev=list.get(x.id);
  if(!prev||(!local&&!prev.iconUrl)||(!local&&!prev.src&&x.src))list.set(x.id,x);
  byName.set(k,list);
 };
 const pair=(a,h)=>{
  const aa=norm(a.en),hh=norm(h.en);
  if(aa===hh)return;
  pairs.set([aa,hh].sort().join('|'),{...a,horde:h});
 };
 for(const doc of docs){
  const walk=o=>{
   if(!o||typeof o!=='object'||seen.has(o))return;
   seen.add(o);
   if(o.item_id&&(o.item_name_en||o.item_id===17736)){save(item(o,doc));return}
   if(o.pair?.a?.eq&&o.pair?.h?.eq)pair(item(o.pair.a.eq,doc),item(o.pair.h.eq,doc));
   for(const v of Object.values(o))walk(v)
  };
  walk(doc.d)
 }
 for(const x of items||[])if(x.en&&positive(x.id))
  save({id:x.id,en:x.en,icon:x.icon,iconUrl:null,src:x.src,ilvl:x.ilvl,quality:qi[x.quality]||'',type:'',rank:null,cost:''},true);
 const seals={rogue:18465,warrior:18466,warlock:18467,mage:18468,priest:18469,druid:18470,shaman:18471,paladin:18472,hunter:18473};
 const find=(name,cls)=>{
  if(name==='권세의 비전 마법봉')name='Wand of Arcane Potency';
  const base=name.replace(/ of (Frozen Wrath|Shadow Wrath|the Sorcerer|Frost Protection|the Eagle|the Prophet|Nature's Wrath)$/,'');
  const exactChoice=byName.get(norm(name));
  const choices=exactChoice||byName.get(norm(base));
  if(choices?.size===1){
   const v=[...choices.values()][0];return base===name?v:{...v,en:name,suffix:name.slice(base.length).trim()};
  }
  if(name==="Royal Seal of Eldre'Thalas"&&choices?.has(seals[cls]))return choices.get(seals[cls]);
  // Reissued items share English labels. Prefer a unique same-name item from
  // this exact class page when supplementary indexes contain older versions.
  const own=docs.find(d=>d.cls===cls&&d.mode==='pvp')?.d?.sources;
  const direct=[...choices?.values()||[]].filter(x=>verified.has(x.id)&&own?.[x.id]);
  if(direct.length===1&&choices.size>1&&[...choices.values()].filter(x=>verified.has(x.id)).length===1)
   return {...direct[0],matchedBy:'class'};
  if(!exactChoice&&base!==name){
   // The local item library may store a different random suffix on the same ID.
   const prefix=norm(base)+' of ';
   const variants=[...byName].filter(([k])=>k.startsWith(prefix)).flatMap(([,v])=>[...v.values()]);
   if(variants.length&&new Set(variants.map(x=>x.id)).size===1)
    return {...variants[0],en:name,suffix:name.slice(base.length).trim()};
  }
  // Same-name items can have different ranks or faction IDs. When the build
  // gives only an English label, keep the ambiguity, never infer a higher rank.
  const candidates=Array.from(choices?.values()||[]);
  const same=k=>candidates.length&&candidates.every(x=>x[k]===candidates[0][k])?candidates[0][k]:null;
  return {id:null,en:text(name,250),icon:same('icon'),iconUrl:same('iconUrl'),src:same('src')||'',
   ilvl:same('ilvl'),quality:same('quality')||'',type:'',rank:null,cost:'',candidateIds:candidates.map(x=>x.id)};
 };
 return (name,cls)=>{
  const split=name.split(' / ');
  if(split.length===2){
   const exact=pairs.get(split.map(norm).sort().join('|'));
   if(exact)return exact;
   // The public compact lists use Horde / Alliance. Restrict the fallback to
   // the independently checked blue sets. Unknown pairs retain both labels.
   const h=find(split[0],cls),a=find(split[1],cls);
   if([[273386,272669],[273387,272670],[273384,273371],[273385,272656],
       [272648,274197],[273360,274222],[273359,274221]].some(([i,j])=>h.id===i&&a.id===j))return {...a,horde:h};
   return {...find(name,cls),variants:[h,a]}
  }
  return find(name,cls);
 };
}
function talent(b,cls,trees){
 const digits=b.code?.split('~')[1]?.split('-');
 requireData(digits?.length===3&&digits.every(s=>/^\d*$/.test(s)),'unexpected talent code');
 const codePts=digits.map(s=>[...s].reduce((n,x)=>n+Number(x),0));
 const raw={trees:b.trees,pts:b.pts,code:b.code,codeCount:b.codeCount,codePts,picks:b.picks};
 if(trees?.[cls]){
  const parts=trees[cls].map(({nodes},j)=>{
   const points=Array(nodes.length).fill('0');
   for(const node of nodes){
    const v=Number(b.talentMap[node.id]||0);
    if(!Number.isInteger(v)||v<0||v>node.max)return null;
    points[node.idx]=String(v);
   }
   if(points.reduce((n,x)=>n+Number(x),0)!==codePts[j])return null;
   return points.join('')
  });
  if(!parts.includes(null))raw.gif='GIF2.'+cls[0].toUpperCase()+cls.slice(1)+'.'+parts.join('-');
 }
 return raw;
}
function build(doc,b,role,find,trees){
 const {d,props,cls}=doc,pvp=role==='pvp';
 const spec=cls==='druid'&&role==='tank'?'guardian':specs[cls][b.trees[0]];
 const id=cls+'-'+spec;
 const n=pvp?b.gearN:b.count;
 const out={id,url:link(cls,pvp?'pvp':spec),at:pvp?d.pvp.updatedAt:d.computedAt,role,...talent(b,cls,trees),count:b.count,n,pct:b.pct,avgIlvl:b.avgIlvl??null,slots:{},bases:{},enchants:{}};
 requireData(spec&&positive(b.count)&&Number.isInteger(n)&&n>=0&&percentage(b.pct)&&b.trees.every(t=>[0,1,2].includes(t))&&b.pts?.length===3&&b.pts.every(p=>Number.isInteger(p)&&p>=0),id+' invalid build count');
 function enchant(k,num,entries){
  requireData(positive(num)&&entries.length>0&&entries.every(e=>e.name&&percentage(e.pct)),id+' invalid enchant '+k);
  out.enchants[key(k)]={n:num,entries};
 }
 if(b.gear){
  for(const s of b.gear.slots){
   const k=key(s.slot);
   if(s.n&&s.of&&s.n<s.of&&['two-hand','mainhand','offhand'].includes(k))out.bases[k]=Math.round(100*s.n/s.of);
   out.slots[k]=s.items.map(z=>{
    const pair=z.pair?.a?.eq&&z.pair?.h?.eq;
    const v=item(pair?z.pair.a.eq:z.eq,doc);
    if(pair){v.horde=item(z.pair.h.eq,doc);v.aCount=z.pair.a.count;v.hCount=z.pair.h.count}
    return {...v,pct:z.pct,count:z.count}
   });
  }
  for(const e of b.gear.enchants||[])enchant(e.slot,e.n,e.entries.map(t=>({
   name:text(t.nameEn||t.name).replace(/^Enchanted: /,''),pct:t.pct,count:t.count
  })));
 }else{
  const hidden=props.hiddenGear?.[b.trees.join('>')+'|'+b.count];
  requireData(pvp&&(n<d.pvp.def.gearMinBuild||hidden),id+' missing gear');
  if(!hidden)return out;
  for(const [slot,choices] of hidden.s)
   out.slots[key(slot)]=choices.map(([name,pct])=>({...find(name,cls),pct,count:null}));
  for(const [slot,num,entries] of hidden.e||[])enchant(slot,num,
   entries.map(([name,pct])=>({name:text(name),pct,count:null})));
 }
 const slots=out.slots;
 requireData(['head','neck','shoulder','back','chest','wrist','hands','waist','legs','feet','finger','trinket','ranged'].every(k=>slots[k]?.length)&&(slots['two-hand']||slots.mainhand),id+' incomplete gear');
 requireData(Object.values(slots).every(v=>v.length>0&&v.every(x=>x.en&&percentage(x.pct))),id+' invalid item');
 if(!pvp)requireData(Object.keys(out.enchants).length>=4,id+' missing enchantments');
 return out;
}
// New ranker pages expose one exact top-100 sample per specialization in
// stats.builds. Only the default and selected specs may include equipment.
// Never merge equipment, talents, or character samples across pages.
const rankersSpec=(cls,b)=>cls==='druid'&&b.share?.role==='tank'&&b.trees?.[0]===1?'guardian':specs[cls][b.trees?.[0]];
const expectedSpecs=cls=>cls==='druid'?[...specs[cls],'guardian']:specs[cls];
const expectedRole=s=>s==='guardian'||s==='protection'?'tank':
 (s==='holy'||s==='discipline'||s==='restoration')?'heal':'dps';
function rankerRows(doc){
 const {cls,d,props}=doc,scope=props.raidScope,rs=props.raidPick;
 const expected=expectedSpecs(cls),total=expected.length*100;
 requireData(doc.mode==='pve'&&!d.roles&&props.initialMode==='pve'&&props.regionKey==='all'&&
  scope?.status==='ready'&&scope.zone===0&&scope.idx===null&&rs?.zone===0&&rs.idx===null&&
  scope.basis==='rankers'&&scope.order==='amount'&&scope.days===14&&scope.n===total&&
  scope.at===Date.parse(d.computedAt)&&d.stats?.ready===true&&d.stats.total===total,
  cls+' incompatible PvE ranker scope');
 const rows=new Map();
 requireData(Array.isArray(d.stats.builds)&&d.stats.builds.length===expected.length,cls+' incomplete PvE ranker specs');
 for(const b of d.stats.builds){
  const spec=rankersSpec(cls,b),role=b.share?.role;
  requireData(expected.includes(spec)&&!rows.has(spec)&&b.trees?.length===1&&
   role===expectedRole(spec)&&b.count===100&&b.basisN===100&&b.rankers?.length===100&&
   b.rankers.every((r,i)=>typeof r.key==='string'&&r.key&&Number.isFinite(r.amount)&&
    r.metric===(role==='heal'?'hps':'dps')&&(!i||b.rankers[i-1].amount>=r.amount))&&
   new Set(b.rankers.map(r=>r.key)).size===100,
   cls+' invalid PvE ranker sample');
  rows.set(spec,{doc,b,role});
 }
 return rows;
}
function rankerEdition(doc,rows){
 return JSON.stringify([doc.d.computedAt,...[...rows].sort(([a],[b])=>a.localeCompare(b)).map(([spec,{b,role}])=>
  [spec,role,b.count,b.basisN,b.pct,b.code,b.codeCount,b.share?.n,b.share?.of,b.rankers.map(r=>[r.key,r.metric,r.amount])])]);
}
function rankedSelection(docs){
 const first=docs[0],initial=rankerRows(first),edition=rankerEdition(first,initial),selected=new Map();
 for(const doc of docs){
  const rows=doc===first?initial:rankerRows(doc);
  requireData(rankerEdition(doc,rows)===edition,doc.cls+' PvE ranker edition changed');
  for(const [spec,row] of rows)
   if(row.b.gear?.slots?.length&&!selected.has(spec))selected.set(spec,row);
 }
 return selected;
}
function summarize(pve,pvp,find,trees,extra=[]){
 const cls=pve.cls,out={cls,pve:{}};
 if(pve.d.roles){
  requireData(!extra.length,cls+' unexpected extra class page');
  for(const [role,r] of Object.entries(pve.d.roles)){
   for(const b of r.stats?.builds||[]){
    const result=build(pve,b,role,find,trees);
    requireData(!out.pve[result.id],result.id+' duplicate specialization');
    out.pve[result.id]=result
   }
  }
 }else{
  for(const {doc,b,role} of rankedSelection([pve,...extra]).values()){
   const result=build(doc,b,role,find,trees);
   requireData(!out.pve[result.id],result.id+' duplicate specialization');
   out.pve[result.id]=result;
  }
 }
 requireData(Object.keys(out.pve).length===(cls==='druid'?4:3),cls+' specializations missing');
 const p=pvp.d.pvp,def=p?.def;
 requireData(p?.ready&&safeTime(p.updatedAt)&&def.level===60&&def.rankBy==='honorable_kills'&&def.grade==='confirmed'&&def.scope==='all'&&def.days===7&&def.topN===300&&def.known===p.total,cls+' PvP dataset changed');
 const ranks=pvp.d.pvpRank?.rows||[];
 const rankers=ranks.map(r=>{
  const mate=p.rankers?.find(x=>x.region===r.region&&x.name===r.name&&x.surname===r.surname&&x.hk===r.hk);
  return {pos:r.pos,name:text(r.name),surname:text(r.surname),region:text(r.region),faction:text(r.faction),hk:r.hk,rank:r.rank,pts:mate?.pts||null};
 });
 out.pvp={url:link(cls,'pvp'),at:p.updatedAt,def,rankers,builds:p.builds.map(b=>build(pvp,b,'pvp',find,trees))};
 requireData(out.pvp.builds.some(b=>b.slots.head)&&rankers.length>0,cls+' incomplete PvP dataset');
 return out
}
// Log only fixed error categories and known class/mode/route labels. Never
// write upstream response text, account data or arbitrary exceptions to logs.
function failureCategory(e){
 if(e?.name==='TimeoutError'||e?.name==='AbortError')return 'timeout';
 if(e?.name==='SyntaxError')return 'invalid-json';
 const msg=typeof e?.message==='string'?e.message:'';
 if(/^HTTP [1-5][0-9]{2}$/.test(msg))return msg;
 if(msg==='fetch failed')return 'network';
 if(msg==='oversize page')return 'page-size';
 if(msg.includes('expected public class data not found'))return 'payload';
 if(msg==='class page scope changed'||msg.includes('incompatible PvE ranker scope'))return 'scope';
 if(msg.includes('incomplete specialization page')||msg.includes('incomplete PvE ranker specs')||msg.includes('specializations missing'))return 'specialization-coverage';
 if(msg.includes('invalid PvE ranker sample'))return 'ranker-sample';
 if(msg.includes('PvE ranker edition changed'))return 'ranker-edition';
 if(msg.includes('missing ranked specialization gear')||msg.includes('missing gear')||msg.includes('incomplete gear')||msg.includes('missing equipment record'))return 'equipment';
 if(msg.includes('incomplete PvP page')||msg.includes('PvP dataset changed')||msg.includes('incomplete PvP dataset'))return 'pvp-validation';
 if(msg.includes('missing tree information')||msg.includes('talent code'))return 'talent';
 return 'validation';
}
export function normalize(pages,{items=[],trees=null}={}){
 let find; const output={};
 try{find=catalog(pages,items)}
 catch(e){console.warn('wythic: catalog',failureCategory(e));throw e}
 for(const cls of new Set(pages.filter(x=>x.mode==='pve').map(x=>x.cls))){
  const [pve,...extra]=pages.filter(x=>x.cls===cls&&x.mode==='pve');
  const pvp=pages.find(x=>x.cls===cls&&x.mode==='pvp');
  requireData(pvp,cls+' missing PvP page');
  try{output[cls]=summarize(pve,pvp,find,trees,extra)}
  catch(e){console.warn('wythic: normalize',cls,failureCategory(e));throw e}
 }
 return output;
}
export async function fetchRosters(read,items,trees){
 const queue=Object.keys(specs).flatMap(cls=>['pve','pvp'].map(mode=>({cls,mode})));
 const docs=[];
 async function worker(){
  while(queue.length){
   const {cls,mode}=queue.shift();
   const url=link(cls,mode==='pve'?entry[cls]:'pvp');
   let route=url.split('/').pop(),stage='download';
   let recheck=false;
   async function download(source){
    route=source.split('/').pop();stage='download';
    const html=await read(recheck?source+'?region=all':source);stage='parse';
    const page=readPage(html,cls,mode);stage='validate';
    if(mode==='pve'){
     if(page.d.roles){
      const groups=Object.values(page.d.roles).flatMap(g=>g.stats?.builds||[]);
      requireData(groups.length===expectedSpecs(cls).length,cls+' incomplete specialization page');
     }else rankerRows(page);
    }else requireData(page.d.pvp?.ready&&page.d.pvp?.builds?.length,cls+' incomplete PvP page');
    return page;
   }
   async function readGroup(){
    let page;
    try{page=await download(url)}
    catch(e){
     if(!e.message.includes('incomplete specialization page'))throw e;
     const backup=specs[cls].map(s=>link(cls,s)).find(p=>p!==url);
     page=await download(backup);
    }
    if(mode==='pve'&&!page.d.roles){
     const group=[page];
     stage='ranked-selection';
     let found=rankedSelection(group);
     for(const spec of expectedSpecs(cls)){
      if(found.has(spec))continue;
      const next=await download(link(cls,spec));
      stage='ranked-selection';
      requireData(next.props.initialSpec===(alias[spec]||spec),cls+' unexpected PvE specialization route');
      group.push(next);
      found=rankedSelection(group);
      requireData(found.has(spec),cls+' missing ranked specialization gear');
     }
     return group;
    }
    return [page];
   }
   try{
    let group;
    try{group=await readGroup()}
    catch(e){
     // Specialist pages can be cached at different times. Re-read the
     // entire class once with an explicit global region. Never combine
     // separate editions or relax the sample/region checks.
     if(mode!=='pve'||!['scope','ranker-edition'].includes(failureCategory(e)))throw e;
     console.warn('wythic: rechecking all regions',cls,failureCategory(e));
     recheck=true;
     group=await readGroup();
    }
    docs.push(...group);
   }catch(e){console.warn('wythic:',cls,mode,route,stage,failureCategory(e));throw e}
  }
 }
 await Promise.all(Array.from({length:5},worker));
 docs.sort((a,b)=>(a.cls+a.mode).localeCompare(b.cls+b.mode));
 const data=normalize(docs,{items,trees});
 requireData(Object.keys(data).length===9,'missing classes');
 return data;
}
