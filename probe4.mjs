import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [360, 390, 414]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const secs = Array.from(document.querySelectorAll('main > section, header, footer'));
    const shift = secs.map(s => Math.round(s.getBoundingClientRect().left));
    return { iw: window.innerWidth, sw: document.documentElement.scrollWidth, sl: document.documentElement.scrollLeft, minLeft: Math.min(...shift), maxLeft: Math.max(...shift) };
  });
  console.log(w, JSON.stringify(r));
  await ctx.close();
}
await b.close();
