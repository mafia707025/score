import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.goto('https://mafia707025.github.io/score/?cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(2000);
const res = await p.evaluate(() => {
  const out = { base: { iw: window.innerWidth, sw: document.documentElement.scrollWidth, sl: document.documentElement.scrollLeft }, bySection: [], wide: [] };
  const secs = Array.from(document.querySelectorAll('main > section, header, footer'));
  for (const s of secs) {
    const prev = s.style.display;
    s.style.display = 'none';
    out.bySection.push({ id: s.id || s.tagName, iw: window.innerWidth, sw: document.documentElement.scrollWidth });
    s.style.display = prev;
  }
  document.querySelectorAll('*').forEach(el => {
    if (el.scrollWidth > window.innerWidth + 1) {
      let a = el.parentElement, clipped = false;
      while (a) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible') { clipped = true; break; } a = a.parentElement; }
      if (!clipped) out.wide.push({ tag: el.tagName, cls: (el.className||'').toString().slice(0,50), sw: el.scrollWidth, cw: el.clientWidth });
    }
  });
  out.wide = out.wide.slice(0, 10);
  return out;
});
console.log(JSON.stringify(res));
await b.close();
