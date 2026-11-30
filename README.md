# 2027 机场推荐博客框架 (`jichang2027tuijian.lat`)

零第三方依赖的静态博客生成框架，综合参考了 `jcvpn.blog`、`vpnjc.blog`、`vpnsift.blog`、`tutunetwork.blog` 与 `jichang-tuijian.org` 的栏目与 SEO 结构，正式域名已预设为 `https://jichang2027tuijian.lat`。

## 目录结构

- `src/data/site.json` — 站点名称、域名、导航、页脚链接与 SEO 默认元信息
- `src/data/airports.json` — 机场榜单、套餐价格、评分、优缺点与推广链接（当前为示例占位数据）
- `src/data/articles.json` — 博客文章与客户端配置教程
- `src/data/guides.json` — 全平台开源客户端下载与教程索引
- `src/data/faqs.json` — 常见问题（自动生成 `FAQPage` 结构化数据）
- `src/assets/` — 样式表 (`css/style.css`)、交互脚本 (`js/app.js`) 与 Logo (`img/logo.svg`)
- `build.mjs` — 静态站点生成器，输出到 `dist/`
- `preview.mjs` — 本地预览服务器

## 使用方法

1. **生成静态站点**：
   ```bash
   node build.mjs
   ```
2. **本地预览**：
   ```bash
   node preview.mjs
   ```
   然后访问 `http://localhost:4321`。
3. **部署上线**：
   直接将 `dist/` 目录部署到 Cloudflare Pages、Vercel、Netlify、GitHub Pages 或 Nginx 即可。
