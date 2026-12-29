import {specs} from './registry.mjs';
export const classes=[...new Set(Object.keys(specs).map(k=>k.split('-')[0]))].sort();
const slots='head neck shoulder back chest wrist hands waist legs feet finger trinket mainhand offhand two-hand ranged'.split(' ');
const pct=n=>Number.isFinite(n)&&n>=0&&n<=100;
const count=n=>Number.isInteger(n)&&n>=0&&n<=5000;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const date=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))&&Date.parse(s)>Date.UTC(2026,9)&&Date.parse(s)<Date.now()+3600000;
function checkBuild(b,cls,pvp){
 const key=b.id;
 need(Object.hasOwn(specs,key)&&key.startsWith(cls+'-')&&date(b.at)&&count(b.n)&&count(b.count),'build');
 need(b.url.startsWith('https://wythic.com/en/wow-forever/class/'+cls+'/')&&/^[a-z-]+$/.test(b.url.split('/').pop()),'source');
 need(b.pts.length===3&&b.pts.every(count)&&b.trees.every(v=>[0,1,2].includes(v)),'trees');
 if(b.gif)need(/^GIF2\.[A-Za-z]+\.\d{1,40}-\d{1,40}-\d{1,40}$/.test(b.gif),'talent');
 if(!pvp)need(b.n>0&&Object.keys(b.enchants).length>=4,'enchantments');
 if(!Object.keys(b.slots).length&&pvp)return;
 need(slots.slice(0,12).every(k=>b.slots[k]?.length)&&b.slots.ranged?.length&&(b.slots.mainhand?.length||b.slots['two-hand']?.length),'slots');
 for(const [key,items] of Object.entries(b.slots)){
  need(slots.includes(key)&&items.length<=8&&items.every(x=>typeof x.en==='string'&&x.en.length&&pct(x.pct)),'equipment');
 }
 for(const [key,entry] of Object.entries(b.enchants)){
  need(slots.includes(key)&&count(entry.n)&&entry.n>0&&entry.entries.length&&entry.entries.every(x=>typeof x.name==='string'&&pct(x.pct)),'enchant');
 }
}
export function validateBatch(input){
 const rows=[];
 for(const cls of classes){
  const r=input[cls],p=r?.pvp;
  const builds=Object.entries(r.pve);
  need(r.cls===cls&&builds.length===Object.keys(specs).filter(k=>k.startsWith(cls+'-')).length,'coverage');
  for(const [id,b] of builds){need(b.id===id,'specialization');checkBuild(b,cls,false)}
  need(p.def.rankBy==='honorable_kills'&&p.def.scope==='all'&&p.def.level===60&&p.def.days===7&&p.def.topN===300&&count(p.def.known)&&p.def.known<=300&&date(p.at),'pvp scope');
  need(p.builds.length<=20&&p.builds.some(b=>b.slots.head?.length)&&p.builds.every(b=>b.url===p.url),'pvp equipment');
  for(const b of p.builds)checkBuild(b,cls,true);
  const payload=JSON.stringify(r);
  need(payload.length<580000&&!/["](?:__proto__|prototype|constructor)["]:|[<>]/.test(payload.replace(/\d>\d/g,'')),'payload');
  rows.push({key:cls,computed:Date.parse(builds[0][1].at),pvp:Date.parse(p.at),payload});
 }
 return rows;
}
export function validatePerformance(perf){
 need(date(perf.date)&&perf.raids.length===3&&perf.url==='https://kami-labs.fr/en/tier-list-wow-forever/','performance');
 for(const [i,r] of perf.raids.entries()){
  need(['hyjal','barrow','onyxia'][i]===r.id&&r.bossNames.length===r.bosses&&r.bosses>0,'raid');
  for(const id in specs){
   const v=r.rows[id];
   need(['dps','tank','healer'].includes(v.role)&&['DPS','HPS'].includes(v.unit)&&Number.isFinite(v.value)&&count(v.rank)&&count(v.total)&&v.byBoss.length===r.bosses,'raid stats');
   need(v.byBoss.every(b=>['value','first','last','rank'].every(k=>Number.isFinite(b[k]))),'boss stats');
   need(/^https:\/\/(?:forever\.|www\.)?warcraftlogs\.com\//.test(v.url),'rank URL');
  }
 }
 const payload=JSON.stringify(perf);
 need(payload.length<200000&&!/[<>]/.test(payload),'performance content');
 return {key:'performance',computed:Date.parse(perf.date),payload};
}

// GearInsight publishes the same dated edition across the 21 supported encounters.
// Keep a single upload and response, but store seven encounters per database row.
export const bossKeys=['bosses-0','bosses-1','bosses-2'];
const encounters=[[3337,"班达拉尔，巅峰守卫",28],[3338,"老暮暗潜伏者",28],[3339,"迷时军团",28],[3340,"希尔维斯翠丝·暮歌",28],[3341,"阿娜拉·寒风",28],[3342,"长者敏德雷尔",28],[3343,"追踪者静风",28],[3344,"腐朽古树",28],[3345,"深渊者加拉里斯",28],[3346,"鬼影缠身的卡斯里斯",28],[3347,"荆棘议会",28],[3348,"缚梦者尼苏斯",28],[3349,"荒野之王",26],[3491,"寒嚎",28],[3489,"恐网者卡利斯",27],[3486,"长者纠爪",28],[3483,"悲伤之井",28],[3484,"阿梅斯拉克斯",28],[3487,"德利纳尔·歌木",27],[3485,"拉弗斯与达莉莎",27],[3490,"索尼娅·暗影之谷",10]];
// Frozen slot order and caps from public/trees.json. Only local Chinese labels are accepted.
const talentCaps={
 warrior:[["武器",[["强化英勇打击",3],["偏斜",5],["强化撕裂",3],["强化冲锋",2],["强化战术掌握",3],["强化压制",2],["愤怒掌控",1],["重伤",3],["穿刺打击",1],["双手武器专精",3],["穿刺",2],["血之气息",2],["横扫攻击",1],["武器大师",5],["强化猛击",2],["强化断筋",3],["致死打击",1]]],["狂怒",[["震耳嗓音",5],["残忍",5],["余怒未消",5],["怒不可遏",5],["狂怒精准",3],["刺耳怒吼",1],["血之狂热",3],["狂怒",5],["双武器专精",5],["鲁莽挥击",1],["强化斩杀",2],["强化狂暴之怒",2],["死亡之愿",1],["饮血者",2],["强化拦截",2],["强化旋风斩",2],["乱舞",3],["嗜血",1]]],["防护",[["强化血性狂暴",2],["盾牌专精",5],["钢铁意志",3],["预知",5],["强化复仇",3],["强化雷霆一击",3],["破釜沉舟",1],["防御大师",2],["强化缴械",3],["挑衅",3],["强化破甲攻击",3],["先锋",1],["强化盾击",2],["强化盾墙",2],["震荡猛击",1],["怒火聚焦",3],["坚城",5],["盾牌猛击",1]]]],
 paladin:[["神圣",[["精神集中",5],["神圣之力",5],["治疗之光",3],["敬畏",2],["强化圣印",5],["净化之力",2],["神恩术",1],["启发",5],["神圣导能",2],["神圣精准",2],["圣光灌注",2],["圣光誓约",1],["奉献之地",2],["神圣震击",1],["无垠圣光",2],["神圣强化",5],["圣光守望",1]]],["防护",[["神圣智慧",5],["盾牌壁垒",5],["精确",3],["守护者的宠爱",2],["神圣职责",2],["圣殿骑士壁垒",1],["强化制裁之锤",3],["盾牌专精",2],["坚韧",5],["迅捷审判",1],["强化正义之怒",3],["预知",5],["坚忍",2],["神圣之盾",1],["清算",5],["钢铁信条",3],["以盾为誓",1]]],["惩戒",[["偏斜",5],["祈福",5],["强化审判",2],["定罪",3],["神圣审判",3],["辩护",3],["不灭信仰",2],["命令圣印",1],["正义追击",2],["以眼还眼",2],["神圣仲裁者",1],["双手武器专精",3],["超度邪恶",2],["忏悔",1],["复仇",3],["光芒勇士",5],["解封之怒",1]]]],
 hunter:[["野兽控制",[["致命守护",5],["耐久训练",5],["集中火力",2],["强化灵猴守护",3],["强化复活宠物",2],["寻路",2],["野兽迅捷",1],["狂怒释放",5],["强化治疗宠物",2],["凶暴",5],["召唤雄鹰",1],["灵魂联结",2],["胁迫",1],["野兽戒律",2],["狂乱",5],["狂野怒火",1]]],["射击",[["鹰眼",3],["强化震荡射击",5],["致命攻击",5],["强化钉刺",3],["效率",5],["精确瞄准",5],["疾速杀戮",2],["强化奥术射击",5],["独来独往",1],["强击光环",1],["致死射击",5],null,["急速恢复",2],["弹幕",3],["驱散射击",1],["远程武器专精",5],["狙击",1]]],["生存",[["强化追踪",5],["偏斜",5],["诱捕",5],["野蛮打击",2],["生存专家",5],["强化摔绊",3],["灵巧陷阱",2],["稳固",3],["威慑",1],["生存战术",2],["掠食者之锋",5],["反击",1],["游刃有余",2],["暴露猎物",2],["生存专家的戒律",2],["陆行鸟踢击",1],["闪电反射",5],["裂伤打击",1]]]],
 rogue:[["刺杀",[["强化凿击",3],["冷酷攻击",2],["恶意",5],["无情",3],["强化破甲",2],["强化切割",3],["精力",2],["鲜血飞溅",1],["致命偷袭",2],["恶性毒药",5],["冷血",1],["强化毒药",5],["无情打击",5],["毒针",1],["强化肾击",2],["封印命运",3],["毁伤",1]]],["战斗",[["致命一击",3],["高效打击",2],["闪电反射",5],["穿刺之伤",3],["偏斜",3],["精确",3],["强化疾跑",2],["耐久",2],["还击",1],["沉着",2],["强化脚踢",2],["完美处刑",1],["武器专家",2],["侵略",3],["双武器专精",2],["剑刃乱舞",1],["劈斩",5],["刃光乍现",5],["冲动",1]]],["敏锐",[["调整",3],["欺诈高手",3],["伺机而动",5],["卑鄙",2],["伪装",3],["强化伏击",3],["邪恶计谋",2],["先发制人",3],["预谋",1],["锯齿利刃",3],["飘忽不定",2],["鬼魅攻击",1],["迅捷脱身",2],["察觉",2],["伺机待发",1],["出血",1],["靴中剑",5],["死亡印记",1]]]],
 priest:[["戒律",[["圣光之力",5],["魔杖专精",2],["双生戒律",5],["无声消退",3],["神圣精准",3],["心灵之力",5],["殉难",2],["精神敏锐",3],["心灵专注",1],["强化真言术：盾",3],["冥想",3],["强化心灵之火",3],["强化法力燃烧",2],["灵魂守护",1],["苦修",1],["新生希望",5],["神圣庇护",3],["能量灌注",1]]],["神圣",[["暮光专注",3],["强化恢复",3],["神圣专精",5],["法术屏障",5],["神圣之怒",5],["神圣新星",1],["神恩回复",3],["灵感",3],["神圣延伸",2],["强化治疗术",3],["灼热之光",2],["神圣联结",1],["圣光连祷",2],["救赎之魂",1],["精神指引",5],["精神治疗",3],["愈合祷言",1]]],["暗影",[["暗影集中",5],["昏阙",5],["精神分流",5],["强化心灵震爆",5],["强化暗言术：痛",2],["暗影延伸",2],["强化心灵尖啸",2],["精神鞭笞",1],["强化精神鞭笞",2],["黑暗启发",5],["吸血鬼的拥抱",1],["暗影之波",3],["沉默",1],["噬灵传染",2],["提早离世",2],["黑暗",5],["暗影形态",1]]]],
 shaman:[["元素",[["传导",5],["震荡",5],["元素浩劫",3],["回响",5],["元素迅捷",3],["烈焰召唤",3],["元素集中",1],["元素防护",3],["火焰试炼",2],["风暴之眼",3],["地缚",1],["元素射程",2],["雷霆召唤",1],["闪电超载",3],["元素之怒",5],["闪电掌握",1]]],["增强",[["大地之握",2],["雷鸣猛击",5],["先祖知识",5],["守护图腾",2],["聪慧",3],["强化闪电之盾",3],["元素武器",3],["萨满专注",1],["预知",3],["坚韧",5],["乱舞",5],["风暴打击",1],["强化幽魂之狼",2],["灵魂武器",1],["精神敏锐",2],["强化风暴打击",2],["漩涡武器",5],["先知之怒",1]]],["恢复",[["强化治疗波",5],["潮汐集中",5],["全神贯注",3],["自然优雅",3],["图腾集中",5],["强化复生",2],["先祖治疗",3],["治疗专注",3],["水之护盾",1],["潮汐掌握",5],["恢复图腾",5],["法力之潮图腾",1],["治疗之道",3],["自然迅捷",1],["净化",5],["激流",1]]]],
 mage:[["奥术",[["魔杖专精",2],["强化引导",5],["奥术充沛",3],["奥术精妙",2],["魔法吸收",2],["奥术专注",5],["飞弹连射",2],["魔法协调",2],["奥术冲撞",3],["奥术冲击",1],["奥术护盾",2],["强化法术反制",2],["奥术冥想",3],["奥术愤怒",1],["气定神闲",1],["奥术心智",5],["奥术增效",3],["奥术强化",1]]],["火焰",[["烧尽",5],["助燃",5],["点燃",5],["烈焰投掷",2],["冲击",3],["燃烧之魂",3],["强化烈焰风暴",3],["炎爆术",1],["强化火焰冲击",2],["强化灼烧",3],["强化防护火焰结界",2],["热力迸发",1],["元素大师",3],["火焰重击",3],["冲击波",1],["火焰强化",3],["燃烧",1]]],["冰霜",[["冰霜障壁",2],["强化寒冰箭",5],["精准",3],["寒冰碎片",5],["冰霜撕咬",3],["强化冰霜新星",2],["极寒冰霜",3],["冰霜导能",3],["强化暴风雪",3],["冰枪术",1],["极寒延伸",2],["寒冰屏障",1],["碎冰",3],["强化冰锥术",3],["急速冷却",1],["寒冰指",2],["深冬之寒",5],["寒冰护体",1]]]],
 warlock:[["痛苦",[["强化生命分流",2],["镇压",5],["强化腐蚀术",5],["无情延伸",2],["灵魂收割",2],["强化吸取",3],["强化痛苦灾祸",2],["恶魔专注",3],["诅咒增幅",1],["恶疾",3],["怨毒",5],["夜幕",2],["疲劳诅咒",1],["生命虹吸",1],["灵魂虹吸",3],["暗影掌握",5],["折磨",1]]],["恶魔学识",[["强化生命通道",2],["强化小鬼",3],["恶魔之拥",5],["邪恶强化",5],["恶魔庇护",2],["强化虚空行者",3],["邪能活力",3],["恶魔能量",2],["强化萨亚德",3],["恶魔牺牲",1],["召唤大师",2],["屠戮",2],["恶魔支配",1],["恶魔印记",3],["强化地狱猎犬",3],["灵魂链接",1],["恶魔知识",3],["恶魔学识大师",5],["恶魔契约",1]]],["毁灭",[["毁灭延伸",2],["强化暗影箭",5],["灾祸",5],["熔岩之肤",5],["灾变",3],["清算",5],["毁灭",5],["暗影灼烧",1],["强烈",3],["苦痛之焰",3],["燃烧",1],["火焰冲撞",2],["浩劫灾祸",1],["硫磺烈火",3],["影与焰",5],["烧尽",1]]]],
 druid:[["平衡",[["星光愤怒",5],["起源",5],["月光",3],["月与星",2],["自然的威严",2],["自然延伸",2],["强化纠缠根须",3],["自然的壮美",1],["虫群",1],["复仇",5],["强化星火术",2],["繁茂",2],["自然之赐",1],["日月之蚀",3],["迷梦",5],["枭兽形态",1]]],["野性战斗",[["凶暴",5],["激怒",5],["豹之迅捷",2],["野性本能",3],["野蛮冲撞",2],["厚皮",3],["撕碎攻击",3],["野蛮暴怒",2],["野性冲锋",1],["锋利兽爪",2],["猛兽攻击",3],["割伤",1],["掠食戒律",1],["血性狂乱",2],["兽群领袖",1],["自然本能",2],["狂乱撕扯",5],["自然反射",5],["原始撕咬",1],["变形之力",1]]],["恢复",[["自然集中",5],["野性之心",5],["自然主义",5],["反射",3],["自然变形",3],["微妙",3],["自然赐福",5],["绽放",1],["宁静之魂",5],["强化回春术",3],["迅捷治愈",1],["自然迅捷",1],["生命之魂",3],["强化宁静",2],["强化愈合",5],["野性成长",1]]]]
};
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const day=s=>date(s)&&/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s).toISOString().slice(0,10)===s;
const bossFields='url points trees code boss source n count rank overall'.split(' ');
function checkBossBuild(x,id,record){
 need(exact(x,bossFields)&&x.source===record.source&&x.boss===record.boss,'boss item');
 const cls=specs[id].className,def=talentCaps[cls.toLowerCase()];
 need(typeof x.code==='string'&&x.code.startsWith('GIF2.'+cls+'.')&&/^GIF2\.[A-Za-z]+\.[0-5]{1,30}-[0-5]{1,30}-[0-5]{1,30}$/.test(x.code),'boss code');
 need(x.url==='https://gearinsight.app/fv/t?c='+x.code,'boss link');
 need(count(x.n)&&x.n>0&&x.n<=50&&count(x.count)&&x.count>0&&x.count<=x.n&&count(x.rank)&&x.rank>0&&x.rank<=50,'boss sample');
 need(typeof x.overall==='string'&&/^[1-9]\d{0,8}\+?$/.test(x.overall),'boss rank');
 need(Array.isArray(x.trees)&&x.trees.length===3,'boss tree count');
 const totals=x.code.split('.')[2].split('-').map((bits,i)=>{
  const t=x.trees[i],[name,nodes]=def[i];
  need(exact(t,['name','talents'])&&t.name===name&&Array.isArray(t.talents)&&bits.length===nodes.length,'boss tree');
  let j=0,total=0;
  for(let k=0;k<bits.length;k++){
   const points=+bits[k];if(!points)continue;
   const node=nodes[k],a=t.talents[j++];
   need(node&&points<=node[1]&&Array.isArray(a)&&a.length===3&&a[0]===node[0]&&a[1]===points&&a[2]===node[1],'boss node');
   total+=points
  }
  need(j===t.talents.length,'extra talent');
  return total;
 });
 need(x.points===totals.join('/')&&totals.reduce((a,b)=>a+b,0)===51,'boss point total');
}
export function validateBosses(input){
 need(exact(input,['from','date','collected','builds']),'boss edition');
 const {from,date:until,collected,builds}=input;
 need(day(from)&&day(until)&&day(collected)&&from<=until&&until<=collected&&until>='2026-12-16','boss dates');
 need(exact(builds,['hyjal','barrow','onyxia'])&&Array.isArray(builds.hyjal)&&Array.isArray(builds.barrow)&&Array.isArray(builds.onyxia)&&builds.hyjal.length===13&&builds.barrow.length===8&&!builds.onyxia.length,'boss coverage');
 const all=builds.hyjal.concat(builds.barrow),ids=Object.keys(specs);
 for(const [i,r] of all.entries()){
  const [bossID,name]=encounters[i];
  need(exact(r,['boss','source','specs'])&&r.boss===name&&r.source==='https://gearinsight.app/wow/forever/boss-talents?boss='+bossID+'&cls=Hunter','boss identity');
  need(exact(r.specs,ids),'boss specs');
  let available=0;
  for(const id of ids){
   const choices=r.specs[id];
   need(Array.isArray(choices)&&choices.length<=3,'boss choices');
   if(!choices.length)continue;
   available++;
   const codes=new Set();
   let found=0;
   for(const x of choices){
    checkBossBuild(x,id,r);
    need(x.n===choices[0].n&&!codes.has(x.code),'boss duplicates');
    codes.add(x.code);
    found+=x.count;
   }
   need(found<=choices[0].n,'boss samples')
  }
  need(available>=encounters[i][2],'missing boss coverage')
 }
 return bossKeys.map((key,i)=>{
  const payload=JSON.stringify({from,date:until,collected,records:all.slice(i*7,i*7+7)});
  need(new TextEncoder().encode(payload).length<1800000,'boss chunk size');
  return {key,computed:Date.parse(until),payload}
 })
}
export function mergeBossRows(rows){
 const parts=bossKeys.map(k=>rows.find(r=>r.key===k));
 if(!parts.every(r=>r&&r.checked===parts[0].checked))return null;
 const pages=parts.map(r=>JSON.parse(r.payload));
 const {from,date,collected}=pages[0];
 if(!pages.every(r=>r.date===date&&r.from===from&&r.collected===collected&&r.records?.length===7))return null;
 const all=pages.flatMap(r=>r.records);
 return {key:'bosses',checked:parts[0].checked,payload:JSON.stringify({from,date,collected,builds:{hyjal:all.slice(0,13),barrow:all.slice(13),onyxia:[]}})}
}
