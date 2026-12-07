import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const w of [390, 414, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 768, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status()+' '+r.url().slice(-40)); });
  await p.goto('https://mafia707025.github.io/score/?v=5fdc010', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1800);
  await p.locator('#bracket').scrollIntoViewIfNeeded().catch(()=>{});
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const li = document.querySelector('#bracket li');
    const rect = li ? li.getBoundingClientRect() : null;
    return { ov: document.documentElement.scrollWidth - window.innerWidth,
             cardLeft: rect ? Math.round(rect.left) : null,
             cardRight: rect ? Math.round(rect.right) : null };
  });
  out[w] = { ...r, bad };
  await p.screenshot({ path: `/downloads/live2-${w}-bracket.png` });
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
