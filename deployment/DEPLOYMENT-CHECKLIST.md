# haiwaiproxy.cc 部署准备与上线核对清单

本项目为 **Astro 静态输出**（产物目录 `dist/`），同时支持 **Cloudflare Pages** 与 **Apache 静态托管**，无需 Node.js 常驻进程。

---

## 一、Cloudflare Pages 零配置部署

1. 连接 Git 仓库（推送含大体积图片仓库前使用 buffered HTTPS）：
   ```bash
   git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push origin main
   ```
2. 构建配置（仓库已内置 `.node-version` 为 `22` 且 `package.json` 含 `"engines": { "node": ">=20" }`，通常自动识别）：
   - **Framework preset**: `Astro`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **默认索引策略**：`process.env.INDEXABLE !== 'false'`（默认生产可索引；如需临时锁定预览分支，仅在该分支环境变量设置 `INDEXABLE=false`）。
3. 响应头（已由 `public/_headers` 自动拷贝至 `dist/_headers`）：
   - 全局：`X-Frame-Options: SAMEORIGIN`、`X-Content-Type-Options: nosniff`、`Referrer-Policy`、`Permissions-Policy`（**不含** `X-Robots-Tag: noindex`）
   - `/robots.txt`：`max-age=300`
   - `/sitemap.xml`、`/sitemap-index.xml`、`/rss.xml`：`max-age=0, must-revalidate`
   - `/_astro/*`、`/assets/*`：`max-age=31536000, immutable`
   - `/images/*`：`max-age=2592000`
4. 绑定正式域名 `haiwaiproxy.cc`，确认 HTTPS 强制开启与 `www` → 裸域 301 重定向。

---

## 二、Apache 静态托管部署

1. 将 `dist/` 全部内容（含隐藏文件 `.htaccess`）上传至网站根目录。
2. `public/.htaccess` 已配置：
   - `DirectoryIndex index.html` 与 `Options -Indexes`
   - `ErrorDocument 404 /404.html`（返回真实 HTTP 404，禁止回退首页）
   - `.wasm` / `.mjs` / `.xml` / `.webp` / `.avif` / `.svg` 正确 MIME 类型（保障 Pagefind 中文搜索正常运行）
   - `mod_rewrite` 尾斜杠 301 规范化（跳过静态文件避免循环）
   - `mod_deflate` 压缩与 `mod_headers` 安全/缓存响应头
3. 需要强制 HTTPS 时，在确认证书有效后于 `.htaccess` 的 `RewriteEngine On` 下取消注释或添加对应跳转规则。

---

## 三、体积与资源说明

- 当前 `dist/` 总体积约 `54.4 MB`，其中：
  - 页面默认加载的封面与缩略图 **WebP** 合计约 `3.96 MB`（已瘦身 -92%）
  - 原始测速证据 **PNG**（16 张，用于 SHA-256 校验与页内灯箱高清放大）占 `35.15 MB`（仅点击灯箱时按需加载）
- 如后续部署或仓库体积受限，可将 `public/images/evidence/speedtest/` 迁至对象存储（如 Cloudflare R2）并更新引用前缀。

---

## 四、上线后 E3 / E4 验收步骤

1. **公网基础响应验证**：
   - `https://haiwaiproxy.cc/` → HTTP 200
   - `https://haiwaiproxy.cc/robots.txt` → HTTP 200，含 `Allow: /` 与 `Sitemap: https://haiwaiproxy.cc/sitemap.xml`
   - `https://haiwaiproxy.cc/sitemap.xml` → HTTP 200，`Content-Type` 为 XML，含 91 个规范 URL
   - `https://haiwaiproxy.cc/this-should-404/` → **真实 HTTP 404**
   - `https://haiwaiproxy.cc/pagefind/pagefind.js` → HTTP 200
2. **站长平台接入（需域名所有权）**：
   - Google Search Console 验证 `haiwaiproxy.cc` 并提交 `sitemap.xml`
   - Bing Webmaster Tools 验证并提交 `sitemap.xml`
   - 可选 IndexNow：在正式环境配置 `INDEXNOW_KEY` 并上传 `<key>.txt` 后执行 `npm run indexnow`（本地预演请使用 `npm run indexnow:dry`）
3. **上线前人工业务复核（`FIND-001`）**：
   - 核对光速云及 15 家商业推荐品牌现行在售价格、优惠码 `AMM` 与推广链接可达性
   - 复核可信云 `2026-08-11` 测速原图底部完整日期
   - 如有其他自有站语料，执行 `node scripts/audit-duplicates.mjs --external-corpus <dir>` 补跑跨站查重
