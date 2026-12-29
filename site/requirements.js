'use strict';
// The rating order is editorial. Percentages below are boss attack table thresholds, not adoption metrics.
// @ = the relevant primary hit cap. Similar priority does not imply exact numerical equivalence.
const specializations={
 'warrior-arms':['@>武器伤害>暴击>力量=攻强','双手技能按 8% 校验。武器伤害同时看上限和速度。'],
 'warrior-fury':['@>暴击>力量=攻强>急速','按主手技能校验。双持普通攻击仍可能未命中，狂怒精准只影响副手。'],
 'warrior-protection':['耐力=护甲>防御（440 免爆）>@>格挡值=力量','优先保留盾牌。命中只衡量近战技能的稳定性，无法说明是否免爆。'],
 'paladin-holy':['治疗效果>暴击>智力>回蓝','治疗不要求进攻命中。启发让治疗暴击帮助回蓝，长战斗要看续航。'],
 'paladin-protection':['耐力=护甲>防御（440 免爆）>@>法强=格挡值','主目标是近战命中。神圣法术另看法术命中，法强用于稳定仇恨。'],
 'paladin-retribution':['@>武器伤害>力量=法强>暴击','按双手近战技能校验。法术部分另算，未把该部分当成近战门槛。'],
 'hunter-beastmastery':['@>敏捷>攻强=暴击>智力','按猎人本人的远程攻击校验。宠物词条和宠物技能另算。'],
 'hunter-marksmanship':['@>远程武器伤害>敏捷>暴击=攻强','瞄准射击等技能看远程武器，双手近战武器主要提供属性。'],
 'hunter-survival':['@>敏捷=力量>暴击>攻强','近战与远程技能以 8% 为目标。双持普通攻击和陷阱分别判定。'],
 'rogue-assassination':['@>敏捷>暴击=攻强>额外命中','优先匕首。毒药与近战技能命中分开判断，双持白字也能从额外命中获益。'],
 'rogue-combat':['@>主手伤害>敏捷=攻强>暴击','8% 对应近战技能。双持普通攻击还会受益于额外命中。'],
 'rogue-subtlety':['@>敏捷>攻强=暴击>额外命中','优先确保起手与终结技稳定，双持普通攻击另计。'],
 'priest-discipline':['治疗效果>暴击>智力=精神','治疗与护盾无需进攻命中。神圣庇护使直接治疗暴击转化为吸收效果。'],
 'priest-holy':['治疗效果>精神>智力=回蓝>暴击','治疗没有命中门槛。精神指引可把精神转化为额外治疗。'],
 'priest-shadow':['@>暗影法伤=法强>智力>暴击','暗影集中只抵扣暗影法术的命中需求。其他系法术另行核对。'],
 'shaman-elemental':['@>法强>暴击>智力=回蓝','按伤害法术算命中。闪电类法术同时受法强和暴击影响。'],
 'shaman-enhancement':['@>武器伤害>力量=法强>暴击','同时核对近战技能和伤害法术。漩涡武器只补法术命中。'],
 'shaman-restoration':['治疗效果>智力=暴击>回蓝>精神','治疗不要求命中。水之护盾使治疗暴击也能帮助延长续航。'],
 'mage-arcane':['@>法强=智力>暴击>回蓝','精准影响所有法术。智力也有助于维持奥术循环。'],
 'mage-fire':['@>法强=暴击>智力','精准影响所有法术。点燃等天赋使暴击对火焰输出格外重要。'],
 'mage-frost':['@>法强>暴击>智力','精准影响所有法术。按首领作战考虑，不假设目标可以被冻结。'],
 'warlock-affliction':['@>暗影法伤=法强>智力>暴击','持续伤害优先稳定命中。暗影法伤只作用于相应法术。'],
 'warlock-demonology':['@>法强>暴击=智力','综合方案只有 1 点镇压。团前配装另附镇压 5 点的调整方案，宠物增益另算。'],
 'warlock-destruction':['@>法强>暴击>智力','火焰与暗影法术都先满足命中，单系伤害只对相应法术有效。'],
 'druid-balance':['@>法强>暴击=智力>回蓝','自然延伸提供命中。自然或奥术伤害仅适用于对应法术。'],
 'druid-feral':['@>敏捷=力量>攻强>暴击','按猫形态近战技能核对。不把武器面板秒伤直接当作变形后的伤害。'],
 'druid-guardian':['耐力=护甲>敏捷=防御（440 免爆）>@>力量','熊形态不能格挡。面板护甲与物品护甲加总不同，变形加成另计。'],
 'druid-restoration':['治疗效果>精神>智力=回蓝>暴击','持续治疗不要求命中。精神同时影响回复与绽放等效果。']
};
const skillHits={
 paladin:['精确',1,2,1], hunter:['稳固',2,7,1], rogue:['精确',1,5,1], priest:['暗影集中',2,0,1],
 shaman:['潮汐集中',2,1,1], mage:['精准',2,2,2], warlock:['镇压',0,1,1], druid:['自然延伸',0,5,2]
};
const demoId='warlock-demonology';
const prepCode='GIF2.Warlock.05000000000000000-0305003201220301351-0050055000000000';
const prec1=n=>Math.round(n*10)/10;
const pc=n=>prec1(n)+'%';
function requirements(id,code=b[id].code){
 const c=cl(id),isHeal=role(id)==='healer',tank=role(id)==='tank';
 const spell=c==='mage'||c==='warlock'||id==='priest-shadow'||id==='druid-balance'||id==='shaman-elemental';
 const cap=isHeal?0:spell?17:8;
 const ranks=code.split('.')[2].split('-');
 const rank=(t,i)=>Number(ranks[t][i]);
 const h=skillHits[c];
 const label=spell?(c==='priest'?'暗影命中':'法术命中'):c==='hunter'&&id!=='hunter-survival'?'远程命中':'技能命中';
 const pts=cap&&h?rank(h[1],h[2]):0;
 const bonus=pts?pts*h[3]:0;
 const defense=tank?(c==='warrior'?rank(2,3)*4:c==='paladin'?rank(1,11)*4:0):0;
 const secondary=id==='shaman-enhancement'?bonus+[0,1,3,5,7,9][rank(1,16)]:
  c==='paladin'&&!isHeal?bonus+rank(0,9)*4:c==='rogue'?bonus:null;
 return {id,code,cap,bonus,defense,secondary,label,tank,isHeal,spell,pts,talent:h?.[0]||'',required:Math.max(0,cap-bonus)};
}
function currentReq(){
 return requirements(st.id,codeNow())
}
function priorityCard(){
 const a=currentReq(), [order]=specializations[st.id];
 const line=order.split(/([>=])/).map(t=>t==='@'?`<b>${a.label}（${pc(a.cap)}达标）</b>`:t==='>'||t==='='?`<i>${esc(t)}</i>`:`<span>${t}</span>`).join('');
 const text=a.isHeal?'治疗无需命中':`装备命中需 ${pc(a.required)}${a.bonus?' · '+a.talent+' +'+pc(a.bonus):''}`;
 return `<button class="priorities" ${attr('rules','')} aria-label="属性优先级与达标要求，查看计算依据"><span class="prioLabel">属性优先级</span><span class="prioLine">${line}</span><span class="prioNote">${text}${ico('info',15)}</span></button>`
}
const secondaryName=id=>cl(id)==='rogue'?'毒药':cl(id)==='paladin'?'神圣法术':'伤害法术';
function reqDescription(a){
 const q=!!a.cap;
 return `<div class="rqDetail"><h3>${name(a.id)} · 60 级对 63 级首领</h3>
 ${q?`<div class="eqn"><span>${a.label}目标<b>${pc(a.cap)}</b></span><i>−</i><span>${a.talent||'天赋加成'}${a.talent?' '+a.pts+' 点':''}<b>${pc(a.bonus)}</b></span><i>=</i><span>装备需补<b>${pc(a.required)}</b></span></div>`:''}
 <p>${specializations[a.id][1]}</p>
 ${a.secondary!=null?`<p>${secondaryName(a.id)}以 17% 为参照。按现有配点，装备还需提供 ${pc(17-a.secondary)}。${a.id==='shaman-enhancement'?'已计入当前漩涡武器的法术加成。':'此项独立于近战达标标记。'}</p>`:''}
 ${a.tank?`<p>单靠防御技能免受首领物理暴击的参考值为 440。基础按 300 计算，${a.defense?'预知提供 '+a.defense+' 点，':''}其余需 ${440-300-a.defense} 点。命中和免爆分开核对。</p>`:''}
 <p>属性顺序是团前取舍建议。“&gt;”代表优先考虑，“=”代表同一优先级，不表示等量收益。${q?'达标后优先补后续属性。命中无法消除躲闪、招架或法术抗性。':''}</p>
 <p>装备需求随所选天赋变化。按装备常驻词条和已确认的套装加成核算，未计种族、附魔、消耗品、外部增益、主动和触发效果。</p>
 <div class="refs">${link('https://wuxianwow.com/character-panel','无限服面板规则')}${link('https://wow.blizzard.cn/news/24303313/index.html','暴雪属性说明')}${link('https://www.x1x.tw/wow/zh-CN/talents/'+cl(a.id)+'/','职业天赋数据')}</div></div>`
}
function showRules(){
 const a=currentReq();
 modal('属性与天赋',`<article>${reqDescription(a)}<div class="actions">${button('viewTalents','','查看当前天赋','quiet')}${button('viewPlans','','查看三套配装','primary')}</div></article>`)
}
