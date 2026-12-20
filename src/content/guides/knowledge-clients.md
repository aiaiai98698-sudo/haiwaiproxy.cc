---
title: "客户端与协议资料库：28 份跨平台客户端档案、核心与协议辨析及排障决策树"
route: "/knowledge/clients/"
cluster: "客户端与协议资料"
updatedAt: "2026-12-20"
summary: "建立区分“服务订阅、客户端软件、转发核心、传输协议、系统代理、TUN 与 Fake-IP DNS”的完整心智模型，完整索引 28 份跨 Windows、macOS、Android、iOS、Linux 与 OpenWrt 的客户端档案，并给出选型对照表与排障决策树。"
faqs:
  - question: "代理客户端软件本身包含节点、流量或海外 IP 吗？"
    answer: "不包含。Clash Verge Rev、v2rayN、FlClash、Hiddify、Karing、Shadowrocket、Stash、OpenClash 等软件全部都是本地网络配置与连接管理工具，就像浏览器不附送网站内容、播放器不附送影片一样。节点、带宽、出口 IP 与流量额度由你另外选择的网络服务商提供，两者独立计费、分别排查故障。"
  - question: "客户端、核心（Core）和传输协议（Protocol）有什么区别？"
    answer: "客户端是用户直接操作的图形界面外壳（如 Clash Verge Rev、v2rayN、Shadowrocket），负责管理订阅、规则列表和开关；核心是实际负责加解密、路由分流和转发数据包的底层引擎（如 Mihomo、sing-box、Xray）；协议是客户端核心与远端服务器之间约定通信格式的规则（如 VLESS、Trojan、Shadowsocks、Hysteria 2）。一个客户端可能支持多种核心，同一核心也往往支持多种协议。"
  - question: "系统代理模式和 TUN 虚拟网卡模式应该怎么选？"
    answer: "日常主要使用浏览器及遵循系统代理设置的办公软件时，系统代理模式侵入性小、冲突少、更适合作为默认选项。如果你需要接管命令行终端（Git、curl、npm）、忽略系统代理的桌面软件或 UDP 流量，再审慎开启 TUN 虚拟网卡模式，但要注意它更容易与企业内网 VPN、虚拟机或局域网共享服务发生路由冲突。"
  - question: "什么是 Fake-IP DNS？它为什么会导致部分软件异常？"
    answer: "Fake-IP 是一种常见的 DNS 优化机制：客户端收到域名查询后不立刻等待远端返回真实公网 IP，而是先返回一个保留网段内的虚拟 IP（常见如 198.18.0.0/15），等后续流量到达核心时再根据域名匹配规则。这能减少 DNS 等待时间并避免本地污染，但少数严格依赖真实公网 IP 校验、点对点连接或特殊内网检测的应用可能因此报错，需要将该域名加入 Fake-IP 过滤白名单。"
  - question: "OpenWrt 软路由装 Nikki 或 HomeProxy 前，为什么必须核对固件与内核版本？"
    answer: "因为路由器透明代理高度依赖底层防火墙框架与 Linux 内核特性。根据项目说明，Nikki 明确要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 且基于 firewall4/nftables；HomeProxy 则定位于 ImmortalWrt 并明确支持 ARM64/AMD64 架构，不能笼统描述为适配所有 OpenWrt 固件或老旧 MIPS 路由器。刷入或安装前不核对架构与依赖，极易造成断网甚至变砖。"
  - question: "为什么资料库把 NekoBox for Android 标注为历史归档提示？"
    answer: "本站客户端档案记录显示，NekoBox for Android 原项目仓库已于 2026-11-21 归档，且原资料同时记录了其同名 Google Play 版本被第三方控制的警告。下载任何开源或闭源代理客户端时，都必须从项目官方仓库、官方说明文档或核验过的正规商店页面获取，警惕搜索引擎广告里的山寨包与同名劫持应用。"
  - question: "订阅链接导入失败或更新报错，应该先怀疑客户端还是服务商？"
    answer: "先核对订阅格式与协议兼容性：例如只支持 Clash YAML 的客户端无法直接解析原生 sing-box JSON，反之亦然；再检查本地系统时间是否准确、当前网络能否访问订阅域名、以及是否启用了错误的代理导致自己套自己。如果确认格式正确且直连/备用网络都返回 403、404 或空内容，通常需要联系服务商检查订阅状态与套餐有效期。"
  - question: "为什么不建议把多个客户端同时开启或来回混装多个核心版本？"
    answer: "同时运行两款以上开启系统代理或 TUN 模式的客户端会互相抢占端口、修改系统 DNS 和覆盖路由表，造成难以复现的断网与 DNS 泄漏。建议同一时间只保留一个主用客户端运行；若需要迁移或对比新客户端，先完全退出旧客户端并确认系统代理已还原、TUN 网卡已销毁后再启动新工具。"
