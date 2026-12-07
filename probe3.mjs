import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.goto('https://mafia707025.github.io/score/?cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(1800);
const res = await p.evaluate(() => {
  const hero = document.getElementById('hero');
  const out = { heroSW: hero.scrollWidth, heroCW: hero.clientWidth, heroRect: null, wide: [] };
  const r = hero.getBoundingClientRect(); out.heroRect = { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) };
  hero.querySelectorAll('*').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 360 || rect.left < 0 || rect.right > 360) {
      out.wide.push({ tag: el.tagName, cls: (el.className||'').toString().slice(0,70), l: Math.round(rect.left), r: Math.round(rect.right), w: Math.round(rect.width) });
    }
  });
  out.wide = out.wide.slice(0, 12);
  return out;
});
console.log(JSON.stringify(res));
await b.close();
