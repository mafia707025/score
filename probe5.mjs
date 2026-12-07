import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [320, 360, 390, 414]) {
  for (const boost of [1, 1.15]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    await p.goto('http://localhost:4174/score/', { waitUntil: 'networkidle', timeout: 45000 });
    if (boost !== 1) await p.addStyleTag({ content: `html{font-size:${16*boost}px}` });
    await p.waitForTimeout(900);
    const r = await p.evaluate(() => {
      const vw = window.innerWidth;
      let worst = null;
      document.querySelectorAll('header *, main *, footer *').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0) return;
        const over = Math.max(0, rect.right - vw) + Math.max(0, -rect.left);
        if (over > 1 && (!worst || over > worst.over)) worst = { over: Math.round(over), tag: el.tagName, cls: (el.className||'').toString().slice(0,50) };
      });
      return { iw: vw, sw: document.documentElement.scrollWidth, sl: document.documentElement.scrollLeft, worst };
    });
    console.log(w, 'boost', boost, JSON.stringify(r));
    await ctx.close();
  }
}
await b.close();