sources:
  - "haiwaiproxy.cc 通用代理客户端档案库（src/data/clients.json，28 份跨平台档案，2026-12-09 核对）"
  - "Clash Verge Rev、v2rayN、FlClash、Hiddify、Karing、Clash Mi、Clash Party 等官方 GitHub 仓库说明"
  - "sing-box 官方客户端与 Apple 平台文档（sing-box.sagernet.org）"
  - "OpenClash、PassWall2、Nikki 与 HomeProxy 官方项目 README 前置条件说明"
---

## 完整心智模型：先把五层技术概念彻底拆开

新手在排查网络问题或看教程时，最常陷入的混乱是把所有名词搅在一起说——例如“我的 Clash 线路很慢”“v2ray 是不是比 Trojan 快”“我开了 VPN 为什么 Git 还是超时”。其实，只要用一张分层模型把下面五个概念理清楚，90% 的选型与排障问题都会瞬间变得清晰。

### 第 1 层：网络服务与订阅（你付钱买的资源）

服务商提供的是远端服务器、跨境传输通道、出口 IP 地址、地区覆盖清单以及流量计费额度。通常以<strong>订阅链接（Subscription URL）</strong>或一组独立节点参数（服务器地址、端口、认证密钥、协议类型）的形式交付。换一个客户端软件不会让你凭空多出更好的线路，也不会把共享 IP 变成独享 IP。

### 第 2 层：客户端软件（GUI 外壳与配置管理器）

客户端是你装在电脑、手机或路由器上的操作界面。它负责拉取并更新订阅、展示节点列表、维护分流规则策略组、托管本地代理端口、管理开机自启以及调用底层核心。本站 `src/data/clients.json` 共收录了 **28 份跨平台客户端档案**（按平台覆盖交叉统计：Windows 10 份、macOS 11 份、Linux 10 份、Android 8 份、iOS 11 份、OpenWrt 4 份）。需要特别区分：同一品牌的不同平台客户端可能是完全不同的代码库，例如桌面的 `v2rayN` 与移动端的 `v2rayNG` 不能混为一谈。

### 第 3 层：转发核心（Core 引擎）

真正读取配置、处理规则匹配、维护 TCP/UDP 转发、处理 DNS 查询和执行加解密的，是运行在后台的核心程序。当前主流生态主要围绕三大核心体系展开：
- **Mihomo（原 Clash Meta 系）**：以 YAML 配置文件与丰富的规则集、策略组、TUN/Fake-IP 能力著称，被 Clash Verge Rev、FlClash、Clash Mi、Clash Party、Clash Meta for Android、OpenClash、Nikki 等广泛采用。
- **sing-box**：新一代通用代理平台与核心，原生使用 JSON 配置格式，跨平台统一性强，覆盖官方 SFI/SFM/SFT/Desktop 客户端以及 Hiddify、Karing、PassWall2、HomeProxy 等生态。
- **Xray / v2fly**：历史积累深厚、协议支持灵活的转发核心，常见于 v2rayN、v2rayNG、v2rayA、Hiddify 及 PassWall2 等多核心客户端中。

理解核心层的最大意义在于：**决定某个节点协议能不能跑通的，首先是客户端内置核心的版本，而不是界面好不好看**。如果服务商部署了较新协议参数，而你仍在运行两年前的老版本核心，哪怕订阅地址完全正确，也会连接失败。

### 第 4 层：传输协议（Protocol 通信约定）

协议定义了本地核心与远端服务器之间如何建立连接、加密载荷以及穿越网络环境。资料中常见的主流协议包括：
- **VLESS / VMess**：V2Ray/Xray 生态代表协议，前者设计更轻量，常配合 TLS 等传输层安全机制使用；
- **Trojan**：模仿常规 TLS 网站流量特征的经典协议；
- **Shadowsocks（SS）**：结构简洁、开销较低的经典代理协议，后续发展出 AEAD 加密与新版变体；
- **Hysteria 2**：基于 QUIC/UDP 的传输协议，在高丢包或高延迟链路上具有独特的拥塞控制思路，但实际表现同样受本地运营商对 UDP 限速或 QoS 策略影响。

记住一个关键真相：**协议本身不能替代线路物理质量，也不决定出口 IP 是住宅还是机房**。在已经拥塞或丢包严重的劣质底层链路上，频繁更换协议通常只能获得有限改善；真正稳定与低抖动仍取决于骨干路径、入口负载与服务器容量。

### 第 5 层：本地流量接管与 DNS 机制

