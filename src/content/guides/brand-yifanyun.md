---
title: "一翻云深度档案：三协议并行、住宅 IP 主字段诚实对账与凌晨测速截图解析"
route: "/brands/yifanyun/"
cluster: "收录品牌 · 一翻云"
updatedAt: "2026-12-20"
summary: "一翻云（order #21）是全库 34 家中仅有的 2 家在 networkRaw 主字段提及“住宅”的品牌之一（另一家为 Roxi），同时宣称 IEPL 与 Hysteria 2 / VLESS-Reality / Shadowsocks 三协议并行。本篇拆解其 8 档套餐、对比 Roxi 诚实核查“住宅 IP”证据缺口，并解读其 2026-08-11 00:21:30 凌晨测速 PNG。"
faqs:
  - question: "一翻云主字段写的“住宅 IP”是不是已经被证实的真实家宽？"
    answer: "不是。一翻云是全库仅有的 2 家在 networkRaw 提及“住宅”的品牌之一（另一家为 Roxi），但该表述属于商家/用户资料单方声明（vendor_reported），既无 ASN 或 ISP 归属证明，也未明确全部 8 档套餐是否都能使用住宅节点，更未承诺独享静态住宅 IP。"
  - question: "一翻云同时列了 Hysteria 2、VLESS-Reality、Shadowsocks 三种协议，但测速图为什么只显示 Shadowsocks？"
    answer: "原因在于 2026-08-11 00:21:30 CST 的用户提供测速截图（MAI-TEST-BOT 2.0.0-dev）界面显示的是 Shadowsocks 协议。它仅反映该次测试订阅/节点走过的协议通道，并不自动否认或证实线上其他协议节点是否存在。"
  - question: "一翻云是否支持 Clash、Shadowrocket、Sing-box 或软路由？"
    answer: "原资料没有给出具体订阅格式与兼容客户端清单，仅称“不限设备”。由于 Hysteria 2 与 VLESS-Reality 对客户端内核版本要求较高（例如旧版 Clash 核心不支持），付款前务必确认后台是否提供对应协议的订阅格式。"
  - question: "一翻云 98 元/年付小包和 20 元/月轻享版该怎么选？"
    answer: "98 元年付小包（每月 60GB，折合 ¥8.17/月，¥0.1361/GB）账面单价与 20 元轻享版（每月 150GB，¥0.1333/GB）几乎完全相同！如果每月消耗低于 60GB 且愿意先付 98 元，年付小包总支出更低；若不确定长期稳定性或需更多流量，轻享版月付风险更小。"
  - question: "优惠码 1FLYYUN 的九折适用所有套餐吗？"
    answer: "档案注明“1FLYYUN 九折适用范围未详”。不清楚是否排除 98 元年付小包或三档一次性不限时包，也不确定是否仅限首购，需以结账页实时显示为准。"
  - question: "“0 丢包及 2Gbps 带宽”能当作一翻云的实测保证吗？"
    answer: "不能。原档案明确限制“0 丢包及 2Gbps 属宣传”，不属于本站独立测速结论。一翻云的 2026-10-19 历史文字记录也是非晚高峰数据，不包含丢包率字段。"
sources:
  - "推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt (L3061-L3200)"
  - "src/data/brands.json"
  - "src/data/plans.json"
  - "src/data/performance-history.json"
  - "src/data/evidence-manifest.json"
---

## 核心技术看点：三协议并行与“住宅 IP”双声明

在<a href="/brands/">海外代理 34 家收录品牌库</a>里，一翻云（#21，标注 2025 年运营）有两张极具辨识度的名片：第一，它是极少数在主字段同时写明 <strong>Hysteria 2、VLESS-Reality、Shadowsocks 三种协议</strong>的品牌；第二，它是全库仅有的 <strong>2 家</strong>在 <code>networkRaw</code> 主字段直接出现“住宅”字样的品牌之一（另一家是 #15 <a href="/brands/roxi/">Roxi</a>）。

越是标签炫目，越需要放进严格的事实过滤器里校验。档案状态显示一翻云为 <code>tier: catalog</code>、<code>evidenceStatus: user_supplied</code>，既没有披露具体地区清单（<code>regionsMentioned: []</code>），也没有列出兼容客户端名单或支付通道。本篇把重点放在“住宅 IP 诚实对账”“三协议客户端门槛”“8 档价表算账”和“凌晨测速截图局限”四个维度上。

