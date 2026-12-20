import brandsData from '../data/brands.json';
import plansData from '../data/plans.json';
import regionsData from '../data/regions.json';
import networkStatsData from '../data/network-stats.json';
import perfHistoryData from '../data/performance-history.json';
import gsySupplementData from '../data/guangsuyun-supplement.json';
import clientsData from '../data/clients.json';
import aiToolsData from '../data/ai-tools.json';
import freeResourcesData from '../data/free-resources.json';
import shortDramaData from '../data/short-drama-tools.json';
import evidenceData from '../data/evidence-manifest.json';
import sourceManifestData from '../data/source-manifest.json';

export type BrandRecord = (typeof brandsData)[number];
export type PlanRecord = (typeof plansData)[number];
export type RegionRecord = (typeof regionsData)[number];
export type ClientRecord = (typeof clientsData)[number];
export type AiToolRecord = (typeof aiToolsData)[number];
export type FreeResourceRecord = (typeof freeResourcesData)[number];
export type ShortDramaRecord = (typeof shortDramaData)[number];

export const brands = brandsData;
export const plans = plansData;
export const regions = regionsData;
export const networkStats = networkStatsData;
export const performanceHistory = perfHistoryData;
export const guangsuyunSupplement = gsySupplementData;
export const clients = clientsData;
export const aiTools = aiToolsData;
export const freeResources = freeResourcesData;
export const shortDramaTools = shortDramaData;
export const evidenceManifest = evidenceData;
export const sourceManifest = sourceManifestData;

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return brands.find((b) => b.slug === slug);
}

export function getPlansByBrand(brandId: string): PlanRecord[] {
  return plans.filter((p) => p.brandId === brandId);
}

export function getRegionBySlug(slug: string): RegionRecord | undefined {
  return regions.find((r) => r.slug === slug);
}

export function getSpeedtestAsset(brandId: string) {
  return evidenceManifest.speedtestBatch.assets.find((a) => a.brandId === brandId) || null;
}

export function getAffiliateConfig(brandId: string) {
  const b = brands.find((x) => x.id === brandId);
  if (!b || !b.affiliateUrl) return null;
  // Exact original URL preserved verbatim (hash, code, parameters, casing)
  return {
    brandId: b.id,
    brandName: b.name,
    originalUrl: b.affiliateUrl,
    coupon: b.coupon,
    status: b.affiliateStatus,
    rel: 'nofollow sponsored noopener',
    disclosure: '含推广链接，通过链接注册可能为本站带来佣金。',
  };
}

export function getDataCounts() {
  return {
    sourceFiles: sourceManifest.files.length,
    brandsTotal: brands.length,
    brandsCommercial: brands.filter((b) => b.isCommercialRecommended).length,
    brandsHistorical: brands.filter((b) => b.isHistorical).length,
    plansTotal: plans.length,
    regionsTotal: regions.length,
    perfHistoryTotal: performanceHistory.length,
    perfHistoryBrands: new Set(performanceHistory.map((p) => p.brandId)).size,
    speedtestScreenshots: evidenceManifest.speedtestBatch.count,
    gsyMiaoKoScreenshots: evidenceManifest.guangsuyunMiaoKo.count,
    clientsTotal: clients.length,
    aiToolsTotal: aiTools.length,
    freeResourcesTotal: freeResources.length,
    shortDramaTotal: shortDramaTools.length,
    keywordsTotal: brands.reduce((s, b) => s + b.candidateKeywords.length, 0),
    faqsTotal: brands.reduce((s, b) => s + b.faqs.length, 0),
  };
}
