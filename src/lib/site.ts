export const SITE = {
  name: '海外代理',
  englishName: 'HAIWAI PROXY',
  domain: 'haiwaiproxy.cc',
  url: 'https://haiwaiproxy.cc',
  tagline: '看懂海外网络，选对连接方式。',
  heroQuestion: '有海外节点，就有独享 IP 吗？',
  description:
    '独立第三方海外网络服务研究、代理技术科普、国际线路百科、地区覆盖数据库与消费决策平台。',
  lang: 'zh-CN',
  telegramHandle: '@XXFF555333',
  telegramUrl: 'https://t.me/XXFF555333',
  primaryBrandId: 'guangsuyun',
  primaryBrandName: '光速云',
  updatedAt: '2026-12-20',
  commercialDisclosure: '含推广链接，通过链接注册可能为本站带来佣金。',
  commercialEnabled: process.env.DISABLE_COMMERCIAL !== 'true',
  indexable: process.env.INDEXABLE !== 'false',
} as const;

export const NAV_ITEMS = [
  { label: '首页', href: '/' },
  {
    label: '地区图鉴',
    href: '/regions/',
    children: [
      { label: '全部海外地区', href: '/regions/' },
      { label: '香港节点资料', href: '/regions/hong-kong/' },
      { label: '台湾节点资料', href: '/regions/taiwan/' },
      { label: '日本节点资料', href: '/regions/japan/' },
      { label: '新加坡节点资料', href: '/regions/singapore/' },
      { label: '美国节点资料', href: '/regions/united-states/' },
      { label: '马来西亚地区资料', href: '/regions/malaysia/' },
    ],
  },
  {
    label: '线路百科',
    href: '/network/',
    children: [
      { label: '国际网络线路总览', href: '/network/' },
      { label: '代理IP属性总览', href: '/proxy/' },
      { label: '原生IP核查指南', href: '/proxy/native-ip/' },
      { label: '住宅IP与代理', href: '/proxy/residential/' },
      { label: '静态IP与固定IP', href: '/proxy/static/' },
      { label: '独享IP与共享IP', href: '/proxy/dedicated/' },
      { label: 'IEPL专线百科', href: '/network/iepl/' },
      { label: 'IPLC专线百科', href: '/network/iplc/' },
    ],
  },
  {
    label: '品牌档案',
    href: '/brands/',
    children: [
      { label: '34家品牌数据库', href: '/brands/' },
      { label: '光速云旗舰评测', href: '/brands/guangsuyun/' },
      { label: '34家线路标签调查', href: '/research/network-labels/' },
      { label: '线路与证据交叉研究', href: '/research/line-evidence/' },
      { label: '原始测速截图归档', href: '/research/performance/' },
    ],
  },
  {
    label: '出海场景',
    href: '/scenarios/',
    children: [
      { label: '出海场景总览', href: '/scenarios/' },
      { label: '海外远程办公', href: '/scenarios/remote-work/' },
      { label: '跨境电商网络', href: '/scenarios/ecommerce/' },
      { label: '客户端与协议资料', href: '/knowledge/clients/' },
      { label: 'AI与扩展资源库', href: '/ai/' },
      { label: '免费资源库', href: '/resources/' },
    ],
  },
  {
    label: '工具',
    href: '/tools/',
    children: [
      { label: '全部实用工具', href: '/tools/' },
      { label: '海外地区速查', href: '/tools/region-finder/' },
      { label: 'IP属性术语对照', href: '/tools/ip-glossary/' },
      { label: '国际线路比较', href: '/tools/line-comparison/' },
      { label: '网络需求分析', href: '/tools/network-needs/' },
      { label: '服务类型判断', href: '/tools/service-type/' },
      { label: '团队带宽与下载时间', href: '/tools/transfer-time/' },
      { label: '套餐预算与流量计算', href: '/tools/budget/' },
      { label: '品牌横向比较', href: '/tools/brand-compare/' },
    ],
  },
] as const;

export const EVIDENCE_STATUS_LABELS: Record<string, { label: string; tone: 'neutral' | 'info' | 'warn' | 'ok' | 'muted' }> = {
  user_supplied: { label: '用户提供资料', tone: 'info' },
  vendor_reported: { label: '品牌自述资料', tone: 'warn' },
  editor_calculated: { label: '可复算推导值', tone: 'info' },
  third_party: { label: '第三方资料', tone: 'neutral' },
  historical: { label: '历史文字记录', tone: 'muted' },
  unknown: { label: '未知/未提供', tone: 'muted' },
  conflict: { label: '存在资料冲突', tone: 'warn' },
  not_tested: { label: '尚未独立实测', tone: 'muted' },
  verified: { label: '已按证据核对', tone: 'ok' },
  measured: { label: '有原始测量图', tone: 'ok' },
  pending_human_review: { label: '待人工复核', tone: 'warn' },
  review_required: { label: '待人工复核', tone: 'warn' },
};

export const BILLING_CYCLE_LABELS: Record<string, string> = {
  monthly: '月付',
  quarterly: '季付',
  'half-year': '半年付',
  yearly: '年付',
  '1-year-label': '标记1年',
  '2-year': '两年付',
  '3-year': '三年付',
  'one-time': '一次性',
  unknown: '周期未知',
};

export const LINE_GROUP_LABELS: Record<string, string> = {
  iepl_only: '仅提及 IEPL',
  iplc_only: '仅提及 IPLC',
  both_iepl_iplc: '同时提及 IEPL 与 IPLC',
  neither: '未提及 IEPL / IPLC',
};

export function formatDateYYYYMMDD(value: string | null | undefined): string {
  if (!value) return '未知';
  const m = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : String(value);
}

export function estimateReadingMinutes(text: string): number {
  const cjk = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = (text.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(2, Math.round(cjk / 380 + words / 220));
}
