---
title: "全球云深度档案：全库唯二 IEPL/IPLC 双标签、Trojan/SS 协议与 680 元独享档辨析"
route: "/brands/globalcloud/"
cluster: "收录品牌 · 全球云"
updatedAt: "2026-12-20"
summary: "全球云（order #25）是全库 34 家中仅有的 2 家 lineGroup 为 both_iepl_iplc（同时标注 IEPL 与 IPLC）的品牌之一（另一家为 #1 光速云），采用 Trojan/Shadowsocks 协议且锁死专属客户端。本篇深度拆解其 9 档价表（含 680 元“独享私人专线节点”及 99 元年付）、解释“套餐写 BGP 但主字段无 BGP”的差异，并审计 2026-08-11 下午截图。"
faqs:
  - question: "全球云和光速云都是 both_iepl_iplc 双专线标签，两家有什么核心区别？"
    answer: "两家是全库仅有的 2 个 both_iepl_iplc 品牌，但差异显著：① 光速云标注了 VLESS 协议及香港20/台湾5/日本10/新加坡10/美国10/马来西亚2共 6 地明确数量，且称支持自研+Clash/Shadowrocket；② 全球云标注 Trojan/Shadowsocks 及“60+ 节点宣传”，无具体地区数量，且明确“专属客户端，无订阅链接”。"
  - question: "为什么全球云很多套餐名里写着“BGP 智能优化”，数据库 hasBgp 却是 false？"
    answer: "因为本站的 hasBgp 布尔标签严格提取自品牌主网络描述字段 networkRaw（原文为“资料列 IPLC/IEPL 中转、Trojan/Shadowsocks 及 60+ 节点宣传”），不包含套餐营销命名里的词汇。该现象提示读价表时应把“套餐命名词”与“主网络说明”分开核实。"
  - question: "680 元/月的“独享私人专线节点（500GB）”等于独享静态住宅 IP 吗？"
    answer: "不等于。在 plans.json 中，该档的 ipClaimScope 仍为 not_specified_as_dedicated，且全品牌既无原生 IP 也无住宅 IP 声明。虽然名字写着“独享私人专线”，但在缺少书面 SLA、独享 IP 归属与 ASN 合同前，不要把它当成跨境电商合规独享住宅 IP。"
  - question: "全球云的 99 元/年轻量版划算吗？"
    answer: "轻量版提供每月 59GB 流量（全年上限 708GB），折合 ¥8.25/月、¥0.1398/GB。单价低于入门月付（¥20/120GB，¥0.1667/GB），但略高于月付进阶（¥40/300GB，¥0.1333/GB）和商业方案（¥180/1500GB，¥0.1200/GB）。适合月耗低于 59GB 且愿意接受专属客户端的用户。"
  - question: "优惠码 qq88 和 qqy7777 怎么用？"
    answer: "两者均为档案中的候选优惠码：原摘要称 qq88 为 8 折、限制未标注；qqy7777 折扣与限制均未详。付款前必须在结账页实测哪个可用及是否排除轻量版或不限时包。"
  - question: "全球云的 2026-08-11 测速截图与文字协议一致吗？"
    answer: "基本匹配。全球云文字宣传为 Trojan/Shadowsocks，而 2026-08-11 15:50:43 CST 截图（MAI-TEST-BOT 2.0.0-dev）显示协议为 Shadowsocks，落在其宣称的两种协议之一内。但单张下午截图不能证明全量节点与晚高峰表现，且 2Gbps+ 属规格宣传非实测。"
sources:
  - "推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt (L3613-L3756)"
  - "src/data/brands.json"
  - "src/data/plans.json"
  - "src/data/performance-history.json"
  - "src/data/evidence-manifest.json"
---

## 核心定位：全库唯二 `both_iepl_iplc` 双专线标签之一

翻遍<a href="/brands/">海外代理 34 家收录品牌库</a>，绝大多数品牌要么只标 IEPL（如可信云、一翻云、SOGO云），要么只标 IPLC（如 Firefly、闪跃、U1S1），要么二者皆无。在 <code>networkFlags.lineGroup</code> 结构化字段中，<strong>同时被置位 <code>hasIepl: true</code> 与 <code>hasIplc: true</code>（即 <code>both_iepl_iplc</code>）的品牌全库只有 2 家</strong>：一家是排在第 1 位的<a href="/brands/guangsuyun/">光速云</a>，另一家就是排在第 25 位的全球云（<code>foundedYear: null</code>，运营起始年份未记录）。

