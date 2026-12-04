import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(SRC, 'data', rel), 'utf8'));

const site = readJson('site.json');
const airports = readJson('airports.json');
const guides = readJson('guides.json');
const faqs = readJson('faqs.json');
const articles = readJson('articles.json');

const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

const copyDir = (srcDir, destDir) => {
  ensureDir(destDir);
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const s = path.join(srcDir, entry.name);
    const d = path.join(destDir, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
};

const writePage = (route, html) => {
  const cleanRoute = route.replace(/^\/+|\/+$/g, '');
  const outDir = cleanRoute ? path.join(DIST, cleanRoute) : DIST;
  ensureDir(outDir);
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
};

const renderLayout = ({
  title,
  description = site.defaultDescription,
  keywords = site.defaultKeywords,
  canonicalPath = '/',
  activeNav = '/',
  jsonLd = null,
  body = '',
}) => {
  const canonicalUrl = `${site.siteUrl}${canonicalPath}`;
  const navHtml = site.nav
    .map(
      (item) =>
        `<a href="${item.href}" class="${activeNav === item.href ? 'active' : ''}">${esc(item.label)}</a>`
    )
    .join('');

  const footerColsHtml = site.footerLinks
    .map(
      (col) => `
      <div class="footer-col">
        <h4>${esc(col.title)}</h4>
        <ul>
          ${col.links.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  const ldScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : '';

  return `<!DOCTYPE html>
<html lang="${site.language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="keywords" content="${esc(keywords)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${esc(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="/assets/img/logo.svg">
  <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml">
  <link rel="alternate" type="application/rss+xml" title="${esc(site.siteName)}" href="/rss.xml">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.siteName)}">
  <meta property="og:locale" content="${site.locale}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <link rel="stylesheet" href="/assets/css/style.css">
  ${ldScript}
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand">
        <img src="/assets/img/logo.svg" alt="${esc(site.siteName)}" width="34" height="34">
        <span>${esc(site.siteName)}<span class="brand-sub">${esc(site.domain)}</span></span>
      </a>
      <nav class="nav-links" id="navLinks">${navHtml}</nav>
      <div class="header-actions">
        <button type="button" class="icon-btn" id="themeToggle" aria-label="切换深浅色主题">☾ 深色</button>
        <button type="button" class="icon-btn menu-toggle" id="menuToggle" aria-label="展开导航菜单">☰ 菜单</button>
      </div>
    </div>
  </header>
  <main>${body}</main>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="/" class="brand" style="margin-bottom:10px;">
            <img src="/assets/img/logo.svg" alt="${esc(site.siteName)}" width="30" height="30">
            <span>${esc(site.siteName)}</span>
          </a>
          <p class="section-sub">${esc(site.defaultDescription)}</p>
        </div>
        ${footerColsHtml}
      </div>
      <div class="footer-bottom">
        <span>© ${site.year} ${esc(site.siteName)} (${esc(site.domain)}) · 最近更新：${site.updatedAt}</span>
        <span><a href="/sitemap/">网站地图</a> · <a href="/sitemap.xml">Sitemap XML</a> · <a href="/disclaimer/">免责声明</a></span>
      </div>
    </div>
  </footer>
  <script src="/assets/js/app.js"></script>
</body>
</html>`;
};

const renderAirportCard = (a) => {
  const perGb = (a.startingPrice / a.startingTrafficGb).toFixed(2);
  return `
  <article class="card" data-airport-card data-cats="${a.category.join(',')}">
    <div class="card-top">
      <span class="badge">${esc(a.badge)}</span>
      <span class="score-pill">评分 ${a.score}</span>
    </div>
    <h3><a href="/brands/${a.slug}/">${esc(a.name)}</a></h3>
    <p>${esc(a.summary)}</p>
    <div class="spec-list">
      <div class="spec-item"><span>线路类型</span><strong>${esc(a.lineType)}</strong></div>
      <div class="spec-item"><span>起步套餐</span><strong>¥${a.startingPrice}/${a.billingCycle} · ${a.startingTrafficGb}GB</strong></div>
      <div class="spec-item"><span>每 GB 参考</span><strong>约 ¥${perGb}</strong></div>
      <div class="spec-item"><span>实测可用率</span><strong>${esc(a.uptime)} · ${esc(a.peakSpeed)}</strong></div>
    </div>
    <div class="card-actions">
      <a href="/brands/${a.slug}/" class="btn btn-primary">查看详细测评</a>
      <a href="${esc(a.affiliateUrl)}" class="btn btn-outline" rel="nofollow noopener">直达官网</a>
    </div>
  </article>`;
};

const renderCompareTable = (list) => `
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>机场名称</th>
          <th>线路架构</th>
          <th>起步月费</th>
          <th>基础流量</th>
          <th>每 GB 成本</th>
          <th>流媒体 / AI 解锁</th>
          <th>综合评分</th>
          <th>详情</th>
        </tr>
      </thead>
      <tbody>
        ${list
          .map((a) => {
            const perGb = (a.startingPrice / a.startingTrafficGb).toFixed(2);
            return `
          <tr>
            <td><strong><a href="/brands/${a.slug}/">${esc(a.name)}</a></strong></td>
            <td>${esc(a.lineType)}</td>
            <td>¥${a.startingPrice} / ${esc(a.billingCycle)}</td>
            <td>${a.startingTrafficGb} GB</td>
            <td>¥${perGb}</td>
            <td>${esc(a.streaming)}</td>
            <td><span class="score-pill">${a.score}</span></td>
            <td><a href="/brands/${a.slug}/" class="more-link">测评 →</a></td>
          </tr>`;
          })
          .join('')}
      </tbody>
    </table>
  </div>`;

const renderFaqBlock = (list) => `
  <div class="faq-list">
    ${list
      .map(
        (f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-q"><span>${esc(f.q)}</span><span>+</span></button>
        <div class="faq-a">${esc(f.a)}</div>
      </div>`
      )
      .join('')}
  </div>`;

// Clean dist
fs.rmSync(DIST, { recursive: true, force: true });
ensureDir(DIST);
copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'));

// 1. Home Page
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

writePage(
  '/',
  renderLayout({
    title: site.defaultTitle,
    canonicalPath: '/',
    activeNav: '/',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: site.siteName,
        url: site.siteUrl,
      },
      faqSchema,
    ],
    body: `
    <section class="hero">
      <div class="container">
        <div class="hero-box">
          <div>
            <span class="eyebrow">2027 年度持续更新 · ${esc(site.domain)}</span>
            <h1>2027 机场推荐与科学上网选型指南</h1>
            <p>聚焦 IEPL/IPLC 专线对比、晚高峰实测可用率、套餐每 GB 成本核算与全平台客户端教程。先看客观评测指标，再按需求精准选择。</p>
            <div class="btn-row">
              <a href="/rankings/" class="btn btn-primary">查看 2027 完整榜单</a>
              <a href="/compare/" class="btn btn-outline">价格与流量横向对比</a>
              <a href="/blog/airport-beginner-guide-2027/" class="btn btn-outline">新手 5 分钟入门</a>
            </div>
          </div>
          <div class="hero-metrics">
            <div class="metric-card"><div class="metric-val">${airports.length} 家</div><div class="metric-label">收录对比品牌</div></div>
            <div class="metric-card"><div class="metric-val">99%+</div><div class="metric-label">专线可用率参考基准</div></div>
            <div class="metric-card"><div class="metric-val">${guides.length} 平台</div><div class="metric-label">开源客户端配置指南</div></div>
            <div class="metric-card"><div class="metric-val">${site.updatedAt}</div><div class="metric-label">数据最近更新</div></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>精选机场推荐榜单</h2>
            <p class="section-sub">已收录 ${airports.length} 家品牌，首页展示前 8 家精选推荐，支持按场景快速筛选。</p>
          </div>
          <a href="/rankings/" class="more-link">查看全部 ${airports.length} 家榜单 →</a>
        </div>
        <div class="filter-bar" data-filter-group="[data-airport-card]">
          <button type="button" class="pill active" data-filter="all">全部推荐</button>
          <button type="button" class="pill" data-filter="enterprise">专线 / 商务</button>
          <button type="button" class="pill" data-filter="value">高性价比 / 平价</button>
          <button type="button" class="pill" data-filter="streaming">AI / 流媒体解锁</button>
          <button type="button" class="pill" data-filter="beginner">新手入门</button>
        </div>
        <div class="grid-2">
          ${airports.slice(0, 8).map(renderAirportCard).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>价格、线路与解锁能力横向对比</h2>
            <p class="section-sub">自动核算起步套餐每 GB 成本，直观对比专线与中转差异。</p>
          </div>
          <a href="/compare/" class="more-link">完整 ${airports.length} 家对比表 →</a>
        </div>
        ${renderCompareTable(airports.slice(0, 10))}
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>最新教程与避坑指南</h2>
            <p class="section-sub">涵盖 2027 选型指南、专线原理、全平台客户端配置与防跑路手册（共 ${articles.length} 篇）。</p>
          </div>
          <a href="/blog/" class="more-link">全部 ${articles.length} 篇文章 →</a>
        </div>
        <div class="grid-2">
          ${articles
            .slice(0, 4)
            .map(
              (post) => `
            <article class="card">
              <div class="card-top">
                <span class="badge">${esc(post.category)}</span>
                <span class="section-sub">${post.date} · ${esc(post.readTime)}</span>
              </div>
              <h3><a href="/blog/${post.slug}/">${esc(post.title)}</a></h3>
              <p>${esc(post.description)}</p>
              <div class="card-actions">
                <a href="/blog/${post.slug}/" class="more-link">阅读全文 →</a>
              </div>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>常见问题 (FAQ)</h2>
            <p class="section-sub">新手购买与日常使用高频疑问汇总。</p>
          </div>
          <a href="/faq/" class="more-link">更多问答 →</a>
        </div>
        ${renderFaqBlock(faqs.slice(0, 4))}
      </div>
    </section>`,
  })
);

// 2. Rankings Page
writePage(
  '/rankings/',
  renderLayout({
    title: `2027 机场推荐完整榜单｜${site.siteName}`,
    description: '按综合评分、IEPL/IPLC 专线稳定性、性价比与流媒体解锁能力整理的 2027 机场推荐榜单。',
    canonicalPath: '/rankings/',
    activeNav: '/rankings/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 2027 榜单</div>
        <h1>2027 机场推荐完整榜单</h1>
        <p class="section-sub">按场景筛选适合你的服务类型，点击「查看详细测评」查看套餐与优惠信息。</p>
      </div>
      <div class="filter-bar" data-filter-group="[data-airport-card]">
        <button type="button" class="pill active" data-filter="all">全部</button>
        <button type="button" class="pill" data-filter="enterprise">专线稳定</button>
        <button type="button" class="pill" data-filter="value">高性价比</button>
        <button type="button" class="pill" data-filter="streaming">AI / 流媒体</button>
        <button type="button" class="pill" data-filter="beginner">新手推荐</button>
      </div>
      <div class="grid-2">${airports.map(renderAirportCard).join('')}</div>
    </div>`,
  })
);

// 3. Compare Page
writePage(
  '/compare/',
  renderLayout({
    title: `2027 机场价格与流量横向对比表｜${site.siteName}`,
    description: '一表对比各家机场的线路架构、月付起步价格、每 GB 单价、流媒体与 ChatGPT 解锁表现。',
    canonicalPath: '/compare/',
    activeNav: '/compare/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 横向对比</div>
        <h1>机场价格、流量与线路横向对比</h1>
        <p class="section-sub">所有每 GB 成本由基础月付价格与基础流量自动计算，方便快速评估性价比。</p>
      </div>
      ${renderCompareTable(airports)}
      <div class="notice">选型建议：若主力用于远程开发或 4K 流媒体，优先看 <strong>IEPL/IPLC 专线</strong> 与晚高峰实测；若作为备用或轻度浏览，优先看 <strong>每 GB 成本</strong> 与月付门槛。</div>
    </div>`,
  })
);

// 4. Individual Brand Review Pages
for (const a of airports) {
  const perGb = (a.startingPrice / a.startingTrafficGb).toFixed(2);
  writePage(
    `/brands/${a.slug}/`,
    renderLayout({
      title: `${a.name} 2027 测评：套餐价格、节点线路与优惠码｜${site.siteName}`,
      description: a.summary,
      canonicalPath: `/brands/${a.slug}/`,
      activeNav: '/rankings/',
      body: `
      <div class="container">
        <div class="page-head">
          <div class="breadcrumb"><a href="/">首页</a> / <a href="/rankings/">2027 榜单</a> / ${esc(a.name)}</div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="badge">${esc(a.badge)}</span>
            <span class="score-pill">综合评分 ${a.score} / 10</span>
          </div>
          <h1>${esc(a.name)} 2027 深度测评与套餐解析</h1>
          <p class="section-sub">${esc(a.summary)}</p>
        </div>
        <div class="prose">
          <h2>核心参数概览</h2>
          <div class="spec-list" style="margin-bottom:20px;">
            <div class="spec-item"><span>线路架构</span><strong>${esc(a.lineType)}</strong></div>
            <div class="spec-item"><span>支持协议</span><strong>${esc(a.protocols.join(' / '))}</strong></div>
            <div class="spec-item"><span>实测可用率与峰值</span><strong>${esc(a.uptime)} · ${esc(a.peakSpeed)}</strong></div>
            <div class="spec-item"><span>流媒体 / AI 解锁</span><strong>${esc(a.streaming)}</strong></div>
            <div class="spec-item"><span>覆盖地区</span><strong>${esc(a.regions.join('、'))}</strong></div>
            <div class="spec-item"><span>优惠码 / 单位成本</span><strong>${esc(a.coupon)}（约 ¥${perGb}/GB）</strong></div>
          </div>

          <div class="grid-2" style="margin:20px 0;">
            <div class="metric-card">
              <h3 style="margin-top:0;">优点</h3>
              <ul>${a.pros.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
            </div>
            <div class="metric-card">
              <h3 style="margin-top:0;">不足与注意事项</h3>
              <ul>${a.cons.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
            </div>
          </div>

          <h2>套餐价格明细</h2>
          <div class="table-wrap" style="margin:16px 0 24px;">
            <table>
              <thead><tr><th>套餐名称</th><th>价格</th><th>月度流量</th><th>设备限制</th><th>适用场景</th></tr></thead>
              <tbody>
                ${a.plans
                  .map(
                    (pl) =>
                      `<tr><td><strong>${esc(pl.name)}</strong></td><td>${esc(pl.price)}</td><td>${esc(pl.traffic)}</td><td>${esc(pl.devices)}</td><td>${esc(pl.note)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="btn-row">
            <a href="${esc(a.affiliateUrl)}" class="btn btn-primary" rel="nofollow noopener">前往官网注册</a>
            <a href="/compare/" class="btn btn-outline">返回横向对比</a>
          </div>
        </div>
      </div>`,
    })
  );
}

// 5. Guides Page
writePage(
  '/guides/',
  renderLayout({
    title: `全平台科学上网客户端下载与配置教程｜${site.siteName}`,
    description: '汇总 Windows、macOS、iOS、Android 与 OpenWrt 主流开源代理客户端官方下载地址与图文配置指南。',
    canonicalPath: '/guides/',
    activeNav: '/guides/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 客户端教程</div>
        <h1>全平台客户端下载与配置教程</h1>
        <p class="section-sub">强烈建议仅从 GitHub 官方发布页或 App Store 下载通用开源客户端。</p>
      </div>
      <div class="grid-2">
        ${guides
          .map(
            (g) => `
          <article class="card">
            <div class="card-top">
              <span class="badge">${esc(g.platform)}</span>
              ${g.recommended ? '<span class="score-pill">主力推荐</span>' : ''}
            </div>
            <h3>${esc(g.client)}</h3>
            <p>${esc(g.description)}</p>
            <div class="spec-item"><span>支持协议</span><strong>${esc(g.protocols)}</strong></div>
            <div class="card-actions">
              <a href="${esc(g.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">官方下载页</a>
              <a href="${g.guideHref}" class="btn btn-outline">配置教程</a>
            </div>
          </article>`
          )
          .join('')}
      </div>
    </div>`,
  })
);

// 6. Tools Page
writePage(
  '/tools/',
  renderLayout({
    title: `实用工具箱：Base64 订阅编解码与性价比计算器｜${site.siteName}`,
    description: '纯本地浏览器运行的 Base64 编解码工具与机场套餐每 GB 成本计算器，不上传任何订阅信息。',
    canonicalPath: '/tools/',
    activeNav: '/tools/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 实用工具</div>
        <h1>科学上网实用工具箱</h1>
        <p class="section-sub">所有计算与编解码均在您的浏览器本地完成，不会向任何服务器发送数据。</p>
      </div>
      <div class="grid-2">
        <section class="card">
          <h3>Base64 订阅内容编解码</h3>
          <p>用于快速查看 Base64 编码的节点列表或生成简单编码文本。</p>
          <textarea id="b64Input" class="tool-textarea" placeholder="在此粘贴原文或 Base64 字符串..."></textarea>
          <div class="btn-row">
            <button type="button" id="b64EncodeBtn" class="btn btn-primary">Base64 编码</button>
            <button type="button" id="b64DecodeBtn" class="btn btn-outline">Base64 解码</button>
          </div>
          <textarea id="b64Output" class="tool-textarea" placeholder="输出结果..." readonly></textarea>
        </section>

        <section class="card">
          <h3>套餐每 GB 性价比计算器</h3>
          <p>输入机场套餐月费与流量，快速对比不同套餐的真实单位流量成本。</p>
          <label>套餐价格（元 / 月）
            <input id="calcPrice" type="number" min="1" step="0.1" value="28" class="tool-input">
          </label>
          <label>包含流量（GB）
            <input id="calcGb" type="number" min="1" step="1" value="150" class="tool-input">
          </label>
          <button type="button" id="calcCostBtn" class="btn btn-primary">计算单位成本</button>
          <div class="notice" id="calcResult">每 GB 约 ¥0.187 元（每 100 GB 约 ¥18.67 元）</div>
        </section>
      </div>
    </div>`,
  })
);

// 7. Blog List & Article Pages
const blogCategories = ['全部文章', ...new Set(articles.map((p) => p.category))];

writePage(
  '/blog/',
  renderLayout({
    title: `博客文章与技术教程｜${site.siteName}`,
    description: '科学上网入门指南、IEPL/IPLC 专线原理、Clash Verge Rev 配置、iOS 小火箭教程、AI 纯净 IP 与防坑避险实战手册。',
    canonicalPath: '/blog/',
    activeNav: '/blog/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 博客文章</div>
        <h1>博客文章与技术指南（共 ${articles.length} 篇）</h1>
        <p class="section-sub">支持按分类筛选与关键词实时检索教程、网络原理和避坑指南。</p>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;margin-bottom:22px;">
        <div class="filter-bar" style="margin-bottom:0;" data-filter-group="[data-blog-card]">
          ${blogCategories
            .map(
              (cat, i) =>
                `<button type="button" class="pill ${i === 0 ? 'active' : ''}" data-filter="${i === 0 ? 'all' : esc(cat)}">${esc(cat)}</button>`
            )
            .join('')}
        </div>
        <input id="blogSearch" type="search" class="tool-input" style="max-width:340px;" placeholder="搜索关键词，例如：IPLC、Clash、ChatGPT...">
      </div>
      <div class="grid-2">
        ${articles
          .map(
            (post) => `
          <article class="card" data-blog-card data-cats="${esc(post.category)}">
            <div class="card-top">
              <span class="badge">${esc(post.category)}</span>
              <span class="section-sub">${post.date} · ${esc(post.readTime)}</span>
            </div>
            <h3><a href="/blog/${post.slug}/">${esc(post.title)}</a></h3>
            <p>${esc(post.description)}</p>
            <div class="tag-row">
              ${(post.tags || []).map((t) => `<span class="badge">#${esc(t)}</span>`).join('')}
            </div>
            <div class="card-actions">
              <a href="/blog/${post.slug}/" class="more-link">阅读全文 →</a>
            </div>
          </article>`
          )
          .join('')}
      </div>
    </div>`,
  })
);

const formatInlineCode = (text) =>
  esc(text).replace(/`([^`]+)`/g, '<code>$1</code>');

for (const post of articles) {
  const related = articles.filter((p) => p.slug !== post.slug).slice(0, 2);
  const tocHtml =
    post.sections.length > 1
      ? `<nav class="toc-box" aria-label="文章目录">
          <div class="toc-title">本文目录</div>
          <ol class="toc-list">
            ${post.sections
              .map((s, idx) => `<li><a href="#sec-${idx}">${esc(s.heading)}</a></li>`)
              .join('')}
          </ol>
        </nav>`
      : '';

  const articleLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      author: { '@type': 'Organization', name: site.author },
      publisher: { '@type': 'Organization', name: site.siteName, url: site.siteUrl },
      mainEntityOfPage: `${site.siteUrl}/blog/${post.slug}/`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${site.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: '博客文章', item: `${site.siteUrl}/blog/` },
        { '@type': 'ListItem', position: 3, name: post.title, item: `${site.siteUrl}/blog/${post.slug}/` },
      ],
    },
  ];

  writePage(
    `/blog/${post.slug}/`,
    renderLayout({
      title: `${post.title}｜${site.siteName}`,
      description: post.description,
      keywords: (post.tags || []).join(','),
      canonicalPath: `/blog/${post.slug}/`,
      activeNav: '/blog/',
      jsonLd: articleLd,
      body: `
      <div class="container">
        <div class="page-head">
          <div class="breadcrumb"><a href="/">首页</a> / <a href="/blog/">博客文章</a> / ${esc(post.category)}</div>
          <span class="badge" style="margin-bottom:10px;">${esc(post.category)} · ${post.date} · 预计阅读 ${esc(post.readTime)}</span>
          <h1>${esc(post.title)}</h1>
          <p class="section-sub">${esc(post.description)}</p>
          <div class="tag-row">
            ${(post.tags || []).map((t) => `<span class="badge">#${esc(t)}</span>`).join('')}
          </div>
        </div>
        <article class="prose">
          ${tocHtml}
          ${post.sections
            .map(
              (s, idx) => `
            <h2 id="sec-${idx}">${esc(s.heading)}</h2>
            <p>${formatInlineCode(s.body)}</p>
            ${
              s.bullets && s.bullets.length
                ? `<ul>${s.bullets.map((b) => `<li>${formatInlineCode(b)}</li>`).join('')}</ul>`
                : ''
            }
            ${s.tip ? `<div class="notice">${formatInlineCode(s.tip)}</div>` : ''}`
            )
            .join('')}
        </article>
        <section class="section">
          <div class="section-head"><h2>继续阅读</h2><a href="/blog/" class="more-link">全部文章 →</a></div>
          <div class="grid-2">
            ${related
              .map(
                (r) => `
              <article class="card">
                <span class="badge">${esc(r.category)}</span>
                <h3><a href="/blog/${r.slug}/">${esc(r.title)}</a></h3>
                <p>${esc(r.description)}</p>
              </article>`
              )
              .join('')}
          </div>
        </section>
      </div>`,
    })
  );
}

// 8. FAQ, About, Disclaimer
writePage(
  '/faq/',
  renderLayout({
    title: `常见问题 (FAQ)｜${site.siteName}`,
    description: '关于 2027 机场选购、专线与中转区别、连接排错、ChatGPT 解锁与 DNS 防泄漏的常见问题解答。',
    canonicalPath: '/faq/',
    activeNav: '/faq/',
    jsonLd: faqSchema,
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 常见问题</div>
        <h1>常见问题解答 (FAQ)</h1>
        <p class="section-sub">点击问题展开详细排查步骤与选型建议。</p>
      </div>
      ${renderFaqBlock(faqs)}
    </div>`,
  })
);

writePage(
  '/about/',
  renderLayout({
    title: `关于本站与评测标准｜${site.siteName}`,
    description: '了解 jichang2027tuijian.lat 的测试环境、评分维度与内容更新机制。',
    canonicalPath: '/about/',
    activeNav: '/about/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 关于本站</div>
        <h1>关于 ${esc(site.domain)} 与评测标准</h1>
      </div>
      <div class="prose">
        <h2>我们的定位</h2>
        <p>${esc(site.domain)} 专注于 2027 年网络代理服务测评、价格对比与客户端使用教程整理，帮助读者减少试错成本。</p>
        <h2>评分维度说明</h2>
        <ul>
          <li><strong>稳定性与可用率 (35%)</strong>：关注晚高峰 20:00–23:00 连续可用率与丢包情况。</li>
          <li><strong>速度与延迟 (25%)</strong>：测试香港、日本、新加坡、美国节点吞吐与响应延迟。</li>
          <li><strong>性价比 (20%)</strong>：结合月付门槛、流量配额与每 GB 单价综合评估。</li>
          <li><strong>流媒体与 AI 解锁 (20%)</strong>：核验 ChatGPT、Claude、Netflix、Disney+ 实际可用性。</li>
        </ul>
      </div>
    </div>`,
  })
);

writePage(
  '/disclaimer/',
  renderLayout({
    title: `免责声明｜${site.siteName}`,
    description: 'jichang2027tuijian.lat 站点免责声明与信息使用提示。',
    canonicalPath: '/disclaimer/',
    activeNav: '/disclaimer/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 免责声明</div>
        <h1>免责声明</h1>
      </div>
      <div class="prose">
        <p>本站（${esc(site.domain)}）所发布的技术文章、客户端配置教程与网络服务评测信息仅作技术学习与信息参考之用。</p>
        <p>请读者严格遵守所在地法律法规，合理合法使用网络工具与跨境访问服务。第三方服务商的价格、节点与可用性可能随时间变化，请以服务商官网实时信息为准。</p>
      </div>
    </div>`,
  })
);

// 9. HTML Sitemap, robots.txt, sitemap.xml, rss.xml
writePage(
  '/sitemap/',
  renderLayout({
    title: `网站地图 (Sitemap)｜${site.siteName}`,
    description: `${site.domain} 全站页面索引，包含榜单对比、34 家品牌测评、客户端教程与博客文章。`,
    canonicalPath: '/sitemap/',
    body: `
    <div class="container">
      <div class="page-head">
        <div class="breadcrumb"><a href="/">首页</a> / 网站地图</div>
        <h1>网站地图 (Sitemap)</h1>
        <p class="section-sub">搜索引擎 XML 版本请访问 <a href="/sitemap.xml" class="more-link">/sitemap.xml</a>。</p>
      </div>
      <div class="grid-3">
        <section class="card">
          <h3>核心栏目</h3>
          <ul>
            <li><a href="/">首页</a></li>
            <li><a href="/rankings/">2027 机场推荐榜单</a></li>
            <li><a href="/compare/">价格与流量横向对比</a></li>
            <li><a href="/guides/">全平台客户端教程</a></li>
            <li><a href="/tools/">实用工具箱</a></li>
            <li><a href="/blog/">博客文章</a></li>
            <li><a href="/faq/">常见问题 (FAQ)</a></li>
            <li><a href="/about/">关于本站与评测标准</a></li>
            <li><a href="/disclaimer/">免责声明</a></li>
          </ul>
        </section>
        <section class="card">
          <h3>品牌测评（${airports.length} 家）</h3>
          <ul>
            ${airports.map((a) => `<li><a href="/brands/${a.slug}/">${esc(a.name)}</a></li>`).join('')}
          </ul>
        </section>
        <section class="card">
          <h3>博客与教程（${articles.length} 篇）</h3>
          <ul>
            ${articles.map((p) => `<li><a href="/blog/${p.slug}/">${esc(p.title)}</a></li>`).join('')}
          </ul>
        </section>
      </div>
    </div>`,
  })
);

fs.writeFileSync(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}/sitemap.xml\n`,
  'utf8'
);
fs.writeFileSync(path.join(DIST, 'CNAME'), `${site.domain}\n`, 'utf8');

const sitemapEntries = [
  { path: '/', lastmod: site.updatedAt, changefreq: 'daily', priority: '1.0' },
  { path: '/rankings/', lastmod: site.updatedAt, changefreq: 'daily', priority: '0.9' },
  { path: '/compare/', lastmod: site.updatedAt, changefreq: 'daily', priority: '0.9' },
  { path: '/guides/', lastmod: site.updatedAt, changefreq: 'weekly', priority: '0.8' },
  { path: '/tools/', lastmod: site.updatedAt, changefreq: 'monthly', priority: '0.7' },
  { path: '/blog/', lastmod: site.updatedAt, changefreq: 'weekly', priority: '0.8' },
  { path: '/faq/', lastmod: site.updatedAt, changefreq: 'monthly', priority: '0.7' },
  { path: '/sitemap/', lastmod: site.updatedAt, changefreq: 'weekly', priority: '0.5' },
  { path: '/about/', lastmod: site.updatedAt, changefreq: 'monthly', priority: '0.4' },
  { path: '/disclaimer/', lastmod: site.updatedAt, changefreq: 'monthly', priority: '0.3' },
  ...airports.map((a) => ({
    path: `/brands/${a.slug}/`,
    lastmod: site.updatedAt,
    changefreq: 'weekly',
    priority: '0.8',
  })),
  ...articles.map((p) => ({
    path: `/blog/${p.slug}/`,
    lastmod: p.date || site.updatedAt,
    changefreq: 'monthly',
    priority: '0.7',
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (e) => `  <url>
    <loc>${site.siteUrl}${e.path}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${esc(site.siteName)}</title>
  <link>${site.siteUrl}/</link>
  <description>${esc(site.defaultDescription)}</description>
  <language>${site.language}</language>
  ${articles
    .map(
      (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${site.siteUrl}/blog/${p.slug}/</link>
    <description>${esc(p.description)}</description>
    <pubDate>${new Date(p.date).toUTCString()}</pubDate>
  </item>`
    )
    .join('\n')}
</channel>
</rss>
`;
fs.writeFileSync(path.join(DIST, 'rss.xml'), rssXml, 'utf8');

console.log(`Built ${sitemapEntries.length} pages + sitemap.xml + rss.xml + robots.txt into dist/`);
