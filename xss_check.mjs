import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const p = await ctx.newPage();
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(3000);
const r = await p.evaluate(() => {
  const sec = document.getElementById('players');
  const html = sec ? sec.innerHTML : '';
  const hasBoldEl = Boolean(sec && sec.querySelector('b'));
  return {
    hasBoldElement: hasBoldEl,
    containsLiteralTag: html.includes('&lt;b&gt;'),
    text: sec ? sec.innerText.replace(/\s+/g, ' ').slice(0, 200) : null,
  };
});
console.log(JSON.stringify(r));
await b.close();