当然，“同时写进主字段”首先代表的是<strong>书面标签覆盖面</strong>，并非独立物理验收结果。把全球云与光速云摊开对照，能立刻看出两者在协议选择、地区透明度、客户端开放度和高价独享档设计上的巨大分野。

## 双专线正面解剖：全球云 vs 光速云

| 对比维度 | 全球云（#25） | 光速云（#1） |
| --- | --- | --- |
| <code>lineGroup</code> 标签 | <strong><code>both_iepl_iplc</code></strong> | <strong><code>both_iepl_iplc</code></strong> |
| <code>networkRaw</code> 原文 | IPLC/IEPL 中转、Trojan/Shadowsocks 及 60+ 节点宣传 | IEPL、企业级内网专线、部分套餐 IPLC、VLESS 及 6 地节点数 |
| 标注协议 | <strong>Trojan、Shadowsocks</strong> | VLESS |
| 地区数量透明度 | <strong>空</strong>（仅宣传“60+ 节点”） | 香港 20、台湾 5、日本 10、新加坡 10、美国 10、马来西亚 2 |
| 运营起始年份 | 未知（<code>null</code>） | 2020 年 |
| 客户端政策 | <strong>专属客户端，无订阅链接</strong> | 自研客户端及 Clash、Shadowrocket（核对限制） |
| 入门月付样本 | ¥20 / 120GB（¥0.1667/GB） | 极速版 ¥25 / 168GB（¥0.1488/GB） |
| 结构化套餐数 | 9 档（含 ¥680 独享档与 3 档不限时） | 7 档 |
| 2026-10-19 文字 / 08-11 PNG | 有（5 行）+ 有（15:50 / SS） | 有 + 有 |

对比非常直观：两家同样具备 <code>both_iepl_iplc</code> 标签，但<strong>光速云在“地区节点数量明细、运营年份记录、Clash/Shadowrocket 订阅说明”三项透明度上明显更完整</strong>；而全球云的特点在于<strong>更低的入门月付门槛（¥20）以及罕见的 Trojan/SS 协议声明与 3 档不限时包</strong>。关于 IEPL 与 IPLC 在技术架构上的区别，可延伸阅读<a href="/network/iepl/">IEPL 专线专题</a>、<a href="/network/iplc/">IPLC 专线科普</a>及<a href="/research/network-labels/">网络标签与 IP 术语审计</a>。

## 九档套餐全拆解：揭秘“BGP 命名反差”与 ¥680 独享私人专线档

全球云的 <code>plans.json</code> 共有 9 行记录，覆盖 4 档常规月付、1 档特殊高价“独享私人专线”、1 档轻量年付以及 3 档不限时一次性包：

| 套餐名称 | 周期类型 | 实付总额 | 折合月价 | 标注流量 | 流量口径 | 名义单价（元/GB） |
| --- | --- | --- | --- | --- | --- | --- |
| BGP 智能优化·入门方案 | 月付 | ¥20 | ¥20.00/月 | 120GB | 每月重置 | ¥0.1667 |
| BGP 智能优化·进阶方案 | 月付 | ¥40 | ¥40.00/月 | 300GB | 每月重置 | ¥0.1333 |
| BGP 智能优化·高端方案 | 月付 | ¥100 | ¥100.00/月 | 700GB | 每月重置 | <strong>¥0.1429</strong> |
| BGP 智能优化·商业方案 | 月付 | ¥180 | ¥180.00/月 | 1500GB | 每月重置 | <strong>¥0.1200</strong> |
| 独享私人专线节点 | 月付 | <strong>¥680</strong> | ¥680.00/月 | 500GB | 每月重置 | <strong>¥1.3600</strong> |
| 轻量版 | 年付 | ¥99 | ¥8.25/月 | 59GB | 每月重置 | ¥0.1398 |
| BGP 智能优化·不限时轻量包 | 一次性付费 | ¥100 | — | 100GB | 一次性总量 | ¥1.0000 |
| BGP 智能优化·不限时标准包 | 一次性付费 | ¥360 | — | 400GB | 一次性总量 | ¥0.9000 |
| BGP 智能优化·不限时大容量包 | 一次性付费 | ¥700 | — | 800GB | 一次性总量 | ¥0.8750 |

