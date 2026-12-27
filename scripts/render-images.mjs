/**
 * Renders the app icons and the share image from public/favicon.svg.
 * Run with: node scripts/render-images.mjs (needs the Playwright browser installed).
 */
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const logo = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const out = (name) =>
  new URL(`../public/${name}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');

const browser = await chromium.launch();
const page = await browser.newPage();

async function icon(size, name, pad = 0) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;background:${pad ? '#1f5130' : 'transparent'}">
      <div style="width:${size}px;height:${size}px;display:grid;place-items:center">
        <div style="width:${size - pad * 2}px;height:${size - pad * 2}px">${logo.replace('<svg', '<svg width="100%" height="100%"')}</div>
      </div></body>`,
  );
  await page.screenshot({ path: out(name), omitBackground: !pad });
}

await icon(192, 'icon-192.png');
await icon(512, 'icon-512.png');
await icon(512, 'icon-maskable-512.png', 64);

await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`
  <body style="margin:0;font-family:'Segoe UI',system-ui,sans-serif">
    <div style="width:1200px;height:630px;box-sizing:border-box;padding:80px;display:flex;align-items:center;gap:56px;
      background:radial-gradient(circle at 85% 20%,#fcefd2,transparent 45%),linear-gradient(180deg,#e3f1da,#faf6ec)">
      <div style="width:260px;height:260px;flex:none">${logo.replace('<svg', '<svg width="100%" height="100%"')}</div>
      <div>
        <div style="font-size:92px;font-weight:800;color:#1f5130;line-height:1">शेतमाळा</div>
        <div style="font-size:52px;font-weight:700;color:#1f5130;margin-top:8px">Shetmala</div>
        <div style="font-size:36px;color:#4f5649;margin-top:24px">Fresh vegetables and fruits from the field</div>
      </div>
    </div></body>`);
await page.screenshot({ path: out('og-image.png') });
await browser.close();
