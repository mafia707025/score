import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n, w, h, m] of [['m', 360, 800, true], ['d', 1440, 900, false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status()+' '+r.url().slice(-40)); });
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ iw: window.innerWidth, sw: document.documentElement.scrollWidth }));
  await p.screenshot({ path: `/downloads/new-${n}-hero.png` });
  console.log(n, JSON.stringify(r), JSON.stringify(bad));
  await ctx.close();
}
await b.close();
