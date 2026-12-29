// Run with node --test scripts/field-sources.test.cjs on either edition.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const site=path.join(__dirname,fs.existsSync(path.join(__dirname,'../site/field.js'))?'../site':'../public');
const read=name=>fs.readFileSync(path.join(site,name),'utf8');
const catalog=JSON.parse(read('more-items.json'));
const sample=JSON.parse(read('field-sample.json'));
const ctx=vm.createContext({library:JSON.parse(read('items.json')),cat:catalog,sample,wear:{},esc:String,grade:()=>'',iconFor:()=>''});
vm.runInContext(['data','field-sources','field'].map(f=>read(f+'.js')).join('\n')+'\ncatalog=cat;installField(sample);this.sources=fieldSources',ctx);
const piece=ctx.sources.piece;
function check(item){
 assert.ok(item.name&&item.src&&item.srcShort&&item.acquisition.length>0);
 assert.doesNotMatch(item.src,/undefined|NaN/);
 assert.ok(ctx.fieldItemLabel(item).includes(item.srcShort));
}
test('both factions, every published battleground slot and paired ring / trinket',()=>{
 const feeds=[sample];
 if(fs.existsSync(path.join(site,'ledger.json')))feeds.push(JSON.parse(read('ledger.json')).data);
 let checked=0;
 for(const feed of feeds)for(const c of Object.values(feed))for(const b of c.pvp?.builds||[])
  for(const [slot,items] of Object.entries(b.slots))for(const raw of items){
   const a=ctx.sources.paired(raw);
   for(const faction of ['Alliance','Horde']){
    const selected=faction==='Horde'&&a.horde?a.horde:a;
    const x=piece(selected,slot,faction);
    check(x);
    if(feed===sample)assert.doesNotMatch(x.src,/待核实|^(商人|制造|战场军需官|任务)$/);
    if(selected.type==='seal')assert.match(x.src,new RegExp('R'+selected.rank+' '));
    checked++;
   }
  }
 assert.ok(checked>5000);
});
test('individual snapshots use their own faction and every recorded item has a source',()=>{
 let count=0;
 for(const p of catalog.players)for(const [k,v] of Object.entries(p.gear))for(const [i,en] of [v].flat().entries())if(en){
  const x=ctx.playerPiece(p,k,i);check(x);
  assert.doesNotMatch(x.src,/待核实|^(商人|战场军需官|制造|任务)$/);
  count++;
 }
 assert.ok(count>1700);
});
test('seal cost excludes the base item and the total includes it exactly once',()=>{
 const x=piece({en:"Premier Field Marshal's Plate Helm",type:'seal',rank:13,cost:'Seal cost: 2,650 Honor'},'head','Alliance');
 assert.match(x.src,/暴风城.*9000 荣誉.*山谷荣誉奖章 ×15.*R13.*2650 荣誉.*无畏印记.*11650 荣誉/);
 const y=piece({en:'Premier Plate Helm',type:'honor'},'head','Alliance');
 assert.match(y.src,/9000 荣誉/);
 assert.doesNotMatch(y.src,/无畏印记/);
});
test('shared reputation items, faction-specific pairs and reissued gear are disambiguated',()=>{
 const ring={id:19325,en:"Don Julio's Band"};
 assert.match(piece(ring,'finger','Alliance').src,/雷矛卫队达到崇拜/);
 assert.match(piece(ring,'finger','Horde').src,/霜狼氏族达到崇拜/);
 const pair=ctx.sources.paired({en:"Defiler's Epaulets / Highlander's Epaulets"});
 assert.match(piece(pair,'shoulder','Alliance').src,/阿拉索联军/);
 assert.match(piece(pair.horde,'shoulder','Horde').src,/污染者/);
 const q={en:'Justice Epaulets',candidateIds:[273914,280935]};
 assert.match(piece(q,'shoulder','Alliance').src,/锻造.*海加尔峰/);
 assert.doesNotMatch(piece({...q,id:273914},'shoulder','Alliance').src,/海加尔峰/);
 assert.doesNotMatch(piece({...q,id:280935},'shoulder','Alliance').src,/锻造/);
});
