import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const w of [320, 360, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 768, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status()+' '+r.url().slice(-40)); });
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ iw: window.innerWidth, sw: document.documentElement.scrollWidth }));
  out[w] = { ...r, bad };
  if (w === 360) {
    await p.locator('#upcoming-tournaments').scrollIntoViewIfNeeded().catch(()=>{});
    await p.waitForTimeout(400);
    await p.screenshot({ path: '/downloads/d2-360-upcoming.png' });
    await p.locator('#bracket').scrollIntoViewIfNeeded().catch(()=>{});
    await p.waitForTimeout(400);
    await p.screenshot({ path: '/downloads/d2-360-bracket.png' });
  }
  if (w === 1440) await p.screenshot({ path: '/downloads/d2-1440.png' });
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