## 全库唯二“住宅 IP 主字段”对账：一翻云 vs Roxi

很多跨境电商、社媒矩阵或 AI 订阅用户，看到“住宅 IP”四个字就容易直接下单。先把全库仅有的两家“主字段提住宅”品牌放在同一张事实表里冷静对照：

| 审计维度 | 一翻云（#21） | Roxi（#15） |
| --- | --- | --- |
| <code>networkRaw</code> 原文要点 | IEPL、住宅 IP、Hysteria 2、VLESS-Reality、Shadowsocks | VIP 列 20+ 地区 IEPL/标称 500M；SVIP 标称 1000M 与住宅家宽权益 |
| 住宅表述适用范围 | <strong>未区分档位</strong>（未说明是否仅高价档可用） | 原文指向 <strong>SVIP 权益</strong> |
| 独立证据（ASN / ISP / IP 检测） | 无（<code>vendor_reported</code>） | 无（<code>vendor_reported</code>） |
| 独享 / 静态承诺 | 无（8 档均 <code>not_specified_as_dedicated</code>） | 无（6 档均 <code>not_specified_as_dedicated</code>） |
| 标注协议 | VLESS、Shadowsocks、Hysteria 2 | 未给出 |
| 客户端与在线设备 | 客户端未列；品牌称不限设备 | VIP 3 台 / SVIP 5 台 / 免费 1 台；客户端未给 |
| 结构化套餐数 | 8 档（4 月付 + 1 年付 + 3 不限时） | 6 档 |
| 历史文字测速 / 测速 PNG | 有（2026-10-19）+ 有（2026-08-11 00:21） | 均无 |

从证据工程角度看，两家关于“住宅”的表述<strong>都停留在商家宣传层面（<code>vendor_reported</code>）</strong>，完全缺乏以下三类关键证明之一：① 真实运营商 ASN 归属与 IPinfo / MaxMind 类型截图；② 明确标注“哪些地区、哪几档套餐、多少倍率”提供住宅出口；③ 静态独享或动态轮换池的明确合同条款。如果你真正需要高信誉家庭宽带出口用于严格风控的店铺运营或海外支付，建议先参阅<a href="/proxy/residential/">住宅 IP 专题指南</a>与<a href="/research/network-labels/">网络标签与 IP 术语审计</a>，不要把综合机场订阅里的“住宅 IP”字眼等同于独享原生家宽。

## 三种协议并行背后的客户端兼容性陷阱

一翻云同时写入 <code>VLESS-Reality</code>、<code>Hysteria 2</code> 与 <code>Shadowsocks</code>，理论上覆盖了“高抗封锁（Reality）”“弱网高丢包加速（基于 QUIC 的 Hysteria 2）”以及“老牌广兼容（Shadowsocks）”三类需求。然而，在 <code>clientSummary</code> 字段里却留着一个非常关键的空白：<strong>具体订阅格式及客户端清单未给出；品牌称不限设备</strong>。

这里提醒普通买家三件容易忽略的事（详见<a href="/knowledge/clients/">客户端与协议兼容性指南</a>）：

1. <strong>老旧客户端不认 Hysteria 2 / Reality</strong>：如果你还在使用早已停更的原版 Clash for Windows 或旧版移动端工具，导入含 Hysteria 2 / VLESS-Reality 节点的订阅时，要么直接报错，要么只能退回 Shadowsocks 节点。一般需要切换到 <code>Clash Verge Rev（Mihomo 内核）</code>、<code>Sing-box</code>、新版 <code>Shadowrocket</code> 或 <code>v2rayN</code> 等现代内核客户端。
2. <strong>“Hysteria 2 + IEPL”未必同时出现在同一条节点上</strong>：从网络工程常识看，Hysteria 2 往往用于公网高丢包直连加速，而 IEPL 强调内网专线传输；它们更可能是不同线路池并行存在，而不是叠加在一台机器上。并且“不限设备”通常针对普通个人合理多端，而非鼓励多人拼车或商业转发。
3. <strong>UDP 限速与 QoS 环境差异</strong>：Hysteria 2 依赖 UDP/QUIC，在部分校园网、公司防火墙或运营商对 UDP 限速严厉的地区，可能反而不如 TCP 承载的 VLESS-Reality 或 Shadowsocks 稳定。

