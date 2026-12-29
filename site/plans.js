'use strict';
let plans={},extraItems={},planIndex=0,onlyChanges=false,browsePre=false,demoChoice=false;
function openPlanDefaults(){
 if(st.id===demoId&&!demoChoice&&!custom&&st.theme==='total'&&st.talent===0){st.theme='prep';demoChoice=true}
}
const orderedSlots=['head','neck','shoulder','back','chest','wrist','hands','waist','legs','feet','finger','finger','trinket','trinket','mainhand','offhand','ranged'];
function installPlans(){
 extraItems={};
 for(const [id,d] of Object.entries(plans)){
  const refs=new Map();
  for(const r of wear[id].rows)for(const x of r.items)refs.set(x.key+":"+x.ref,x);
  extraItems[id]=[];
  for(const [ref,[key,donor]] of Object.entries(d.extra)){
   const x={...library.map[+ref],ref:+ref,key,donor,value:key+'|e'+ref};
   x.identity=makeKey(x);
   if(x.state!=='pre'||!wear[donor].slots[key]?.some(z=>z.ref===x.ref))throw Error('未找到补位实装');
   refs.set(x.key+":"+x.ref,x);extraItems[id].push(x)
  }
  d.rows=d.sets.map((arr,j)=>arr.map((r,k)=>{
   const x=refs.get(d.keys[j][k]+":"+r);
   if(!x||x.state!=='pre')throw Error('团前装备不匹配');
   return x
  }))
 }
}
const planNames=(id=st.id)=>['实装优先','少用制造',role(id)==='tank'?'生存优先':role(id)==='healer'?'续航优先':'少刷长线'];
const allTracked=id=>[...wear[id].rows.flatMap(r=>r.items),...(archive[id]||[]),...(extraItems[id]||[])];
const trackLabel=x=>x.donor?'补位 · '+name(x.donor):(x.base?'组内 ':'')+pctText(x);
const crafting=x=>/制皮|锻造|裁缝|工程|附魔|暗月|拍卖行|世界掉落/.test(x.src);
const longSource=x=>/T0.5|战场|雷亚尔|暗月|声望|战歌峡谷|奥特兰克/.test(x.src);
const itemHit=x=>Number(x.stats.match(/(?:^| · )命中 \+([\d.]+)%/)?.[1]||0);
const sumVal=(arr,fn)=>prec1(arr.reduce((n,x)=>n+fn(x),0));
function planStats(items,a){
 const numbers={};
 const bonuses={};
 for(const x of items){
  if(x.setName)bonuses[x.setName]=(bonuses[x.setName]||0)+1;
  for(const term of x.stats.split(' · ')){
   const m=term.match(/^(?:词缀 )?([^+]+?) \+?(\d+(?:\.\d+)?)(?:%|～\d+)?$/);
   if(!m)continue;
   const k=m[1].replaceAll(' ','');
   numbers[k]=prec1((numbers[k]||0)+Number(m[2]))
  }
 }
 function stat(...keys){return sumVal(keys,k=>numbers[k]||0)}
 const devil=bonuses['魔暴龙护甲']===2?2:0,bone=bonuses['亡者之骨']>=2?3:0;
 const hit=sumVal(items,itemHit),gear=prec1(hit+devil);
 const attack=prec1(a.bonus+gear),miss=prec1(Math.max(0,a.cap-attack));
 const def=stat('防御','防御等级')+bone;
 const ranged=a.secondary==null?null:prec1(gear+a.secondary);
 const armor=stat('护甲','额外护甲'), stamina=stat('耐力'),intel=stat('智力'),spirit=stat('精神');
 const power=stat('法强','法术强度','法伤与治疗','法伤'),heal=stat('治疗','法强','法伤与治疗','法术强度');
 const crit=stat('暴击',a.spell||a.isHeal?'法术暴击':'近战及远程暴击');
 const mp=stat('每5秒回蓝'),agi=stat('敏捷'),strength=stat('力量');
 const raw=[['耐力',stamina],['护甲',armor],['力量',strength],['敏捷',agi],['智力',intel],['精神',spirit],['暴击',pc(crit)],['攻强',stat('攻强','攻击强度')],['通用法伤',power],['法术治疗',heal],['五秒回蓝',mp],['防御技能',def],['格挡值',stat('格挡值','基础格挡')],['格挡率',pc(stat('格挡率'))],['躲闪',pc(stat('躲闪'))],['招架',pc(stat('招架'))],['法术穿透',stat('法术穿透')],['宠物护甲',pc(stat('宠物护甲值'))],['宠物生命',pc(stat('宠物生命值上限'))],['暗影法伤',stat('暗影法伤')],['冰霜法伤',stat('冰霜法伤')],['火焰法伤',stat('火焰法伤')]];
 const critBonus=crit?['暴击',pc(crit)]:['耐力',stamina];
 const summary=a.isHeal?[['治疗',heal],['智力',intel],['精神',spirit],['五秒回蓝',mp]]:
  a.tank?[['耐力',stamina],['护甲',armor],['防御',def]]:
  a.spell?[['通用法伤',power],['智力',intel],critBonus]:
  ['warrior','paladin','shaman'].includes(cl(a.id))?[['力量',strength],critBonus,[cl(a.id)==='warrior'?'敏捷':'法伤',cl(a.id)==='warrior'?agi:power]]:
  [['敏捷',agi],critBonus,['攻强',stat('攻强','攻击强度')]];
 return {hit,devil,gear,attack,miss,ranged,def,bone,defense:300+a.defense+def,bonuses,raw,summary,mp,heal,stamina,
  crafts:items.filter(crafting).length,slow:items.filter(longSource).length,extra:items.filter(x=>x.donor).length}
}
function gearLine(plan){
 const on=k=>plan.filter(x=>x.key===k);
 return orderedSlots.map((k,i)=>on(k)[k===orderedSlots[i-1]?1:0]||(k==='mainhand'?on('two-hand')[0]:null))
}
const targetLabel=(a,z)=>a.isHeal?'治疗 +'+z.heal:pc(z.attack)+' / '+pc(a.cap);
function reportPlan(j){
 const a=currentReq(),items=plans[st.id].rows[j],s=planStats(items,a);
 const statGrid=arr=>`<div class="numbers">${arr.map(([n,x])=>`<div><small>${n}</small><strong>${x}</strong></div>`).join('')}</div>`;
 const lines=items.filter(x=>itemHit(x)).map(x=>`<div><span>${esc(x.name)}</span><b>+${pc(itemHit(x))}</b></div>`).join('');
 const sets=Object.entries(s.bonuses).filter(([,v])=>v>=2).map(([n,v])=>{
  const ds=items.find(x=>x.setName===n&&x.setBonuses)?.setBonuses||[];
  return `<p><b>${esc(n)} · ${v} 件</b>${ds.filter(t=>parseInt(t)<=v).map(t=>`<br>${esc(t)}`).join('')}</p>`
 }).join('');
 const other=s.ranged!=null?`<p>${secondaryName(st.id)}命中 ${pc(s.ranged)} / 17% · ${s.ranged>=17?'已达标':'差 '+pc(17-s.ranged)}</p>`:'';
 modal(planNames()[j]+' · 属性明细',`<article class="planReport">
 <div class="eyebrow">${name()}　/　${items.length} 件${s.extra?'　/　'+s.extra+' 件跨专精补位':''}</div>
 ${a.isHeal?'<h3>常驻治疗与续航</h3><p>治疗无需进攻命中。五秒回蓝只相加装备上的固定数值。</p>':
 `<h3>${a.label} ${targetLabel(a,s)} · ${s.miss?'差 '+pc(s.miss):'已达标'}</h3>
 <div class="contrib">${lines}${s.devil?'<div><span>魔暴龙护甲 · 2 件</span><b>+2%</b></div>':''}
 <div><span>装备与套装</span><b>${pc(s.gear)}</b></div><div><span>天赋${a.talent?' · '+a.talent+' '+a.pts+' 点':''}</span><b>+${pc(a.bonus)}</b></div></div>${other}`}
 ${a.tank?`<h3>防御技能 ${s.defense} / 440</h3><p>基础 300 + 天赋 ${a.defense} + 装备 ${s.def-s.bone}${s.bone?' + 亡者之骨 3':''}。${defState(s)}。</p>`:''}
 <h3>装备常驻词条</h3>${statGrid(s.raw.filter(([,v])=>v&&v!=='0%'))}
 <p>不含角色基础属性、属性换算、附魔或临时效果。随机词缀按列出的低值计算。命中与防御已计入已核实的套装加成，其他套装效果单列。</p>
 ${sets?'<h3>套装效果</h3>'+sets:''}
 ${reqDescription(a)}
 </article>`)
}
function defState(s){
 return s.defense>=440?'已达到纯防御免爆参考值':'距纯防御免爆差 '+(440-s.defense)+' 点'
}
function prepCell(x,same,j){
 const active=j===planIndex?' activeSet':'';
 if(!x)return `<div class="lockedCell${active}">${ico('lock',15)} 双手武器占用</div>`;
 const status=statusOf(x),extra=x.donor,hit=itemHit(x);
 return `<button class="planItem equip${active}${status===2?' collected':''}" ${attr('detail',x.value)}>
 ${iconFor(x)}<span class="piText"><strong class="${grade(x.quality)}">${esc(x.name)}</strong>
 <small>${sourceLabel(x)}</small>
 ${extra?`<em title="${name(x.donor)}补位">补位<span> · ${name(x.donor)}</span></em>`:''}</span>
 <span class="piEnd">${status?`<i>${status===2?'已获得':'清单'}</i>`:''}${!extra?chip(x):''}${hit?`<small>命中 +${pc(hit)}</small>`:''}</span></button>`
}
function prepView(){
 const a=currentReq(),rows=plans[st.id].rows,titles=planNames(),table=rows.map(gearLine);
 const selected=rows[planIndex],sums=rows.map(xs=>planStats(xs,a)),z=sums[planIndex];
 const cards=rows.map((xs,j)=>{
  const s=sums[j],on=j===planIndex;
  const sub=j===0?'优先本专精高穿戴率装备':j===1?'制造、交易及暗月 '+s.crafts+' 件':a.tank?'侧重耐力、护甲和防御':a.isHeal?'侧重回蓝、智力和精神':'套装升级、兑换及声望等 '+s.slow+' 件';
  return `<button class="planCard${on?' chosenPlan':''}" ${attr('planPick',j)} aria-pressed="${on}">
  <span class="pcTitle"><i>0${j+1}</i><strong>${titles[j]}</strong>${on?ico('check',17):''}</span><span class="pcSummary">${sub}</span>
  <span class="pcResult ${s.miss?'need':''}">${a.isHeal?'':a.label+' '}${targetLabel(a,s)} <b>${a.isHeal?'':s.miss?'差 '+pc(s.miss):'达标'}</b></span>
  <span class="pcStats">${s.summary.slice(a.isHeal?1:0).map(([k,v])=>`<span>${k} +${v}</span>`).join('')}</span>
  </button>`
 }).join('');
 const rowsHTML=orderedSlots.map((key,i)=>{
  const cells=table.map(cs=>cs[i]);
  // A two-hander occupies the off-hand slot too, even when all three sets use one.
  const same=new Set(cells.map(x=>x?.identity)).size===1;
  if(same&&onlyChanges)return '';
  const label=key==='mainhand'?(cells.every(x=>x?.key==='two-hand')?'双手':cells.some(x=>x?.key==='two-hand')?'主手 / 双手':'主手'):slotTitle(key);
  return `<div class="planRow${same?' identical':''}"><span class="planSlot">${label}${['finger','trinket'].includes(key)?(orderedSlots[i-1]===key?' 2':' 1'):''}</span>${cells.map((x,j)=>prepCell(x,same,j)).join('')}</div>`
 }).join('');
 const details=a.isHeal?`治疗 +${z.heal} · 每 5 秒回蓝 +${z.mp}`:`装备 ${pc(z.hit)}${z.devil?' + 套装 2%':''} + 天赋 ${pc(a.bonus)} = <b class="${z.miss?'need':''}">${pc(z.attack)}</b>`;
 const ctx=custom?'我的加点':st.theme==='prep'?'团前调整':st.theme==='total'&&st.talent===0?'综合配点':'首领配点';
 const no=selected.filter(x=>!statusOf(x)).length;
 return `<section class="preArea">${gearRange()}
 <div class="preIntro"><span>三套方案保留原有搭配。百分比为本期穿戴率，「往期」表示本期未列出。</span></div>
 ${a.id===demoId?`<div class="demoAdvice"><span>综合配点的镇压仅 1 点。三套按镇压 5 点设计，切换可核对差距。</span>${button('demoSwap','',st.theme==='prep'&&!custom?'切回综合配点':'使用团前配点 5 / 31 / 15','quiet')}</div>`:''}
 <div class="planCards">${cards}</div>
 <div class="setReadout"><div class="planLine"><strong>${titles[planIndex]}</strong><span>${details}</span>${button('report',planIndex,'属性明细 '+ico('info',14),'linkBtn')}${button('viewTalents','',ctx+' '+sumsForCode(a.code),'linkBtn')}</div>
 ${a.tank?`<div class="secondaryGoal">防御技能 ${z.defense} / 440　·　${defState(z)}</div>`:''}
 ${z.ranged!=null?`<div class="secondaryGoal">${secondaryName(st.id)}命中 ${pc(z.ranged)} / 17% · ${z.ranged>=17?'达标':'还差 '+pc(17-z.ranged)+'，与近战分开计算'}</div>`:''}
 ${z.extra?`<div class="secondaryGoal">${z.extra} 件从其他专精的团前实装补位，单列原专精，不计本专精穿戴率。</div>`:''}</div>
 <div class="planToolbar">
 <div class="planTools">
 ${button('planDiff','',`<i class="switch ${onlyChanges?'yes':''}"></i>只看差异`,'showAll')}
 ${button('prepCatalog','',ico('filter',15)+'按部位筛选','linkBtn')}
 ${button('report',planIndex,ico('info',14)+'属性明细','linkBtn quickReport')}
 ${a.id===demoId?button('demoSwap','',st.theme==='prep'&&!custom?'切回综合配点':'使用团前配点','linkBtn quickReport'):''}
 </div>
 <div class="planTools">${button('copyPlan','',ico('copy',15)+'复制整套','quiet')}${button('trackPlan','',ico('list',15)+(no?'整套加入清单':'查看收集清单'),'primary')}</div></div>
 <div class="planTable"><div class="planRow planHead"><span>${onlyChanges?'部位':'17 个部位'}</span>${titles.map((t,j)=>button('planPick',j,`<b>${j===planIndex?ico('check',14):''}${t}</b><span class="headGoal${sums[j].miss?' need':''}">${a.isHeal?'':a.label+' '}${targetLabel(a,sums[j])}</span><small>${rows[j].length} 件</small>`,j===planIndex?'activeSet':'')).join('')}</div>${rowsHTML}</div>
 <div class="subnote">同一件装备可以出现在不同方案里。双手武器占用两栏，戒指和饰品各选两件。切换方案后可复制整套或追加到个人清单，保留已有进度。</div></section>`
}
function sumsForCode(code){return sums(pointMatrix(code)).join('/')}
function planDetail(x){
 const r=plans[st.id].rows,slot=x.key,titles=planNames();
 const pieces=[...new Set(r.flat().filter(t=>t.key===slot))];
 const active=statusOf(x);
 const note=x.donor?`<p>补位来源　${link(wear[x.donor].url,name(x.donor)+' · 前100实装')}</p><p>该物品未在当前专精的公开列表中列出，不推算穿戴率。</p>`:
  `<p>${link(wear[st.id].url,name()+' · 前100实装')}　${trackLabel(x)}${x.base?'（按武器组统计）':''}</p>`;
 modal(slotTitle(slot)+' · 团前装备',`${itemSlip(x,slot)}${enchSummary(x)}<div class="acquire"><b>团前可得</b>${esc(x.reason||'')}</div>
 <article>${note}</article>
 <div class="actions">${button('track',x.value,ico(active?'close':'list',16)+(active?'移出清单':'加入清单'),active?'quiet':'primary')}${button('check',x.value,ico('check',16)+(active===2?'撤销已获得':'标记已获得'),'quiet')}${comparisonItems(x,true).length>1?button('planCompare',x.value,ico('chart',16)+'对比装备','quiet'):''}${button('copyName',x.name,ico('copy',15)+'复制名称','quiet')}</div>
 <h3>三套方案中的${slotTitle(slot)}</h3>
 <div class="options">${pieces.map(y=>button('detail',y.value,iconFor(y)+`<div><strong class="${grade(y.quality)}">${esc(y.name)}</strong><small>${titles.filter((_,j)=>r[j].includes(y)).join(' · ')}</small></div>`+(y.donor?'补位':chip(y)),y===x?'focus':'')).join('')}</div>`,'equipmentDialog')
}
function handlePlans(a,v){
 if(a==='rules'){showRules();return true}
 if(a==='report'){reportPlan(+v);return true}
 if(a==='planPick')planIndex=+v;
 else if(a==='planDiff')onlyChanges=!onlyChanges;
 else if(a==='prepCatalog'){browsePre=!browsePre;st.expand=false;st.source='全部来源';st.expanded={}}
 else if(a==='viewTalents'||a==='viewPlans'){if(panel.open)panel.close();st.page=0;st.expand=false;st.expanded={};st.tab=a==='viewTalents'?2:1;browsePre=false;if(st.tab===1)openPlanDefaults()}
 else if(a==='demoSwap'&&st.id===demoId){demoChoice=true;st.theme=st.theme==='prep'&&!custom?'total':'prep';st.talent=0;resetTree()}
 else if(a==='copyPlan'||a==='trackPlan'){
  const xs=plans[st.id].rows[planIndex],label=name()+' · '+planNames()[planIndex];
  if(a==='copyPlan'){
   const q=currentReq(),z=planStats(xs,q);
   const sub=q.tank?['防御技能 '+z.defense+' / 440']:[];if(z.ranged!=null)sub.push(secondaryName(st.id)+'命中 '+pc(z.ranged)+' / 17%');
   copy([label+' · '+sumsForCode(q.code),q.isHeal?'治疗 +'+z.heal:q.label+' '+targetLabel(q,z),...sub,...xs.map(x=>slotTitle(x.key)+'　'+x.name+'　'+x.src+(x.donor?'（'+name(x.donor)+'补位）':''))].join('\n'));return true
  }
  let n=0;for(const x of xs)if(!statusOf(x)){saved.tracked[st.id][x.identity]=1;saveDailyChoice(x);n++}
  if(!n){st.page=2;st.hide=false}else{persist();toast('新增 '+n+' 件，已保留原有清单与进度')}
 }else return false;
 render(a==='viewTalents'||a==='viewPlans'||a==='prepCatalog'||st.page===2);return true
}
function prePage(){
 return browsePre?gear(true):prepView()
}

