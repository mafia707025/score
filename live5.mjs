import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.goto('https://mafia707025.github.io/score/?v=f914b7a', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(2000);
const r = await p.evaluate(() => {
  const card = document.querySelector('[data-testid^="bracket-slot-"]');
  const tree = document.querySelector('[data-testid="bracket-tree"]');
  return { ov: document.documentElement.scrollWidth - window.innerWidth, cardW: card ? Math.round(card.getBoundingClientRect().width) : 0, cardLeft: card ? Math.round(card.getBoundingClientRect().left) : 0, treeDir: tree ? getComputedStyle(tree).flexDirection : null };
});
await p.locator('#bracket').scrollIntoViewIfNeeded().catch(()=>{});
await p.waitForTimeout(500);
await p.screenshot({ path: '/downloads/live-f914b7a-bracket.png' });
console.log(JSON.stringify(r));
await b.close();
