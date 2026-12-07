import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [360, 390, 414]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('https://mafia707025.github.io/score/?cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const vw = window.innerWidth;
    const out = { vw, docSW: document.documentElement.scrollWidth, bodySW: document.body.scrollWidth, bodySL: document.body.scrollLeft, htmlSL: document.documentElement.scrollLeft, sections: [], offenders: [] };
    document.querySelectorAll('main > section, header, footer').forEach(s => {
      const rect = s.getBoundingClientRect();
      const inner = s.firstElementChild ? s.firstElementChild.getBoundingClientRect() : null;
      out.sections.push({ id: s.id || s.tagName.toLowerCase(), left: Math.round(rect.left), right: Math.round(vw - rect.right), innerLeft: inner ? Math.round(inner.left) : null, innerRight: inner ? Math.round(vw - inner.right) : null });
    });
    document.querySelectorAll('*').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (rect.left < -1 || rect.right > vw + 1) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed') return;
        out.offenders.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 60), left: Math.round(rect.left), right: Math.round(rect.right), w: Math.round(rect.width) });
      }
    });
    out.offenders = out.offenders.slice(0, 12);
    return out;
  });
  console.log(w, JSON.stringify(r));
  await ctx.close();
}
await b.close();
