import {classes,validateBatch,validatePerformance,validateBosses} from './ledger.mjs';
const keys=['performance','bosses',...classes];
export function validate(snapshot) {
  if(!snapshot?.checked || !snapshot.data ||
     Object.keys(snapshot.checked).length!==keys.length || Object.keys(snapshot.data).length!==keys.length ||
     !keys.every(k=>Number.isSafeInteger(snapshot.checked[k]) && snapshot.checked[k]>0 && snapshot.data[k])) {
    throw Error('Incomplete public ledger');
  }
  validateBatch(snapshot.data);
  validatePerformance(snapshot.data.performance);
  validateBosses(snapshot.data.bosses);
  return snapshot;
}
