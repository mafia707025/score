import { chromium } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(2000);
await page.getByRole('button', { name: /دخول/ }).first().click().catch(() => {});
await page.waitForTimeout(600);
const g = page.getByRole('button', { name: /الدخول بجوجل/ });
await g.click().catch((e) => console.log('clickerr', String(e).slice(0, 80)));
await page.waitForTimeout(4000);
const info = await page.evaluate(() => ({
  url: location.href,
  text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 300),
}));
console.log(JSON.stringify(info, null, 1));
await browser.close();
