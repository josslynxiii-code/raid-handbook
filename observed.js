
'use strict';
let library,treeData;
const slotTitle=(k,id=st.id)=>k==='ranged'&&['shaman','druid','paladin'].includes(cl(id))?'圣物':slots[k];
const stateNames={raid:'团本',pre:'团前可得',unknown:'来源待核'};
const pctText=x=>x.donor?'补位':x.past?'往期':x.pct+'%';
const chip=x=>`<span class="rateChip" aria-label="${x.base?'组内':'样本'}穿戴率 ${x.pct}%">${x.base?'<i>组内</i>':''}${pctText(x)}</span>`;
const iconFor=(x,size='')=>gameIcon(x.icon,x.name,x.quality,size);
const makeKey=x=>[x.key,x.id,x.ilvl,x.en].join('/');
function indexRecords(){
  for(const [id,d] of Object.entries(wear)){
    d.rows=Object.keys(slots).filter(k=>d.slots[k]).map(k=>{
      const items=d.slots[k].map(y=>({...library.map[y.ref],ref:y.ref,pct:y.pct,key:k,base:d.pct?.[k]})).sort((a,b)=>b.pct-a.pct);
      items.forEach((x,i)=>{
        x.value=k+'|'+i;
        x.rank=items.findIndex(a=>a.pct===x.pct)+1;
        x.tie=items.some(a=>a!==x&&a.pct===x.pct);
        x.identity=makeKey(x)
      });
      return {key:k,items,base:d.pct?.[k]}
    });
    // Only a uniquely matched, manually tracked item can migrate. Legacy choices never affect ranks.
    saved.tracked??={};
    if(!saved.tracked[id]){
      let m=saved.tracked[id]={},list=d.rows.flatMap(r=>r.items);
      const flagged=new Set(Object.keys(saved.done||{}).filter(k=>k.startsWith(id+'/')&&saved.done[k]).map(k=>k.slice(id.length+1)));
      const targets=new Set(Object.entries(saved.picks||{}).filter(([k])=>k.startsWith(id+'/')).map(([,v])=>v));
      for(const x of list)if((flagged.has(x.name)||targets.has(x.name))&&list.filter(y=>x.name===y.name).length===1)m[x.identity]=flagged.has(x.name)?2:1;
    }
  }
}
const statusOf=x=>saved.tracked[st.id][x.identity]||0;
function getRows(id=st.id,pre=st.tab===1&&st.page===0){
  return wear[id].rows.map(r=>({...r,items:r.items.filter(x=>!pre||x.state==='pre')}))
}
const myList=()=>allTracked(st.id).filter(statusOf).map(x=>({now:x,key:x.key,done:statusOf(x)===2}));
function chooseItem(v){
  let [k,i]=v.split('|');
  if(/^[rs]/.test(i))return archive[st.id]?.find(x=>x.value===v);
  if(i?.startsWith('e'))return extraItems[st.id]?.find(x=>x.value===v);
  return wear[st.id].rows.find(a=>a.key===k)?.items[+i]
}
function updateItem(action,v,keepOpen=false){
 const x=chooseItem(v);if(!x)return;
 const before=statusOf(x),after=action==='track'?(before?0:1):(before===2?1:2);
 const m=saved.tracked[st.id];if(after)m[x.identity]=after;else delete m[x.identity];
 saveDailyChoice(x);persist();
 if(keepOpen)return;
 if(panel.open)panel.close();
 toast((after===0?'已移出清单':after===2?'已标记获得':before===2?'已撤销获得标记':'已加入清单')+' · '+x.name)
}
function sourceText(x){
 return (x.state==='raid'?'团本 · ':x.state==='unknown'?'待核 · ':'')+(x.src||'获取方式待核实')
}
function rateHelp(){
 const d=wear[st.id];
 modal('穿戴率怎么算',`<article><h3>${name()} · ${d.n} 名角色</h3>
 <p>${link(d.url,'Wythic 专精统计')} 汇总美服、欧服和韩服近 14 天的团本排名。每名角色只取最近一次击杀的装备，跨团本合并。团本记录截至 ${dataDay(pveData()?.at)}。附魔占比使用该部位已附魔人数作分母，包含护甲片和秘药。</p>
 <p>普通部位显示穿这件装备的角色占比。两枚戒指和两件饰品分别合并统计，各部位合计可能超过 100%。主手、副手和双手若有分组，百分比按用该武器配置的角色计算。</p>
 <h3>为什么有的部位不到三件</h3><p>本次收录的公开统计每个部位最多五件。团前视图只保留其中能确认无需个人进团就能取得、且非团本直接掉落的物品，分母保持不变。没公开的装备无法确定穿戴率。</p>
 <h3>能从数据看出什么</h3><p>这里能看出上榜玩家在团本里还穿哪些装备。无法还原他们首次进团时的穿戴，也无法从单件比例推断整套搭配、装备强度或提升幅度。</p>
 <p>此处使用分部位汇总。若要查看上榜玩家的逐人明细，请打开PVE 下的「WCL」。装备资料库只用于核对物品、图标、属性及获取条件。</p></article>`)
}
// Show the location rather than cutting through a boss or quest name.
function sourceLabel(x) {
 const text=x.src||'来源待核实';
 const area=text.split(' · ')[0].split(' / ')[0].replace('奥妮克希亚的巢穴','奥妮克希亚').replace('厄运之槌：','厄运').replace('厄运之槌图书馆','厄运图书馆').replace('斯坦索姆：','斯坦');
 return `<span class="sourceName"><span class="sourceFull">${esc(text)}</span><span class="sourceArea" data-len="${area.length}">${esc(area)}</span></span>`
}
function renderCell(x,pre){
 const status=statusOf(x),tag=status===2?'已获得':status===1?'清单':'';
 return `<button ${attr('detail',x.value)} class="item equip ${status===2?'collected':''}" aria-label="${esc(x.name+' '+(x.base?'组内 ':'')+pctText(x)+' '+stateNames[x.state])}">
 ${iconFor(x)}<span class="cellCopy"><span class="cellTitle"><strong class="${grade(x.quality)}">${esc(x.name)}</strong>${chip(x)}</span>
 <small>${tag?`<em>${tag}</em>`:''}${!pre&&x.state!=='pre'?`<em class="tag-${x.state}">${x.state==='raid'?'团本':'待核'}</em>`:''}${sourceLabel(x)}</small></span></button>`
}
function gear(pre=false){
 const d=wear[st.id],rows=getRows(st.id,pre);
 const all=[...new Set(rows.flatMap(r=>r.items.map(x=>group(x.src))))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'zh-CN'));
 const filtered=st.source!=='全部来源',filter=opt('source',st.source,['全部来源',...all].map(s=>[s,s]),'按获取来源筛选','filter');
 const n=rows.reduce((s,r)=>s+r.items.filter(x=>!filtered||group(x.src)===st.source).length,0);
 // Two rings and two trinkets are pooled in the source. Keep one shared
 // ranking per pair and use both physical rows for its five candidates.
 const bothWeapons=!!d.slots['two-hand']&&!!d.slots.mainhand;
 const doubleOnly=!!d.slots['two-hand']&&!d.slots.mainhand;
 const body=rows.map(r=>{
   const k=r.key,slot=slotTitle(k),list=r.items.filter(x=>!filtered||group(x.src)===st.source);
   if(!list.length&&filtered)return '';
   const pair=k==='finger'||k==='trinket';
   const sub=r.base?`${r.base}%`:pair?'合并统计':'';
   const show=st.expand||st.expanded[k],extra=list.length>3;
   let cells=list.slice(0,show||pair?5:3).map(x=>renderCell(x,pre)).join('');
   if(!list.length){
     let count=d.slots[k].length;
     cells=`<div class="noData">${count?`公开的 ${count} 件装备中，没有确认团前可得的物品。`+button('whole',k,'查看该部位实装','inlineBtn'):'该武器组人数过少，来源未公布单件数据。'}</div>`
   }
   const lock=k==='two-hand'&&doubleOnly&&!filtered?`<div class="gearRow occupied"><div class="slot">副手</div><div class="noData">${ico('lock',13)} 双手武器占用</div></div>`:'';
   return `<div class="gearRow ${pair?'paired ':''}${extra&&show?'openRow':''}" id="row-${k}"><div class="slot"><span>${slot}${pair?' ×2':''}${sub?`<small ${r.base?'title="使用该武器配置的角色占比"':''}>${sub}</small>`:''}</span></div><div class="itemGrid">${cells}</div><div class="endcell">${extra&&!st.expand?button('expand',k,show?ico('down',15):'+'+(list.length-3),'fold',(show?'收起':'展开')+slot+'实装') :''}</div></div>${lock}`
 }).join('');
 const msg=pre?'从实战穿戴中筛出团前可得的物品，保留原始穿戴率。':'按穿戴率从高到低排列，比例相同则并列。';
 const legend=`<button ${attr('rateHelp','')} class="sampleBtn"><i class="dot"></i><b>专精前 ${d.n} 名</b><span>美欧韩 · 近 14 天 · 跨团本</span>${ico('info',15)}</button>`;
 return `<section class="gearSection factual" style="--row-count:${bothWeapons?18:17}">${gearRange()}
 <div class="toolbar"><div class="left">${pre?button('prepCatalog','',ico('back',15)+'返回三套配装','linkBtn'):''}${legend}</div><div class="right">${filter}${button('showAll','',`<i class="switch ${st.expand?'yes':''}"></i>${st.expand?'收起全部':'展开全部'}`,'showAll')}</div></div>
 <div class="sampleNote"><span>${st.expand&&!pre?'按穿戴率降序排列，已展示所有公开条目。':msg}${st.id==='warrior-protection'?' 防战按伤害上榜。':''}</span>${link(d.url,'Wythic · '+monthDay(pveData()?.at)+' 快照')}</div>
 <div class="table"><div class="gearRow th"><span>${filtered?'部位':'17 个部位'}</span><div class="itemGrid"><span class="gold">${ico('chart',14)}${pre?'团前可得':'实战穿戴'} · ${n} 项</span><span>按穿戴率降序</span><span>每部位最多 5 件</span></div><span class="endcell">更多</span></div>
 ${body||empty('此来源暂无公开记录','clear','查看全部')}</div>
 <div class="subnote">戒指、饰品各合并两栏。武器栏显示配置使用率，装备按组内穿戴率排序。${pre?'这里只能看到实战中仍在使用的团前装备，无法还原首次进团的整套配装。':'悬停查看来源及属性，点击可对比装备或加入清单。'}</div></section>`
}
function compareText(x){
 if(x.past)return '往期 · '+monthDay(x.recorded);
 return `${x.tie?'并列':''}第 ${x.rank} · ${x.base?'组内':''}穿戴率 ${pctText(x)}`
}
// Search results may point outside the current plan. Keep the caller's
// view intact when displaying the observed ranking for such an item.
function comparisonItems(x,fromPlan=false){
 const pool=wear[st.id].rows.find(t=>t.key===x.key)?.items||[];
 if(fromPlan){
   const chosen=plans[st.id].rows.flat().filter(t=>t.key===x.key);
   return [...new Set([...chosen,...pool.filter(t=>t.state==='pre')])]
 }
 return st.page===0&&st.tab===1&&browsePre&&x.state==='pre'?pool.filter(t=>t.state==='pre'):pool
}
const acquisition=x=>`<div class="acquire"><b>${stateNames[x.state]}</b>${esc(x.reason||'')}</div>`;
function detail(v,origin=''){
 const x=chooseItem(v);if(!x)return;
 if(x.past)return archivedDetail(x);
 if(x.donor||(st.page===0&&st.tab===1&&!browsePre&&origin!=='observed'))return planDetail(x);
 const k=x.key,n=slotTitle(k),d=wear[st.id],list=comparisonItems(x);
 const basis=x.base?`使用这一武器配置的角色占 ${x.base}%，单件按组内统计`:`${d.n} 名上榜角色${k==='finger'||k==='trinket'?' · 两个栏位合并':''}`;
 const active=statusOf(x);
 modal(n+' · 装备详情',`<div class="compareGrid"><div>${itemSlip(x,k)}${enchSummary(x)}${acquisition(x)}</div></div>
 <div class="rates"><div><div>${link(d.url,'快照中'+n+(x.tie?'并列':'')+'第 '+x.rank)}<strong>${x.base?'组内 ':''}${pctText(x)}</strong></div><i class="bar"><i style="width:${x.pct}%"></i></i><small>${basis}</small></div></div>
 <div class="actions">${button('track',v,ico(active?'close':'list',16)+(active?'移出清单':'加入清单'),active?'quiet':'primary')}${button('check',v,ico('check',16)+(active===2?'撤销已获得':'标记已获得'),active?'primary':'quiet')}
 ${list.length>1?button('compare',v,ico('chart',16)+'对比装备','quiet'):''}${button('copyName',x.name,ico('copy',15)+'复制名称','quiet')}</div>
 <h3>${st.tab===1&&st.page===0&&browsePre&&x.state==='pre'?'团前可得':'同部位实装'} <span class="muted">${x.base?'组内穿戴率':'穿戴率'}</span></h3>
 <div class="options">${list.map(a=>button('observed',a.value,`${iconFor(a)}<div><strong class="${grade(a.quality)}">${esc(a.name)}</strong>${statusOf(a)?'<em>清单</em>':''}<small>${esc(sourceText(a))}</small></div>${chip(a)}`,a===x?'focus':'')).join('')}</div>`,'equipmentDialog')
}
function comparisonCard(x,base,fromPlan){
 const info=x.donor?name(x.donor)+' · 补位':compareText(x);
 const savedLabel=statusOf(x)===2?'已获得':statusOf(x)?'已加入清单':'';
 return `<div class="compareLabel"><b>${base?'基准装备':'对比装备'}</b><span>${esc(info)}</span></div>
 ${itemSlip(x,x.key)}${enchSummary(x)}${acquisition(x)}
 <div class="pairActions">${button(fromPlan?'detail':'observed',x.value,ico('info',15)+'查看详情','quiet')}
 ${savedLabel?`<span>${ico('check',14)} ${savedLabel}</span>`:button('pairAdd',x.value,ico('list',15)+'加入清单','quiet')}</div>`
}
function compareEquipment(v,fromPlan=false){
 const x=chooseItem(v);if(!x)return;
 const pool=comparisonItems(x,fromPlan).filter(y=>y!==x);
 const other=pool.find(y=>statusOf(y))||pool[0];if(!other)return;
 const action=fromPlan?'detail':'observed';
 const select=`<label class="select compareSelect"><select id="pairChoice" aria-label="更换对比装备">${pool.map(y=>`<option value="${esc(y.value)}" ${y===other?'selected':''}>${esc(y.name)} · ${trackLabel(y)}</option>`).join('')}</select>${ico('down',14)}</label>`;
 modal(slotTitle(x.key)+' · 装备对比',`
 <div class="pairControls" data-planned="${fromPlan}">
 ${button(action,v,ico('back',15)+'返回详情','linkBtn')}
 <div class="pairChoices">${pool.length>1?button('pairPick','prev',ico('back',16),'quiet','上一件'):''}${select}${pool.length>1?button('pairPick','next',ico('back',16),'quiet','下一件'):''}</div>
 </div>
 <div class="compareGrid"><div>${comparisonCard(x,true,fromPlan)}</div>
 <div id="compareCandidate" aria-live="polite">${comparisonCard(other,false,fromPlan)}</div></div>`,'wide compare')
}
function switchComparison(direction){
 const el=$('#pairChoice');
 if(!el)return;
 if(direction)el.selectedIndex=(el.selectedIndex+(direction==='prev'?-1:1)+el.length)%el.length;
 const x=chooseItem(el.value);
 if(x)$('#compareCandidate').innerHTML=comparisonCard(x,false,$('.pairControls').dataset.planned==='true');
 // In the stacked layout keep the lower card in view as the selection changes.
 if(innerWidth>650)panel.querySelector('.dialogBody').scrollTop=0
}
