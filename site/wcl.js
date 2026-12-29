'use strict';
function wclRankURL(r,encounter){
 const url=new URL(r.rows[st.id].url);
 if(url.origin!=='https://forever.warcraftlogs.com'||url.pathname!=='/zone/rankings/'+r.zone)return '';
 url.searchParams.delete('partition');
 if(encounter)url.searchParams.set('boss',String(encounter));
 return url.href
}
function wclPage(){
 const r=perf.raids[st.raid],data=r.rows[st.id];
 const ids=new Map(boss[r.id].map(v=>[v.boss.split('，')[0],new URL(v.source).searchParams.get('boss')]));
 const rows=r.bossNames.map((bossName,i)=>{
   const z=data.byBoss[i],id=ids.get(bossName);
   const url=id||r.bossNames.length===1?wclRankURL(r,id):'';
   return `<div class="bossLine"><span>${esc(bossName)}</span><span>${metric(z.first)}</span><b>${metric(z.value)}</b><span>${metric(z.last)}</span><span>${url?link(url,'查战报'):'暂无'}</span></div>`
 }).join('');
 return `<section class="wc"><div class="toolbar"><h2>${ico('crown',20)} WCL 榜单 · ${name()}</h2>${link(wclRankURL(r),'查看该专精总榜')}</div>
 <nav class="specs" aria-label="WCL 团本">${perf.raids.map((x,i)=>button('raid',i,esc(x.name),i===st.raid?'on':'')).join('')}</nav>
 <p class="note">${dataStamp(perf.date)} · KAMI Labs 前100战报 · ${esc(data.unit)}。${role()==='tank'?'坦克按伤害排名。':''}点击「查战报」前往 Warcraft Logs 最新公开榜单，选择玩家查看当场装备。</p>
 <div class="card bossTable"><div class="bossLine th"><span>首领</span><span>第 1 名</span><span>第 50 名</span><span>第 100 名</span><span>WCL</span></div>${rows}</div></section>`
}

// Retain v12 public ranking deep links without a login or private API.
function wclAfterRender(){
 if(typeof history==='undefined')return;
 if(st.page===3 && !location.hash)history.replaceState(history.state,'','#wcl');
 if(st.page!==3 && location.hash==='#wcl')history.replaceState(history.state,'',location.pathname+location.search);
}
window.addEventListener('hashchange',()=>{if(location.hash==='#wcl'&&wear){if(panel.open)panel.close();chooseSection('wcl',false)}});
