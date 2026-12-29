'use strict';
let daily={},stamp={},catalog,lexicon,bossPeriod={from:'2026-12-09',date:'2026-12-16'};
const archive={},idMap=new Map(),enMap=new Map();
const foldName=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const dataDay=s=>s?new Date(+new Date(s)+8*3600000).toISOString().slice(0,10):'2026-12-26';
const monthDay=s=>dataDay(s).slice(5).replace('-','/');
const pveData=(id=st.id)=>daily[cl(id)]?.pve[id];
const fieldData=()=>daily[cl()]?.pvp;
const fieldSpec=()=>st.id==='druid-guardian'?'druid-feral':st.id;
const fieldBuilds=()=>fieldData()?.builds.filter(x=>x.id===fieldSpec())||[];
const fieldPlayers=()=>catalog.players.filter(x=>x.specId===fieldSpec()).sort((a,b)=>a.rank-b.rank);
const bg={mode:'gear',index:0,player:0,faction:'Alliance'};
const currentField=()=>fieldBuilds()[bg.index]||fieldBuilds()[0];
const currentPlayer=()=>fieldPlayers()[bg.player]||fieldPlayers()[0];
const mainField=()=>st.page===0&&st.tab===5;
const dataStamp=(s,mode='')=>`${mode}${dataDay(s).replaceAll('-','.')}`;
const groupText=q=>q.trees.map(i=>treeData[cl()][i].name).join(' / ');
function dataHint(){
 if(st.page===3)return 'Warcraft Logs';
 if(st.page===1||st.page===0&&st.tab===3)return dataStamp(perf.date,'KAMI Labs · ');
 if(mainField()&&isFieldPlayer())return dataStamp(catalog.sampleDate,'BattlePost · ');
 return dataStamp(mainField()?fieldData()?.at:pveData()?.at,'Wythic · ');
}
const placeNames={'Hyjal Summit':'海加尔峰','The Barrow Deeps':'深穴',"Onyxia's Lair":'奥妮克希亚','Upper Blackrock Spire':'黑石塔上层','Lower Blackrock Spire':'黑石塔下层','Stratholme - Main Gate':'斯坦索姆','Stratholme - Service Entrance':'斯坦索姆',Scholomance:'通灵学院','Blackrock Depths':'黑石深渊','World drop':'世界掉落',Quest:'任务',Tailoring:'裁缝',Leatherworking:'制皮',Blacksmithing:'锻造',Vendor:'商人',Engineering:'工程',Enchanting:'附魔','Seal upgrade':'军衔升级','Honor vendor':'荣誉兑换',Chest:'宝箱'};
function itemFor(q,key){
 const f=foldName(q.en),id=q.id||catalog.aliases[f],choices=(id?idMap.get(id):enMap.get(f))||[];
 const same=choices.filter(z=>z.ilvl===q.ilvl);
 const x=same.find(t=>foldName(t.en)===f)||same[0]||choices[0]||idMap.get(q.candidateIds?.[0])?.[0];
 const uncertain=!id&&(choices.length>1&&same.length!==1||q.candidateIds?.length>1);
 const changed=x&&q.ilvl&&q.ilvl!==x.ilvl;
 const quality={epic:'史诗',rare:'精良',uncommon:'优秀',legendary:'传说',common:'普通'}[q.quality]||x?.quality||'普通';
 const src=placeNames[(q.src||'').split(' · ')[0]]||'';
 const raid=['海加尔峰','深穴','奥妮克希亚'].includes(src);
 const fallback={name:q.name||catalog.translations?.[id]||(Object.hasOwn(catalog.names||{},f)&&catalog.names[f])||q.en,icon:q.icon||'',en:q.en,id:id||null,stats:'',src:src||'来源待核实',state:raid?'raid':'unknown'};
 const y={...(x||fallback),en:q.en||x?.en||'',key,quality,ilvl:q.ilvl||x?.ilvl||null};
 if(changed||uncertain||q.suffix){
   for(const k of ['stats','damage','speed','dps','setName','effect','url','binding','req','id','setBonuses'])delete y[k];
   y.variant=true;if(uncertain&&!q.ilvl)y.ilvl=null;
   if(q.suffix)y.name=y.name.replace(/^.*?之/,'')+'（随机）';
 }
 if(!x||x.state==='unknown'){
  y.src=src||x?.src||'来源待核实';
  if(raid)y.state='raid';
  if(q.rank)y.src+=' · R'+q.rank;
 }
 if(!y.icon&&q.icon)y.icon=q.icon;
 return y
}
// Keep object identity for plan/checklist references. An old choice leaving the
// new top list stays in the plan and in saved lists, never in the new rankings.
function mergeBuild(id,live){
 const d=wear[id],old=d.rows.flatMap(row=>row.items),used=new Set();
 d.pct=live.bases;d.slots=live.slots;d.n=live.n;d.url=live.url;
 d.rows=Object.keys(slots).filter(k=>live.slots[k]).map(k=>{
  const base=live.bases[k];
  const items=[...live.slots[k]].sort((a,b)=>b.pct-a.pct).map((q,i)=>{
   const item=itemFor(q,k);
   const x=old.find(a=>!used.has(a)&&a.key===k&&a.id===q.id&&a.ilvl===q.ilvl&&foldName(a.en)===foldName(q.en))||{...item,identity:makeKey(item)};
   used.add(x);
   return Object.assign(x,{value:k+'|'+i,pct:q.pct,base,key:k})
  });
  items.forEach(x=>{x.rank=1+items.findIndex(y=>y.pct===x.pct);x.tie=items.some(y=>y!==x&&y.pct===x.pct)});
  return {key:k,items,base}
 });
 archive[id]=old.filter(x=>!used.has(x));
 for(const x of archive[id]){x.value=x.key+'|r'+x.ref;x.past=true}
 const all=[...used,...archive[id],...extraItems[id]];
 for(const [identity,z] of Object.entries(saved.retained?.[id]||{})){
  if(!saved.tracked[id]?.[identity]||all.some(y=>y.identity===identity))continue;
  const y=itemFor(z,z.key);
  archive[id].push({...y,identity,past:true,value:y.key+'|s'+archive[id].length,pct:z.pct,recorded:z.recorded})
 }
 const base=b[id],ts=treeData[cl(id)];
 if(live.gif&&/^GIF2\.[a-z]+\.\d+-\d+-\d+$/i.test(live.gif)){
  const digits=live.gif.split('.')[2].split('-');
  const data=ts.map((tree,i)=>tree.nodes.map(node=>[node.name,+digits[i][node.idx]||0,node.max,live.picks?.[node.id]??0]));
  const points=data.map(list=>list.reduce((s,x)=>s+x[1],0));
  if(points.reduce((s,x)=>s+x,0)===51){
    base.code=live.gif;base.url='https://gearinsight.app/fv/t?c='+live.gif;
    base.trees=data.map((arr,i)=>({name:ts[i].name,talents:arr.filter(x=>x[1]).map(x=>x.slice(0,3))}));
    base.points=points.join('/');base.top={...base.top,points:live.pts.join('/'),picks:data.flat(),n:live.n};
  }
 }
}
function installField(data){
 for(const x of [...library.map,...catalog.items]){
  for(const [table,key] of [[idMap,x.id],[enMap,foldName(x.en)]]){
   if(!table.has(key))table.set(key,[]);
   table.get(key).push(x);
  }
 }
 daily=data;
 for(const id of Object.keys(wear)){
  const x=pveData(id);if(x)mergeBuild(id,x)
 }
}
async function feed(read){
 let update=null;
 try{
  const r=await fetch('./ledger.json',{cache:'no-store',signal:AbortSignal.timeout(18000)});
  if(r.ok)update=await r.json()
 }catch{}
 let result=update?.data;
 if(!result||Object.keys(C).some(c=>!result[c]?.pvp?.builds?.length))result=await read('field-sample');
 stamp=update?.checked||{};
 return {data:result,performance:update?.data?.performance,bosses:update?.data?.bosses}
}
function saveDailyChoice(x){
 if(!x||x.past||x.donor)return;
 const keep=(saved.retained??={})[st.id]??={};
 if(!statusOf(x))delete keep[x.identity];
 else keep[x.identity]={id:x.id,key:x.key,en:x.en,ilvl:x.ilvl,pct:x.pct,recorded:dataDay(pveData()?.at)}
}
function archivedDetail(x){
 const tag=statusOf(x);
 modal(slotTitle(x.key)+' · 往期装备',`${itemSlip(x,x.key)}${enchSummary(x)}
 <p class="subnote">这件装备在 ${dataDay(x.recorded)} 的快照中出现，本期未列出。保留原方案和清单状态。</p>
 <div class="actions">${button('track',x.value,tag?'移出清单':'加入清单','quiet')}${button('check',x.value,tag===2?'撤销已获得':'标记已获得','quiet')}${comparisonItems(x,true).length>1?button('planCompare',x.value,'对比装备','quiet'):''}</div>`)
}
