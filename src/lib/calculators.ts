/**
 * Pure calculation utilities for bandwidth, file transfer time, and plan cost.
 * All formulas are deterministic, transparent, and covered by unit tests.
 */

export type BandwidthUnit = 'Kbps' | 'Mbps' | 'Gbps' | 'KB/s' | 'MB/s';
export type SizeUnit = 'GB' | 'GiB' | 'TB' | 'MB' | 'MiB';

/** Convert any supported bandwidth value to decimal Mbps. (1 Byte = 8 bit) */
export function toMbps(value: number, unit: BandwidthUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  switch (unit) {
    case 'Kbps':
      return value / 1000;
    case 'Mbps':
      return value;
    case 'Gbps':
      return value * 1000;
    case 'KB/s':
      return (value * 8) / 1000;
    case 'MB/s':
      return value * 8;
  }
}

/** Convert decimal Mbps to decimal MB/s. */
export function mbpsToMBps(mbps: number): number {
  if (!Number.isFinite(mbps) || mbps < 0) return 0;
  return mbps / 8;
}

/** Convert any supported file size to decimal bits. */
export function sizeToBits(value: number, unit: SizeUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  const bytes = (() => {
    switch (unit) {
      case 'MB':
        return value * 1e6;
      case 'GB':
        return value * 1e9;
      case 'TB':
        return value * 1e12;
      case 'MiB':
        return value * 1024 * 1024;
      case 'GiB':
        return value * 1024 * 1024 * 1024;
    }
  })();
  return bytes * 8;
}

export interface TransferResult {
  bandwidthMbps: number;
  theoreticalMBps: number;
  fileSizeBits: number;
  fileSizeGBDecimal: number;
  theoreticalSeconds: number;
  effectiveSeconds: number;
  efficiencyRatio: number;
  dailyDataGB: number;
  monthlyDataGB: number;
}

export function calculateTransfer(params: {
  fileSize: number;
  sizeUnit: SizeUnit;
  bandwidth: number;
  bandwidthUnit: BandwidthUnit;
  efficiencyPct?: number; // 1..100, user-supplied assumption
  dailyTransfers?: number;
}): TransferResult {
  const bwMbps = toMbps(params.bandwidth, params.bandwidthUnit);
  const bwBitsPerSec = bwMbps * 1e6;
  const bits = sizeToBits(params.fileSize, params.sizeUnit);
  const eff = Math.min(100, Math.max(1, params.efficiencyPct ?? 85)) / 100;
  const theoreticalSeconds = bwBitsPerSec > 0 ? bits / bwBitsPerSec : Infinity;
  const effectiveSeconds = bwBitsPerSec > 0 ? theoreticalSeconds / eff : Infinity;
  const fileSizeGBDecimal = bits / 8 / 1e9;
  const daily = Math.max(0, params.dailyTransfers ?? 1);

  return {
    bandwidthMbps: Number(bwMbps.toFixed(4)),
    theoreticalMBps: Number(mbpsToMBps(bwMbps).toFixed(4)),
    fileSizeBits: bits,
    fileSizeGBDecimal: Number(fileSizeGBDecimal.toFixed(4)),
    theoreticalSeconds: Number.isFinite(theoreticalSeconds) ? Number(theoreticalSeconds.toFixed(2)) : Infinity,
    effectiveSeconds: Number.isFinite(effectiveSeconds) ? Number(effectiveSeconds.toFixed(2)) : Infinity,
    efficiencyRatio: eff,
    dailyDataGB: Number((fileSizeGBDecimal * daily).toFixed(3)),
    monthlyDataGB: Number((fileSizeGBDecimal * daily * 30).toFixed(3)),
  };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '无法计算（带宽为 0）';
  if (seconds < 60) return `${seconds.toFixed(seconds % 1 === 0 ? 0 : 1)} 秒`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0) return `${h} 小时 ${m} 分 ${s} 秒`;
  return `${m} 分 ${s} 秒`;
}

export function calculateTeamBandwidth(params: {
  concurrentUsers: number;
  perUserMbps: number;
  headroomPct: number;
}): { baseMbps: number; recommendedMbps: number; peakMBps: number } {
  const users = Math.max(0, params.concurrentUsers);
  const perUser = Math.max(0, params.perUserMbps);
  const headroom = Math.max(0, params.headroomPct) / 100;
  const baseMbps = users * perUser;
  const recommendedMbps = baseMbps * (1 + headroom);
  return {
    baseMbps: Number(baseMbps.toFixed(2)),
    recommendedMbps: Number(recommendedMbps.toFixed(2)),
    peakMBps: Number(mbpsToMBps(recommendedMbps).toFixed(2)),
  };
}

export function calculatePlanMetrics(params: {
  price: number;
  billingMonths: number | null; // null for one-time
  trafficGb: number | null;
  trafficScope: 'monthly_reset' | 'total_onetime' | 'total_quota' | 'unknown';
  expectedMonthlyGb?: number;
}): {
  actualPayment: number;
  monthlyEquivalent: number | null;
  nominalCostPerGb: number | null;
  estimatedMonthsLasting: number | null;
  formulaNote: string;
} {
  const { price, billingMonths, trafficGb, trafficScope, expectedMonthlyGb } = params;
  const monthlyEquivalent = billingMonths && billingMonths > 0 ? Number((price / billingMonths).toFixed(2)) : null;

  let nominalCostPerGb: number | null = null;
  let formulaNote = '缺少必要流量或周期字段，拒绝不成立计算。';
  if (trafficGb && trafficGb > 0) {
    if (trafficScope === 'monthly_reset' && billingMonths && billingMonths > 0) {
      nominalCostPerGb = Number((price / (trafficGb * billingMonths)).toFixed(4));
      formulaNote = `${price} 元 ÷ (${trafficGb} GB × ${billingMonths} 月) = ${nominalCostPerGb} 元/GB（名义额度口径，不含未用完清零折损）`;
    } else if (trafficScope === 'total_onetime' || trafficScope === 'total_quota') {
      nominalCostPerGb = Number((price / trafficGb).toFixed(4));
      formulaNote = `${price} 元 ÷ ${trafficGb} GB 总量 = ${nominalCostPerGb} 元/GB`;
    }
  }

  let estimatedMonthsLasting: number | null = null;
  if (trafficGb && trafficGb > 0 && expectedMonthlyGb && expectedMonthlyGb > 0 && (trafficScope === 'total_onetime' || trafficScope === 'total_quota')) {
    estimatedMonthsLasting = Number((trafficGb / expectedMonthlyGb).toFixed(2));
  }

  return { actualPayment: price, monthlyEquivalent, nominalCostPerGb, estimatedMonthsLasting, formulaNote };
}
