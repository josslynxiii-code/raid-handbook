
'use strict';
let activeTree=-1,custom=false,displayList=false;
function resetTree(){activeTree=-1;custom=false}
const baseBuild=()=>talentList()[st.talent]||talentList()[0];
const draftKey=()=>mainField()?'pvp:'+st.id:st.id;
const codeNow=()=>custom&&saved.custom?.[draftKey()]||baseBuild().code;
function pointMatrix(code=codeNow()){
 const digits=code.split('.')[2].split('-');
 return treeData[cl()].map(({nodes},t)=>nodes.map(x=>+digits[t][x.idx]||0))
}
function sums(matrix){return matrix.map(a=>a.reduce((x,y)=>x+y,0))}
const total=points=>points.reduce((a,b)=>a+b,0);
function validate(matrix){
 const trees=treeData[cl()];
 const sumsArr=sums(matrix);
 if(total(sumsArr)>51)return '已经用完 51 点，请先从其他天赋减点';
 for(let t=0;t<3;t++){
   const {nodes,name}=trees[t];
   for(let i=0;i<nodes.length;i++){
     const x=nodes[i],value=matrix[t][i];
     if(!value)continue;
     if(value>x.max||value<0)return '已到达该天赋的点数限制';
     if(x.req!=null&&matrix[t][x.req]<nodes[x.req].max)return `「${x.name}」需要先点满「${nodes[x.req].name}」`;
     const spent=matrix[t].reduce((s,k,j)=>s+(nodes[j].row<x.row?k:0),0);
     if(spent<x.need)return `「${x.name}」需要在${name}系前 ${x.row-1} 层投入 ${x.need} 点`;
   }
 }
 return ''
}
function changeSkill(t,i,delta){
 const next=pointMatrix();next[t][i]+=delta;
 const error=validate(next);if(error)return {error};
 let parts=codeNow().split('.'),s=parts[2].split('-').map(x=>[...x]);
 s[t][treeData[cl()][t].nodes[i].idx]=String(next[t][i]);parts[2]=s.map(x=>x.join('')).join('-');
 return {code:parts.join('.')}
}
function useCustom(code){
 custom=true;(saved.custom??={})[draftKey()]=code;persist()
}
function nodeAdoption(node){
 if(mainField())return isFieldPlayer()?null:currentField()?.picks?.[node.id];
 return b[st.id].top.picks.find(a=>a[0]===node.name||a[0]===node.alias)?.[3]
}
function skillBody(t,i,brief=false){
 const tree=treeData[cl()][t],node=tree.nodes[i],matrix=pointMatrix(),n=matrix[t][i],pc=nodeAdoption(node);
 const player=mainField()&&isFieldPlayer();
 const label=mainField()?'战场流派采用率':'团本前100采用率';
 const sample=mainField()?currentField()?.count:b[st.id].top.n;
 const stat=player?esc(currentPlayer().name)+' · 玩家加点　<b>'+pointMatrix(currentPlayer().code)[t][i]+' 点</b>':
     label+'　<b>'+(pc!=null?pc+'%':'未列出')+'</b>'+(brief?'':'<small>按 '+sample+' 名可读角色统计，至少投入 1 点即计入。</small>');
 let req=node.req!=null?tree.nodes[node.req]:null;
 return `<div class="skillBody">
 <div class="itemHead">${gameIcon(node.icon,node.name,'','big')}<div><h2>${esc(node.name)}</h2><div class="ilvl">${tree.name} · 第 ${node.row} 层　${n} / ${node.max} 点</div></div></div>
 ${node.desc?`<p><span>${node.max===1?'效果':'点满效果'}</span>${esc(node.desc)}</p>`:''}
 ${node.need?`<div class="unlock">${tree.name}系需投入 ${node.need} 点${req?'，并点满'+esc(req.name):''}</div>`:''}
 <div class="footRate">${stat}</div></div>`
}
function skillModal(v){
 const [t,i]=v.split('|').map(Number),n=pointMatrix()[t][i],x=treeData[cl()][t].nodes[i];
 let before=changeSkill(t,i,-1),after=changeSkill(t,i,1);
 const modify=(delta,err)=>`<button ${attr(delta===1?'addPoint':'dropPoint',v)} class="quiet" ${err?'disabled':''} aria-label="${delta===1?'加一点':'减一点'}">${delta===1?'＋':'−'}</button>`;
 let left=51-total(sums(pointMatrix()));
 modal('天赋详情',`${skillBody(t,i)}
 <div class="pointTools"><div>${modify(-1,before.error)}<b>${n} / ${x.max}</b>${modify(1,after.error)}</div><span>剩余 ${left} 点</span></div>
 <p class="subnote">${esc(n&&before.error?before.error:n<x.max&&after.error?after.error:'调整后自动保存为「我的加点」，可随时切回样本配点。')}</p>`)
}
function wire(tree,j,points){
 const n=tree.nodes[j],from=tree.nodes[n.req],lit=points[n.req]===from.max,dx=n.col-from.col,dy=n.row-from.row;
 let style=`left:${(from.col-.5)*25}%;top:${(from.row-.5)*100/7}%;${dy?'height:'+dy*100/7+'%':'width:'+dx*25+'%'}`;
 return `<span aria-hidden="true" class="wire ${lit?'lit':''} ${dx?'side':'vert'}" style="${style}"></span>`
}
function treeView(x){
 const matrix=pointMatrix(),dist=sums(matrix),compare=pointMatrix(custom?x.code:talentList()[0].code),ts=treeData[cl()];
 const selected=activeTree>=0?activeTree:dist.indexOf(Math.max(...dist));
 const customButton=saved.custom?.[draftKey()]?button('loadMine','',ico('save',15)+'我的加点',custom?'quiet highlighted':'quiet'):'';
 const controls=`<div class="treeControls"><div class="left">${button('toggleList','',ico(displayList?'tree':'list',16)+(displayList?'查看天赋树':'加点明细'),'quiet')}${customButton}${custom?button('backBuild','','回到原方案','quiet'):''}</div><div class="right"><span>${custom?'我的加点　':''}已用 <b>${total(dist)} / 51</b> 点</span>${button('clearTree','',ico('reset',14)+'从零加点','quiet','从零开始加点')}</div></div>`;
 let list=ts.map((tree,t)=>`<div class="card tree"><h3><span class="diamond"></span>${esc(tree.name)}<b>${dist[t]} 点</b></h3>${tree.nodes.map((node,i)=>{
   const a=matrix[t][i];return a?button('skill',t+'|'+i,gameIcon(node.icon,node.name)+`<span>${esc(node.name)}</span><b>${a} / ${node.max}</b>`,'skillRow'):''
 }).join('')||'<p class="subnote">本系未投入点数</p>'}</div>`).join('');
 const switcher=`<div class="mobileTrees">${ts.map((q,k)=>button('treeFocus',k,q.name+` <b>${dist[k]}</b>`,k===selected?'highlighted':'')).join('')}</div>`;
 const forest=ts.map((tree,t)=>`<section class="talTree tree${t} ${t===selected?'treeCurrent':''}">
 <div class="treeHead"><h3>${tree.name}</h3><b>${dist[t]} 点</b></div>
 <div class="branch">${tree.nodes.map((node,i)=>node.req==null?'':wire(tree,i,matrix[t])).join('')}
 ${tree.nodes.map((node,i)=>{
   const a=matrix[t][i],diff=a-compare[t][i],title=esc(node.name+' '+a+'/'+node.max);
   return `<button class="talNode ${!a?'inactive':a===node.max?'full':'part'}" ${attr('skill',t+'|'+i)} aria-label="${title}" style="grid-column:${node.col};grid-row:${node.row}">${gameIcon(node.icon,node.name)}<b>${a}/${node.max}</b>${diff?`<span class="${diff>0?'added':'removed'}">${diff>0?'+':''}${diff}</span>`:''}</button>`
 }).join('')}</div></section>`).join('');
 return `${controls}${displayList?`<div class="trees">${list}</div>`:`${switcher}<div class="forest">${forest}</div>`}
 <div class="treeLegend"><span><i></i>已点满</span><span><i></i>已投入</span><span><i></i>未投入</span><small>${mainField()&&isFieldPlayer()?'点击图标查看效果和玩家加点。':'点击图标查看效果和采用率。'}${custom?'角标对比当前参考方案。':'调整后单独保存。'}</small></div>`
}
function handleTalent(a,v){
 if(a==='skill'){skillModal(v);return true}
 if(a==='addPoint'||a==='dropPoint'){
    let [t,i]=v.split('|').map(Number);let next=changeSkill(t,i,a==='addPoint'?1:-1);if(next.error){toast(next.error);return true}
    useCustom(next.code);activeTree=t;render();skillModal(v);return true
 }
 if(a==='treeFocus')activeTree=+v;
 else if(a==='toggleList')displayList=!displayList;
 else if(a==='backBuild')resetTree();
 else if(a==='loadMine'){custom=true;activeTree=-1}
 else if(a==='clearTree'){
   modal('从零开始加点',`<p>保留所有样本配点，仅重置这个专精的${mainField()?' PvP ':' PvE '}个人加点。之后点击图标即可分配 51 点。</p><div class="confirm">${button('close','','取消','quiet')}${button('clearMine','','重置我的加点','primary')}</div>`);return true
 }
 else if(a==='clearMine'){
   panel.close();let code=baseBuild().code.split('.');code[2]=code[2].replace(/\d/g,'0');useCustom(code.join('.'));activeTree=0;displayList=false
 }else return false;
 render();return true
}
