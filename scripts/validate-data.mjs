import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve('src/data');
const read = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));

const brands = read('brands.json');
const plans = read('plans.json');
const perf = read('performance-history.json');
const gsy = read('guangsuyun-supplement.json');
const clients = read('clients.json');
const ai = read('ai-tools.json');
const fr = read('free-resources.json');
const sd = read('short-drama-tools.json');
const regions = read('regions.json');

const assert = (cond, msg) => {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
  console.log('PASS:', msg);
};

assert(brands.length === 34, `Brands count === 34 (got ${brands.length})`);
assert(new Set(brands.map((b) => b.id)).size === 34, 'All 34 brand IDs are unique');
assert(brands.filter((b) => b.isCommercialRecommended).length === 15, 'Commercial recommended brands === 15');
assert(brands.filter((b) => b.isHistorical).length === 4, 'Historical archive brands === 4');
assert(plans.length === 231, `Plans price rows === 231 (got ${plans.length})`);
assert(perf.length === 80, `Historical perf text records === 80 (got ${perf.length})`);
assert(new Set(perf.map((p) => p.brandId)).size === 16, 'Historical perf brands === 16');
assert(gsy.sharedCoverageDeclaration.quantifiedSum === 57, 'Guangsuyun quantified region sum === 57');
assert(gsy.affiliateUrl === 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y', 'Guangsuyun exact affiliate URL preserved');
assert(clients.length === 28, `Clients === 28 (got ${clients.length})`);
assert(ai.length === 45, `AI tools === 45 (got ${ai.length})`);
assert(fr.length === 48, `Free resources === 48 (got ${fr.length})`);
assert(sd.length === 40, `Short drama tools === 40 (got ${sd.length})`);
assert(regions.length === 12, `Regions indexed === 12 (got ${regions.length})`);

// Check zero unquantified regions coerced to 0
const gsyBrand = brands.find((b) => b.id === 'guangsuyun');
const uk = gsyBrand.regionsMentioned.find((r) => r.regionId === 'united-kingdom');
assert(uk && uk.quantity === null, 'Unquantified region (UK) uses null, never 0');

// Check custom-only dedicated IP scoping
const litePlan = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('轻量'));
const customPlan = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('定制'));
assert(litePlan && !litePlan.isCustomDedicated && litePlan.ipClaimScope === 'not_specified_as_dedicated', 'Guangsuyun 99y lite plan is NOT marked dedicated IP');
assert(customPlan && customPlan.isCustomDedicated, 'Guangsuyun 680y custom plan IS scoped as custom dedicated');

// Check 147 plan is one-time total
const plan147 = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('147'));
assert(plan147 && plan147.trafficScope === 'total_onetime' && plan147.trafficGb === 247, 'Guangsuyun 147 plan is 247GB total one-time');

// Check 99y yearly equiv
assert(litePlan.price === 99 && litePlan.monthlyEquivalent === 8.25, 'Guangsuyun 99y yearly equiv === 8.25/mo');

console.log('[data:validate] All dataset invariants passed.');
