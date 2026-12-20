# 海外代理 · HAIWAI PROXY (`haiwaiproxy.cc`)

<p align="center">
  <img src="public/images/cover-hero-lighthouse.webp" alt="海外代理 — 海洋蓝与青柠黄纸雕灯塔主题主视觉" width="760" />
</p>

<p align="center">
  <a href="https://haiwaiproxy.cc"><img src="https://img.shields.io/badge/Domain-haiwaiproxy.cc-0758E8?style=flat-square" alt="正式域名" /></a>
  <img src="https://img.shields.io/badge/Framework-Astro%20SSG-092345?style=flat-square&logo=astro&logoColor=white" alt="Astro SSG" />
  <img src="https://img.shields.io/badge/Node-%3E%3D20%20(CF%2022)-2589EF?style=flat-square&logo=node.js&logoColor=white" alt="Node 22" />
  <img src="https://img.shields.io/badge/Search-Pagefind%20zh--cn-0C6B4B?style=flat-square" alt="Pagefind 中文搜索" />
  <img src="https://img.shields.io/badge/Indexing-ON%20by%20default-D9FC45?style=flat-square&labelColor=092345" alt="默认开启公网索引" />
</p>

> **看懂海外网络，选对连接方式。**
>
> 独立第三方海外网络服务研究、代理 IP 属性科普、国际线路百科、地区覆盖数据库与消费决策平台。
> 本站不冒充 IP 资源供应商、网络运营商或任何被推广品牌官方；即使移除全部商业推广链接，地区速查、线路百科、34 家品牌资料调查与 8 个本地计算工具依然完整可用。

---

## 核心数据规模与实测指标

| 维度 | 实测规模 | 说明与口径 |
| --- | ---: | --- |
| 静态生成 HTML 页面 | **93 页** | **91 页**可索引（`index, follow`）；`/404.html` 与 `/search/` 设为 `noindex, nofollow` |
| 深度 SEO / GEO / AEO 指南 | **74 篇** | 覆盖 12/12 地区、8/8 线路与 IP、34/34 全部品牌、3/3 研究、6/6 场景与资源、9/9 工具 |
| 正文纯汉字总量 | **521,303 字** | `dist/` `<main>` 可阅读纯汉字实测统计（含 8 篇博客专题文章） |
| 品牌与价格数据库 | **34 家 / 231 条** | 15 家商业推荐顺序 + 19 家其他收录（含 4 家历史档案）；已修复 `1.5T` 解析 |
| 历史与截图证据 | **80 条 + 21 图** | 16 家五地区非晚高峰文字记录 + 16 张 2026-08-11 原图 + 5 张光速云 MiaoKo 图 |
| 扩展知识库 | **161 份档案** | 28 客户端 + 45 AI 工具 + 48 免费资源 + 40 AI 短剧工具 |
| Pagefind 中文全文检索 | **79,773 词** | 索引 82 个正文页 + 1 个栏目分面筛选器（`section`） |
| `FAQPage` 逐题同步校验 | **82 组** | 与可见 DOM 逐题 1:1 匹配，0 重复、0 报错 |
| 站内去重（82 篇 / 3,321 对） | **最高 `0.3935`** | 去 HTML/Markdown 标签后 4-gram 余弦相似度（远低于 0.85 复核线） |
| 资源 WebP 瘦身 | **-92%** | 6 张封面 `3.64MB → 0.29MB`；16 张测速预览 `35.15MB → 2.77MB`（原件无修改保留） |
| 内部链接图 | **0 死链 / 0 孤立** | 全部 91 个可索引页面最大点击深度 ≤ 2 |

---

## 技术架构

```mermaid
flowchart LR
    A["授权原始资料 (TXT / PNG / JPG)"] --> B["scripts/import_sources.py"]
    B --> C["src/data/*.json (统一数据底座)"]
    D["src/content/articles & guides (82 篇 MD)"] --> E["Astro 静态构建 (SSG)"]
    C --> E
    E --> F["dist/ (93 页 HTML + WebP + 原图证据)"]
    F --> G["scripts/postbuild.mjs (逐 URL lastmod + robots.txt)"]
    G --> H["Pagefind 中文扩展索引 (79,773 词 + 分面)"]
    H --> I["Cloudflare Pages / Apache 静态托管"]
```

### 目录结构

```text
├── public/
│   ├── _headers              # Cloudflare Pages 安全与缓存响应头（无 noindex）
│   ├── .htaccess             # Apache 静态托管配置（真实 404 / MIME / 缓存 / 压缩）
│   ├── favicon.svg           # 原创海洋蓝地球海浪 Logo
│   └── images/               # 原创纸雕封面（WebP/JPG）与原始证据归档
├── src/
│   ├── components/           # 导航、卡片、证据徽章、灯箱、推广组件、深度指南
│   ├── content/
│   │   ├── articles/         # 8 篇核心专题博客文章
│   │   └── guides/           # 74 篇全站深度 SEO/GEO/AEO 指南
│   ├── data/                 # 统一结构化 JSON 数据底座（34 品牌 / 231 价格 / 12 地区）
│   ├── layouts/              # BaseLayout / ArticleLayout
│   ├── lib/                  # 站点配置、数据读取、纯函数计算器、IP 术语库
│   ├── pages/                # 路由与 8 个本地交互决策工具
│   └── styles/global.css     # 海洋蓝 + 青柠黄 + 简白卡片 Design Tokens
├── scripts/                  # 导入、校验、统计、WebP、SEO/死链/查重/IndexNow 脚本
├── tests/                    # 带宽换算与数据不变量单元测试
├── deployment/               # Cloudflare Pages / Apache 部署清单
├── .node-version             # Cloudflare Pages 自动识别 Node 22
└── astro.config.mjs          # Astro + MDX + Sitemap 配置（默认 INDEXABLE=true）
```

