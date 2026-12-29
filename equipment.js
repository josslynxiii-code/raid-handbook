
'use strict';
const grade=q=>({'史诗':'epic','精良':'rare','优秀':'uncommon','传说':'legendary'}[q]||'regular');
const shortName=s=>String(s||'').trim().toLowerCase();
function gameIcon(icon,label='',quality='',size=''){
  let id=shortName(icon),n=library.icons[id];
  const plate=catalog?.plates,idx=plate?.icons[id];
  if(idx!=null)return `<i class="gameIcon plate ${grade(quality)} ${size}" style="--xpos:${idx%plate.cols/(plate.cols-1)*100}%;--ypos:${Math.floor(idx/plate.cols)/(plate.rows-1)*100}%" aria-hidden="true"></i>`;
  if(n==null){
    return `<span class="gameIcon noIcon ${size}" aria-hidden="true">${esc(label.slice(0,1))}</span>`;
  }
  return `<i class="gameIcon ${grade(quality)} ${size}" style="--xpos:${(n%library.cols)/(library.cols-1)*100}%;--ypos:${Math.floor(n/library.cols)/(library.rows-1)*100}%" aria-hidden="true"></i>`
}
function itemSlip(d,k,brief=false){
 const tags=[d.binding,d.className&&'限'+d.className,d.req&&'需要等级 '+d.req,d.faction].filter(Boolean);
 const info=(d.stats||'').split(/\s*·\s*/).filter(v=>v&&!(/^\d+[^ ]* 伤害$|^速度 |^DPS /.test(v)&&d.damage&&d.dps&&d.speed));
 const stats=info.map(s=>`<span class="${/命中|暴击|爆击|防御|躲闪|精准|招架|法术|治疗|攻击强度|攻速|速度提高|格挡|提高|几率/.test(s)?'green':''}">${esc(s)}</span>`).join('');
 const buy=d.url|| (d.id?'https://gearinsight.app/wow/forever/db/item/'+d.id:'');
 return `<section class="slip ${brief?'brief':''}">
 <div class="itemHead">${gameIcon(d.icon,d.name,d.quality,'big')}<div><h2 class="${grade(d.quality)}">${esc(d.name)}</h2>${d.en&&d.en!==d.name?`<small>${esc(d.en)}</small>`:''}<div class="ilvl">${esc([d.quality,d.ilvl?'物品等级 '+d.ilvl:null,d.type||slotTitle(k)].filter(Boolean).join('　'))}</div></div></div>
 ${tags.length?`<div class="tagsLine">${tags.map(esc).join('　')}</div>`:''}
 ${d.damage&&d.speed&&d.dps?`<div class="weaponLine"><div><span>基础伤害</span><b>${esc(d.damage)}</b></div><div><span>速度</span><b>${Number(d.speed).toFixed(2)}</b></div><div><span>每秒伤害</span><b>${esc(d.dps)}</b></div></div>`:''}
 ${stats?`<div class="statLines">${stats}</div>`:''}
 ${d.effect&&d.effect!==d.stats?`<div class="effect">${esc(d.effect)}</div>`:''}
 ${d.variant?'<small>同名装备可能有不同版本，未套用其他版本的属性。</small>':!stats&&!d.effect&&!d.damage?'<small>此版本暂无已核对的属性明细</small>':''}
 ${!brief&&d.setName?`<div class="setBox"><b>${esc(d.setName)}</b>${(d.setBonuses||[]).map(s=>`<small>${esc(s)}</small>`).join('')}</div>`:''}
 <div class="itemSource">${(d.acquisition||[['获取',d.src]]).map(([label,value])=>`<div><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div>
 ${brief&&!d.past&&!d.person?enchSummary(d,true,d.battle?currentField():pveData()):''}${brief&&(d.person||d.past)?'':brief&&d.donor?`<div class="footRate">补位实装　<b>${name(d.donor)}</b></div>`:brief?`<div class="footRate">${d.base?'组内穿戴率':'穿戴率'}　<b>${pctText(d)}</b></div>`:buy?`<div class="origin">${link(buy,'物品数据库')}<small>#${d.id}</small></div>`:''}
 </section>`
}
function bindTips(){
 const box=document.createElement('div');box.id='tip';box.setAttribute('role','tooltip');document.body.append(box);
 const targets='.equip,.talNode,.skillRow,.line .pick';
 let current=null,timer,keyboard=false,originX,originY,dismissed=null;
 function clear(){
   clearTimeout(timer);box.hidden=true;
   if(current?.getAttribute('aria-describedby')==='tip')current.removeAttribute('aria-describedby');
   current=null;keyboard=false
 }
 clear();
 function position(t){
   const a=t.getBoundingClientRect(),row=t.closest('.gearRow,.planRow,.line')?.getBoundingClientRect()||a;
   const w=box.offsetWidth,h=box.offsetHeight,gap=10;
   const maxX=document.documentElement.clientWidth-w-gap,maxY=innerHeight-h-gap;
   let left=a.left+(a.width-w)/2,top;
   // Leave the entire comparison row visible when possible, then the current cell.
   for(const r of [row,a]){
     if(r.bottom+gap<=maxY){top=r.bottom+gap;break}
     if(r.top-gap-h>=gap){top=r.top-gap-h;break}
   }
   if(top===undefined){
     top=a.top+a.bottom>innerHeight?a.top-gap-h:a.bottom+gap;
     if(a.right+gap<=maxX)left=a.right+gap;
     else if(a.left-w-gap>=gap)left=a.left-w-gap;
     else if(!keyboard)left=originX+gap<=maxX?originX+gap:originX-w-gap
   }
   box.style.left=Math.max(gap,Math.min(maxX,left))+'px';
   box.style.top=Math.max(gap,Math.min(maxY,top))+'px'
 }
 function preview(t,focus){
   clear();if(!t||panel.open)return;
   current=t;keyboard=focus;
   timer=setTimeout(()=>{
     if(!t.isConnected||panel.open||!t.matches(focus?':focus':':hover'))return;
     const v=t.dataset.val,[k,i]=v.split('|');
     let html='';
     if(t.dataset.action==='skill')html=skillBody(+k,+i,true);
     else if(t.dataset.action==='bgItem')html=itemSlip({...bgPiece(k,+i),battle:true},k,true);
     else if(t.dataset.action==='personItem'){const {x}=personItem(v);html=itemSlip({...x,person:true},x.key,true)}
     else{const x=chooseItem(v);if(x)html=itemSlip(x,k,true)}
     if(!html)return;
     box.innerHTML=html;box.hidden=false;box.scrollTop=0;position(t);
     if(!t.hasAttribute('aria-describedby'))t.setAttribute('aria-describedby','tip')
   },focus?120:270)
 }
 document.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||e.buttons||panel.open)return;
   const t=e.target.closest(targets);
   if(dismissed===t&&t)return;
   dismissed=null;
   if(!keyboard&&t===current&&(!t||!box.hidden||Math.hypot(e.clientX-originX,e.clientY-originY)<6))return;
   originX=e.clientX;originY=e.clientY;preview(t,false)
 });
 document.addEventListener('pointerout',e=>{
   if(!keyboard&&current&&!current.contains(e.relatedTarget))clear();
   if(dismissed&&!dismissed.contains(e.relatedTarget))dismissed=null
 });
 document.addEventListener('focusin',e=>{
   const t=e.target.closest(targets);
   if(e.target.matches(':focus-visible'))preview(t,true)
 });
 document.addEventListener('focusout',e=>{if(keyboard&&e.target===current)clear()});
 document.addEventListener('click',clear,true);
 // Tab may scroll a newly focused cell into view before its timer fires.
 window.addEventListener('scroll',()=>{if(!keyboard||!box.hidden)clear()},true);
 window.addEventListener('blur',clear);window.addEventListener('resize',clear);

 // Measure displayed cells only. Wrapped rings and expanded rows are real visual rows.
 let lastVertical,preferredX;
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){dismissed=current;clear();return}
   if(panel.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
      !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||
      !matchMedia('(min-width:901px)').matches||!e.target.matches('button.equip'))return;
   const table=e.target.closest('.gearPage .planTable,.gearPage .gearSection .table,.gearPage .fieldSection .table');
   if(!table)return;
   const a=e.target.getBoundingClientRect(),vertical=e.key==='ArrowUp'||e.key==='ArrowDown';
   const sign=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1;
   const x=a.left+a.width/2,y=a.top+a.height/2;
   if(!vertical||lastVertical!==e.target)preferredX=x;
   let next,nearest=Infinity,offset=Infinity;
   for(const cell of table.querySelectorAll('button.equip:enabled')){
     const b=cell.getBoundingClientRect();
     if(!b.width||!b.height||cell===e.target)continue;
     const dx=b.left+b.width/2-preferredX,dy=b.top+b.height/2-y;
     const distance=sign*(vertical?dy:dx),across=vertical?Math.abs(dx):Math.abs(dy);
     if(distance<=1||(!vertical&&across>1))continue;
     if(distance<nearest-1||(Math.abs(distance-nearest)<=1&&across<offset)){
       next=cell;nearest=distance;offset=across
     }
   }
   e.preventDefault();lastVertical=vertical?next:null;
   if(next){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'})}
 });
}
