export interface ServiceTypeInfo {
  id: string;
  name: string;
  purpose: string;
  billing: string;
  needsClient: string;
  fixedIp: string;
  teamFit: string;
  checkBeforeBuy: string[];
  limitations: string;
}

export const SERVICE_TYPES: ServiceTypeInfo[] = [
  {
    id: 'airport-sub',
    name: '消费型机场代理订阅',
    purpose: '多地区节点切换、日常跨国网页访问、轻中度 AI 与流媒体娱乐。',
    billing: '月付 / 季付 / 年付 / 一次性流量包',
    needsClient: '通常使用 Clash、Shadowrocket、v2rayN 或品牌自研客户端。',
    fixedIp: '通常为共享出口，不默认提供固定或独享 IP。',
    teamFit: '个人或极小规模非关键业务；不适合正式企业 SLA 要求。',
    checkBeforeBuy: ['流量是每月重置还是一次性总量', '是否支持第三方订阅与常用系统', '实际首付金额与退款说明'],
    limitations: '缺少正式企业合同、固定出口保证与独立合规审计。',
  },
  {
    id: 'dedicated-proxy-ip',
    name: '独立代理 IP 产品（住宅 / ISP / 机房）',
    purpose: '面向单一账号环境、API 调用、地域核验或白名单业务的指定出口 IP。',
    billing: '按 IP 数量 × 月 / 按流量 GB 计费',
    needsClient: '常提供 HTTP(S) / SOCKS5 账密或白名单接口。',
    fixedIp: '可选择静态独享，也可选择动态轮换池。',
    teamFit: '跨境电商运营、自动化测试、市场监测等有明确 IP 归属要求的业务。',
    checkBeforeBuy: ['ASN 归属证明与历史信誉', 'IP 独享与否及更换条款', '合规使用边界'],
    limitations: '不默认自带跨境加速优化线路，国内直连延迟可能较高。',
  },
  {
    id: 'custom-line-pkg',
    name: '品牌定制独享套餐（例：光速云定制版）',
    purpose: '在代理服务商体系内单独开通的专属节点、独立带宽或专属原生 IP 部署。',
    billing: '按月高额订阅或线下定制报价',
    needsClient: '需与客服一对一确认客户端及接入协议。',
    fixedIp: '资料可能提及专属原生 IP，是否严格固定需书面确认。',
    teamFit: '对带宽与出口隔离有一定要求的小型跨境团队（须核实交付条件）。',
    checkBeforeBuy: ['线路类型、覆盖地区与独享带宽上限', '是否提供 SLA 或故障补偿条款', '实际付款主体与发票能力'],
    limitations: '资料描述属于商业宣传或定制说明，不能自动视为正式企业级电信合同。',
  },
  {
    id: 'enterprise-line',
    name: '企业国际专线（IPLC / IEPL / MPLS）',
    purpose: '跨国分支机构互联、ERP/财务系统同步、高清视频会议与高可靠生产业务。',
    billing: '按独享带宽 Mbps/Gbps × 月合同计费',
    needsClient: '由运营商网关或企业路由终端统一接入，终端员工无需自装代理软件。',
    fixedIp: '支持固定公网地址与严格路由规划。',
    teamFit: '中大型外贸企业、跨国研发与远程协作团队。',
    checkBeforeBuy: ['运营商资质与跨境通信合规审批', '正式 SLA（可用率、丢包、时延上限）', '双线冗余与售后响应时限'],
    limitations: '门槛高、部署周期长、需企业资质审核，成本远高于消费型订阅。',
  },
  {
    id: 'sd-wan',
    name: '企业 SD-WAN 组网',
    purpose: '统一调度多条宽带、4G/5G 与专线，实现多办公室与云资源智能选路。',
    billing: '按站点/节点/授权容量年付或月付',
    needsClient: '硬件盒子或企业级软件网关。',
    fixedIp: '可配合云端出口或固定公网网关实现统一出口。',
    teamFit: '拥有多个海外站点、仓库或远程办公人员的成长型企业。',
    checkBeforeBuy: ['底层跨境链路是否合规', '审计日志、权限隔离与零信任能力', '本地运维支持方式'],
    limitations: 'SD-WAN 是调度与管理架构，本身不等同于物理底层跨境带宽。',
  },
  {
    id: 'commercial-vpn',
    name: '通用商业 VPN / 游戏加速器',
    purpose: '商业 VPN 偏隐私加密隧道与跨区接入；游戏加速器偏特定游戏 UDP 路径优化。',
    billing: '订阅制（月/年）',
    needsClient: '通常为官方闭源专属客户端。',
    fixedIp: '默认共享 IP，部分商业 VPN 付费加购 Dedicated IP。',
    teamFit: '适合普通个人场景；游戏加速器通常不适用于通用办公与网页浏览。',
    checkBeforeBuy: ['客户端平台覆盖与同时在线设备数', '是否区分办公应用与仅限游戏名单'],
    limitations: '通用 VPN 在不同网络环境下的直连可达性差异较大；游戏加速器不可替代代理 IP。',
  },
];