---

## 核心研究口径与透明声明

- **34 家品牌 `network` 事实字段去重统计**（可由 `npm run network:stats` 复算）：
  - 全样本（34 家）：IEPL **21**、IPLC **8**、BGP **2**、交集 **2**（光速云、全球云）、去重至少提及一种 **27**（非 29）、VLESS **19**。
  - 排除 4 家历史档案（30 家）：IEPL **19**、IPLC **7**、BGP **2**、去重 **24**、VLESS **17**。
- **光速云专项数据边界**：
  - 明确列出数量的 6 地区合计 **57**（香港 20、台湾 5、日本 10、新加坡 10、美国 10、马来西亚 2），其余 6 地区保持 `未知/null`；禁止将 4 档重复声明累加为 `228`。
  - `99 元/年` 轻量版明确折合 `¥8.25/月`（首次实际付款 ¥99）；`147 元/247GB` 为一次性总量（非每月重置）；“专属原生 IP 与独立带宽”仅限 `680 元/月` 定制版资料描述。
- **商业披露**：所有商业推广链接保留原始 URL、参数、Hash 与代码，使用 `target="_blank" rel="nofollow sponsored noopener"` 并就近展示佣金披露；商业排序不影响筛选工具与研究结论。
- **复核状态**：全部品牌、文章、指南与历史截图均诚实标注 `pending_human_review` / `review_required`，不伪造人工审核或实时测速记录。

---

## 本地开发与校验命令

```bash
# 安装依赖
npm install

# 本地开发 / 预览
npm run dev
npm run preview

# 生产构建（默认 INDEXABLE=true 开启公网索引）+ 逐 URL lastmod + Pagefind
npm run build

# 临时预览锁定构建（输出 Disallow: / 与 noindex, nofollow）
npm run build:preview

# 无推广链接纯净模式验证
DISABLE_COMMERCIAL=true npm run build

# 全量质量门禁
npm run check               # 数据校验 + 线路统计复算 + 单元测试 + astro check
npm run prelaunch:check     # Cloudflare Pages / Apache P0 上线门槛检查
npm run audit:seo           # 93 页 Head / Canonical / H1 / H2 / FAQPage DOM 同步
npm run audit:links         # 站内链接与静态资源完整性
npm run audit:affiliate     # 推广链接原始 URL、rel 与披露检查
npm run audit:duplicates    # 全站 82 篇纯正文 4-gram 余弦查重（支持 --external-corpus）
npm run sitemap:check       # Sitemap 规范性检查
npm run indexnow:dry        # IndexNow 零风险预演（配置 INDEXNOW_KEY 后用 npm run indexnow）
```

---

## 生产部署（开启公网索引）

> **生产索引默认开启**：`process.env.INDEXABLE !== 'false'`。
> `robots.txt` 自动输出 `User-agent: *` / `Allow: /` / `Sitemap: https://haiwaiproxy.cc/sitemap.xml`。

### 方式一：Cloudflare Pages（零配置推荐）

1. 导入 GitHub 仓库 `aiaiai98698-sudo/haiwaiproxy.cc`。
2. 构建设置（`.node-version` 已锁定 Node `22`）：
   - Build command：`npm run build`
   - Build output directory：`dist`
3. 绑定自定义域名 `haiwaiproxy.cc` 并启用 HTTPS。
4. 可选环境变量（站长平台所有权验证，未设置时零假标签输出）：
   - `PUBLIC_GOOGLE_SITE_VERIFICATION`
   - `PUBLIC_BING_SITE_VERIFICATION`
   - `PUBLIC_BAIDU_SITE_VERIFICATION`
   - `PUBLIC_SHENMA_SITE_VERIFICATION`

### 方式二：Apache 静态托管

将 `dist/` 全部文件（包含隐藏文件 `.htaccess`）上传至网站根目录即可；已内置真实 `ErrorDocument 404 /404.html`、`.wasm` MIME 支持、尾斜杠规范化与缓存/压缩规则。详细核对清单见 [deployment/DEPLOYMENT-CHECKLIST.md](deployment/DEPLOYMENT-CHECKLIST.md)。

---

## 大媒体仓库推送命令

```bash
git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push -u origin main
```

## 联系与反馈

- 正式域名：`https://haiwaiproxy.cc`
- Telegram：[@XXFF555333](https://t.me/XXFF555333)
