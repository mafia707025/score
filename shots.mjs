import { chromium } from 'playwright';

const theme = process.argv[2] || 'light';
const width = parseInt(process.argv[3] || '390', 10);
const tag = process.argv[4] || 'm';
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width, height: 844 },
  deviceScaleFactor: 2,
  isMobile: width < 700,
  hasTouch: width < 700,
});
const page = await ctx.newPage();
await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.evaluate((t) => {
  window.localStorage.setItem('score-theme', t);
}, theme);
await page.reload({ waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3000);

const cta = await page.evaluate(() => {
  const btn = document.querySelector('#register button[type="submit"]');
  if (!btn) return null;
  const cs = getComputedStyle(btn);
  return { text: btn.textContent.trim(), disabled: btn.disabled, bg: cs.backgroundColor, color: cs.color };
});
const docWidth = await page.evaluate(() => document.documentElement.scrollWidth);
console.log(tag, theme, width, 'docWidth=' + docWidth, JSON.stringify(cta));

await page.locator('#register').screenshot({ path: `/downloads/${tag}-${theme}-register.png` });
await page.locator('#bracket').screenshot({ path: `/downloads/${tag}-${theme}-bracket.png` });
await browser.close();
