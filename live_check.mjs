import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const errs = [];
p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
await p.goto('https://mafia707025.github.io/score/', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(2500);
const dims = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
// open auth modal
const btn = p.locator('header button', { hasText: 'دخول' }).first();
let modal = null;
if (await btn.count()) {
  await btn.click();
  await p.waitForTimeout(1200);
  modal = await p.evaluate(() => {
    const t = document.body.innerText;
    return { hasGoogle: t.includes('الدخول بجوجل'), hasEmail: t.includes('كلمة السر') || t.includes('الإيميل') };
  });
  await p.screenshot({ path: '/downloads/live-auth-modal.png' });
}
console.log(JSON.stringify({ dims, modal, errs: errs.slice(0, 3) }));
await b.close();