| 协议名称 | 底层传输特征 | 典型适用场景 | 常见弱点与排查要点 | 现代客户端支持度 |
| --- | --- | --- | --- | --- |
| <strong>VLESS-Reality</strong> | 基于 TCP/TLS 特征伪装 | 高审查波动期、稳定网页/API 访问 | 老旧 Clash 核心不支持；配置参数对错敏感 | Clash Verge Rev / Sing-box / 新版 Shadowrocket |
| <strong>Hysteria 2</strong> | 基于 UDP/QUIC 拥塞控制 | 高丢包跨境直连、大文件突发下载 | 遇校园网/运营商 UDP QoS 易降速或断流 | Mihomo / Sing-box / Shadowrocket |
| <strong>Shadowsocks</strong> | 轻量级加密代理（AEAD） | 兼容性广、软路由与内网专线常规承载 | 单纯 SS 直连易受特征干扰，常需配合内网中转 | 几乎全平台主流工具兼容 |

顺便说明一翻云档案中 <code>availabilityRaw</code> 的一个细节：原资料把 ChatGPT、Claude、Netflix、Disney+、YouTube、HBO Max、TikTok、Spotify 标为“支持”，而把 Gemini 标为“视节点而定”。很多使用多协议机场的读者会误以为“换到 Hysteria 2 就能解锁 Gemini”，实际上<strong>决定平台能否正常访问的核心因素是出口 IP 的归属地与信誉，而非你选的传输协议</strong>。切换协议改善的是“能不能稳稳连上节点、丢不丢包”，只有切换不同出口地区的节点才改变目标网站看到的你身处何方。

### 如果真的想核验一翻云的“住宅 IP”成色，应该看什么

因为一翻云是全库仅有的两家主字段写“住宅”的品牌之一，一旦你花 ¥20 买了轻享版试水，建议第一时间对所谓住宅节点跑一次客观体检，不要光凭页面标签做判断：

1. <strong>查出口 IP 背后的 ASN 归属属性</strong>：真正的家庭宽带出口通常落在当地民用电信运营商名下（例如美国 Comcast、AT&T，日本 NTT、SoftBank，香港 PCCW 等），而非数据中心或云服务商名下。如果查询显示机房托管段（Hosting/Datacenter），那就只是普通机房 IP，与“住宅家宽”相差甚远。
2. <strong>查是否多人共享与动态漂移</strong>：同一节点在一天之内反复刷新，如果 IP 归属国跳变或多人高频共用同一出口触发搜索引擎人机验证，则说明不适合用于高风控账号长期保活。
3. <strong>区分“双 ISP 机房段”与“真实民用宽带”</strong>：市场上不少所谓住宅宣传实际上采购的是数据库被标注为 ISP 属性的商业广播段。它可能对部分流媒体或 AI 平台友好，但依然不等同于独立拉线的物理家宽。

- <strong>凌晨 00:21 截图不能外推到晚间 21:00</strong>：同一条跨境线路在凌晨与晚高峰的真实带宽差异可能高达数倍。对于计划用于晚间看剧、开视频会或高频调用开发接口的用户，只有自己实测晚 20:30–22:30 连续三天的表现才作数。

## 八档套餐全解析：为什么 98 元年付反而不比 20 元月付便宜多少

一翻云的 8 条 <code>plans.json</code> 结构层次非常丰富，同时覆盖高频月付、低价年付小包和三档不限时一次性包（全部未标独享 IP，<code>paymentMethods</code> 字段为空）：

| 套餐名称 | 周期类型 | 实付金额 | 折合月价 | 标注流量 | 流量口径 | 名义单价（元/GB） |
| --- | --- | --- | --- | --- | --- | --- |
| 轻享版 | 月付 | ¥20 | ¥20.00/月 | 150GB | 每月重置 | ¥0.1333 |
| 舒享版 | 月付 | ¥35 | ¥35.00/月 | 350GB | 每月重置 | ¥0.1000 |
| 尊享版 | 月付 | ¥55 | ¥55.00/月 | 600GB | 每月重置 | ¥0.0917 |
| 极致版 | 月付 | ¥95 | ¥95.00/月 | 1.2TB（1200GB） | 每月重置 | <strong>¥0.0792</strong> |
| 98¥·年付小包 | 年付 | ¥98 | ¥8.17/月 | 60GB | 每月重置 | ¥0.1361 |
| 轻享版·不限时包 | 一次性付费 | ¥100 | — | 100GB | 一次性总量 | ¥1.0000 |
| 舒享版·不限时包 | 一次性付费 | ¥200 | — | 250GB | 一次性总量 | ¥0.8000 |
| 尊享版·不限时包 | 一次性付费 | ¥400 | — | 500GB | 一次性总量 | ¥0.8000 |

