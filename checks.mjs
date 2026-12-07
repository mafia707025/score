import { chromium } from 'playwright';

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 160));
});
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(2500);

const countdown = await page.evaluate(() => {
  const text = (document.body.textContent || '').replace(/\s+/g, ' ');
  const idx = text.indexOf('العد التنازلي');
  return {
    snippet: idx >= 0 ? text.slice(idx, idx + 120) : text.slice(0, 120),
    hasDash: text.includes('جاري تحميل الميعاد'),
  };
});

const headerH = await page.evaluate(() => {
  const h = document.querySelector('header');
  return h ? Math.round(h.getBoundingClientRect().height) : 0;
});

await page
  .getByRole('link', { name: 'جدول المباريات' })
  .click()
  .catch(() => {});
await page.waitForTimeout(1200);
const anchor = await page.evaluate(() => {
  const s = document.getElementById('bracket');
  if (!s) return null;
  const r = s.getBoundingClientRect();
  return { top: Math.round(r.top), scrollY: Math.round(window.scrollY) };
});

await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(400);
await page
  .getByRole('button', { name: /دخول/ })
  .first()
  .click()
  .catch(() => {});
await page.waitForTimeout(800);

const modal = await page.evaluate(() => {
  const dlg = document.querySelector('[role="dialog"]');
  if (!dlg) return null;
  const g = [...dlg.querySelectorAll('button')].find((b) => b.textContent.includes('جوجل'));
  return {
    dialog: dlg.getAttribute('aria-label'),
    hasGoogle: Boolean(g),
    buttons: [...dlg.querySelectorAll('button')].map((b) => b.textContent.trim()).slice(0, 8),
  };
});
await page.screenshot({ path: '/downloads/m-auth-modal.png' });

console.log(JSON.stringify({ headerH, anchor, countdown, modal, errors: errors.slice(0, 4) }, null, 1));
await browser.close();
