import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
await p.waitForTimeout(1000);
const r = await p.evaluate(() => {
  const sec = document.getElementById('hero');
  const inner = sec.firstElementChild.nextElementSibling;
  const h1 = sec.querySelector('h1');
  const rect = el => { const x = el.getBoundingClientRect(); return { l: Math.round(x.left), r: Math.round(x.right), w: Math.round(x.width) }; };
  return { vw: window.innerWidth, sec: rect(sec), inner: rect(inner), h1: rect(h1), padR: getComputedStyle(inner).paddingRight, padL: getComputedStyle(inner).paddingLeft };
});
console.log(JSON.stringify(r));
await b.close();