### 三个极易踩坑的结构化细节

1. <strong>套餐名写“BGP 智能优化”，主网络字段却没有 BGP</strong>：读者可能会疑惑为什么 <a href="/brands/sogoyun/">SOGO云</a> 与暮光加速被标为 <code>hasBgp: true</code>，全球云却是 <code>hasBgp: false</code>？这是因为本站严格按 <code>networkRaw</code> 主字段提取特征，而不把套餐营销标题词混入网络拓扑属性（避免“名字叫 BGP 就算真 BGP”的误判）。实际结账前，建议核实国内多线入口到底如何调度。
2. <strong>常规月付出现阶梯倒挂</strong>：<code>进阶方案（¥40/300GB）</code>单价仅 <strong>¥0.1333/GB</strong>，比更高一档的 <code>高端方案（¥100/700GB，¥0.1429/GB）</code>反而便宜了 6.7%。买两份进阶方案只需 ¥80 就能拿 600GB，若月耗在 300–600GB 左右，高端方案的边际性价比并不占优；真正往下压单价的是 <code>商业方案（¥180/1500GB，¥0.1200/GB）</code>。
3. <strong>¥680/月“独享私人专线节点”必须索要书面边界</strong>：它的名义单价高达 <strong>¥1.3600/GB</strong>，是入门档的 8.1 倍、商业方案的 11.3 倍。然而在 <code>plans.json</code> 中，该档的 <code>ipClaimScope</code> 依然标记为 <code>not_specified_as_dedicated</code>，<code>isCustomDedicated</code> 也是 <code>false</code>——也就是说，原资料并没有给出“是不是独享静态 IP、是不是独立带宽、是不是原生或住宅归属、是否含 SLA 赔偿与具体节点地区”。对跨境团队或企业用户而言，花 ¥680/月前必须让客服逐项书面确认这些条款；若只是想要稳定大流量个人代理，这档完全超配。可参阅<a href="/proxy/dedicated/">独享 IP 与专线辨析指南</a>了解真正企业独享与普通套餐命名之间的鸿沟。

此外，<code>轻量版（¥99/年，59GB/月）</code>的月流量数字（59GB）略低于行业常见的 60GB 年付小包，但差别仅 1GB；如果月耗低且接受专属客户端，年付总额控制在百元内尚可理解。至于 <code>不限时大容量包（¥700/800GB）</code>，花 ¥700 买一次性总量（够连付 17.5 个月进阶方案、合计 5.25TB 上限），同样存在较高的长周期资金沉没风险。

### 对比“双专线”光速云之外，如何理解 Trojan + Shadowsocks 组合

在 2025–2026 年的收录名单里，不少标称专线的品牌都在文案里统一改写了“VLESS”（例如光速云、Firefly、SOGO云、可信云、一翻云），而全球云依然明确写着 <strong>Trojan / Shadowsocks</strong>。对普通使用者而言，这组协议组合本身并不落后：

- <strong>Shadowsocks</strong> 加密开销极低、延迟表现利落，在有可靠内网中转/专线托管的场景里至今仍是极其成熟的承载协议——2026-08-11 下午的测速图（<code>ev-st-globalcloud</code>）也正是跑在 Shadowsocks 上。
- <strong>Trojan</strong> 则侧重模仿标准 HTTPS/TLS 流量特征，在普通跨境连接场景里具备不错的隐蔽性与通用性。

真正需要挑刺的不是这两个协议本身，而是全球云把<strong>“使用 Trojan/SS 协议”和“仅允许专属客户端登录、不提供订阅链接”</strong>绑定在了一起。这意味着原本 Trojan/SS 最引以为傲的生态优势（全平台海量开源客户端支持、软路由无缝接入、极低迁移成本）在全球云这里无法直接变现。你在付款前一定要问自己：<strong>我究竟需不需要把这条线接进 Surge、Shadowrocket、Clash Verge 或软路由？</strong>如果答案是“必须”，那么全球云无论标签写着多少个 IEPL/IPLC，都不符合你的核心前提。

## “独享私人专线节点（¥680/月）”购买前灵魂六问

