import { chromium } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(2500);
await page.locator('#reg-player-name').fill('اختبار الموقع — Instinct');
await page.locator('#reg-whatsapp').fill('01000000099');
await page.getByRole('button', { name: /سجّل دلوقتي/ }).click();
await page.waitForTimeout(6000);
const res = await page.evaluate(() => {
  const sec = document.getElementById('register');
  return { text: (sec?.innerText || '').replace(/\s+/g, ' ').slice(0, 400) };
});
console.log(JSON.stringify({ res, errs: errs.slice(0, 4) }, null, 1));
await page.locator('#register').screenshot({ path: '/downloads/m-register-result.png' });
await browser.close();