数据怎么从你的浏览器、终端或手机 App 进入本地核心？这里涉及四个高频机制：
- **系统代理（System Proxy）**：修改操作系统的 HTTP/HTTPS/SOCKS5 代理地址（如 `127.0.0.1:7890`）。优点是轻量、安全、不影响局域网和内核网络栈；缺点是不少命令行工具、游戏、Docker 和原生应用会忽略它。
- **TUN 模式（虚拟网卡）**：在操作系统中创建一张虚拟网络接口，把绝大多数三层 IP 流量（包括 TCP 与 UDP）接管进核心，再由分流规则决定直连还是代理。它解决了“浏览器通、终端不通”的痛点，但需要更高系统权限，也更容易与企业 VPN、虚拟机和本地安全软件冲突。
- **Fake-IP DNS**：核心拦截 DNS 查询后立即返回一个保留网段内的虚拟 IP（例如 `198.18.0.0/15`），等真实数据包携带该虚拟 IP 进入核心后再还原域名并按域名规则分流。它响应快、防污染效果好，但对少数需要拿到真实公网 IP 的应用（如部分会议软件、网盘、游戏反作弊或内网检测工具）需要配置域名过滤（fake-ip-filter）。
- **OpenWrt 透明代理与 firewall4 / nftables**：在路由器侧，新版 OpenWrt（如 24.10 及以上）普遍采用基于 `nftables` 的 `firewall4` 防火墙架构，取代了早期基于 `iptables` 的 `firewall3`。通过 `tproxy` 或 `tun` 将局域网设备流量透明转发至核心，免去在每台终端上单独装软件，但对路由器 CPU 性能、内存/闪存空间、固件内核版本和防火墙兼容性要求远高于桌面客户端。

## 28 份跨平台客户端档案全景选型表

以下完整列出本站 `src/data/clients.json` 收录的 28 份客户端档案，严格按档案中的平台标签、官方来源与研究重点整理。选型时请始终核对最新发行版、系统架构与协议支持说明。

### 一、跨多平台桌面/通用客户端（8 份）