全库 231 条结构化套餐记录里，像全球云这样在公开菜单里直接标价 <strong>¥680/月（500GB）</strong>的“独享私人专线节点”并不多见。如果你是外贸团队负责人、跨境运营主管或独立开发者，真打算评估这档高价产品，请务必在打款前让客服用文字逐条回答下面六个问题：

1. <strong>独享的对象究竟是什么？</strong>是独享公网出口 IP、独享国内入口服务器、还是独享整条跨境传输带宽？三者价格和效果完全不是一个量级。
2. <strong>出口 IP 属性是什么类型？</strong>是普通数据中心托管段（Hosting）、广播原生段，还是具备正式合同的本地商业/ISP 地址？
3. <strong>支持指定哪些国家与城市？</strong>如果业务需要美国特定州、英国伦敦或日本东京固定出口，购买后是否允许自选、更换需要多少费用？
4. <strong>500GB 流量超出后怎么计费？</strong>是直接断网停机、限速保底，还是支持按 GB 弹性加购流量包？
5. <strong>是否允许团队多成员或办公路由器接入？</strong>既然没有订阅链接，企业内网多台设备怎么通过专属客户端统一管理与分权？
6. <strong>有没有书面 SLA 或按日退款条款？</strong>¥680/月相当于普通个人入门档的 <strong>34 倍</strong>，一旦出现连续故障或 IP 遭目标平台误封，是否有明确的替换保障与工单响应时限？

如果这六个问题里有超过三个得到的是“大概可以”“看情况”“客服现查”之类的模糊答复，那么理性选择就是<strong>暂缓采购，先用更透明的商业独享服务或按正规渠道询价</strong>。

## 客户端协议说明与双证据交叉审计

全球云原资料在协议上写明了 <strong>Trojan / Shadowsocks</strong>，在客户端上写明了<strong>“专属客户端，无订阅链接”</strong>。这里有个常见误区——档案限制栏特意提醒了：<strong>“协议不代表订阅”</strong>。也就是说，哪怕你在宣传文案里看见 Trojan 或 Shadowsocks 这两个通用开源协议的名字，也绝对不能推导出“所以它肯定支持 Clash、Shadowrocket 或 Surge 扫码导入”。

### 2026-08-11 下午截图元数据审计

| 元数据项 | <code>ev-st-globalcloud</code> 记录值 | 核查意义 |
| --- | --- | --- |
| 公开资产路径 | <code>/images/evidence/speedtest/globalcloud-2026-08-11.png</code> | 已归档用户提供单日快照 |
| 测试时间（CST） | <strong>2026-08-11 15:50:43 +08:00</strong> | 下午非晚高峰时段 |
| 工具族 | <code>MAI-TEST-BOT 2.0.0-dev</code> | 与本批多数图同族，不可与 <code>miaosu</code> 混排 |
| 图内显示协议 | <strong>Shadowsocks</strong> | <strong>与文字宣传（Trojan/SS）相吻合</strong> |
| 尺寸与体积 | 1122 × 1402 px / 1,991,431 字节（约 1.90 MB） | 保留原图，不通过 OCR 捏造平均分 |
| 日期置信与状态 | <code>visible-in-image</code> / <code>review_required</code> | 仍待人工复核原始测试记录 |
| SHA-256 前 16 位 | <code>22771202cb78bd72</code> | 资产完整性校验值 |

### 2026-10-19 历史文字记录（<code>L3613-L3756</code>）

| 地区 | 历史延迟 | 历史下载 | 客观限制说明 |
| --- | --- | --- | --- |
| 香港 | 25 ms | 489 Mbps | 非晚高峰单行；缺上传/丢包/抖动 |
| 台湾 | 37 ms | 117 Mbps | 缺 <code>regionsMentioned</code> 节点数量说明 |
| 新加坡 | 45 ms | 430 Mbps | 无线路池归属（无法区分 IEPL/IPLC 档位） |
| 日本 | 55 ms | 133 Mbps | 无晚高峰样本 |
| 美国 | 138 ms | 18 Mbps | 延迟相对较低，但下载仅 18 Mbps |

另外，档案限制栏明确提醒“<strong><code>2Gbps+</code> 为资料规格</strong>”，非本次实测保证；美国非晚高峰仅 18 Mbps，同样说明不同区域体验分化明显。更多测速口径请看<a href="/research/performance/">历史性能记录与测速方法论</a>和<a href="/research/line-evidence/">线路证据等级说明</a>。

