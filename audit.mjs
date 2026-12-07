import { chromium } from 'playwright';

const url = process.argv[2] || 'http://localhost:4173/';
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
const consoleErrors = [];
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200));
});
page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + String(e).slice(0, 200)));

await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3500);

const info = await page.evaluate(() => {
  const btn = document.querySelector('#register button[type="submit"]');
  const cs = btn ? getComputedStyle(btn) : null;
  const scrollable = (el) => {
    let n = el.parentElement;
    while (n) {
      const s = getComputedStyle(n);
      if (s.overflowX === 'auto' || s.overflowX === 'scroll') return true;
      n = n.parentElement;
    }
    return false;
  };
  const wide = [];
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > window.innerWidth + 1 && !scrollable(el)) {
      wide.push({
        tag: el.tagName,
        cls: (el.className || '').toString().slice(0, 90),
        text: (el.textContent || '').trim().slice(0, 40),
        right: Math.round(r.right),
        w: Math.round(r.width),
      });
    }
  });
  const smallText = [];
  document.querySelectorAll('body *').forEach((el) => {
    if (!el.children.length && el.textContent && el.textContent.trim().length > 2) {
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 12) smallText.push({ fs, text: el.textContent.trim().slice(0, 30) });
    }
  });
  return {
    docWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    btnText: btn ? btn.textContent.trim() : null,
    btnDisabled: btn ? btn.disabled : null,
    btnBg: cs ? cs.backgroundColor : null,
    btnColor: cs ? cs.color : null,
    wideCount: wide.length,
    wideSample: wide.slice(0, 10),
    smallTextCount: smallText.length,
    smallTextSample: smallText.slice(0, 8),
  };
});

console.log(JSON.stringify(info, null, 1));
await page.locator('#register').screenshot({ path: '/downloads/sec-register.png' });
await page.locator('#bracket').screenshot({ path: '/downloads/sec-bracket.png' });
console.log('consoleErrors:', JSON.stringify(consoleErrors.slice(0, 6)));
await browser.close();
