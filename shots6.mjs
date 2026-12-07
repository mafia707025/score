import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [390, 414, 768]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 768, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
  await p.waitForTimeout(1600);
  await p.locator('#bracket').scrollIntoViewIfNeeded().catch(()=>{});
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const list = document.querySelector('#bracket .space-y-8');
    const tree = document.querySelector('[data-testid="bracket-tree"]');
    return {
      ov: document.documentElement.scrollWidth - window.innerWidth,
      listShown: list ? getComputedStyle(list).display : null,
      treeShown: tree ? getComputedStyle(tree.parentElement).display : null,
      cards: document.querySelectorAll('#bracket li').length,
    };
  });
  console.log(w, JSON.stringify(r));
  await p.screenshot({ path: `/downloads/v5-${w}-bracket.png` });
  await ctx.close();
}
await b.close();
