
'use strict';
const $=s=>document.querySelector(s), root=$('#app'), panel=$('#panel');
const art = {book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',chart:'M4 20h16 M5 16V9h3v7zm6 0V4h3v12zm6 0v-5h3v5z',list:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',user:'M5 21v-2a7 6 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',shield:'M12 2c3 2 6 3 9 3v6q0 6-9 11-9-5-9-11V5q5 0 9-3Z M12 6v11',sword:'m4 20 5-5m-4-3 7 7M7 13 17 3l4-1-1 5-10 10M3 19l2 2',heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',gear:'M8 3H6L1 8l3 4 3-2v11h10V10l3 2 3-4-5-5h-2c-1 5-7 5-8 0Z',tree:'M9 2h6v6H9zm3 6v4m-7 4v-4h14v4m-17 0h6v6H2zm14 0h6v6h-6z',crown:'m2 6 5 5 5-8 5 8 5-5-3 11H5zm4 15h12',check:'m5 12 4 4 10-10',right:'m9 5 7 7-7 7',down:'m6 9 6 6 6-6',copy:'M9 9h12v12H9zM15 6V3H3v12h3',close:'M5 5l14 14M19 5 5 19',filter:'M3 5h18l-7 8v6l-4 2v-8z',link:'M14 3h7v7m0-7L10 14m0-9H4v15h15v-6',pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',star:'m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',back:'m10 5-7 7 7 7m-7-7h18',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',menu:'M3 6h18M3 12h18M3 18h18',save:'M5 3h14v18l-7-4-7 4z'};
const ico=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${art[k]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,title)=>typeof url==='string'&&url.startsWith('https://')?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ${ico('link',13)}</a>`:'';
const C={warrior:['战士','#e5b98e','protection'],paladin:['圣骑士','#f296bb','retribution'],hunter:['猎人','#b2d782','beastmastery'],rogue:['潜行者','#f2db74','combat'],priest:['牧师','#f3eff0','holy'],shaman:['萨满祭司','#69a6fe','elemental'],mage:['法师','#70d2ee','frost'],warlock:['术士','#b39cff','affliction'],druid:['德鲁伊','#ff9e57','guardian']};
const specNames={arms:'武器',fury:'狂怒',protection:'防护',holy:'神圣',retribution:'惩戒',beastmastery:'野兽控制',marksmanship:'射击',survival:'生存',assassination:'奇袭',combat:'战斗',subtlety:'敏锐',discipline:'戒律',shadow:'暗影',elemental:'元素',enhancement:'增强',restoration:'恢复',arcane:'奥术',fire:'火焰',frost:'冰霜',affliction:'痛苦',demonology:'恶魔学识',destruction:'毁灭',balance:'平衡',feral:'野性（猫）',guardian:'守护（熊）'};
const slots={head:'头部',neck:'颈部',shoulder:'肩部',back:'背部',chest:'胸部',wrist:'手腕',hands:'手部',waist:'腰部',legs:'腿部',feet:'脚部',finger:'戒指',trinket:'饰品','two-hand':'双手',mainhand:'主手',offhand:'副手',ranged:'远程'};
const roles={dps:'输出',tank:'坦克',healer:'治疗'},roleIcon={tank:'shield',healer:'heal',dps:'sword'};
const pages=[['book','职业手册'],['chart','团本排行'],['list','我的清单'],['crown','WCL 榜单']];
let b,boss,perf,wear;
let saved={},canSave=true;
try{saved=JSON.parse(localStorage.getItem('infinite-gears-v1'))||{}}catch{canSave=false}
const st={page:0,id:saved.id||'warrior-protection',tab:1,raid:0,boss:-1,role:'dps',source:'全部来源',expand:false,expanded:{},theme:'total',talent:0,hide:false};
const cl=(id=st.id)=>id.split('-')[0],sp=(id=st.id)=>id.split('-')[1],name=(id=st.id)=>specNames[sp(id)]+C[cl(id)][0];
const ci=id=>Object.keys(C).indexOf(cl(id)),role=(id=st.id)=>perf.raids[0].rows[id]?.role||'dps';
const portrait=id=>`<img class="portrait" src="images/classes/${cl(id)}.png" alt="" width="37" height="37">`;
const attr=(key,val)=>`data-action="${key}" data-val="${esc(val)}"`;
const button=(key,v,title,cls='',label='')=>`<button ${attr(key,v)} class="${cls}" ${label?`aria-label="${esc(label)}" title="${esc(label)}"`:''}>${title}</button>`;
const opt=(k,v,arr,label,icon='')=>`<label class="select">${icon?ico(icon,15):''}<select data-set="${k}" aria-label="${label}">${arr.map(([id,t])=>`<option value="${esc(id)}" ${String(id)===String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>${ico('down',14)}</label>`;
function persist(){
  saved.id=st.id;
  try{localStorage.setItem('infinite-gears-v1',JSON.stringify(saved))}catch{canSave=false}
}
let timer;
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
async function copy(t){
  try{await navigator.clipboard.writeText(t);toast('已复制到剪贴板')}
  catch{modal('复制内容',`<textarea readonly rows="8">${esc(t)}</textarea>`);panel.querySelector('textarea').select()}
}
const progress=rows=>`${rows.filter(x=>x.done).length} / ${rows.length}`;
function selectID(id,tab=1){
  resetTree();
  if(!wear[id])id=cl(id)+'-'+C[cl(id)][2];
  Object.assign(st,{id,page:0,tab,source:'全部来源',theme:'total',talent:0,hide:false,expand:false,expanded:{}});
  bg.index=0;bg.player=0;
  if(tab===1||tab===0)reportPrefs().pre=tab===1;
  reportPrefs().raidDraft=false;reportPrefs().fieldDraft=false;planIndex=0;onlyChanges=false;browsePre=false;demoChoice=false;
  if(tab===1)openPlanDefaults();
  saved.last??={};saved.last[cl()]=id;persist()
}
function group(src){
  const s=src.replace(/（.+/,'').trim();
  const found=['T0.5','海加尔峰','深穴','奥妮克希亚的巢穴','黑石塔上层','黑石塔下层','厄运之槌','通灵学院','斯坦索姆','黑石深渊','塑造者之台','黑喉要塞','奥特兰克山谷','奥卡兹监狱','海加尔山','祖尔法拉克','玛拉顿','沉没的神庙','安戈洛','西瘟疫之地','东瘟疫之地','费伍德森林','冬泉谷','希利苏斯','燃烧平原','艾萨拉','凄凉之地'].find(x=>s.includes(x));
  return found||(/雷亚尔|藏宝海湾/.test(s)?'雷亚尔兑换':/裁缝|制皮|锻造|附魔|制造|工程|炼金/.test(s)?'专业制造':/世界掉落|拍卖行|装绑/.test(s)?'世界掉落及交易':s.split(/ · |\/|，/)[0])
}
function render(top=false){
  const id=st.id, c=cl(), t=role(), rows=mainField()?[]:myList(), main=st.page===0;
  if(main&&st.tab<2)reportPrefs().pre=st.tab===1;
  const side=`<aside><button class="brand" ${attr('home','')} aria-label="魔兽世界无限 · 返回团前手册"><img class="infiniteMark" src="images/infinite.webp" width="66" height="66" alt="魔兽世界无限"><span>团前手册<span class="signature"><i>by</i> 草莓小偷</span></span></button>
  <div class="sideLabel">选择职业 <i></i></div><nav class="classes" aria-label="职业">${Object.keys(C).map(k=>button('class',k,`${portrait(k+'-')}${C[k][0]}${ico('right',15)}`,c===k?'chosen':'')).join('')}</nav>
  <div class="garden" aria-hidden="true"></div><div class="bottom">${button('help',0,ico('info')+'数据来源与说明')}<span>${ico('lock',14)} 进度仅存本机</span></div></aside>`;
  const header=modeHeader(rows);
  const hero=`<section class="hero" style="--x:${ci(id)%3};--y:${Math.floor(ci(id)/3)}"><div class="heroArt"></div>
    <div class="heroBody">
    <h1>${portrait(id)}${C[c][0]} ${mainField()?'<span class="badge pvpLabel">'+ico('sword',15)+'战场</span>':'<span class="badge '+t+'">'+ico(roleIcon[t],15)+roles[t]+'</span>'}</h1>
    <div class="specs" role="group" aria-label="专精">${Object.keys(wear).filter(k=>cl(k)===c).map(s=>button('spec',s,specNames[sp(s)],s===id?'on':'')).join('')}</div></div>${main?st.tab===5?fieldIntro():priorityCard():''}</section>`;
  const tabbar=sectionBar();
  const content=main?[()=>gear(false),prePage,talents,results,enchantPage,fieldTable][st.tab]():st.page===1?ranking():st.page===3?wclPage():checklist(rows);
  const classScroll=$('.classes')?.scrollLeft||0;
  root.innerHTML=`${side}<div class="main${mainField()?' pvp':' pve'}${main&&(st.tab<2||st.tab===4||st.tab===5&&!isFieldTalent())?' gearPage':''}">${header}<main>${main||st.page===3?hero:''}${tabbar}${content}
    <footer><span>魔兽世界 · 无限　 60 级　 /　 ${dataHint()}</span>${button('help','',ico('info',14)+'数据口径与来源')}</footer></main></div>`;
  document.title=(main?name()+' · '+(mainField()?'PvP ':'PvE ')+reportNames[reportSection()]:pages[st.page][1])+' | 团前手册';
  const nav=$('.classes'),active=nav.querySelector('.chosen');
  root.querySelectorAll?.('.gameModes button,.classes button,.listShortcut,.hero .specs button,.tabs button,.planHead button,.fieldModes button').forEach(el=>{
    el.setAttribute('aria-pressed',String(el.matches('.current,.chosen,.active,.on,.activeSet,.marked')))
  });
  nav.scrollLeft=classScroll;
  if(innerWidth<=900&&(active.offsetLeft<nav.scrollLeft||active.offsetLeft+active.offsetWidth>nav.scrollLeft+nav.clientWidth))nav.scrollLeft=active.offsetLeft-50;
  else if(innerWidth>900&&active.offsetTop+active.clientHeight>nav.clientHeight)nav.scrollTop=active.offsetTop-100;
  if(top)window.scrollTo(0,0);
  syncReport(main);
  wclAfterRender()
}
const empty=(s,a,t)=>`<div class="empty">${ico('check',26)}<h3>${esc(s)}</h3>${a?button(a,'',t,'primary'):''}</div>`;
const checkBtn=r=>button('check',r.now.value,ico('check',15),'tick '+(r.done?'done':''),(r.done?'撤销已获得 ':'标记已获得 ')+r.now.name);
function checklist(rows){
  let groups={};
  for(const r of rows){if(!st.hide||!r.done)(groups[group(r.now.src)]??=[]).push(r)}
  let count=rows.filter(r=>r.done).length;
  return `<div class="pageTitle"><div><div class="eyebrow">个人进度</div><h1>我的清单</h1></div>${rows.length?button('copy','',ico('copy',16)+'复制清单','primary'):''}</div>
    <section class="card trail"><div class="rowgap">${portrait(st.id)}<div><h3>${name()}</h3><small>${canSave?'进度保存在当前浏览器':'浏览器已禁用本地存储，进度仅本次有效'}</small></div></div>
    <div class="rowgap"></div><div class="score"><b>${count}</b> / ${rows.length} 件</div></section>
    <div class="toolbar"><div class="left">${button('page',0,ico('back',16)+'挑选装备','quiet')}</div>${button('hide','',`<i class="switch ${st.hide?'yes':''}"></i>隐藏已获得`,'hide')}</div>
    <div class="groups">${Object.entries(groups).sort(([,a],[,b])=>b.filter(x=>!x.done).length-a.filter(x=>!x.done).length).map(([g,arr])=>`<div class="card group"><h3>${ico('pin',16)}${esc(g)}<span>${progress(arr)}</span></h3>${arr.map(r=>`<div class="line ${r.done?'obtained':''}">${iconFor(r.now)}${button('detail',r.now.value,`<b>${esc(r.now.name)}</b><small>${slotTitle(r.key)} · ${trackLabel(r.now)} · ${esc(r.now.src)}</small>`,'pick')}${checkBtn(r)}</div>`).join('')}</div>`).join('')}</div>${!Object.keys(groups).length?(rows.length?empty('清单中的装备已收齐','clear','查看全部'):empty('在装备详情里添加想收集的物品','browse','浏览实装')):''}`
}
function modal(title,content,cls=''){
  panel.className=cls;
  panel.innerHTML=`<div class="dialogHead"><h2 id="panelTitle">${title}</h2>${button('close','',ico('close',21),'x','关闭')}</div><div class="dialogBody">${content}</div>`;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;panel.querySelector('.dialogBody').scrollTop=0
}
function talentList(){
 if(mainField())return [fieldTreeBuild()];
 const base=b[st.id];
 if(st.theme==='prep'&&st.id===demoId)return [{...base,code:prepCode,points:'5/31/15',url:'https://gearinsight.app/fv/t?c='+prepCode}];
 if(st.theme==='total')return [base,...base.alts];
 return boss[st.theme.split('.')[0]]?.[+st.theme.split('.')[1]]?.specs[st.id]||[]
}
function talentSrc(x){
 return x.source.replace(/cls=[^&]+/,'cls='+cl().slice(0,1).toUpperCase()+cl().slice(1))
}
function diffSkills(target,ref){
 const points=o=>Object.fromEntries(o.trees.flatMap(r=>r.talents.map(z=>[z[0],z[1]])));
 const left=points(ref),right=points(target);
 return [...new Set([...Object.keys(left),...Object.keys(right)])].map(k=>[k,(right[k]||0)-(left[k]||0)]).filter(a=>a[1])
}
function talents(){
 const base=b[st.id], top=base.top, list=talentList(),x=list[st.talent]||list[0],normal=st.theme==='total';
 const bosses=[['total','跨团本统计'],...perf.raids.flatMap(r=>(boss[r.id]||[]).filter(z=>z.specs[st.id]?.length).map(z=>[r.id+'.'+boss[r.id].indexOf(z),r.name+' · '+z.boss]))];
 if(st.id===demoId)bosses.splice(1,0,['prep','团前调整 · 镇压 5 点']);
 if(st.theme==='prep')return `<div class="toolbar"><div class="left">${opt('theme',st.theme,bosses,'选择配点','crown')}</div><div class="right">${button('code','',ico('copy',16)+'复制配点码','quiet')}${link(x.url.split('?')[0]+'?c='+codeNow(),'打开天赋树')}</div></div>
 <div class="card talentTop prepTalent"><strong>团前调整 · 5 / 31 / 15</strong>
 <p>从综合配点 2 / 31 / 18 中移出强化腐蚀术 1 点、苦痛之焰 3 点，将镇压从 1 点补到 5 点。装备法术命中需求从 16% 降到 12%。这是团前调整建议，未计入榜单统计。</p>
 ${button('viewPlans','','查看三套配装 '+ico('right',14),'linkBtn')}</div>
 ${treeView(x)}`;
 return `<div class="toolbar"><div class="left">${opt('theme',st.theme,bosses,'选择首领','crown')}</div><div class="right">${button('code','',ico('copy',16)+'复制配点码','quiet')}${link(custom?x.url.split('?')[0]+'?c='+codeNow():x.url,'打开天赋树')}</div></div>
 <div class="card talentTop">
 <div class="choices">${list.map((a,i)=>button('talent',i,`<span>${normal?i?a.boss:'综合配点图':'方案 '+(i+1)}</span><b>${a.points.split('/').join(' / ')}</b><small>${i?esc(diffSkills(a,list[0]).filter(r=>r[1]>0).slice(0,2).map(([s,n])=>s+' +'+n).join(' · ')):normal?'综合样本 · 51 点':a.count+' / '+a.n+' 条记录'}</small>`,i===st.talent&&!custom?'highlight':'')).join('')}</div>
 <p>${x.boss?`来自 ${esc(x.boss)}，前 ${x.n} 条样本中有 <b>${x.count} 条</b>使用此完整方案${x.n<20?'，样本较少，仅供参考':''}。${link(talentSrc(x),'首领样本')}`:`综合图展示上榜玩家常用的天赋分配。选择具体首领可查看整套配点的出现次数。${link(top.url,'天赋来源')}`}</p>
 ${st.talent?`<div class="diffs"><span>对比${normal?'综合配点图':'方案 1'}</span>${diffSkills(x,list[0]).map(([s,n])=>`<span class="${n>0?'plus':'less'}">${esc(s)} ${n>0?'+':''}${n}</span>`).join('')}</div>`:''}
 </div>
 ${treeView(x)}
 <div class="card rawMeta"><h3>前100玩家怎么点</h3><p>综合榜可读取 ${top.n} 人的天赋。下方比例指至少投入 1 点的角色占比。${base.points!==top.points?`来源页概览为 ${top.points}，与完整配点图 ${base.points} 不一致，此处展示完整配点图。`:''}</p>
 <details><summary>查看 ${top.picks.length} 项天赋的采用率</summary><div class="picks">${[...top.picks].sort((a,b)=>b[3]-a[3]).map(q=>`<div>${esc(q[0])}<span>${q[3]}%</span></div>`).join('')}</div></details></div>
 ${st.id==='hunter-beastmastery'?`<div class="card rawMeta"><h3>兽王宠物 · 海加尔峰全明星前100</h3><p>12 月 25 日的样本中，81 只推测为 1.0 秒猫科，2 只确认是迅猛龙，17 只无法确认。</p><p>每人取一场，100 人用过爪击，84 人用过撕咬，67 人用过突进。49 人只观察到这三项。战斗中没用过的技能无法判断是否学过。</p></div>`:''}
 <div class="subnote">首领方案来自 ${monthDay(bossPeriod.from)} 至 ${monthDay(bossPeriod.date)}的 GearInsight 样本，每专精每首领最多 50 条。仅展示有记录的首领，奥妮克希亚暂无逐首领配点。</div>`
}
function raidPick(){
 return opt('raid',st.raid,perf.raids.map((x,i)=>[i,x.name]),'选择团本','crown')+opt('boss',st.boss,[[-1,'全部首领'],...perf.raids[st.raid].bossNames.map((s,i)=>[i,s])],'选择首领')
}
const metric=v=>Number(v).toLocaleString('zh-CN',{maximumFractionDigits:1});
function results(){
 const r=perf.raids[st.raid],data=r.rows[st.id];
 return `<div class="profiles">${perf.raids.map((rr,i)=>{let q=rr.rows[st.id];return button('raid',i,`<span>${rr.name}</span><div><b>${metric(q.value)}</b> ${q.unit}</div><small>${roles[q.role]}第 ${q.rank} / ${q.total}　·　${rr.bosses} 个首领</small>`,st.raid===i?'highlight':'')}).join('')}</div>
 <div class="note">${role()==='tank'?'坦克只比较伤害，不能据此判断生存与仇恨。':role()==='healer'?'治疗量受团队承伤与治疗人数影响。':''} 每位首领取本专精前100战报的第 50 名，各首领等权平均。${r.id==='barrow'?'深穴仅纳入 '+r.bosses+' 个样本齐全的首领。':''}</div>
 <div class="toolbar"><h3>${r.name} · ${roles[data.role]}表现</h3><div class="rowgap">${button('page',1,ico('chart',15)+'团本排行','quiet')}${link(data.url,'前往 WCL')}</div></div>
 <div class="card bossTable"><div class="bossLine th"><span>首领</span><span>职责排名</span><span>第 50 名</span><span>第 1 名</span><span>第 100 名</span></div>${data.byBoss.map((x,i)=>button('rankByBoss',i,`<span>${esc(r.bossNames[i])}</span><span>${x.rank} / ${data.total}</span><b>${metric(x.value)}</b><span>${metric(x.first)}</span><span>${metric(x.last)}</span>`,'bossLine')).join('')}</div><div class="subnote">单位为 ${data.unit}。点首领查看所有同职责专精的排名。</div>`
}
function ranking(){
 const raid=perf.raids[st.raid],data=Object.entries(raid.rows).filter(([id,t])=>t.role===st.role).map(([id,x])=>({id,...x,...(st.boss>=0?x.byBoss[st.boss]:{})})).sort((a,b)=>a.rank-b.rank||b.value-a.value);
 return `<div class="pageTitle"><div><div class="eyebrow">WARCRAFT LOGS　 /　${dataStamp(perf.date)}</div><h1>团本排行</h1></div>${link(perf.url,'统计来源')}</div>
 <div class="toolbar"><div class="left">${raidPick()}</div><nav class="specs">${Object.entries(roles).map(([key,t])=>button('role',key,ico(roleIcon[key],15)+t,st.role===key?'on':'')).join('')}</nav></div>
 <div class="note">${st.boss>=0?'同一首领、同一专精的前100战报，按第 50 名数值排序。':`覆盖 ${raid.bosses} / ${raid.total} 个首领。每个专精取各首领前100条战报的第 50 名，按首领等权平均。`}${st.role==='tank'?'坦克仅比较输出，未衡量减伤。':st.role==='healer'?'治疗量受战斗时长和团队承伤影响。':'同一玩家可能有多条战报。'}</div>
 <div class="card ranks"><div class="rankLine th"><span>排名</span><span>职业专精</span><span>${st.boss>=0?'第 50 名':'首领均值'}</span><span>${data[0].unit}</span><span></span></div>${data.map(q=>button('openResult',q.id,`<b>${q.rank}</b><span>${portrait(q.id)}${name(q.id)}</span><i class="bar"><i style="width:${100*q.value/data[0].value}%;background:${C[cl(q.id)][1]}"></i></i><strong>${metric(q.value)}</strong>${ico('right',15)}`,'rankLine '+(q.id===st.id?'focus':''))).join('')}</div>
 <div class="subnote">点击专精可查看这个职业在三座团本的表现，并切换到天赋或配装。</div>`
}


function help(){

 modal('数据来源与说明',`<article>
 <div class="eyebrow">魔兽世界 · 无限　/　${dataHint()}</div>
 <h3>数据更新</h3><p>团本实装、综合天赋、附魔与战场统计取自 Wythic。${cl()&&stamp[cl()]?'最近核对于 '+dataStamp(stamp[cl()])+'。':'当前显示随站保存的快照。'}团本实装截至 ${dataDay(pveData()?.at)}，战场截至 ${dataDay(fieldData()?.at)}。上游未更新时沿用上一期。</p>
 <p>${link(fieldData().url,'战场配装')} 统计美欧韩荣誉击杀榜靠前且近 7 天确认战场天赋的玩家。${link('https://battlepost.net/en/pvp/battlegrounds','BattlePost')} 个人下线装备单独采集于 ${catalog.sampleDate}，与战场统计独立。装备中文名和物品数据参考 ${link('https://www.wx-wow.com/db-items.html','无限中文资料站')}，部分译名为暂译。${link(lexicon.sources[0].url,'附魔信息')} 按部位和效果匹配，临时强化单独标记。圣典、声望和专业来源参考 ${link('https://wuxianwow.com/','无限图鉴')}，未确认的来源标为待核实。</p>
 <h3>WCL 榜单</h3><p>选择团本和专精后，点击首领可在 Warcraft Logs 查看公开排名和战报。站内汇总数据的统计周期见各页标注。</p><h3>前100实装 · Wythic</h3>
 <p>${link(wear[st.id].url,'Wythic 专精实装')} 汇总美、欧、韩服 60 级角色近 14 天的团本排名。每个专精取前100名，每名角色计一次，使用最近一次击杀时的装备。各专精分别统计，未合并其他榜单。</p>
 <p>目前可核对的是分部位汇总，本次快照每个部位最多五件。显示顺序只取决于穿戴率，比例相同视作并列。戒指和饰品合并两栏，分组武器使用组内比例。未公布的数据不补值。</p>
 <h3>团前可得</h3><p>每个专精提供三套独立搭配。优先从该专精的前100实装中选取，缺少合适装备时，从其他专精的团前实装补位，单独标注来源。排除团本掉落、需要打团的任务、兑换和声望装备。可交易的制造成品保留，即使部分材料来自团本。单件的实际比例不变。</p>
 <p>三套配装根据单件统计、常驻属性与获取途径组合，无法还原某位角色首次进团时的穿戴。属性优先级为取舍建议。点击职业卡片的优先级可查解读与来源，点击属性明细可核对每套达标情况。</p><p>${link('https://render.worldofwarcraft.com/us/icons/56/classicon_'+cl()+'.jpg','暴雪职业图标')} 来自《魔兽世界》官方图片服务，版权归 Blizzard Entertainment 所有。</p>
 <p>清单只记录你自己选的装备，按来源分类，不影响排序。旧清单中能唯一匹配到实装的手动选择和获得标记会保留。</p>
 <h3>天赋与表现</h3>
 <p>综合天赋图取自 Wythic，单项采用率和完整配点次数分别统计。${link('https://gearinsight.app/wow/forever/boss-talents','GearInsight')} 的首领配点来自 ${monthDay(bossPeriod.from)} 至 ${monthDay(bossPeriod.date)}的前 50 样本，可查看完整配点的次数和来源，配点码可用于打开天赋树。</p>
 <p>${link(perf.url,'KAMI Labs')} 汇总 ${monthDay(perf.from)} 至 ${monthDay(perf.date)}的公开战报。${esc(perf.method)} ${link('https://forever.warcraftlogs.com/','Warcraft Logs')}</p>
 <h3>天赋树和游戏素材</h3>
 <p>天赋结构数据来自 ${link('https://zephras.com/data/','Zephras 1.60.1.71619')}，遵循 ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}。本站转换格式，按无限服配点码映射，并参考 WOWF.IO 补充中文满级效果摘要。角标数字代表当前点数和上限。</p>
 <p>纹样采自威廉·莫里斯的《草莓小偷》。${link('https://commons.wikimedia.org/wiki/File:Textile,_The_Strawberry_Thief,_designed_1883_(CH_18386443).jpg','花鸟织物')}　${link('https://commons.wikimedia.org/wiki/File:Morris_Strawberry_Thief_1883.jpg','花叶纹样')}</p>
 <p>物品和天赋图标来自游戏资料库，包括 Wowhead、GearInsight、WOWF.IO、Kovarel、Zephras、WoW Forever GG 和 x1x。游戏名称及图标归暴雪娱乐所有。</p>
 <h3>使用与隐私</h3>
 <p>职业手册保留美欧韩服历史汇总。WCL 榜单链接前往 Warcraft Logs，本站不收集登录凭据。目标、个人加点与进度保存在当前浏览器，清理站点数据会重置进度。外部资料链接会打开对应网站。</p></article>`)
}
function search(){
 modal(mainField()?'查找战场装备或玩家':'查找装备或副本',`<div class="query">${ico('search')}<input id="query" autocomplete="off" spellcheck="false" placeholder="${mainField()?'输入战场装备、玩家、职业或专精':'输入物品、副本、职业或专精'}" aria-label="搜索关键词" aria-controls="hits"></div><div id="hits"></div><div class="keyGuide"><kbd>↑</kbd><kbd>↓</kbd> 选择 <kbd>Enter</kbd> 打开 <kbd>Esc</kbd> 关闭</div>`,'searchbox');
 $('#query').focus();hits('')
}
let matches=[],hitIndex=-1;
function pointHit(next,scroll=true){
 const buttons=panel.querySelectorAll('#hits .hit');
 if(!buttons.length)return;
 buttons[hitIndex]?.classList.remove('targetHit');
 hitIndex=(next+buttons.length)%buttons.length;
 let row=buttons[hitIndex];
 row.classList.add('targetHit');
 row.id='hit-'+hitIndex;
 $('#query').setAttribute('aria-activedescendant',row.id);
 if(scroll)row.scrollIntoView({block:'nearest'})
}
function hits(raw){
 const q=raw.trim().toLowerCase().replace(/\s+/g,'');
 let host=$('#hits'); matches=[];hitIndex=-1;
 panel.querySelector('.dialogBody').scrollTop=0;
 $('#query').removeAttribute('aria-activedescendant');
 if(!q){host.innerHTML=`<p>常用查询</p><div class="tags">${(mainField()?['武器战士','大元帅','强效联盟徽记','无坚不摧之力','沙赫拉姆黑剑']:['黑石塔上层','通灵学院','斯坦索姆','T0.5','奥特兰克山谷','雷亚尔','野兽控制']).map(x=>button('term',x,x,'quiet')).join('')}</div>`;return}
 let alias={武器战:'武器战士',stsm:'斯坦索姆',黑上:'黑石塔上层',黑下:'黑石塔下层',奥山:'奥特兰克山谷',厄运:'厄运之槌',海山:'海加尔山',防战:'防护战士',防骑:'防护圣骑士',兽王:'野兽控制',猫德:'野性（猫）',熊德:'守护（熊）',盗贼:'潜行者',奶骑:'神圣圣骑士',奶德:'恢复德鲁伊',奶萨:'恢复萨满祭司'};
 let word=alias[q]||q, match=s=>s?.toLowerCase().replace(/\s+/g,'').includes(word);
 const ids=[st.id,...Object.keys(wear).filter(id=>id!==st.id)];
 if(mainField())matches=fieldHits(ids,match);
 else for(let id of ids){
   if(match(name(id))||match(id))matches.push({id,title:name(id),sub:'打开专精手册',rank:0});
   for(let r of getRows(id,false)){
    for(let x of r.items)if(match(x.name)||match(x.en)||match(x.src)||match(slotTitle(r.key,id)))matches.push({id,key:r.key,item:x,val:x.value,title:x.name,sub:name(id)+' · '+slotTitle(r.key,id)+' · '+(x.base?'组内 ':'')+pctText(x)+' · '+sourceText(x),rank:match(x.name)?1:2})
   }
 }
 matches.sort((a,b)=>a.rank-b.rank);
 host.innerHTML=`<p>${matches.length?`${mainField()?'战场':'实装'}记录中找到 ${matches.length} 条${matches.length>80?'，展示前 80 条':''}`:mainField()?'战场记录中未找到该项':'公开实装中未找到该项，未列出不代表 0%'}</p>`+matches.slice(0,80).map((m,i)=>button('hit',i,(m.key?iconFor(m.item):portrait(m.id))+`<div><strong>${esc(m.title)}</strong><small>${esc(m.sub)}</small></div>${ico('right',15)}`,'hit')).join('');
 pointHit(0,false)
}
document.addEventListener('input',e=>{if(e.target.id==='query')hits(e.target.value)});
document.addEventListener('keydown',e=>{
 if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!panel.open&&e.target.tagName!=='SELECT'){e.preventDefault();search()}
 if(e.target.id!=='query'||e.isComposing||e.keyCode===229)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();pointHit(hitIndex+(e.key==='ArrowDown'?1:-1))
 }else if(e.key==='Enter'){
   e.preventDefault();$('#hits .targetHit')?.click()
 }
});
panel.addEventListener('click',e=>{if(e.target===panel){let a=panel.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)panel.close()}});
document.addEventListener('change',e=>{
 const key=e.target.dataset.set,v=e.target.value;
 if(e.target.id==='pairChoice')return switchComparison();
 if(!key)return;
 if(key==='bgPlayer'){bg.player=+v;resetTree();reportPrefs().fieldDraft=false;return render()}
 if(key==='bgFaction'){bg.faction=v;return render()}
 if(key==='bgBuild'){bg.index=+v;reportPrefs().individual=false;resetTree();reportPrefs().fieldDraft=false;return render()}
 if(key==='source'){st.expand=false;st.expanded={}}
 if(key==='theme'){if(st.id===demoId)demoChoice=true;st.theme=v;st.talent=0;resetTree()}
 else if(key==='raid'){st.raid=+v;st.boss=-1}
 else st[key]=key==='source'?v:+v;
 render()
});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-action]');if(!t)return;
 const {action:a,val:v}=t.dataset;
 let top=false;
 if(a==='close')return panel.close();
 if(a==='search')return search();
 if(a==='help')return help();
 if(modeAction(a,v)||fieldAction(a,v))return;
 if(a==='term'){$('#query').value=v;$('#query').focus();return hits(v)}
 if(a==='hit'){
   const m=matches[+v];if(!m)return;
   panel.close();
   // An equipment search in the current spec must not reset filters, talents or plans.
   if(m.field)return openFieldHit(m);
   if(m.id!==st.id||!m.val){selectID(m.id);render(true)}
   if(m.val)detail(m.val,'observed');
   return
 }
 if(a==='detail')return detail(v);
 if(a==='copyName')return copy(v);
 if(a==='code')return copy(codeNow());
 if(a==='observed')return detail(v,'observed');
 if(a==='compare'||a==='planCompare')return compareEquipment(v,a==='planCompare');
 if(a==='pairPick')return switchComparison(v);
 if(a==='pairAdd'){
   const x=chooseItem(v);if(!x||statusOf(x))return;
   updateItem('track',v,true);
   t.disabled=true;
   t.innerHTML=ico('check',14)+' 已加入清单';
   render();
   return
 }
 if(a==='home')return chooseSection('gear',mainField(),mainField()?'group':'pre');
 if(a==='rateHelp')return rateHelp();
 if(handlePlans(a,v)||handleTalent(a,v))return;
 if(a==='copy')return copy([name()+' · 我的清单',...myList().map(r=>(r.done?'☑ ':'☐ ')+slotTitle(r.key)+'　'+r.now.name+'　'+trackLabel(r.now)+'　'+r.now.src)].join('\n'));
 if(a==='page'&&+v===0)return chooseSection('gear',false);
 if(a==='page'){st.page=+v;top=true;st.expand=false;st.expanded={};if(+v===1){st.role=role();st.boss=-1}}
 if(a==='class'||a==='spec'){
   const id=a==='class'?saved.last?.[v]||v+'-'+C[v][2]:v;
   let page=st.page;selectID(id,page===1?3:st.tab);if(page===2||page===3)st.page=page;
   if(mainField()&&bg.mode!=='enchant')reportPrefs().individual=isFieldPlayer();
   top=true
 }
 if(a==='expand')st.expanded[v]=!st.expanded[v];
 if(a==='showAll'){st.expand=!st.expand;st.expanded={};top=!st.expand}
 if(a==='whole'){st.expand=false;st.tab=0;st.expanded={[v]:true};st.source='全部来源';render();$('#row-'+v)?.scrollIntoView({block:'center'});return}
 if(a==='browse'){st.expand=false;st.expanded={};st.page=0;st.tab=0;st.source='全部来源';top=true}
 if(a==='check'||a==='track')updateItem(a,v);
 if(a==='hide')st.hide=!st.hide;
 if(a==='clear'){st.hide=false;st.source='全部来源'}
 if(a==='talent'){st.talent=+v;resetTree()}
 if(a==='raid'){st.raid=+v;st.boss=-1}
 if(a==='role')st.role=v;
 if(a==='rankByBoss'){st.page=1;st.role=role();st.boss=+v;top=true}
 if(a==='openResult'){selectID(v,3);top=true}
 render(top)
});
async function start(){
  const read=async f=>{let r=await fetch('./'+f+'.json');if(!r.ok)throw new Error(f);return r.json()};
  const [updates,base]=await Promise.all([feed(read),Promise.all(['builds','gear','items','trees','sets','more-items','enchants'].map(read))]);
  [b,wear,library,treeData,plans,catalog,lexicon]=base;
  if(updates.bosses)bossPeriod={from:updates.bosses.from,date:updates.bosses.date};
  [perf,boss]=await Promise.all([updates.performance||read('performance'),updates.bosses?.builds||read('bossbuilds')]);
  indexRecords();installPlans();installField(updates.data);
  document.documentElement.style.setProperty('--atlas',library.cols*100+'% '+library.rows*100+'%');
  bindTips();
  if(!wear[st.id])st.id='warrior-protection';
  if(!openReport())selectID(st.id,1);
  if(location.hash==='#wcl')st.page=3;
  render();
}
start().catch(e=>{console.error(e);root.innerHTML='<div class="loading">手册未能完整载入，请刷新后重试。<a href="./">重新载入</a></div>'})
