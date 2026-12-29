// Refresh only verified, public game statistics. Personal checklists stay in the visitor's browser.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {collect} from './collect.mjs';
import {validate} from './validate.mjs';
const file = new URL('../site/ledger.json',import.meta.url);
const tmp = new URL('../site/ledger.json.tmp',import.meta.url);
const read = path => validate(JSON.parse(readFileSync(path,'utf8')));
const previous=read(file);
const keys=Object.keys(previous.checked);
const input=process.argv[2]||'--check';
if(!['--check','--refresh'].includes(input)) throw Error('Expected --check or --refresh');
if (input==='--refresh') {
  const next=validate(await collect(previous));
  const retained=keys.filter(k=>next.checked[k]===previous.checked[k]);
  if (keys.some(k=>next.checked[k]<previous.checked[k])) throw Error('Stale snapshot');
  if (retained.length) console.warn('::warning::沿用上次核对的数据 '+retained.join(', '));
  if (retained.length===keys.length) throw Error('未获得新的有效数据，保留线上版本');
  writeFileSync(tmp,JSON.stringify(next)+'\n','utf8');
  read(tmp);
  renameSync(tmp,file);
  console.log('本次成功核对',keys.filter(k=>!retained.includes(k)).join(', '));
}
const {data}=read(file);
console.log('9 个职业、28 个团本专精及战场统计通过校验，团本表现截至',data.performance.date,'首领加点截至',data.bosses.date);
