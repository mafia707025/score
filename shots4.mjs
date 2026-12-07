import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status()+' '+r.url().slice(-40)); });
await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
await p.waitForTimeout(1800);
const res = await p.evaluate(() => {
  const t = document.querySelector('[data-testid="bracket-tree"]');
  const cs = t ? getComputedStyle(t) : null;
  return {
    docOverflow: document.documentElement.scrollWidth - window.innerWidth,
    treeFlex: cs ? cs.flexDirection : null,
    treeWidth: t ? Math.round(t.getBoundingClientRect().width) : null,
    scrollable: t ? t.scrollWidth - Math.round(t.clientWidth) : null,
  };
});
await p.locator('#bracket').scrollIntoViewIfNeeded().catch(()=>{});
await p.waitForTimeout(600);
await p.screenshot({ path: '/downloads/v3-m-bracket.png' });
await p.evaluate(() => window.scrollBy(0, 700));
await p.waitForTimeout(400);
await p.screenshot({ path: '/downloads/v3-m-bracket2.png' });
console.log(JSON.stringify({ res, bad }));
await b.close();
