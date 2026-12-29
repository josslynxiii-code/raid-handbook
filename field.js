const enchKey=k=>k==='two-hand'?'mainhand':k;
function enchRow(data,key){
 const k=enchKey(key),e=data?.enchants?.[k];
 if(!e?.entries?.length)return null;
 const entries=e.entries.map(t=>{
  const en=t.name.replace(/^Enchanted:\s*/i,'').trim();
  const item=lexicon.byId[lexicon.bySlot?.[k]?.[en]??lexicon.byName[en]];
  return {...(item||{name:en,effect:'',en}),source:enchantSource(k,t),pct:t.pct,count:t.count}
 });
 return {n:e.n,entries}
}
const targetLabelEnch={held:'副手物品',melee:'近战武器',twoHand:'双手武器',shield:'盾牌',scope:'弓弩枪'};
function applicable(e,x){
 if(!x||!e.target)return true;
 const t=x.type||'';
 if(e.target==='shield')return t.includes('盾');
 if(e.target==='held')return /副手物品|副手持有|副手 · 其它/.test(t);
 if(e.target==='scope')return /弓|弩|枪/.test(t);
 if(e.target==='twoHand')return x.key==='two-hand'||t.includes('双手');
 return !/盾|副手物品|副手持有|副手 · 其它/.test(t)
}
const effectText=e=>[e.name,e.effect].filter(Boolean).join(' · ');
function enchSummary(x,brief=false,build=pveData()){
 if(!build)return '';
 const row=enchRow(build,x.key);
 if(!row)return '';
 const best=row.entries.find(t=>!t.temporary&&applicable(t,x));
 if(!best)return '';
 return `<div class="enchSummary"><span>部位常用附魔</span><strong>${esc(effectText(best))}</strong><b>${best.pct}%</b><span class="enchSource">${esc(best.source)}</span>${brief?'':`<small>${best.note?esc(best.note)+'　':''}${row.n} 人已附魔${x.key==='two-hand'||x.key==='mainhand'?' · 主手含双手':''}</small>`}</div>`
}
function enchDetail(k,build=mainField()?currentField():pveData()){
 const r=enchRow(build,k);if(!r)return;
 const entries=r.entries.map((e,i)=>`<div class="enchChoice"><span>${i+1}</span><div><h3>${esc(e.name)}${e.temporary?' <em>临时</em>':''}</h3>
 <strong>${esc(e.effect)}</strong><div class="enchSource">${esc(e.source)}</div>${e.note?`<p>${esc(e.note)}</p>`:''}<small>${esc(e.en)}</small></div><div><b>${e.pct}%</b>${e.count!=null?`<small>${e.count} 人</small>`:''}</div><i style="width:${e.pct}%"></i></div>`).join('');
 modal(slotTitle(k)+' · '+(mainField()?'战场附魔':'团本附魔'),`<div class="enchHeadline">${mainField()?groupText(build):name()}　${r.n} 人已附魔</div>${entries}
 <p class="subnote">比例以该部位已附魔的角色为分母。${k==='mainhand'?'主手统计包含双手武器。':k==='offhand'?'盾牌、持有物与副手武器的附魔各有限制。':''}临时效果可能与永久附魔并存，合计可能超过 100%。</p>
 <div class="refs">${link(build.url,'Wythic · '+monthDay(build.at))}${link(lexicon.sources[0].url,'附魔配方与效果')}${link(lexicon.sources[1].url,'国服无限图鉴')}</div>`,'enchantDialog')
}
function enchCell(e){
 if(!e)return '<span class="enchCell void"></span>';
 return `<span class="enchCell"><span class="enchInfo"><strong>${esc(e.name)}</strong> ${esc(e.effect)}${e.temporary?' <em>临时</em>':''}</span><b>${e.pct}%</b><span class="enchSource">${esc(e.source)}</span></span>`
}
function enchantTable(data,pvp=false){
 const mainKeys=['head','neck','shoulder','back','chest','wrist','hands','waist','legs','feet','finger','trinket','mainhand','offhand','ranged'];
 const rows=mainKeys.map(k=>{
  const r=enchRow(data,k),label=k==='finger'?'戒指 ×2':k==='trinket'?'饰品 ×2':k==='mainhand'?'主手 / 双手':slotTitle(k);
  if(!r)return `<div class="enchLine absent"><span>${label}</span><small>${k==='offhand'&&!data.slots.offhand?'双手武器占用':pvp?'未公布该部位统计':'暂无该部位记录'}</small></div>`;
  return `<button class="enchLine" ${attr('ench',k)}><span>${label}</span><small>${r.n} 人</small>${enchCell(r.entries[0])}${enchCell(r.entries[1])}<i>${r.entries.length>2?'+'+(r.entries.length-2):''}${ico('right',15)}</i></button>`
 }).join('');
 return `<div class="table enchTable"><div class="enchLine eth"><span>装备部位</span><span>已附魔</span><span>最常用</span><span>次选</span><span></span></div>${rows}</div>`
}
function enchantPage(){
 const x=pveData();
 if(!x)return empty('暂未取得附魔数据');
 return `<section class="factual fieldSection"><div class="toolbar"><div class="left">${button('rateHelp',0,`<i class="dot"></i><b>团本前 ${x.n} 名</b><span>按各部位已附魔人数统计</span>${ico('info',14)}`,'sampleBtn')}</div><div class="right">${button('copyEnch',0,ico('copy',14)+'复制常用附魔','quiet')}</div></div>
 ${enchantTable(x)}<div class="sampleNote"><span>点击部位查看全部备选、来源和适用装备。主手包含双手武器，戒指和饰品各合并两栏。</span>${link(x.url,'Wythic · '+monthDay(x.at))}</div></section>`
}
function copyEnchants(x){
 const list=Object.keys(x.enchants).map(k=>{
  const e=enchRow(x,k)?.entries.find(z=>!z.temporary);
  return e?slotTitle(k)+'　'+effectText(e)+(targetLabelEnch[e.target]?'（'+targetLabelEnch[e.target]+'）':'')+'　'+e.pct+'%　'+e.source:''
 });
 return copy([name()+' · '+(mainField()?'PvP 战场 · '+groupText(x)+' · ':'PvE 团本 · ')+'部位常用附魔 · '+dataDay(x.at),...list.filter(Boolean),'占比按该部位已附魔人数计算。主手包含双手。',x.url].join('\n'))
}
function fieldIntro(){
 const p=fieldData();
 return `<button class="priorities bgRule" ${attr('fieldHelp','')}><span class="prioLabel">战场榜</span><span class="prioLine">${isFieldPlayer()?'美服 · BattlePost 职业战场分榜 · 下线装备快照':`美欧韩 · 各职业荣誉击杀前 ${p.def.topN} · 近 ${p.def.days} 天确认 ${p.def.known} 人`}</span><span class="prioNote">统计口径 ${ico('info',14)}</span></button>`
}
function fieldHelp(){
 const p=fieldData();
 modal('战场配装 · 统计口径',`<article><h3>战场实装与附魔</h3><p>${link(p.url,'Wythic 战场统计')} 从美、欧、韩服 60 级${C[cl()][0]}中按累计荣誉击杀取前 ${p.def.topN} 名。近 ${p.def.days} 天确认战场天赋的有 ${p.def.known} 人，其中 ${p.def.gearKnown} 人有装备记录。排除副本和团本搭配。低于 ${p.def.gearMinBuild} 人的流派不展示整组装备，附魔按各栏已附魔人数统计。野性德鲁伊无法区分猫与熊。</p>
 <p>战场配装与附魔共用所选流派。玩家实装没有逐件附魔记录，附魔页只展示该流派的整体统计。</p>
 <p>选择联盟或部落可切换同一对军装的名称。配对物品的百分比仍按双阵营总数计算，只有单一阵营记录的物品保留原名称。各部位独立统计，不能拼成某位玩家的完整配装。</p>
 <h3>装备获取</h3><p>点击装备可查掉落首领、任务、专业或兑换条件。军衔套装的总价包含精良底装和无畏印记，已有底装时只需补印记。玩家实装按该玩家的阵营显示，主流配装按所选阵营显示。同名装备无法区分版本时，列出两种获取方式。</p>
 <p>${link('https://wow.blizzard.cn/news/24303316/index.html','暴雪 · 军衔与升级')}　${link('https://wowhandbook.com/zh/pvp/vendors/','荣誉商人与价格')}　${link('https://www.wx-wow.com/db-items.html','无限物品图鉴')}　${link('https://wowforeverdb.net/zh-cn/guides/raids','团本兑换')}</p>
 <h3>个人快照</h3><p>${link(fieldPlayers()[0]?.source,'BattlePost 美服战场分榜')} 按胜场和胜率计分。这里选取榜上可核实天赋与装备的 60 级玩家，名次为该职业在采集时的顺序，R 表示角色荣誉军衔。角色页记录最后下线装备，玩家可能换过装。个人快照与战场统计独立，日期见各自页尾。</p>
 <p>${link('https://wythic.com/en/wow-forever/league/pvp','荣誉击杀榜')}　${link('https://battlepost.net/en/about','英雄榜说明')}</p></article>`)
}
function bgPiece(k,i){
 const entry=currentField().slots[k]?.[i];if(!entry)return null;
 const a=fieldSources.paired(entry);
 const selected=bg.faction==='Horde'&&a.horde?a.horde:a;
 const x=fieldSources.piece(selected,k,bg.faction);
 return {...x,pct:a.pct,count:a.count,rank:i+1,source:a,base:currentField().bases[k]}
}
function fieldItemLabel(x){
 return `<span class="fieldItemLabel"><strong class="${grade(x.quality)}">${esc(x.name)}</strong><span class="fieldOrigin">${esc(x.srcShort)}</span></span>`
}
function bgTable(q){
 const both=q.slots['two-hand']&&q.slots.mainhand;
 const rows=Object.keys(slots).filter(k=>q.slots[k]).map(k=>{
  const pair=['finger','trinket'].includes(k),list=q.slots[k];
  const label=slotTitle(k)+(pair?' ×2':'');
  const more=list.length>(pair?5:3);
  const cells=list.slice(0,pair?5:3).map((a,i)=>{
   const x=bgPiece(k,i);
   return `<button class="equip item bgItem" ${attr('bgItem',k+'|'+i)}>${iconFor(x)}${fieldItemLabel(x)}<b class="rateChip">${x.pct}%</b></button>`
  }).join('');
  const sub=q.bases[k]?`<small>${q.bases[k]}%</small>`:pair?'<small>合并统计</small>':'';
  const lock=k==='two-hand'&&!both?`<div class="gearRow occupied"><div class="slot">副手</div><div class="noData">${ico('lock',13)}双手武器占用</div></div>`:'';
  return `<div class="gearRow ${pair?'paired':''}"><div class="slot"><span>${label}${sub}</span></div><div class="itemGrid">${cells}</div><div class="endcell">${more?button('bgItem',k+'|0','+'+(list.length-3),'fold','查看全部'+label):''}</div></div>${lock}`
 }).join('');
 return `<div class="table"><div class="gearRow th"><span>17 个部位</span><div class="itemGrid"><span class="gold">最常穿戴</span><span>第二选择</span><span>第三选择</span></div><span class="endcell">更多</span></div>${rows}</div>`
}
function bgItemDetail(v){
 const [key,index]=v.split('|'),q=currentField(),x=bgPiece(key,+index);
 if(!x)return;
 const alt=x.source.horde?(bg.faction==='Horde'?x.source:x.source.horde):null;
 modal(slotTitle(key)+' · 战场装备',`${itemSlip(x,key)}${enchSummary(x,false,q)}
 <p class="bgEvidence">${groupText(q)}　${x.base?'武器组内':''}穿戴率 <b>${x.pct}%</b>${x.count!=null?' · '+x.count+' 人':''}</p>
 ${alt?`<p class="subnote">阵营对应装备为 ${esc(itemFor(alt,key).name)}。穿戴率按两件合并计算。${x.source.aCount!=null?'联盟 '+x.source.aCount+' 人，部落 '+x.source.hCount+' 人。':''}</p>`:''}
 <h3>同部位战场实装</h3><div class="options">${q.slots[key].map((a,j)=>{
   const y=bgPiece(key,j);
   return button('bgItem',key+'|'+j,iconFor(y)+`<div><strong class="${grade(y.quality)}">${esc(y.name)}</strong><small>${esc(y.acquisition.length===1?y.src:y.srcShort+' · '+y.acquisition[0][1])}</small></div>`+chip(y),j===+index?'focus':'')
 }).join('')}</div>`,'equipmentDialog')
}
function playerPiece(person,k,i=0){
 const en=person.gear[k],lv=person.levels[k],many=Array.isArray(en);
 const raw=many?en[i]:en;
 return raw?fieldSources.piece({en:raw,ilvl:many?lv[i]:lv},k,person.faction):null
}
function personItem(v){
 const [pid,slot]=v.split('|').map(Number),person=fieldPlayers()[pid],k=orderedSlots[slot];
 return {person,x:playerPiece(person,k,k===orderedSlots[slot-1]?1:0)}
}
function playerTable(){
 const list=fieldPlayers();
 const chosen=Array.from({length:Math.min(3,list.length)},(_,j)=>(j+bg.player)%list.length);
 const header=chosen.map(i=>{
  const p=list[i];
  return `<button ${attr('profile',i)}><b>#${p.rank}</b><strong>${esc(p.name)}</strong><small>${esc(p.build)}</small>${ico('right',13)}</button>`
 }).join('');
 const rows=orderedSlots.map((k,j)=>{
  const label=k==='mainhand'?'主手 / 双手':slotTitle(k)+(['finger','trinket'].includes(k)?k===orderedSlots[j-1]?' 2':' 1':'');
  const cells=chosen.map(i=>{
   const val=i+'|'+j,{x}=personItem(val);
   if(!x)return '<div class="playerEmpty">未记录副手</div>';
   return `<button ${attr('personItem',val)} class="equip">${iconFor(x)}${fieldItemLabel(x)}<small>${x.ilvl||''}</small></button>`
  }).join('');
  return `<div class="playerRow"><span>${label}</span>${cells}</div>`
 }).join('');
 return `<div class="table playersTable" style="--people:${chosen.length}"><div class="playerRow phead"><span>17 个部位</span>${header}</div>${rows}</div>`
}
function profile(i){
 const p=fieldPlayers()[+i];
 modal(esc(p.name)+' · 职业榜第 '+p.rank+' 名',`<article><h3>美服 · ${p.faction==='Horde'?'部落':'联盟'} · ${fieldSpec()==='druid-feral'?'野性德鲁伊':name()} · R${p.honorRank}</h3>
 <p>战场分 ${p.score}　${p.games} 场 · ${p.wins} 胜 ${p.losses} 负 · 胜率 ${Math.round(p.wins/p.games*1000)/10}%</p>
 <div class="refs">${button('playerTree',i,ico('tree',16)+'加点 '+p.build,'quiet')}${link(p.url,'角色英雄榜')}${link(p.source,'查看榜单')}</div>
 <p>此处展示 ${monthDay(catalog.sampleDate)} 采集的英雄榜下线快照，可能包含非战场装备。战场分和军衔各自独立。</p></article>`)
}
function fieldTreeBuild(){
 const person=isFieldPlayer(),source=person?currentPlayer():currentField();
 const code=person?source?.code:source?.gif;
 return {code,source,person}
}
function fieldSelector(){
 if(isFieldPlayer()){
   return opt('bgPlayer',bg.player,fieldPlayers().map((p,i)=>[i,'#'+p.rank+' '+p.name+' · '+p.score+' 分']),'切换玩家')
 }
 return opt('bgBuild',bg.index,fieldBuilds().map((x,i)=>[i,groupText(x)+' · '+x.count+' 人']),'战场天赋分组')
}
function fieldTalentPage(){
 const x=fieldTreeBuild(),{person,source:s,code}=x;
 const select=fieldSelector();
 if(!code)return '<section class="fieldTalent"><div class="toolbar">'+select+'</div>'+empty('该流派暂无完整配点','bgMode','查看玩家快照')+'</section>';
 const points=sums(pointMatrix(code)).join(' / ');
 const title=person?'#'+s.rank+' '+esc(s.name):groupText(s);
 const info=person?'战场分 '+s.score+'　'+s.wins+' 胜 '+s.losses+' 负　·　'+monthDay(catalog.sampleDate)+' 下线快照':
    '该流派 '+s.count+' 人'+(s.codeCount!=null?'，其中 '+s.codeCount+' 人采用这套完整加点':'')+'。';
 const detail=person?button('profile',bg.player,'查看战绩 '+ico('right',14),'linkBtn'):link(s.url,'战场样本');
 return `<section class="fieldTalent bgSection"><div class="toolbar">
 <div class="left">${select}${button('reportTab','gear',ico('gear',16)+(person?'查看玩家配装':'查看流派配装'),'linkBtn')}</div>
 <div class="right">${button('code','',ico('copy',15)+'复制配点码','quiet')}${link('https://gearinsight.app/fv/t?c='+codeNow(),'打开天赋树')}</div></div>
 <div class="combatSummary"><strong>${title}</strong><b>${points}</b><span>${info}</span>${detail}</div>
 ${treeView(x)}
 <div class="subnote">${fieldSpec()==='druid-feral'?'野性统计不分猫熊。':''}${person?'展示该玩家的激活天赋。玩家可能在下线前切换过天赋。':'按完整配点的使用人数选择代表方案。点击天赋可查看该流派的单项采用率。'}个人调整只保存在本专精的 PvP 加点中。</div>
 </section>`
}
function fieldTable(){
 const q=currentField(),isPlayer=isFieldPlayer(),isE=bg.mode==='enchant';
 if(!q&&!isPlayer)return '<section class="factual fieldSection bgSection">'+empty('本期没有该专精的战场样本','bgMode','查看玩家快照')+'</section>';
 if(isFieldTalent())return fieldTalentPage();
 const lack=!isPlayer&&(isE?!Object.keys(q.enchants).length:!q.slots.head);
 const selector=fieldSelector();
 const sample=isPlayer?'<span>美服战场分排名</span>':`<span>${isE?'按各部位已附魔人数统计':q.n+' 人有装备记录'}</span>`;
 const side=isPlayer?button('profile',bg.player,'战绩与天赋 '+ico('right',14),'linkBtn'):
   isE?(lack?'':button('copyEnch',0,ico('copy',14)+'复制常用附魔','quiet')):
   opt('bgFaction',bg.faction,[['Alliance','联盟'],['Horde','部落']],'阵营对应装备');
 let info=isPlayer?'下线快照 · 点击装备查来源，点击玩家名查战绩和天赋':isE?'占比按本流派各部位已附魔的人数计算，武器可能同时有临时效果。':'点击装备查看获取详情 · 配对军装合并统计，武器按组内比例。';
 if(fieldSpec()==='druid-feral')info='野性统计不分猫熊 · '+info;
 const t=isPlayer?playerTable():lack?empty('本流派仅确认 '+q.n+' 名角色的装备，未公布'+(isE?'部位附魔':'装备统计'),'bgMode','查看玩家快照'):isE?enchantTable(q,true):bgTable(q);
 return `<section class="factual fieldSection bgSection" style="--row-count:${!isPlayer&&!isE&&q.slots.mainhand&&q.slots['two-hand']?18:17}">
 <div class="toolbar"><div class="left">${selector}${sample}</div><div class="right">${side}</div></div>
 ${t}<div class="sampleNote"><span>${info}</span>${isPlayer?link(currentPlayer().source,'BattlePost · '+monthDay(catalog.sampleDate)):link(q.url,'Wythic · '+monthDay(q.at))}</div></section>`
}
function fieldHits(ids,match){
 const result=[],seen=new Set();
 for(const original of ids){
   const id=original==='druid-guardian'?'druid-feral':original;
   if(seen.has(id))continue;
   seen.add(id);
   const title=id==='druid-feral'?'野性德鲁伊':name(id);
   const base={field:true,id};
   if(match(title)||match(id)||id==='druid-feral'&&(match(name('druid-guardian'))||match(name('druid-feral'))))result.push({...base,title,sub:'打开 PvP 手册',rank:0});
   const people=catalog.players.filter(x=>x.specId===id).sort((a,b)=>a.rank-b.rank);
   for(const [player,p] of people.entries()){
     if(match(p.name))result.push({...base,player,title:p.name,sub:title+' · 美服职业榜第 '+p.rank+' 名 · '+p.score+' 分',rank:0});
   }
   const builds=daily[cl(id)].pvp.builds.filter(x=>x.id===id);
   for(const [i,z] of builds.entries()){
     const group=z.trees.map(k=>treeData[cl(id)][k].name).join('/');
     for(const [key,list] of Object.entries(z.slots)){
       for(const [j,y] of list.entries()){
         const row=fieldSources.paired(y),pair=row.horde?[row,row.horde]:[row];
         for(const [h,item] of pair.entries()){
           const x=fieldSources.piece(item,key,pair.length===2?(h?'Horde':'Alliance'):bg.faction);
           if(match(x.name)||match(x.en)||match(x.src)||match(x.srcShort)||match(slotTitle(key,id))){
             result.push({...base,key,index:i,faction:pair.length===2?(h?'Horde':'Alliance'):bg.faction,item:x,val:key+'|'+j,title:x.name,sub:C[cl(id)][0]+' · '+group+' · '+slotTitle(key,id)+' · '+y.pct+'% · '+x.srcShort,rank:match(x.name)?1:2})
           }
         }
       }
     }
   }
 }
 return result
}
function openFieldHit(m){
 const section=reportSection();
 if(st.id!==m.id)selectID(m.id,5);
 if(m.player!=null){
  bg.player=m.player;openFieldMode('player');profile(m.player)
 }else if(m.val){
  bg.index=m.index;bg.faction=m.faction;openFieldMode('gear');bgItemDetail(m.val)
 }else chooseSection(section,true)
}
function fieldAction(a,v){
 if(a==='ench')enchDetail(v);
 else if(a==='copyEnch')copyEnchants(mainField()?currentField():pveData());
 else if(a==='fieldHelp')fieldHelp();
 else if(a==='playerTree'){bg.player=+v;openFieldMode('playerTree')}
 else if(a==='profile')profile(v);
 else if(a==='bgItem')bgItemDetail(v);
 else if(a==='personItem'){
  const {person,x}=personItem(v);
  if(x)modal(esc(person.name)+' · '+slotTitle(x.key),itemSlip(x,x.key)+`<p class="subnote">个人下线快照 · ${monthDay(catalog.sampleDate)}　${link(person.url,'查看英雄榜')}</p>`)
 }else return false;
 return true
}
