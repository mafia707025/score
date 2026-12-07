import { chromium } from 'playwright';
const b = await chromium.launch();
const sizes = [ {n:'m', w:390, h:844, mobile:true}, {n:'t', w:768, h:1024, mobile:false}, {n:'d', w:1440, h:900, mobile:false} ];
for (const s of sizes) {
  const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.mobile, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const bad = [];
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().slice(-60)); });
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(2000);
  const dims = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  await p.screenshot({ path: `/downloads/ui-${s.n}-home.png` });
  if (s.n === 'm') {
    const btn = p.locator('header button', { hasText: 'دخول' }).first();
    if (await btn.count()) { await btn.click(); await p.waitForTimeout(900); await p.screenshot({ path: '/downloads/ui-m-auth.png' }); }
    const hasEmail = await p.evaluate(() => document.body.innerText.includes('كلمة السر'));
    console.log('email form present:', hasEmail);
  }
  console.log(s.n, JSON.stringify(dims), 'bad:', JSON.stringify(bad));
  await ctx.close();
}
await b.close();
