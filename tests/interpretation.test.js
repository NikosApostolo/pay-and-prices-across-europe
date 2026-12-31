import test from 'node:test';
import assert from 'node:assert/strict';
import { flagsLabel, salaryTimeline, purchasingPower } from '../public/model.js';

test('buying power uses ratios and preserves missing values', () => {
  const data = { pay:{series:{NAC:{EL:{2020:[1000,''],2021:[1100,'']}}}},
    annualPrice:{series:{TOTAL:{EL:{2020:[100,''],2021:[125,'']}}}} };
  const last = salaryTimeline(data,'EL',2020,2021).at(-1);
  assert.ok(Math.abs(purchasingPower(last.realPay) - 88) < 1e-9);
  assert.equal(purchasingPower(null), null);
  assert.equal(purchasingPower(0),100);
  assert.equal(purchasingPower(25),125);
});

test('a break combined with a provisional flag stops comparisons', () => {
  const points = {EL:{2020:[100,''],2021:[110,'b p'],2022:[115,'']}};
  const rows = salaryTimeline({pay:{series:{NAC:points}},annualPrice:{series:{TOTAL:points}}},'EL',2020,2022);
  assert.deepEqual(rows.map(row=>row.realPay),[0,null,null]);
  assert.equal(flagsLabel('b p'),'Break in time series, Provisional');
});
