'use strict';
// Keep each spec’s gear range and talent drafts independent across game modes.
const isFieldPlayer=()=>bg.mode==='player'||bg.mode==='playerTree';
const isFieldTalent=()=>bg.mode==='tree'||bg.mode==='playerTree';
const reportSection=()=>st.page===3?'wcl':st.page===1?'performance':st.page===2?'list':mainField()?(isFieldTalent()?'talent':bg.mode==='enchant'?'enchant':'gear'):
 st.tab===4?'enchant':st.tab===2?'talent':st.tab===3?'performance':'gear';
const reportNames={gear:'配装',talent:'天赋',enchant:'附魔',performance:'团本',wcl:'WCL'};
const reportTabs={gear:0,talent:2,enchant:4,performance:3};
const fieldRoutes={gear:'battleground',enchant:'pvp-enchants',player:'players',tree:'pvp-talents',playerTree:'player-talents'};
const raidRoutes=['gear','pre','talents','performance','enchants'];
const reportHash=/^#([a-z-]+)\/([a-z]+-[a-z]+)$/;
const choicesBySpec=new Map();
function reportPrefs(){
 if(!choicesBySpec.has(st.id))choicesBySpec.set(st.id,{pre:true,individual:false,raidDraft:false,fieldDraft:false});
 return choicesBySpec.get(st.id)
}
function openReport(){
 const m=location.hash.match(reportHash);
 if(!m||!wear||!Object.hasOwn(wear,m[2]))return false;
 const mode=Object.keys(fieldRoutes).find(k=>fieldRoutes[k]===m[1]);
 const tab=raidRoutes.indexOf(m[1]);
 if(!mode&&tab<0)return false;
 bg.mode=mode||'gear';
 selectID(m[2],mode?5:tab);
 if(mode)reportPrefs().individual=isFieldPlayer();
 else if(tab<2)reportPrefs().pre=tab===1;
 return true
}
function syncReport(main){
 const key=main&&(st.tab===5?fieldRoutes[bg.mode]:raidRoutes[st.tab]);
 const next=key?'#'+key+'/'+st.id:'';
 if(next!==location.hash&&(key||reportHash.test(location.hash)||location.hash==='#pre')&&typeof history!=='undefined'){
   history.replaceState(history.state,'',location.pathname+location.search+next)
 }
}
window.addEventListener('hashchange',()=>{
 if(!wear||!openReport())return;
 if(panel.open)panel.close();
 render(true)
});
function chooseSection(section,field,source){
 const prefs=reportPrefs(),wasField=mainField();
 if(field&&!['gear','talent','enchant'].includes(section)){
   section='gear';
   prefs.individual=false;
 }
 if(field!==wasField){
   prefs[wasField?'fieldDraft':'raidDraft']=custom;
   resetTree();
   custom=!!prefs[field?'fieldDraft':'raidDraft']&&!!saved.custom?.[field?'pvp:'+st.id:st.id];
 }
 st.page=0;st.expand=false;st.expanded={};
 if(section==='wcl'){
  if(st.tab===5)st.tab=prefs.pre?1:0;
  st.page=3;
 }else if(field){
  const switchedSource=source!==undefined&&prefs.individual!==(source==='player');
  if(source!==undefined)prefs.individual=source==='player';
  bg.mode=section==='enchant'?'enchant':section==='talent'?(prefs.individual?'playerTree':'tree'):(prefs.individual?'player':'gear');
  st.tab=5;
  if(switchedSource){resetTree();prefs.fieldDraft=false}
 }else{
  if(section==='gear'&&source!==undefined)prefs.pre=source==='pre';
  st.tab=section==='gear'&&prefs.pre?1:reportTabs[section];
  if(st.tab===1){if(source==='pre')browsePre=false;openPlanDefaults()}
  if(source!==undefined)st.source='全部来源'
 }
 render(true)
}
function modeHeader(rows){
 const field=mainField();
 const labels=[['pve','shield','PVE','副本'],['pvp','sword','PVP','战场']];
 const modes=labels.map(([v,ic,n,title])=>button('mode',v,ico(ic,17)+'<b>'+n+'</b><span>'+title+'</span>',(field===(v==='pvp')?'current ':'')+v,n+' '+title)).join('');
 const list=field?'':button('page',2,ico('list',16)+'我的清单'+(rows.length?'<b>'+progress(rows)+'</b><i class="bar"><i style="width:'+100*rows.filter(x=>x.done).length/rows.length+'%"></i></i>':''),'listShortcut'+(st.page===2?' active':''));
 const text=field?'搜索战场装备、玩家':'搜索装备、副本';
 return '<header><nav class="gameModes" aria-label="玩法">'+modes+'</nav>'+
 '<div class="tools">'+list+button('search','',ico('search',17)+'<span>'+text+'</span><kbd>/</kbd>','search',text)+button('help','',ico('info',20),'help','数据来源与说明')+
 '<button class="miniBrand" '+attr('home','')+' aria-label="返回团前手册"><img class="infiniteMark" alt="魔兽世界无限" src="images/infinite.webp" width="42" height="42"></button></div></header>'
}
function sectionBar(){
 const field=mainField(),section=reportSection();
 const tabs=field
  ?[['gear','gear','主流配装'],['player','user','玩家实装'],['tree','tree','主流天赋'],['playerTree','tree','玩家天赋'],['enchant','star','附魔']]
  :[['gear','gear'],['talent','tree'],['enchant','star'],['performance','chart'],['wcl','crown']];
 const links=tabs.map(([key,ic,label])=>button(field?'bgMode':'reportTab',key,ico(ic,17)+(label||reportNames[key]),key===(field?bg.mode:section)?'active':'')).join('');
 return '<div class="tabbar"><nav class="tabs" aria-label="'+(field?'PVP 战场':'PVE 副本')+'">'+links+'</nav></div>'
}
// Only the PvE gear view has a third level. The numeric tabs also back old links.
function gearRange(){
 return '<nav class="fieldModes" aria-label="配装范围">'+
  button('tab',1,'团前',st.tab===1?'marked':'')+
  button('tab',0,'前100',st.tab===0?'marked':'')+'</nav>'
}
function openFieldMode(mode){
 if(panel.open)panel.close();
 const tree=mode==='tree'||mode==='playerTree';
 chooseSection(tree?'talent':mode==='enchant'?'enchant':'gear',true,mode==='enchant'?undefined:mode==='player'||mode==='playerTree'?'player':'group')
}
function modeAction(a,v){
 if(a==='mode'){
  const field=v==='pvp';
  if(field!==mainField())chooseSection(reportSection(),field);
  else if(st.page===2)chooseSection('gear',false);
 }else if(a==='reportTab'){
  if(reportSection()!==v||st.page===1)chooseSection(v,mainField())
 }else if(a==='tab')chooseSection('gear',false,+v===1?'pre':'raid');
 else if(a==='bgMode'){if(bg.mode!==v||panel.open)openFieldMode(v||'player')}
 else return false;
 return true
}
