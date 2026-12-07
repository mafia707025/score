import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [320, 360, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: w < 768, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ iw: window.innerWidth, sw: document.documentElement.scrollWidth }));
  await p.screenshot({ path: `/downloads/fin-${w}.png` });
  console.log(w, JSON.stringify(r));
  await ctx.close();
}
await b.close();