### 候选优惠码 `qq88`（8 折）与 `qqy7777` 的条件算术

如果结账时确实能触发 <code>qq88</code> 的 8 折（仍需实测确认适用范围与续费政策），四档常规月付的试算成本将落在更具吸引力的位置：入门方案 ¥20 → <strong>¥16.00/月（¥0.1333/GB）</strong>，进阶方案 ¥40 → <strong>¥32.00/月（¥0.1067/GB）</strong>，高端方案 ¥100 → ¥80.00/月（¥0.1143/GB），商业方案 ¥180 → ¥144.00/月（¥0.0960/GB）。注意，即便叠入统一 8 折比例，<strong>进阶方案（¥0.1067/GB）依然比高端方案（¥0.1143/GB）便宜</strong>——倒挂规律不会因为打折而消失。至于 <code>qqy7777</code>，由于档案完全没有记载它的折扣率，结账页可以和 <code>qq88</code> 逐一试填比价，取实际应付更低且无隐性限制的那个。

## 与暮光加速、U1S1 的 20 元入门档对照

按照原资料 <code>compareRaw</code> 提示，将三家同样卡在 <strong>¥20 入门月付</strong>的品牌排在一起看“20 元档与一次性包”的差异：

| 对比项 | 全球云（#25） | 暮光加速（#2） | U1S1（#10） |
| --- | --- | --- | --- |
| 线路主标签 | <code>both_iepl_iplc</code> | <code>neither</code> + BGP | <code>iplc_only</code> |
| 入门月付样本 | ¥20 / 120GB（¥0.1667/GB） | ¥20 / 120GB（¥0.1667/GB） | ¥20 / 120GB（¥0.1667/GB） |
| 进阶月付样本 | ¥40 / 300GB | ¥40 / 240GB | ¥40 / 300GB |
| 顶配常规月付 | ¥180 / 1500GB | ¥180 / 1500GB | ¥180 / 1500GB |
| 客户端政策 | 专属客户端无订阅 | 称支持多系统，第三方未确认 | 称不限设备，清单未给 |
| 2026-10-19 文字 + PNG | 有 + 有（15:50 / SS） | 有 + 无 | 有 + 有 |

很有趣的发现：全球云与 <a href="/brands/u1s1/">U1S1</a>、<a href="/brands/twilight/">暮光加速</a> 的主月付阶梯几乎踩在同一套模板上（¥20/120GB → ¥40/300GB → ¥100/700GB → ¥180/1500GB）。在此背景下，做决定时千万不要被品牌名或套餐数量分散注意力，真正的分水岭在于：<strong>是否接受专属客户端、候选优惠码实付多少钱、以及各自晚高峰实测表现如何</strong>。可直接使用<a href="/tools/brand-compare/">品牌横向对比工具</a>做逐项筛选。

## 下单前六项核验清单

- <strong>确认客户端限制</strong>：既然明确“无订阅链接”，付款前确认自己所有常用设备（尤其 iOS/macOS/Linux）能否安装专属客户端，且无 SoftRouter 强制依赖。
- <strong>实测优惠码 <code>qq88</code> 与 <code>qqy7777</code></strong>：分别试填检查 8 折是否生效、适用哪些档位、是否影响续费价格。
- <strong>绕开高端方案倒挂与高额不限时包</strong>：首购优先选 <code>入门方案（¥20）</code>试水；进阶阶段留意 ¥40/300GB 单价优于 ¥100/700GB；暂缓投入 ¥360 / ¥700 一次性包。
- <strong>对 ¥680 独享档索要书面说明</strong>：若确有企业/团队独享需求，先核清 IP 归属、带宽独占、地区可选性、设备数及 SLA 条款。
- <strong>核查“60+ 节点”实际地区名</strong>：由于档案中 <code>regionsMentioned</code> 为空，登录面板后确认港、台、新、日、美及小众地区是否齐全且倍率透明。
- <strong>晚高峰自测 AI 与流媒体</strong>：档案称支持 ChatGPT、Claude、Netflix、Disney+、YouTube、HBO Max、TikTok、Spotify（Gemini 视节点而定），但均未做独立逐项实测，建议晚 21:00 亲自验证。
