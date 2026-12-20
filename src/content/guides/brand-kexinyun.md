---
title: "可信云深度档案：零结构化价表、截图日期推断风险标注与 25 元档横向防误判"
route: "/brands/kexinyun/"
cluster: "收录品牌 · 可信云"
updatedAt: "2026-12-20"
summary: "可信云（order #23，标注 2024 年运营）在 plans.json 与 performance-history.json 均为 0 行记录，仅存名义摘要“25 元/月 150GB/月”与 1 张待核验截图。本篇重点披露其全库唯一的 dateConfidence: date-inferred-from-batch-time-visible-in-image 审查标记与 reviewNote，并围绕 25 元同价档做无虚构对比。"
faqs:
  - question: "为什么可信云的 2026-08-11 测速截图需要特别标注“日期由批次推断”？"
    answer: "在 evidence-manifest.json 的全部 16 张测速 PNG 中，只有可信云（ev-st-kexinyun）的 dateConfidence 为 date-inferred-from-batch-time-visible-in-image，并附带英文 reviewNote 提醒“正式发布前应对照原始测试记录核对完整日历日期”。这意味着图像内部清晰显示了时刻（15:32:35 CST），但完整年月日是结合同一批次推断的，证据严谨度低于图内直接印有完整日期的样本。"
  - question: "可信云在价格数据库里是 0 行记录，代表它已经停售或没有其他套餐吗？"
    answer: "不代表停售，也不能推断它只有一档套餐。0 行记录仅说明原资料只提供了一句“25 元/月 150GB/月”的基础摘要，没有可解析的多档完整价格表；为杜绝编造季付、年付或大流量档位，本站严格保持 plans.json 为 0 行。"
  - question: "可信云支持哪些第三方客户端？有没有自研客户端？"
    answer: "原资料仅笼统写有“资料列第三方客户端支持，软件名单与自研情况未给”。既不能默认一定支持全部新版内核软件，也不能推断没有自研登录器，购买前需核对面板下载与导入说明。"
  - question: "为什么文字档案写 VLESS，而可信云截图上显示 Shadowsocks？"
    answer: "文字字段记录的是“IEPL、VLESS，2024 年运营”，而该张待复核截图（MAI-TEST-BOT 2.0.0-dev，15:32:35）显示协议为 Shadowsocks。这种文图差异说明不能仅凭宣传词认定所有节点协议，也提示该截图本身尚待对照原始测试记录复核。"
  - question: "可信云能不能保证解锁 ChatGPT、Claude 或 Netflix？"
    answer: "不能。原档案明确写明“按原档案的场景宣传或历史摘要描述；缺少统一逐项测试，不推断支持列表”，且限制栏强调“AI 与流媒体明确缺统一实测”。在缺乏证据时，本站不会为其拼凑支持清单。"
  - question: "优惠码 kkk333 能打几折、有什么限制？"
    answer: "未知。档案仅登记了优惠码字符串 kkk333，折扣比例、适用周期、最低消费及有效期均未记载，须在结账页面亲自验证。"
sources:
  - "推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt (L3345-L3472)"
  - "src/data/brands.json"
  - "src/data/plans.json"
  - "src/data/performance-history.json"
  - "src/data/evidence-manifest.json"
---

## 核心警示：为什么可信云是一份“高谨慎度数据样本”

打开<a href="/brands/">海外代理 34 家收录品牌库</a>里的可信云（#23，标注 2024 年运营）档案时，如果只匆匆扫过一句“IEPL、VLESS、25 元/月 150GB/月”，很容易把它当成又一家平平无奇的 25 元档专线选手。然而，当我们把四个底层 JSON 文件摊开对账时，可信云暴露出<strong>三项极不寻常的证据局限</strong>，尤其是其中一条在全库 16 张测速 PNG 中<strong>独一无二</strong>的审查警告：

1. <strong>全库唯一的“日期推断”截图警告</strong>：<code>ev-st-kexinyun</code> 的 <code>dateConfidence</code> 字段并非标准的 <code>visible-in-image</code>，而是 <strong><code>date-inferred-from-batch-time-visible-in-image</code></strong>，并附带明确人工复核提示（<code>reviewNote</code>）。
2. <strong>双重数据空白</strong>：<code>plans.json</code> 为 <strong>0 行</strong>（仅有口头摘要 ¥25/150GB），<code>performance-history.json</code> 也为 <strong>0 行</strong>（无 2026-10-19 历史文字快照）。
3. <strong>AI 与流媒体列表主动留白</strong>：与多数品牌还保留一份“资料记载支持……”的清单不同，可信云在 <code>availabilityRaw</code> 与 <code>limitsRaw</code> 里直白写明“缺少统一逐项测试，不推断支持列表”。

