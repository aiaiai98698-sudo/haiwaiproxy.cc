---
title: "34 家机场品牌线路标签调查：21 家 IEPL 与 8 家 IPLC 为什么不是 29 家"
description: "公开可复算的品牌线路字段调查报告：解析交集去重方法、排除 4 家历史档案后的口径变化，以及为什么不能把无归属历史测速强行绑定给某条专线。"
category: "地区"
tags: ["线路调查", "IEPL", "IPLC", "数据研究"]
heroImage: "/images/cover-research-compass.webp"
heroAlt: "航海指南针与分层研究核查卡片纸雕插图"
publishedAt: "2026-12-20"
updatedAt: "2026-12-20"
primaryKeyword: "机场品牌线路资料调查"
primaryIntent: "发布 34 家机场品牌网络线路标签去重统计与研究限制"
answerFirst: "对 34 家品牌母档案 network 事实字段按 brandId 去重统计后，提及 IEPL 的为 21 家、IPLC 为 8 家、BGP 为 2 家、VLESS 为 19 家。因为光速云与全球云同时提及了 IEPL 和 IPLC，两者至少提及一种的去重总数是 27 家，而非直接相加的 29 家。"
brandIds: ["guangsuyun", "globalcloud"]
regionIds: []
relatedTools: ["/research/network-labels/", "/research/line-evidence/"]
commercialDisclosure: false
featured: false
reviewStatus: "pending_human_review"
faqs:
  - question: "排除 4 家历史品牌档案后，样本统计会怎样变化？"
    answer: "排除宇宙云、灵动云、浪网、边缘节点 4 家历史档案后（样本分母变为 30 家），IEPL 提及 19 家、IPLC 提及 7 家、BGP 提及 2 家、至少提及 IEPL 或 IPLC 为 24 家、VLESS 提及 17 家。"
  - question: "16 家有五地区历史文字记录的品牌，能否用来排名 IEPL 和 IPLC 谁更快？"
    answer: "不能。这 80 条记录来自 2026-10-19 非晚高峰文字记录，未说明实际经过的物理链路与统一测试环境，无法进行归因比较。"
sources:
  - "推广机场品牌清单 V2.2 全量解析脚本（可复算，见 /research/network-labels/）"
---

## 研究目的与统计口径

海外网络服务市场中经常出现“全行业都在用专线”的夸张说法。本站建设这项研究的目的，不是替任何品牌背书，而是把**资料文字到底写了什么**算清楚、留下来、可供任何人复算。

本次统计严格限定以下规则：

- **样本分母**：34 家品牌母档案（含 15 家商业推荐、19 家其他收录，其中 4 家标记为历史档案）；
- **统计字段**：仅扫描每家品牌 Section C 的 `network` 事实字段；
- **去重规则**：按唯一 `brandId` 计一次，避免交集重复计算；
- **证据属性**：属于 `vendor_reported / user_supplied` 的**文字提及统计**，不代表经过独立链路验证。

## 全样本（34 家）与剔除历史后（30 家）对照

| 统计指标 | 全样本（34 家） | 剔除 4 家历史档案（30 家） | 口径提醒 |
|---|---:|---:|---|
| 提及 IEPL | 21 | 19 | 文字提及，非实测验证 |
| 提及 IPLC | 8 | 7 | 文字提及，非实测验证 |
| 同时提及 IEPL 与 IPLC | 2 | 2 | 光速云、全球云 |
| **至少提及 IEPL 或 IPLC** | **27** | **24** | **禁止错算为 21 + 8 = 29** |
| 提及 BGP | 2 | 2 | 路由协议，非物理专线 |
| 提及 VLESS | 19 | 17 | 代理协议，非网络线路 |

## 与历史五地区文字记录的交叉覆盖

把 34 家品牌按 `network` 字段分为四个互斥组，并统计是否包含 2026-10-19 非晚高峰五地区历史文字记录（合计 16 家）：

| 互斥分组 | 品牌总数 | 有历史文字记录 | 无历史文字记录 |
|---|---:|---:|---:|
| 仅提及 IEPL | 19 | 5 | 14 |
| 仅提及 IPLC | 6 | 4 | 2 |
| 同时提及 IEPL 与 IPLC | 2 | 2 | 0 |
| IEPL 与 IPLC 均未提及 | 7 | 5 | 2 |
| **合计** | **34** | **16** | **18** |

访问[34 家线路标签调查数据页](/research/network-labels/)和[线路与证据交叉矩阵](/research/line-evidence/)可以查看完整品牌名单、原始字段与可访问表格。
