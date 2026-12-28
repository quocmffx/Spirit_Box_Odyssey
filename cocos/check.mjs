import assert from 'node:assert/strict';
import { toCardView, SAMPLE_SNAPSHOT } from './assets/scripts/cardView.ts';
assert.deepEqual(toCardView(SAMPLE_SNAPSHOT), { title:'Linh Hạp', linhThach:'Linh thạch: 12.345', luotMo:'Lượt mở: 7' });
const state = Object.freeze({ stones:30, opens:10, ignored:'H5' });
assert.equal(toCardView(state).linhThach, 'Linh thạch: 30');
assert.equal(toCardView({stones:0,opens:0}).luotMo, 'Lượt mở: 0');
assert.equal(toCardView({stones:NaN,opens:1}).linhThach, 'Linh thạch: —');
console.log('4 checks passed');
