import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const exportsDir = path.join(rootDir, 'exports');

const slug = process.argv[2] || 'prefix-caching-and-reasoning-optimization';
const postHtmlPath = path.join(distDir, 'posts', slug, 'index.html');

if (!fs.existsSync(postHtmlPath)) {
  console.error(`Built post not found at ${postHtmlPath}. Run "npm run build" first.`);
  process.exit(1);
}

function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge browser found for headless PDF export.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.json': 'application/json; charset=utf-8',
};

const BILINGUAL_REVIEW_STYLES = `
<style id="bilingual-pdf-styles">
  @page {
    size: A4 portrait;
    margin: 14mm 15mm 15mm 15mm;
  }

  html, body {
    background: #ffffff !important;
    background-image: none !important;
    color: #182436 !important;
    font-size: 13.5px !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .site-header,
  .site-footer,
  .post-nav,
  .lang-switch,
  .theme-toggle {
    display: none !important;
  }

  .site-main {
    padding: 0 !important;
  }

  .rail,
  .article-wrap {
    max-width: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  /* Override dual-pane hiding so review builder controls visibility */
  article[data-post-lang] [data-lang-pane] {
    display: block !important;
  }

  .bi-review-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: var(--font-mono);
    font-size: 8.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #5a6a82;
    padding-bottom: 8px;
    margin-bottom: 14px;
    border-bottom: 1px solid #dce5f4;
  }

  .bi-review-banner strong {
    color: #427be9;
    font-weight: 600;
  }

  .article-head {
    gap: 8px !important;
    margin-bottom: 16px !important;
  }

  .bi-head-en .article-title {
    font-size: 23px !important;
    line-height: 1.2 !important;
    font-weight: 500 !important;
    color: #182436 !important;
    margin: 0 !important;
  }

  .bi-head-zh .article-title {
    font-size: 18px !important;
    line-height: 1.32 !important;
    font-weight: 500 !important;
    color: #31445e !important;
    margin-top: 4px !important;
  }

  .bi-head-en .article-summary {
    font-size: 11.5px !important;
    line-height: 1.5 !important;
    color: #4a5a72 !important;
    margin-top: 8px !important;
  }

  .bi-head-zh .article-summary {
    font-size: 11px !important;
    line-height: 1.65 !important;
    color: #4a5a72 !important;
    border-left: 2px solid #8bb0f4;
    padding-left: 9px;
    margin-top: 5px !important;
  }

  .entry-meta {
    font-size: 9.5px !important;
    margin-top: 4px !important;
    color: #5a6a82 !important;
  }

  .article-cover {
    margin-top: 10px !important;
    border-radius: 8px !important;
  }

  .article-cover img {
    aspect-ratio: 1280 / 410 !important;
  }

  .bi-body {
    display: flex;
    flex-direction: column;
    gap: 11px;
  }

  .bi-hr {
    border: 0;
    height: 1px;
    background: #dce5f4;
    margin: 8px 0 4px;
  }

  .bi-heading-pair {
    break-after: avoid;
    page-break-after: avoid;
    margin-top: 14px;
    margin-bottom: 2px;
  }

  .bi-heading-pair .bi-en h2 {
    font-size: 16.5px !important;
    line-height: 1.25 !important;
    font-weight: 600 !important;
    margin: 0 !important;
    color: #182436 !important;
  }

  .bi-heading-pair .bi-zh h2 {
    font-size: 14px !important;
    line-height: 1.35 !important;
    font-weight: 600 !important;
    margin: 2px 0 0 !important;
    color: #427be9 !important;
  }

  .bi-heading-pair .bi-en h3 {
    font-size: 13.5px !important;
    line-height: 1.3 !important;
    font-weight: 600 !important;
    margin: 0 !important;
    color: #182436 !important;
  }

  .bi-heading-pair .bi-zh h3 {
    font-size: 12px !important;
    line-height: 1.4 !important;
    font-weight: 600 !important;
    margin: 2px 0 0 !important;
    color: #427be9 !important;
  }

  .bi-pair {
    display: flex;
    flex-direction: column;
    gap: 4px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .bi-en {
    font-family: var(--font-serif);
    font-size: 11.4px;
    line-height: 1.58;
    color: #182436;
  }

  .bi-zh {
    font-family: var(--font-serif);
    font-size: 10.8px;
    line-height: 1.72;
    color: #364863;
    border-left: 2px solid #dce5f4;
    padding-left: 9px;
  }

  .bi-en p,
  .bi-zh p {
    margin: 0;
  }

  .bi-en code,
  .bi-zh code,
  .bi-table-wrap code,
  .bi-footnotes code {
    font-family: var(--font-mono);
    font-size: 0.85em;
    padding: 0.08em 0.32em;
    border-radius: 3px;
    background: #f0f4fa;
    color: #182436;
  }

  .bi-math {
    margin: 4px 0;
    text-align: center;
    break-inside: avoid;
  }

  .bi-math .katex-display {
    margin: 4px 0 !important;
    padding: 4px 0 !important;
  }

  /* Interleaved lists */
  .bi-list {
    margin: 2px 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .bi-list > li {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .bi-list > li .bi-en + .bi-zh {
    margin-top: 4px;
  }

  .bi-list > li .bi-en p + p,
  .bi-list > li .bi-zh p + p {
    margin-top: 4px;
  }

  .bi-list > li ul,
  .bi-list > li ol {
    margin-top: 4px;
    padding-left: 16px;
  }

  /* Figures */
  .bi-figure-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 6px 0;
  }

  .bi-figure-item {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .bi-figure-item .blog-figure {
    margin: 0 !important;
  }

  .bi-figure-item .blog-figure figcaption {
    font-size: 9.2px !important;
    line-height: 1.5 !important;
    margin-top: 5px !important;
    color: #4a5a72 !important;
  }

  .bi-badge {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: 8px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 1px 5px;
    border-radius: 3px;
    margin-bottom: 4px;
    background: #ebf2fd;
    color: #427be9;
  }

  .bi-badge.zh {
    background: #e7f6f4;
    color: #1d9a8a;
  }

  /* Tables: fit cleanly inside A4 width without horizontal clipping */
  .bi-table-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 4px 0;
  }

  .bi-table-wrap {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .bi-table-wrap table {
    display: table !important;
    width: 100% !important;
    table-layout: auto !important;
    border-collapse: collapse !important;
    font-family: var(--font-ui) !important;
    font-size: 8.2px !important;
    line-height: 1.38 !important;
    margin: 0 !important;
  }

  .bi-table-wrap thead th {
    padding: 4px 5px !important;
    border-bottom: 1.2px solid #b4c5e1 !important;
    background: #f5f8fd !important;
    color: #182436 !important;
    white-space: normal !important;
    font-weight: 600 !important;
  }

  .bi-table-wrap tbody td {
    padding: 4px 5px !important;
    border-bottom: 1px solid #e4ebf6 !important;
    color: #182436 !important;
    vertical-align: top !important;
  }

  /* Footnotes */
  .bi-footnotes {
    margin-top: 14px;
    padding-top: 10px;
    border-top: 1px solid #dce5f4;
    font-family: var(--font-ui);
  }

  .bi-footnotes-title {
    font-size: 11px;
    font-weight: 600;
    color: #182436;
    margin-bottom: 8px;
  }

  .bi-fn-list {
    list-style: decimal;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 8.6px;
    line-height: 1.48;
  }

  .bi-fn-list li {
    break-inside: avoid;
    color: #4a5a72;
  }

  .bi-fn-zh {
    color: #5a6a82;
    margin-top: 1px;
  }

  a {
    color: #427be9;
    text-decoration: none;
  }

  sup a[data-footnote-ref] {
    font-family: var(--font-mono);
    font-size: 0.72em;
    color: #427be9;
  }

  a[data-footnote-backref] {
    display: none;
  }
</style>
`;

