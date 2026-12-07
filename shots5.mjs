import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [390, 414]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1500);
  await p.locator('#bracket').scrollIntoViewIfNeeded().catch(()=>{});
  await p.waitForTimeout(500);
  await p.screenshot({ path: `/downloads/v4-${w}-bracket.png` });
  const r = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth - window.innerWidth, cards: document.querySelectorAll('[data-testid^="bracket-slot-"]').length, cardW: Math.round((document.querySelector('[data-testid^="bracket-slot-"]')||{getBoundingClientRect:()=>({width:0})}).getBoundingClientRect().width) }));
  console.log(w, JSON.stringify(r));
  await ctx.close();
}
await b.close();