## 逐项审计全库唯一的 `dateConfidence` 截图警告

在 <code>speedtest-2026-08-11-cst</code> 批次全部 16 张用户提供测速 PNG 中，15 张都在图像画面内直接显示了完整的年月日与时刻（<code>visible-in-image</code>）。唯有可信云这一张属于例外，完整元数据如下：

| 审计字段 | <code>ev-st-kexinyun</code> 记录值 | 严谨解读与风险提醒 |
| --- | --- | --- |
| 公开资产路径 | <code>/images/evidence/speedtest/kexinyun-2026-08-11.png</code> | 仅作为待核验线索存档 |
| 原始文件名 | <code>可信云-节点测速实测.png</code> | 无外链机器可读原始测速数据 |
| 推断时间戳（CST） | <strong>2026-08-11 15:32:35 +08:00</strong> | 下午非晚高峰时段；<strong>日历日期属批次推断</strong> |
| 日期置信度 | <strong><code>date-inferred-from-batch-time-visible-in-image</code></strong> | 图内仅可见时刻，完整日期需核对原始记录 |
| 人工复核备注（<code>reviewNote</code>） | <code>Full calendar date should be checked against the original test record before publication.</code> | <strong>正式发布/采信前须核对原始测试日期</strong> |
| 工具族 | <code>MAI-TEST-BOT 2.0.0-dev</code> | 与 <code>miaosu 4.7.0</code> 不可横向排速 |
| 图内显示协议 | <strong>Shadowsocks</strong> | 与文字字段所称 <code>VLESS</code> 存在差异 |
| 尺寸与体积 | 1122 × 1402 px / 2,089,496 字节（约 1.99 MB） | 未通过 OCR 生成均值评分 |
| SHA-256 前 16 位 | <code>aa362dd0f3f3c467</code> | 供资产指纹比对 |

为什么本站要花整整一节把 <code>date-inferred-from-batch-time-visible-in-image</code> 写透？因为在严肃的评测与 GEO/AEO 知识库里，<strong>把“结合同批投稿推断出来的日期”悄悄当成“画面铁证日期”是严重的证据越界</strong>。打个比方，假如那张图实际上拍自更早某天的 15:32:35，只是随 2026-08-11 批次一起汇总进来，它的时效性就会大幅缩水；再加上 15:32 本身就处于白天低并发时段，且画面显示协议（<code>Shadowsocks</code>）与品牌文字宣传（<code>VLESS</code>）对不上，因此读者在参考这张图时务必打起双倍折扣。关于单日截图的通用局限，请阅读<a href="/research/line-evidence/">线路证据等级与截图使用规范</a>。

### 对比理解：`dateConfidence` 两个等级在审核中的真实差别

在 <code>evidence-manifest.json</code> 里，所有 16 张用户提供测速截图其实都被统一标为 <code>verificationStatus: review_required</code>（待人工复核），但它们在时间证据上仍被细分成两档：

- <strong><code>visible-in-image</code>（15 张，含宇宙云、灵猫网络、一翻云、SOGO云、全球云等）</strong>：图片画面里直接完整渲染出了年月日与具体时刻，虽然仍需核对原始日志环境与测速机带宽，但至少“什么时候测的”有图面直接线索支撑。
- <strong><code>date-inferred-from-batch-time-visible-in-image</code>（仅 1 张：可信云）</strong>：图片画面里只有 <code>15:32:35</code> 这样的时刻信息，缺失清晰完整的公历年/月/日；因此 <code>2026-08-11</code> 是审编阶段结合同一批素材包归属推断出来的，并且专门写入了 <code>reviewNote</code> 提醒“发布前应核对原始测试记录”。

对普通买家的启示非常直白：<strong>当你看到任何测评文章放出一张“裁掉日期栏、只露漂亮测速条”的截图时，无论速度多快，都应当自动把它的时效权重降到最低</strong>。这不是在指责可信云的数据造假，而是坚持信息透明——知道哪部分是确证、哪部分是推断，才是理性消费的前提。

## 零结构化价表拆解：25 元 / 150GB 名义摘要不能替代完整价表

可信云在 <code>offerSummary</code> 里记着：“<code>2024 年运营 ／ 25 元/月 150GB/月 ／ 优惠码 kkk333</code>”。换算成名义单价，就是 <code>25 ÷ 150 ≈ ¥0.1667/GB</code>。但因为 <code>plans.json</code> 是 <strong>0 行</strong>，在购前你实际上对以下关键财务问题一无所知：