### 算账后发现的三个反常识细节

- <strong>年付小包“不省单价，只降门槛”</strong>：<code>98¥·年付小包</code>每月 60GB（全年上限 720GB），折合 <strong>¥0.1361/GB</strong>，居然略高于直接买 1 个月 <code>轻享版（¥0.1333/GB）</code>，更明显高于 <code>舒享版（¥0.1000/GB）</code>。它适合的是“每月确实用不到 60GB、想把全年总花费压在百元内”的轻度用户，而非追求极致单价的用户。
- <strong>月付性价比的甜点档在舒享版与极致版</strong>：从轻享版（¥20/150GB）升到舒享版（¥35/350GB），多花 15 元却多拿了 200GB，单价骤降 25%；继续升到极致版（¥95/1.2TB），单价压到 <strong>¥0.0792/GB</strong>，在本批次同价位 IEPL 宣传品牌中处于较低账面单价区间（当然前提是你真能每月消耗近 1TB 且没有虚标）。
- <strong>250GB 与 500GB 两档不限时包单价完全持平</strong>：<code>舒享版·不限时包（¥200/250GB）</code>与 <code>尊享版·不限时包（¥400/500GB）</code>都是 <strong>¥0.8000/GB</strong>，升级翻倍没有任何额外折扣！所以就算你真打算买不限时包，先买 ¥200 用完再决定是否复购，比一次性掏 ¥400 锁定风险聪明得多。

如果想把优惠码 <code>1FLYYUN</code>（原摘要称 9 折、适用范围未详）放进跨品牌预算模拟里，可配合<a href="/tools/budget/">代理预算与流量测算工具</a>测算；但务必注意，<code>0 丢包</code>与 <code>2Gbps</code> 仅为宣传文案，不构成对上述任何档位的速度承诺。

## 凌晨测速截图（00:21:30）与历史文字的证据边界

一翻云是少数既有 2026-10-19 历史文字记录、又有 2026-08-11 测速 PNG 的品牌，但看懂它必须盯紧<strong>测试时间戳</strong>：

| 证据项 | <code>ev-st-yifanyun</code>（2026-08-11 PNG） | 2026-10-19 历史文字快照 |
| --- | --- | --- |
| 文件/来源 | <code>/images/evidence/speedtest/yifanyun-2026-08-11.png</code> | <code>L3061-L3200</code> 历史文本记录 |
| 关键时间 | <strong>2026-08-11 00:21:30 +08:00（凌晨时段！）</strong> | 2026-10-19 非晚高峰 |
| 工具/协议 | <code>MAI-TEST-BOT 2.0.0-dev</code> / <code>Shadowsocks</code> | 协议未在测速表注明；缺上传/丢包/抖动 |
| 尺寸/哈希 | 1122 × 1402 px / 2,579,373 B / SHA256 <code>42a1f26e0e4e548d</code> | — |
| 置信与状态 | <code>visible-in-image</code> / <code>review_required</code> | <code>verificationStatus: not_tested</code> |

<strong>00:21:30 是典型的凌晨低负载时段</strong>，国内国际出口与节点机房并发压力远低于晚上 20:30–22:30。因此，绝不能因为凌晨截图或非晚高峰文字看起来不错，就推断它同样适合晚高峰 4K 直播或实时视频会议。同时再看 2026-10-19 历史文字的 5 行数据：

| 地区 | 历史延迟 | 历史下载 | 客观解读 |
| --- | --- | --- | --- |
| 香港 | 23 ms | 477 Mbps | 非晚高峰单行，未归属套餐 |
| 台湾 | 40 ms | 117 Mbps | 未在 <code>regionsMentioned</code> 单独列数量 |
| 新加坡 | 42 ms | 390 Mbps | 无丢包与抖动数据 |
| 日本 | 53 ms | 136 Mbps | 无晚高峰对照 |
| 美国 | 180 ms | 20 Mbps | 延迟偏高且下载仅 20 Mbps |

特别留意：尽管原档案强调“0 丢包”，但这张表里根本没有丢包率（<code>packetLossPct</code>）数值；美国延迟达到 180 ms、速率 20 Mbps，同样提示跨太平洋线路表现并非全面拔尖。更多评测原则请参阅<a href="/research/performance/">历史性能记录与测速方法论</a>。

