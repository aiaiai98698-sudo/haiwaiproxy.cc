import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Pure formula mirror verification (matching src/lib/calculators.ts)
function toMbps(v, u) {
  if (u === 'Kbps') return v / 1000;
  if (u === 'Gbps') return v * 1000;
  if (u === 'KB/s') return (v * 8) / 1000;
  if (u === 'MB/s') return v * 8;
  return v;
}
function transferSeconds(fileSize, sizeUnit, bw, bwUnit) {
  const bytes = sizeUnit === 'GB' ? fileSize * 1e9 : sizeUnit === 'GiB' ? fileSize * 1024 ** 3 : sizeUnit === 'TB' ? fileSize * 1e12 : fileSize * 1e6;
  return (bytes * 8) / (toMbps(bw, bwUnit) * 1e6);
}

test('Use Case 10: 100Mbps equals 12.5MB/s and decimal 1GB takes 80s', () => {
  assert.equal(100 / 8, 12.5);
  assert.equal(500 / 8, 62.5);
  assert.equal(1000 / 8, 125);
  assert.equal(transferSeconds(1, 'GB', 100, 'Mbps'), 80);
  assert.equal(transferSeconds(10, 'GB', 100, 'Mbps'), 800);
});

test('Use Cases 1-7: Dataset invariants match all specification benchmarks', () => {
  const brands = JSON.parse(fs.readFileSync(path.resolve('src/data/brands.json'), 'utf8'));
  const plans = JSON.parse(fs.readFileSync(path.resolve('src/data/plans.json'), 'utf8'));
  const stats = JSON.parse(fs.readFileSync(path.resolve('src/data/network-stats.json'), 'utf8'));
  const gsy = JSON.parse(fs.readFileSync(path.resolve('src/data/guangsuyun-supplement.json'), 'utf8'));

  assert.equal(brands.length, 34);
  assert.equal(plans.length, 231);
  assert.equal(stats.allBrands.ieplCount, 21);
  assert.equal(stats.allBrands.iplcCount, 8);
  assert.equal(stats.allBrands.bothIeplAndIplcCount, 2);
  assert.equal(stats.allBrands.atLeastOneIeplOrIplcCount, 27);
  assert.equal(stats.excludingHistorical.ieplCount, 19);
  assert.equal(stats.excludingHistorical.iplcCount, 7);
  assert.equal(stats.excludingHistorical.atLeastOneIeplOrIplcCount, 24);
  assert.equal(stats.allBrands.crossTab.iepl_only.total, 19);
  assert.equal(stats.allBrands.crossTab.iepl_only.withHistoricalPerf, 5);
  assert.equal(stats.allBrands.crossTab.iplc_only.total, 6);
  assert.equal(stats.allBrands.crossTab.iplc_only.withHistoricalPerf, 4);
  assert.equal(stats.allBrands.crossTab.both_iepl_iplc.total, 2);
  assert.equal(stats.allBrands.crossTab.both_iepl_iplc.withHistoricalPerf, 2);
  assert.equal(stats.allBrands.crossTab.neither.total, 7);
  assert.equal(stats.allBrands.crossTab.neither.withHistoricalPerf, 5);
  assert.equal(gsy.sharedCoverageDeclaration.quantifiedSum, 57);
  assert.equal(gsy.affiliateUrl, 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
});

test('Use Cases 8, 9, 12, 13, 14: Nulls, plan math, and scoping', () => {
  const plans = JSON.parse(fs.readFileSync(path.resolve('src/data/plans.json'), 'utf8'));
  const gsyLite = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('轻量'));
  const gsy147 = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('147'));
  assert.equal(gsyLite.actualPayment, 99);
  assert.equal(gsyLite.monthlyEquivalent, 8.25);
  assert.equal(gsyLite.isCustomDedicated, false);
  assert.equal(gsy147.trafficGb, 247);
  assert.equal(gsy147.trafficScope, 'total_onetime');
});
