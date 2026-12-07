import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [320, 360, 390, 414]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('https://mafia707025.github.io/score/?cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const secs = Array.from(document.querySelectorAll('main > section, header, footer'));
    const lefts = secs.map(s => Math.round(s.getBoundingClientRect().left));
    const rights = secs.map(s => Math.round(window.innerWidth - s.getBoundingClientRect().right));
    return { iw: window.innerWidth, sw: document.documentElement.scrollWidth, sl: document.documentElement.scrollLeft, minLeft: Math.min(...lefts), minRight: Math.min(...rights) };
  });
  console.log(w, JSON.stringify(r));
  await ctx.close();
}
await b.close();