## 与 U1S1、微风网络、星岛梦横向对照

按档案 <code>compareRaw</code> 建议，把一翻云放在同价位/多协议相邻品牌中比较：

| 对比维度 | 一翻云（#21） | U1S1（#10） | 微风网络（#4） | 星岛梦（#6） |
| --- | --- | --- | --- | --- |
| 运营年份资料 | 2025 年 | 2025 年 | 2023 年 | 2020 年 |
| 线路主标签 | <code>iepl_only</code>（IEPL） | <code>iplc_only</code>（IPLC） | <code>iepl_only</code>（IEPL） | <code>iepl_only</code>（IEPL） |
| IP 主字段宣传 | 住宅 IP（未证实） | 无 | 原生 IP（未证实） | 无 |
| 协议字段 | VLESS / SS / Hysteria 2 | 未明确 | VLESS | 未明确 |
| 入门月付样本 | ¥20 / 150GB | ¥20 / 120GB | ¥27 / 200GB | ¥25 / 150GB |
| 客户端/在线说明 | 不限设备，清单未给 | 不限设备，清单未给 | 清单未统一明确 | 称不限设备，细则未明 |
| 历史文字 + PNG | 有 + 有（00:21 / SS） | 有 + 有 | 有 + 无 | 有 + 有 |

在这四家里，一翻云的账面流量密度较高（¥20 给到 150GB，高于 <a href="/brands/u1s1/">U1S1</a> 的 120GB），协议宣传也最丰富；但其核心短板是<strong>客户端清单空白、住宅 IP 缺乏证明、且截图落在了凌晨低峰时段</strong>。想继续对比双专线代表，可前往<a href="/brands/guangsuyun/">光速云</a>或使用<a href="/tools/brand-compare/">品牌横向对比工具</a>。

## 购前自检清单

- <strong>先确认你常用设备支持哪些协议</strong>：注册后先看订阅界面是否真同时提供 <code>VLESS-Reality</code>、<code>Hysteria 2</code> 与 <code>Shadowsocks</code>，以及对应的客户端导入教程。
- <strong>核实“住宅 IP”节点的具体清单与倍率</strong>：问清哪些地区是商家所称的住宅节点、是否计入额外倍率、以及是否全部套餐均能连接。
- <strong>首单买 ¥20 轻享版，跳过 ¥400 不限时包</strong>：在未验证晚高峰实际速率与 <code>1FLYYUN</code> 九折适用范围前，把最大风险控制在 ¥20 以内。
- <strong>重点在晚 21:00 自测三项指标</strong>：比较 Shadowsocks、VLESS-Reality 与 Hysteria 2 在你本地运营商下的延迟稳定性与 AI/流媒体访问表现（原资料记载支持 ChatGPT、Claude、Netflix、Disney+、YouTube、HBO Max、TikTok、Spotify，Gemini 视节点而定）。
- <strong>核对 <a href="/network/iepl/">IEPL</a> 宣传与路由</strong>：如果你对低抖动跨境传输有强需求，务必在试水期观察晚间丢包情况，勿轻信“0 丢包”口号。

## 三种预算用户的实操选型路径

结合一翻云的 8 档结构与三协议特色，下面给出三组可直接落地的决策参考：

- <strong>追求协议尝鲜与月付灵活度（每月 100–350GB）</strong>：<code>轻享版（¥20/150GB）</code>是检验它家 <code>VLESS-Reality</code> / <code>Hysteria 2</code> / <code>Shadowsocks</code> 订阅是否齐全、以及本地宽带晚高峰表现的最优入口。若首月确认稳定且月耗经常超过 150GB，第二个月再切到单价直降 25% 的 <code>舒享版（¥35/350GB，¥0.1000/GB）</code>。
- <strong>高频重度流量用户（每月 600GB–1.2TB）</strong>：<code>极致版（¥95/1.2TB，¥0.0792/GB）</code>账面单价确实低廉，但前提是确认节点无隐藏高倍率、无异常速率限制且售后工单正常响应；否则不如把 ¥95 拆成两家不同主备架构的服务商，降低单点停摆风险。
- <strong>极低频备用需求（全年总耗 ≤ 250GB）</strong>：若实在需要永不过期的不限时包，<code>舒享版·不限时包（¥200/250GB，¥0.80/GB）</code>已是该系列单价底线；切勿为了所谓的“更大容量”去买单价完全没有优势的 <code>尊享版·不限时包（¥400/500GB）</code>。