| 序号 | 客户端名称 | 覆盖平台（按档案） | 核心与生态定位 | 官方入口 | 核查与迁移提示 |
| --- | --- | --- | --- | --- | --- |
| 01 | Clash Verge Rev | Windows、macOS、Linux | 桌面图形客户端，Mihomo、Clash YAML、系统代理与 TUN | [GitHub 仓库](https://github.com/clash-verge-rev/clash-verge-rev) | 区分软件本身与订阅权益；留意版本升级与规则覆写兼容 |
| 02 | v2rayN | Windows、macOS、Linux | 多核心桌面管理（Xray、sing-box 等） | [GitHub 仓库](https://github.com/2dust/v2rayN) | 具体协议按所选核心与版本核对；不要与移动端 v2rayNG 混淆 |
| 03 | FlClash | Windows、Android、macOS、Linux | 基于 ClashMeta 的跨平台规则管理客户端 | [GitHub 仓库](https://github.com/concord-net/FlClash) | 原地址 `chen08209/FlClash` 访问跳转至新仓库 `concord-net/FlClash` |
| 04 | Clash Nyanpasu | Windows、macOS、Linux | 桌面配置增强、多内核与迁移管理 | [GitHub 仓库](https://github.com/LibNyanpasu/clash-nyanpasu) | 各核心与平台的具体发行资产需以项目实际发布页为准 |
| 05 | Hiddify | Windows、Android、iOS/iPadOS、macOS、Linux | 跨平台多协议客户端（sing-box、Xray 等） | [GitHub 仓库](https://github.com/hiddify/hiddify-app) | 覆盖五类系统，具体功能差异以对应平台发行版为准 |
| 06 | Karing | Windows、Android、iOS/iPadOS、macOS、Linux | sing-box 系跨平台客户端，支持 Clash/sing-box 路由规则 | [GitHub 仓库](https://github.com/KaringX/karing) | 适合研究多订阅整合与统一路由规则管理 |
| 07 | Clash Mi | Windows、Android、iOS/iPadOS、macOS、Linux | 跨平台 Mihomo 与 YAML 配置客户端 | [GitHub 仓库](https://github.com/KaringX/clashmi) | 具体安装包、商店分发与系统版本要求以项目说明为准 |
| 08 | Clash Party | Windows（原资料）；macOS/Linux 按发行版核对 | 项目已更名为 Clash Party，聚焦配置迁移与覆写 | [GitHub 仓库](https://github.com/mihomo-party-org/clash-party) | 旧名称保留作历史别名，下载时核对官方发布记录 |

### 二、Android 专用客户端（4 份）

| 序号 | 客户端名称 | 覆盖平台 | 核心与生态定位 | 官方入口 | 安全与风险提示 |
| --- | --- | --- | --- | --- | --- |
| 09 | v2rayNG | Android | 支持 Xray 与 v2fly 核心的节点管理客户端 | [GitHub 仓库](https://github.com/2dust/v2rayNG) | 与桌面端 `v2rayN` 分开识别，核对 CPU 架构（如 arm64-v8a） |
| 10 | Clash Meta for Android | Android | 官方规则隧道应用（包名 `com.github.metacubex.clash.meta`） | [GitHub 仓库](https://github.com/MetaCubeX/ClashMetaForAndroid) | 关注 Android VPN 权限与后台保活设置 |
| 11 | NekoBox for Android | Android | **历史归档客户端** | [GitHub 仓库](https://github.com/MatsuriDayo/NekoBoxForAndroid) | 原仓库于 2026-11-21 归档；原资料警示同名 Google Play 版本被第三方控制，建议评估迁移 |
| 12 | sing-box for Android | Android | 官方图形客户端与原生 JSON 配置入口 | [官方客户端目录](https://sing-box.sagernet.org/clients/) | 配置与协议需严格按 sing-box 官方文档与版本核对 |

### 三、iOS / iPadOS 与 Apple 生态客户端（10 份）

| 序号 | 客户端名称 | 覆盖平台（按档案） | 核心与生态定位 | 官方入口 | 授权与分发提示 |
| --- | --- | --- | --- | --- | --- |
| 13 | Shadowrocket | iOS/iPadOS（其他以商店为准） | Apple 设备规则代理与订阅管理 | [App Store](https://apps.apple.com/us/app/shadowrocket/id932747118) | 付费软件工具，不附送任何机场服务或节点 |
| 14 | Stash | iOS/iPadOS（Apple TV 等以商店为准） | Clash 风格规则、策略组与覆写管理 | [App Store](https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349) | 具体协议支持与平台覆盖参考商店当前版本 |
| 15 | Quantumult X | iOS/iPadOS（其他以商店为准） | 规则、请求重写、脚本与 DNS 管理 | [App Store](https://apps.apple.com/us/app/quantumult-x/id1443988620) | 偏进阶自定义场景，注意订阅转换格式差异 |
| 16 | Surge 5 | iOS/iPadOS | 移动端网络诊断、规则与分析工具 | [App Store](https://apps.apple.com/us/app/surge-5/id1442620678) | 含应用内购买授权，功能与定价按地区及版本核对 |
| 17 | sing-box for iOS | iOS/iPadOS | 官方客户端（SFI/SFM/SFT 命名体系） | [官方 Apple 文档](https://sing-box.sagernet.org/clients/apple/) | App Store 名称与分发渠道可能变动，以官方文档复核 |
| 18 | Streisand | iOS/iPadOS | 多协议节点客户端（资料列举 VLESS、VMess、Trojan、Hysteria 等） | [App Store](https://apps.apple.com/us/app/streisand/id6450534064) | 实际协议与参数兼容需按最新商店版本确认 |
| 19 | Potatso | iOS/iPadOS | 商店资料称兼容 Mihomo（Clash） | [App Store](https://apps.apple.com/us/app/potatso/id1239860606) | 留意软件付费模式（月/年订阅或一次性购买）；旧协议描述作历史资料 |
| 20 | OneClick | iOS/iPadOS | 轻量客户端（列出 Shadowsocks、Trojan、VMess 等） | [App Store](https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197) | 注意同名软件辨别，订阅能力按版本核对 |
| 21 | Surge Mac | macOS | 桌面网络调试、规则与授权工具 | [官方发布说明](https://nssurge.com/support/mac/release-notes/) | 官方明确 Mac 版并非通过 Mac App Store 分发 |
| 22 | sing-box for macOS | macOS | 官方 SFM 客户端与原生配置 | [官方 Apple 文档](https://sing-box.sagernet.org/clients/apple/) | 安装方式与 Apple Silicon / Intel 架构以官方发布资产为准 |

### 四、Linux 桌面 / 主机与 OpenWrt 软路由客户端（6 份）

| 序号 | 客户端名称 | 覆盖平台 | 核心与生态定位 | 官方入口 | 部署与前置条件提示 |
| --- | --- | --- | --- | --- | --- |
| 23 | v2rayA | Linux、部分路由与网关（亦列 Win/macOS） | Web 界面管理客户端，涉及 Xray 系核心 | [GitHub 仓库](https://github.com/v2rayA/v2rayA) | 适合无桌面 Linux 主机远程管理；透明代理需按文档核查 |
| 24 | sing-box for Desktop | Linux（官方目录另列 Windows） | 官方桌面图形客户端入口 | [官方客户端目录](https://sing-box.sagernet.org/clients/) | 注意区分图形客户端与纯命令行核心程序 |
| 25 | OpenClash | OpenWrt | OpenWrt 经典 Clash/Mihomo 规则与透明代理客户端 | [GitHub 仓库](https://github.com/vernesong/OpenClash) | 需逐项核对核心依赖、dnsmasq/nftables 兼容与闪存空间 |
| 26 | PassWall2 | OpenWrt | LuCI 代理应用，支持 Xray、sing-box 与访问控制 | [GitHub 仓库](https://github.com/Openwrt-Passwall/openwrt-passwall2) | 聚焦多核心组合与局域网设备级访问控制 |
| 27 | Nikki | OpenWrt | Mihomo 透明代理客户端 | [GitHub 仓库](https://github.com/nikkinikki-org/OpenWrt-nikki) | 项目 README 要求 OpenWrt ≥ 24.10、Linux 内核 ≥ 5.13 且基于 firewall4 |
| 28 | HomeProxy | OpenWrt / ImmortalWrt | 基于 sing-box 的路由代理客户端 | [GitHub 仓库](https://github.com/immortalwrt/homeproxy) | 定位于 ImmortalWrt，明确支持 ARM64/AMD64，非全部 OpenWrt 通用 |

## 不同场景的客户端选择建议（按平台与使用习惯）

与其问“哪个客户端最好”，不如按你的设备组合和配置能力来收敛候选范围：

- **Windows / macOS / Linux 桌面办公新手**：优先看基于 Mihomo 的 `Clash Verge Rev`、`FlClash` 或 `Clash Mi`，订阅生态成熟、策略组和系统代理/TUN 切换直观。如果服务商原生下发 `v2ray` 多协议链接或需要频繁切换 Xray/sing-box 核心，可重点关注 `v2rayN` 或 `Hiddify`。
- **追求多设备统一体验（电脑 + 手机）**：`Karing`、`Clash Mi`、`Hiddify`、`FlClash` 都是档案中覆盖 4 到 5 类系统的跨平台选项，可以显著减少在每个平台上重新学习规则语法的成本。
- **macOS 进阶开发者与网络排障人员**：`Surge Mac` 在抓包、请求调试与策略分析方面定位明确（注意官网独立分发而非 Mac App Store），而 `Clash Verge Rev`、`sing-box for macOS`（SFM）则适合偏好开源生态的用户。
- **iOS / iPadOS 用户**：规则党与 Clash 配置迁移用户常在 `Shadowrocket`、`Stash`、`Quantumult X`、`Surge 5` 之间按功能深度与软件付费模式选择；偏向官方原生 sing-box 生态可从文档复核 `sing-box for iOS`（SFI）。务必警惕任何“免费送节点”的未知山寨 App，避免 Apple ID 或隐私泄露。
- **Android 用户**：规则与订阅用户可选 `Clash Meta for Android`、`FlClash`、`Karing`、`Hiddify` 或 `v2rayNG`；**不要再从第三方商店安装已归档或存疑的 NekoBox for Android 同名包**。
- **无显示器 Linux 服务器或 NAS**：`v2rayA` 提供 Web 管理界面，或者直接使用受维护的 `sing-box` / `Mihomo` 命令行核心配合系统服务管理，比强行搭桌面环境更干净可控。
- **家庭或小微办公室 OpenWrt 软路由**：老固件或需要广泛社区教程可重点核查 `OpenClash` 与 `PassWall2`；如果已经运行 OpenWrt 24.10+ 且希望紧跟 `firewall4/nftables` 原生路线，可以评估 `Nikki`；若是 ImmortalWrt 的 ARM64/AMD64 设备并偏好 sing-box，再考虑 `HomeProxy`。**上线前务必备份现有路由器配置，并准备一根网线以便随时救砖恢复**。

## OpenWrt 软路由透明代理部署的 6 道前置检查

桌面客户端配错最多是断一个电脑的网，但软路由配错可能让整个家庭或办公室全员断网。动手之前，请务必逐条过完这六项前置核查：

1. **固件血缘与版本**：确认你装的是官方 OpenWrt、ImmortalWrt 还是厂商魔改固件，核对大版本号（例如是否满足 Nikki 的 `≥ 24.10` 要求）。
2. **Linux 内核与防火墙框架**：通过终端确认 `uname -r`（内核版本）以及系统运行的是 `firewall4`（`nftables`）还是老旧的 `firewall3`（`iptables`）。混装不匹配的转发插件是透明代理失效和断网的头号元凶。
3. **CPU 架构与剩余空间**：核对是 `x86_64/AMD64`、`aarch64/ARM64` 还是老式 `MIPS`；Mihomo、sing-box 与 Xray 核心加上 GeoIP/GeoSite 规则库体积不小，闪存空间不足会导致安装中断或更新失败。
4. **DNS 服务链冲突**：明确当前局域网由谁监听 53 端口（通常是 `dnsmasq`），避免 AdGuard Home、SmartDNS 与代理插件同时抢占 DNS 上游，造成循环解析或局域网域名失联。
5. **IPv6 与局域网绕行**：明确内网 NAS、打印机、监控设备和国内视频盒子是否需要绕过代理（通过 MAC/IP 访问控制列表分流），并妥善处理 IPv6 流量防泄漏与直连策略。
6. **配置备份与物理回退**：任何变更前导出完整固件配置备份，先在“仅代理单台测试机”或旁路由模式下验证稳定，再决定是否切为主路由全局透明代理。

## 客户端与协议故障排查决策树（从现象到根因）

当你遇到连接异常时，不要盲目删软件重装，按以下六类典型现象逐级定位：

### 现象 A：订阅链接无法导入或更新报错
- 核对订阅地址在浏览器中（或用安全脱敏方式）能否返回正常文本，排除复制截断、多余空格或套餐过期停用；
- 核对格式匹配：确认服务商提供的是 Clash YAML、sing-box JSON 还是通用节点链接（base64）；
- 检查本地系统日期与时间是否偏差过大（会导致 HTTPS 证书校验失败）；
- 若开启了旧的系统代理或 TUN，先关闭后再尝试直连更新订阅，排除“死锁套娃”。

### 现象 B：节点全部显示超时或延迟 `-1`
- 先关闭代理验证本地宽带能否正常访问国内站点与公网；
- 确认电脑或手机没有同时打开其他 VPN、代理客户端或强拦截型安全软件；
- 检查核心版本号是否过旧，不支持订阅中的新协议字段；
- 若单节点超时而其他节点正常，通常是该远端服务器维护或负载问题；若全量节点同时超时，重点排查订阅过期、流量耗尽、本地防火墙拦截或上游服务整体故障。

### 现象 C：延迟显示正常（绿字），但网页打不开或极慢
- **测速假象**：节点列表的 URL Test / ICMP Ping 只说明某次小包探活成功，不代表实际传输带宽或目标网站可达；
- **TLS/SNI 或目标站风控**：尝试切换另一地区或另一协议节点，排除目标网站屏蔽了当前共享出口 IP；
- **DNS 解析卡死**：查看日志中是否出现大量 DNS timeout 或异常内网解析，尝试更换上游 DNS 配置或临时关闭异常的 Fake-IP 过滤项；
- **分流规则误判**：查看客户端“连接/日志”面板，确认你要访问的域名是不是被错误命中了 `DIRECT`（直连）或 `REJECT`（拦截）规则。

### 现象 D：浏览器正常，但终端、Git、Docker 或桌面 App 走不通
- 检查当前是否仅开启了“系统代理”模式；
- 命令行工具需要确认 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量是否指向客户端实际监听的本地混合端口（并同步配置 `NO_PROXY=localhost,127.0.0.1,::1` 与内网网段）；
- 若确实需要全局接管非代理感知应用，先备份路由表再开启 TUN 模式，并在日志中核对对应进程是否成功命中规则。

### 现象 E：开启 TUN 后内网打印机、NAS、公司 VPN 或远程桌面失联
- 这是典型的**路由劫持过度**。立即将私有网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）、本地回环、公司内网域名后缀以及 `.local` 加入 TUN 绕行与 `DIRECT` 规则，必要时关闭 TUN 回到系统代理 + 按需环境变量模式。

### 现象 F：特定海外 AI 或流媒体提示地区不支持，尽管节点名写着目标国家
- 首先检查是否存在 **DNS 泄漏** 或 **IPv6 泄漏**（本地 IPv6 绕过代理直连出网）；
- 其次用外部 IP 查询工具查看实际出口 IP 的 ASN 与 GeoIP 归属，辨别是否出现“节点名和真实出口地区不一致”或 GeoIP 库偏差；
- 最后要清醒认识边界：**客户端配置正确不等于满足目标平台全部资格**，平台依然会核验账号注册地、支付卡归属、风控历史与服务条款，网络通道不能解决账号本身的合规资格问题。

## 三大主流核心（Mihomo / sing-box / Xray）与生态定位深度对比

很多用户在多个图形客户端之间反复横跳，其实真正决定规则表达能力、配置迁移成本与协议兼容性的，是底层运行的核心引擎。下表把当前最常见的三大核心放在同一维度下对照，帮助你从根源做出理性选择：

| 对比维度 | Mihomo（原 Clash Meta 系） | sing-box | Xray / v2fly |
| --- | --- | --- | --- |
| 原生配置格式 | YAML（缩进敏感，人类可读性较好） | JSON（结构严谨，适合程序生成与校验） | JSON 或分享链接列表（URI 常见于图形端） |
| 规则与策略组生态 | 策略组非常直观，Rule Provider 与覆写脚本教程最丰富 | 原生支持现代路由规则集（SRS），跨平台配置高度统一 | 经典分流规则灵活，历史存量节点和教程极多 |
| 典型桌面与移动客户端 | Clash Verge Rev、FlClash、Clash Mi、Clash Party、Clash Meta for Android | sing-box 官方全系、Hiddify、Karing | v2rayN、v2rayNG、v2rayA、Hiddify |
| 典型 OpenWrt 生态 | OpenClash、Nikki | HomeProxy、PassWall2 | PassWall2 |
| DNS 与 Fake-IP 支持 | 配置项成熟，社区排障经验丰富 | 内建统一 DNS 路由框架，可精细控制匹配顺序 | 基础路由与 DNS 配套，通常依赖客户端外壳简化 |
| 迁移时最常见痛点 | 混用老版 Clash（已停更）字段会导致报错 | 不同大版本间偶有配置字段弃用与语法调整 | 与 Clash YAML 订阅不直接互通，常需切换核心或转换格式 |

## 策略组、规则集与订阅转换：搞懂“为什么流量没按我想的走”

在客户端配置日常办公时，你一定会遇到三个核心概念：策略组、规则集与订阅转换。理清它们的运转顺序，能省去大量反复瞎改配置的时间。

### 四类常见策略组的适用场景与坑点

- **手动选择（Select）**：由你人工指定某一个固定地区或固定节点。最适合**需要出口相对稳定的办公后台、AI 账号、远程管理与收款辅助环境**，因为它不会因为某次网络抖动擅自把你从美国切到日本。
- **自动测速优选（URL-Test）**：客户端定期向测试地址发小包探活，自动把流量切到当前返回最快的节点。适合**纯公开网页浏览和常规检索**，但**不适合视频会议、SSH 终端或敏感登录会话**——频繁自动切换出口节点会导致连接中断或触发平台重新验证。
- **故障转移（Fallback）**：平时死守第一个首选节点，只有当它连续超时不可用时才自动切换到备用节点。在稳定性和容灾之间取得了较好的平衡，适合要求连续在线的办公业务。
- **负载均衡（Load-Balance）**：把不同连接分散到多个节点上。普通消费者日常浏览几乎不需要它；如果用在有登录态的网站上，会导致同一会话瞬间来自不同出口 IP，反而制造无谓的异常登录风险。

### 规则集（Rule Provider）与 GeoIP / GeoSite 的维护逻辑

现代分流不再靠人工一条条手写几千个域名，而是通过规则引擎自动匹配。通常的匹配优先级是**从上到下，命中即止**：先放行本机回环与局域网私有地址（如 `127.0.0.1`、`192.168.0.0/16`、`10.0.0.0/8`），再执行用户自定义的高优先级直连或指定出口规则，接着匹配广告拦截或特定应用规则，最后兜底至默认海外策略组。

如果你发现某个明明想走直连的内网或国内软件走了代理（或者反过来），排查路径非常直接：**打开客户端的“连接”或“实时日志”页面，搜索该软件对应的域名或目标 IP，看它究竟命中了哪一条规则以及最终被送进了哪个策略组**。绝大多数“分流不准”的问题，根源都是自定义规则放得太靠后被前面的通用规则截胡，或者本地 GeoIP/GeoSite 数据库太久没更新导致域名归类过时。

### 审慎对待第三方公开“订阅转换”接口

有些用户为了把一种格式的订阅转成另一种客户端能读取的 YAML 或 JSON，会随手把自己的真实订阅链接粘贴到搜索引擎找来的免费在线“订阅转换网站”里。这是一个非常容易被忽略的安全隐患：**订阅 URL 本身包含你套餐的全部节点服务器地址和身份鉴权密钥，把它提交给来历不明的第三方服务器，相当于把自家钥匙交给了陌生人**。若确实需要转换格式，优先选择原生兼容该格式的客户端（如支持多核心的 v2rayN、Hiddify 或支持双向规则的 Karing），或者只在完全受控、离线或自己可审计的本地工具里完成格式处理，并定期在服务商后台重置疑似泄漏的订阅链接。

## 不同操作系统的隐藏权限与环境差异清单

即使使用同一款跨平台客户端，在四大主流桌面与移动系统上也会遇到各自特有的系统级坑点。上线前按平台扫一眼，可以避开八成“玄学问题”：

| 操作系统 | 容易踩坑的系统机制 | 典型异常现象 | 稳妥排查与处理方式 |
| --- | --- | --- | --- |
| Windows | Windows Defender 防火墙、杀毒软件拦截、代理环境变量残留、UWP 应用回环隔离 | 崩溃退出后浏览器彻底上不了网；开启系统代理后微软商店或部分内置应用无网络 | 检查系统“网络和 Internet → 代理”是否遗留关闭前的 `127.0.0.1`；将合法核心加入安全软件白名单；确认退场时自动还原系统代理 |
| macOS | 网络扩展（Network Extension）与系统代理权限、Homebrew/终端隔离、休眠唤醒后路由未恢复 | 合盖睡醒后外网断连几分钟；终端命令行 `curl` 或 `git` 一直超时 | 核查系统设置中的 VPN/代理扩展授权状态；为终端按需配置代理环境变量与 `NO_PROXY`；唤醒异常时重启客户端内核而非反复改订阅 |
| Android | 厂商后台省电杀进程、单 VPN 槽位限制、私密 DNS（DoT）抢占 | 锁屏十几分钟后节点断开收不到消息；与公司内网 VPN 不能同时开启 | 将主用客户端设为电池“无限制”并锁定后台；排查系统“私人 DNS”是否与代理 DNS 冲突；牢记 Android 系统同一时间默认只允许一个 VPN 服务生效 |
| iOS / iPadOS | Network Extension 严格内存上限（通常极低）、按需连接（On-Demand）、后台挂起 | 导入超大规则集或超长正则表达式后扩展频繁崩溃断开 | 精简不必要的巨型规则集与冗余脚本，控制内存占用；在蜂窝网络与 Wi-Fi 切换时善用官方支持的按需连接策略而非无限叠加重写模块 |

## 跨客户端配置迁移与团队标准化分发规范

当个人从一台旧设备换到新设备，或者小团队需要把已经调试稳定的办公分流策略推广给多名成员时，最容易出现的混乱是“每个人界面里装的软件不同、核心版本不同、规则写法不同、遇到故障无从统一排查”。建立一份轻量的跨客户端配置迁移清单，可以把维护成本压到最低：

1. **统一备份三件套**：每次调整配置前，导出当前可用的自定义分流规则片段、覆写脚本模板与常用本地端口记录（例如 HTTP/SOCKS 混合端口是多少、哪些局域网网段必须直连绕行），不要只依赖界面里的自动记忆状态。
2. **明确区分可公开模板与敏感凭据**：把“规则分组、直连白名单、Fake-IP 过滤列表、DNS 上游偏好”放进团队可共享的通用模板；把“订阅地址、节点密码、鉴权密钥”严格单独管理，严禁把含密钥的完整配置文件直接发到群聊或公开代码仓库。
3. **跨大版本升级前先读变更日志**：无论是 Mihomo 系桌面客户端、sing-box 原生客户端还是 OpenWrt 软路由插件，跨大版本升级时都可能调整配置字段、废弃旧语法或变更依赖库。升级前保留上一稳定版本的安装包与配置备份，以便一旦异常可以几分钟内回滚。
4. **先验证单机再推广全员**：新规则或新客户端版本上线前，先在一台非生产关键设备上连续跑完常见办公任务（网页检索、Git 拉取、视频会议、内网访问、IPv6 与 DNS 核查），确认零异常后再通知其他成员按统一文档迁移。

## 客户端安全获取与日常维护的 4 条底线

1. **只认官方渠道与核验后的仓库地址**：下载桌面/Android 安装包时直接访问上方表格中的官方 GitHub 仓库或文档页；遇到仓库更名或跳转（如 FlClash、Clash Party），以官方跳转说明为准；遇到已归档或被警示有山寨同名应用的项目（如 NekoBox for Android），及时迁移至仍在积极维护的替代方案。
2. **严禁使用来历不明的“一键整合包”或内置订阅的魔改客户端**：它们可能在本地静默注入规则、篡改流量或窃取你的订阅地址与账号 Cookie。
3. **养成定期脱敏的习惯**：向他人求助排查配置时，务必删除或打码 YAML/JSON 中的服务器域名、密码、UUID、订阅 URL 以及包含真实账号信息的请求日志。
4. **软件工具与服务商解耦**：定期备份你自己整理好的自定义分流规则与覆写模板，而不是完全绑定在某一家服务商专属魔改客户端上，确保未来更换服务商时能够平滑迁移。

## 延伸阅读与配套工具

- 场景总览：[出海场景与跨境办公网络选型总览](/scenarios/)
- 远程协作排障：[海外远程办公网络指南](/scenarios/remote-work/)
- 免费诊断与检测：[免费资源知识库](/resources/)（含 Cloudflare Speed Test、Google Public DNS、RIPEstat）
- 线路技术分层：[国际网络线路比较工具](/tools/line-comparison/)
- IP 维度辨析：[IP 属性术语对照工具](/tools/ip-glossary/)
- 品牌客户端支持对比：[品牌横向比较工具](/tools/brand-compare/)
