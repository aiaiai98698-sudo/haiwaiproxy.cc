import fs from 'node:fs';
import path from 'node:path';

const brands = JSON.parse(fs.readFileSync(path.resolve('src/data/brands.json'), 'utf8'));
const assert = (cond, msg) => {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
  console.log('PASS:', msg);
};

function calc(subset) {
  const iepl = subset.filter((b) => b.networkFlags.hasIepl);
  const iplc = subset.filter((b) => b.networkFlags.hasIplc);
  const bgp = subset.filter((b) => b.networkFlags.hasBgp);
  const both = subset.filter((b) => b.networkFlags.hasIepl && b.networkFlags.hasIplc);
  const either = subset.filter((b) => b.networkFlags.hasIepl || b.networkFlags.hasIplc);
  const vless = subset.filter((b) => b.networkFlags.hasVless);
  const groups = { iepl_only: [0, 0], iplc_only: [0, 0], both_iepl_iplc: [0, 0], neither: [0, 0] };
  for (const b of subset) {
    const g = b.networkFlags.lineGroup;
    groups[g][0] += 1;
    if (b.hasHistoricalPerfText) groups[g][1] += 1;
  }
  return { n: subset.length, iepl: iepl.length, iplc: iplc.length, bgp: bgp.length, both: both.length, either: either.length, vless: vless.length, groups };
}

const all = calc(brands);
const active = calc(brands.filter((b) => !b.isHistorical));

assert(all.n === 34 && all.iepl === 21 && all.iplc === 8 && all.bgp === 2 && all.both === 2 && all.either === 27 && all.vless === 19, `All 34 stats: ${JSON.stringify(all)}`);
assert(active.n === 30 && active.iepl === 19 && active.iplc === 7 && active.bgp === 2 && active.either === 24 && active.vless === 17, `Active 30 stats: ${JSON.stringify(active)}`);
assert(all.groups.iepl_only[0] === 19 && all.groups.iepl_only[1] === 5, 'Cross-tab iepl_only 19/5');
assert(all.groups.iplc_only[0] === 6 && all.groups.iplc_only[1] === 4, 'Cross-tab iplc_only 6/4');
assert(all.groups.both_iepl_iplc[0] === 2 && all.groups.both_iepl_iplc[1] === 2, 'Cross-tab both 2/2');
assert(all.groups.neither[0] === 7 && all.groups.neither[1] === 5, 'Cross-tab neither 7/5');
console.log('[network:stats] Recomputed and matched all benchmark counts.');