- 这 25 元/月是<strong>当前真实可买到的月付价格</strong>，还是必须买年付折算后的月价？
- 除了 150GB 入门档之外，有没有更高流量档位、年付小包或一次性不限时包？
- 优惠码 <code>kkk333</code> 的折扣比例是多少、是否仅限首单、是否可叠加长周期折扣？
- 节点是否存在 2x / 3x / 5x 等<strong>高倍率计费规则</strong>？如果存在，名义上的 ¥0.1667/GB 实际会瞬间翻倍。
- 付款通道支持支付宝、微信还是仅支持 USDT？退款政策是什么？

与同库另外几个 0 价表样本（例如#5 <a href="/brands/dalaoyun/">大佬云</a>、#8 <a href="/brands/speedworld/">速界</a> 以及历史档案 #19 <a href="/brands/yuzoucloud/">宇宙云</a>）类似，面对缺乏完整价表的品牌，正确的做法绝不是用经验去猜“估计季付 9 折、年付 8 折”，而是把它停留在<strong>待核实观察名单</strong>里，等真正打开结账页核实后再决定。

### 同样是“25 元 / 150GB”，到底还有哪些隐藏条款会拉开实际成本？

就算可信云打开页面后真的在售一档 ¥25/月 150GB 的套餐，也千万别以为它和 SOGO云、灵猫网络、Firefly Lite 的 ¥25/150GB 就是同一种商品。真正拉开单月实际使用价值的，往往是藏在价格数字背后的五项条款：

| 隐藏条款维度 | 透明方案应有的写法 | 可信云当前档案状态 | 缺失时的最坏情形 |
| --- | --- | --- | --- |
| 流量重置周期 | 明确“购买日起每 30 天重置”或“每月 1 日重置” | 未记录（0 行） | 误购为 3 个月/全年总流量包 |
| 节点倍率系数 | 清晰列出 1x / 2x / 3x 节点分组与计费表 | 未记录 | 核心港日新高速节点按 3 倍扣流，150GB 变 50GB |
| 在线设备上限 | 标明允许同时连接的设备或公网 IP 数量 | 未记录 | 手机+电脑+平板同时在线被临时封禁 |
| 第三方订阅范围 | 列出明确兼容软件（Clash Verge/Shadowrocket 等） | 仅写“支持第三方”，无名单 | 下单后发现只兼容某冷门旧版客户端 |
| 退款与售后时效 | 明确支持试用退款窗口或不支持退款 | 未记录 | 付款当日晚高峰连不上也无法退回 |

这五张“看不见的底牌”，任何一项出了偏差都可能让原本看似合理的 <strong>¥0.1667/GB</strong> 瞬间翻倍甚至打水漂。

## 25 元 / 150GB 同价位横向对比：证据密度差距有多大

非常有意思的是，本批收录品牌里刚好有多家都把入门月付定在 <strong>¥25 / 150GB</strong>（名义单价 ¥0.1667/GB）——原资料 <code>compareRaw</code> 也明确建议把可信云和速界、SOGO云放在同一价位口径下对照。下表再补入灵猫网络与 Firefly Lite 两家同样为 ¥25/150GB 的样本，以及标杆光速云（¥25/168GB），一眼就能看出<strong>同样花 25 元，公开信息的透明程度差多少</strong>：

| 品牌 | 入门月付样本 | 结构化价表 | 线路主标签 | 客户端说明 | 2026-10-19 文字 | 2026-08-11 PNG 与日期置信 |
| --- | --- | --- | --- | --- | --- | --- |
| <strong>可信云（#23）</strong> | 摘要 ¥25 / 150GB | <strong>0 行</strong> | <code>iepl_only</code>（IEPL） | 称支持第三方，名单未给 | <strong>无</strong> | 有（<strong>批次推断日期，待核原记录</strong> / SS） |
| <strong>速界（#8）</strong> | 无完整价表 | <strong>0 行</strong> | <code>iepl_only</code>（IEPL） | 自研与第三方待核 | <strong>无</strong> | 有（图内可见日期） |
| <strong>SOGO云（#22）</strong> | ¥25 / 150GB | <strong>9 行</strong> | <code>iepl_only</code> + BGP | 自研不提供订阅（称支持软路由） | 有（5 行） | 有（18:57 图显 / SS） |
| <strong>灵猫网络（#20）</strong> | ¥25 / 150GB | <strong>6 行</strong> | <code>neither</code> | 专属客户端无订阅 | 有（5 行） | 有（18:45 图显 / SS） |
| <strong>Firefly（#18）</strong> | Lite ¥25 / 150GB | <strong>26 行</strong> | <code>iplc_only</code> + 原生IP | 正文专属（冲突） | 有（5 行） | 无 |
| <strong>光速云（#1）</strong> | 极速版 ¥25 / 168GB | <strong>7 行</strong> | <code>both_iepl_iplc</code> | 自研 + Clash/Shadowrocket | 有 | 有（图显） |