const BILINGUAL_INTERLEAVE_SCRIPT = `
<script id="bilingual-pdf-builder">
(() => {
  // Force light mode for crisp A4 printing
  document.documentElement.setAttribute('data-color-mode', 'light');
  document.documentElement.setAttribute('data-new-ui-theme', 'light--cold');

  const article = document.querySelector('article[data-post-article]');
  if (!article) return;

  // Insert review masthead
  const banner = document.createElement('div');
  banner.className = 'bi-review-banner';
  banner.innerHTML = '<span><strong>LUDENS AGENT BLOG</strong> · Bilingual Review Copy (EN / 中文)</span><span>blog.ludensagent.com</span>';
  article.prepend(banner);

  // Style header EN & ZH blocks
  const headEn = article.querySelector('header [data-lang-pane="en"]');
  const headZh = article.querySelector('header [data-lang-pane="zh"]');
  if (headEn) headEn.classList.add('bi-head-en');
  if (headZh) headZh.classList.add('bi-head-zh');

  // Deduplicate reading-time metadata spans nicely with a slash
  const metaZhRead = article.querySelector('header .entry-meta span[data-lang-pane="zh"]');
  if (metaZhRead) {
    metaZhRead.textContent = '/ ' + metaZhRead.textContent.trim();
  }

  const enProse = article.querySelector('div.prose[data-lang-pane="en"]');
  const zhProse = article.querySelector('div.prose[data-lang-pane="zh"]');
  if (!enProse || !zhProse) return;

  const enBlocks = Array.from(enProse.children);
  const zhBlocks = Array.from(zhProse.children);
  const container = document.createElement('div');
  container.className = 'bi-body';

  const isDisplayMath = (el) => {
    if (!el) return false;
    if (el.classList.contains('katex-display')) return true;
    const kd = el.querySelector('.katex-display');
    if (!kd) return false;
    const stripped = el.textContent.replace(/\s+/g, '');
    const kdText = kd.textContent.replace(/\s+/g, '');
    return stripped.length > 0 && stripped === kdText;
  };

  const count = Math.max(enBlocks.length, zhBlocks.length);
  for (let i = 0; i < count; i++) {
    const enEl = enBlocks[i];
    const zhEl = zhBlocks[i];

    // Horizontal rule
    if (enEl && enEl.tagName === 'HR' && zhEl && zhEl.tagName === 'HR') {
      const hr = document.createElement('hr');
      hr.className = 'bi-hr';
      container.appendChild(hr);
      continue;
    }

    // Identical display math equation -> show once cleanly
    if (isDisplayMath(enEl) && isDisplayMath(zhEl)) {
      const mWrap = document.createElement('div');
      mWrap.className = 'bi-math';
      mWrap.appendChild(enEl.cloneNode(true));
      container.appendChild(mWrap);
      continue;
    }

    // Headings
    if (enEl && /^H[2-4]$/.test(enEl.tagName) && zhEl && zhEl.tagName === enEl.tagName) {
      const pair = document.createElement('div');
      pair.className = 'bi-heading-pair';
      const dEn = document.createElement('div');
      dEn.className = 'bi-en';
      dEn.appendChild(enEl.cloneNode(true));
      const dZh = document.createElement('div');
      dZh.className = 'bi-zh';
      dZh.appendChild(zhEl.cloneNode(true));
      pair.append(dEn, dZh);
      container.appendChild(pair);
      continue;
    }

    // Lists: interleave item-by-item (EN on top, ZH directly below)
    if (enEl && (enEl.tagName === 'OL' || enEl.tagName === 'UL') && zhEl && zhEl.tagName === enEl.tagName) {
      const list = document.createElement(enEl.tagName.toLowerCase());
      list.className = 'bi-list';
      const enItems = Array.from(enEl.children).filter((c) => c.tagName === 'LI');
      const zhItems = Array.from(zhEl.children).filter((c) => c.tagName === 'LI');
      const n = Math.max(enItems.length, zhItems.length);
      for (let j = 0; j < n; j++) {
        const li = document.createElement('li');
        const enLi = enItems[j];
        const zhLi = zhItems[j];
        // If list item contains multiple child blocks (e.g., intro + display math + continuation), interleave them cleanly
        const enKids = enLi ? Array.from(enLi.children) : [];
        const zhKids = zhLi ? Array.from(zhLi.children) : [];
        if (enKids.length > 1 && enKids.length === zhKids.length && enKids.some((k) => k.querySelector('.katex-display') || k.classList.contains('katex-display'))) {
          for (let c = 0; c < enKids.length; c++) {
            if (isDisplayMath(enKids[c]) && isDisplayMath(zhKids[c])) {
              const mWrap = document.createElement('div');
              mWrap.className = 'bi-math';
              mWrap.appendChild(enKids[c].cloneNode(true));
              li.appendChild(mWrap);
            } else {
              const dEn = document.createElement('div');
              dEn.className = 'bi-en';
              dEn.appendChild(enKids[c].cloneNode(true));
              const dZh = document.createElement('div');
              dZh.className = 'bi-zh';
              dZh.appendChild(zhKids[c].cloneNode(true));
              li.append(dEn, dZh);
            }
          }
        } else {
          if (enLi) {
            const dEn = document.createElement('div');
            dEn.className = 'bi-en';
            dEn.innerHTML = enLi.innerHTML;
            li.appendChild(dEn);
          }
          if (zhLi) {
            const dZh = document.createElement('div');
            dZh.className = 'bi-zh';
            dZh.innerHTML = zhLi.innerHTML;
            li.appendChild(dZh);
          }
        }
        list.appendChild(li);
      }
      container.appendChild(list);
      continue;
    }

    // Figures: show EN figure followed by ZH figure
    if (enEl && enEl.tagName === 'FIGURE' && zhEl && zhEl.tagName === 'FIGURE') {
      const grp = document.createElement('div');
      grp.className = 'bi-figure-group';

      const wEn = document.createElement('div');
      wEn.className = 'bi-figure-item';
      wEn.innerHTML = '<span class="bi-badge">Figure · EN</span>';
      wEn.appendChild(enEl.cloneNode(true));

      const wZh = document.createElement('div');
      wZh.className = 'bi-figure-item';
      wZh.innerHTML = '<span class="bi-badge zh">图表 · 中文</span>';
      wZh.appendChild(zhEl.cloneNode(true));

      grp.append(wEn, wZh);
      container.appendChild(grp);
      continue;
    }

    // Tables: EN table directly above ZH table
    if (enEl && enEl.tagName === 'TABLE' && zhEl && zhEl.tagName === 'TABLE') {
      const grp = document.createElement('div');
      grp.className = 'bi-table-group';

      const wEn = document.createElement('div');
      wEn.className = 'bi-table-wrap';
      wEn.innerHTML = '<span class="bi-badge">Table · EN</span>';
      wEn.appendChild(enEl.cloneNode(true));

      const wZh = document.createElement('div');
      wZh.className = 'bi-table-wrap';
      wZh.innerHTML = '<span class="bi-badge zh">表格 · 中文</span>';
      wZh.appendChild(zhEl.cloneNode(true));

      grp.append(wEn, wZh);
      container.appendChild(grp);
      continue;
    }

    // Footnotes section: interleave footnote by footnote
    if (enEl && enEl.tagName === 'SECTION' && enEl.classList.contains('footnotes')) {
      const fnSec = document.createElement('section');
      fnSec.className = 'bi-footnotes';
      fnSec.innerHTML = '<div class="bi-footnotes-title">References &amp; Footnotes / 参考资料与注释</div>';
      const ol = document.createElement('ol');
      ol.className = 'bi-fn-list';
      const enLis = Array.from(enEl.querySelectorAll('ol > li'));
      const zhLis = zhEl ? Array.from(zhEl.querySelectorAll('ol > li')) : [];
      const n = Math.max(enLis.length, zhLis.length);
      for (let k = 0; k < n; k++) {
        const li = document.createElement('li');
        const eTxt = enLis[k] ? enLis[k].innerHTML.trim() : '';
        const zTxt = zhLis[k] ? zhLis[k].innerHTML.trim() : '';
        li.innerHTML = '<div class="bi-fn-en">' + eTxt + '</div>' + (zTxt ? '<div class="bi-fn-zh">' + zTxt + '</div>' : '');
        ol.appendChild(li);
      }
      fnSec.appendChild(ol);
      container.appendChild(fnSec);
      continue;
    }

    // Default paragraph / blockquote pair
    const pair = document.createElement('div');
    pair.className = 'bi-pair';
    if (enEl) {
      const dEn = document.createElement('div');
      dEn.className = 'bi-en';
      dEn.appendChild(enEl.cloneNode(true));
      pair.appendChild(dEn);
    }
    if (zhEl) {
      const dZh = document.createElement('div');
      dZh.className = 'bi-zh';
      dZh.appendChild(zhEl.cloneNode(true));
      pair.appendChild(dZh);
    }
    container.appendChild(pair);
  }

  enProse.replaceWith(container);
  zhProse.remove();
})();
</script>
`;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    Connection: 'close',
  });

  if (filePath === postHtmlPath) {
    let html = fs.readFileSync(filePath, 'utf-8');
    html = html.replace('</head>', `${BILINGUAL_REVIEW_STYLES}</head>`);
    html = html.replace('</body>', `${BILINGUAL_INTERLEAVE_SCRIPT}</body>`);
    res.end(html);
    return;
  }

  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const targetUrl = `http://127.0.0.1:${port}/posts/${slug}/`;

fs.mkdirSync(exportsDir, { recursive: true });
const outPdf = path.join(exportsDir, `${slug}.bilingual.pdf`);
const browser = findBrowser();

console.log(`Rendering bilingual review PDF using: ${browser}`);
console.log(`Source URL: ${targetUrl}`);

const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'ludens-pdf-'));

try {
  await new Promise((resolve, reject) => {
    const child = spawn(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-extensions',
        '--no-first-run',
        `--user-data-dir=${tmpProfile}`,
        '--no-pdf-header-footer',
        '--virtual-time-budget=2500',
        `--print-to-pdf=${outPdf}`,
        targetUrl,
      ],
      { stdio: 'inherit' }
    );
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Browser exited with code ${code}`));
    });
  });
  const sizeKb = (fs.statSync(outPdf).size / 1024).toFixed(1);
  console.log(`PDF exported successfully: ${outPdf} (${sizeKb} KB)`);
} finally {
  server.close();
  fs.rmSync(tmpProfile, { recursive: true, force: true });
}