这张对比表把可信云的真实位置交代得再清楚不过：同样是 25 元预算，可信云<strong>唯一</strong>在书面口径上保留的优势想象空间是“IEPL + VLESS + 称支持第三方客户端”，但它恰恰是这组有价格锚点品牌里<strong>证据链最薄弱</strong>的一家——无完整价表、无具体第三方软件名单、无历史文字测速、无 AI/流媒体列表，外加一张日期置信度待核验的下午截图。

想了解同样标称 IEPL 却拥有更完整字段对比的品牌，可继续浏览<a href="/network/iepl/">IEPL 专线专题</a>、<a href="/research/network-labels/">网络标签与 IP 术语审计</a>、<a href="/brands/guangsuyun/">光速云深度档案</a>以及<a href="/tools/brand-compare/">品牌横向对比工具</a>。

## 与“无实测声明”一致的理性核验流程

正因为可信云是少数主动标注“AI 与流媒体明确缺统一实测”的档案，对它最负责任的使用策略是按以下五步做实机验证，绝不跳过任何一步：

1. <strong>核对当前入口与完整价表</strong>：打开真实注册面板，截图保存全部在售周期、价格、流量上限、重置周期及节点倍率规则；确认 25 元/150GB 是否确为现行月付。
2. <strong>确认客户端与订阅格式</strong>：既然档案未列出具体兼容软件，下单前必须先确认是否提供 Clash Verge Rev（Mihomo）、Shadowrocket、Sing-box 或 v2rayN 可直接导入的订阅 URL，还是需要另装未知自研工具。
3. <strong>核实实际协议与地区覆盖</strong>：<code>regionsMentioned</code> 为空、文字写 VLESS 而截图显示 Shadowsocks，这意味着你必须实测后台到底有哪些国家和地区的节点、各自走什么协议。
4. <strong>试填 <code>kkk333</code> 并问清售后</strong>：在订单页验证折扣幅度与续费价格，留意支付通道（<code>paymentMethods</code> 在本档案为空）与工单响应速度。
5. <strong>自行完成晚高峰与平台解锁测试</strong>：如果决定花 25 元试水 1 个月，务必在晚上 20:30–22:30 测试本地宽带连接稳定性、网页加载与自身常用的 AI/流媒体平台，同时参阅<a href="/research/performance/">历史性能记录与测速方法论</a>建立自己的测速基准。

## 什么时候应该直接跳过可信云，改选信息更完整的品牌

对于没有时间逐项发工单核对、只想“花 20–25 元买个省心清楚”的大多数普通读者，下面三种情境下直接跳过可信云会更高效：第一，你刚需确定可导入的第三方订阅软件（尤其是 OpenWrt 软路由或 Mac 端 Clash Verge），不想付款后再碰运气确认名单；第二，你非常依赖稳定的晚高峰表现且不愿承担“缺历史测速 + 截图日期推断”的双重不确定性；第三，你需要清晰透明的地区节点数量（如台湾、日本、新加坡、马来西亚各多少个节点）来辅助跨国办公。相对来说，这类用户优先把目光放到有完整价表、公开地区数或图内日期可核验的候选上，试错时间成本会低得多。

## 如何读懂“零 AI 列表 + 推断日期截图”的审编诚意

换个角度看，可信云页面上之所以出现这么多“未知”“未记录”“待核对”，恰恰是为了保护读者免受二手传闻误导。很多外部榜单网站为了凑齐对比表格，遇到类似可信云这样原资料残缺的品牌时，往往会直接复制同价位竞品的 AI 解锁打勾项、编造一套季付/年付折扣价格，甚至把批次推断日期直接印成“本站实测于 2026-08-11”。本站坚持三项硬规矩：

- <strong>宁缺毋滥</strong>：没有完整多档价格表，<code>plans.json</code> 就老老实实保持 0 行，只如实转述口头摘要“25 元/月 150GB/月”，绝不臆测存在 45 元/300GB 或 98 元/年付版。
- <strong>文图不一致必须摆上台面</strong>：文字宣称 VLESS、截图界面显示 Shadowsocks，两者都原样记录、交叉提醒，不为了“看起来一致”删掉其中一方。
- <strong>保留英文复核注记原意</strong>：<code>ev-st-kexinyun</code> 的 <code>reviewNote</code> 明确建议发布前核对完整日历日期，本站就在正文里把这个限制置顶讲透，把知情权和判断权完整还给每一位读者。

对于计划持续跟踪可信云的读者，正确的做法是收藏本站对应数据页、在自己准备下单的那一天重新核查其官网实际报价、协议及客户端文档，并始终保持“首单最小周期、晚高峰实测过关再考虑续费”的基本原则。
